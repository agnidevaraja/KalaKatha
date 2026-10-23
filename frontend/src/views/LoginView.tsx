import React, { useState } from 'react';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile } from '../types';
import { CustomSelect } from '../components/CustomSelect';
import { GRADE_ROLE_OPTIONS } from '../data/formOptions';

interface LoginViewProps {
  onEnter: (user: UserProfile) => void;
  onBack: () => void;
}

type LoginTab = 'create' | 'login';

interface FoundProfile {
  candidateId: string;
  name: string;
  grade: string;
  data?: any;
}

const ROLES = GRADE_ROLE_OPTIONS;

const inputClass =
  'w-full px-4 py-3 rounded-lg border border-[#E0D7C7] bg-[#FDFBF6] text-[#181513] text-sm placeholder:text-[#181513]/40 focus:outline-none focus:border-[#B33925] focus:ring-2 focus:ring-[#B33925]/15 transition-colors';

const labelClass = 'block text-[11px] uppercase tracking-widest font-semibold text-[#181513]/70 mb-2';

export const LoginView: React.FC<LoginViewProps> = ({ onEnter, onBack }) => {
  const [tab, setTab] = useState<LoginTab>('create');

  // Tab 1: Create Account state
  const [createName, setCreateName] = useState('');
  const [createGrade, setCreateGrade] = useState('Grade 10');
  const [createError, setCreateError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  // Tab 2: Method A (Explorer ID) state
  const [loginId, setLoginId] = useState('');
  const [idError, setIdError] = useState<string | null>(null);
  const [isIdLoggingIn, setIsIdLoggingIn] = useState(false);

  // Tab 2: Method B (Find by Name + Grade) state
  const [lookupName, setLookupName] = useState('');
  const [lookupGrade, setLookupGrade] = useState('Grade 10');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [foundProfile, setFoundProfile] = useState<FoundProfile | null>(null);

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
    } catch {
      // ignore
    }
    onEnter(guestUser);
  };

  // Helper to build safe candidate ID without slashes
  const buildCandidateId = (name: string, grade: string) => {
    const cleanName = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    const cleanGrade = grade.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    return `${cleanName || 'explorer'}_${cleanGrade || 'grade'}`;
  };

  // Tab 1: Create account & enter KalāKathā
  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = createName.trim();
    const grade = createGrade.trim();

    if (!name) {
      setCreateError('Please enter your full name.');
      return;
    }

    setCreateError(null);
    setIsCreating(true);

    try {
      const candidateId = buildCandidateId(name, grade);
      const userDocRef = doc(db, 'users', candidateId);
      const docSnap = await getDoc(userDocRef).catch(() => null);

      let userProfile: UserProfile;

      if (!docSnap || !docSnap.exists()) {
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

        userProfile = {
          explorerId: candidateId,
          name,
          grade,
          role: 'explorer',
          motifsExplored: [],
          quizzes: {},
          sealsEarned: [],
          certificatesGenerated: {},
          rasayanaExperiments: [],
          parallelComparisons: [],
          feedbackSubmitted: false,
        };
      } else {
        await updateDoc(userDocRef, {
          lastActive: serverTimestamp(),
        }).catch(() => {});

        const data = docSnap.data();
        userProfile = {
          explorerId: candidateId,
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
        };
      }

      localStorage.setItem('kalakatha_explorer_id', candidateId);
      setIsCreating(false);
      onEnter(userProfile);
    } catch (err: any) {
      console.error('[LoginView] Error creating account:', err);
      setCreateError('Unable to connect to service. Please try again.');
      setIsCreating(false);
    }
  };

  // Tab 2: Method A - Direct ID login
  const handleLoginWithId = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedId = loginId.trim().toLowerCase();

    if (!normalizedId) {
      setIdError('Please enter your Explorer ID.');
      return;
    }

    setIdError(null);
    setIsIdLoggingIn(true);

    try {
      const userDocRef = doc(db, 'users', normalizedId);
      const docSnap = await getDoc(userDocRef);

      if (docSnap.exists()) {
        await updateDoc(userDocRef, {
          lastActive: serverTimestamp(),
        }).catch(() => {});

        const data = docSnap.data();
        const userProfile: UserProfile = {
          explorerId: normalizedId,
          name: data?.name || normalizedId,
          grade: data?.grade || 'Explorer',
          role: data?.role || 'explorer',
          motifsExplored: Array.from(new Set(data?.motifsExplored || [])),
          quizzes: data?.quizzes || {},
          sealsEarned: data?.sealsEarned || [],
          certificatesGenerated: data?.certificatesGenerated || {},
          rasayanaExperiments: data?.rasayanaExperiments || [],
          parallelComparisons: data?.parallelComparisons || [],
          feedbackSubmitted: !!data?.feedbackSubmitted,
        };
        localStorage.setItem('kalakatha_explorer_id', normalizedId);
        setIsIdLoggingIn(false);
        onEnter(userProfile);
      } else {
        setIdError('Explorer ID not found. Please check spelling or create an account.');
        setIsIdLoggingIn(false);
      }
    } catch (err: any) {
      console.error('[LoginView] Error logging in with ID:', err);
      setIdError('Unable to connect to service. Please try again.');
      setIsIdLoggingIn(false);
    }
  };

  // Tab 2: Method B - Find pass by Name + Grade
  const handleLookupNameAndGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = lookupName.trim();
    const grade = lookupGrade.trim();

    if (!name) {
      setLookupError('Please enter your full name.');
      return;
    }

    setLookupError(null);
    setFoundProfile(null);
    setIsLookingUp(true);

    try {
      const candidateId = buildCandidateId(name, grade);
      const userDocRef = doc(db, 'users', candidateId);

      let docSnap: any = null;
      try {
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Firestore check timeout')), 3500)
        );
        docSnap = await Promise.race([getDoc(userDocRef), timeoutPromise]);
      } catch (queryErr) {
        console.warn('[LoginView] Firestore lookup error or timeout:', queryErr);
      }

      if (docSnap && docSnap.exists()) {
        const data = docSnap.data();
        setFoundProfile({
          candidateId,
          name: data?.name || name,
          grade: data?.grade || grade,
          data,
        });
      } else {
        setLookupError('No profile found with this name & grade. Please check spelling or create an account.');
      }
    } catch (err: any) {
      console.error('[LoginView] Error looking up pass:', err);
      setLookupError('No profile found with this name & grade. Please check spelling or create an account.');
    } finally {
      setIsLookingUp(false);
    }
  };

  // Tab 2: Method B - Continue to KalāKathā when found
  const handleContinueFoundProfile = async () => {
    if (!foundProfile) return;
    setIsLookingUp(true);

    const { candidateId, name, grade, data } = foundProfile;
    try {
      const userDocRef = doc(db, 'users', candidateId);
      await updateDoc(userDocRef, {
        lastActive: serverTimestamp(),
      }).catch(() => {});
    } catch (err) {
      console.warn('[LoginView] Update lastActive warning:', err);
    }

    const userProfile: UserProfile = {
      explorerId: candidateId,
      name,
      grade,
      role: data?.role || 'explorer',
      motifsExplored: Array.from(new Set(data?.motifsExplored || [])),
      quizzes: data?.quizzes || {},
      sealsEarned: data?.sealsEarned || [],
      certificatesGenerated: data?.certificatesGenerated || {},
      rasayanaExperiments: data?.rasayanaExperiments || [],
      parallelComparisons: data?.parallelComparisons || [],
      feedbackSubmitted: !!data?.feedbackSubmitted,
    };
    localStorage.setItem('kalakatha_explorer_id', candidateId);
    setIsLookingUp(false);
    onEnter(userProfile);
  };

  const tabClass = (active: boolean) =>
    `flex-1 pb-3 text-xs uppercase tracking-wider font-semibold border-b-2 transition-colors cursor-pointer text-center ${active
      ? 'border-[#B33925] text-[#181513]'
      : 'border-transparent text-[#181513]/50 hover:text-[#181513]/80'
    }`;

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 py-10 bg-[#FAF6EE] text-[#181513] parchment-grain font-sans selection:bg-[#B33925] selection:text-[#FAF6EE]">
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
                setCreateError(null);
                setIdError(null);
                setLookupError(null);
                setFoundProfile(null);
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
                setCreateError(null);
                setIdError(null);
                setLookupError(null);
                setFoundProfile(null);
              }}
              className={tabClass(tab === 'login')}
            >
              Login with ID or Name
            </button>
          </div>

          {/* Tab 1: Create Account */}
          {tab === 'create' && (
            <form onSubmit={handleCreateAccount} className="space-y-5" key="create">
              <div>
                <label htmlFor="create-full-name" className={labelClass}>Full Name</label>
                <input
                  id="create-full-name"
                  type="text"
                  value={createName}
                  onChange={(e) => {
                    setCreateName(e.target.value);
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
                <label id="create-grade-role-label" htmlFor="create-grade-role" className={labelClass}>
                  Grade / Role
                </label>
                <CustomSelect
                  id="create-grade-role"
                  value={createGrade}
                  onChange={setCreateGrade}
                  options={ROLES}
                  ariaLabelledBy="create-grade-role-label"
                />
              </div>
              <button
                type="submit"
                disabled={isCreating}
                className="group w-full mt-2 px-6 py-3.5 rounded-lg text-xs uppercase tracking-widest font-bold bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D] transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                <span>{isCreating ? 'Creating Account...' : 'Create Account & Enter'}</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </button>
            </form>
          )}

          {/* Tab 2: Login with ID or Name */}
          {tab === 'login' && (
            <div className="space-y-6" key="login">
              {/* Method A: Direct Explorer ID */}
              <form onSubmit={handleLoginWithId} className="space-y-3.5">
                <div>
                  <label htmlFor="login-id" className={labelClass}>
                    Explorer ID
                  </label>
                  <input
                    id="login-id"
                    type="text"
                    value={loginId}
                    onChange={(e) => {
                      setLoginId(e.target.value);
                      if (idError) setIdError(null);
                    }}
                    placeholder="e.g., bhopa_rathore_grade_10"
                    className={inputClass}
                  />
                  {idError && (
                    <p className="text-xs text-[#B33925] font-medium mt-1.5">{idError}</p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={isIdLoggingIn}
                  className="group w-full px-6 py-3.5 rounded-lg text-xs uppercase tracking-widest font-bold bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D] transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  <span>{isIdLoggingIn ? 'Entering...' : 'Enter'}</span>
                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </button>
              </form>

              {/* Clean separator */}
              <div className="relative text-center my-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#E0D7C7]" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-[#FAF6EE] px-3 text-[11px] uppercase tracking-wider font-semibold text-[#181513]/50">
                    — or find your pass —
                  </span>
                </div>
              </div>

              {/* Method B: Find by Name + Grade */}
              {foundProfile ? (
                <div className="space-y-4 animate-fade-in rounded-xl border border-[#E0D7C7] bg-[#FDFBF6] p-4 text-center">
                  <div>
                    <p className="text-[11px] uppercase tracking-widest font-semibold text-[#181513]/60 mb-1">
                      Pass Located
                    </p>
                    <p className="text-sm font-medium text-[#181513] leading-relaxed">
                      Profile found: <span className="font-semibold text-[#B33925]">{foundProfile.name}</span> ({foundProfile.grade})
                    </p>
                    <p className="text-xs font-mono text-[#181513]/70 mt-1">
                      ID: {foundProfile.candidateId}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleContinueFoundProfile}
                    disabled={isLookingUp}
                    className="group w-full px-6 py-3.5 rounded-lg text-xs uppercase tracking-widest font-bold bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D] transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    <span>{isLookingUp ? 'Entering...' : 'Continue to KalāKathā'}</span>
                    <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFoundProfile(null);
                      setLookupError(null);
                    }}
                    className="w-full text-center text-xs uppercase tracking-widest font-semibold text-[#181513]/60 hover:text-[#B33925] transition-colors cursor-pointer py-1"
                  >
                    Look up a different pass
                  </button>
                </div>
              ) : (
                <form onSubmit={handleLookupNameAndGrade} className="space-y-4">
                  <div>
                    <label htmlFor="lookup-name" className={labelClass}>
                      Full Name
                    </label>
                    <input
                      id="lookup-name"
                      type="text"
                      value={lookupName}
                      onChange={(e) => {
                        setLookupName(e.target.value);
                        if (lookupError) setLookupError(null);
                      }}
                      placeholder="e.g., Bhopa Rathore"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label id="lookup-grade-label" htmlFor="lookup-grade" className={labelClass}>
                      Grade / Role
                    </label>
                    <CustomSelect
                      id="lookup-grade"
                      value={lookupGrade}
                      onChange={setLookupGrade}
                      options={ROLES}
                      ariaLabelledBy="lookup-grade-label"
                    />
                  </div>

                  {lookupError && (
                    <p className="text-xs text-[#B33925] font-medium leading-relaxed">
                      {lookupError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isLookingUp}
                    className="group w-full px-6 py-3.5 rounded-lg text-xs uppercase tracking-widest font-bold bg-[#FAF6EE] border border-[#B33925] text-[#B33925] hover:bg-[#B33925] hover:text-[#FAF6EE] transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    <span>{isLookingUp ? 'Searching...' : 'Find & Login'}</span>
                    <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                  </button>
                </form>
              )}
            </div>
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
