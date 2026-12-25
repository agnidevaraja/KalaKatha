import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import {
  doc,
  onSnapshot,
  updateDoc,
  setDoc,
  getDoc,
  arrayUnion,
  serverTimestamp,
} from 'firebase/firestore';
import {
  getRedirectResult,
  onAuthStateChanged,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  auth,
  clearPendingOAuthRedirect,
  clearStaleFirebaseRedirectState,
  consumePendingOAuthRedirect,
  db,
  ensureAuthPersistence,
  peekPendingOAuthRedirect,
  type PendingOAuthRedirectSource,
} from '../lib/firebase';
import {
  clearAndroidOAuthState,
  consumePendingAndroidOAuthCallbackOnBoot,
} from '../lib/androidBridge';
import {
  AuthProviderType,
  CertificateRecord,
  QuizProgress,
  UserProfile,
  UserRole,
} from '../types';
import { TRADITIONS } from '../data/traditionsData';
import { TRADITION_SEALS, getScoreTier } from '../data/certificateData';
import { countQuiz, countUsage, reportProblem } from '../lib/insights';
import { deleteMyAccount, type AccountDeletion } from '../services/accountService';
import {
  logMotifExplored,
  logQuizAttempt,
  logSealUnlocked,
  logCertificateGenerated,
  logRasayanaMilestone,
  logParallelComparison,
  logUserLogin,
} from '../lib/telemetry';

/** The one permanent admin. firestore.rules has the same address and is what really decides. */
export const MAIN_ADMIN_EMAIL = 'agnidevaraja7@gmail.com';

export const isMainAdminEmail = (email: string | null | undefined): boolean =>
  (email || '').trim().toLowerCase() === MAIN_ADMIN_EMAIL;

/** Admins need a confirmed email address, so that nobody can sign up with someone else's. */
function resolveEffectiveUserRole(fbUser: FirebaseUser | null, dataRole: unknown): UserRole {
  const isAdmin =
    fbUser?.emailVerified === true && (dataRole === 'admin' || isMainAdminEmail(fbUser.email));
  return isAdmin ? 'admin' : 'explorer';
}

// The most that firestore.rules lets one profile keep
const MAX_MOTIFS = 200;
const MAX_MIXES = 500;
const MAX_COMPARISONS = 200;

const joinLists = (saved: unknown, added: string[], max: number): string[] =>
  Array.from(new Set([...(Array.isArray(saved) ? (saved as string[]) : []), ...added])).slice(0, max);

/** Keeps the better result of each quiz and adds up the attempts. */
function joinQuizzes(
  saved: Record<string, QuizProgress>,
  added: Record<string, QuizProgress>
): Record<string, QuizProgress> {
  const joined = { ...saved };
  Object.entries(added).forEach(([art, quiz]) => {
    const earlier = joined[art];
    if (!earlier) {
      joined[art] = quiz;
      return;
    }
    const best = quiz.score > earlier.score ? quiz : earlier;
    joined[art] = {
      ...earlier,
      score: best.score,
      ...(best.tier ? { tier: best.tier } : {}),
      attempts: (earlier.attempts ?? 1) + (quiz.attempts ?? 1),
      lastScore: quiz.lastScore ?? quiz.score,
    };
  });
  return joined;
}

export interface CompleteRegistrationInput {
  firebaseUser: FirebaseUser;
  firstName: string;
  lastName?: string;
  grade: string;
  authProvider: 'google' | 'email';
}

