import React, { useEffect, useRef, useState } from 'react';
import {
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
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
import { useUser } from '../context/UserContext';
import { isPermanentAdminEmail } from '../lib/permanentAdmins';
import { AuthProviderType, UserProfile } from '../types';
import { useModalBackdropLock } from '../utils/adminSettings';
import { logUserLogin, logUserRegistered } from '../lib/telemetry';
import { CloseX } from './ArchivalIcons';
import { FieldLabel, Notice } from './FormParts';
import { field, iconButton, primaryButton, quietButton } from '../lib/ui';

interface AdminAccessModalProps {
  isDark: boolean;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const OfficialGoogleGLogo: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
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

function splitName(displayName: string | null | undefined, email: string | null | undefined) {
  const clean = (displayName || '').trim();
  if (clean) {
    const parts = clean.split(/\s+/);
    return {
      firstName: parts[0] || 'Curator',
      lastName: parts.slice(1).join(' '),
    };
  }
  const prefix = (email || '').split('@')[0] || 'Curator';
  return {
    firstName: prefix.replace(/[^a-zA-Z0-9]/g, ' ').trim() || 'Curator',
    lastName: '',
  };
}

function mapAuthError(err: unknown): string {
  const errObj =
    typeof err === 'object' && err !== null
      ? (err as { code?: unknown; message?: unknown })
      : {};
  const code = typeof errObj.code === 'string' ? errObj.code : '';
  switch (code) {
    case 'auth/invalid-email':
      return 'This email address doesn’t look right.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'The email or the password is wrong.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'The Google window was closed too early. Try again.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google window. Allow pop-ups for this site and try again.';
    case 'auth/missing-initial-state':
    case 'auth/operation-not-supported-in-this-environment':
      clearStaleFirebaseRedirectState();
      clearPendingOAuthRedirect();
      return 'Google sign-in did not work this time. Try again, or use your email and password.';
    case 'auth/network-request-failed':
      return 'There is no connection. Check your internet and try again.';
    case 'auth/too-many-requests':
      return 'Too many tries. Wait a few minutes and try again.';
    default:
      return typeof errObj.message === 'string'
        ? errObj.message
        : 'Signing in did not work. Try again.';
  }
}

export const AdminAccessModal: React.FC<AdminAccessModalProps> = ({
  isDark,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { currentUser, loginUser, completeUserRegistration } = useUser();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const [isBackdropLocked] = useModalBackdropLock();

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setPassword('');
      const timer = window.setTimeout(() => {
        emailInputRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBackdropLocked && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isBackdropLocked, isSubmitting, onClose]);

  if (!isOpen) return null;

  const verifyAndEnterAdmin = async (
    fbUser: FirebaseUser,
    providerType: 'google' | 'email'
  ) => {
    const isPermanentAdmin = isPermanentAdminEmail(fbUser.email);

    // The database refuses every admin whose email address is not confirmed
    const askToConfirmEmail = async () => {
      await sendEmailVerification(fbUser);
      setError(
        `Admins need a confirmed email address. We have sent a link to ${fbUser.email}. Open it, then log in here again.`
      );
    };

    const userRef = doc(db, 'users', fbUser.uid);
    const snap = await getDoc(userRef);

    if (snap.exists()) {
      const data = snap.data();

      if (data.role !== 'admin' && !isPermanentAdmin) {
        await signOut(auth).catch(() => {});
        setError('This account is not an admin account.');
        return;
      }
      if (!fbUser.emailVerified) {
        await askToConfirmEmail();
        return;
      }

      const updateFields: Record<string, unknown> = {
        lastActive: serverTimestamp(),
      };
      if (data.role !== 'admin') {
        updateFields.role = 'admin';
      }
      await updateDoc(userRef, updateFields).catch((err) =>
        console.warn('[AdminAccessModal] Could not update lastActive/role:', err)
      );

      const { firstName: fallbackFirst, lastName: fallbackLast } = splitName(
        fbUser.displayName,
        fbUser.email
      );

      const hydrated: UserProfile = {
        uid: fbUser.uid,
        explorerId: fbUser.uid,
        firstName: data.firstName || fallbackFirst,
        lastName: data.lastName ?? fallbackLast,
        name: data.name || fbUser.displayName || fbUser.email || 'Curator Admin',
        email: data.email || fbUser.email || '',
        photoURL: data.photoURL || fbUser.photoURL || null,
        authProvider: (data.authProvider as AuthProviderType) || providerType,
        grade: data.grade || 'Educator / Mentor',
        role: 'admin',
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
      };

      await loginUser(hydrated);
      logUserLogin(fbUser.uid, hydrated.name, hydrated.grade).catch(() => {});
      onSuccess();
      return;
    }

    if (isPermanentAdmin && !fbUser.emailVerified) {
      await askToConfirmEmail();
      return;
    }

    if (isPermanentAdmin) {
      const { firstName, lastName } = splitName(fbUser.displayName, fbUser.email);
      const profile = await completeUserRegistration({
        firebaseUser: fbUser,
        firstName,
        lastName,
        grade: 'Educator / Mentor',
        authProvider: providerType,
      });
      logUserRegistered(profile.explorerId, profile.name, profile.grade).catch(() => {});
      onSuccess();
      return;
    }

    setError(
      'This account is not an admin account.'
    );
  };

  const handleGoogleAdminSignIn = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      clearStaleFirebaseRedirectState();

      if (hasNativeAndroidGoogleAuth()) {
        const result = await signInWithGoogleViaAndroidBridge('admin', isDark);
        await verifyAndEnterAdmin(result.user, 'google');
        return;
      }

      if (isAndroidWebView()) {
        setError(
          'Google sign-in does not work in this version of the app. Get the newest app, or use your email and password.'
        );
        return;
      }

      const result = await signInWithPopup(auth, googleProvider);
      await verifyAndEnterAdmin(result.user, 'google');
    } catch (err: unknown) {
      console.error('[AdminAccessModal] Google sign-in error:', err);
      setError(mapAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Enter your email address.');
      return;
    }
    if (!password) {
      setError('Enter your password.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
      await verifyAndEnterAdmin(cred.user, 'email');
    } catch (err: unknown) {
      console.error('[AdminAccessModal] Email sign-in error:', err);
      setError(mapAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-ink/80"
      onClick={() => {
        if (!isBackdropLocked && !isSubmitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-access-title"
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md max-h-[92vh] overflow-y-auto p-6 sm:p-8 text-base rounded-2xl ${
          isDark ? 'bg-night-card text-moon border border-night-line' : 'bg-paper-card text-ink'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="admin-access-title" className="text-3xl">
            Admin sign-in
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close"
            className={`${iconButton(isDark)} -mt-1 -mr-2 shrink-0 disabled:opacity-60`}
          >
            <CloseX size={22} monochrome />
          </button>
        </div>
        <p className="mt-2">Only for the people who run this site.</p>

        {currentUser && !currentUser.isGuest && currentUser.role !== 'admin' && (
          <p className={`mt-5 p-4 rounded-xl break-words ${isDark ? 'bg-night-raised' : 'bg-mist'}`}>
            You are signed in as {currentUser.email || currentUser.name}, which is not an admin
            account.
          </p>
        )}

        <button
          type="button"
          onClick={handleGoogleAdminSignIn}
          disabled={isSubmitting}
          className={`mt-6 w-full ${quietButton(isDark)}`}
        >
          <OfficialGoogleGLogo />
          <span>{isSubmitting ? 'Checking' : 'Continue with Google'}</span>
        </button>

        <form onSubmit={handleEmailAdminSignIn} className="mt-7 space-y-5">
          <div>
            <FieldLabel htmlFor="admin-modal-email">Email</FieldLabel>
            <input
              id="admin-modal-email"
              ref={emailInputRef}
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              className={field(isDark)}
              autoComplete="email"
              disabled={isSubmitting}
            />
          </div>

          <div>
            <FieldLabel htmlFor="admin-modal-password">Password</FieldLabel>
            <input
              id="admin-modal-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              className={field(isDark)}
              autoComplete="current-password"
              disabled={isSubmitting}
            />
            <button
              type="button"
              aria-pressed={showPassword}
              onClick={() => setShowPassword(!showPassword)}
              className="min-h-11 font-semibold underline underline-offset-4 cursor-pointer"
            >
              {showPassword ? 'Hide the password' : 'Show the password'}
            </button>
          </div>

          {error && (
            <Notice isDark={isDark} tone="problem">
              {error}
            </Notice>
          )}

          <button type="submit" disabled={isSubmitting} className={`w-full ${primaryButton(isDark)}`}>
            Log in
          </button>
        </form>
      </div>
    </div>
  );
};
