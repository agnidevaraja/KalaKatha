import {
  doc,
  updateDoc,
  addDoc,
  collection,
  arrayUnion,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { confirmWrite } from './confirmedWrite';
import { ensureGuestSession } from './guestSession';
import { reportProblem } from './insights';
import { artName, comparisonInWords, mixInWords, motifTitle } from './plainNames';
import { QuizProgress, UserProfile } from '../types';

export interface FeedbackObservationItem {
  category: string;
  text: string;
}

export interface FeedbackSubmissionData {
  /** Optional name a guest chose to give. */
  guestName?: string;
  culturalAestheticRating?: number;
  navigationUsabilityRating?: number;
  interactiveLearningRating?: number;
  tradition?: string;
  observations?: FeedbackObservationItem[];
  additionalFeedback?: string;

  // Legacy/fallback properties
  category?: string;
  categoryOther?: string;
  rating?: number;
  traditionFocus?: string;
  primaryObservations?: string;
  additionalNotes?: string;
}

export interface TelemetryEventRecord {
  id?: string;
  event: string;
  actorId?: string;
  actorName?: string;
  userName?: string;
  details?: string;
  traditionId?: string;
  traditionKey?: string;
  artistName?: string;
  authorId?: string | null;
  tributeId?: string;
  score?: number;
  total?: number;
  tier?: string;
  timestamp?: unknown;
  isoTimestamp?: string;
  [key: string]: unknown;
}

/**
 * Checks if active session is in guest mode.
 */
export const isGuestUser = (): boolean => {
  try {
    if (!auth.currentUser) return true;
    return (
      localStorage.getItem('kalakatha_is_guest') === 'true' ||
      localStorage.getItem('kalakatha_explorer_id') === 'guest_explorer'
    );
  } catch {
    return !auth.currentUser;
  }
};

/**
 * Resolves active authenticated Firebase Auth UID safely.
 */
export const getActiveExplorerId = (): string | null => {
  if (auth.currentUser?.uid) return auth.currentUser.uid;
  try {
    return localStorage.getItem('kalakatha_explorer_id');
  } catch {
    return null;
  }
};

/**
 * Generic telemetry event logger writing to 'telemetry' collection.
 */
export async function logTelemetryEvent(
  event: string,
  data: Record<string, unknown> = {}
): Promise<string | null> {
  if (isGuestUser()) {
    return null;
  }
  try {
    const telemRef = collection(db, 'telemetry');
    const docRef = await addDoc(telemRef, {
      event,
      timestamp: serverTimestamp(),
      isoTimestamp: new Date().toISOString(),
      ...data,
    });
    return docRef.id;
  } catch (err) {
    console.warn('[Telemetry] Error recording telemetry event:', event, err);
    reportProblem('activity', err);
    return null;
  }
}

/**
 * Logs a motif explored by adding motifId to motifsExplored array in Firestore.
 */
export async function logMotifExplored(motifId: string, actorName?: string): Promise<boolean> {
  if (isGuestUser()) {
    return true;
  }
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

    await logTelemetryEvent('motif_explored', {
      actorId: explorerId,
      actorName: actorName || explorerId,
      motifId,
      details: `${actorName || explorerId} opened the motif "${motifTitle(motifId)}".`,
    });

    return true;
  } catch (error) {
    console.warn('[Telemetry] Error logging motif explored:', error);
    reportProblem('motif', error);
    return false;
  }
}

/**
 * Saves the quiz record of the active member and logs this attempt.
 * `record` keeps the best result; `score` and `missed` belong to this attempt only.
 */
export async function logQuizAttempt(
  traditionKey: string,
  record: QuizProgress,
  score: number,
  missed: number[],
  actorName?: string
): Promise<boolean> {
  if (isGuestUser()) {
    return true;
  }
  const explorerId = getActiveExplorerId();
  if (!explorerId || !traditionKey) {
    return false;
  }

  try {
    const userRef = doc(db, 'users', explorerId);
    await updateDoc(userRef, {
      [`quizzes.${traditionKey}`]: { ...record, completedAt: serverTimestamp() },
      lastActive: serverTimestamp(),
    });

    await logTelemetryEvent('quiz_completed', {
      actorId: explorerId,
      actorName: actorName || explorerId,
      traditionKey,
      score,
      total: record.total,
      attempt: record.attempts ?? 1,
      missed: missed.join(','),
      details: `${actorName || explorerId} finished the ${artName(traditionKey)} quiz: ${score} of ${record.total}, attempt ${record.attempts ?? 1}.`,
    });

    return true;
  } catch (error) {
    console.warn('[Telemetry] Error logging quiz attempt:', error);
    reportProblem('quiz', error);
    return false;
  }
}

/**
 * Logs Lineage Seal unlocked event.
 */
export async function logSealUnlocked(
  explorerId: string,
  name: string,
  traditionKey: string
): Promise<void> {
  await logTelemetryEvent('seal_unlocked', {
    actorId: explorerId,
    actorName: name,
    traditionKey,
    details: `${name} earned the ${artName(traditionKey)} seal.`,
  });
}

/**
 * Logs Certificate generation / download event.
 */
export async function logCertificateGenerated(
  explorerId: string,
  name: string,
  traditionKey: string,
  score: number,
  tier: string
): Promise<void> {
  await logTelemetryEvent('certificate_generated', {
    actorId: explorerId,
    actorName: name,
    traditionKey,
    score,
    tier,
    details: `${name} made the ${artName(traditionKey)} certificate (${score} of 5, ${tier}).`,
  });
}

/**
 * Logs Rasayana Studio experiment milestone.
 */