interface UserContextValue {
  user: UserProfile | null;
  currentUser: UserProfile | null;
  firebaseUser: FirebaseUser | null;
  needsProfileCompletion: boolean;
  setCurrentUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  isLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  resolvedRedirectSource: PendingOAuthRedirectSource | null;
  consumeResolvedRedirectSource: () => PendingOAuthRedirectSource | null;
  toastMessage: string | null;
  setToastMessage: (msg: string | null) => void;
  exploreMotif: (motifId: string) => Promise<void>;
  completeQuiz: (
    traditionKey: string,
    score: number,
    total: number,
    missed: number[]
  ) => Promise<void>;
  recordCertificate: (
    traditionKey: string,
    score: number,
    tier: string
  ) => Promise<void>;
  recordRasayanaExperiment: (
    experimentKey: string,
    traditionSlug?: string
  ) => Promise<void>;
  recordParallelComparison: (
    schoolA: string,
    schoolB: string,
    lensKey: string
  ) => Promise<void>;
  loginUser: (profile: UserProfile) => Promise<void>;
  completeUserRegistration: (input: CompleteRegistrationInput) => Promise<UserProfile>;
  enterGuestMode: () => UserProfile;
  logoutUser: (reason?: string) => Promise<void>;
  removeAccount: (kind: AccountDeletion) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const UserContext = createContext<UserContextValue | undefined>(undefined);

const LOCAL_STORAGE_USER_KEY = 'kalakatha_explorer_id';
const LOCAL_STORAGE_IS_GUEST_KEY = 'kalakatha_is_guest';
const LOCAL_STORAGE_MOTIFS_KEY = 'kalakatha_discovered_motifs';
const LOCAL_STORAGE_RASAYANA_KEY = 'kalakatha_rasayana_experiments';
const LOCAL_STORAGE_PARALLEL_KEY = 'kalakatha_parallel_comparisons';

// Dedicated local-only keys for Guest progress so guests can later merge progress on sign-up
const GUEST_MOTIFS_KEY = 'kalakatha_guest_motifs';
const GUEST_QUIZZES_KEY = 'kalakatha_guest_quizzes';
const GUEST_SEALS_KEY = 'kalakatha_guest_seals';
const GUEST_CERTS_KEY = 'kalakatha_guest_certs';
const GUEST_RASAYANA_KEY = 'kalakatha_guest_rasayana';
const GUEST_PARALLEL_KEY = 'kalakatha_guest_parallel';

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

// Posts and drafts cached in this browser. A guest's entries have no other copy, so signing out keeps them.
const GUEST_CONTENT_KEYS = [
  'kalakatha_feedback_drafts',
  'kalakatha_lineage_drafts',
  'kalakatha_perspective_drafts',
  'kalakatha_guest_tributes',
  'kalakatha_guest_perspectives',
];

function keepOnlyGuestEntries(key: string): void {
  const entries = safeReadJson<Array<{ userId?: string; authorId?: string }>>(key, []);
  const guestEntries = Array.isArray(entries)
    ? entries.filter((e) => e?.userId === 'guest_explorer' || e?.authorId === 'guest_explorer')
    : [];
  if (guestEntries.length > 0) {
    safeWriteJson(key, guestEntries);
  } else {
    localStorage.removeItem(key);
  }
}

function clearLegacyAndSessionStorage(preserveGuest: boolean = false): void {
  try {
    localStorage.removeItem('kalakatha_active_admin_id');
    localStorage.removeItem(LOCAL_STORAGE_MOTIFS_KEY);
    localStorage.removeItem(LOCAL_STORAGE_RASAYANA_KEY);
    localStorage.removeItem(LOCAL_STORAGE_PARALLEL_KEY);
    if (!preserveGuest) {
      localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
      localStorage.removeItem(LOCAL_STORAGE_IS_GUEST_KEY);
      localStorage.removeItem(GUEST_MOTIFS_KEY);
      localStorage.removeItem(GUEST_QUIZZES_KEY);
      localStorage.removeItem(GUEST_SEALS_KEY);
      localStorage.removeItem(GUEST_CERTS_KEY);
      localStorage.removeItem(GUEST_RASAYANA_KEY);
      localStorage.removeItem(GUEST_PARALLEL_KEY);
      GUEST_CONTENT_KEYS.forEach(keepOnlyGuestEntries);
    }
  } catch {
    // ignore
  }
}

function readLocalGuestSnapshot(): {
  hasData: boolean;
  motifsExplored: string[];
  quizzes: Record<string, QuizProgress>;
  sealsEarned: string[];
  certificatesGenerated: Record<string, CertificateRecord>;
  rasayanaExperiments: string[];
  parallelComparisons: string[];
} {
  const motifsExplored = Array.from(new Set(safeReadJson<string[]>(GUEST_MOTIFS_KEY, [])));
  const quizzes = safeReadJson<Record<string, QuizProgress>>(GUEST_QUIZZES_KEY, {});
  const sealsEarned = Array.from(new Set(safeReadJson<string[]>(GUEST_SEALS_KEY, [])));
  const certificatesGenerated = safeReadJson<Record<string, CertificateRecord>>(GUEST_CERTS_KEY, {});
  const rasayanaExperiments = Array.from(new Set(safeReadJson<string[]>(GUEST_RASAYANA_KEY, [])));
  const parallelComparisons = Array.from(new Set(safeReadJson<string[]>(GUEST_PARALLEL_KEY, [])));
  const hasData =
    motifsExplored.length > 0 ||
    Object.keys(quizzes).length > 0 ||
    sealsEarned.length > 0 ||
    Object.keys(certificatesGenerated).length > 0 ||
    rasayanaExperiments.length > 0 ||
    parallelComparisons.length > 0;

  return {
    hasData,
    motifsExplored,
    quizzes,
    sealsEarned,
    certificatesGenerated,
    rasayanaExperiments,
    parallelComparisons,
  };
}

function buildGuestProfileFromStorage(): UserProfile {
  const snap = readLocalGuestSnapshot();
  return {
    uid: 'guest_explorer',
    explorerId: 'guest_explorer',
    firstName: 'Guest',
    lastName: 'Explorer',
    name: 'Guest Explorer',
    email: '',
    photoURL: null,
    authProvider: 'guest',
    grade: 'Guest',
    role: 'explorer',
    isGuest: true,
    motifsExplored: snap.motifsExplored,
    quizzes: snap.quizzes,
    sealsEarned: snap.sealsEarned,
    certificatesGenerated: snap.certificatesGenerated,
    rasayanaExperiments: snap.rasayanaExperiments,
    parallelComparisons: snap.parallelComparisons,
    feedbackSubmitted: false,
  };
}

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [needsProfileCompletion, setNeedsProfileCompletion] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [resolvedRedirectSource, setResolvedRedirectSource] =
    useState<PendingOAuthRedirectSource | null>(() => peekPendingOAuthRedirect());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const userRef = useRef<UserProfile | null>(null);
  userRef.current = user;
  const hasLoadedDocForUidRef = useRef<string | null>(null);
  const exploredMotifIdsRef = useRef<Set<string>>(new Set());
  const isRemovingAccountRef = useRef(false);
  // The account that a guest's progress is being moved into. Every save sends the profile back
  // here, so without this the same progress would be added again and again until it is confirmed.
  const movingProgressToRef = useRef<string | null>(null);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const consumeResolvedRedirectSource = useCallback((): PendingOAuthRedirectSource | null => {
    const current = resolvedRedirectSource;
    setResolvedRedirectSource(null);
    clearPendingOAuthRedirect();
    return current;
  }, [resolvedRedirectSource]);

