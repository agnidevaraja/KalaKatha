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
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { CommunityTribute } from '../types/communityTribute';
import { MOCK_TRIBUTES } from '../data/mockTributes';

const LOCAL_DRAFTS_KEY = 'kalakatha_lineage_drafts';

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

/**
 * Fetches approved community tributes from Firestore for the public exhibition gallery,
 * querying where status == 'approved' and merging with baseline mock exhibits.
 */
export async function fetchCommunityTributes(traditionId?: string): Promise<CommunityTribute[]> {
  try {
    const tributesRef = collection(db, 'community_tributes');
    let snapshot;
    try {
      const qApproved = query(tributesRef, where('status', '==', 'approved'), orderBy('createdAt', 'desc'));
      snapshot = await getDocs(qApproved);
    } catch {
      // Fallback if composite index is pending: fetch and filter
      const q = query(tributesRef, orderBy('createdAt', 'desc'));
      snapshot = await getDocs(q);
    }

    const firestoreTributes: CommunityTribute[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();

      // Only include approved / published tributes in the public gallery
      const normalizedStatus = data.status === 'published' ? 'approved' : data.status || 'approved';
      if (normalizedStatus !== 'approved') {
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
        id: docSnap.id,
        traditionId: data.traditionId,
        artistName: data.artistName || 'Explorer',
        artistRole: data.artistRole,
        authorId: data.authorId || data.userId,
        status: 'approved',
        title: data.title || 'Untitled Tribute',
        description: data.description || '',
        statement: data.statement || '',
        mediumUsed: data.mediumUsed || '',
        imageUrl: data.imageUrl || '',
        motifs: Array.isArray(data.motifs) ? data.motifs : [],
        swatches: Array.isArray(data.swatches) ? data.swatches : [],
        createdAt: createdAtStr,
      });
    });

    const existingIds = new Set(firestoreTributes.map((t) => t.id));
    const merged = [
      ...firestoreTributes,
      ...MOCK_TRIBUTES.filter((m) => !existingIds.has(m.id)),
    ];

    if (traditionId && traditionId !== 'all') {
      return merged.filter((t) => t.traditionId === traditionId);
    }
    return merged;
  } catch (error) {
    console.warn('[TributeService] Error fetching community tributes from Firestore, using baseline exhibits:', error);
    if (traditionId && traditionId !== 'all') {
      return MOCK_TRIBUTES.filter((t) => t.traditionId === traditionId);
    }
    return [...MOCK_TRIBUTES];
  }
}

/**
 * Saves a new community tribute directly to Firestore with serverTimestamp(),
 * author identification (authorId), status preservation, and logs an analytics event.
 */
export async function saveCommunityTribute(
  tributeData: Omit<CommunityTribute, 'id' | 'createdAt'> & { id?: string }
): Promise<string> {
  const payload = {
    ...tributeData,
    status: tributeData.status || 'approved',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  let docId = tributeData.id;
  if (docId) {
    const docRef = doc(db, 'community_tributes', docId);
    await setDoc(docRef, payload, { merge: true });
  } else {
    const docRef = await addDoc(collection(db, 'community_tributes'), payload);
    docId = docRef.id;
  }

  // Log telemetry event to 'telemetry' collection
  try {
    const isPending = payload.status === 'pending';
    await addDoc(collection(db, 'telemetry'), {
      event: isPending ? 'tribute_submitted_pending' : 'tribute_published',
      traditionId: tributeData.traditionId,
      artistName: tributeData.artistName,
      authorId: tributeData.authorId || null,
      tributeId: docId,
      title: tributeData.title,
      details: isPending
        ? `Tribute "${tributeData.title}" submitted by ${tributeData.artistName} to the curation queue.`
        : `Tribute "${tributeData.title}" published to the Hall of Living Lineage by ${tributeData.artistName}.`,
      timestamp: serverTimestamp(),
      isoTimestamp: new Date().toISOString(),
    });
  } catch (telemetryErr) {
    console.warn('[TributeService] Could not log telemetry event:', telemetryErr);
  }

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
  const targetUserId = draftData.userId || draftData.authorId || 'anonymous';
  const payload = {
    ...draftData,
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
    await setDoc(tributeDocRef, payload, { merge: true });
  } else {
    // Create new document
    const tributeDocRef = await addDoc(collection(db, 'community_tributes'), {
      ...payload,
      createdAt: serverTimestamp(),
    });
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
  if (!userId) return [];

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
 * Updates an existing community tribute in Firestore.
 */
export async function updateCommunityTribute(
  id: string,
  updatedFields: Partial<Omit<CommunityTribute, 'id' | 'createdAt'>>
): Promise<void> {
  const docRef = doc(db, 'community_tributes', id);
  await updateDoc(docRef, {
    ...updatedFields,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Deletes a community tribute (or draft) from Firestore.
 */
export async function deleteCommunityTribute(id: string, userId?: string): Promise<void> {
  try {
    const raw = localStorage.getItem(LOCAL_DRAFTS_KEY);
    if (raw) {
      const list: CommunityTribute[] = JSON.parse(raw);
      const filtered = list.filter((d) => d.id !== id);
      safeSetLocalStorage(LOCAL_DRAFTS_KEY, JSON.stringify(filtered));
    }
  } catch {
    // ignore
  }

  const docRef = doc(db, 'community_tributes', id);
  await deleteDoc(docRef);

  if (userId) {
    try {
      await deleteDoc(doc(db, 'users', userId, 'lineage_drafts', id));
    } catch {
      // ignore
    }
  }

  // Log telemetry event for deletion
  try {
    await addDoc(collection(db, 'telemetry'), {
      event: 'tribute_deleted',
      tributeId: id,
      timestamp: new Date().toISOString(),
    });
  } catch (telemetryErr) {
    console.warn('[TributeService] Could not log tribute_deleted telemetry event:', telemetryErr);
  }
}
