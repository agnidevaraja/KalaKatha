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

type LookupResult =
  | { status: 'idle' }
  | {
      status: 'exists';
      candidateId: string;
      name: string;
      grade: string;
      data?: any;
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
  const [loginId, setLoginId] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lookupResult, setLookupResult] = useState<LookupResult>({ status: 'idle' });

  const handleCheckNameAndGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = fullName.trim();
    const grade = role.trim();

    if (!name) {
      setCreateError('Please enter your full name.');
      return;
    }

    setCreateError(null);
    setIsLoading(true);

    try {
      // Sanitize name and grade to ensure valid Firestore document paths (no slashes or special characters)
      const cleanName = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
      const cleanGrade = grade.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
      const candidateId = `${cleanName || 'explorer'}_${cleanGrade || 'grade'}`;

      const userDocRef = doc(db, 'users', candidateId);

      // Perform lookup with 3.5s timeout protection to prevent hanging in case of network issues
      let docSnap: any = null;
      try {
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Firestore check timeout')), 3500)
        );
        docSnap = await Promise.race([getDoc(userDocRef), timeoutPromise]);
      } catch (queryErr) {
        console.warn('[LoginView] Firestore lookup error or timeout, proceeding with not_found state:', queryErr);
      }

      if (docSnap && docSnap.exists()) {
        setLookupResult({
          status: 'exists',
          candidateId,
          name,
          grade,
          data: docSnap.data(),
        });
      } else {
        setLookupResult({
          status: 'not_found',
          candidateId,
          name,
          grade,
        });
      }
    } catch (err: any) {
      console.error('[LoginView] Error in handleCheckNameAndGrade:', err);
      // Fallback: guaranteed render of not_found confirmation UI so user is never blocked
      const cleanName = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
      const cleanGrade = grade.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
      const candidateId = `${cleanName || 'explorer'}_${cleanGrade || 'grade'}`;
      setLookupResult({
        status: 'not_found',
        candidateId,
        name,
        grade,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmExistingUser = async () => {
    if (lookupResult.status !== 'exists') return;
    setIsLoading(true);
    setCreateError(null);

    const { candidateId, name, grade, data } = lookupResult;
    try {
      const userDocRef = doc(db, 'users', candidateId);
      await updateDoc(userDocRef, {
        lastActive: serverTimestamp(),
      }).catch((updateErr) => {
        console.warn('[LoginView] Silent warning on lastActive update:', updateErr);
      });
    } catch (err) {
      console.warn('[LoginView] Update error:', err);
    }

    const userProfile: UserProfile = {
      explorerId: candidateId,
      name: data?.name || name,
      grade: data?.grade || grade,
      motifsExplored: data?.motifsExplored || [],
      quizzes: data?.quizzes || {},
      feedbackSubmitted: !!data?.feedbackSubmitted,
    };
    localStorage.setItem('kalakatha_explorer_id', candidateId);
    setIsLoading(false);
    onEnter(userProfile);
  };

  const handleCreateNewUser = async () => {
    if (lookupResult.status !== 'not_found') return;
    setIsLoading(true);
    setCreateError(null);

    const { candidateId, name, grade } = lookupResult;
    try {
      const userDocRef = doc(db, 'users', candidateId);
      await setDoc(userDocRef, {
        explorerId: candidateId,
        name: name,
        grade: grade,
        createdAt: serverTimestamp(),
        lastActive: serverTimestamp(),
        motifsExplored: [],
        quizzes: {},
      }).catch((setErr) => {
        console.warn('[LoginView] Silent warning on setDoc:', setErr);
      });
    } catch (err) {
      console.warn('[LoginView] SetDoc error:', err);
    }

    const userProfile: UserProfile = {
      explorerId: candidateId,
      name,
      grade,
      motifsExplored: [],
      quizzes: {},
      feedbackSubmitted: false,
    };
    localStorage.setItem('kalakatha_explorer_id', candidateId);
    setIsLoading(false);
    onEnter(userProfile);
  };

  const handleResetForm = () => {
    setFullName('');
    setRole('Grade 10');
    setLookupResult({ status: 'idle' });
    setCreateError(null);
  };

  const handleEditDetails = () => {
    setLookupResult({ status: 'idle' });
    setCreateError(null);
  };

  const handleLoginWithId = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedId = loginId.trim().toLowerCase();

    if (!normalizedId) {
      setLoginError('Please enter your Login ID.');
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
        });
        const data = docSnap.data();
        const userProfile: UserProfile = {
          explorerId: normalizedId,
          name: data.name || normalizedId,
          grade: data.grade || 'Explorer',
          motifsExplored: data.motifsExplored || [],
          quizzes: data.quizzes || {},
        };
        localStorage.setItem('kalakatha_explorer_id', normalizedId);
        onEnter(userProfile);
      } else {
        setLoginError('Login ID not found. Please check spelling or create a new account.');
      }
    } catch (err: any) {
      console.error('Error logging in with Firestore:', err);
      setLoginError('Unable to connect to service. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const tabClass = (active: boolean) =>
    `flex-1 pb-3 text-xs uppercase tracking-widest font-semibold border-b-2 transition-colors cursor-pointer ${
      active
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
          Back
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
                setLookupResult({ status: 'idle' });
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
                setLookupResult({ status: 'idle' });
                setLoginError(null);
                setCreateError(null);
              }}
              className={tabClass(tab === 'login')}
            >
              Login with ID
            </button>
          </div>

          {tab === 'create' ? (
            lookupResult.status === 'exists' ? (
              <div className="space-y-5 animate-fade-in" key="verify-exists">
                <div className="rounded-xl border border-[#E0D7C7] bg-[#FDFBF6] p-4 text-center">
                  <p className="text-sm font-medium text-[#181513] leading-relaxed">
                    Profile found for <span className="font-semibold text-[#B33925]">{lookupResult.name}</span> ({lookupResult.grade}) — ID:{' '}
                    <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-[#FAF6EE] border border-[#E0D7C7]">
                      {lookupResult.candidateId}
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
            ) : lookupResult.status === 'not_found' ? (
              <div className="space-y-5 animate-fade-in" key="verify-not-found">
                <div className="rounded-xl border border-[#E0D7C7] bg-[#FDFBF6] p-4 text-center">
                  <p className="text-sm font-medium text-[#181513] leading-relaxed">
                    No profile found for <span className="font-semibold">{lookupResult.name}</span> in {lookupResult.grade}.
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
                <label htmlFor="login-id" className={labelClass}>Login ID</label>
                <input
                  id="login-id"
                  type="text"
                  value={loginId}
                  onChange={(e) => {
                    setLoginId(e.target.value);
                    if (loginError) setLoginError(null);
                  }}
                  placeholder="e.g., bhopa_grade_10"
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
        </div>
      </div>
    </div>
  );
};
