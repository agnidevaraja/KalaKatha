import { LOCAL_CURATOR_MATRIX, LocalCuratorEntry } from '../data/localCuratorMatrix';
import type { NeuralCandidateMatch } from '../workers/curatorEmbeddingWorker';

export interface LocalCuratorResult {
  handledLocally: boolean;
  entry?: LocalCuratorEntry;
  score?: number;
  layer?: 'exact' | 'substring' | 'neural_hybrid' | 'bm25_fuzzy';
  formattedResponse?: string;
  escalationReason?: string;
}

const LEXICAL_CONFIDENCE_THRESHOLD = 0.62;
const NEURAL_CONFIDENCE_THRESHOLD = 0.52;
const WORKER_SEARCH_TIMEOUT_MS = 1800;

const STOPWORDS = new Set<string>([
  'a',
  'an',
  'the',
  'is',
  'are',
  'was',
  'were',
  'be',
  'been',
  'being',
  'am',
  'do',
  'does',
  'did',
  'can',
  'could',
  'would',
  'should',
  'will',
  'shall',
  'may',
  'might',
  'must',
  'of',
  'in',
  'on',
  'at',
  'by',
  'for',
  'with',
  'from',
  'to',
  'into',
  'about',
  'around',
  'as',
  'it',
  'its',
  'this',
  'that',
  'these',
  'those',
  'i',
  'me',
  'my',
  'we',
  'us',
  'our',
  'you',
  'your',
  'they',
  'them',
  'their',
  'and',
  'or',
  'but',
  'if',
  'so',
  'please',
  'kindly',
  'tell',
  'explain',
  'describe',
  'give',
  'any',
  'some',
  'few',
  'several',
  'more',
  'there',
  'here',
]);

const LIGHT_QUANTIFIERS = new Set<string>([
  'what',
  'how',
  'when',
  'where',
  'why',
  'who',
  'which',
  'happens',
  'list',
  'main',
  'key',
  'top',
  'most',
  'all',
]);

const NAV_VERBS = new Set<string>([
  'open',
  'go',
  'take',
  'navigate',
  'visit',
  'show',
  'view',
  'launch',
  'switch',
  'enter',
  'find',
  'see',
  'jump',
  'redirect',
  'bring',
]);

const MULTI_WORD_PHONETICS: Array<[RegExp, string]> = [
  [/\bkalam\s+kari\b/g, 'kalamkari'],
  [/\bcolumn\s+carry\b/g, 'kalamkari'],
  [/\bcall\s+im\s+kari\b/g, 'kalamkari'],
  [/\bmadhu\s+bani\b/g, 'madhubani'],
  [/\bkala\s+katha\b/g, 'kalakatha'],
  [/\bcall\s+a\s+katha\b/g, 'kalakatha'],
  [/\bcolour\s+lab\b/g, 'rasayana studio'],
  [/\bcolor\s+lab\b/g, 'rasayana studio'],
  [/\bpigment\s+lab\b/g, 'rasayana studio'],
  [/\bchemistry\s+lab\b/g, 'rasayana studio'],
  [/\bmaterial\s+science\s+lab\b/g, 'rasayana studio'],
  [/\bgum\s+arabic\b/g, 'babool gum'],
  [/\barabic\s+gum\b/g, 'babool gum'],
  [/\bacacia\s+gum\b/g, 'babool gum'],
  [/\bchay\s+root\b/g, 'chay root'],
  [/\bkalpa\s+vriksha\b/g, 'kalpavriksha'],
  [/(^|\s)path\s+(scroll|painting|art|tradition|rajasthan|mewar|bhilwara|shahpura|bhopa)\b/g, '$1phad $2'],
  [/\b(open|go\s+to|take\s+me\s+to|navigate\s+to|visit|show\s+me|explore)\s+path\b/g, '$1 phad'],
];

