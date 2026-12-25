import { collection, doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { keepUnansweredQuestion, reportProblem } from '../lib/insights';
import { CommunityTribute } from '../types/communityTribute';
import { isSafeExternalImageUrl } from '../utils/urlSafety';
import { queryLocalCuratorEngine } from './localCuratorEngine';
import { isGuestUser } from '../lib/telemetry';

/**
 * Every AI request goes through the server function /api/ai, which alone holds the AI key.
 * The browser never has a key, not even while developing (see vite.config.ts).
 */

// Client-side rate-limit cooldown guard to prevent rapid-fire quota exhaustion
const MIN_AI_CALL_INTERVAL_MS = 1200;
/** A message that is written for the visitor and can be shown as it is. */
class VisitorMessageError extends Error {}

const lastCallByAction: Record<string, number> = {};

function enforceClientCooldown(action: string): void {
  const now = Date.now();
  const prev = lastCallByAction[action] || 0;
  if (now - prev < MIN_AI_CALL_INTERVAL_MS) {
    throw new VisitorMessageError('Please wait a moment before sending another AI request.');
  }
  lastCallByAction[action] = now;
}

function sanitizeUntrustedTagText(value: string, maxLen: number): string {
  return value
    .slice(0, maxLen)
    .replace(/<\/?(?:untrusted_|system|instruction)/gi, '[filtered]');
}

interface AiReply {
  text: string;
  /** The AI said that it does not know the answer. */
  unsure: boolean;
}

const AI_TIMEOUT_MS = 40000;

async function askServer(payload: Record<string, unknown>): Promise<AiReply | null> {
  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(AI_TIMEOUT_MS),
    });
    if (res.status === 429) {
      throw new VisitorMessageError('Too many questions at once. Wait a minute and try again.');
    }
    if (!res.ok || !(res.headers.get('content-type') || '').includes('application/json')) {
      return null;
    }
    const data = (await res.json()) as { text?: unknown; unsure?: unknown };
    return typeof data.text === 'string' && data.text.trim()
      ? { text: data.text.trim(), unsure: data.unsure === true }
      : null;
  } catch (err) {
    if (err instanceof VisitorMessageError) throw err;
    console.warn('[KalaKathaAI] The AI could not be reached:', err);
    return null;
  }
}

export interface VerificationParams {
  imageFile: File | string;
  title: string;
  tradition: string; // e.g. 'warli', 'kalamkari', or label 'Warli'
  description: string;
  reflection: string;
}

/** The AI could not check the picture. A curator has to look at it instead. */
export class CheckUnavailableError extends Error {}

export type DetectedTradition =
  | 'WARLI'
  | 'KALAMKARI'
  | 'PHAD'
  | 'GOND'
  | 'MADHUBANI'
  | 'NOT_FOLK_ART';

export interface TributeVerificationResult {
  isAppropriate: boolean;
  flagReason: string | null;
  detectedTradition: DetectedTradition;
  traditionMatchesSelected: boolean;
  advisoryNote: string | null;
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

/**
 * Strips data URI prefixes and extracts pure Base64 bytes and validated raster MIME type.
 */
async function extractBase64Data(
  imageInput: File | string
): Promise<{ mimeType: string; data: string } | null> {
  try {
    if (imageInput instanceof File) {
      const mime = imageInput.type || 'image/jpeg';
      if (!/^image\/(?:jpeg|jpg|png|webp|gif)$/i.test(mime)) return null;
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const res = reader.result as string;
          const base64Index = res.indexOf(';base64,');
          if (base64Index !== -1) {
            const rawBase64 = res.substring(base64Index + 8);
            resolve({ mimeType: mime, data: rawBase64 });
          } else {
            const match = res.match(/^data:([^;]+);base64,(.+)$/);
            if (match) {
              resolve({ mimeType: match[1] || mime, data: match[2] });
            } else {
              resolve(null);
            }
          }
        };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(imageInput);
      });
    }

    if (typeof imageInput === 'string') {
      if (imageInput.startsWith('data:')) {
        const match = imageInput.match(/^data:(image\/(?:jpeg|jpg|png|webp|gif));base64,(.+)$/i);
        if (match) {
          return { mimeType: match[1] || 'image/jpeg', data: match[2] };
        }
        return null;
      }

      if (/^https:\/\//i.test(imageInput) && isSafeExternalImageUrl(imageInput)) {
        try {
          const res = await fetch(imageInput);
          const blob = await res.blob();
          const mime = blob.type || 'image/jpeg';
          if (!/^image\/(?:jpeg|jpg|png|webp|gif)$/i.test(mime)) return null;
          return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const str = reader.result as string;
              const base64Index = str.indexOf(';base64,');
              if (base64Index !== -1) {
                const rawBase64 = str.substring(base64Index + 8);
                resolve({ mimeType: mime, data: rawBase64 });
              } else {
                resolve(null);
              }
            };
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(blob);
          });
        } catch {
          return null;
        }
      }

      const cleanData = imageInput.replace(/\s+/g, '');
      if (/^[A-Za-z0-9+/=]+$/.test(cleanData)) {
        return { mimeType: 'image/jpeg', data: cleanData };
      }
    }
  } catch (err) {
    console.warn('[KalaKathaAI] Error parsing image bytes:', err);
  }
  return null;
}

