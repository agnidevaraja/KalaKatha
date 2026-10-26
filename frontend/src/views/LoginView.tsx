import React, { useState } from 'react';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile } from '../types';
import { CustomSelect } from '../components/CustomSelect';
import { GRADE_ROLE_OPTIONS } from '../data/formOptions';
import { logUserRegistered, logUserLogin } from '../lib/telemetry';

interface LoginViewProps {
  onEnter: (user: UserProfile) => void;
  onBack: () => void;
}

type LoginTab = 'create' | 'login';

type VerificationState =
  | { status: 'idle' }
  | {
      status: 'exists';
      candidateId: string;
      name: string;
      grade: string;
      data: any;
    }
  | {
      status: 'not_found';
      candidateId: string;
      name: string;
      grade: string;
    };

const ROLES = GRADE_ROLE_OPTIONS;

const inputClass =
  'w-full px-4 py-3 rounded-lg border border-[#E0D7C7] bg-[#FDFBF6] text-[#181513] text-sm placeholder:text-[#181513]/40 focus:outline-none focus:border-[#B33925] focus:ring-2 focus:ring-[#B33925]/15 transition-colors';

const labelClass = 'block text-[11px] uppercase tracking-widest font-semibold text-[#181513]/70 mb-2';

export const LoginView: React.FC<LoginViewProps> = ({ onEnter, onBack }) => {
  const [tab, setTab] = useState<LoginTab>('create');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('Grade 10');
  const [createError, setCreateError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [verification, setVerification] = useState<VerificationState>({ status: 'idle' });

  // Tab 2: Login with Explorer ID
  const [loginId, setLoginId] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Helper to build safe candidate ID without illegal characters or slashes
  const buildCandidateId = (name: string, grade: string) => {
    const cleanName = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    const cleanGrade = grade.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    return `${cleanName || 'explorer'}_${cleanGrade || 'grade'}`;
  };

  // Helper to construct fully hydrated UserProfile
  const makeUserProfile = (id: string, name: string, grade: string, data?: any): UserProfile => ({
    explorerId: id,
    name: data?.name || name,
    grade: data?.grade || grade,
    role: data?.role || 'explorer',
    motifsExplored: Array.from(new Set(data?.motifsExplored || [])),
    quizzes: data?.quizzes || {},
    sealsEarned: data?.sealsEarned || [],
    certificatesGenerated: data?.certificatesGenerated || {},
    rasayanaExperiments: data?.rasayanaExperiments || [],
    parallelComparisons: data?.parallelComparisons || [],
    feedbackSubmitted: !!data?.feedbackSubmitted,
  });

  // Immediate Guest Login: no credentials, zero Firebase recording
  const handleGuestLogin = () => {
    const guestUser: UserProfile = {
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
    };
    try {
      localStorage.setItem('kalakatha_explorer_id', 'guest_explorer');
      localStorage.setItem('kalakatha_is_guest', 'true');
      localStorage.removeItem('kalakatha_discovered_motifs');
      localStorage.removeItem('kalakatha_rasayana_experiments');
      localStorage.removeItem('kalakatha_parallel_comparisons');
      localStorage.removeItem('kalakatha_feedback_drafts');
      localStorage.removeItem('kalakatha_lineage_drafts');
    } catch {
      // ignore
    }
    onEnter(guestUser);
  };

  // Step 1: Check if Name + Grade exists in Firestore
  const handleCheckNameAndGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = fullName.trim();
    const grade = role.trim();

    if (!name || name.length > 50) {
      setCreateError('Please enter a valid full name (max 50 chars).');
      return;
    }

    if (!grade || !ROLES.includes(grade as any)) {
      setCreateError('Please select a valid grade.');
      return;
    }

    setCreateError(null);
    setIsLoading(true);

    try {
      const candidateId = buildCandidateId(name, grade);
      const userDocRef = doc(db, 'users', candidateId);
      const docSnap = await getDoc(userDocRef);

      if (docSnap.exists()) {
        setVerification({
          status: 'exists',
          candidateId,
          name,
          grade,
          data: docSnap.data(),
        });
      } else {
        setVerification({
          status: 'not_found',
          candidateId,
          name,
          grade,
        });
      }
    } catch (err: any) {
      console.error('[LoginView] Error checking user profile in Firestore:', err);
      setCreateError('Unable to connect to service. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2a: Confirm existing user
  const handleConfirmExistingUser = async () => {
    if (verification.status !== 'exists') return;
    setIsLoading(true);
    setCreateError(null);

    try {
      const { candidateId, name, grade, data } = verification;
      const userDocRef = doc(db, 'users', candidateId);
      await updateDoc(userDocRef, {
        lastActive: serverTimestamp(),
      }).catch((err) => {
        console.warn('[LoginView] Silent warning on updateDoc lastActive:', err);
      });

      const userProfile = makeUserProfile(candidateId, name, grade, data);
      localStorage.setItem('kalakatha_explorer_id', candidateId);
      logUserLogin(candidateId, name, grade).catch(() => {});
      onEnter(userProfile);
    } catch (err: any) {
      console.error('[LoginView] Error confirming existing user session in Firestore:', err);
      setCreateError('Unable to connect to service. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2b: Create new user document in Firestore
  const handleCreateNewUser = async () => {
    if (verification.status !== 'not_found') return;
    setIsLoading(true);
    setCreateError(null);

    try {
      const { candidateId, name, grade } = verification;
      const userDocRef = doc(db, 'users', candidateId);
      await setDoc(userDocRef, {
        explorerId: candidateId,
        name,
        grade,
        role: 'explorer',
        createdAt: serverTimestamp(),
        lastActive: serverTimestamp(),
        motifsExplored: [],
        quizzes: {},
        sealsEarned: [],
        certificatesGenerated: {},
        rasayanaExperiments: [],
        parallelComparisons: [],
        feedbackSubmitted: false,
      }).catch((setErr) => {
        console.warn('[LoginView] Silent warning on setDoc:', setErr);
      });

      // Clean all local caches so the new profile starts completely brand new
      try {
        localStorage.removeItem('kalakatha_discovered_motifs');
        localStorage.removeItem('kalakatha_rasayana_experiments');
        localStorage.removeItem('kalakatha_parallel_comparisons');
        localStorage.removeItem('kalakatha_feedback_drafts');
        localStorage.removeItem('kalakatha_lineage_drafts');
        localStorage.removeItem('kalakatha_is_guest');
        localStorage.setItem('kalakatha_explorer_id', candidateId);
      } catch {
        // ignore
      }

      const userProfile = makeUserProfile(candidateId, name, grade);
      logUserRegistered(candidateId, name, grade).catch(() => {});
      onEnter(userProfile);
    } catch (err: any) {
      console.error('[LoginView] Error creating new user in Firestore:', err);
      setCreateError('Unable to connect to service. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetForm = () => {
    setFullName('');
    setRole('Grade 10');
    setVerification({ status: 'idle' });
    setCreateError(null);
  };

  const handleEditDetails = () => {
    setVerification({ status: 'idle' });
    setCreateError(null);
  };

  // Tab 2: Login directly with Explorer ID
  const handleLoginWithId = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedId = loginId.trim().toLowerCase();

    if (!normalizedId) {
      setLoginError('Please enter your Explorer ID.');
      return;
    }

    setLoginError(null);
    setIsLoading(true);

    try {
      const userDocRef = doc(db, 'users', normalizedId);
      const docSnap = await getDoc(userDocRef);

      if (docSnap.exists()) {
        await updateDoc(userDocRef, {
          lastActive: serverTimestamp(),
        }).catch((err) => {
          console.warn('[LoginView] Silent warning on updateDoc lastActive:', err);
        });

        const data = docSnap.data();
        const userProfile = makeUserProfile(normalizedId, data?.name || normalizedId, data?.grade || 'Explorer', data);
        localStorage.setItem('kalakatha_explorer_id', normalizedId);
        logUserLogin(normalizedId, data?.name || normalizedId, data?.grade || 'Explorer').catch(() => {});
        onEnter(userProfile);
      } else {
        setLoginError('Explorer ID not found. Please check spelling or create an account.');
      }
    } catch (err: any) {
      console.error('[LoginView] Error logging in with Firestore:', err);
      setLoginError('Unable to connect to service. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const tabClass = (active: boolean) =>
    `flex-1 pb-3 text-xs uppercase tracking-widest font-semibold border-b-2 transition-colors cursor-pointer text-center ${
      active
        ? 'border-[#B33925] text-[#181513]'
        : 'border-transparent text-[#181513]/50 hover:text-[#181513]/80'
    }`;

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden flex items-center justify-center px-4 py-10 bg-[#FAF6EE] text-[#181513] parchment-grain font-sans selection:bg-[#B33925] selection:text-[#FAF6EE]">
      <div className="w-full max-w-md animate-fade-in">
        <button
          type="button"
          onClick={onBack}
          className="mb-5 inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-[#181513]/60 hover:text-[#B33925] transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Back to Home</span>
        </button>

        <div className="rounded-2xl border border-[#E0D7C7] bg-[#FAF6EE] shadow-[0_8px_40px_rgba(24,21,19,0.08)] px-6 sm:px-9 py-9">
          {/* Logo + Heading */}
          <div className="flex flex-col items-center text-center mb-7">
            <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#E0D7C7] bg-[#FAF6EE] p-0.5 mb-4 flex items-center justify-center shadow-sm">
              <img src="/logo.png" alt="KalāKathā Logo" className="w-full h-full object-contain rounded-lg" />
            </div>
            <h1 className="font-serif text-3xl font-normal tracking-tight text-[#181513] mb-2">
              Sign In to KalāKathā
            </h1>
            <p className="text-sm leading-relaxed text-[#181513]/70">
              Enter your credentials or create a new profile to continue.
            </p>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-[#E0D7C7] mb-7" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'create'}
              onClick={() => {
                setTab('create');
                setVerification({ status: 'idle' });
                setLoginError(null);
                setCreateError(null);
              }}
              className={tabClass(tab === 'create')}
            >
              Create Account
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'login'}
              onClick={() => {
                setTab('login');
                setVerification({ status: 'idle' });
                setLoginError(null);
                setCreateError(null);
              }}
              className={tabClass(tab === 'login')}
            >
              Login with ID
            </button>
          </div>

          {tab === 'create' ? (
            verification.status === 'exists' ? (
              <div className="space-y-5 animate-fade-in" key="verify-exists">
                <div className="rounded-xl border border-[#E0D7C7] bg-[#FDFBF6] p-4 text-center">
                  <p className="text-sm font-medium text-[#181513] leading-relaxed">
                    Profile found for <span className="font-semibold text-[#B33925]">{verification.name}</span> ({verification.grade}) — ID:{' '}
                    <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-[#FAF6EE] border border-[#E0D7C7]">
                      {verification.candidateId}
                    </span>
                  </p>
                </div>

                {createError && (
                  <p className="text-xs text-[#B33925] font-medium text-center">
                    {createError}
                  </p>
                )}

                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={handleConfirmExistingUser}
                    disabled={isLoading}
                    className="group w-full px-6 py-3.5 rounded-lg text-xs uppercase tracking-widest font-bold bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D] transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    <span>{isLoading ? 'Entering Atlas...' : 'Yes, this is me — Enter Atlas'}</span>
                    <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                  </button>
                  <button
                    type="button"
                    onClick={handleResetForm}
                    disabled={isLoading}
                    className="w-full text-center text-xs uppercase tracking-widest font-semibold text-[#181513]/60 hover:text-[#B33925] transition-colors cursor-pointer py-2"
                  >
                    Not you? Adjust name or grade
                  </button>
                </div>
              </div>
            ) : verification.status === 'not_found' ? (
              <div className="space-y-5 animate-fade-in" key="verify-not-found">
                <div className="rounded-xl border border-[#E0D7C7] bg-[#FDFBF6] p-4 text-center">
                  <p className="text-sm font-medium text-[#181513] leading-relaxed">
                    No profile found for <span className="font-semibold">{verification.name}</span> in {verification.grade}.
                  </p>
                </div>

                {createError && (
                  <p className="text-xs text-[#B33925] font-medium text-center">
                    {createError}
                  </p>
                )}

                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={handleCreateNewUser}
                    disabled={isLoading}
                    className="group w-full px-6 py-3.5 rounded-lg text-xs uppercase tracking-widest font-bold bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D] transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    <span>{isLoading ? 'Creating Pass...' : 'Create New Pass & Enter'}</span>
                    <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                  </button>
                  <button
                    type="button"
                    onClick={handleEditDetails}
                    disabled={isLoading}
                    className="w-full text-center text-xs uppercase tracking-widest font-semibold text-[#181513]/60 hover:text-[#B33925] transition-colors cursor-pointer py-2"
                  >
                    Edit details
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCheckNameAndGrade} className="space-y-5" key="create">
                <div>
                  <label htmlFor="full-name" className={labelClass}>Full Name</label>
                  <input
                    id="full-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (createError) setCreateError(null);
                    }}
                    placeholder="e.g., Bhopa Rathore"
                    className={inputClass}
                  />
                  {createError && (
                    <p className="text-xs text-[#B33925] font-medium mt-2">
                      {createError}
                    </p>
                  )}
                </div>
                <div>
                  <label id="grade-role-label" htmlFor="grade-role" className={labelClass}>Grade / Role</label>
                  <CustomSelect
                    id="grade-role"
                    value={role}
                    onChange={setRole}
                    options={ROLES}
                    ariaLabelledBy="grade-role-label"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="group w-full mt-2 px-6 py-3.5 rounded-lg text-xs uppercase tracking-widest font-bold bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D] transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  <span>{isLoading ? 'Checking Profile...' : 'Continue'}</span>
                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </button>
              </form>
            )
          ) : (
            <form onSubmit={handleLoginWithId} className="space-y-5" key="login">
              <div>
                <label htmlFor="login-id" className={labelClass}>Explorer ID</label>
                <input
                  id="login-id"
                  type="text"
                  value={loginId}
                  onChange={(e) => {
                    setLoginId(e.target.value);
                    if (loginError) setLoginError(null);
                  }}
                  placeholder="e.g., bhopa_rathore_grade_10"
                  className={inputClass}
                />
                {loginError && (
                  <p className="text-xs text-[#B33925] font-medium mt-2">
                    {loginError}
                  </p>
                )}
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="group w-full mt-2 px-6 py-3.5 rounded-lg text-xs uppercase tracking-widest font-bold bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D] transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                <span>{isLoading ? 'Signing In...' : 'Sign In'}</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </button>
            </form>
          )}

          {/* Guest Access Option */}
          <div className="relative text-center my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E0D7C7]" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-[#FAF6EE] px-3 text-[11px] uppercase tracking-wider font-semibold text-[#181513]/50">
                — or explore as a guest —
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGuestLogin}
            className="group w-full px-6 py-3.5 rounded-lg text-xs uppercase tracking-widest font-bold border-2 border-[#181513]/25 hover:border-[#B33925] text-[#181513] hover:text-[#B33925] bg-[#FDFBF6] hover:bg-[#FAF6EE] transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
          >
            <span>Continue as Guest</span>
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
};