const SINGLE_WORD_PHONETICS: Record<string, string> = {
  worley: 'warli',
  warly: 'warli',
  wallet: 'warli',
  wally: 'warli',
  varli: 'warli',
  varlee: 'warli',
  warlee: 'warli',
  fad: 'phad',
  fadd: 'phad',
  fadh: 'phad',
  padh: 'phad',
  gone: 'gond',
  gonde: 'gond',
  goond: 'gond',
  gound: 'gond',
  calamari: 'kalamkari',
  kalamkaari: 'kalamkari',
  kalmkari: 'kalamkari',
  kalamkary: 'kalamkari',
  madhubhani: 'madhubani',
  madubani: 'madhubani',
  madhuvani: 'madhubani',
  mithla: 'madhubani',
  rasayan: 'rasayana',
  rasayna: 'rasayana',
  rasyanna: 'rasayana',
  kalakata: 'kalakatha',
  kalakathaa: 'kalakatha',
  prayog: 'prayoga',
  priyoga: 'prayoga',
  tarppa: 'tarpa',
  torpa: 'tarpa',
  bopa: 'bhopa',
  boppa: 'bhopa',
  rawanhatha: 'rawanhattha',
  ravanhatha: 'rawanhattha',
  ravanhatta: 'rawanhattha',
  kachini: 'kachni',
  katchni: 'kachni',
  barni: 'bharni',
  bharani: 'bharni',
  kobar: 'kohbar',
  kobhar: 'kohbar',
  geroo: 'geru',
  jangar: 'jangarh',
  magazin: 'magazine',
};

const EXTERNAL_OR_EXTENDED_PATTERNS: RegExp[] = [
  /\b(?:picasso|van\s+gogh|monet|da\s+vinci|michelangelo|rembrandt|frida\s+kahlo|warhol|banksy|basquiat)\b/i,
  /\b(?:renaissance|baroque|impressionis\w*|cubis\w*|surrealis\w*|bauhaus|pop\s+art|ukiyo|origami|aboriginal|maori|aztec|mayan|egyptian)\b/i,
  /\b(?:european|western\s+art|outside\s+india|other\s+countries|chinese\s+art|japanese|korean|african\s+art|greek\s+art|roman\s+art|street\s+art|graffiti)\b/i,
  /\b(?:modern\s+acrylic|acrylic\s+paint\w*|synthetic\s+paint\w*|synthetic\s+dye\w*|oil\s+paint\w*|watercolor\w*|watercolour\w*|gouache|spray\s+paint|latex\s+paint|enamel\s+paint|epoxy|resin\s+art)\b/i,
  /\b(?:digital\s+art|photoshop|procreate|illustrator|nft|midjourney|ai\s+generated|3d\s+print|commercial\s+paint|store\s+bought|amazon|etsy|buy\s+online|price|cost|how\s+much\s+does|shipping|ticket)\b/i,
  /\b(?:write\s+(?:an?\s+)?(?:essay|poem|article|report|paper)|lesson\s+plan|syllabus|research\s+paper|thesis|bibliography)\b/i,
  /\b(?:translate\s+into|in\s+hindi|in\s+tamil|in\s+french|in\s+spanish|in\s+telugu|hypothetical|what\s+if|deeply\s+analyze|critique)\b/i,
  /(?:\/admin\b|\badmin\s+portal\b|\badmin\s+dashboard\b|\bcurator\s+password\b|\badmin\s+password\b)/i,
];

