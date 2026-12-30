import { useEffect, useRef, useState } from 'react';
import {
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  startAfter,
  type DocumentData,
  type Query,
} from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { artName } from '../../lib/plainNames';
import { TRADITIONS } from '../../data/traditionsData';
import type { QuizProgress, TraditionKey, UserRole } from '../../types';
import type { CommunityTribute } from '../../types/communityTribute';
import type { LivingPerspective } from '../../types/livingPerspective';
import { normalizeTimestampToIso, toPerspectiveStatus } from '../../services/perspectiveService';

/** Everything the admin portal reads. Each list is live and loads in steps, newest first. */

export const ARTS = Object.keys(TRADITIONS) as TraditionKey[];
export { artName };

export interface Person {
  id: string;
  name: string;
  email: string;
  grade: string;
  role: UserRole;
  authProvider: string;
  createdAt?: unknown;
  lastActive?: unknown;
  motifsExplored: string[];
  quizzes: Record<string, QuizProgress>;
  sealsEarned: string[];
  certificatesGenerated: Record<string, { score: number; tier: string; downloadedAt?: unknown }>;
  rasayanaExperiments: string[];
  parallelComparisons: string[];
}

export interface Feedback {
  id: string;
  explorerId: string;
  name: string;
  grade: string;
  category: string;
  categoryOther?: string | null;
  rating: number;
  culturalAestheticRating?: number;
  navigationUsabilityRating?: number;
  interactiveLearningRating?: number;
  traditionFocus?: string;
  primaryObservations?: string;
  additionalNotes?: string;
  submittedAt?: unknown;
}

export interface ActivityEvent {
  id: string;
  event: string;
  actorId?: string;
  actorName?: string;
  traditionKey?: string;
  score?: number;
  total?: number;
  attempt?: number;
  missed?: string;
  details?: string;
  timestamp?: unknown;
}

export interface ChatMessage {
  id: string;
  path: string;
  sessionId: string;
  userId: string;
  userQuery: string;
  botResponse: string;
  answeredBy?: 'site' | 'ai' | 'none';
  timestamp?: unknown;
}

export interface UsageDay {
  id: string;
  day: string;
  platform: 'web' | 'android';
  counts: Record<string, number>;
}

export interface QuizTotals {
  art: string;
  taken: number;
  points: number;
  missed: number[];
}

export interface Problem {
  id: string;
  area: string;
  code: string;
  platform: string;
  who: string;
  createdAt?: unknown;
}

export interface UnansweredQuestion {
  id: string;
  question: string;
  reason: 'ai_unavailable' | 'no_answer';
  createdAt?: unknown;
}

const text = (value: unknown, fallback = ''): string => (typeof value === 'string' && value ? value : fallback);
const list = (value: unknown): string[] => (Array.isArray(value) ? (value as string[]) : []);
const map = <T,>(value: unknown): Record<string, T> =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, T>) : {};

export const toPerson = (id: string, data: DocumentData): Person => ({
  id,
  name: text(data.name, 'No name'),
  email: text(data.email),
  grade: text(data.grade),
  role: data.role === 'admin' ? 'admin' : 'explorer',
  authProvider: text(data.authProvider),
  createdAt: data.createdAt,
  lastActive: data.lastActive,
  motifsExplored: list(data.motifsExplored),
  quizzes: map<QuizProgress>(data.quizzes),
  sealsEarned: list(data.sealsEarned),
  certificatesGenerated: map(data.certificatesGenerated),
  rasayanaExperiments: list(data.rasayanaExperiments),
  parallelComparisons: list(data.parallelComparisons),
});

