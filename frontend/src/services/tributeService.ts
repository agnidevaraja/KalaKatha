import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { CommunityTribute } from '../types/communityTribute';
import { MOCK_TRIBUTES } from '../data/mockTributes';

/**
 * Fetches community tributes from Firestore ordered by createdAt descending,
 * and merges them with the two foundational reference tributes from mockTributes.ts.
 */
export async function fetchCommunityTributes(traditionId?: string): Promise<CommunityTribute[]> {
  try {
    const tributesRef = collection(db, 'community_tributes');
    const q = query(tributesRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);

    const firestoreTributes: CommunityTribute[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      firestoreTributes.push({
        id: docSnap.id,
        traditionId: data.traditionId,
        artistName: data.artistName || 'Explorer',
        artistRole: data.artistRole,
        title: data.title || 'Untitled Tribute',
        description: data.description || '',
        statement: data.statement || '',
        mediumUsed: data.mediumUsed || '',
        imageUrl: data.imageUrl || '',
        motifs: Array.isArray(data.motifs) ? data.motifs : [],
        swatches: Array.isArray(data.swatches) ? data.swatches : [],
        createdAt: data.createdAt || new Date().toISOString(),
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
 * Saves a new community tribute to Firestore and logs a telemetry event.
 */
export async function saveCommunityTribute(
  tributeData: Omit<CommunityTribute, 'id' | 'createdAt'>
): Promise<string> {
  const createdAt = new Date().toISOString();
  const payload = {
    ...tributeData,
    createdAt,
  };

  const docRef = await addDoc(collection(db, 'community_tributes'), payload);

  // Log telemetry event to 'telemetry' collection
  try {
    await addDoc(collection(db, 'telemetry'), {
      event: 'tribute_published',
      traditionId: tributeData.traditionId,
      artistName: tributeData.artistName,
      timestamp: new Date().toISOString(),
    });
  } catch (telemetryErr) {
    console.warn('[TributeService] Could not log tribute_published telemetry event:', telemetryErr);
  }

  return docRef.id;
}

