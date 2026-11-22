import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowLeft, Eye, EyeOff, Mail, CheckCircle } from '../components/ArchivalIcons';
import {
  signInWithPopup,
  signInWithRedirect,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import {
  auth,
  clearPendingOAuthRedirect,
  clearStaleFirebaseRedirectState,
  db,
  ensureAuthPersistence,
  googleProvider,
  isAndroidWebView,
  isPopupUnsupportedWebView,
  markPendingOAuthRedirect,
} from '../lib/firebase';
import { UserProfile } from '../types';
import { CustomSelect } from '../components/CustomSelect';
import { GRADE_ROLE_OPTIONS } from '../data/formOptions';
import { logUserRegistered, logUserLogin } from '../lib/telemetry';
import { useUser } from '../context/UserContext';

interface LoginViewProps {
  onEnter: (user: UserProfile) => void;
  onBack: () => void;
  isDark?: boolean;
}

type AuthMode = 'login' | 'create';
type CreateStep = 'choose' | 'email_form' | 'google_grade';

const OfficialGoogleGLogo: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

function splitDisplayName(displayName: string | null | undefined, email: string | null | undefined): {
  firstName: string;
  lastName: string;
} {
  const clean = (displayName || '').trim();
  if (clean) {
    const parts = clean.split(/\s+/);
    return {
      firstName: parts[0] || 'Explorer',
      lastName: parts.slice(1).join(' '),
    };
  }
  const emailPrefix = (email || '').split('@')[0] || 'Explorer';
  return {
    firstName: emailPrefix.replace(/[^a-zA-Z0-9]/g, ' ').trim() || 'Explorer',
    lastName: '',
  };
}

function mapFirebaseAuthError(err: unknown): string {
  const error =
    typeof err === 'object' && err !== null
      ? (err as { code?: unknown; message?: unknown })
      : {};
  const code = typeof error.code === 'string' ? error.code : '';
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-disabled':
      return 'This explorer account has been disabled.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please verify your credentials or create an account.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try logging in instead.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in window was closed before finishing. Please try again.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser. Please allow popups for this site and try again.';
    case 'auth/missing-initial-state':
    case 'auth/operation-not-supported-in-this-environment':
      clearStaleFirebaseRedirectState();
      clearPendingOAuthRedirect();
      return 'Google Sign-In could not restore its browser session state inside this WebView. We have reset the temporary login cache. Please tap "Log in with Google" to try again, use Email and Password, or tap "Log in as Guest" below.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to Firebase Authentication. Please check your connection.';
    case 'auth/too-many-requests':
      return 'Too many unsuccessful attempts. Please wait a moment before trying again.';
    default:
      return typeof error.message === 'string'
        ? error.message
        : 'Unable to authenticate right now. Please try again.';
  }
}