function stripDiacriticsAndPunct(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s/-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Layer 1: Normalizes Unicode diacritics, punctuation, synonyms, and voice-dictation typos.
 */
export function normalizeCuratorQuery(rawQuery: string): string {
  let cleaned = stripDiacriticsAndPunct(rawQuery).replace(/[/-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';

  for (const [pattern, replacement] of MULTI_WORD_PHONETICS) {
    cleaned = cleaned.replace(pattern, replacement);
  }

  const tokens = cleaned.split(' ').filter(Boolean);
  if (tokens.length === 1 && tokens[0] === 'path') {
    return 'phad';
  }

  const mapped = tokens.map((tok) => SINGLE_WORD_PHONETICS[tok] ?? tok);
  return mapped.join(' ');
}

function tokenizeContent(normalizedText: string): string[] {
  if (!normalizedText) return [];
  const rawTokens = normalizedText.split(' ').filter(Boolean);
  const meaningful = rawTokens.filter((t) => !STOPWORDS.has(t) && t.length >= 2);
  return meaningful.length > 0 ? meaningful : rawTokens.filter((t) => t.length >= 2);
}

/**
 * Fast bounded Levenshtein distance returning distance if <= maxDist, otherwise maxDist + 1.
 */
function boundedLevenshtein(a: string, b: string, maxDist: number): number {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  let prev = new Array<number>(lb + 1);
  let curr = new Array<number>(lb + 1);
  for (let j = 0; j <= lb; j += 1) prev[j] = j;

  for (let i = 1; i <= la; i += 1) {
    curr[0] = i;
    let rowMin = curr[0];
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= lb; j += 1) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }

  return prev[lb];
}

// ---------------------------------------------------------------------------
// LAZY SINGLETON INVERTED INDEX FOR 1,646 ENTRIES
// ---------------------------------------------------------------------------

interface IndexedEntryMeta {
  entry: LocalCuratorEntry;
  normTriggers: string[];
  triggerTokenSets: Set<string>[];
  allTokenSet: Set<string>;
  dl: number;
}

interface Posting {
  idx: number;
  tf: number;
}

interface CuratorIndex {
  exactTriggerMap: Map<string, number[]>;
  substringTriggers: Array<{ phrase: string; idx: number; tokenCount: number }>;
  entriesMeta: IndexedEntryMeta[];
  postings: Map<string, Posting[]>;
  idf: Map<string, number>;
  avgDl: number;
  maxIdf: number;
  vocabByLength: Map<number, string[]>;
}

let cachedIndex: CuratorIndex | null = null;

function getOrBuildIndex(): CuratorIndex {
  if (cachedIndex) return cachedIndex;

  const exactTriggerMap = new Map<string, number[]>();
  const substringTriggers: Array<{ phrase: string; idx: number; tokenCount: number }> = [];
  const entriesMeta: IndexedEntryMeta[] = [];
  const postings = new Map<string, Posting[]>();
  const df = new Map<string, number>();
  const vocabSet = new Set<string>();

  let totalDl = 0;
  const N = LOCAL_CURATOR_MATRIX.length;

  for (let idx = 0; idx < N; idx += 1) {
    const entry = LOCAL_CURATOR_MATRIX[idx];
    const normTriggers: string[] = [];
    const triggerTokenSets: Set<string>[] = [];
    const allTokenSet = new Set<string>();
    const termWeights = new Map<string, number>();

    const addWeightedTokens = (tokens: string[], weight: number) => {
      for (const tok of tokens) {
        termWeights.set(tok, (termWeights.get(tok) || 0) + weight);
        allTokenSet.add(tok);
      }
    };

    for (const rawTrig of entry.canonicalTriggers) {
      const norm = normalizeCuratorQuery(rawTrig);
      if (!norm) continue;
      normTriggers.push(norm);

      const list = exactTriggerMap.get(norm);
      if (list) list.push(idx);
      else exactTriggerMap.set(norm, [idx]);

      const trigTokens = tokenizeContent(norm);
      triggerTokenSets.push(new Set(trigTokens));
      addWeightedTokens(trigTokens, 2.8);

      if (norm.length >= 4 && trigTokens.length >= 1) {
        substringTriggers.push({ phrase: norm, idx, tokenCount: trigTokens.length });
      }
    }

    if (entry.actionLabel) {
      addWeightedTokens(tokenizeContent(normalizeCuratorQuery(entry.actionLabel)), 1.4);
    }

    const answerTokens = tokenizeContent(stripDiacriticsAndPunct(entry.answer).replace(/[/-]+/g, ' '));
    const answerFreq = new Map<string, number>();
    for (const tok of answerTokens) {
      answerFreq.set(tok, Math.min(3, (answerFreq.get(tok) || 0) + 1));
      allTokenSet.add(tok);
    }
    for (const [tok, count] of answerFreq.entries()) {
      termWeights.set(tok, (termWeights.get(tok) || 0) + count * 0.55);
    }

    let dl = 0;
    for (const [tok, w] of termWeights.entries()) {
      dl += w;
      df.set(tok, (df.get(tok) || 0) + 1);
      vocabSet.add(tok);
      const pList = postings.get(tok);
      if (pList) pList.push({ idx, tf: w });
      else postings.set(tok, [{ idx, tf: w }]);
    }

    totalDl += dl;
    entriesMeta.push({
      entry,
      normTriggers,
      triggerTokenSets,
      allTokenSet,
      dl,
    });
  }

  substringTriggers.sort((a, b) => b.phrase.length - a.phrase.length);

  const idf = new Map<string, number>();
  let maxIdf = 1;
  for (const [tok, docFreq] of df.entries()) {
    const val = Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5));
    idf.set(tok, val);
    if (val > maxIdf) maxIdf = val;
  }

  const vocabByLength = new Map<number, string[]>();
  for (const word of vocabSet) {
    const bucket = vocabByLength.get(word.length);
    if (bucket) bucket.push(word);
    else vocabByLength.set(word.length, [word]);
  }

  cachedIndex = {
    exactTriggerMap,
    substringTriggers,
    entriesMeta,
    postings,
    idf,
    avgDl: N > 0 ? totalDl / N : 1,
    maxIdf,
    vocabByLength,
  };
  return cachedIndex;
}

