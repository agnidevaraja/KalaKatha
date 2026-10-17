import {
  doc,
  updateDoc,
  addDoc,
  collection,
  arrayUnion,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { UserProfile } from '../types';

export interface FeedbackSubmissionData {
  category: string;
  categoryOther?: string;
  rating: number;
  traditionFocus?: string;
  primaryObservations?: string;
  additionalNotes?: string;
}

/**
 * Resolves active explorer ID from localStorage safely.
 */
export const getActiveExplorerId = (): string | null => {
  try {
    return localStorage.getItem('kalakatha_explorer_id');
  } catch {
    return null;
  }
};

/**
 * Logs a motif explored by adding motifId to motifsExplored array in Firestore.
 */
export async function logMotifExplored(motifId: string): Promise<boolean> {
  const explorerId = getActiveExplorerId();
  if (!explorerId || !motifId) {
    return false;
  }

  try {
    const userRef = doc(db, 'users', explorerId);
    await updateDoc(userRef, {
      motifsExplored: arrayUnion(motifId),
      lastActive: serverTimestamp(),
    });
    return true;
  } catch (error) {
    console.warn('[Telemetry] Error logging motif explored:', error);
    return false;
  }
}

/**
 * Logs a tradition quiz attempt with score and total questions.
 */
export async function logQuizAttempt(
  traditionKey: string,
  score: number,
  totalQuestions: number = 5
): Promise<boolean> {
  const explorerId = getActiveExplorerId();
  if (!explorerId || !traditionKey) {
    return false;
  }

  try {
    const userRef = doc(db, 'users', explorerId);
    await updateDoc(userRef, {
      [`quizzes.${traditionKey}`]: {
        score,
        total: totalQuestions,
        completedAt: serverTimestamp(),
      },
      lastActive: serverTimestamp(),
    });
    return true;
  } catch (error) {
    console.warn('[Telemetry] Error logging quiz attempt:', error);
    return false;
  }
}

/**
 * Submits feedback entry to the 'feedback' collection and updates user record.
 */
export async function submitFeedbackEntry(
  feedbackData: FeedbackSubmissionData,
  currentUser?: UserProfile | null
): Promise<boolean> {
  const explorerId = currentUser?.explorerId || getActiveExplorerId() || 'anonymous_explorer';
  const name = currentUser?.name || 'Explorer';
  const grade = currentUser?.grade || 'General Explorer';

  try {
    const feedbackRef = collection(db, 'feedback');
    await addDoc(feedbackRef, {
      explorerId,
      name,
      grade,
      category: feedbackData.category,
      categoryOther: feedbackData.categoryOther || null,
      rating: Number(feedbackData.rating),
      traditionFocus: feedbackData.traditionFocus || 'General',
      primaryObservations: feedbackData.primaryObservations || '',
      additionalNotes: feedbackData.additionalNotes || '',
      submittedAt: serverTimestamp(),
    });

    if (explorerId && explorerId !== 'anonymous_explorer') {
      try {
        const userRef = doc(db, 'users', explorerId);
        await updateDoc(userRef, {
          feedbackSubmitted: true,
          lastActive: serverTimestamp(),
        });
      } catch (userErr) {
        console.warn('[Telemetry] Could not flag user feedbackSubmitted:', userErr);
      }
    }

    return true;
  } catch (error) {
    console.warn('[Telemetry] Error submitting feedback entry:', error);
    return false;
  }
}
