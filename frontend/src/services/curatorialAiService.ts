import { GoogleGenAI } from '@google/genai';
import { CommunityTribute } from '../types/communityTribute';

const apiKey = import.meta.env.VITE_GEMINI_LINEAGE_API_KEY || '';

// Initialize client if API key is present
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export interface VerificationParams {
  imageFile: File | string;
  title: string;
  tradition: string; // e.g. 'warli', 'kalamkari', or label 'Warli'
  description: string;
  reflection: string;
}

export type DetectedTradition = 'WARLI' | 'KALAMKARI' | 'PHAD' | 'GOND' | 'MADHUBANI' | 'UNKNOWN';

export interface TributeVerificationResult {
  isAppropriate: boolean;
  flagReason: string | null;
  detectedTradition: DetectedTradition;
  traditionMatchesSelected: boolean;
  advisoryNote: string | null;
}

const LOCAL_SPAM_PATTERNS = [
  /\b(spam|inappropriate|nsfw|xxx|scam|casino|crypto|viagra|buy now|click here|free money)\b/i,
  /(.)\1{5,}/,
  /\b(asdf|qwerty|test1234|lorem ipsum)\b/i,
];

const TRADITION_KEYWORD_MAP: Record<DetectedTradition, string[]> = {
  WARLI: ['warli', 'tarpa', 'palghat', 'chauk', 'geru', 'rice paste', 'sahyadri', 'dahanu', 'concentric spiral', 'triangular'],
  KALAMKARI: ['kalamkari', 'srikalahasti', 'machilipatnam', 'kalam', 'kasimi', 'myrobalan', 'chay root', 'madder', 'indigo', 'kalpavriksha', 'pushkarini'],
  PHAD: ['phad', 'pabuji', 'devnarayan', 'bhopa', 'bhopi', 'shahpura', 'bhilwara', 'ravel', 'heroic scroll', 'kavad'],
  GOND: ['gond', 'pardhan', 'bana', 'digna', 'patangarh', 'mahua', 'bara deo', 'jangarh', 'dot-and-dash'],
  MADHUBANI: ['madhubani', 'mithila', 'kohbar', 'aripan', 'kachni', 'bharni', 'godna', 'tantrik', 'jitwarpur', 'bamboo nib'],
  UNKNOWN: [],
};

/**
 * Converts a File or image source to base64 inline data for multimodal processing.
 */