/**
 * Silent client-side image resizer for AI verification.
 * Proportionally downscales an image so neither width nor height exceeds maxDimension (1024px),
 * draws to a canvas, and exports as JPEG quality 0.7.
 * Returns only the clean Base64 data string (data:image/jpeg;base64, prefix stripped).
 */
export async function compressImageForVerification(
  file: File | string,
  maxDimension = 1024,
  quality = 0.7
): Promise<string> {
  return new Promise((resolve, reject) => {
    let objectUrl: string | null = null;
    let srcUrl = '';

    if (file instanceof File) {
      objectUrl = URL.createObjectURL(file);
      srcUrl = objectUrl;
    } else if (typeof file === 'string') {
      srcUrl = file;
    } else {
      return reject(new Error('Invalid image input for verification compression.'));
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, width);
      canvas.height = Math.max(1, height);

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return reject(new Error('Could not get canvas context for image resize.'));
      }

      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      const base64Index = dataUrl.indexOf(';base64,');
      const cleanBase64 = base64Index !== -1 ? dataUrl.substring(base64Index + 8) : dataUrl;
      resolve(cleanBase64);
    };

    img.onerror = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to load image for verification resizing.'));
    };

    img.src = srcUrl;
  });
}

/**
 * Service 1: Live Text Refinement
 */