export async function logRasayanaMilestone(
  explorerId: string,
  name: string,
  traditionKey: string,
  experimentKey: string
): Promise<void> {
  await logTelemetryEvent('rasayana_experiment', {
    actorId: explorerId,
    actorName: name,
    traditionKey,
    experimentKey,
    details: `${name} mixed paint in Rasāyana Studio: ${mixInWords(experimentKey)}.`,
  });
}

/**
 * Logs Parallel Canvases thematic comparison.
 */
export async function logParallelComparison(
  explorerId: string,
  name: string,
  schoolA: string,
  schoolB: string,
  lensKey: string
): Promise<void> {
  await logTelemetryEvent('parallel_comparison', {
    actorId: explorerId,
    actorName: name,
    schoolA,
    schoolB,
    lensKey,
    details: `${name} compared two arts in Parallel Canvases: ${comparisonInWords(schoolA, schoolB, lensKey)}.`,
  });
}

/**
 * Logs public tribute deletion by an admin moderator.
 */
export async function logTributeModeratorDeleted(
  tributeId: string,
  title: string,
  moderatorId: string,
  moderatorName: string
): Promise<void> {
  await logTelemetryEvent('tribute_deleted_by_moderator', {
    tributeId,
    title,
    actorId: moderatorId,
    actorName: moderatorName,
    details: `Artwork "${title}" was permanently removed by moderator ${moderatorName}.`,
  });
}

/**
 * Submits feedback entry to the 'feedback' collection and updates user record.
 * Resolves to true only once the server has confirmed the save.
 */
export async function submitFeedbackEntry(
  feedbackData: FeedbackSubmissionData,
  currentUser?: UserProfile | null
): Promise<boolean> {
  const isGuest = isGuestUser() || Boolean(currentUser?.isGuest);
  const name = isGuest
    ? feedbackData.guestName?.trim() || 'Anonymous'
    : currentUser?.name || auth.currentUser?.displayName || 'Explorer';
  const grade = isGuest ? 'Guest' : currentUser?.grade || 'Independent Explorer';

  const aesthetic = feedbackData.culturalAestheticRating ?? 5;
  const navigation = feedbackData.navigationUsabilityRating ?? 5;
  const learning = feedbackData.interactiveLearningRating ?? 5;
  const avg5 = (aesthetic + navigation + learning) / 3;
  const rating10 = feedbackData.rating ?? Math.min(10, Math.max(1, Math.round(avg5 * 2)));

  const primaryCategory = feedbackData.observations?.[0]?.category || feedbackData.category || 'General Impression';
  const traditionFocus = feedbackData.tradition || feedbackData.traditionFocus || 'All 5 Traditions';

  const formattedObservations = feedbackData.observations && feedbackData.observations.length > 0
    ? feedbackData.observations.map((o) => `[${o.category}] ${o.text}`).join('\n\n')
    : (feedbackData.primaryObservations || '');

  const additionalNotes = feedbackData.additionalFeedback !== undefined
    ? feedbackData.additionalFeedback
    : (feedbackData.additionalNotes || '');

  try {
    const author = isGuest ? await ensureGuestSession() : { uid: auth.currentUser!.uid, db };
    const explorerId = author.uid;
    const entry = {
      explorerId,
      name,
      grade,
      category: primaryCategory,
      categoryOther: feedbackData.categoryOther || null,
      rating: rating10,
      culturalAestheticRating: aesthetic,
      navigationUsabilityRating: navigation,
      interactiveLearningRating: learning,
      traditionFocus,
      primaryObservations: formattedObservations.slice(0, 20000),
      additionalNotes,
      submittedAt: serverTimestamp(),
    };
    await confirmWrite(() => addDoc(collection(author.db, 'feedback'), entry));

    // Guests have no user record or telemetry to update
    if (isGuest) return true;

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

    await logTelemetryEvent('feedback_submitted', {
      actorId: explorerId,
      actorName: name,
      rating: rating10,
      culturalAestheticRating: feedbackData.culturalAestheticRating,
      navigationUsabilityRating: feedbackData.navigationUsabilityRating,
      interactiveLearningRating: feedbackData.interactiveLearningRating,
      category: primaryCategory,
      traditionKey: traditionFocus,
      details: `${name} sent feedback (looks ${aesthetic} of 5, easy to use ${navigation} of 5, learning ${learning} of 5).`,
    });

    return true;
  } catch (error) {
    console.warn('[Telemetry] Error submitting feedback entry:', error);
    reportProblem('feedback', error);
    return false;
  }
}

/**
 * Logs a new user account registration event.
 */
export async function logUserRegistered(
  explorerId: string,
  name: string,
  grade: string
): Promise<void> {
  await logTelemetryEvent('user_registered', {
    actorId: explorerId,
    actorName: name,
    details: `${name} made an account (${grade}).`,
  });
}

/**
 * Logs an explorer login session event.
 */
export async function logUserLogin(
  explorerId: string,
  name: string,
  grade: string
): Promise<void> {
  await logTelemetryEvent('user_login', {
    actorId: explorerId,
    actorName: name,
    details: `${name} logged in.`,
  });
}


/**
 * Logs public perspective deletion by an admin moderator.
 */
export async function logPerspectiveModeratorDeleted(
  perspectiveId: string,
  contributorName: string,
  category: string,
  moderatorId: string,
  moderatorName: string
): Promise<void> {
  await logTelemetryEvent('perspective_deleted_by_moderator', {
    actorId: moderatorId,
    actorName: moderatorName,
    category,
    details: `Perspective by ${contributorName} (${category}) [${perspectiveId}] was permanently removed by moderator ${moderatorName}.`,
  });
}
