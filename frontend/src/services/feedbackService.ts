import { collection, doc, getDocs, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { reportProblem } from '../lib/insights';
import { FeedbackDraft } from '../components/FeedbackModal';

const LOCAL_STORAGE_KEY = 'kalakatha_feedback_drafts';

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
 * Saves a feedback draft to Firestore under users/{userId}/feedback_drafts/{draftId}
 * and mirrors it locally for offline resilience.
 */
export async function saveUserFeedbackDraft(
  userId: string,
  draft: FeedbackDraft
): Promise<{ savedLocally: boolean; savedRemotely: boolean }> {
  let savedLocally = false;
  let savedRemotely = false;
  // Always update local cache
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    const list: FeedbackDraft[] = raw ? JSON.parse(raw) : [];
    const exists = list.some((d) => d.id === draft.id);
    const entry: FeedbackDraft = { ...draft, userId };
    const updated = exists ? list.map((d) => (d.id === draft.id ? entry : d)) : [entry, ...list];
    savedLocally = safeSetLocalStorage(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn('[FeedbackService] Error updating local feedback draft cache:', err);
  }

  // Sync to Firestore only if authenticated user matches userId
  if (userId && userId !== 'anonymous' && userId !== 'guest_explorer' && auth.currentUser?.uid === userId) {
    try {
      const draftDocRef = doc(db, 'users', userId, 'feedback_drafts', draft.id);
      const observationsString = typeof draft.observations === 'string'
        ? draft.observations
        : JSON.stringify(draft.observations || []);

      const avgRating = Math.round(
        (((draft.culturalAestheticRating || 5) +
          (draft.navigationUsabilityRating || 5) +
          (draft.interactiveLearningRating || 5)) /
          15) *
          10
      );

      await setDoc(
        draftDocRef,
        {
          id: draft.id,
          userId,
          category: draft.category || (Array.isArray(draft.observations) && draft.observations[0]?.category) || 'General Impression',
          otherCategory: draft.otherCategory || '',
          rating: draft.rating || avgRating || 5,
          culturalAestheticRating: draft.culturalAestheticRating || 0,
          navigationUsabilityRating: draft.navigationUsabilityRating || 0,
          interactiveLearningRating: draft.interactiveLearningRating || 0,
          tradition: draft.tradition || '',
          observations: observationsString,
          additional: draft.additional || '',
          savedAt: draft.savedAt,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      savedRemotely = true;
    } catch (err) {
      console.warn('[FeedbackService] Error writing feedback draft to Firestore:', err);
      reportProblem('draft', err);
    }
  }
  return { savedLocally, savedRemotely };
}

/**
 * Fetches feedback drafts for a user from Firestore (merged with local cache).
 */
export async function fetchUserFeedbackDrafts(userId?: string): Promise<FeedbackDraft[]> {
  const storedList: FeedbackDraft[] = (() => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  })();
  // Guest drafts stay in this browser, so keep them out of an account's list
  const guestDrafts = storedList.filter((d) => d.userId === 'guest_explorer');
  const localList =
    userId === 'guest_explorer'
      ? guestDrafts
      : storedList.filter((d) => d.userId === userId);

  if (!userId || userId === 'anonymous' || userId === 'guest_explorer' || auth.currentUser?.uid !== userId) {
    return localList;
  }

  try {
    const draftsCol = collection(db, 'users', userId, 'feedback_drafts');
    const snap = await getDocs(draftsCol);
    const remoteList: FeedbackDraft[] = [];

    snap.forEach((docSnap) => {
      const data = docSnap.data();
      remoteList.push({
        id: docSnap.id,
        userId,
        category: data.category || 'General Impression',
        otherCategory: data.otherCategory || '',
        rating: typeof data.rating === 'number' ? data.rating : 10,
        ...(typeof data.culturalAestheticRating === 'number'
          ? {
              culturalAestheticRating: data.culturalAestheticRating,
              navigationUsabilityRating: data.navigationUsabilityRating || 0,
              interactiveLearningRating: data.interactiveLearningRating || 0,
            }
          : {}),
        tradition: data.tradition || '',
        observations: data.observations || '',
        additional: data.additional || '',
        savedAt: data.savedAt || new Date().toISOString(),
      });
    });

    // Merge remote and local (remote takes precedence for identical IDs)
    const remoteIds = new Set(remoteList.map((d) => d.id));
    const merged = [...remoteList, ...localList.filter((d) => !remoteIds.has(d.id))];
    safeSetLocalStorage(LOCAL_STORAGE_KEY, JSON.stringify([...merged, ...guestDrafts]));
    return merged;
  } catch (err) {
    console.warn('[FeedbackService] Error loading feedback drafts from Firestore, using local cache:', err);
    return localList;
  }
}

/**
 * Deletes a feedback draft from Firestore and local cache.
 */
export async function deleteUserFeedbackDraft(
  userId: string | undefined,
  draftId: string
): Promise<void> {
  // Remove from local cache
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const list: FeedbackDraft[] = JSON.parse(raw);
      const filtered = list.filter((d) => d.id !== draftId);
      safeSetLocalStorage(LOCAL_STORAGE_KEY, JSON.stringify(filtered));
    }
  } catch (err) {
    console.warn('[FeedbackService] Error deleting local feedback draft from cache:', err);
  }

  if (userId && userId !== 'anonymous' && userId !== 'guest_explorer' && auth.currentUser?.uid === userId) {
    try {
      const draftDocRef = doc(db, 'users', userId, 'feedback_drafts', draftId);
      await deleteDoc(draftDocRef);
    } catch (err) {
      console.warn('[FeedbackService] Error deleting feedback draft from Firestore:', err);
    }
  }
}