function getRouteContextBoost(entry: LocalCuratorEntry, currentRoute?: string): number {
  if (!currentRoute || !entry.route) return 0;
  const cleanRoute = currentRoute.split('?')[0].replace(/\/+$/, '') || '/';
  if (entry.route === cleanRoute) return 0.03;
  const match = cleanRoute.match(/\/tradition\/([a-z]+)/i);
  if (match && entry.route.includes(match[1].toLowerCase())) return 0.025;
  return 0;
}

function pickBestCandidate(
  candidateIndices: number[],
  index: CuratorIndex,
  rawQueryTokens: string[],
  currentRoute?: string
): LocalCuratorEntry {
  const hasNavVerb = rawQueryTokens.some((t) => NAV_VERBS.has(t));
  let best = index.entriesMeta[candidateIndices[0]].entry;
  let bestTieScore = -1;

  for (const idx of candidateIndices) {
    const candidate = index.entriesMeta[idx].entry;
    let tieScore = getRouteContextBoost(candidate, currentRoute);
    if (hasNavVerb && candidate.category === 'navigation') tieScore += 0.1;
    if (!hasNavVerb && candidate.category !== 'navigation') tieScore += 0.05;
    if (tieScore > bestTieScore) {
      bestTieScore = tieScore;
      best = candidate;
    }
  }
  return best;
}

function formatCuratorialEntryResponse(entry: LocalCuratorEntry): string {
  const base = entry.answer.trim();
  if (!entry.route) return base;
  if (base.includes(`](${entry.route})`)) return base;
  const label = entry.actionLabel || 'Explore on KalāKathā';
  return `${base}\n\n[${label}](${entry.route})`;
}

/**
 * Layer 4 Gate: Detects external world knowledge, commercial/synthetic paint comparisons,
 * multi-clause open synthesis, or restricted queries that must escalate to `/api/ai`.
 */
function shouldEscalateExternally(rawQuery: string, normalizedQuery: string): string | null {
  for (const pattern of EXTERNAL_OR_EXTENDED_PATTERNS) {
    if (pattern.test(rawQuery) || pattern.test(normalizedQuery)) {
      return 'external_or_extended_query';
    }
  }

  const wordCount = normalizedQuery.split(' ').filter(Boolean).length;
  const questionMarks = (rawQuery.match(/\?/g) || []).length;
  if (wordCount > 28 || (questionMarks >= 2 && wordCount > 14)) {
    return 'complex_multi_part_query';
  }

  return null;
}