export const LoginView: React.FC<LoginViewProps> = ({ onEnter, onBack, isDark = false }) => {
  const {
    currentUser,
    firebaseUser,
    needsProfileCompletion,
    isLoading: isUserLoading,
    authError,
    clearAuthError,
    completeUserRegistration,
    enterGuestMode,
  } = useUser();

  const manualAuthInProgressRef = useRef(false);
  const hasEnteredPortalRef = useRef(false);

  const [mode, setMode] = useState<AuthMode>('login');
  const [createStep, setCreateStep] = useState<CreateStep>('choose');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Surface any OAuth redirect error recovered on boot by UserContext
  useEffect(() => {
    if (authError) {
      setErrorMsg(authError);
    }
  }, [authError]);

  // Email Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Email Registration state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [grade, setGrade] = useState('Grade 10');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Google Pending Registration state (when users/{uid} does not exist yet)
  const [pendingGoogleUser, setPendingGoogleUser] = useState<FirebaseUser | null>(null);
  const [googleGrade, setGoogleGrade] = useState('Grade 10');
  const [googleFirstName, setGoogleFirstName] = useState('');
  const [googleLastName, setGoogleLastName] = useState('');

  // If Firebase Auth already has a signed-in user without a Firestore users/{uid} profile, transition to 1-step Grade screen
  useEffect(() => {
    if (firebaseUser && needsProfileCompletion && !pendingGoogleUser) {
      const { firstName: fn, lastName: ln } = splitDisplayName(
        firebaseUser.displayName,
        firebaseUser.email
      );
      setPendingGoogleUser(firebaseUser);
      setGoogleFirstName(fn);
      setGoogleLastName(ln);
      setMode('create');
      setCreateStep('google_grade');
    }
  }, [firebaseUser, needsProfileCompletion, pendingGoogleUser]);

  // If an already-authenticated user reaches LoginView (e.g. while auth state finished hydrating), enter smoothly
  useEffect(() => {
    if (
      !isUserLoading &&
      firebaseUser &&
      currentUser &&
      !currentUser.isGuest &&
      !needsProfileCompletion &&
      !manualAuthInProgressRef.current &&
      !hasEnteredPortalRef.current
    ) {
      hasEnteredPortalRef.current = true;
      onEnter(currentUser);
    }
  }, [isUserLoading, firebaseUser, currentUser, needsProfileCompletion, onEnter]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    if (nextMode === 'create' && createStep !== 'google_grade') {
      setCreateStep('choose');
    }
    setErrorMsg(null);
    clearAuthError();
  };

  // Immediate Guest Mode (local-only, zero Firestore account created)
  const handleGuestLogin = () => {
    clearAuthError();
    hasEnteredPortalRef.current = true;
    const guestProfile = enterGuestMode();
    onEnter(guestProfile);
  };

  // Handle Google Auth (shared between "Log in with Google" and "Create with Google")
  const handleGoogleAuth = async () => {
    setErrorMsg(null);
    clearAuthError();
    setIsLoading(true);
    manualAuthInProgressRef.current = true;
    try {
      await ensureAuthPersistence();
      clearStaleFirebaseRedirectState();

      // In legacy/single-window Android WebViews where window.open hijacks the main view
      // without window.opener, use signInWithRedirect + getRedirectResult on boot.
      if (isPopupUnsupportedWebView()) {
        markPendingOAuthRedirect('login');
        await signInWithRedirect(auth, googleProvider);
        return;
      }

      let fbUser: FirebaseUser;
      try {
        const result = await signInWithPopup(auth, googleProvider);
        fbUser = result.user;
      } catch (popupErr: unknown) {
        const errCode =
          typeof popupErr === 'object' && popupErr !== null && 'code' in popupErr
            ? String((popupErr as { code?: unknown }).code || '')
            : '';
        if (
          errCode === 'auth/operation-not-supported-in-this-environment' ||
          (isAndroidWebView() &&
            (errCode === 'auth/popup-blocked' || errCode === 'auth/missing-initial-state'))
        ) {
          clearStaleFirebaseRedirectState();
          markPendingOAuthRedirect('login');
          await signInWithRedirect(auth, googleProvider);
          return;
        }
        throw popupErr;
      }

      const userRef = doc(db, 'users', fbUser.uid);
      const snap = await getDoc(userRef);

      if (snap.exists()) {
        const data = snap.data();
        await updateDoc(userRef, { lastActive: serverTimestamp() }).catch(() => {});
        const hydrated: UserProfile = {
          uid: fbUser.uid,
          explorerId: fbUser.uid,
          firstName: data.firstName || splitDisplayName(fbUser.displayName, fbUser.email).firstName,
          lastName: data.lastName ?? splitDisplayName(fbUser.displayName, fbUser.email).lastName,
          name: data.name || fbUser.displayName || fbUser.email || 'Explorer',
          email: data.email || fbUser.email || '',
          photoURL: data.photoURL || fbUser.photoURL || null,
          authProvider: 'google',
          grade: data.grade || 'Independent Explorer',
          role: data.role || 'explorer',
          motifsExplored: Array.isArray(data.motifsExplored) ? Array.from(new Set(data.motifsExplored)) : [],
          quizzes: data.quizzes && typeof data.quizzes === 'object' && !Array.isArray(data.quizzes) ? data.quizzes : {},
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
        };
        logUserLogin(fbUser.uid, hydrated.name, hydrated.grade).catch(() => {});
        hasEnteredPortalRef.current = true;
        onEnter(hydrated);
      } else {
        // Brand-new Google user -> pre-fill details and prompt 1-step Grade/Role selection
        const { firstName: fn, lastName: ln } = splitDisplayName(fbUser.displayName, fbUser.email);
        setPendingGoogleUser(fbUser);
        setGoogleFirstName(fn);
        setGoogleLastName(ln);
        setGoogleGrade('Grade 10');
        setMode('create');
        setCreateStep('google_grade');
      }
    } catch (err: unknown) {
      console.error('[LoginView] Google auth error:', err);
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      manualAuthInProgressRef.current = false;
      setIsLoading(false);
    }
  };

  // Complete 1-step Grade selection for new Google Sign-In
  const handleCompleteGoogleRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetFbUser = pendingGoogleUser || auth.currentUser;
    if (!targetFbUser) {
      setErrorMsg('Google authentication session expired. Please sign in again.');
      setCreateStep('choose');
      return;
    }

    const cleanFirst = googleFirstName.trim();
    if (!cleanFirst) {
      setErrorMsg('Please confirm your first name.');
      return;
    }

    if (!googleGrade || !GRADE_ROLE_OPTIONS.includes(googleGrade)) {
      setErrorMsg('Please select a valid Grade / Role.');
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);
    manualAuthInProgressRef.current = true;
    try {
      const profile = await completeUserRegistration({
        firebaseUser: targetFbUser,
        firstName: cleanFirst,
        lastName: googleLastName.trim(),
        grade: googleGrade,
        authProvider: 'google',
      });
      logUserRegistered(profile.explorerId, profile.name, profile.grade).catch(() => {});
      hasEnteredPortalRef.current = true;
      onEnter(profile);
    } catch (err: unknown) {
      console.error('[LoginView] Error completing Google registration:', err);
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      manualAuthInProgressRef.current = false;
      setIsLoading(false);
    }
  };

  // Log In with Email & Password
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = loginEmail.trim();
    if (!cleanEmail) {
      setErrorMsg('Please enter your email address.');
      return;
    }
    if (!loginPassword) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);
    manualAuthInProgressRef.current = true;
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, loginPassword);
      const fbUser = cred.user;
      const userRef = doc(db, 'users', fbUser.uid);
      const snap = await getDoc(userRef);

      if (snap.exists()) {
        const data = snap.data();
        await updateDoc(userRef, { lastActive: serverTimestamp() }).catch(() => {});
        const hydrated: UserProfile = {
          uid: fbUser.uid,
          explorerId: fbUser.uid,
          firstName: data.firstName || splitDisplayName(fbUser.displayName, fbUser.email).firstName,
          lastName: data.lastName ?? '',
          name: data.name || fbUser.displayName || cleanEmail,
          email: data.email || fbUser.email || cleanEmail,
          photoURL: data.photoURL || fbUser.photoURL || null,
          authProvider: 'email',
          grade: data.grade || 'Independent Explorer',
          role: data.role || 'explorer',
          motifsExplored: Array.isArray(data.motifsExplored) ? Array.from(new Set(data.motifsExplored)) : [],
          quizzes: data.quizzes && typeof data.quizzes === 'object' && !Array.isArray(data.quizzes) ? data.quizzes : {},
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
        };
        logUserLogin(fbUser.uid, hydrated.name, hydrated.grade).catch(() => {});
        hasEnteredPortalRef.current = true;
        onEnter(hydrated);
      } else {
        // Rare edge case: Auth user exists without a Firestore users/{uid} doc
        const { firstName: fn, lastName: ln } = splitDisplayName(fbUser.displayName, fbUser.email);
        setPendingGoogleUser(fbUser);
        setGoogleFirstName(fn);
        setGoogleLastName(ln);
        setMode('create');
        setCreateStep('google_grade');
      }
    } catch (err: unknown) {
      console.error('[LoginView] Email login error:', err);
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      manualAuthInProgressRef.current = false;
      setIsLoading(false);
    }
  };

  // Create Account with Email & Password
  const handleEmailCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();
    const cleanEmail = regEmail.trim();

    if (!cleanFirst || cleanFirst.length > 50) {
      setErrorMsg('Please enter your first name (max 50 characters).');
      return;
    }
    if (cleanLast.length > 50) {
      setErrorMsg('Last name must be 50 characters or fewer.');
      return;
    }
    if (!grade || !GRADE_ROLE_OPTIONS.includes(grade)) {
      setErrorMsg('Please select a valid Grade / Role.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);
    manualAuthInProgressRef.current = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, regPassword);
      const fullName = `${cleanFirst} ${cleanLast}`.trim();
      await updateProfile(cred.user, { displayName: fullName });

      const profile = await completeUserRegistration({
        firebaseUser: cred.user,
        firstName: cleanFirst,
        lastName: cleanLast,
        grade,
        authProvider: 'email',
      });
      logUserRegistered(profile.explorerId, profile.name, profile.grade).catch(() => {});
      hasEnteredPortalRef.current = true;
      onEnter(profile);
    } catch (err: unknown) {
      console.error('[LoginView] Email registration error:', err);
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      manualAuthInProgressRef.current = false;
      setIsLoading(false);
    }
  };

  const handleUseDifferentGoogleAccount = async () => {
    setIsLoading(true);
    try {
      await signOut(auth);
      setPendingGoogleUser(null);
      setCreateStep('choose');
      setErrorMsg(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Theme tokens aligned with DESIGN.md
  const pageSurface = isDark
    ? 'bg-[#0D0C0B] text-[#EDE5D8] sanctum-grain'
    : 'bg-[#FAF6EE] text-[#181513] parchment-grain';

  const cardSurface = isDark
    ? 'border-[#2C2621] bg-[#181614] shadow-[0_8px_40px_rgba(0,0,0,0.65)]'
    : 'border-[#E0D7C7] bg-[#FAF6EE] shadow-[0_8px_40px_rgba(24,21,19,0.08)]';

  const inputClass = isDark
    ? 'w-full px-4 py-3 rounded-lg border border-[#2C2621] bg-[#141210] text-[#EDE5D8] text-sm placeholder:text-[#EDE5D8]/40 focus:outline-none focus:border-[#EBB146] focus:ring-2 focus:ring-[#EBB146]/20 transition-colors'
    : 'w-full px-4 py-3 rounded-lg border border-[#E0D7C7] bg-[#FDFBF7] text-[#181513] text-sm placeholder:text-[#181513]/40 focus:outline-none focus:border-[#B33925] focus:ring-2 focus:ring-[#B33925]/15 transition-colors';

  const labelClass = `block text-[11px] uppercase tracking-widest font-semibold mb-2 ${
    isDark ? 'text-[#EDE5D8]/70' : 'text-[#181513]/70'
  }`;

  const primaryBtnClass = isDark
    ? 'group w-full px-6 py-3.5 rounded-lg text-xs uppercase tracking-widest font-bold bg-[#EBB146] text-[#0D0C0B] hover:bg-[#F2BE5E] transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm'
    : 'group w-full px-6 py-3.5 rounded-lg text-xs uppercase tracking-widest font-bold bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D] transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm';

  const googleBtnClass = isDark
    ? 'w-full px-5 py-3.5 rounded-lg text-xs uppercase tracking-wider font-bold border border-[#3A332C] bg-[#1E1B18] hover:bg-[#221F1C] hover:border-[#EBB146]/50 text-[#FAF6EE] transition-all cursor-pointer flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm'
    : 'w-full px-5 py-3.5 rounded-lg text-xs uppercase tracking-wider font-bold border border-[#E0D7C7] bg-[#FDFBF7] hover:bg-[#F4EFE5] hover:border-[#B33925]/40 text-[#181513] transition-all cursor-pointer flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed shadow-sm';

  const emailChoiceBtnClass = isDark
    ? 'w-full px-5 py-3.5 rounded-lg text-xs uppercase tracking-wider font-bold border border-[#EBB146]/45 bg-[#141210] hover:bg-[#1E1B18] text-[#EBB146] transition-all cursor-pointer flex items-center justify-center gap-2.5 disabled:opacity-60 disabled:cursor-not-allowed'
    : 'w-full px-5 py-3.5 rounded-lg text-xs uppercase tracking-wider font-bold border border-[#B33925]/45 bg-[#FDFBF7] hover:bg-[#F4EFE5] text-[#B33925] transition-all cursor-pointer flex items-center justify-center gap-2.5 disabled:opacity-60 disabled:cursor-not-allowed';

  const tabClass = (active: boolean) =>
    `flex-1 pb-3 text-xs uppercase tracking-widest font-semibold border-b-2 transition-colors cursor-pointer text-center ${
      active
        ? isDark
          ? 'border-[#EBB146] text-[#FAF6EE]'
          : 'border-[#B33925] text-[#181513]'
        : isDark
        ? 'border-transparent text-[#EDE5D8]/50 hover:text-[#EDE5D8]/80'
        : 'border-transparent text-[#181513]/50 hover:text-[#181513]/80'
    }`;

  const accentLink = isDark
    ? 'text-[#EBB146] hover:text-[#F2BE5E] font-semibold underline-offset-4 hover:underline cursor-pointer'
    : 'text-[#B33925] hover:text-[#C9422D] font-semibold underline-offset-4 hover:underline cursor-pointer';

  const dividerBg = isDark ? 'bg-[#181614]' : 'bg-[#FAF6EE]';
  const dividerLine = isDark ? 'border-[#2C2621]' : 'border-[#E0D7C7]';

  const headingText =
    createStep === 'google_grade' && mode === 'create'
      ? 'Complete Your Pass'
      : mode === 'login'
      ? 'Enter KalāKathā'
      : 'Create Explorer Account';

  const subheadingText =
    createStep === 'google_grade' && mode === 'create'
      ? 'Select your grade or role to finish setting up your KalāKathā profile.'
      : mode === 'login'
      ? 'Sign in with Google or your email credentials to sync your curatorial journey.'
      : 'Join KalāKathā to save motifs, earn Lineage Seals, and contribute to living archives.';

  return (
    <div
      className={`min-h-screen w-full max-w-full overflow-x-hidden flex items-center justify-center px-4 py-10 font-sans selection:bg-[#B33925] selection:text-[#FAF6EE] transition-colors duration-300 ${pageSurface}`}
    >
      <div className="w-full max-w-md animate-fade-in">
        <button
          type="button"
          onClick={onBack}
          className={`mb-5 inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold transition-colors cursor-pointer ${
            isDark ? 'text-[#EDE5D8]/60 hover:text-[#EBB146]' : 'text-[#181513]/60 hover:text-[#B33925]'
          }`}
        >
          <ArrowLeft size={14} />
          <span>Back to Cover</span>
        </button>

        <div className={`rounded-2xl border px-6 sm:px-9 py-8 sm:py-9 ${cardSurface}`}>
          {/* Logo + Heading */}
          <div className="flex flex-col items-center text-center mb-6">
            <div
              className={`w-16 h-16 rounded-xl overflow-hidden border p-0.5 mb-4 flex items-center justify-center shadow-sm ${
                isDark ? 'border-[#EBB146]/40 bg-[#FAF6EE]' : 'border-[#E0D7C7] bg-[#FAF6EE]'
              }`}
            >
              <img src="/logo.png" alt="KalāKathā Logo" className="w-full h-full object-contain rounded-lg" />
            </div>
            <h1
              className={`font-serif text-3xl font-normal tracking-tight mb-2 ${
                isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
              }`}
            >
              {headingText}
            </h1>
            <p className={`text-sm leading-relaxed ${isDark ? 'text-[#EDE5D8]/70' : 'text-[#181513]/70'}`}>
              {subheadingText}
            </p>
          </div>

          {/* Mode Tabs (hidden during 1-step Google Grade completion) */}
          {!(mode === 'create' && createStep === 'google_grade') && (
            <div className={`flex border-b mb-6 ${dividerLine}`} role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={tabClass(mode === 'login')}
              >
                Log In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'create'}
                onClick={() => switchMode('create')}
                className={tabClass(mode === 'create')}
              >
                Create Account
              </button>
            </div>
          )}

          {/* Error Banner */}
          {errorMsg && (
            <div
              role="alert"
              className={`mb-5 px-4 py-3 rounded-lg border text-xs font-medium leading-relaxed ${
                isDark
                  ? 'bg-rose-950/40 border-rose-500/40 text-rose-300'
                  : 'bg-rose-50 border-rose-300 text-[#B33925]'
              }`}
            >
              {errorMsg}
            </div>
          )}

          {/* MODE 1: LOG IN (DEFAULT) */}
          {mode === 'login' && (
            <div className="space-y-5 animate-fade-in" key="auth-login-mode">
              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={isLoading}
                className={googleBtnClass}
              >
                <OfficialGoogleGLogo className="w-5 h-5 shrink-0" />
                <span>{isLoading ? 'Connecting...' : 'Log in with Google'}</span>
              </button>

              <div className="relative text-center my-1">
                <div className="absolute inset-0 flex items-center">
                  <div className={`w-full border-t ${dividerLine}`} />
                </div>
                <div className="relative flex justify-center">
                  <span
                    className={`${dividerBg} px-3 text-[10px] uppercase tracking-[0.2em] font-semibold ${
                      isDark ? 'text-[#EDE5D8]/50' : 'text-[#181513]/50'
                    }`}
                  >
                    OR LOG IN WITH EMAIL
                  </span>
                </div>
              </div>

              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div>
                  <label htmlFor="login-email" className={labelClass}>
                    Email ID
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={loginEmail}
                    onChange={(e) => {
                      setLoginEmail(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="explorer@example.com"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="login-password" className={labelClass}>
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showLoginPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder="Enter your password"
                      className={`${inputClass} pr-11`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((s) => !s)}
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <button type="submit" disabled={isLoading} className={primaryBtnClass}>
                  <span>{isLoading ? 'Signing In...' : 'Log In'}</span>
                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </button>
              </form>

              <p className={`text-center text-xs pt-1 ${isDark ? 'text-[#EDE5D8]/70' : 'text-[#181513]/70'}`}>
                New to KalāKathā?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('create')}
                  className={accentLink}
                >
                  Create an Account
                </button>
              </p>
            </div>
          )}

          {/* MODE 2: CREATE ACCOUNT */}
          {mode === 'create' && createStep === 'choose' && (
            <div className="space-y-4 animate-fade-in" key="auth-create-choose">
              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={isLoading}
                className={googleBtnClass}
              >
                <OfficialGoogleGLogo className="w-5 h-5 shrink-0" />
                <span>{isLoading ? 'Connecting...' : 'Create with Google'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setCreateStep('email_form');
                }}
                disabled={isLoading}
                className={emailChoiceBtnClass}
              >
                <Mail size={16} />
                <span>Create with Email</span>
              </button>

              <p className={`text-center text-xs pt-2 ${isDark ? 'text-[#EDE5D8]/70' : 'text-[#181513]/70'}`}>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className={accentLink}
                >
                  Log In
                </button>
              </p>
            </div>
          )}

          {/* MODE 2A: CREATE WITH GOOGLE -> 1-STEP GRADE / ROLE SELECTOR */}
          {mode === 'create' && createStep === 'google_grade' && pendingGoogleUser && (
            <form onSubmit={handleCompleteGoogleRegistration} className="space-y-4 animate-fade-in" key="auth-google-grade">
              <div
                className={`flex items-center gap-3.5 p-3.5 rounded-xl border ${
                  isDark ? 'bg-[#141210] border-[#2C2621]' : 'bg-[#F4EFE5] border-[#E2DACD]'
                }`}
              >
                {pendingGoogleUser.photoURL ? (
                  <img
                    src={pendingGoogleUser.photoURL}
                    alt={pendingGoogleUser.displayName || 'Google avatar'}
                    className="w-11 h-11 rounded-full object-cover border border-current/15 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center font-serif text-lg shrink-0 ${
                      isDark ? 'bg-[#221F1C] text-[#EBB146]' : 'bg-[#FAF6EE] text-[#B33925]'
                    }`}
                  >
                    {(googleFirstName || 'E').charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-sm font-semibold truncate">
                    <span className="truncate">
                      {`${googleFirstName} ${googleLastName}`.trim() || pendingGoogleUser.email}
                    </span>
                    <CheckCircle size={14} className="text-emerald-500 shrink-0" />
                  </div>
                  <div className="text-xs opacity-65 truncate">{pendingGoogleUser.email}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="google-first-name" className={labelClass}>
                    First Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="google-first-name"
                    type="text"
                    value={googleFirstName}
                    onChange={(e) => {
                      setGoogleFirstName(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="google-last-name" className={labelClass}>
                    Last Name
                  </label>
                  <input
                    id="google-last-name"
                    type="text"
                    value={googleLastName}
                    onChange={(e) => setGoogleLastName(e.target.value)}
                    placeholder="Optional"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label id="google-grade-label" htmlFor="google-grade" className={labelClass}>
                  Grade / Role <span className="text-rose-500">*</span>
                </label>
                <CustomSelect
                  id="google-grade"
                  value={googleGrade}
                  onChange={setGoogleGrade}
                  options={GRADE_ROLE_OPTIONS}
                  isDark={isDark}
                  ariaLabelledBy="google-grade-label"
                />
              </div>

              <button type="submit" disabled={isLoading} className={primaryBtnClass}>
                <span>{isLoading ? 'Creating Profile...' : 'Complete Registration'}</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </button>

              <button
                type="button"
                onClick={handleUseDifferentGoogleAccount}
                disabled={isLoading}
                className={`w-full text-center text-xs uppercase tracking-widest font-semibold py-1.5 transition-colors cursor-pointer ${
                  isDark ? 'text-[#EDE5D8]/55 hover:text-[#EBB146]' : 'text-[#181513]/55 hover:text-[#B33925]'
                }`}
              >
                Use a different account
              </button>
            </form>
          )}

          {/* MODE 2B: CREATE WITH EMAIL FORM */}
          {mode === 'create' && createStep === 'email_form' && (
            <form onSubmit={handleEmailCreate} className="space-y-4 animate-fade-in" key="auth-email-form">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-first-name" className={labelClass}>
                    First Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="reg-first-name"
                    type="text"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="e.g., Bhopa"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="reg-last-name" className={labelClass}>
                    Last Name <span className="opacity-50 normal-case font-normal">(Optional)</span>
                  </label>
                  <input
                    id="reg-last-name"
                    type="text"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="e.g., Rathore"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label id="reg-grade-label" htmlFor="reg-grade" className={labelClass}>
                  Grade / Role <span className="text-rose-500">*</span>
                </label>
                <CustomSelect
                  id="reg-grade"
                  value={grade}
                  onChange={setGrade}
                  options={GRADE_ROLE_OPTIONS}
                  isDark={isDark}
                  ariaLabelledBy="reg-grade-label"
                />
              </div>

              <div>
                <label htmlFor="reg-email" className={labelClass}>
                  Email ID <span className="text-rose-500">*</span>
                </label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={regEmail}
                  onChange={(e) => {
                    setRegEmail(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="explorer@example.com"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label htmlFor="reg-password" className={labelClass}>
                  Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showRegPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={regPassword}
                    onChange={(e) => {
                      setRegPassword(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="Minimum 6 characters"
                    className={`${inputClass} pr-11`}
                    minLength={6}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword((s) => !s)}
                    aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    {showRegPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {regPassword.length > 0 && regPassword.length < 6 && (
                  <p className={`text-[11px] mt-1.5 ${isDark ? 'text-amber-400' : 'text-[#B33925]'}`}>
                    Password needs at least 6 characters ({regPassword.length}/6).
                  </p>
                )}
              </div>

              <button type="submit" disabled={isLoading} className={primaryBtnClass}>
                <span>{isLoading ? 'Creating Account...' : 'Complete Registration'}</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setCreateStep('choose');
                    setErrorMsg(null);
                  }}
                  className={`inline-flex items-center gap-1 font-medium transition-colors cursor-pointer ${
                    isDark ? 'text-[#EDE5D8]/60 hover:text-[#EBB146]' : 'text-[#181513]/60 hover:text-[#B33925]'
                  }`}
                >
                  <ArrowLeft size={12} />
                  <span>All options</span>
                </button>
                <span className={isDark ? 'text-[#EDE5D8]/70' : 'text-[#181513]/70'}>
                  Already have an account?{' '}
                  <button type="button" onClick={() => switchMode('login')} className={accentLink}>
                    Log In
                  </button>
                </span>
              </div>
            </form>
          )}

          {/* Guest Access Divider & Option */}
          <div className="relative text-center my-6">
            <div className="absolute inset-0 flex items-center">
              <div className={`w-full border-t ${dividerLine}`} />
            </div>
            <div className="relative flex justify-center">
              <span
                className={`${dividerBg} px-3 text-[11px] uppercase tracking-wider font-semibold ${
                  isDark ? 'text-[#EDE5D8]/50' : 'text-[#181513]/50'
                }`}
              >
                or explore without an account
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGuestLogin}
            disabled={isLoading}
            className={`group w-full px-6 py-3 rounded-lg text-xs uppercase tracking-widest font-bold border-2 transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 ${
              isDark
                ? 'border-[#3A332C] hover:border-[#EBB146] text-[#EDE5D8] hover:text-[#EBB146] bg-[#141210] hover:bg-[#1E1B18]'
                : 'border-[#181513]/20 hover:border-[#B33925] text-[#181513] hover:text-[#B33925] bg-[#FDFBF7] hover:bg-[#F4EFE5]'
            }`}
          >
            <span>Log in as Guest</span>
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
};
