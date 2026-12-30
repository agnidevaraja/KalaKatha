import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft } from '../components/ArchivalIcons';
import { CustomSelect } from '../components/CustomSelect';
import { FieldLabel, Notice } from '../components/FormParts';
import { field, primaryButton, quietButton } from '../lib/ui';
import { pageArt } from '../lib/smallArt';
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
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
  googleProvider,
  isAndroidWebView,
} from '../lib/firebase';
import {
  hasNativeAndroidGoogleAuth,
  signInWithGoogleViaAndroidBridge,
} from '../lib/androidBridge';
import { UserProfile } from '../types';
import { GRADE_ROLE_OPTIONS } from '../data/formOptions';
import { logUserRegistered, logUserLogin } from '../lib/telemetry';
import { useUser } from '../context/UserContext';
import { usesPassword } from '../services/accountService';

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

const MIN_PASSWORD_LENGTH = 8;

const GOOGLE_LOGIN_FAILED =
  'Google login did not work this time. Please tap "Log in with Google" again, use your email and password, or tap "Log in as Guest" below.';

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
      return 'This account has been switched off.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'The email or the password is not right. Please try again, or create an account.';
    case 'auth/email-already-in-use':
      return 'There is already an account with this email. Please log in instead.';
    case 'auth/weak-password':
      return `The password needs at least ${MIN_PASSWORD_LENGTH} characters.`;
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'The Google window was closed too early. Please try again.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google window. Please allow pop-ups for this website and try again.';
    case 'auth/missing-initial-state':
    case 'auth/operation-not-supported-in-this-environment':
      clearStaleFirebaseRedirectState();
      clearPendingOAuthRedirect();
      return GOOGLE_LOGIN_FAILED;
    case 'auth/network-request-failed':
      return 'There is no connection. Please check your internet.';
    case 'auth/too-many-requests':
      return 'That was tried too many times. Please wait a little and try again.';
    default:
      return typeof error.message === 'string' && !code.startsWith('auth/')
        ? error.message
        : 'You could not be logged in just now. Please try again.';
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
  const [resetSentTo, setResetSentTo] = useState<string | null>(null);

  // Surface any OAuth redirect error recovered on boot by UserContext
  useEffect(() => {
    if (authError) {
      setErrorMsg(GOOGLE_LOGIN_FAILED);
    } else {
      // App clears the error when nobody was logging in, so the message goes as well
      setErrorMsg((message) => (message === GOOGLE_LOGIN_FAILED ? null : message));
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
      clearStaleFirebaseRedirectState();

      let fbUser: FirebaseUser;
      if (hasNativeAndroidGoogleAuth()) {
        // Android APK wrapper: launch system Chrome/browser OAuth bridge & return via kalakatha://oauth-callback
        const result = await signInWithGoogleViaAndroidBridge('login', isDark);
        fbUser = result.user;
      } else if (isAndroidWebView()) {
        // Legacy embedded WebView without the native bridge: Google blocks embedded WebView OAuth
        setErrorMsg(
          'Google login does not work in this version of the app. Please get the newest Android app from the first screen, open the website in Chrome, use your email and password, or go on as a guest below.'
        );
        return;
      } else {
        // Desktop & Mobile Web: invoke signInWithPopup immediately without pre-popup await to preserve user gesture
        const result = await signInWithPopup(auth, googleProvider);
        fbUser = result.user;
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
      setErrorMsg('That took too long. Please log in with Google again.');
      setCreateStep('choose');
      return;
    }

    const cleanFirst = googleFirstName.trim();
    if (!cleanFirst) {
      setErrorMsg('Please enter your first name.');
      return;
    }

    if (!googleGrade || !GRADE_ROLE_OPTIONS.includes(googleGrade)) {
      setErrorMsg('Please choose your grade or role.');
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
        authProvider: usesPassword(targetFbUser) ? 'email' : 'google',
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

  // Never says whether an account with this email exists
  const handleForgotPassword = async () => {
    const cleanEmail = loginEmail.trim();
    if (!cleanEmail) {
      setErrorMsg('Please enter your email address first. Then we can send you a link.');
      return;
    }
    setErrorMsg(null);
    setIsLoading(true);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setResetSentTo(cleanEmail);
    } catch (err: unknown) {
      const code = (err as { code?: string }).code;
      if (code === 'auth/user-not-found') setResetSentTo(cleanEmail);
      else setErrorMsg(mapFirebaseAuthError(err));
    } finally {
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
      setErrorMsg('Please enter your first name, up to 50 letters.');
      return;
    }
    if (cleanLast.length > 50) {
      setErrorMsg('The last name can have up to 50 letters.');
      return;
    }
    if (!grade || !GRADE_ROLE_OPTIONS.includes(grade)) {
      setErrorMsg('Please choose your grade or role.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (regPassword.length < MIN_PASSWORD_LENGTH) {
      setErrorMsg(`The password needs at least ${MIN_PASSWORD_LENGTH} characters.`);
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

  const isFinishing = mode === 'create' && createStep === 'google_grade';
  const heading = isFinishing
    ? 'Almost Done'
    : mode === 'login'
      ? 'Enter KalāKathā'
      : 'Create Your Account';
  const input = field(isDark);
  const wide = `w-full ${primaryButton(isDark)}`;
  const wideQuiet = `w-full ${quietButton(isDark)}`;
  const linkButton =
    'min-h-11 font-semibold underline underline-offset-4 cursor-pointer disabled:opacity-60';
  const clearError = () => {
    if (errorMsg) setErrorMsg(null);
  };

  return (
    <div
      className={`min-h-dvh w-full grid lg:grid-cols-2 ${
        isDark ? 'bg-night text-moon' : 'bg-paper text-ink'
      }`}
    >
      <div className="px-4 sm:px-10 py-6 sm:py-10 flex flex-col">
        <button
          type="button"
          onClick={onBack}
          className="self-start min-h-11 inline-flex items-center gap-2 text-base font-medium cursor-pointer underline-offset-[6px] hover:underline"
        >
          <ArrowLeft size={18} monochrome />
          <span>Back to Cover</span>
        </button>

        <div className="w-full max-w-md mx-auto my-auto py-8 text-base">
          <h1 className="text-4xl sm:text-5xl">{heading}</h1>
          <p className="mt-3">
            {isFinishing
              ? 'Choose your grade or role to finish your KalāKathā profile.'
              : mode === 'login'
                ? 'Log in with Google or with your email, and carry on where you stopped.'
                : 'With an account you can save the motifs you find, earn seals, and share your own work.'}
          </p>

          {errorMsg && (
            <div className="mt-6">
              <Notice isDark={isDark} tone="problem">
                {errorMsg}
              </Notice>
            </div>
          )}

          {resetSentTo && (
            <div className="mt-6">
              <Notice isDark={isDark} tone="done" onDismiss={() => setResetSentTo(null)}>
                If there is an account for {resetSentTo}, we have sent an email with a link to choose a new password. Please look in the spam folder too.
              </Notice>
            </div>
          )}

          {!isFinishing && !(mode === 'create' && createStep === 'email_form') && (
            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={isLoading}
              className={`mt-7 ${wideQuiet}`}
            >
              <OfficialGoogleGLogo className="w-5 h-5 shrink-0" />
              <span>{isLoading ? 'Connecting…' : mode === 'login' ? 'Log in with Google' : 'Create with Google'}</span>
            </button>
          )}

          {mode === 'login' && (
            <form onSubmit={handleEmailLogin} className="mt-8 space-y-5">
              <div>
                <FieldLabel htmlFor="login-email">Email</FieldLabel>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={loginEmail}
                  placeholder="explorer@example.com"
                  onChange={(e) => {
                    setLoginEmail(e.target.value);
                    clearError();
                  }}
                  className={input}
                  required
                />
              </div>
              <div>
                <FieldLabel htmlFor="login-password">Password</FieldLabel>
                <input
                  id="login-password"
                  type={showLoginPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={loginPassword}
                  placeholder="Enter your password"
                  onChange={(e) => {
                    setLoginPassword(e.target.value);
                    clearError();
                  }}
                  className={input}
                  required
                />
                <div className="flex flex-wrap gap-x-6">
                  <button
                    type="button"
                    aria-pressed={showLoginPassword}
                    onClick={() => setShowLoginPassword((s) => !s)}
                    className={linkButton}
                  >
                    {showLoginPassword ? 'Hide password' : 'Show password'}
                  </button>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    disabled={isLoading}
                    className={linkButton}
                  >
                    Forgot your password?
                  </button>
                </div>
              </div>
              <button type="submit" disabled={isLoading} className={wide}>
                {isLoading ? 'Logging in…' : 'Log In'}
              </button>
              <p>
                New to KalāKathā?{' '}
                <button type="button" onClick={() => switchMode('create')} className={linkButton}>
                  Create an Account
                </button>
              </p>
            </form>
          )}

          {mode === 'create' && createStep === 'choose' && (
            <div className="mt-3 space-y-5">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setCreateStep('email_form');
                }}
                disabled={isLoading}
                className={wide}
              >
                Create with Email
              </button>
              <p>
                Already have an account?{' '}
                <button type="button" onClick={() => switchMode('login')} className={linkButton}>
                  Log In
                </button>
              </p>
            </div>
          )}

          {isFinishing && pendingGoogleUser && (
            <form onSubmit={handleCompleteGoogleRegistration} className="mt-7 space-y-5">
              <p className={`p-4 rounded-xl break-words ${isDark ? 'bg-night-card' : 'bg-mist'}`}>
                Signed in{usesPassword(pendingGoogleUser) ? '' : ' with Google'} as {pendingGoogleUser.email}
              </p>
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <FieldLabel htmlFor="google-first-name">First Name</FieldLabel>
                  <input
                    id="google-first-name"
                    type="text"
                    value={googleFirstName}
                    onChange={(e) => {
                      setGoogleFirstName(e.target.value);
                      clearError();
                    }}
                    className={input}
                    required
                  />
                </div>
                <div>
                  <FieldLabel htmlFor="google-last-name">Last Name</FieldLabel>
                  <input
                    id="google-last-name"
                    type="text"
                    maxLength={50}
                    value={googleLastName}
                    onChange={(e) => setGoogleLastName(e.target.value)}
                    placeholder="Optional"
                    className={input}
                  />
                </div>
              </div>
              <div>
                <FieldLabel htmlFor="google-grade">Grade or role</FieldLabel>
                <CustomSelect
                  id="google-grade"
                  value={googleGrade}
                  onChange={setGoogleGrade}
                  options={GRADE_ROLE_OPTIONS}
                  isDark={isDark}
                />
              </div>
              <button type="submit" disabled={isLoading} className={wide}>
                {isLoading ? 'Creating your account…' : 'Create my account'}
              </button>
              <button
                type="button"
                onClick={handleUseDifferentGoogleAccount}
                disabled={isLoading}
                className={linkButton}
              >
                Use a different account
              </button>
            </form>
          )}

          {mode === 'create' && createStep === 'email_form' && (
            <form onSubmit={handleEmailCreate} className="mt-7 space-y-5">
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <FieldLabel htmlFor="reg-first-name">First Name</FieldLabel>
                  <input
                    id="reg-first-name"
                    type="text"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      clearError();
                    }}
                    className={input}
                    required
                  />
                </div>
                <div>
                  <FieldLabel htmlFor="reg-last-name">Last Name</FieldLabel>
                  <input
                    id="reg-last-name"
                    type="text"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Optional"
                    className={input}
                  />
                </div>
              </div>
              <div>
                <FieldLabel htmlFor="reg-grade">Grade or role</FieldLabel>
                <CustomSelect
                  id="reg-grade"
                  value={grade}
                  onChange={setGrade}
                  options={GRADE_ROLE_OPTIONS}
                  isDark={isDark}
                />
              </div>
              <div>
                <FieldLabel htmlFor="reg-email">Email</FieldLabel>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={regEmail}
                  onChange={(e) => {
                    setRegEmail(e.target.value);
                    clearError();
                  }}
                  className={input}
                  required
                />
              </div>
              <div>
                <FieldLabel htmlFor="reg-password" hint={`At least ${MIN_PASSWORD_LENGTH} characters`}>
                  Password
                </FieldLabel>
                <input
                  id="reg-password"
                  type={showRegPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={regPassword}
                  onChange={(e) => {
                    setRegPassword(e.target.value);
                    clearError();
                  }}
                  className={input}
                  minLength={MIN_PASSWORD_LENGTH}
                  required
                />
                <button
                  type="button"
                  aria-pressed={showRegPassword}
                  onClick={() => setShowRegPassword((s) => !s)}
                  className={linkButton}
                >
                  {showRegPassword ? 'Hide password' : 'Show password'}
                </button>
              </div>
              <button type="submit" disabled={isLoading} className={wide}>
                {isLoading ? 'Creating your account…' : 'Create my account'}
              </button>
              <div className="flex flex-wrap gap-x-6">
                <button
                  type="button"
                  onClick={() => {
                    setCreateStep('choose');
                    setErrorMsg(null);
                  }}
                  className={linkButton}
                >
                  Other ways to sign up
                </button>
                <button type="button" onClick={() => switchMode('login')} className={linkButton}>
                  Log In
                </button>
              </div>
            </form>
          )}

          <div className={`mt-10 p-5 rounded-2xl overflow-hidden ${isDark ? 'bg-night-card' : 'bg-mist'}`}>
            <p>You can also look around without an account.</p>
            <button
              type="button"
              onClick={handleGuestLogin}
              disabled={isLoading}
              className={`mt-4 ${primaryButton(isDark)}`}
            >
              Log in as Guest
            </button>
          </div>
        </div>
      </div>

      <img
        src={pageArt('/images/madhubani/mayur.jpg')}
        alt="Madhubani painting of a peacock with its tail open"
        className="hidden lg:block w-[calc(100%-1.5rem)] h-[calc(100dvh-3rem)] my-6 mr-6 rounded-[2rem] sticky top-6 object-cover object-[30%_50%]"
      />
    </div>
  );
};