async function extractBase64Data(imageInput: File | string): Promise<{ mimeType: string; data: string } | null> {
  try {
    if (imageInput instanceof File) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const res = reader.result as string;
          const match = res.match(/^data:([^;]+);base64,(.+)$/);
          if (match) {
            resolve({ mimeType: match[1], data: match[2] });
          } else {
            resolve(null);
          }
        };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(imageInput);
      });
    }

    if (typeof imageInput === 'string') {
      if (imageInput.startsWith('data:')) {
        const match = imageInput.match(/^data:([^;]+);base64,(.+)$/);
        if (match) {
          return { mimeType: match[1], data: match[2] };
        }
      }
      // If it's a remote URL, try to fetch it as blob
      if (/^https?:\/\//i.test(imageInput)) {
        try {
          const res = await fetch(imageInput);
          const blob = await res.blob();
          return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const str = reader.result as string;
              const match = str.match(/^data:([^;]+);base64,(.+)$/);
              if (match) {
                resolve({ mimeType: match[1], data: match[2] });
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
    }
  } catch (err) {
    console.warn('[CuratorialAI] Error parsing image bytes:', err);
  }
  return null;
}

/**
 * Service 1: Inline Text Refinement
 * Condenses, styles, and refines curatorial description or artist reflection.
 */
export async function refineTextWithAI(
  text: string,
  field: 'description' | 'reflection'
): Promise<string> {
  const raw = text.trim();
  if (!raw) return '';

  if (ai) {
    try {
      const systemInstruction = `You are a curatorial assistant for an indigenous Indian art archive.
Rules:
1. Correct spelling and grammatical errors.
2. Fix punctuation and sentence flow.
3. Retain the contributor's personal tone, creative choices, and regional art vocabulary (e.g., geru, rice flour paste, kalam, mordant, cowdung wash, tarpa).
4. If the text exceeds 180 words, condense it smoothly below 180 words without removing key cultural details.
Return ONLY the refined text. No introductory remarks, quotes, or markdown explanations.`;

      const prompt = `Refine this ${
        field === 'description' ? 'artwork description' : 'curatorial reflection'
      }:\n\n${raw}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      const refined = response.text?.trim();
      if (refined) {
        return refined;
      }
    } catch (err) {
      console.warn('[CuratorialAI] Gemini text refinement encountered an issue, falling back to local heuristic:', err);
    }
  }

  // Graceful local heuristic fallback if API key is missing or offline
  const cleaned = raw.replace(/\s+/g, ' ').replace(/[.!?]+$/, '');
  const capitalized = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  return `${capitalized}. Documented and curated for the living lineage archive.`;
}

/**
 * Service 2: Multimodal Submission Verification
 * Evaluates image content & metadata for spam, appropriateness, and tradition accuracy.
 */
export async function verifyTributeSubmission(
  params: VerificationParams
): Promise<TributeVerificationResult> {
  const { imageFile, title, tradition, description, reflection } = params;
  const normalizedSelectedTradition = tradition.toUpperCase().trim();

  if (ai) {
    try {
      const inlineData = await extractBase64Data(imageFile);

      const systemInstruction = `You are a curatorial validator for an archive preserving Warli, Kalamkari, Phad, Gond, and Madhubani traditions.
Evaluate the uploaded image and text metadata.
1. Check for spam, blank images, memes, selfies, or offensive content.
2. Identify the visual folk art tradition shown in the image.

Return strict JSON matching this schema:
{
  "isAppropriate": boolean,
  "flagReason": string | null,
  "detectedTradition": "WARLI" | "KALAMKARI" | "PHAD" | "GOND" | "MADHUBANI" | "UNKNOWN",
  "traditionMatchesSelected": boolean,
  "advisoryNote": string | null
}`;

      const promptText = `Evaluate this tribute submission:
Artwork Title: ${title}
Contributor Selected Tradition: ${tradition}
Medium / Technique: Traditional Folk Art
Artwork Description: ${description}
Curatorial Reflection: ${reflection}

Analyze the visual motifs, lines, patterns, and themes against the traditions of Warli, Kalamkari, Phad, Gond, and Madhubani.
Return ONLY valid JSON matching the specified schema.`;

      const contents: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];
      if (inlineData) {
        contents.push({ inlineData });
      }
      contents.push({ text: promptText });

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
        },
      });

      const responseText = response.text?.trim();
      if (responseText) {
        try {
          const parsed = JSON.parse(responseText) as TributeVerificationResult;
          // Ensure valid structure
          return {
            isAppropriate: typeof parsed.isAppropriate === 'boolean' ? parsed.isAppropriate : true,
            flagReason: parsed.flagReason || null,
            detectedTradition: parsed.detectedTradition || 'UNKNOWN',
            traditionMatchesSelected: typeof parsed.traditionMatchesSelected === 'boolean' ? parsed.traditionMatchesSelected : true,
            advisoryNote: parsed.advisoryNote || null,
          };
        } catch (jsonErr) {
          console.warn('[CuratorialAI] Failed to parse JSON response from Gemini:', jsonErr);
        }
      }
    } catch (err) {
      console.warn('[CuratorialAI] Multimodal verification error, applying local rule engine:', err);
    }
  }

  // Graceful rule-based fallback
  const combinedText = `${title} ${tradition} ${description} ${reflection}`.toLowerCase();
  const matchedSpam = LOCAL_SPAM_PATTERNS.some((r) => r.test(combinedText));
  const wordCount = (description.trim() + ' ' + reflection.trim()).split(/\s+/).filter(Boolean).length;

  if (matchedSpam || wordCount < 3) {
    return {
      isAppropriate: false,
      flagReason: matchedSpam
        ? 'This submission contains promotional or unverified language that violates archive standards.'
        : 'The provided description and reflection are too brief to meet archival documentation standards.',
      detectedTradition: 'UNKNOWN',
      traditionMatchesSelected: true,
      advisoryNote: null,
    };
  }

  // Check detected tradition heuristics
  let highestTradition: DetectedTradition = 'UNKNOWN';
  let highestScore = 0;

  (Object.keys(TRADITION_KEYWORD_MAP) as DetectedTradition[]).forEach((tradKey) => {
    if (tradKey === 'UNKNOWN') return;
    const keywords = TRADITION_KEYWORD_MAP[tradKey];
    const score = keywords.reduce((acc, kw) => acc + (combinedText.includes(kw) ? 1 : 0), 0);
    if (score > highestScore) {
      highestScore = score;
      highestTradition = tradKey;
    }
  });

  const isMismatch =
    highestScore >= 2 &&
    highestTradition !== 'UNKNOWN' &&
    !normalizedSelectedTradition.includes(highestTradition);

  return {
    isAppropriate: true,
    flagReason: null,
    detectedTradition: highestTradition,
    traditionMatchesSelected: !isMismatch,
    advisoryNote: isMismatch
      ? `Curatorial Advisory: This artwork's visual and textual elements strongly resemble ${highestTradition}. Did you intend to select ${highestTradition}?`
      : null,
  };
}

/**
 * Service 3: Natural Language Semantic Gallery Search
 * Uses Gemini to interpret queries and match tributes semantically, with local token fallback.
 */
export async function searchGalleryWithAI(
  query: string,
  tributes: CommunityTribute[]
): Promise<CommunityTribute[]> {
  const cleanQuery = query.trim();
  if (!cleanQuery) return tributes;
  if (tributes.length === 0) return [];

  if (ai) {
    try {
      const catalog = tributes.map((t) => ({
        id: t.id,
        title: t.title,
        tradition: t.traditionId,
        artist: t.artistName,
        medium: t.mediumUsed,
        description: t.description || '',
        reflection: t.statement,
        motifs: t.motifs.map((m) => m.title),
        pigments: t.swatches.map((s) => s.label),
      }));

      const systemInstruction = `You are a semantic search assistant for an indigenous Indian art archive.
Given a user's natural language search query and an array of artwork metadata, identify and rank the artworks that match the query semantically, thematically, culturally, by motif, pigment, medium, or style.
Return a strict JSON array of string IDs representing matched artworks in descending order of relevance. E.g. ["id_1", "id_2"]. If no artworks are relevant, return [].`;

      const prompt = `User Query: "${cleanQuery}"
Artwork Catalog:
${JSON.stringify(catalog, null, 2)}

Return ONLY the JSON array of matching IDs.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
        },
      });

      const responseText = response.text?.trim();
      if (responseText) {
        try {
          const matchedIds: string[] = JSON.parse(responseText);
          if (Array.isArray(matchedIds)) {
            const idMap = new Map(tributes.map((t) => [t.id, t]));
            const results: CommunityTribute[] = [];
            matchedIds.forEach((id) => {
              const item = idMap.get(id);
              if (item) results.push(item);
            });
            return results;
          }
        } catch (jsonErr) {
          console.warn('[CuratorialAI] Failed to parse search IDs from Gemini response:', jsonErr);
        }
      }
    } catch (err) {
      console.warn('[CuratorialAI] Semantic search API error, falling back to local token search:', err);
    }
  }

  // Local fallback search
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

