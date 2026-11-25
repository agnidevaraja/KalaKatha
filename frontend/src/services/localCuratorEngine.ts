import { LOCAL_CURATOR_MATRIX, LocalCuratorEntry } from '../data/localCuratorMatrix';

export interface LocalCuratorResult {
  handledLocally: boolean;
  entry?: LocalCuratorEntry;
  score?: number;
  layer?: 'exact' | 'substring' | 'bm25_fuzzy';
  formattedResponse?: string;
  escalationReason?: string;
}

const CONFIDENCE_THRESHOLD = 0.62;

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
  'more',
  'there',
  'here',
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
  [/\bchay\s+root\b/g, 'chay root'],
  [/\bkalpa\s+vriksha\b/g, 'kalpavriksha'],
  [/(^|\s)path\s+(scroll|painting|art|tradition|rajasthan|mewar|bhilwara|shahpura|bhopa)\b/g, '$1phad $2'],
  [/\b(open|go\s+to|take\s+me\s+to|navigate\s+to|visit|show\s+me|explore)\s+path\b/g, '$1 phad'],
];

const SINGLE_WORD_PHONETICS: Record<string, string> = {
  worley: 'warli',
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
  // External artists, movements, and non-Indian art cultures
  /\b(?:picasso|van\s+gogh|monet|da\s+vinci|michelangelo|rembrandt|frida\s+kahlo|warhol|banksy|basquiat)\b/i,
  /\b(?:renaissance|baroque|impressionis\w*|cubis\w*|surrealis\w*|bauhaus|pop\s+art|ukiyo|origami|aboriginal|maori|aztec|mayan|egyptian)\b/i,
  /\b(?:european|western\s+art|outside\s+india|other\s+countries|chinese\s+art|japanese|korean|african\s+art|greek\s+art|roman\s+art|street\s+art|graffiti)\b/i,
  // Synthetic/modern materials & commercial shopping queries
  /\b(?:modern\s+acrylic|acrylic\s+paint\w*|synthetic\s+paint\w*|synthetic\s+dye\w*|oil\s+paint\w*|watercolor\w*|watercolour\w*|gouache|spray\s+paint|latex\s+paint|enamel\s+paint|epoxy|resin\s+art)\b/i,
  /\b(?:digital\s+art|photoshop|procreate|illustrator|nft|midjourney|ai\s+generated|3d\s+print|commercial\s+paint|store\s+bought|amazon|etsy|buy\s+online|price|cost|how\s+much\s+does|shipping|ticket)\b/i,
  // Extended synthesis, essay writing, translation, or multi-step external reasoning
  /\b(?:write\s+(?:an?\s+)?(?:essay|poem|article|report|paper)|lesson\s+plan|syllabus|research\s+paper|thesis|bibliography)\b/i,
  /\b(?:translate\s+into|in\s+hindi|in\s+tamil|in\s+french|in\s+spanish|in\s+telugu|hypothetical|what\s+if|deeply\s+analyze|critique)\b/i,
  // Restricted admin routes (must never be answered locally with internal details)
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
 * Layer 1: Normalizes punctuation, Unicode diacritics, and common voice-dictation typos.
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
// LAZY SINGLETON INVERTED INDEX FOR 1,200-2,000+ ENTRIES
// ---------------------------------------------------------------------------

interface IndexedEntryMeta {
  entry: LocalCuratorEntry;
  normTriggers: string[];
  triggerTokenSets: Set<string>[];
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
    const termWeights = new Map<string, number>();

    const addWeightedTokens = (tokens: string[], weight: number) => {
      for (const tok of tokens) {
        termWeights.set(tok, (termWeights.get(tok) || 0) + weight);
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
    // Cap answer contribution per unique token to avoid favoring verbose answers unfairly
    const answerFreq = new Map<string, number>();
    for (const tok of answerTokens) {
      answerFreq.set(tok, Math.min(3, (answerFreq.get(tok) || 0) + 1));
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
      dl,
    });
  }

  // Longer trigger phrases checked first in substring layer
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
  if (entry.route === cleanRoute) return 0.04;
  const match = cleanRoute.match(/\/tradition\/([a-z]+)/i);
  if (match && entry.route.includes(match[1].toLowerCase())) return 0.03;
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
 * Layer 4 Pre-Check: Detects external world knowledge, commercial/synthetic paint comparisons,
 * multi-clause open synthesis, or restricted queries that must escalate out of local matching.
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

/**
 * Resolves user queries locally across 4 layers:
 * 1) Normalization & voice-dictation phonetic cleanup
 * 2) Exact & whole-phrase trigger match
 * 3) Weighted BM25 + bounded Levenshtein fuzzy matching
 * 4) Confidence threshold & External/Extended-Thinking gate
 */
export function queryLocalCuratorEngine(
  rawQuery: string,
  currentRoute?: string
): LocalCuratorResult {
  const trimmed = String(rawQuery || '').trim();
  if (!trimmed) {
    return { handledLocally: false, escalationReason: 'empty_query' };
  }

  // Layer 1: Normalization & Voice-Dictation Correction
  const normalized = normalizeCuratorQuery(trimmed);
  if (!normalized) {
    return { handledLocally: false, escalationReason: 'empty_normalized_query' };
  }

  // Layer 4 Pre-Check: External Knowledge / Synthetic / Extended Thinking Gate
  const externalReason = shouldEscalateExternally(trimmed, normalized);
  if (externalReason) {
    return { handledLocally: false, escalationReason: externalReason };
  }

  const index = getOrBuildIndex();
  const normalizedWords = normalized.split(' ').filter(Boolean);
  const queryTokens = tokenizeContent(normalized);
  if (queryTokens.length === 0) {
    return { handledLocally: false, escalationReason: 'no_content_tokens' };
  }

  // Layer 2A: Exact Trigger Match (<2ms)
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

  // Layer 2B: Word-Bounded Substring Intent Match (when trigger covers >= 72% of query meaning)
  const paddedQuery = ` ${normalized} `;
  const nonNavQueryTokens = queryTokens.filter((t) => !NAV_VERBS.has(t));
  const denomTokens = nonNavQueryTokens.length > 0 ? nonNavQueryTokens : queryTokens;

  let bestSubIdx = -1;
  let bestSubScore = 0;

  for (const sub of index.substringTriggers) {
    if (!paddedQuery.includes(` ${sub.phrase} `)) continue;
    const subTokens = tokenizeContent(sub.phrase);
    const matchedQueryCount = denomTokens.filter((qt) => subTokens.includes(qt)).length;
    const coverage = matchedQueryCount / denomTokens.length;
    const requiredCoverage = normalizedWords.some((w) => NAV_VERBS.has(w)) ? 0.6 : 0.72;
    if (coverage >= requiredCoverage) {
      const candidate = index.entriesMeta[sub.idx].entry;
      const candidateScore =
        0.88 +
        coverage * 0.08 +
        getRouteContextBoost(candidate, currentRoute) +
        (normalizedWords.some((w) => NAV_VERBS.has(w)) && candidate.category === 'navigation' ? 0.03 : 0);
      if (candidateScore > bestSubScore) {
        bestSubScore = candidateScore;
        bestSubIdx = sub.idx;
      }
      if (coverage === 1) break;
    }
  }

  if (bestSubIdx >= 0 && bestSubScore >= CONFIDENCE_THRESHOLD) {
    const entry = index.entriesMeta[bestSubIdx].entry;
    return {
      handledLocally: true,
      entry,
      score: Math.min(0.98, bestSubScore),
      layer: 'substring',
      formattedResponse: formatCuratorialEntryResponse(entry),
    };
  }

  // Layer 3: Weighted BM25 + Bounded Levenshtein Fuzzy Matching
  const k1 = 1.5;
  const b = 0.75;
  const uniqueQueryTokens = Array.from(new Set(queryTokens));

  interface ResolvedTerm {
    vocabToken: string | null;
    idfVal: number;
    fuzzyWeight: number;
  }

  const resolvedTerms: ResolvedTerm[] = [];
  let totalQueryIdf = 0;

  for (const qt of uniqueQueryTokens) {
    const exactIdf = index.idf.get(qt);
    if (exactIdf !== undefined) {
      totalQueryIdf += exactIdf;
      resolvedTerms.push({ vocabToken: qt, idfVal: exactIdf, fuzzyWeight: 1.0 });
      continue;
    }

    // Try bounded Levenshtein for words >= 4 chars
    let matchedWord: string | null = null;
    let bestDist = 99;
    if (qt.length >= 4) {
      const maxDist = qt.length >= 6 ? 2 : 1;
      for (let len = qt.length - maxDist; len <= qt.length + maxDist; len += 1) {
        const candidates = index.vocabByLength.get(len);
        if (!candidates) continue;
        for (const cand of candidates) {
          // Fast prefix/first-char heuristic for len <= 5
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
    }

    if (matchedWord) {
      const mIdf = index.idf.get(matchedWord) || 1;
      const weight = bestDist === 1 ? 0.86 : 0.72;
      totalQueryIdf += mIdf;
      resolvedTerms.push({ vocabToken: matchedWord, idfVal: mIdf, fuzzyWeight: weight });
    } else {
      // Unknown out-of-vocabulary term penalizes local coverage so external terms escalate cleanly
      const oovPenalty = Math.max(2.0, index.maxIdf * 0.75);
      totalQueryIdf += oovPenalty;
      resolvedTerms.push({ vocabToken: null, idfVal: 0, fuzzyWeight: 0 });
    }
  }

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
      const delta = rt.idfVal * tfNorm * rt.fuzzyWeight;

      let acc = docAccum.get(posting.idx);
      if (!acc) {
        acc = { bm25: 0, matchedIdf: 0, matchedTerms: new Set<string>() };
        docAccum.set(posting.idx, acc);
      }
      acc.bm25 += delta;
      if (!acc.matchedTerms.has(rt.vocabToken)) {
        acc.matchedTerms.add(rt.vocabToken);
        acc.matchedIdf += rt.idfVal * rt.fuzzyWeight;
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

    // Highest fraction of non-stopword query tokens overlapping any single canonicalTrigger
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

  if (bestIdx >= 0 && bestScore >= CONFIDENCE_THRESHOLD) {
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
