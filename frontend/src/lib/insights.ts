import { addDoc, collection, doc, increment, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, isAndroidWebView } from './firebase';
import { withoutPersonalDetails } from './personalDetails';

/**
 * What the site learns about its own use. Three things, none of them about a person:
 *  - daily totals (usage_daily) and quiz totals (quiz_totals): plain numbers
 *  - failed saves (app_errors): which part of the site and an error code
 *  - questions Ask AI could not answer (unanswered_questions): the question alone
 * firestore.rules checks every field, and only admins can read them.
 */
export type UsageKey =
  | 'visits'
  | 'view_home'
  | 'view_warli'
  | 'view_kalamkari'
  | 'view_phad'
  | 'view_gond'
  | 'view_madhubani'
  | 'view_lineage'
  | 'view_perspectives'
  | 'view_rasayana'
  | 'view_parallel'
  | 'view_magazines'
  | 'view_archives'
  | 'view_share_artwork'
  | 'view_share_story'
  | 'guest_motifs'
  | 'guest_quizzes'
  | 'guest_seals'
  | 'guest_certificates'
  | 'guest_mixes'
  | 'guest_comparisons';

export type ProblemArea =
  | 'profile'
  | 'motif'
  | 'quiz'
  | 'seal'
  | 'certificate'
  | 'mix'
  | 'comparison'
  | 'artwork'
  | 'story'
  | 'draft'
  | 'feedback'
  | 'activity'
  | 'chat'
  | 'picture'
  | 'account'
  | 'page';

const PENDING_USAGE_KEY = 'kalakatha_usage_pending';
const PENDING_PROBLEMS_KEY = 'kalakatha_problems_pending';
const VISIT_COUNTED_KEY = 'kalakatha_visit_counted';
const FLUSH_DELAY_MS = 4000;
const MAX_STEP = 50;
const MAX_VISIT_STEP = 5;
const MAX_PROBLEMS_PER_VISIT = 10;

const platform = (): 'web' | 'android' => (isAndroidWebView() ? 'android' : 'web');

/** yyyy-mm-dd on the visitor's own calendar. */
export function localDay(date: Date = new Date()): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