function resolveFuzzyVocabToken(
  qt: string,
  index: CuratorIndex
): { vocabToken: string | null; weight: number; idfVal: number } {
  const exactIdf = index.idf.get(qt);
  if (exactIdf !== undefined) {
    return { vocabToken: qt, weight: 1.0, idfVal: exactIdf };
  }

  if (qt.length >= 4) {
    let matchedWord: string | null = null;
    let bestDist = 99;
    const maxDist = qt.length >= 6 ? 2 : 1;

    for (let len = qt.length - maxDist; len <= qt.length + maxDist; len += 1) {
      const candidates = index.vocabByLength.get(len);
      if (!candidates) continue;
      for (const cand of candidates) {
        if (maxDist === 1 && cand[0] !== qt[0] && cand[cand.length - 1] !== qt[qt.length - 1]) {
          continue;
        }
        const d = boundedLevenshtein(qt, cand, maxDist);
        if (d < bestDist) {
          bestDist = d;
          matchedWord = cand;
          if (d === 1) break;
        }
      }
      if (bestDist === 1) break;
    }

    if (matchedWord) {
      return {
        vocabToken: matchedWord,
        weight: bestDist === 1 ? 0.86 : 0.72,
        idfVal: index.idf.get(matchedWord) || 1,
      };
    }
  }

  return {
    vocabToken: null,
    weight: 0,
    idfVal: Math.max(2.0, index.maxIdf * 0.75),
  };
}

// ---------------------------------------------------------------------------
// WEB WORKER NEURAL EMBEDDING CLIENT (SINGLETON, NON-BLOCKING COLD START)
// ---------------------------------------------------------------------------

interface PendingSearch {
  resolve: (matches: NeuralCandidateMatch[] | null) => void;
  timer: number;
}

let workerInstance: Worker | null = null;
let isWorkerReady = false;
let workerFailed = false;
let nextSearchId = 1;
const pendingSearches = new Map<number, PendingSearch>();

/**
 * Starts loading `Xenova/all-MiniLM-L6-v2` (q8) and `/curator-embeddings.bin` in a
 * dedicated Web Worker on idle/mount without blocking initial render or user clicks.
 */
export function warmupLocalCuratorWorker(): void {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') return;
  if (workerInstance || workerFailed) return;

  try {
    const worker = new Worker(
      new URL('../workers/curatorEmbeddingWorker.ts', import.meta.url),
      { type: 'module' }
    );

    worker.onmessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'ready') {
        isWorkerReady = true;
        return;
      }

      if (data.type === 'results' && typeof data.id === 'number') {
        isWorkerReady = true;
        const pending = pendingSearches.get(data.id);
        if (pending) {
          window.clearTimeout(pending.timer);
          pendingSearches.delete(data.id);
          pending.resolve(Array.isArray(data.matches) ? data.matches : null);
        }
        return;
      }

      if (data.type === 'error') {
        if (typeof data.id === 'number') {
          const pending = pendingSearches.get(data.id);
          if (pending) {
            window.clearTimeout(pending.timer);
            pendingSearches.delete(data.id);
            pending.resolve(null);
          }
        } else {
          workerFailed = true;
          console.warn('[LocalCuratorWorker] Neural warmup error, keeping lexical fallback:', data.error);
        }
      }
    };

    worker.onerror = (err) => {
      workerFailed = true;
      for (const [id, pending] of pendingSearches.entries()) {
        window.clearTimeout(pending.timer);
        pendingSearches.delete(id);
        pending.resolve(null);
      }
      console.warn('[LocalCuratorWorker] Worker runtime error, keeping lexical fallback:', err);
    };

    workerInstance = worker;
    worker.postMessage({ type: 'warmup' });
  } catch (err) {
    workerFailed = true;
    console.warn('[LocalCuratorWorker] Unable to instantiate worker:', err);
  }
}

async function searchWithWorker(query: string, topK = 8): Promise<NeuralCandidateMatch[] | null> {
  if (!workerInstance && !workerFailed) {
    warmupLocalCuratorWorker();
  }
  if (!workerInstance || !isWorkerReady || workerFailed || typeof window === 'undefined') {
    return null;
  }

  return new Promise((resolve) => {
    const id = nextSearchId++;
    const timer = window.setTimeout(() => {
      pendingSearches.delete(id);
      resolve(null);
    }, WORKER_SEARCH_TIMEOUT_MS);

    pendingSearches.set(id, { resolve, timer });
    workerInstance!.postMessage({ type: 'search', id, query, topK });
  });
}

// ---------------------------------------------------------------------------
// HYBRID NEURAL + TYPO-TOLERANT FUSION & LEXICAL COLD-START FALLBACK
// ---------------------------------------------------------------------------

/**
 * Pure fusion stage combining neural cosine similarity (`0.78`) with typo-tolerant domain-term
 * boost (`0.22`) and route alignment (`<= 0.03`), enforcing the `>= 0.52` confidence gate.
 */