export async function refineTextWithAI(
  text: string,
  field: 'description' | 'reflection'
): Promise<string> {
  const raw = sanitizeUntrustedTagText(text.trim(), 3000);
  if (!raw) return '';

  enforceClientCooldown('refine');

  const reply = await askServer({
    action: 'refine',
    field,
    text: raw,
  });
  if (!reply) {
    throw new Error('The AI helper is not available right now. Try again in a few minutes.');
  }
  return reply.text.replace(/^["']|["']$/g, '').trim();
}

/**
 * Service 2: Multimodal Submission Verification
 */
export async function verifyTributeSubmission(
  params: VerificationParams
): Promise<TributeVerificationResult> {
  const { imageFile, title, tradition, description, reflection } = params;

  enforceClientCooldown('verify');

  const inlineData = await extractBase64Data(imageFile);
  if (!inlineData) {
    throw new Error('The picture could not be read. Use a PNG, JPEG or WebP file.');
  }

  const safeTitle = sanitizeUntrustedTagText(title, 200);
  const safeTradition = sanitizeUntrustedTagText(tradition, 60);
  const safeDescription = sanitizeUntrustedTagText(description, 1000);
  const safeReflection = sanitizeUntrustedTagText(reflection, 1500);

  const reply = await askServer({
    action: 'verify',
    mimeType: inlineData.mimeType,
    imageData: inlineData.data,
    title: safeTitle,
    tradition: safeTradition,
    description: safeDescription,
    reflection: safeReflection,
  });

  if (!reply) throw new CheckUnavailableError();

  let parsed: TributeVerificationResult;
  try {
    parsed = JSON.parse(reply.text) as TributeVerificationResult;
  } catch {
    throw new CheckUnavailableError();
  }
  return {
    isAppropriate: typeof parsed.isAppropriate === 'boolean' ? parsed.isAppropriate : true,
    flagReason: parsed.flagReason || null,
    detectedTradition: parsed.detectedTradition || 'NOT_FOLK_ART',
    traditionMatchesSelected:
      typeof parsed.traditionMatchesSelected === 'boolean' ? parsed.traditionMatchesSelected : true,
    advisoryNote: parsed.advisoryNote || null,
  };
}

/**
 * Service 3: Natural Language Semantic Gallery Search
 */
export async function searchGalleryWithAI(
  query: string,
  tributes: CommunityTribute[]
): Promise<CommunityTribute[]> {
  const cleanQuery = sanitizeUntrustedTagText(query.trim(), 300);
  if (!cleanQuery) return tributes;
  if (tributes.length === 0) return [];

  try {
    enforceClientCooldown('search');

    const catalog = tributes.slice(0, 60).map((t) => ({
      id: sanitizeUntrustedTagText(t.id, 100),
      title: sanitizeUntrustedTagText(t.title, 150),
      tradition: sanitizeUntrustedTagText(t.traditionId, 50),
      artist: sanitizeUntrustedTagText(t.artistName, 100),
      medium: sanitizeUntrustedTagText(t.mediumUsed || '', 200),
      description: sanitizeUntrustedTagText(t.description || '', 400),
      reflection: sanitizeUntrustedTagText(t.statement || '', 400),
      motifs: t.motifs.slice(0, 12).map((m) => sanitizeUntrustedTagText(m.title, 80)),
      pigments: t.swatches.slice(0, 12).map((s) => sanitizeUntrustedTagText(s.label, 80)),
    }));

    const reply = await askServer({
      action: 'search',
      query: cleanQuery,
      catalog,
    });

    if (reply) {
      const matchedIds: string[] = JSON.parse(reply.text);
      if (Array.isArray(matchedIds)) {
        const idMap = new Map(tributes.map((t) => [t.id, t]));
        const results: CommunityTribute[] = [];
        matchedIds.forEach((id) => {
          const item = idMap.get(id);
          if (item) results.push(item);
        });
        return results;
      }
    }
  } catch (err) {
    console.warn('[KalaKathaAI] Semantic search fallback to local token search:', err);
  }

  // Local fallback token search
  const q = cleanQuery.toLowerCase();
  const tokens = q.split(/\s+/).filter(Boolean);

  return tributes.filter((t) => {
    const corpus = [
      t.title,
      t.artistName,
      t.artistRole || '',
      t.traditionId,
      t.description || '',
      t.statement || '',
      t.mediumUsed || '',
      ...t.motifs.map((m) => m.title),
      ...t.swatches.map((s) => `${s.label} ${s.hex}`),
    ]
      .join(' ')
      .toLowerCase();

    return tokens.every((tok) => corpus.includes(tok));
  });
}

export function ensureClickableLinks(text: string, query: string): string {
  if (!text) return text;

  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/;
  if (linkRegex.test(text)) {
    return text;
  }

  const bracketRegex = /\[([^\]]+)\]/;
  const bracketMatch = text.match(bracketRegex);
  if (bracketMatch) {
    const clean = bracketMatch[1].trim().toLowerCase();
    if (
      clean.includes('warli') ||
      clean.includes('kalamkari') ||
      clean.includes('phad') ||
      clean.includes('gond') ||
      clean.includes('madhubani') ||
      clean.includes('lineage') ||
      clean.includes('perspective') ||
      clean.includes('story') ||
      clean.includes('stories') ||
      clean.includes('studio') ||
      clean.includes('canvas') ||
      clean.includes('archive') ||
      clean.includes('map')
    ) {
      return text;
    }
  }

  const combined = `${query} ${text}`.toLowerCase();
  const suggestions: string[] = [];

  if (combined.includes('warli') || combined.includes('tarpa') || combined.includes('maharashtra') || combined.includes('savasini')) {
    suggestions.push('[Explore Warli Tradition](/tradition/warli)');
  }
  if (combined.includes('kalamkari') || combined.includes('srikalahasti') || combined.includes('kalam') || combined.includes('machilipatnam')) {
    suggestions.push('[Explore Kalamkari Tradition](/tradition/kalamkari)');
  }
  if (combined.includes('phad') || combined.includes('bhopa') || combined.includes('bhilwara') || combined.includes('pabuji')) {
    suggestions.push('[Explore Phad Tradition](/tradition/phad)');
  }
  if (combined.includes('gond') || combined.includes('pardhan') || combined.includes('digna') || combined.includes('madhya pradesh')) {
    suggestions.push('[Explore Gond Tradition](/tradition/gond)');
  }
  if (combined.includes('madhubani') || combined.includes('mithila') || combined.includes('kohbar') || combined.includes('bihar')) {
    suggestions.push('[Explore Madhubani Tradition](/tradition/madhubani)');
  }
  if (
    combined.includes('perspective') ||
    combined.includes('story') ||
    combined.includes('stories') ||
    combined.includes('reflection') ||
    combined.includes('cultural exchange')
  ) {
    suggestions.push('[Hall of Living Perspectives](/prayoga/perspectives)');
    if (combined.includes('share') || combined.includes('submit') || combined.includes('write')) {
      suggestions.push('[Share Your Story](/prayoga/perspectives/submit)');
    }
  }
  if (combined.includes('submit') || combined.includes('create') || combined.includes('upload') || combined.includes('tribute') || combined.includes('share art')) {
    suggestions.push('[Share Your Artwork](/lineage/submit)');
  }
  if (combined.includes('gallery') || combined.includes('lineage') || combined.includes('community') || combined.includes('hall') || combined.includes('exhibit')) {
    suggestions.push('[Hall of Living Lineage](/lineage)');
  }
  if (combined.includes('pigment') || combined.includes('binder') || combined.includes('chemistry') || combined.includes('color') || combined.includes('rasayana') || combined.includes('geru') || combined.includes('indigo')) {
    suggestions.push('[Rasāyana Studio](/prayoga/rasayana)');
  }
  if (combined.includes('compare') || combined.includes('parallel') || combined.includes('difference') || combined.includes('versus') || combined.includes('vs') || combined.includes('contrast')) {
    suggestions.push('[Parallel Canvases](/parallel-canvases)');
  }
  if (combined.includes('archive') || combined.includes('gi') || combined.includes('cooperative') || combined.includes('guild')) {
    suggestions.push('[Verified Archives](/archives)');
  }
  if (combined.includes('magazine') || combined.includes('booklet') || combined.includes('edition') || combined.includes('pdf')) {
    suggestions.push('[KalāKathā Magazines](/magazines)');
  }

  if (suggestions.length === 0) {
    suggestions.push('[Home page](/)', '[Hall of Living Perspectives](/prayoga/perspectives)');
  } else if (suggestions.length === 1) {
    if (!suggestions[0].includes('/prayoga/perspectives') && !suggestions[0].includes('/lineage')) {
      suggestions.push('[Hall of Living Perspectives](/prayoga/perspectives)');
    } else {
      suggestions.push('[Home page](/)');
    }
  }

  const unique = Array.from(new Set(suggestions)).slice(0, 2);
  return `${text.trim()}\n\nYou can also open: ${unique.join(' • ')}`;
}

/**
 * Curated heritage fallback knowledge base providing rich cultural domain responses
 * when upstream AI services are unconfigured, rate-limited, or temporarily unreachable.
 */
export function getCuratorialFallbackResponse(userMessage: string): string {
  const q = userMessage.toLowerCase().trim();

  if (q.includes('warli') || q.includes('varli') || q.includes('tarpa') || q.includes('savasini') || q.includes('chawk')) {
    return `**Warli** comes from Maharashtra. People paint it on red mud walls with white rice paste and a chewed bamboo stick, using circles, triangles and lines. Open the [Warli page](/tradition/warli) to see the motifs.`;
  }

  if (q.includes('kalamkari') || q.includes('kalam') || q.includes('srikalahasti') || q.includes('machilipatnam') || q.includes('swarnamukhi')) {
    return `**Kalamkari** comes from Andhra Pradesh. In Srikalahasti it is drawn on cotton with a bamboo pen, and in Machilipatnam it is printed with wooden blocks. Read more on the [Kalamkari page](/tradition/kalamkari).`;
  }

  if (q.includes('phad') || q.includes('bhopa') || q.includes('bhilwara') || q.includes('shahpura') || q.includes('rawanhattha') || q.includes('pabuji')) {
    return `**Phad** comes from Rajasthan. It is a long painted cloth. Singers unroll it after dark and sing the story of the hero Pabuji until morning. Read more on the [Phad page](/tradition/phad).`;
  }

  if (q.includes('gond') || q.includes('pardhan') || q.includes('patangarh') || q.includes('mahua') || q.includes('bana')) {
    return `**Gond** comes from Madhya Pradesh. Animals and trees are filled from edge to edge with small dots and lines, and every artist has a pattern of their own. Read more on the [Gond page](/tradition/gond).`;
  }

  if (q.includes('madhubani') || q.includes('mithila') || q.includes('kohbar') || q.includes('kachni') || q.includes('bharni') || q.includes('aripana')) {
    return `**Madhubani** comes from Bihar. Women first painted it on the walls of their homes, for weddings and festivals. It has double outlines and no empty space. Read more on the [Madhubani page](/tradition/madhubani).`;
  }

  if (q.includes('rasayana') || q.includes('chemistry') || q.includes('binder') || q.includes('pigment') || q.includes('alchemy') || q.includes('lab') || q.includes('studio')) {
    return `In the [Rasāyana Studio](/prayoga/rasayana) you can mix a natural colour with a natural binder and see how the paint behaves on mud, cloth or paper.`;
  }

  if (q.includes('parallel') || q.includes('canvas') || q.includes('compare') || q.includes('matrix') || q.includes('comparison')) {
    return `In [Parallel Canvases](/parallel-canvases) you can put any two of the five arts next to each other and compare them.`;
  }

  if (
    q.includes('perspective') ||
    q.includes('perspectives') ||
    q.includes('story') ||
    q.includes('stories') ||
    q.includes('reflection') ||
    q.includes('exchange')
  ) {
    return `In the [Hall of Living Perspectives](/prayoga/perspectives) visitors tell stories from their own lives. You can [tell yours](/prayoga/perspectives/submit) too, also as a guest.`;
  }

  if (q.includes('lineage') || q.includes('tribute') || q.includes('submit') || q.includes('contribute') || q.includes('community') || q.includes('exhibit')) {
    return `There are two places to share. Artworks go into the [Hall of Living Lineage](/lineage), and stories go into the [Hall of Living Perspectives](/prayoga/perspectives). You can post in both without an account.`;
  }

  if (q.includes('quiz') || q.includes('certificate') || q.includes('badge') || q.includes('score') || q.includes('test') || q.includes('seal')) {
    return `There is a quiz with 5 questions at the bottom of every art page. Afterwards you can make a certificate. If you have also opened all 5 points on the artwork, you get a seal. You could start with [Warli](/tradition/warli).`;
  }

  if (q.includes('archive') || q.includes('cooperative') || q.includes('gi') || q.includes('registry') || q.includes('guild')) {
    return `On the [Verified Archives](/archives) page you find six real schools, groups and shops that work with these arts, with links to their websites.`;
  }

  if (q.includes('what is') || q.includes('about') || q.includes('kalakatha') || q.includes('kala katha') || q.includes('help') || q.includes('overview') || q.includes('hello') || q.includes('hi')) {
    return `**KalāKathā** is a website about five Indian arts: Warli, Kalamkari, Phad, Gond and Madhubani. Start with the map on the [home page](/), or try mixing paint in the [Rasāyana Studio](/prayoga/rasayana).`;
  }

  return `I don’t have a good answer to that right now. You can look at the five arts on the [home page](/), mix paint in the [Rasāyana Studio](/prayoga/rasayana), or read stories in the [Hall of Living Perspectives](/prayoga/perspectives).`;
}

/** Who gave the answer: the site itself, the AI, or nobody (a prepared reply was shown). */
type AnsweredBy = 'site' | 'ai' | 'none';

/** Keeps the chat of a logged-in member. A guest's chat is never saved. */
function saveChatMessage(sessionId: string, userQuery: string, botResponse: string, answeredBy: AnsweredBy): void {
  const uid = auth.currentUser?.uid;
  if (!uid || isGuestUser()) return;

  // Two people can use the same browser tab after each other, so the chat belongs to one of them
  const chatId = `${sessionId}_${uid.slice(0, 8)}`;
  const sessionRef = doc(db, 'chatbot_sessions', chatId);
  const batch = writeBatch(db);
  batch.set(sessionRef, { sessionId: chatId, userId: uid, updatedAt: serverTimestamp() }, { merge: true });
  batch.set(doc(collection(sessionRef, 'messages')), {
    sessionId: chatId,
    userId: uid,
    userQuery,
    botResponse,
    answeredBy,
    timestamp: serverTimestamp(),
  });
  batch.commit().catch((err) => {
    console.warn('[KalaKathaAI] The chat was not saved:', err);
    reportProblem('chat', err);
  });
}

/**
 * Service 4: Intro & Support Chatbot Engine (`askKalakathaChatbot` / `handleChatbotQuery`)
 * Resolves navigation commands and in-platform factual questions locally in <30ms first,
 * escalating to `/api/ai` (Intro & Support key path) only for external/extended queries.
 */
export async function askKalakathaChatbot(
  sessionId: string,
  userId: string = 'anonymous',
  userMessage: string,
  history: ChatTurn[] = [],
  currentPath?: string
): Promise<string> {
  const q = sanitizeUntrustedTagText(userMessage.trim(), 800);
  if (!q) return 'Type a question about the five arts or about this site.';

  // Layer 1-4 Multi-Layer Neural & Local Retrieval Engine (0 API tokens, <40ms)
  const localMatch = await queryLocalCuratorEngine(q, currentPath);
  if (localMatch.handledLocally && localMatch.formattedResponse) {
    const botResponse = ensureClickableLinks(localMatch.formattedResponse.slice(0, 4500), q);
    saveChatMessage(sessionId, q, botResponse, 'site');
    return botResponse;
  }

  try {
    enforceClientCooldown('chat');

    const priorTurns =
      history.length > 0 && history[history.length - 1].text === userMessage.trim()
        ? history.slice(0, -1)
        : history;

    const boundedHistory = priorTurns.slice(-4).map((turn) => ({
      role: turn.role,
      text: sanitizeUntrustedTagText(turn.text, 600),
    }));

    const reply = await askServer({
      action: 'chat',
      message: q,
      history: boundedHistory,
    });

    if (!reply) {
      const prepared = getCuratorialFallbackResponse(q);
      keepUnansweredQuestion(q, 'ai_unavailable');
      saveChatMessage(sessionId, q, prepared, 'none');
      return prepared;
    }

    if (reply.unsure) keepUnansweredQuestion(q, 'no_answer');
    const botResponse = reply.text.replace(/\bGemini\b/gi, 'KalāKathā AI').slice(0, 4500);
    saveChatMessage(sessionId, q, botResponse, 'ai');

    return ensureClickableLinks(botResponse, q);
  } catch (err) {
    if (err instanceof VisitorMessageError) return err.message;
    console.warn('[KalaKathaAI] Live API call failed, providing curatorial response:', err);
    return getCuratorialFallbackResponse(q);
  }
}

export const handleChatbotQuery = askKalakathaChatbot;

export async function askKalaKathaAI(
  userMessage: string,
  history: ChatTurn[] = [],
  sessionId: string = 'default-session',
  userId: string = 'anonymous',
  currentPath?: string
): Promise<string> {
  return askKalakathaChatbot(sessionId, userId, userMessage, history, currentPath);
}
