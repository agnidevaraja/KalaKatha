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
import { TRADITION_SEALS } from '../data/certificateData';
import {
  logMotifExplored,
  logQuizAttempt,
  logSealUnlocked,
  logCertificateGenerated,
  logRasayanaMilestone,
  logParallelComparison,
  logUserLogin,
} from '../lib/telemetry';

export const ADMIN_BOOTSTRAP_EMAILS = new Set([
  'achaleshramana@gmail.com',
  'agnidevaraja7@gmail.com',
]);

function isVerifiedBootstrapOwner(fbUser: FirebaseUser | null, emailOverride?: string): boolean {
  if (!fbUser || fbUser.emailVerified !== true) return false;
  const normalized = (fbUser.email || emailOverride || '').trim().toLowerCase();
  return ADMIN_BOOTSTRAP_EMAILS.has(normalized);
}

function resolveEffectiveUserRole(
  fbUser: FirebaseUser | null,
  dataRole: unknown,
  emailOverride?: string
): UserRole {
  if (dataRole === 'admin' || isVerifiedBootstrapOwner(fbUser, emailOverride)) {
    return 'admin';
  }
  return 'explorer';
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
    total?: number,
    tier?: string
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

      const base = existingCloudData || {};
      const mergedMotifs = Array.from(
        new Set([...(Array.isArray(base.motifsExplored) ? base.motifsExplored : []), ...guestSnap.motifsExplored])
      );
      const mergedRasayana = Array.from(
        new Set([
          ...(Array.isArray(base.rasayanaExperiments) ? base.rasayanaExperiments : []),
          ...guestSnap.rasayanaExperiments,
        ])
      );
      const mergedParallel = Array.from(
        new Set([
          ...(Array.isArray(base.parallelComparisons) ? base.parallelComparisons : []),
          ...guestSnap.parallelComparisons,
        ])
      );
      const mergedSeals = Array.from(
        new Set([...(Array.isArray(base.sealsEarned) ? base.sealsEarned : []), ...guestSnap.sealsEarned])
      );
      const mergedQuizzes = {
        ...guestSnap.quizzes,
        ...(base.quizzes && typeof base.quizzes === 'object' ? base.quizzes : {}),
      };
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
      } catch (err) {
        console.warn('[UserContext] Could not merge guest progress:', err);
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

          const resolvedRole = resolveEffectiveUserRole(
            fbUser,
            data.role,
            typeof data.email === 'string' ? data.email : undefined
          );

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
      const isBootstrapAdmin =
        fbUser.emailVerified === true && ADMIN_BOOTSTRAP_EMAILS.has(email);
      const role: UserRole = isBootstrapAdmin ? 'admin' : 'explorer';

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
        motifsExplored: guestSnap.motifsExplored,
        quizzes: guestSnap.quizzes,
        sealsEarned: guestSnap.sealsEarned,
        certificatesGenerated: guestSnap.certificatesGenerated,
        rasayanaExperiments: guestSnap.rasayanaExperiments,
        parallelComparisons: guestSnap.parallelComparisons,
        feedbackSubmitted: false,
        createdAt: serverTimestamp(),
        lastActive: serverTimestamp(),
      };

      const docRef = doc(db, 'users', uid);
      await setDoc(docRef, docPayload);

      clearLegacyAndSessionStorage(false);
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

      const resolvedRole = resolveEffectiveUserRole(
        auth.currentUser,
        profile.role,
        profile.email
      );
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
            cloudData.role ?? effectiveProfile.role,
            typeof cloudData.email === 'string' ? cloudData.email : effectiveProfile.email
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
                role: (d.role as UserRole) || 'explorer',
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
      setUser(updated);

      if (activeUser.isGuest) {
        safeWriteJson(GUEST_MOTIFS_KEY, nextExplored);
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
      total: number = 5,
      tier: string = 'Explorer'
    ) => {
      const activeUser = userRef.current;
      const uid = activeUser?.uid || activeUser?.explorerId;
      if (!traditionKey || !uid || !activeUser) return;

      const nextQuizzes = {
        ...(activeUser.quizzes || {}),
        [traditionKey]: {
          score,
          total,
          tier,
          completedAt: new Date().toISOString(),
        },
      };

      const updated = { ...activeUser, quizzes: nextQuizzes };
      setUser(updated);

      if (activeUser.isGuest) {
        safeWriteJson(GUEST_QUIZZES_KEY, nextQuizzes);
        const mergedSeals = await checkAndUnlockSealsForProfile(updated);
        if (mergedSeals.length > (updated.sealsEarned || []).length) {
          setUser((prev) => (prev ? { ...prev, sealsEarned: mergedSeals } : prev));
        }
        return;
      }

      try {
        await logQuizAttempt(traditionKey, score, total, tier, activeUser.name);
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
      if (currentList.includes(experimentKey)) return;

      const nextList = Array.from(new Set([...currentList, experimentKey]));
      setUser({ ...activeUser, rasayanaExperiments: nextList });

      if (activeUser.isGuest) {
        safeWriteJson(GUEST_RASAYANA_KEY, nextList);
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
      if (currentList.includes(pairKey)) return;

      const nextList = Array.from(new Set([...currentList, pairKey]));
      setUser({ ...activeUser, parallelComparisons: nextList });

      if (activeUser.isGuest) {
        safeWriteJson(GUEST_PARALLEL_KEY, nextList);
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