export function fuseNeuralMatches(
  rawQuery: string,
  neuralMatches: NeuralCandidateMatch[],
  currentRoute?: string
): LocalCuratorResult {
  const trimmed = String(rawQuery || '').trim();
  const normalized = normalizeCuratorQuery(trimmed);
  if (!normalized || neuralMatches.length === 0) {
    return { handledLocally: false, escalationReason: 'empty_neural_candidates' };
  }

  const externalReason = shouldEscalateExternally(trimmed, normalized);
  if (externalReason) {
    return { handledLocally: false, escalationReason: externalReason };
  }

  const index = getOrBuildIndex();
  const normalizedWords = normalized.split(' ').filter(Boolean);
  const hasNavVerb = normalizedWords.some((w) => NAV_VERBS.has(w));
  const rawTokens = tokenizeContent(normalized);
  const coreTokens = rawTokens.filter((t) => !LIGHT_QUANTIFIERS.has(t) && !NAV_VERBS.has(t));
  const evalTokens = Array.from(new Set(coreTokens.length > 0 ? coreTokens : rawTokens));

  const resolvedTerms = evalTokens.map((qt) => resolveFuzzyVocabToken(qt, index));
  const totalDomainWeight = resolvedTerms.reduce((sum, rt) => sum + rt.idfVal, 0);

  let bestIdx = -1;
  let bestFusedScore = 0;

  for (const cand of neuralMatches) {
    const meta = index.entriesMeta[cand.index];
    if (!meta) continue;

    const neuralScore = Math.max(0, Math.min(1, cand.score));

    // Lightweight typo-tolerant domain-term match against candidate tokens (exact or Levenshtein <= 2)
    let matchedWeight = 0;
    if (totalDomainWeight > 0) {
      for (const rt of resolvedTerms) {
        if (!rt.vocabToken) continue;
        if (meta.allTokenSet.has(rt.vocabToken)) {
          matchedWeight += rt.idfVal * rt.weight;
        } else if (rt.vocabToken.length >= 4) {
          const maxD = rt.vocabToken.length >= 6 ? 2 : 1;
          for (const entryTok of meta.allTokenSet) {
            if (Math.abs(entryTok.length - rt.vocabToken.length) <= maxD) {
              const d = boundedLevenshtein(rt.vocabToken, entryTok, maxD);
              if (d <= maxD) {
                matchedWeight += rt.idfVal * (d === 1 ? 0.85 : 0.72);
                break;
              }
            }
          }
        }
      }
    }

    const domainMatch = totalDomainWeight > 0 ? Math.min(1, matchedWeight / totalDomainWeight) : 0;
    const routeBoost = getRouteContextBoost(meta.entry, currentRoute);
    const intentBoost =
      hasNavVerb && meta.entry.category === 'navigation'
        ? 0.025
        : !hasNavVerb && meta.entry.category !== 'navigation'
        ? 0.015
        : 0;

    const fusedScore = 0.78 * neuralScore + 0.22 * domainMatch + routeBoost + intentBoost;
    if (fusedScore > bestFusedScore) {
      bestFusedScore = fusedScore;
      bestIdx = cand.index;
    }
  }

  if (bestIdx >= 0 && bestFusedScore >= NEURAL_CONFIDENCE_THRESHOLD) {
    const entry = index.entriesMeta[bestIdx].entry;
    return {
      handledLocally: true,
      entry,
      score: Math.min(0.99, Number(bestFusedScore.toFixed(4))),
      layer: 'neural_hybrid',
      formattedResponse: formatCuratorialEntryResponse(entry),
    };
  }

  return {
    handledLocally: false,
    score: Number(bestFusedScore.toFixed(4)),
    escalationReason: 'below_neural_threshold',
  };
}

