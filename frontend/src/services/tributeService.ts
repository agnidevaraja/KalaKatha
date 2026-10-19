import {
  collection,
  doc,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { CommunityTribute } from '../types/communityTribute';
import { MOCK_TRIBUTES } from '../data/mockTributes';

/**
 * Fetches community tributes from Firestore ordered by createdAt descending,
 * and merges them with foundational reference tributes from mockTributes.ts.
 * Preserves submission/approval status and author identification.
 */
export async function fetchCommunityTributes(traditionId?: string): Promise<CommunityTribute[]> {
  try {
    const tributesRef = collection(db, 'community_tributes');
    const q = query(tributesRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);

    const firestoreTributes: CommunityTribute[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();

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
        authorId: data.authorId,
        status: data.status === 'published' ? 'approved' : data.status || 'approved',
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
  tributeData: Omit<CommunityTribute, 'id' | 'createdAt'>
): Promise<string> {
  const payload = {
    ...tributeData,
    status: tributeData.status || 'approved',
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, 'community_tributes'), payload);

  // Log telemetry event to 'telemetry' collection
  try {
    await addDoc(collection(db, 'telemetry'), {
      event: 'tribute_published',
      traditionId: tributeData.traditionId,
      artistName: tributeData.artistName,
      authorId: tributeData.authorId || null,
      timestamp: new Date().toISOString(),
    });
  } catch (telemetryErr) {
    console.warn('[TributeService] Could not log tribute_published telemetry event:', telemetryErr);
  }

  return docRef.id;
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
 * Deletes a community tribute from Firestore.
 */
export async function deleteCommunityTribute(id: string): Promise<void> {
  const docRef = doc(db, 'community_tributes', id);
  await deleteDoc(docRef);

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