export const toArtwork = (id: string, data: DocumentData): CommunityTribute => ({
  id,
  traditionId: data.traditionId || 'warli',
  artistName: text(data.artistName, 'Explorer'),
  artistRole: data.artistRole,
  authorId: data.authorId || data.explorerId || data.userId,
  privateOwner: Boolean(data.privateOwner),
  status: data.status === 'approved' ? 'published' : text(data.status, 'published'),
  featured: data.featured === true,
  title: text(data.title, 'Without a title'),
  description: text(data.description),
  statement: text(data.statement),
  mediumUsed: text(data.mediumUsed),
  imageUrl: text(data.imageUrl),
  motifs: Array.isArray(data.motifs) ? data.motifs : [],
  swatches: Array.isArray(data.swatches) ? data.swatches : [],
  createdAt: normalizeTimestampToIso(data.createdAt),
});

export const toStory = (id: string, data: DocumentData): LivingPerspective => ({
  id,
  userId: text(data.userId, text(data.authorId)),
  privateOwner: Boolean(data.privateOwner),
  contributorName: text(data.contributorName, 'Explorer'),
  location: text(data.location),
  category: data.category || 'Other Reflections',
  tradition: text(data.tradition),
  story: text(data.story),
  status: toPerspectiveStatus(data.status),
  featured: data.featured === true,
  createdAt: normalizeTimestampToIso(data.createdAt),
  updatedAt: normalizeTimestampToIso(data.updatedAt ?? data.createdAt),
});

export const toFeedback = (id: string, data: DocumentData): Feedback => ({ ...(data as Omit<Feedback, 'id'>), id });
export const toEvent = (id: string, data: DocumentData): ActivityEvent => ({
  ...(data as Omit<ActivityEvent, 'id'>),
  id,
});
export const toMessage = (id: string, data: DocumentData, path: string): ChatMessage => ({
  ...(data as Omit<ChatMessage, 'id' | 'path'>),
  id,
  path,
});
export const toProblem = (id: string, data: DocumentData): Problem => ({ ...(data as Omit<Problem, 'id'>), id });
export const toQuestion = (id: string, data: DocumentData): UnansweredQuestion => ({
  ...(data as Omit<UnansweredQuestion, 'id'>),
  id,
});
export const toUsageDay = (id: string, data: DocumentData): UsageDay => {
  const { updatedAt: _updatedAt, ...counts } = data;
  const [day, platform] = id.split('_');
  return { id, day, platform: platform === 'android' ? 'android' : 'web', counts };
};
export const toQuizTotals = (art: string, data: DocumentData): QuizTotals => ({
  art,
  taken: data.taken ?? 0,
  points: data.points ?? 0,
  missed: [1, 2, 3, 4, 5].map((n) => data[`miss_${n}`] ?? 0),
});

export interface LiveList<T> {
  items: T[];
  isLoading: boolean;
  error: string;
  /** The list is as long as it was allowed to be, so there may be more. */
  isFull: boolean;
}

function explainReadError(err: unknown): string {
  const code = typeof err === 'object' && err !== null ? (err as { code?: unknown }).code : '';
  if (code === 'permission-denied') {
    return 'This login may not read this list. Log out, log in again as an admin, and open the portal once more.';
  }
  if (code === 'failed-precondition') {
    return 'The database is still preparing the index for this list. That takes a few minutes after an update.';
  }
  return 'This list could not be loaded. Check your connection.';
}

