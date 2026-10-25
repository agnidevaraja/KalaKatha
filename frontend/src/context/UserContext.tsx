import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  doc,
  onSnapshot,
  updateDoc,
  setDoc,
  getDoc,
  arrayUnion,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile, UserRole } from '../types';
import { TRADITIONS } from '../data/traditionsData';
import { TRADITION_SEALS } from '../data/certificateData';
import {
  logMotifExplored,
  logQuizAttempt,
  logSealUnlocked,
  logCertificateGenerated,
  logRasayanaMilestone,
  logParallelComparison,
} from '../lib/telemetry';

interface UserContextValue {
  user: UserProfile | null;
  currentUser: UserProfile | null;
  setCurrentUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  isLoading: boolean;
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
  logoutUser: (reason?: string) => void;
  refreshUser: () => Promise<void>;
}

const UserContext = createContext<UserContextValue | undefined>(undefined);

const LOCAL_STORAGE_USER_KEY = 'kalakatha_explorer_id';
const LOCAL_STORAGE_MOTIFS_KEY = 'kalakatha_discovered_motifs';
const LOCAL_STORAGE_RASAYANA_KEY = 'kalakatha_rasayana_experiments';
const LOCAL_STORAGE_PARALLEL_KEY = 'kalakatha_parallel_comparisons';

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const userRef = useRef<UserProfile | null>(null);
  userRef.current = user;

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4500);
  }, []);

  const logoutUser = useCallback(
    (reason?: string) => {
      try {
        localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
        localStorage.removeItem('kalakatha_is_guest');
      } catch {
        // ignore
      }
      setUser(null);
      if (reason) {
        showToast(reason);
      }
    },
    [showToast]
  );

  // Auto-check and unlock seals for a given profile
  const checkAndUnlockSealsForProfile = useCallback(
    async (profile: UserProfile): Promise<string[]> => {
      if (!profile || !profile.explorerId) return profile.sealsEarned || [];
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

      if (newSeals.length > 0) {
        if (profile.isGuest) {
          showToast(`Sacred Lineage Seal Unlocked: ${newSeals.join(', ').toUpperCase()}!`);
          return Array.from(new Set([...currentSeals, ...newSeals]));
        }
        try {
          const docRef = doc(db, 'users', profile.explorerId);
          await updateDoc(docRef, {
            sealsEarned: arrayUnion(...newSeals),
            lastActive: serverTimestamp(),
          });
          for (const sKey of newSeals) {
            await logSealUnlocked(profile.explorerId, profile.name, sKey);
          }
          showToast(`Sacred Lineage Seal Unlocked: ${newSeals.join(', ').toUpperCase()}!`);
        } catch (err) {
          console.warn('[UserContext] Could not sync unlocked seals to Firestore:', err);
        }
      }

      return Array.from(new Set([...currentSeals, ...newSeals]));
    },
    [showToast]
  );

  // Setup real-time onSnapshot listener for active explorer
  useEffect(() => {
    const explorerId = (() => {
      try {
        return localStorage.getItem(LOCAL_STORAGE_USER_KEY);
      } catch {
        return null;
      }
    })();

    if (!explorerId) {
      setIsLoading(false);
      return;
    }

    const isGuest = localStorage.getItem('kalakatha_is_guest') === 'true' || explorerId === 'guest_explorer';
    if (isGuest) {
      setIsLoading(false);
      setUser((prev) => prev || {
        explorerId: 'guest_explorer',
        name: 'Guest Explorer',
        grade: 'Guest',
        role: 'explorer',
        isGuest: true,
        motifsExplored: [],
        quizzes: {},
        sealsEarned: [],
        certificatesGenerated: {},
        rasayanaExperiments: [],
        parallelComparisons: [],
        feedbackSubmitted: false,
      });
      return;
    }

    const docRef = doc(db, 'users', explorerId);
    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        setIsLoading(false);
        if (!snapshot.exists()) {
          // Document was deleted by an Admin
          console.warn('[UserContext] User document was deleted from Firestore.');
          logoutUser('Your explorer account was removed by a curator.');
          return;
        }

        const data = snapshot.data();
        const updatedProfile: UserProfile = {
          explorerId,
          name: data.name || explorerId,
          grade: data.grade || 'Explorer',
          role: (data.role as UserRole) || 'explorer',
          motifsExplored: Array.from(new Set(data.motifsExplored || [])),
          quizzes: data.quizzes || {},
          sealsEarned: Array.isArray(data.sealsEarned) ? data.sealsEarned : [],
          certificatesGenerated: data.certificatesGenerated || {},
          rasayanaExperiments: Array.isArray(data.rasayanaExperiments) ? data.rasayanaExperiments : [],
          parallelComparisons: Array.isArray(data.parallelComparisons) ? data.parallelComparisons : [],
          feedbackSubmitted: data.feedbackSubmitted || false,
          createdAt: data.createdAt,
          lastActive: data.lastActive,
        };

        // If role was elevated to admin in real time, notify user
        if (
          userRef.current &&
          userRef.current.role !== 'admin' &&
          updatedProfile.role === 'admin'
        ) {
          showToast('Curator Privileges Active: You can now curate community lineage tributes.');
        }

        setUser(updatedProfile);
      },
      (error) => {
        console.error('[UserContext] onSnapshot error:', error);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [logoutUser, showToast]);

  // Login & Pre-Login Progress Merging
  const loginUser = async (profile: UserProfile) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_USER_KEY, profile.explorerId);
      if (profile.isGuest) {
        localStorage.setItem('kalakatha_is_guest', 'true');
      }
    } catch {
      // ignore
    }

    if (profile.isGuest || profile.explorerId === 'guest_explorer') {
      setUser({
        ...profile,
        isGuest: true,
      });
      return;
    }

    // Read any offline pre-login progress accumulated in localStorage
    const localMotifs: string[] = (() => {
      try {
        const raw = localStorage.getItem(LOCAL_STORAGE_MOTIFS_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    })();

    const localRasayana: string[] = (() => {
      try {
        const raw = localStorage.getItem(LOCAL_STORAGE_RASAYANA_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    })();

    const localParallel: string[] = (() => {
      try {
        const raw = localStorage.getItem(LOCAL_STORAGE_PARALLEL_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    })();

    try {
      const docRef = doc(db, 'users', profile.explorerId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const cloudData = docSnap.data();
        const mergedMotifs = Array.from(
          new Set([...(cloudData.motifsExplored || []), ...localMotifs, ...(profile.motifsExplored || [])])
        );
        const mergedRasayana = Array.from(
          new Set([...(cloudData.rasayanaExperiments || []), ...localRasayana, ...(profile.rasayanaExperiments || [])])
        );
        const mergedParallel = Array.from(
          new Set([...(cloudData.parallelComparisons || []), ...localParallel, ...(profile.parallelComparisons || [])])
        );
        const mergedQuizzes = {
          ...(cloudData.quizzes || {}),
          ...(profile.quizzes || {}),
        };

        const mergedProfile: UserProfile = {
          ...profile,
          role: (cloudData.role as UserRole) || profile.role || 'explorer',
          motifsExplored: mergedMotifs,
          quizzes: mergedQuizzes,
          sealsEarned: cloudData.sealsEarned || profile.sealsEarned || [],
          certificatesGenerated: cloudData.certificatesGenerated || profile.certificatesGenerated || {},
          rasayanaExperiments: mergedRasayana,
          parallelComparisons: mergedParallel,
          feedbackSubmitted: cloudData.feedbackSubmitted || profile.feedbackSubmitted || false,
          lastActive: serverTimestamp(),
        };

        await updateDoc(docRef, {
          motifsExplored: mergedMotifs,
          rasayanaExperiments: mergedRasayana,
          parallelComparisons: mergedParallel,
          quizzes: mergedQuizzes,
          lastActive: serverTimestamp(),
        });

        setUser(mergedProfile);
        await checkAndUnlockSealsForProfile(mergedProfile);
      } else {
        // Create new user profile document
        const newProfile: UserProfile = {
          ...profile,
          role: profile.role || 'explorer',
          motifsExplored: Array.from(new Set([...localMotifs, ...(profile.motifsExplored || [])])),
          rasayanaExperiments: Array.from(new Set([...localRasayana, ...(profile.rasayanaExperiments || [])])),
          parallelComparisons: Array.from(new Set([...localParallel, ...(profile.parallelComparisons || [])])),
          quizzes: profile.quizzes || {},
          sealsEarned: profile.sealsEarned || [],
          certificatesGenerated: profile.certificatesGenerated || {},
          feedbackSubmitted: false,
          createdAt: serverTimestamp(),
          lastActive: serverTimestamp(),
        };

        await setDoc(docRef, {
          ...newProfile,
          createdAt: serverTimestamp(),
          lastActive: serverTimestamp(),
        });

        setUser(newProfile);
        await checkAndUnlockSealsForProfile(newProfile);
      }
    } catch (err) {
      console.error('[UserContext] Error during loginUser Firestore sync:', err);
      setUser(profile);
    }
  };

  const refreshUser = async () => {
    if (!user?.explorerId || user.isGuest) return;
    try {
      const docRef = doc(db, 'users', user.explorerId);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const d = snap.data();
        setUser({
          ...user,
          ...d,
          explorerId: user.explorerId,
          role: (d.role as UserRole) || 'explorer',
        });
      }
    } catch (err) {
      console.warn('[UserContext] refreshUser error:', err);
    }
  };

  // Explore motif
  const exploreMotif = async (motifId: string) => {
    if (!motifId) return;

    // Cache locally for offline resilience
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_MOTIFS_KEY);
      const list: string[] = raw ? JSON.parse(raw) : [];
      if (!list.includes(motifId)) {
        localStorage.setItem(LOCAL_STORAGE_MOTIFS_KEY, JSON.stringify([...list, motifId]));
      }
    } catch {
      // ignore
    }

    if (!user?.explorerId) return;

    const currentExplored = user.motifsExplored || [];
    if (currentExplored.includes(motifId)) return;

    const nextExplored = Array.from(new Set([...currentExplored, motifId]));
    const updated = { ...user, motifsExplored: nextExplored };
    setUser(updated);

    try {
      await logMotifExplored(motifId, user.name);
      await checkAndUnlockSealsForProfile(updated);
    } catch (err) {
      console.warn('[UserContext] exploreMotif error:', err);
    }
  };

  // Complete quiz
  const completeQuiz = async (
    traditionKey: string,
    score: number,
    total: number = 5,
    tier: string = 'Explorer'
  ) => {
    if (!traditionKey || !user?.explorerId) return;

    if (user.isGuest) {
      const nextQuizzes = {
        ...(user.quizzes || {}),
        [traditionKey]: {
          score,
          total,
          tier,
          completedAt: new Date().toISOString(),
        },
      };
      const updated = { ...user, quizzes: nextQuizzes };
      setUser(updated);
      checkAndUnlockSealsForProfile(updated);
      return;
    }

    const nextQuizzes = {
      ...(user.quizzes || {}),
      [traditionKey]: {
        score,
        total,
        tier,
        completedAt: new Date().toISOString(),
      },
    };

    const updated = { ...user, quizzes: nextQuizzes };
    setUser(updated);

    try {
      await logQuizAttempt(traditionKey, score, total, tier, user.name);
      await checkAndUnlockSealsForProfile(updated);
    } catch (err) {
      console.warn('[UserContext] completeQuiz error:', err);
    }
  };

  // Record certificate
  const recordCertificate = async (
    traditionKey: string,
    score: number,
    tier: string
  ) => {
    if (!traditionKey || !user?.explorerId) return;

    if (user.isGuest) {
      const nextCertificates = {
        ...(user.certificatesGenerated || {}),
        [traditionKey]: {
          score,
          tier,
          downloadedAt: new Date().toISOString(),
        },
      };
      setUser({ ...user, certificatesGenerated: nextCertificates });
      return;
    }

    const nextCertificates = {
      ...(user.certificatesGenerated || {}),
      [traditionKey]: {
        score,
        tier,
        downloadedAt: new Date().toISOString(),
      },
    };

    const updated = { ...user, certificatesGenerated: nextCertificates };
    setUser(updated);

    try {
      const docRef = doc(db, 'users', user.explorerId);
      await updateDoc(docRef, {
        [`certificatesGenerated.${traditionKey}`]: {
          score,
          tier,
          downloadedAt: serverTimestamp(),
        },
        lastActive: serverTimestamp(),
      });
      await logCertificateGenerated(user.explorerId, user.name, traditionKey, score, tier);
    } catch (err) {
      console.warn('[UserContext] recordCertificate error:', err);
    }
  };

  // Record Rasayana experiment
  const recordRasayanaExperiment = async (
    experimentKey: string,
    traditionSlug: string = 'general'
  ) => {
    if (!experimentKey) return;

    // Cache locally
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_RASAYANA_KEY);
      const list: string[] = raw ? JSON.parse(raw) : [];
      if (!list.includes(experimentKey)) {
        localStorage.setItem(LOCAL_STORAGE_RASAYANA_KEY, JSON.stringify([...list, experimentKey]));
      }
    } catch {
      // ignore
    }

    if (!user?.explorerId) return;

    const currentList = user.rasayanaExperiments || [];
    const isFirstTime = !currentList.includes(experimentKey);
    if (!isFirstTime) return;

    const nextList = Array.from(new Set([...currentList, experimentKey]));
    setUser({ ...user, rasayanaExperiments: nextList });

    try {
      const docRef = doc(db, 'users', user.explorerId);
      await updateDoc(docRef, {
        rasayanaExperiments: arrayUnion(experimentKey),
        lastActive: serverTimestamp(),
      });
      await logRasayanaMilestone(user.explorerId, user.name, traditionSlug, experimentKey);
    } catch (err) {
      console.warn('[UserContext] recordRasayanaExperiment error:', err);
    }
  };

  // Record Parallel Canvases comparison
  const recordParallelComparison = async (
    schoolA: string,
    schoolB: string,
    lensKey: string
  ) => {
    if (!schoolA || !schoolB || !lensKey) return;
    const pairKey = `${schoolA}_vs_${schoolB}:${lensKey}`;

    // Cache locally
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_PARALLEL_KEY);
      const list: string[] = raw ? JSON.parse(raw) : [];
      if (!list.includes(pairKey)) {
        localStorage.setItem(LOCAL_STORAGE_PARALLEL_KEY, JSON.stringify([...list, pairKey]));
      }
    } catch {
      // ignore
    }

    if (!user?.explorerId) return;

    const currentList = user.parallelComparisons || [];
    if (currentList.includes(pairKey)) return;

    const nextList = Array.from(new Set([...currentList, pairKey]));
    setUser({ ...user, parallelComparisons: nextList });

    try {
      const docRef = doc(db, 'users', user.explorerId);
      await updateDoc(docRef, {
        parallelComparisons: arrayUnion(pairKey),
        lastActive: serverTimestamp(),
      });
      await logParallelComparison(user.explorerId, user.name, schoolA, schoolB, lensKey);
    } catch (err) {
      console.warn('[UserContext] recordParallelComparison error:', err);
    }
  };

  return (
    <UserContext.Provider
      value={{
        user,
        currentUser: user,
        setCurrentUser: setUser,
        isLoading,
        toastMessage,
        setToastMessage,
        exploreMotif,
        completeQuiz,
        recordCertificate,
        recordRasayanaExperiment,
        recordParallelComparison,
        loginUser,
        logoutUser,
        refreshUser,
      }}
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