  useEffect(() => {
    exploredMotifIdsRef.current = new Set(user?.motifsExplored ?? []);
  }, [user?.uid, user?.motifsExplored]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4500);
  }, []);

  const logoutUser = useCallback(
    async (reason?: string) => {
      hasLoadedDocForUidRef.current = null;
      clearLegacyAndSessionStorage(false);
      clearPendingOAuthRedirect();
      clearStaleFirebaseRedirectState();
      clearAndroidOAuthState();
      setAuthError(null);
      setResolvedRedirectSource(null);
      setUser(null);
      setNeedsProfileCompletion(false);
      try {
        if (auth.currentUser) {
          await signOut(auth);
        }
      } catch (err) {
        console.warn('[UserContext] signOut warning:', err);
      }
      if (reason) {
        showToast(reason);
      }
    },
    [showToast]
  );

  // The person deletes their own account. They have just confirmed who they are.
  const removeAccount = useCallback(
    async (kind: AccountDeletion) => {
      const current = auth.currentUser;
      if (!current) throw new Error('Please log in again.');
      isRemovingAccountRef.current = true;
      try {
        await deleteMyAccount(current, kind);
        await logoutUser('Your account is deleted.');
      } catch (err) {
        reportProblem('account', err);
        throw err;
      } finally {
        isRemovingAccountRef.current = false;
      }
    },
    [logoutUser]
  );

  // Auto-check and unlock seals for a given profile
  const checkAndUnlockSealsForProfile = useCallback(
    async (profile: UserProfile): Promise<string[]> => {
      const targetUid = profile.uid || profile.explorerId;
      if (!profile || !targetUid) return profile.sealsEarned || [];
      const currentSeals = new Set(profile.sealsEarned || []);
      const newSeals: string[] = [];

      TRADITION_SEALS.forEach((seal) => {
        if (currentSeals.has(seal.key)) return;
        const tradition = TRADITIONS[seal.key];
        if (!tradition) return;

        const explored = new Set(profile.motifsExplored || []);
        const allMotifs = tradition.hotspots.every((h) => explored.has(h.id));
        const quizDone = !!(profile.quizzes && profile.quizzes[seal.key]);

        if (allMotifs && quizDone) {
          newSeals.push(seal.key);
        }
      });

      const mergedSeals = Array.from(new Set([...currentSeals, ...newSeals]));
      if (newSeals.length > 0) {
        if (profile.isGuest) {
          safeWriteJson(GUEST_SEALS_KEY, mergedSeals);
          countUsage('guest_seals', newSeals.length);
          showToast(`Sacred Lineage Seal Unlocked: ${newSeals.join(', ').toUpperCase()}!`);
          return mergedSeals;
        }
        try {
          const docRef = doc(db, 'users', targetUid);
          await updateDoc(docRef, {
            sealsEarned: arrayUnion(...newSeals),
            lastActive: serverTimestamp(),
          });
          for (const sKey of newSeals) {
            await logSealUnlocked(targetUid, profile.name, sKey);
          }
          showToast(`Sacred Lineage Seal Unlocked: ${newSeals.join(', ').toUpperCase()}!`);
        } catch (err) {
          console.warn('[UserContext] Could not sync unlocked seals to Firestore:', err);
          reportProblem('seal', err);
        }
      }

      return mergedSeals;
    },
    [showToast]
  );

  // Merge any local guest progress into users/{uid} when signing in / registering
  const mergeGuestProgressIfPresent = useCallback(
    async (
      uid: string,
      existingCloudData: (Partial<UserProfile> & Record<string, unknown>) | null
    ) => {
      const wasGuest =
        localStorage.getItem(LOCAL_STORAGE_IS_GUEST_KEY) === 'true' ||
        localStorage.getItem(LOCAL_STORAGE_USER_KEY) === 'guest_explorer';
      const guestSnap = readLocalGuestSnapshot();

      if (!wasGuest && !guestSnap.hasData) {
        return existingCloudData;
      }

      if (!guestSnap.hasData) {
        clearLegacyAndSessionStorage(false);
        return existingCloudData;
      }

      if (movingProgressToRef.current === uid) {
        return existingCloudData;
      }
      movingProgressToRef.current = uid;

      const base = existingCloudData || {};
      const mergedMotifs = joinLists(base.motifsExplored, guestSnap.motifsExplored, MAX_MOTIFS);
      const mergedRasayana = joinLists(base.rasayanaExperiments, guestSnap.rasayanaExperiments, MAX_MIXES);
      const mergedParallel = joinLists(base.parallelComparisons, guestSnap.parallelComparisons, MAX_COMPARISONS);
      const mergedSeals = joinLists(base.sealsEarned, guestSnap.sealsEarned, TRADITION_SEALS.length);
      const mergedQuizzes = joinQuizzes(
        base.quizzes && typeof base.quizzes === 'object' ? base.quizzes : {},
        guestSnap.quizzes
      );
      const mergedCerts = {
        ...guestSnap.certificatesGenerated,
        ...(base.certificatesGenerated && typeof base.certificatesGenerated === 'object'
          ? base.certificatesGenerated
          : {}),
      };

      try {
        await updateDoc(doc(db, 'users', uid), {
          motifsExplored: mergedMotifs,
          rasayanaExperiments: mergedRasayana,
          parallelComparisons: mergedParallel,
          sealsEarned: mergedSeals,
          quizzes: mergedQuizzes,
          certificatesGenerated: mergedCerts,
          lastActive: serverTimestamp(),
        });
        clearLegacyAndSessionStorage(false);
        movingProgressToRef.current = null;
      } catch (err) {
        // The mark stays, because what was refused once would be refused again on every update
        console.warn('[UserContext] Could not merge guest progress:', err);
        reportProblem('profile', err);
        return existingCloudData;
      }

      return {
        ...base,
        motifsExplored: mergedMotifs,
        rasayanaExperiments: mergedRasayana,
        parallelComparisons: mergedParallel,
        sealsEarned: mergedSeals,
        quizzes: mergedQuizzes,
        certificatesGenerated: mergedCerts,
      };
    },
    []
  );

  // Bind directly to Firebase onAuthStateChanged + getRedirectResult + real-time Firestore users/{uid}
  useEffect(() => {
    let unsubDoc: (() => void) | null = null;
    let isMounted = true;
    const initialPendingRedirect = peekPendingOAuthRedirect();
    let isAwaitingRedirectResult = Boolean(initialPendingRedirect);
    let loggedRedirectLoginUid: string | null = null;

    // Safety timeout so loading never stays stuck if an embedded WebView stalls getRedirectResult
    const redirectSafetyTimer = window.setTimeout(() => {
      if (!isMounted) return;
      if (isAwaitingRedirectResult) {
        isAwaitingRedirectResult = false;
        clearPendingOAuthRedirect();
        clearStaleFirebaseRedirectState();
        if (!auth.currentUser) {
          setIsLoading(false);
        }
      }
    }, 6000);

    // Ensure localStorage persistence and resolve any native Android or Web OAuth redirect on boot
    void ensureAuthPersistence()
      .then(async () => {
        const nativeResult = await consumePendingAndroidOAuthCallbackOnBoot();
        if (nativeResult) {
          return nativeResult;
        }
        const redirectResult = await getRedirectResult(auth);
        return redirectResult ? { userCredential: redirectResult, source: null } : null;
      })
      .then((resolved) => {
        if (!isMounted) return;
        isAwaitingRedirectResult = false;
        const pendingSource = resolved?.source || consumePendingOAuthRedirect();
        if (resolved?.userCredential?.user) {
          setAuthError(null);
          if (pendingSource) {
            setResolvedRedirectSource(pendingSource);
          } else {
            setResolvedRedirectSource('login');
          }
        } else if (pendingSource && !auth.currentUser) {
          clearStaleFirebaseRedirectState();
          setResolvedRedirectSource(pendingSource);
          setIsLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!isMounted) return;
        isAwaitingRedirectResult = false;
        const pendingSource = consumePendingOAuthRedirect();
        clearStaleFirebaseRedirectState();
        const errObj =
          typeof err === 'object' && err !== null
            ? (err as { code?: unknown; message?: unknown })
            : {};
        const code = typeof errObj.code === 'string' ? errObj.code : '';
        console.warn('[UserContext] getRedirectResult recovery:', code || err);

        if (
          code === 'auth/missing-initial-state' ||
          code === 'auth/internal-error' ||
          code === 'auth/operation-not-supported-in-this-environment' ||
          pendingSource
        ) {
          setResolvedRedirectSource(pendingSource || 'login');
          setAuthError(
            'Google Sign-In inside the Android WebView could not restore its browser session state. We have cleared the temporary redirect cache. Please tap "Log in with Google" to try again, sign in with Email and Password, or tap "Log in as Guest" below to enter immediately.'
          );
        }
        if (!auth.currentUser) {
          setIsLoading(false);
        }
      });

    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      if (unsubDoc) {
        unsubDoc();
        unsubDoc = null;
      }

      setFirebaseUser(fbUser);

      if (!fbUser) {
        hasLoadedDocForUidRef.current = null;
        setNeedsProfileCompletion(false);

        const isValidGuest =
          (() => {
            try {
              return (
                localStorage.getItem(LOCAL_STORAGE_IS_GUEST_KEY) === 'true' &&
                localStorage.getItem(LOCAL_STORAGE_USER_KEY) === 'guest_explorer'
              );
            } catch {
              return false;
            }
          })();

        if (isValidGuest) {
          setUser(buildGuestProfileFromStorage());
        } else {
          // Clear any stale legacy non-UID name-based localStorage entries on startup
          clearLegacyAndSessionStorage(false);
          setUser(null);
        }
        if (!isAwaitingRedirectResult) {
          setIsLoading(false);
        }
        return;
      }

      isAwaitingRedirectResult = false;
      const pendingSource = consumePendingOAuthRedirect();
      if (pendingSource) {
        setResolvedRedirectSource(pendingSource);
      }

      const uid = fbUser.uid;
      const docRef = doc(db, 'users', uid);

      unsubDoc = onSnapshot(
        docRef,
        async (snapshot) => {
          if (isRemovingAccountRef.current) return;
          if (!snapshot.exists()) {
            // If doc previously existed for this uid in this session, an Admin deleted it
            if (hasLoadedDocForUidRef.current === uid) {
              console.warn('[UserContext] User document was removed from Firestore.');
              await logoutUser('Your explorer account was removed by a curator.');
              return;
            }
            // Brand-new Firebase Auth user (e.g., Google sign-in needing 1-step Grade selection)
            setNeedsProfileCompletion(true);
            setUser(null);
            setIsLoading(false);
            return;
          }

          hasLoadedDocForUidRef.current = uid;
          setNeedsProfileCompletion(false);

          let data = snapshot.data();

          // Merge any local guest session progress if the user explored as Guest beforehand
          const guestSnap = readLocalGuestSnapshot();
          const wasGuest =
            typeof localStorage !== 'undefined' &&
            localStorage.getItem(LOCAL_STORAGE_IS_GUEST_KEY) === 'true';
          if (wasGuest || guestSnap.hasData) {
            data = (await mergeGuestProgressIfPresent(uid, data)) || data;
          }

          const providerId = fbUser.providerData[0]?.providerId;
          const inferredProvider: AuthProviderType =
            (data.authProvider as AuthProviderType) ||
            (providerId === 'google.com' ? 'google' : 'email');

          const resolvedRole = resolveEffectiveUserRole(fbUser, data.role);

          if (resolvedRole === 'admin' && data.role !== 'admin') {
            updateDoc(docRef, {
              role: 'admin',
              updatedBy: uid,
              lastActive: serverTimestamp(),
            }).catch((err) => {
              console.warn('[UserContext] Could not sync bootstrap admin role to Firestore:', err);
            });
          }

          const updatedProfile: UserProfile = {
            uid,
            explorerId: uid,
            firstName: data.firstName || (data.name ? String(data.name).split(' ')[0] : 'Explorer'),
            lastName: data.lastName || '',
            name: data.name || fbUser.displayName || fbUser.email || 'Explorer',
            email: data.email || fbUser.email || '',
            photoURL: data.photoURL || fbUser.photoURL || null,
            authProvider: inferredProvider,
            grade: data.grade || 'Independent Explorer',
            role: resolvedRole,
            motifsExplored: Array.isArray(data.motifsExplored)
              ? Array.from(new Set(data.motifsExplored))
              : [],
            quizzes:
              data.quizzes && typeof data.quizzes === 'object' && !Array.isArray(data.quizzes)
                ? data.quizzes
                : {},
            sealsEarned: Array.isArray(data.sealsEarned) ? Array.from(new Set(data.sealsEarned)) : [],
            certificatesGenerated:
              data.certificatesGenerated &&
              typeof data.certificatesGenerated === 'object' &&
              !Array.isArray(data.certificatesGenerated)
                ? data.certificatesGenerated
                : {},
            rasayanaExperiments: Array.isArray(data.rasayanaExperiments)
              ? Array.from(new Set(data.rasayanaExperiments))
              : [],
            parallelComparisons: Array.isArray(data.parallelComparisons)
              ? Array.from(new Set(data.parallelComparisons))
              : [],
            feedbackSubmitted: !!data.feedbackSubmitted,
            createdAt: data.createdAt,
            lastActive: data.lastActive,
          };

          try {
            localStorage.setItem(LOCAL_STORAGE_USER_KEY, uid);
            localStorage.removeItem(LOCAL_STORAGE_IS_GUEST_KEY);
          } catch {
            // ignore
          }

          if (pendingSource && loggedRedirectLoginUid !== uid) {
            loggedRedirectLoginUid = uid;
            updateDoc(docRef, { lastActive: serverTimestamp() }).catch(() => {});
            logUserLogin(uid, updatedProfile.name, updatedProfile.grade).catch(() => {});
          }

          if (
            userRef.current &&
            userRef.current.role !== 'admin' &&
            updatedProfile.role === 'admin'
          ) {
            showToast('Curator Privileges Active: You can now curate community lineage tributes.');
          }

          setUser(updatedProfile);
          setIsLoading(false);
        },
        (error) => {
          console.error('[UserContext] onSnapshot error:', error);
          setIsLoading(false);
        }
      );
    });

    return () => {
      isMounted = false;
      window.clearTimeout(redirectSafetyTimer);
      unsubAuth();
      if (unsubDoc) unsubDoc();
    };
  }, [logoutUser, mergeGuestProgressIfPresent, showToast]);

  // Create users/{uid} document after Email or Google + Grade registration
  const completeUserRegistration = useCallback(
    async ({
      firebaseUser: fbUser,
      firstName,
      lastName = '',
      grade,
      authProvider,
    }: CompleteRegistrationInput): Promise<UserProfile> => {
      const uid = fbUser.uid;
      const cleanFirst = firstName.trim();
      const cleanLast = lastName.trim();
      const fullName = `${cleanFirst} ${cleanLast}`.trim();
      const email = (fbUser.email || '').trim().toLowerCase();
      const role = resolveEffectiveUserRole(fbUser, 'explorer');

      const guestSnap = readLocalGuestSnapshot();

      const docPayload = {
        uid,
        explorerId: uid,
        firstName: cleanFirst,
        lastName: cleanLast,
        name: fullName,
        email: fbUser.email || email,
        photoURL: fbUser.photoURL || null,
        authProvider,
        grade,
        role,
        motifsExplored: joinLists([], guestSnap.motifsExplored, MAX_MOTIFS),
        quizzes: guestSnap.quizzes,
        sealsEarned: guestSnap.sealsEarned,
        certificatesGenerated: guestSnap.certificatesGenerated,
        rasayanaExperiments: joinLists([], guestSnap.rasayanaExperiments, MAX_MIXES),
        parallelComparisons: joinLists([], guestSnap.parallelComparisons, MAX_COMPARISONS),
        feedbackSubmitted: false,
        createdAt: serverTimestamp(),
        lastActive: serverTimestamp(),
      };

      const docRef = doc(db, 'users', uid);
      movingProgressToRef.current = uid;
      try {
        await setDoc(docRef, docPayload);
        clearLegacyAndSessionStorage(false);
      } finally {
        movingProgressToRef.current = null;
      }
      try {
        localStorage.setItem(LOCAL_STORAGE_USER_KEY, uid);
      } catch {
        // ignore
      }

      hasLoadedDocForUidRef.current = uid;
      setNeedsProfileCompletion(false);

      const profile: UserProfile = {
        ...docPayload,
        isGuest: false,
      };
      setUser(profile);
      await checkAndUnlockSealsForProfile(profile);
      return profile;
    },
    [checkAndUnlockSealsForProfile]
  );

  // Enter Guest Mode locally (zero Firestore writes)
  const enterGuestMode = useCallback((): UserProfile => {
    clearLegacyAndSessionStorage(true);
    clearPendingOAuthRedirect();
    clearStaleFirebaseRedirectState();
    clearAndroidOAuthState();
    setAuthError(null);
    setResolvedRedirectSource(null);
    try {
      localStorage.setItem(LOCAL_STORAGE_USER_KEY, 'guest_explorer');
      localStorage.setItem(LOCAL_STORAGE_IS_GUEST_KEY, 'true');
    } catch {
      // ignore
    }
    const guestProfile = buildGuestProfileFromStorage();
    setNeedsProfileCompletion(false);
    setUser(guestProfile);
    setIsLoading(false);
    return guestProfile;
  }, []);

  // Session initialization helper (called on Auth Gate completion)
  const loginUser = useCallback(
    async (profile: UserProfile) => {
      if (profile.isGuest || profile.explorerId === 'guest_explorer') {
        enterGuestMode();
        return;
      }

      const uid = profile.uid || profile.explorerId;
      if (!uid) return;

      const resolvedRole = resolveEffectiveUserRole(auth.currentUser, profile.role);
      const effectiveProfile: UserProfile =
        resolvedRole !== profile.role ? { ...profile, role: resolvedRole } : profile;

      hasLoadedDocForUidRef.current = uid;
      setNeedsProfileCompletion(false);
      setUser(effectiveProfile);
      setIsLoading(false);

      try {
        localStorage.setItem(LOCAL_STORAGE_USER_KEY, uid);
        localStorage.removeItem(LOCAL_STORAGE_IS_GUEST_KEY);
      } catch {
        // ignore
      }

      // Skip redundant getDoc/updateDoc round-trip unless guest progress needs merging
      const guestSnap = readLocalGuestSnapshot();
      const wasGuest =
        typeof localStorage !== 'undefined' &&
        localStorage.getItem(LOCAL_STORAGE_IS_GUEST_KEY) === 'true';

      if (!wasGuest && !guestSnap.hasData) {
        if (resolvedRole === 'admin' && profile.role !== 'admin') {
          updateDoc(doc(db, 'users', uid), {
            role: 'admin',
            updatedBy: uid,
            lastActive: serverTimestamp(),
          }).catch(() => {});
        }
        const unlocked = await checkAndUnlockSealsForProfile(effectiveProfile);
        if (unlocked.length > (effectiveProfile.sealsEarned || []).length) {
          setUser((prev) => (prev && prev.uid === uid ? { ...prev, sealsEarned: unlocked } : prev));
        }
        return;
      }

      try {
        const docRef = doc(db, 'users', uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          let cloudData = docSnap.data();
          cloudData = (await mergeGuestProgressIfPresent(uid, cloudData)) || cloudData;
          const syncedRole = resolveEffectiveUserRole(
            auth.currentUser,
            cloudData.role ?? effectiveProfile.role
          );

          const activeProfile: UserProfile = {
            ...effectiveProfile,
            uid,
            explorerId: uid,
            firstName: cloudData.firstName || effectiveProfile.firstName,
            lastName: cloudData.lastName ?? effectiveProfile.lastName ?? '',
            name: cloudData.name || effectiveProfile.name,
            email: cloudData.email || effectiveProfile.email,
            photoURL: cloudData.photoURL || effectiveProfile.photoURL || null,
            authProvider: (cloudData.authProvider as AuthProviderType) || effectiveProfile.authProvider,
            grade: cloudData.grade || effectiveProfile.grade,
            role: syncedRole,
            motifsExplored: Array.isArray(cloudData.motifsExplored)
              ? Array.from(new Set(cloudData.motifsExplored))
              : [],
            quizzes:
              cloudData.quizzes && typeof cloudData.quizzes === 'object' && !Array.isArray(cloudData.quizzes)
                ? cloudData.quizzes
                : {},
            sealsEarned: Array.isArray(cloudData.sealsEarned) ? Array.from(new Set(cloudData.sealsEarned)) : [],
            certificatesGenerated:
              cloudData.certificatesGenerated &&
              typeof cloudData.certificatesGenerated === 'object' &&
              !Array.isArray(cloudData.certificatesGenerated)
                ? cloudData.certificatesGenerated
                : {},
            rasayanaExperiments: Array.isArray(cloudData.rasayanaExperiments)
              ? Array.from(new Set(cloudData.rasayanaExperiments))
              : [],
            parallelComparisons: Array.isArray(cloudData.parallelComparisons)
              ? Array.from(new Set(cloudData.parallelComparisons))
              : [],
            feedbackSubmitted: !!cloudData.feedbackSubmitted,
            createdAt: cloudData.createdAt,
            lastActive: serverTimestamp(),
          };

          const mergedSeals = await checkAndUnlockSealsForProfile(activeProfile);
          setUser({ ...activeProfile, sealsEarned: mergedSeals });
        }
      } catch (err) {
        console.error('[UserContext] Error during loginUser Firestore sync:', err);
      }
    },
    [checkAndUnlockSealsForProfile, enterGuestMode, mergeGuestProgressIfPresent]
  );

  const refreshUser = useCallback(async () => {
    const activeUser = userRef.current;
    const uid = activeUser?.uid || activeUser?.explorerId;
    if (!uid || activeUser?.isGuest) return;
    try {
      const docRef = doc(db, 'users', uid);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const d = snap.data();
        setUser((prev) =>
          prev
            ? {
                ...prev,
                ...d,
                uid,
                explorerId: uid,
                role: resolveEffectiveUserRole(auth.currentUser, d.role),
              }
            : null
        );
      }
    } catch (err) {
      console.warn('[UserContext] refreshUser error:', err);
    }
  }, []);

  // Explore motif
  const exploreMotif = useCallback(
    async (motifId: string) => {
      const activeUser = userRef.current;
      const uid = activeUser?.uid || activeUser?.explorerId;
      if (!motifId || !uid || !activeUser) return;

      if (exploredMotifIdsRef.current.has(motifId)) return;
      exploredMotifIdsRef.current.add(motifId);

      const currentExplored = activeUser.motifsExplored || [];
      const nextExplored = Array.from(new Set([...currentExplored, motifId]));
      const updated = { ...activeUser, motifsExplored: nextExplored };
      // Two motifs opened right after each other must not overwrite each other
      userRef.current = updated;
      setUser(updated);

      if (activeUser.isGuest) {
        safeWriteJson(GUEST_MOTIFS_KEY, nextExplored);
        countUsage('guest_motifs');
        const mergedSeals = await checkAndUnlockSealsForProfile(updated);
        if (mergedSeals.length > (updated.sealsEarned || []).length) {
          setUser((prev) => (prev ? { ...prev, sealsEarned: mergedSeals } : prev));
        }
        return;
      }

      try {
        await logMotifExplored(motifId, activeUser.name);
        const mergedSeals = await checkAndUnlockSealsForProfile(updated);
        if (mergedSeals.length > (updated.sealsEarned || []).length) {
          setUser((prev) => (prev ? { ...prev, sealsEarned: mergedSeals } : prev));
        }
      } catch (err) {
        console.warn('[UserContext] exploreMotif error:', err);
      }
    },
    [checkAndUnlockSealsForProfile]
  );

  // Complete quiz
  const completeQuiz = useCallback(
    async (
      traditionKey: string,
      score: number,
      total: number,
      missed: number[]
    ) => {
      const activeUser = userRef.current;
      const uid = activeUser?.uid || activeUser?.explorerId;
      if (!traditionKey || !uid || !activeUser) return;

      // The best result counts. Every single attempt is in the activity log.
      const earlier = activeUser.quizzes?.[traditionKey];
      const bestScore = Math.max(score, earlier?.score ?? 0);
      const tier = getScoreTier(bestScore, total);
      const record: QuizProgress = {
        score: bestScore,
        total,
        tier: tier ? `${tier.sanskrit} (${tier.english})` : 'Explorer',
        completedAt: new Date().toISOString(),
        attempts: earlier ? (earlier.attempts ?? 1) + 1 : 1,
        firstScore: earlier?.firstScore ?? earlier?.score ?? score,
        lastScore: score,
      };
      const nextQuizzes = { ...(activeUser.quizzes || {}), [traditionKey]: record };
      countQuiz(traditionKey, score, missed);

      const updated = { ...activeUser, quizzes: nextQuizzes };
      setUser(updated);

      if (activeUser.isGuest) {
        safeWriteJson(GUEST_QUIZZES_KEY, nextQuizzes);
        countUsage('guest_quizzes');
        const mergedSeals = await checkAndUnlockSealsForProfile(updated);
        if (mergedSeals.length > (updated.sealsEarned || []).length) {
          setUser((prev) => (prev ? { ...prev, sealsEarned: mergedSeals } : prev));
        }
        return;
      }

      try {
        await logQuizAttempt(traditionKey, record, score, missed, activeUser.name);
        const mergedSeals = await checkAndUnlockSealsForProfile(updated);
        if (mergedSeals.length > (updated.sealsEarned || []).length) {
          setUser((prev) => (prev ? { ...prev, sealsEarned: mergedSeals } : prev));
        }
      } catch (err) {
        console.warn('[UserContext] completeQuiz error:', err);
      }
    },
    [checkAndUnlockSealsForProfile]
  );

  // Record certificate
  const recordCertificate = useCallback(
    async (traditionKey: string, score: number, tier: string) => {
      const activeUser = userRef.current;
      const uid = activeUser?.uid || activeUser?.explorerId;
      if (!traditionKey || !uid || !activeUser) return;

      const nextCertificates = {
        ...(activeUser.certificatesGenerated || {}),
        [traditionKey]: {
          score,
          tier,
          downloadedAt: new Date().toISOString(),
        },
      };

      const updated = { ...activeUser, certificatesGenerated: nextCertificates };
      setUser(updated);

      if (activeUser.isGuest) {
        safeWriteJson(GUEST_CERTS_KEY, nextCertificates);
        countUsage('guest_certificates');
        return;
      }

      try {
        const docRef = doc(db, 'users', uid);
        await updateDoc(docRef, {
          [`certificatesGenerated.${traditionKey}`]: {
            score,
            tier,
            downloadedAt: serverTimestamp(),
          },
          lastActive: serverTimestamp(),
        });
        await logCertificateGenerated(uid, activeUser.name, traditionKey, score, tier);
      } catch (err) {
        console.warn('[UserContext] recordCertificate error:', err);
        reportProblem('certificate', err);
      }
    },
    []
  );

  // Record Rasayana experiment
  const recordRasayanaExperiment = useCallback(
    async (experimentKey: string, traditionSlug: string = 'general') => {
      const activeUser = userRef.current;
      const uid = activeUser?.uid || activeUser?.explorerId;
      if (!experimentKey || !uid || !activeUser) return;

      const currentList = activeUser.rasayanaExperiments || [];
      if (currentList.includes(experimentKey) || currentList.length >= MAX_MIXES) return;

      const nextList = Array.from(new Set([...currentList, experimentKey]));
      setUser({ ...activeUser, rasayanaExperiments: nextList });

      if (activeUser.isGuest) {
        safeWriteJson(GUEST_RASAYANA_KEY, nextList);
        countUsage('guest_mixes');
        return;
      }

      try {
        const docRef = doc(db, 'users', uid);
        await updateDoc(docRef, {
          rasayanaExperiments: arrayUnion(experimentKey),
          lastActive: serverTimestamp(),
        });
        await logRasayanaMilestone(uid, activeUser.name, traditionSlug, experimentKey);
      } catch (err) {
        console.warn('[UserContext] recordRasayanaExperiment error:', err);
        reportProblem('mix', err);
      }
    },
    []
  );

  // Record Parallel Canvases comparison
  const recordParallelComparison = useCallback(
    async (schoolA: string, schoolB: string, lensKey: string) => {
      const activeUser = userRef.current;
      const uid = activeUser?.uid || activeUser?.explorerId;
      if (!schoolA || !schoolB || !lensKey || !uid || !activeUser) return;
      const pairKey = `${schoolA}_vs_${schoolB}:${lensKey}`;

      const currentList = activeUser.parallelComparisons || [];
      if (currentList.includes(pairKey) || currentList.length >= MAX_COMPARISONS) return;

      const nextList = Array.from(new Set([...currentList, pairKey]));
      setUser({ ...activeUser, parallelComparisons: nextList });

      if (activeUser.isGuest) {
        safeWriteJson(GUEST_PARALLEL_KEY, nextList);
        countUsage('guest_comparisons');
        return;
      }

      try {
        const docRef = doc(db, 'users', uid);
        await updateDoc(docRef, {
          parallelComparisons: arrayUnion(pairKey),
          lastActive: serverTimestamp(),
        });
        await logParallelComparison(uid, activeUser.name, schoolA, schoolB, lensKey);
      } catch (err) {
        console.warn('[UserContext] recordParallelComparison error:', err);
        reportProblem('comparison', err);
      }
    },
    []
  );

  const contextValue = useMemo(
    () => ({
      user,
      currentUser: user,
      firebaseUser,
      needsProfileCompletion,
      setCurrentUser: setUser,
      isLoading,
      authError,
      clearAuthError,
      resolvedRedirectSource,
      consumeResolvedRedirectSource,
      toastMessage,
      setToastMessage,
      exploreMotif,
      completeQuiz,
      recordCertificate,
      recordRasayanaExperiment,
      recordParallelComparison,
      loginUser,
      completeUserRegistration,
      enterGuestMode,
      logoutUser,
      removeAccount,
      refreshUser,
    }),
    [
      user,
      firebaseUser,
      needsProfileCompletion,
      isLoading,
      authError,
      clearAuthError,
      resolvedRedirectSource,
      consumeResolvedRedirectSource,
      toastMessage,
      exploreMotif,
      completeQuiz,
      recordCertificate,
      recordRasayanaExperiment,
      recordParallelComparison,
      loginUser,
      completeUserRegistration,
      enterGuestMode,
      logoutUser,
      removeAccount,
      refreshUser,
    ]
  );

  return (
    <UserContext.Provider
      value={contextValue}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = (): UserContextValue => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
