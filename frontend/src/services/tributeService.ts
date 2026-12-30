import {
  collection,
  doc,
  addDoc,
  setDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  type QueryDocumentSnapshot,
  type DocumentData,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { CommunityTribute } from '../types/communityTribute';
import { MOCK_TRIBUTES } from '../data/mockTributes';
import { confirmWrite } from '../lib/confirmedWrite';
import { isGuestUser, logTelemetryEvent } from '../lib/telemetry';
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

const LOCAL_DRAFTS_KEY = 'kalakatha_lineage_drafts';
const LOCAL_GUEST_TRIBUTES_KEY = 'kalakatha_guest_tributes';

/**
 * Safely saves to LocalStorage, catching QuotaExceededError without crashing.
 */
function safeSetLocalStorage(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err: unknown) {
    if (
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014)
    ) {
      console.warn('[Storage] LocalStorage quota exceeded while saving', key, err);
    } else {
      console.warn('[Storage] Could not write to LocalStorage:', err);
    }
    return false;
  }
}

function readLocalTributes(key: string): CommunityTribute[] {
  try {
    const list = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/** A guest's drafts and older posts, which exist only in this browser. */
function readGuestLocalTributes(currentUserId?: string): CommunityTribute[] {
  if (currentUserId !== 'guest_explorer') return [];
  return [
    ...readLocalTributes(LOCAL_DRAFTS_KEY).filter((d) => d.authorId === 'guest_explorer'),
    ...readLocalTributes(LOCAL_GUEST_TRIBUTES_KEY),
  ];
}

const deletedTributeIds = new Set<string>();

const PUBLIC_STATUSES = ['approved', 'published'];
const MAX_PINNED = 12;

export interface CommunityTributePage {
  tributes: CommunityTribute[];
  /** There are older artworks that were not loaded yet. */
  hasMore: boolean;
  /** Non-empty when live Firestore data could not be loaded. */
  error?: string;
}

/**
 * Loads the newest `max` public artworks and the pinned ones, together with this person's own
 * posts and the example exhibits. Every artwork carries its picture, so the gallery loads in steps.
 */
export async function fetchCommunityTributes(
  max: number,
  currentUserId?: string
): Promise<CommunityTributePage> {
  try {
    const tributesRef = collection(db, 'community_tributes');
    const pinnedSnap = getDocs(
      query(tributesRef, where('featured', '==', true), where('status', 'in', PUBLIC_STATUSES), limit(MAX_PINNED))
    ).catch((err) => {
      console.warn('[TributeService] Could not load pinned artworks:', err);
      return null;
    });
    let snapshot;
    try {
      snapshot = await getDocs(
        query(tributesRef, where('status', 'in', PUBLIC_STATUSES), orderBy('createdAt', 'desc'), limit(max))
      );
    } catch {
      // Without the index in firestore.indexes.json the newest ones cannot be picked, so load all
      snapshot = await getDocs(query(tributesRef, where('status', 'in', PUBLIC_STATUSES)));
    }

    const seenIds = new Set<string>();
    const firestoreTributes: CommunityTribute[] = [];

    const pushRecord = (id: string, data: DocumentData, isMine: boolean) => {
      if (seenIds.has(id)) return;
      seenIds.add(id);
      if (data.privateOwner) rememberPrivateOwnerPost('tribute', id);

      const rawStatus = data.status || 'approved';
      // Authors still see their own private-owner post after a curator turns it down
      if (rawStatus === 'draft' || (rawStatus === 'archived' && !isMine)) {
        return;
      }

      // Safely parse Firestore serverTimestamp or existing ISO string
      let createdAtStr = new Date().toISOString();
      if (data.createdAt) {
        if (typeof data.createdAt === 'string') {
          createdAtStr = data.createdAt;
        } else if (typeof data.createdAt.toDate === 'function') {
          createdAtStr = data.createdAt.toDate().toISOString();
        } else if (typeof data.createdAt.seconds === 'number') {
          createdAtStr = new Date(data.createdAt.seconds * 1000).toISOString();
        }
      }

      firestoreTributes.push({
        id,
        privateOwner: Boolean(data.privateOwner),
        isMine,
        traditionId: data.traditionId,
        artistName: data.artistName || 'Explorer',
        artistRole: data.artistRole,
        authorId: data.authorId || data.explorerId || data.userId,
        explorerId: data.explorerId || data.authorId || data.userId,
        status: rawStatus === 'published' ? 'approved' : rawStatus,
        featured: data.featured === true,
        title: data.title || 'Untitled Tribute',
        description: data.description || '',
        statement: data.statement || '',
        mediumUsed: data.mediumUsed || '',
        imageUrl: data.imageUrl || '',
        motifs: Array.isArray(data.motifs) ? data.motifs : [],
        swatches: Array.isArray(data.swatches) ? data.swatches : [],
        createdAt: createdAtStr,
      });
    };

    const pushDoc = (docSnap: QueryDocumentSnapshot<DocumentData>) =>
      pushRecord(docSnap.id, docSnap.data(), false);

    const myPrivatePosts = await fetchMyPrivatePosts('tribute', currentUserId);
    myPrivatePosts.forEach((post) => pushRecord(post.id, post.data, true));

    (await pinnedSnap)?.forEach(pushDoc);
    snapshot.forEach(pushDoc);

    // Also load authenticated user's own pending submissions
    const activeUid = auth.currentUser?.uid || currentUserId;
    if (activeUid && activeUid !== 'guest_explorer' && auth.currentUser?.uid === activeUid) {
      try {
        const qMine = query(tributesRef, where('authorId', '==', activeUid));
        const mineSnap = await getDocs(qMine);
        mineSnap.forEach(pushDoc);
      } catch {
        // ignore
      }
    }

    const existingIds = new Set(firestoreTributes.map((t) => t.id));

    return {
      tributes: [
        ...readGuestLocalTributes(currentUserId),
        ...firestoreTributes.filter((t) => t.featured),
        ...firestoreTributes.filter((t) => !t.featured),
        ...MOCK_TRIBUTES.filter((m) => !existingIds.has(m.id)),
      ],
      hasMore: snapshot.size === max,
    };
  } catch (error) {
    console.warn('[TributeService] Error fetching community tributes from Firestore, using baseline exhibits:', error);
    return {
      tributes: [...readGuestLocalTributes(currentUserId), ...MOCK_TRIBUTES],
      hasMore: false,
      error: 'Live community artworks could not be loaded right now. Check your connection and try again.',
    };
  }
}

const TRIBUTE_EVENT_TEXT = {
  tribute_submitted_pending: 'sent for approval',
  tribute_published: 'published in the Hall of Living Lineage',
  tribute_edited: 'changed',
};

/** Logs what a member did with a post that carries their own name. */
async function logOwnTribute(
  id: string,
  tribute: Partial<CommunityTribute>,
  event: keyof typeof TRIBUTE_EVENT_TEXT
): Promise<void> {
  const uid = auth.currentUser!.uid;
  await logTelemetryEvent(event, {
    actorId: uid,
    authorId: uid,
    ...(tribute.artistName ? { actorName: tribute.artistName, artistName: tribute.artistName } : {}),
    ...(tribute.traditionId ? { traditionId: tribute.traditionId } : {}),
    ...(tribute.title ? { title: tribute.title } : {}),
    tributeId: id,
    details: `Tribute "${tribute.title ?? id}" was ${TRIBUTE_EVENT_TEXT[event]}.`,
  });
}

/**
 * Saves a new community tribute directly to Firestore with serverTimestamp(),
 * author identification (authorId), status preservation, and logs an analytics event.
 */
export async function saveCommunityTribute(
  tributeData: Omit<CommunityTribute, 'id' | 'createdAt'> & { id?: string },
  options: { anonymous?: boolean } = {}
): Promise<string> {
  const isGuest = isGuestUser();

  if (isGuest || options.anonymous) {
    const {
      id: draftId,
      authorId: _authorId,
      explorerId: _explorerId,
      userId: _userId,
      artistRole: _artistRole,
      isMine: _isMine,
      ...publicFields
    } = tributeData;
    const isCloudDraft = Boolean(!isGuest && draftId && !draftId.startsWith('draft-'));
    const artistName = options.anonymous ? ANONYMOUS_NAME : tributeData.artistName.trim() || GUEST_NAME;

    const docId = await createPrivatePost(
      'tribute',
      { ...publicFields, artistName },
      isCloudDraft ? draftId : undefined
    );

    if (draftId) {
      safeSetLocalStorage(
        LOCAL_DRAFTS_KEY,
        JSON.stringify(readLocalTributes(LOCAL_DRAFTS_KEY).filter((d) => d.id !== draftId))
      );
      if (isCloudDraft) {
        await deleteDoc(doc(db, 'users', auth.currentUser!.uid, 'lineage_drafts', draftId)).catch((err) =>
          console.warn('[TributeService] Could not remove the draft copy:', err)
        );
      }
    }

    if (!isGuest) {
      // No account ID, name or title: this event must not lead to the author, and nothing of the
      // post may be left in the log after its author deleted it
      await logTelemetryEvent(tributeData.status === 'pending' ? 'tribute_submitted_pending' : 'tribute_published', {
        traditionId: tributeData.traditionId,
        artistName: ANONYMOUS_NAME,
        details: 'An artwork was posted anonymously.',
      });
    }
    return docId;
  }

  const uid = auth.currentUser!.uid;
  const payload = {
    ...tributeData,
    authorId: uid,
    explorerId: uid,
    userId: uid,
    status: tributeData.status || 'published',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  let docId = tributeData.id;
  if (docId) {
    const docRef = doc(db, 'community_tributes', docId);
    await confirmWrite(() => setDoc(docRef, payload, { merge: true }));
  } else {
    const docRef = await confirmWrite(() => addDoc(collection(db, 'community_tributes'), payload));
    docId = docRef.id;
  }

  await logOwnTribute(docId, tributeData, payload.status === 'pending' ? 'tribute_submitted_pending' : 'tribute_published');

  return docId;
}

/**
 * Saves a tribute draft to both `community_tributes` (with status: 'draft')
 * and the user's subcollection `users/{userId}/lineage_drafts`.
 */
export async function saveLineageDraft(
  draftData: Partial<CommunityTribute> & {
    id?: string;
    userId?: string;
    authorId?: string;
  }
): Promise<string> {
  const targetUserId = auth.currentUser?.uid || draftData.userId || draftData.authorId || 'guest_explorer';
  const isGuest = !auth.currentUser || targetUserId === 'guest_explorer' || (typeof localStorage !== 'undefined' && localStorage.getItem('kalakatha_is_guest') === 'true');
  if (isGuest) {
    const draftId = draftData.id || `draft-guest-${Date.now()}`;
    const guestDraft: CommunityTribute = {
      id: draftId,
      traditionId: draftData.traditionId || 'kalamkari',
      artistName: draftData.artistName || '',
      status: 'draft',
      title: draftData.title || 'Untitled Draft',
      description: draftData.description || '',
      statement: draftData.statement || '',
      mediumUsed: draftData.mediumUsed || '',
      imageUrl: draftData.imageUrl || '',
      motifs: draftData.motifs || [],
      swatches: draftData.swatches || [],
      createdAt: draftData.createdAt || new Date().toISOString(),
      authorId: 'guest_explorer',
      userId: 'guest_explorer',
    };
    let stored = false;
    try {
      const raw = localStorage.getItem(LOCAL_DRAFTS_KEY);
      const list: CommunityTribute[] = raw ? JSON.parse(raw) : [];
      const updated = [guestDraft, ...list.filter((d) => d.id !== draftId)];
      stored = safeSetLocalStorage(LOCAL_DRAFTS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    if (!stored) throw new DOMException('This device could not store the draft.', 'QuotaExceededError');
    return draftId;
  }
  // `id` is undefined on a first save, which Firestore rejects
  const { id: _draftId, ...draftFields } = draftData;
  const payload = {
    ...draftFields,
    status: 'draft',
    authorId: targetUserId,
    userId: targetUserId,
    updatedAt: serverTimestamp(),
    createdAt: draftData.createdAt || new Date().toISOString(),
  };

  let draftId = draftData.id;
  if (draftId) {
    // Update existing document
    const tributeDocRef = doc(db, 'community_tributes', draftId);
    // createdAt is fixed by the first save and the rules refuse any change to it
    const { createdAt: _createdAt, ...changes } = payload;
    await confirmWrite(() => setDoc(tributeDocRef, changes, { merge: true }));
  } else {
    // Create new document
    const tributeDocRef = await confirmWrite(() =>
      addDoc(collection(db, 'community_tributes'), {
        ...payload,
        createdAt: serverTimestamp(),
      })
    );
    draftId = tributeDocRef.id;
  }

  // Also sync to user subcollection if user is identified
  if (targetUserId && targetUserId !== 'anonymous') {
    try {
      const userDraftRef = doc(db, 'users', targetUserId, 'lineage_drafts', draftId);
      await setDoc(userDraftRef, { ...payload, id: draftId }, { merge: true });
    } catch (err) {
      console.warn('[TributeService] Could not mirror draft to users subcollection:', err);
    }
  }

  // Mirror locally in LocalStorage safely
  try {
    const raw = localStorage.getItem(LOCAL_DRAFTS_KEY);
    const localList: CommunityTribute[] = raw ? JSON.parse(raw) : [];
    const fullDraft: CommunityTribute = {
      ...payload,
      id: draftId,
      traditionId: payload.traditionId || 'warli',
      artistName: payload.artistName || 'Explorer',
      status: 'draft',
      title: payload.title || 'Untitled Draft',
      description: payload.description || '',
      statement: payload.statement || '',
      mediumUsed: payload.mediumUsed || '',
      imageUrl: payload.imageUrl || '',
      motifs: Array.isArray(payload.motifs) ? payload.motifs : [],
      swatches: Array.isArray(payload.swatches) ? payload.swatches : [],
      createdAt: payload.createdAt,
    };
    const exists = localList.some((d) => d.id === draftId);
    const updated = exists ? localList.map((d) => (d.id === draftId ? fullDraft : d)) : [fullDraft, ...localList];
    safeSetLocalStorage(LOCAL_DRAFTS_KEY, JSON.stringify(updated));
  } catch (localErr) {
    console.warn('[TributeService] Error updating local draft cache:', localErr);
  }

  return draftId;
}

/**
 * Fetches all lineage drafts for a given user from Firestore.
 */
export async function fetchUserLineageDrafts(userId: string): Promise<CommunityTribute[]> {
  if (!userId || userId === 'guest_explorer' || auth.currentUser?.uid !== userId) return [];

  const drafts: CommunityTribute[] = [];
  try {
    // Check community_tributes where authorId == userId and status == 'draft'
    const q = query(
      collection(db, 'community_tributes'),
      where('authorId', '==', userId),
      where('status', '==', 'draft')
    );
    const snap = await getDocs(q);
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      drafts.push({
        id: docSnap.id,
        traditionId: data.traditionId,
        artistName: data.artistName || 'Explorer',
        artistRole: data.artistRole,
        authorId: data.authorId || userId,
        status: 'draft',
        title: data.title || 'Untitled Draft',
        description: data.description || '',
        statement: data.statement || '',
        mediumUsed: data.mediumUsed || '',
        imageUrl: data.imageUrl || '',
        motifs: Array.isArray(data.motifs) ? data.motifs : [],
        swatches: Array.isArray(data.swatches) ? data.swatches : [],
        createdAt: data.createdAt ? (typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString()) : new Date().toISOString(),
      });
    });
  } catch (err) {
    console.warn('[TributeService] Error fetching user drafts from community_tributes:', err);
  }

  // Check subcollection users/{userId}/lineage_drafts as backup/sync
  try {
    const subSnap = await getDocs(collection(db, 'users', userId, 'lineage_drafts'));
    subSnap.forEach((docSnap) => {
      if (!drafts.some((d) => d.id === docSnap.id)) {
        const data = docSnap.data();
        drafts.push({
          id: docSnap.id,
          traditionId: data.traditionId,
          artistName: data.artistName || 'Explorer',
          artistRole: data.artistRole,
          authorId: data.authorId || userId,
          status: 'draft',
          title: data.title || 'Untitled Draft',
          description: data.description || '',
          statement: data.statement || '',
          mediumUsed: data.mediumUsed || '',
          imageUrl: data.imageUrl || '',
          motifs: Array.isArray(data.motifs) ? data.motifs : [],
          swatches: Array.isArray(data.swatches) ? data.swatches : [],
          createdAt: data.createdAt ? (typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString()) : new Date().toISOString(),
        });
      }
    });
  } catch (err) {
    console.warn('[TributeService] Error reading users lineage_drafts subcollection:', err);
  }

  // Also check local cache for offline/resilience drafts
  try {
    const raw = localStorage.getItem(LOCAL_DRAFTS_KEY);
    if (raw) {
      const localDrafts: CommunityTribute[] = JSON.parse(raw);
      localDrafts.forEach((ld) => {
        if (
          (ld.authorId === userId || ld.authorId === 'anonymous') &&
          !drafts.some((d) => d.id === ld.id)
        ) {
          drafts.push(ld);
        }
      });
    }
  } catch {
    // ignore
  }

  return drafts;
}

/**
 * Updates an existing community tribute in Firestore (or localStorage for guests).
 */
export async function updateCommunityTribute(
  id: string,
  updatedFields: Partial<Omit<CommunityTribute, 'id' | 'createdAt'>>,
  options: { isFirstPost?: boolean } = {}
): Promise<void> {
  if (isMyPrivatePost('tribute', id)) {
    await updatePrivatePost('tribute', id, updatedFields);
    return;
  }

  if (id.startsWith('guest-') || isGuestUser()) {
    try {
      const raw = localStorage.getItem(LOCAL_GUEST_TRIBUTES_KEY);
      if (raw) {
        const list: CommunityTribute[] = JSON.parse(raw);
        const updated = list.map((t) => (t.id === id ? { ...t, ...updatedFields } : t));
        safeSetLocalStorage(LOCAL_GUEST_TRIBUTES_KEY, JSON.stringify(updated));
      }
    } catch {
      // ignore
    }
    return;
  }

  const docRef = doc(db, 'community_tributes', id);
  await confirmWrite(() =>
    updateDoc(docRef, {
      ...updatedFields,
      updatedAt: serverTimestamp(),
    })
  );

  await logOwnTribute(
    id,
    updatedFields,
    updatedFields.status === 'pending'
      ? 'tribute_submitted_pending'
      : options.isFirstPost
        ? 'tribute_published'
        : 'tribute_edited'
  );

  // A published draft must not come back as a draft from its backup copies
  if (updatedFields.status && updatedFields.status !== 'draft') {
    safeSetLocalStorage(
      LOCAL_DRAFTS_KEY,
      JSON.stringify(readLocalTributes(LOCAL_DRAFTS_KEY).filter((d) => d.id !== id))
    );
    const uid = auth.currentUser!.uid;
    await deleteDoc(doc(db, 'users', uid, 'lineage_drafts', id)).catch((err) =>
      console.warn('[TributeService] Could not remove the draft copy:', err)
    );
  }
}

/**
 * Deletes a community tribute (or draft) from Firestore (or localStorage for guests).
 */
export async function deleteCommunityTribute(id: string, userId?: string): Promise<void> {
  // Always clean from local drafts and local guest tributes
  try {
    const rawDrafts = localStorage.getItem(LOCAL_DRAFTS_KEY);
    if (rawDrafts) {
      const list: CommunityTribute[] = JSON.parse(rawDrafts);
      safeSetLocalStorage(LOCAL_DRAFTS_KEY, JSON.stringify(list.filter((d) => d.id !== id)));
    }
  } catch {
    // ignore
  }

  try {
    const rawGuest = localStorage.getItem(LOCAL_GUEST_TRIBUTES_KEY);
    if (rawGuest) {
      const list: CommunityTribute[] = JSON.parse(rawGuest);
      safeSetLocalStorage(LOCAL_GUEST_TRIBUTES_KEY, JSON.stringify(list.filter((t) => t.id !== id)));
    }
  } catch {
    // ignore
  }

  if (deletedTributeIds.has(id)) return;

  if (isMyPrivatePost('tribute', id)) {
    await deletePrivatePost('tribute', id);
    deletedTributeIds.add(id);
    return;
  }

  // If this was a guest item or unauthenticated, do not touch Firestore
  if (id.startsWith('guest-') || id.startsWith('draft-') || !auth.currentUser || isGuestUser()) {
    return;
  }

  // Someone else's private-owner post: only an admin can do this
  if (isPrivateOwnerPost('tribute', id)) {
    await deletePostAsAdmin('tribute', id);
    deletedTributeIds.add(id);
    return;
  }

  const docRef = doc(db, 'community_tributes', id);
  const targetDraftUid = userId || auth.currentUser.uid;
  // Together, so a lost connection is reported after one wait rather than two
  const [deletion] = await Promise.allSettled([
    confirmWrite(() => deleteDoc(docRef)),
    confirmWrite(() => deleteDoc(doc(db, 'users', targetDraftUid, 'lineage_drafts', id))),
  ]);
  if (deletion.status === 'rejected') throw deletion.reason;
  deletedTributeIds.add(id);

  // Taking down someone else's post is logged by the page as a curator's action
  if (targetDraftUid === auth.currentUser.uid) {
    await logTelemetryEvent('tribute_deleted', {
      actorId: auth.currentUser.uid,
      tributeId: id,
      details: 'A member deleted their own artwork.',
    });
  }
}
