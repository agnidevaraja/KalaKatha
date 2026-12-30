import {
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import {
  LivingPerspective,
  LivingPerspectiveCategory,
  LivingPerspectiveStatus,
} from '../types/livingPerspective';
import { MOCK_PERSPECTIVES } from '../data/mockPerspectives';
import { confirmWrite } from '../lib/confirmedWrite';
import { isGuestUser, logTelemetryEvent } from '../lib/telemetry';
import { reportProblem } from '../lib/insights';
import {
  ANONYMOUS_NAME,
  GUEST_NAME,
  createPrivatePost,
  deletePostAsAdmin,
  deletePrivatePost,
  fetchMyPrivatePosts,
  isMyPrivatePost,
  isPrivateOwnerPost,
  rememberPrivateOwnerPost,
  updatePrivatePost,
} from './privatePostService';

const LOCAL_PERSPECTIVE_DRAFTS_KEY = 'kalakatha_perspective_drafts';
const LOCAL_GUEST_PERSPECTIVES_KEY = 'kalakatha_guest_perspectives';

function safeSetLocalStorage(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err: unknown) {
    console.warn('[PerspectiveService] Could not write to LocalStorage:', err);
    return false;
  }
}

export function normalizeTimestampToIso(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (val instanceof Date) return val.toISOString();
  if (typeof val === 'object' && val !== null) {
    const timestampLike = val as { toDate?: unknown; seconds?: unknown };
    if (typeof timestampLike.toDate === 'function') {
      const date = (timestampLike.toDate as () => unknown)();
      if (date instanceof Date) return date.toISOString();
    }
    if (typeof timestampLike.seconds === 'number') {
      return new Date(timestampLike.seconds * 1000).toISOString();
    }
  }
  if (typeof val !== 'number') return new Date().toISOString();
  const parsed = new Date(val);
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

const NON_PUBLIC_STATUSES: LivingPerspectiveStatus[] = ['draft', 'pending', 'archived'];

export function toPerspectiveStatus(status: unknown): LivingPerspectiveStatus {
  return NON_PUBLIC_STATUSES.find((candidate) => candidate === status) ?? 'published';
}

const MAX_PUBLIC_STORIES = 200;

const deletedPerspectiveIds = new Set<string>();

function docToPerspective(docId: string, data: Record<string, unknown>, isMine = false): LivingPerspective {
  if (data.privateOwner) rememberPrivateOwnerPost('perspective', docId);
  const createdAtIso = normalizeTimestampToIso(data.createdAt);
  const updatedAtIso = data.updatedAt ? normalizeTimestampToIso(data.updatedAt) : createdAtIso;
  const validCategories: LivingPerspectiveCategory[] = [
    'Perspective Shifts',
    'Living Traditions',
    'Global Parallels',
    'Hands-on Memories',
    'Other Reflections',
  ];
  const category = validCategories.find((candidate) => candidate === data.category) ?? 'Other Reflections';
  const status = toPerspectiveStatus(data.status);

  return {
    id: docId,
    userId: typeof data.userId === 'string' ? data.userId : typeof data.authorId === 'string' ? data.authorId : 'anonymous_explorer',
    contributorName: typeof data.contributorName === 'string' ? data.contributorName : 'Explorer',
    location: typeof data.location === 'string' ? data.location : '',
    category,
    tradition: typeof data.tradition === 'string' ? data.tradition : 'Warli',
    story: typeof data.story === 'string' ? data.story : '',
    status,
    privateOwner: Boolean(data.privateOwner),
    isMine,
    featured: !!data.featured,
    createdAt: createdAtIso,
    updatedAt: updatedAtIso,
  };
}

/**
 * Fetches published perspectives from Firestore `living_perspectives` plus
 * all submissions (published & drafts) belonging to `currentUserId` (`userId == auth.uid / explorerId`).
 */
export async function fetchLivingPerspectives(
  currentUserId?: string,
  onError?: (message: string) => void
): Promise<LivingPerspective[]> {
  const perspectiveMap = new Map<string, LivingPerspective>();

  try {
    const colRef = collection(db, 'living_perspectives');

    // 1. Fetch all published stories (include legacy 'approved' status)
    try {
      const qPublished = query(
        colRef,
        where('status', 'in', ['published', 'approved']),
        orderBy('createdAt', 'desc'),
        limit(MAX_PUBLIC_STORIES)
      );
      const pubSnap = await getDocs(qPublished);
      pubSnap.forEach((d) => {
        perspectiveMap.set(d.id, docToPerspective(d.id, d.data()));
      });
    } catch {
      // Fallback if composite index is still building
      const qAll = query(colRef, where('status', 'in', ['published', 'approved']));
      const pubSnap = await getDocs(qAll);
      pubSnap.forEach((d) => {
        perspectiveMap.set(d.id, docToPerspective(d.id, d.data()));
      });
    }

    // 2. Fetch current authenticated user's own submissions (published and drafts) by userId
    if (currentUserId && currentUserId !== 'guest_explorer' && auth.currentUser?.uid === currentUserId) {
      try {
        const qMine = query(colRef, where('userId', '==', currentUserId));
        const mineSnap = await getDocs(qMine);
        mineSnap.forEach((d) => {
          perspectiveMap.set(d.id, docToPerspective(d.id, d.data()));
        });
      } catch (mineErr) {
        console.warn('[PerspectiveService] Could not query user perspectives by userId:', mineErr);
      }

      // Check user's perspective_drafts subcollection as backup sync
      try {
        const subSnap = await getDocs(collection(db, 'users', currentUserId, 'perspective_drafts'));
        subSnap.forEach((d) => {
          if (!perspectiveMap.has(d.id)) {
            perspectiveMap.set(d.id, docToPerspective(d.id, { ...d.data(), status: 'draft' }));
          }
        });
      } catch {
        // ignore
      }
    }
  } catch (err) {
    console.warn('[PerspectiveService] Error fetching living_perspectives from Firestore, using baseline stories:', err);
    onError?.('Stories could not be loaded right now. Check your connection and try again.');
  }

  // Own guest and anonymous stories, including ones waiting for approval
  const myPrivatePosts = await fetchMyPrivatePosts('perspective', currentUserId);
  myPrivatePosts.forEach((post) => {
    perspectiveMap.set(post.id, docToPerspective(post.id, post.data, true));
  });

  // 3. Merge stories saved only in this browser, for the person who wrote them
  try {
    const rawGuest = localStorage.getItem(LOCAL_GUEST_PERSPECTIVES_KEY);
    if (rawGuest) {
      const guestList: LivingPerspective[] = JSON.parse(rawGuest);
      guestList.forEach((gp) => {
        if (gp.userId === currentUserId && !perspectiveMap.has(gp.id)) {
          perspectiveMap.set(gp.id, gp);
        }
      });
    }
  } catch {
    // ignore
  }

  // 4. Merge local drafts for active user
  if (currentUserId) {
    try {
      const rawDrafts = localStorage.getItem(LOCAL_PERSPECTIVE_DRAFTS_KEY);
      if (rawDrafts) {
        const localDrafts: LivingPerspective[] = JSON.parse(rawDrafts);
        localDrafts.forEach((ld) => {
          if (
            (ld.userId === currentUserId || ld.userId === 'anonymous_explorer') &&
            !perspectiveMap.has(ld.id)
          ) {
            perspectiveMap.set(ld.id, { ...ld, status: 'draft' });
          }
        });
      }
    } catch {
      // ignore
    }
  }

  // 5. Merge canonical seed stories
  MOCK_PERSPECTIVES.forEach((seed) => {
    perspectiveMap.set(seed.id, seed);
  });

  // Pinned stories come first
  return Array.from(perspectiveMap.values()).sort(
    (a, b) =>
      Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
      (b.createdAt || '').localeCompare(a.createdAt || '')
  );
}

/**
 * Fetches only the current user's perspective drafts from Firestore and local cache.
 */
export async function fetchUserPerspectiveDrafts(userId?: string): Promise<LivingPerspective[]> {
  if (!userId) return [];
  const draftsMap = new Map<string, LivingPerspective>();

  if (userId !== 'guest_explorer' && auth.currentUser?.uid === userId) {
    try {
      const qDrafts = query(
        collection(db, 'living_perspectives'),
        where('userId', '==', userId),
        where('status', '==', 'draft')
      );
      const snap = await getDocs(qDrafts);
      snap.forEach((d) => {
        draftsMap.set(d.id, docToPerspective(d.id, d.data()));
      });
    } catch {
      // ignore
    }

    try {
      const subSnap = await getDocs(collection(db, 'users', userId, 'perspective_drafts'));
      subSnap.forEach((d) => {
        if (!draftsMap.has(d.id)) {
          draftsMap.set(d.id, docToPerspective(d.id, { ...d.data(), status: 'draft' }));
        }
      });
    } catch {
      // ignore
    }
  }

  try {
    const raw = localStorage.getItem(LOCAL_PERSPECTIVE_DRAFTS_KEY);
    if (raw) {
      const localList: LivingPerspective[] = JSON.parse(raw);
      localList.forEach((ld) => {
        if ((ld.userId === userId || ld.userId === 'anonymous_explorer') && !draftsMap.has(ld.id)) {
          draftsMap.set(ld.id, { ...ld, status: 'draft' });
        }
      });
    }
  } catch {
    // ignore
  }

  return Array.from(draftsMap.values());
}

/**
 * Creates or updates a story or draft in `living_perspectives`.
 */
export async function saveLivingPerspective(
  input: {
    id?: string;
    userId: string;
    contributorName: string;
    location: string;
    category: LivingPerspectiveCategory;
    tradition: string;
    story: string;
    status: LivingPerspectiveStatus;
    createdAt?: string;
  },
  options: { anonymous?: boolean; isEdit?: boolean } = {}
): Promise<LivingPerspective> {
  const nowIso = new Date().toISOString();
  const effectiveUserId = auth.currentUser?.uid || input.userId || 'guest_explorer';
  const isGuest = isGuestUser();
  const isLocalOnlyPost = Boolean(input.id?.startsWith('guest-'));
  const isMyPrivate = Boolean(input.id && isMyPrivatePost('perspective', input.id));

  if (input.status !== 'draft' && !isLocalOnlyPost && (isGuest || options.anonymous || isMyPrivate)) {
    const story = {
      contributorName: options.anonymous
        ? ANONYMOUS_NAME
        : input.contributorName.trim() || (isGuest ? GUEST_NAME : 'Explorer'),
      location: input.location.trim() || (isGuest ? 'Global' : 'India'),
      category: input.category,
      tradition: input.tradition.trim() || 'Warli',
      story: input.story.trim(),
      status: input.status,
    };

    let docId: string;
    if (isMyPrivate) {
      docId = input.id!;
      await updatePrivatePost('perspective', docId, story);
    } else {
      const isCloudDoc = Boolean(!isGuest && input.id && !/^(local|draft)-/.test(input.id));
      docId = await createPrivatePost('perspective', story, isCloudDoc ? input.id : undefined);

      if (input.id) {
        try {
          const drafts: LivingPerspective[] = JSON.parse(
            localStorage.getItem(LOCAL_PERSPECTIVE_DRAFTS_KEY) || '[]'
          );
          safeSetLocalStorage(
            LOCAL_PERSPECTIVE_DRAFTS_KEY,
            JSON.stringify(drafts.filter((d) => d.id !== input.id))
          );
        } catch {
          // ignore
        }
        if (isCloudDoc) {
          await deleteDoc(
            doc(db, 'users', auth.currentUser!.uid, 'perspective_drafts', input.id)
          ).catch((err) => console.warn('[PerspectiveService] Could not remove the draft copy:', err));
        }
      }

      if (!isGuest) {
        // No account ID or name: this event must not link the story to its author
        await logTelemetryEvent(story.status === 'pending' ? 'perspective_submitted_pending' : 'perspective_published', {
          userName: ANONYMOUS_NAME,
          category: story.category,
          traditionKey: story.tradition,
          status: story.status,
          details: `A story was posted anonymously in Hall of Living Perspectives [${story.category} • ${story.tradition}].`,
        });
      }
    }

    return {
      ...story,
      id: docId,
      userId: 'anonymous_explorer',
      privateOwner: true,
      isMine: true,
      createdAt: (isMyPrivate && input.createdAt) || nowIso,
      updatedAt: nowIso,
    };
  }

  if (isGuest) {
    const docId =
      input.id ||
      (input.status === 'draft'
        ? `draft-perspective-guest-${Date.now()}`
        : `guest-perspective-${Date.now()}`);
    const record: LivingPerspective = {
      id: docId,
      userId: 'guest_explorer',
      contributorName: input.contributorName.trim() || 'Guest Explorer',
      location: input.location.trim() || 'Global',
      category: input.category,
      tradition: input.tradition.trim() || 'Warli',
      story: input.story.trim(),
      status: input.status,
      createdAt: input.createdAt || nowIso,
      updatedAt: nowIso,
    };

    const storageKey =
      input.status === 'draft' ? LOCAL_PERSPECTIVE_DRAFTS_KEY : LOCAL_GUEST_PERSPECTIVES_KEY;
    let stored = false;
    try {
      const raw = localStorage.getItem(storageKey);
      const list: LivingPerspective[] = raw ? JSON.parse(raw) : [];
      const updated = [record, ...list.filter((item) => item.id !== docId)];
      stored = safeSetLocalStorage(storageKey, JSON.stringify(updated));

      if (input.status === 'published') {
        const rawDrafts = localStorage.getItem(LOCAL_PERSPECTIVE_DRAFTS_KEY);
        if (rawDrafts) {
          const drafts: LivingPerspective[] = JSON.parse(rawDrafts);
          safeSetLocalStorage(
            LOCAL_PERSPECTIVE_DRAFTS_KEY,
            JSON.stringify(drafts.filter((d) => d.id !== docId))
          );
        }
      }
    } catch {
      // ignore
    }
    if (!stored) throw new Error('This device could not store the story.');
    return record;
  }

  const firestorePayload = {
    userId: effectiveUserId,
    contributorName: input.contributorName.trim() || 'Explorer',
    location: input.location.trim() || 'India',
    category: input.category,
    tradition: input.tradition.trim() || 'Warli',
    story: input.story.trim(),
    status: input.status,
    updatedAt: serverTimestamp(),
  };

  let docId = input.id;
  const isLocalOrTempId =
    !docId ||
    docId.startsWith('local-') ||
    docId.startsWith('draft-') ||
    docId.startsWith('guest-');

  const saveToFirestore = async (): Promise<string> => {
    // Only a story that does not exist yet is created. A refused change stays refused: posting
    // it again as a new story would bring back what a curator turned down. Never swallow getDoc
    // errors here or a transient glitch could create a duplicate story.
    if (!isLocalOrTempId && docId) {
      const storyRef = doc(db, 'living_perspectives', docId);
      const existing = await getDoc(storyRef);
      if (existing.exists()) {
        await setDoc(storyRef, { ...firestorePayload, id: docId }, { merge: true });
        return docId;
      }
    }
    const addedRef = await addDoc(collection(db, 'living_perspectives'), {
      ...firestorePayload,
      createdAt: serverTimestamp(),
    });
    return addedRef.id;
  };

  let savedLocalOnly = false;
  try {
    docId = await confirmWrite(saveToFirestore);
  } catch (firestoreErr) {
    // Only drafts may fall back to this device: a published story must really be public
    if (input.status !== 'draft') throw firestoreErr;
    savedLocalOnly = true;
    reportProblem('draft', firestoreErr);
    console.warn(
      '[PerspectiveService] Firestore write encountered an issue, falling back to local persistence:',
      firestoreErr
    );
    if (!docId) {
      docId = `draft-perspective-${Date.now()}`;
    }
  }

  const finalDocId = docId;

  const savedRecord: LivingPerspective = {
    id: finalDocId,
    userId: effectiveUserId,
    contributorName: firestorePayload.contributorName,
    location: firestorePayload.location,
    category: firestorePayload.category,
    tradition: firestorePayload.tradition,
    story: firestorePayload.story,
    status: firestorePayload.status,
    savedLocalOnly,
    createdAt: input.createdAt || nowIso,
    updatedAt: nowIso,
  };

  // An older story that never reached the server is now posted, so drop its device-only copy
  if (input.id?.startsWith('local-') && finalDocId !== input.id) {
    try {
      const list: LivingPerspective[] = JSON.parse(localStorage.getItem(LOCAL_GUEST_PERSPECTIVES_KEY) || '[]');
      safeSetLocalStorage(
        LOCAL_GUEST_PERSPECTIVES_KEY,
        JSON.stringify(list.filter((item) => item.id !== input.id))
      );
    } catch {
      // ignore
    }
  }

  // Sync draft state with user subcollection and localStorage cache
  if (input.status === 'draft') {
    if (effectiveUserId !== 'anonymous_explorer') {
      try {
        const userDraftRef = doc(db, 'users', effectiveUserId, 'perspective_drafts', finalDocId);
        await setDoc(
          userDraftRef,
          {
            ...firestorePayload,
            id: finalDocId,
            createdAt: savedRecord.createdAt,
          },
          { merge: true }
        );
      } catch (subErr) {
        console.warn('[PerspectiveService] Could not mirror draft to user subcollection:', subErr);
      }
    }

    try {
      const raw = localStorage.getItem(LOCAL_PERSPECTIVE_DRAFTS_KEY);
      const list: LivingPerspective[] = raw ? JSON.parse(raw) : [];
      const filtered = list.filter((d) => d.id !== finalDocId && d.id !== input.id);
      safeSetLocalStorage(LOCAL_PERSPECTIVE_DRAFTS_KEY, JSON.stringify([savedRecord, ...filtered]));
    } catch {
      // ignore
    }
  } else {
    // If publishing an existing draft, clean up the draft copy from subcollection & local cache
    if (effectiveUserId !== 'anonymous_explorer' && (input.id || finalDocId)) {
      try {
        await deleteDoc(doc(db, 'users', effectiveUserId, 'perspective_drafts', input.id || finalDocId));
      } catch {
        // ignore
      }
      if (input.id && input.id !== finalDocId && !input.id.startsWith('draft-') && !input.id.startsWith('local-')) {
        try {
          await deleteDoc(doc(db, 'living_perspectives', input.id));
        } catch {
          // ignore
        }
      }
    }
    try {
      const raw = localStorage.getItem(LOCAL_PERSPECTIVE_DRAFTS_KEY);
      if (raw) {
        const list: LivingPerspective[] = JSON.parse(raw);
        safeSetLocalStorage(
          LOCAL_PERSPECTIVE_DRAFTS_KEY,
          JSON.stringify(list.filter((d) => d.id !== finalDocId && d.id !== input.id))
        );
      }
    } catch {
      // ignore
    }

    const event =
      savedRecord.status === 'pending'
        ? 'perspective_submitted_pending'
        : options.isEdit
          ? 'perspective_edited'
          : 'perspective_published';
    await logTelemetryEvent(event, {
      actorId: effectiveUserId,
      actorName: savedRecord.contributorName,
      userId: effectiveUserId,
      userName: savedRecord.contributorName,
      perspectiveId: finalDocId,
      category: savedRecord.category,
      traditionKey: savedRecord.tradition,
      status: savedRecord.status,
      details: `${savedRecord.contributorName} (${savedRecord.location}) ${
        options.isEdit ? 'changed' : 'shared'
      } a story in Hall of Living Perspectives [${savedRecord.category} • ${savedRecord.tradition}].`,
    });
  }

  return savedRecord;
}

/**
 * Deletes a perspective or draft from Firestore `living_perspectives` and local storage.
 */
export async function deleteLivingPerspective(id: string, userId?: string): Promise<void> {
  // 1. Clean from local caches
  try {
    const rawDrafts = localStorage.getItem(LOCAL_PERSPECTIVE_DRAFTS_KEY);
    if (rawDrafts) {
      const list: LivingPerspective[] = JSON.parse(rawDrafts);
      safeSetLocalStorage(
        LOCAL_PERSPECTIVE_DRAFTS_KEY,
        JSON.stringify(list.filter((d) => d.id !== id))
      );
    }
  } catch {
    // ignore
  }

  try {
    const rawGuest = localStorage.getItem(LOCAL_GUEST_PERSPECTIVES_KEY);
    if (rawGuest) {
      const list: LivingPerspective[] = JSON.parse(rawGuest);
      safeSetLocalStorage(
        LOCAL_GUEST_PERSPECTIVES_KEY,
        JSON.stringify(list.filter((p) => p.id !== id))
      );
    }
  } catch {
    // ignore
  }

  if (deletedPerspectiveIds.has(id)) return;

  if (isMyPrivatePost('perspective', id)) {
    await deletePrivatePost('perspective', id);
    deletedPerspectiveIds.add(id);
    return;
  }

  if (
    id.startsWith('guest-') ||
    id.startsWith('local-') ||
    id.startsWith('draft-perspective-') ||
    !auth.currentUser ||
    isGuestUser()
  ) {
    return;
  }

  // Someone else's private-owner story: only an admin can do this
  if (isPrivateOwnerPost('perspective', id)) {
    await deletePostAsAdmin('perspective', id);
    deletedPerspectiveIds.add(id);
    return;
  }

  const targetDraftUid = userId || auth.currentUser.uid;
  // Together, so a lost connection is reported after one wait rather than two
  const [deletion] = await Promise.allSettled([
    confirmWrite(() => deleteDoc(doc(db, 'living_perspectives', id))),
    confirmWrite(() => deleteDoc(doc(db, 'users', targetDraftUid, 'perspective_drafts', id))),
  ]);
  if (deletion.status === 'rejected') throw deletion.reason;
  deletedPerspectiveIds.add(id);

  // Taking down someone else's story is logged by the page as a curator's action
  if (targetDraftUid === auth.currentUser.uid) {
    await logTelemetryEvent('perspective_deleted', {
      actorId: auth.currentUser.uid,
      perspectiveId: id,
      details: 'A member deleted their own story.',
    });
  }
}