function readStored<T>(storage: () => Storage, key: string, fallback: T): T {
  try {
    const raw = storage().getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function store(storage: () => Storage, key: string, value: unknown): void {
  try {
    storage().setItem(key, JSON.stringify(value));
  } catch {
    // Private windows and full devices: the total is simply not kept
  }
}

const local = () => window.localStorage;
const session = () => window.sessionStorage;

const errorCodeOf = (err: unknown): string => {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'offline';
  const source = (typeof err === 'object' && err !== null ? err : {}) as { code?: unknown; name?: unknown };
  const raw = typeof source.code === 'string' ? source.code : typeof source.name === 'string' ? source.name : 'unknown';
  return raw.toLowerCase().replace(/[^a-z0-9/_-]/g, '-').slice(0, 60) || 'unknown';
};

const isRefused = (err: unknown): boolean => errorCodeOf(err).includes('permission-denied');

// ---------------------------------------------------------------- daily totals

interface PendingUsage {
  day: string;
  counts: Partial<Record<UsageKey, number>>;
}

let flushTimer: number | null = null;

async function flushUsage(): Promise<void> {
  flushTimer = null;
  const pending = readStored<PendingUsage | null>(local, PENDING_USAGE_KEY, null);
  if (!pending?.day || Object.keys(pending.counts ?? {}).length === 0) return;
  if (navigator.onLine === false) return;
  local().removeItem(PENDING_USAGE_KEY);

  const totals: Record<string, unknown> = { updatedAt: serverTimestamp() };
  Object.entries(pending.counts).forEach(([key, count]) => {
    totals[key] = increment(Math.min(count ?? 0, key === 'visits' ? MAX_VISIT_STEP : MAX_STEP));
  });
  try {
    await setDoc(doc(db, 'usage_daily', `${pending.day}_${platform()}`), totals, { merge: true });
  } catch (err) {
    console.warn('[Insights] Daily totals were not saved:', err);
  }
}

/** Adds to today's totals. Several counts are sent together a few seconds later. */
export function countUsage(key: UsageKey, amount = 1): void {
  if (typeof window === 'undefined' || amount <= 0) return;
  const day = localDay();
  const stored = readStored<PendingUsage | null>(local, PENDING_USAGE_KEY, null);
  const pending: PendingUsage = stored?.day === day ? stored : { day, counts: {} };
  pending.counts[key] = (pending.counts[key] ?? 0) + amount;
  store(local, PENDING_USAGE_KEY, pending);
  if (flushTimer === null) flushTimer = window.setTimeout(() => void flushUsage(), FLUSH_DELAY_MS);
}

/** Counts one visit per browser tab session. */
export function countVisit(): void {
  if (readStored<boolean>(session, VISIT_COUNTED_KEY, false)) return;
  store(session, VISIT_COUNTED_KEY, true);
  countUsage('visits');
}

const PAGE_KEYS: [RegExp, UsageKey][] = [
  [/^\/(?:$|cover$)/, 'view_home'],
  [/^\/tradition\/warli/i, 'view_warli'],
  [/^\/tradition\/kalamkari/i, 'view_kalamkari'],
  [/^\/tradition\/phad/i, 'view_phad'],
  [/^\/tradition\/gond/i, 'view_gond'],
  [/^\/tradition\/madhubani/i, 'view_madhubani'],
  [/^\/lineage\/submit$/, 'view_share_artwork'],
  [/^\/lineage$/, 'view_lineage'],
  [/\/?perspectives\/submit$/, 'view_share_story'],
  [/perspectives$/, 'view_perspectives'],
  [/rasayana$/, 'view_rasayana'],
  [/^\/parallel/, 'view_parallel'],
  [/^\/magazine/, 'view_magazines'],
  [/^\/archives?$/, 'view_archives'],
];

export function countPageView(path: string): void {
  const match = PAGE_KEYS.find(([pattern]) => pattern.test(path));
  if (match) countUsage(match[1]);
}

/** Adds one finished quiz. `missed` holds the numbers (1 to 5) of the questions that went wrong. */
export function countQuiz(art: string, points: number, missed: number[]): void {
  const totals: Record<string, unknown> = {
    taken: increment(1),
    points: increment(points),
    updatedAt: serverTimestamp(),
  };
  missed.forEach((question) => {
    totals[`miss_${question}`] = increment(1);
  });
  setDoc(doc(db, 'quiz_totals', art), totals, { merge: true }).catch((err) =>
    console.warn('[Insights] Quiz totals were not saved:', err)
  );
}

// ---------------------------------------------------------------- failed saves

interface ProblemReport {
  area: ProblemArea;
  code: string;
}

const reported = new Set<string>();

async function sendProblem({ area, code }: ProblemReport): Promise<void> {
  await addDoc(collection(db, 'app_errors'), {
    area,
    code,
    platform: platform(),
    who: auth.currentUser ? 'member' : 'guest',
    createdAt: serverTimestamp(),
  });
}

/** Tells the admin portal that something could not be saved. Never contains typed text. */
export function reportProblem(area: ProblemArea, err: unknown): void {
  if (typeof window === 'undefined') return;
  const report: ProblemReport = { area, code: errorCodeOf(err) };
  const key = `${report.area}:${report.code}`;
  if (reported.has(key) || reported.size >= MAX_PROBLEMS_PER_VISIT) return;
  reported.add(key);

  if (navigator.onLine === false) {
    const waiting = readStored<ProblemReport[]>(local, PENDING_PROBLEMS_KEY, []);
    store(local, PENDING_PROBLEMS_KEY, [...waiting, report].slice(-MAX_PROBLEMS_PER_VISIT));
    return;
  }
  sendProblem(report).catch((sendErr) => console.warn('[Insights] The problem was not reported:', sendErr));
}

/** Sends what an earlier visit could not send because there was no connection. */
export function sendWaitingInsights(): void {
  if (typeof window === 'undefined' || navigator.onLine === false) return;
  void flushUsage();
  const waiting = readStored<ProblemReport[]>(local, PENDING_PROBLEMS_KEY, []);
  if (waiting.length === 0) return;
  local().removeItem(PENDING_PROBLEMS_KEY);
  waiting.slice(0, MAX_PROBLEMS_PER_VISIT).forEach((report) => {
    sendProblem(report).catch((err) => {
      if (!isRefused(err)) console.warn('[Insights] The problem was not reported:', err);
    });
  });
}

// ---------------------------------------------------------------- unanswered questions

export function keepUnansweredQuestion(question: string, reason: 'ai_unavailable' | 'no_answer'): void {
  const clean = withoutPersonalDetails(question);
  if (!clean) return;
  addDoc(collection(db, 'unanswered_questions'), {
    question: clean,
    reason,
    createdAt: serverTimestamp(),
  }).catch((err) => console.warn('[Insights] The question was not kept:', err));
}