function runFastExactOrSubstringMatch(
  normalized: string,
  currentRoute?: string
): LocalCuratorResult | null {
  const index = getOrBuildIndex();
  const normalizedWords = normalized.split(' ').filter(Boolean);
  const queryTokens = tokenizeContent(normalized);
  if (queryTokens.length === 0) return null;

  // Fast exact trigger match
  const exactMatches = index.exactTriggerMap.get(normalized);
  if (exactMatches && exactMatches.length > 0) {
    const entry = pickBestCandidate(exactMatches, index, normalizedWords, currentRoute);
    return {
      handledLocally: true,
      entry,
      score: 1.0,
      layer: 'exact',
      formattedResponse: formatCuratorialEntryResponse(entry),
    };
  }

  // Word-bounded strong substring intent match (>= 72% meaningful coverage, or >= 60% with nav verb)
  const paddedQuery = ` ${normalized} `;
  const nonNavQueryTokens = queryTokens.filter((t) => !NAV_VERBS.has(t) && !LIGHT_QUANTIFIERS.has(t));
  const denomTokens = nonNavQueryTokens.length > 0 ? nonNavQueryTokens : queryTokens;
  const hasNavVerb = normalizedWords.some((w) => NAV_VERBS.has(w));

  let bestSubIdx = -1;
  let bestSubScore = 0;

  for (const sub of index.substringTriggers) {
    if (!paddedQuery.includes(` ${sub.phrase} `)) continue;
    const subTokens = tokenizeContent(sub.phrase);
    const matchedQueryCount = denomTokens.filter((qt) => subTokens.includes(qt)).length;
    const coverage = matchedQueryCount / denomTokens.length;
    const requiredCoverage = hasNavVerb ? 0.6 : 0.72;
    if (coverage >= requiredCoverage) {
      const candidate = index.entriesMeta[sub.idx].entry;
      const candidateScore =
        0.88 +
        coverage * 0.08 +
        getRouteContextBoost(candidate, currentRoute) +
        (hasNavVerb && candidate.category === 'navigation' ? 0.03 : 0);
      if (candidateScore > bestSubScore) {
        bestSubScore = candidateScore;
        bestSubIdx = sub.idx;
      }
      if (coverage === 1) break;
    }
  }

  if (bestSubIdx >= 0 && bestSubScore >= LEXICAL_CONFIDENCE_THRESHOLD) {
    const entry = index.entriesMeta[bestSubIdx].entry;
    return {
      handledLocally: true,
      entry,
      score: Math.min(0.98, bestSubScore),
      layer: 'substring',
      formattedResponse: formatCuratorialEntryResponse(entry),
    };
  }

  return null;
}