/** A live list. `key` names what is asked for; the list starts again when it changes. */
export function useLive<T>(
  key: string,
  max: number,
  build: () => Query,
  convert: (id: string, data: DocumentData, path: string) => T
): LiveList<T> {
  const [state, setState] = useState<LiveList<T>>({ items: [], isLoading: true, error: '', isFull: false });
  const prevKeyRef = useRef(key);

  useEffect(() => {
    const keyChanged = prevKeyRef.current !== key;
    prevKeyRef.current = key;
    setState((current) =>
      keyChanged
        ? { items: [], isLoading: true, error: '', isFull: false }
        : { ...current, isLoading: true, error: '' }
    );
    return onSnapshot(
      query(build(), limit(max)),
      (snap) =>
        setState({
          // Times that the server has not set yet are estimated, so a new entry never has no date
          items: snap.docs.map((d) => convert(d.id, d.data({ serverTimestamps: 'estimate' }), d.ref.path)),
          isLoading: false,
          error: '',
          isFull: snap.size === max,
        }),
      (err) => {
        console.warn(`[Admin] ${key} could not be loaded:`, err);
        setState({ items: [], isLoading: false, error: explainReadError(err), isFull: false });
      }
    );
    // `build` and `convert` always belong to `key`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, max]);

  return state;
}

/** Reads a whole collection in steps, for exports. */
export async function readAll<T>(
  name: string,
  convert: (id: string, data: DocumentData, path: string) => T,
  step = 300
): Promise<T[]> {
  const all: T[] = [];
  let last: unknown = null;
  for (;;) {
    const page = await getDocs(
      last
        ? query(collection(db, name), orderBy(documentId()), startAfter(last), limit(step))
        : query(collection(db, name), orderBy(documentId()), limit(step))
    );
    page.forEach((d) => all.push(convert(d.id, d.data(), d.ref.path)));
    if (page.size < step) return all;
    last = page.docs[page.docs.length - 1];
  }
}

export type PostKind = 'tribute' | 'perspective';
export const POST_COLLECTION: Record<PostKind, string> = {
  tribute: 'community_tributes',
  perspective: 'living_perspectives',
};

export interface PostAuthor {
  uid: string;
  isGuest: boolean;
  /** Name and email of the account, or what is known when there is none. */
  label: string;
}

const authorCache = new Map<string, Promise<PostAuthor | null>>();

/**
 * Finds out which account posted something. An anonymous post stays anonymous for visitors;
 * only admins can read its owner record.
 */
export function findPostAuthor(
  kind: PostKind,
  post: { id: string; privateOwner?: boolean; authorId?: string; userId?: string }
): Promise<PostAuthor | null> {
  const key = `${kind}_${post.id}`;
  const known = authorCache.get(key);
  if (known) return known;
  const search = (async (): Promise<PostAuthor | null> => {
    let uid = post.authorId || post.userId || '';
    let isGuest = false;
    if (post.privateOwner) {
      const owner = (await getDoc(doc(db, 'post_owners', key))).data();
      if (!owner) return null;
      uid = owner.ownerId;
      isGuest = owner.isGuest === true;
    }
    if (isGuest) return { uid, isGuest, label: 'A guest, without an account' };
    if (!uid) return null;
    const profile = (await getDoc(doc(db, 'users', uid))).data();
    return {
      uid,
      isGuest,
      label: profile ? `${profile.name} (${profile.email})` : 'An account that no longer exists',
    };
  })().catch(() => {
    authorCache.delete(key);
    return null;
  });
  authorCache.set(key, search);
  return search;
}

// ---------------------------------------------------------------- dates and numbers

export function toMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'string' || typeof value === 'number') return new Date(value).getTime() || 0;
  const like = value as { toMillis?: () => number; seconds?: number };
  if (typeof like.toMillis === 'function') return like.toMillis();
  return typeof like.seconds === 'number' ? like.seconds * 1000 : 0;
}

export function formatTime(value: unknown): string {
  const ms = toMillis(value);
  return ms
    ? new Date(ms).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'No date';
}

export const WEEK_MS = 7 * 86_400_000;
export const isRecent = (value: unknown): boolean => Date.now() - toMillis(value) < WEEK_MS;

export const plural = (count: number, one: string, many: string): string =>
  `${count.toLocaleString('en-IN')} ${count === 1 ? one : many}`;

export const percent = (part: number, whole: number): number => (whole > 0 ? Math.round((part / whole) * 100) : 0);

/** Average of the best results, in percent. */
export function averageScore(quizzes: QuizProgress[]): number {
  return percent(
    quizzes.reduce((sum, quiz) => sum + (quiz.score || 0), 0),
    quizzes.reduce((sum, quiz) => sum + (quiz.total || 5), 0)
  );
}