function runLexicalColdStartFallback(
  normalized: string,
  currentRoute?: string
): LocalCuratorResult {
  const index = getOrBuildIndex();
  const normalizedWords = normalized.split(' ').filter(Boolean);
  const rawTokens = tokenizeContent(normalized);
  const strippedTokens = rawTokens.filter((t) => !LIGHT_QUANTIFIERS.has(t));
  const queryTokens = strippedTokens.length > 0 ? strippedTokens : rawTokens;
  if (queryTokens.length === 0) {
    return { handledLocally: false, escalationReason: 'no_content_tokens' };
  }

  const k1 = 1.5;
  const b = 0.75;
  const uniqueQueryTokens = Array.from(new Set(queryTokens));
  const resolvedTerms = uniqueQueryTokens.map((qt) => resolveFuzzyVocabToken(qt, index));
  const totalQueryIdf = resolvedTerms.reduce((acc, rt) => acc + rt.idfVal, 0);

  if (totalQueryIdf <= 0) {
    return { handledLocally: false, escalationReason: 'zero_idf' };
  }

  const docAccum = new Map<number, { bm25: number; matchedIdf: number; matchedTerms: Set<string> }>();

  for (const rt of resolvedTerms) {
    if (!rt.vocabToken) continue;
    const pList = index.postings.get(rt.vocabToken);
    if (!pList) continue;

    for (const posting of pList) {
      const dl = index.entriesMeta[posting.idx].dl || 1;
      const tfNorm = (posting.tf * (k1 + 1)) / (posting.tf + k1 * (1 - b + b * (dl / index.avgDl)));
      const delta = rt.idfVal * tfNorm * rt.weight;

      let acc = docAccum.get(posting.idx);
      if (!acc) {
        acc = { bm25: 0, matchedIdf: 0, matchedTerms: new Set<string>() };
        docAccum.set(posting.idx, acc);
      }
      acc.bm25 += delta;
      if (!acc.matchedTerms.has(rt.vocabToken)) {
        acc.matchedTerms.add(rt.vocabToken);
        acc.matchedIdf += rt.idfVal * rt.weight;
      }
    }
  }

  const hasNavVerb = normalizedWords.some((w) => NAV_VERBS.has(w));
  const resolvedVocabTokens = resolvedTerms
    .map((rt) => rt.vocabToken)
    .filter((v): v is string => v !== null);

  let bestIdx = -1;
  let bestScore = 0;

  for (const [idx, acc] of docAccum.entries()) {
    const meta = index.entriesMeta[idx];
    const idfCoverage = acc.matchedIdf / totalQueryIdf;
    const bm25Strength = acc.bm25 / (acc.bm25 + 2.1 * Math.sqrt(uniqueQueryTokens.length));

    let maxTriggerOverlap = 0;
    for (const tSet of meta.triggerTokenSets) {
      if (tSet.size === 0) continue;
      let hits = 0;
      for (const rvt of resolvedVocabTokens) {
        if (tSet.has(rvt)) hits += 1;
      }
      const overlap = hits / Math.max(uniqueQueryTokens.length, 1);
      if (overlap > maxTriggerOverlap) maxTriggerOverlap = overlap;
    }

    const intentAlign =
      hasNavVerb && meta.entry.category === 'navigation'
        ? 0.04
        : !hasNavVerb && meta.entry.category !== 'navigation'
        ? 0.03
        : 0;

    const finalScore =
      0.54 * idfCoverage +
      0.32 * bm25Strength +
      0.14 * maxTriggerOverlap +
      getRouteContextBoost(meta.entry, currentRoute) +
      intentAlign;

    if (finalScore > bestScore) {
      bestScore = finalScore;
      bestIdx = idx;
    }
  }

  if (bestIdx >= 0 && bestScore >= LEXICAL_CONFIDENCE_THRESHOLD) {
    const entry = index.entriesMeta[bestIdx].entry;
    return {
      handledLocally: true,
      entry,
      score: Math.min(0.99, Number(bestScore.toFixed(4))),
      layer: 'bm25_fuzzy',
      formattedResponse: formatCuratorialEntryResponse(entry),
    };
  }

  return {
    handledLocally: false,
    score: Number(bestScore.toFixed(4)),
    escalationReason: 'below_confidence_threshold',
  };
}

/**
 * Resolves user queries locally across:
 * 1) Layer 1 phonetic & synonym normalization
 * 2) Layer 4 External / Extended-Thinking escalation gate
 * 3) Fast Exact / Direct-Route match (<2ms)
 * 4) Dedicated Web Worker neural semantic search (`Xenova/all-MiniLM-L6-v2` q8 + Int8 embeddings)
 *    fused with typo-tolerant domain-term match (`0.78 / 0.22`)
 * 5) Graceful non-blocking BM25 + fuzzy fallback during initial worker cold start
 */
export async function queryLocalCuratorEngine(
  rawQuery: string,
  currentRoute?: string
): Promise<LocalCuratorResult> {
  const trimmed = String(rawQuery || '').trim();
  if (!trimmed) {
    return { handledLocally: false, escalationReason: 'empty_query' };
  }

  const normalized = normalizeCuratorQuery(trimmed);
  if (!normalized) {
    return { handledLocally: false, escalationReason: 'empty_normalized_query' };
  }

  const externalReason = shouldEscalateExternally(trimmed, normalized);
  if (externalReason) {
    return { handledLocally: false, escalationReason: externalReason };
  }

  const fastMatch = runFastExactOrSubstringMatch(normalized, currentRoute);
  if (fastMatch) {
    return fastMatch;
  }

  // Primary semantic inference inside Web Worker when warmed up
  const neuralCandidates = await searchWithWorker(normalized, 8);
  if (neuralCandidates && neuralCandidates.length > 0) {
    return fuseNeuralMatches(trimmed, neuralCandidates, currentRoute);
  }

  // Graceful non-blocking cold-start fallback while worker loads ONNX/WASM + model
  return runLexicalColdStartFallback(normalized, currentRoute);
}
