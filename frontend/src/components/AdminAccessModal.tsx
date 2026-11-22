import React, { useEffect, useRef, useState } from 'react';
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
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
import { ADMIN_BOOTSTRAP_EMAILS, useUser } from '../context/UserContext';
import { AuthProviderType, UserProfile } from '../types';
import { useModalBackdropLock } from '../utils/adminSettings';
import { logUserLogin, logUserRegistered } from '../lib/telemetry';
import {
  ArrowRight,
  CloseX,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MudraVerified,
} from './ArchivalIcons';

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
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in popup was closed before completing.';
    case 'auth/popup-blocked':
      return 'Browser blocked the Google sign-in popup. Please allow popups and try again.';
    case 'auth/missing-initial-state':
    case 'auth/operation-not-supported-in-this-environment':
      clearStaleFirebaseRedirectState();
      clearPendingOAuthRedirect();
      return 'Google Sign-In could not restore its session state in this WebView. Temporary redirect cache has been reset; please retry or sign in with Curator Email and Password below.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to Firebase Authentication.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment before trying again.';
    default:
      return typeof errObj.message === 'string'
        ? errObj.message
        : 'Unable to verify curator credentials right now.';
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
    const normalizedEmail = (fbUser.email || '').trim().toLowerCase();
    const isVerifiedBootstrapOwner =
      fbUser.emailVerified === true && ADMIN_BOOTSTRAP_EMAILS.has(normalizedEmail);

    const userRef = doc(db, 'users', fbUser.uid);
    const snap = await getDoc(userRef);

    if (snap.exists()) {
      const data = snap.data();
      const isAdmin = data.role === 'admin' || isVerifiedBootstrapOwner;

      if (!isAdmin) {
        setError(
          `Signed in as ${fbUser.email || fbUser.uid}, which does not hold Curator Admin privileges in Cloud Firestore.`
        );
        return;
      }

      const updateFields: Record<string, unknown> = {
        lastActive: serverTimestamp(),
      };
      if (data.role !== 'admin') {
        updateFields.role = 'admin';
        updateFields.updatedBy = fbUser.uid;
      }
      await updateDoc(userRef, updateFields).catch(() => {});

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

    if (isVerifiedBootstrapOwner) {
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
      'This Firebase account does not have an active Curator Admin profile in Cloud Firestore.'
    );
  };

  const handleGoogleAdminSignIn = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await ensureAuthPersistence();
      clearStaleFirebaseRedirectState();

      if (isPopupUnsupportedWebView()) {
        markPendingOAuthRedirect('admin');
        await signInWithRedirect(auth, googleProvider);
        return;
      }

      try {
        const result = await signInWithPopup(auth, googleProvider);
        await verifyAndEnterAdmin(result.user, 'google');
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
          markPendingOAuthRedirect('admin');
          await signInWithRedirect(auth, googleProvider);
          return;
        }
        throw popupErr;
      }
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
      setError('Please enter your curator email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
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

  const surface = isDark
    ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]'
    : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]';

  const inputClass = isDark
    ? 'w-full px-4 py-2.5 rounded-lg border border-[#3A332C] bg-[#1E1B18] text-[#EDE5D8] text-sm placeholder:text-[#EDE5D8]/35 focus:outline-none focus:border-[#EBB146] focus:ring-2 focus:ring-[#EBB146]/20 transition-colors'
    : 'w-full px-4 py-2.5 rounded-lg border border-[#E0D7C7] bg-[#FDFBF6] text-[#181513] text-sm placeholder:text-[#181513]/40 focus:outline-none focus:border-[#B33925] focus:ring-2 focus:ring-[#B33925]/15 transition-colors';

  const primaryBtnClass = isDark
    ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#F2BE5E]'
    : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D]';

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div
        onClick={() => {
          if (!isBackdropLocked && !isSubmitting) onClose();
        }}
        className={`absolute inset-0 bg-black/60 backdrop-blur-[2px] animate-fade-in ${
          isBackdropLocked || isSubmitting ? 'cursor-not-allowed' : 'cursor-pointer'
        }`}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-access-title"
        className={`relative w-[92vw] max-w-md max-h-[88vh] overflow-y-auto rounded-2xl border p-6 sm:p-8 shadow-2xl animate-fade-in ${surface} ${
          isDark ? 'sanctum-grain' : 'parchment-grain'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Close curator sign-in modal"
          className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center hover:bg-current/10 transition-colors cursor-pointer disabled:opacity-40"
        >
          <CloseX size={18} />
        </button>

        <div className="flex flex-col items-center text-center mb-6">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center border mb-4 shadow-sm ${
              isDark
                ? 'bg-[#221F1C] border-[#EBB146]/40 text-[#EBB146]'
                : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#B33925]'
            }`}
          >
            <MudraVerified size={28} />
          </div>
          <h2 id="admin-access-title" className="font-serif text-2xl font-normal mb-1">
            Curatorial Governance Portal
          </h2>
          <p className="text-xs leading-relaxed opacity-75 max-w-xs">
            Sign in with an authorized Curator Admin account to read and manage live Cloud Firestore telemetry.
          </p>
        </div>

        {currentUser && !currentUser.isGuest && currentUser.role !== 'admin' && (
          <div
            className={`mb-4 px-3.5 py-2.5 rounded-lg border text-xs ${
              isDark
                ? 'bg-[#221F1C] border-[#3A332C] text-[#EDE5D8]/80'
                : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#181513]/80'
            }`}
          >
            Active session: <span className="font-semibold">{currentUser.email || currentUser.name}</span> (Explorer). Switch to an authorized Curator account below.
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleAdminSignIn}
          disabled={isSubmitting}
          className={`w-full py-3 px-4 rounded-xl border text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-50 ${
            isDark
              ? 'border-[#3A332C] bg-[#1E1B18] hover:bg-[#26221E] text-[#EDE5D8]'
              : 'border-[#E0D7C7] bg-white hover:bg-[#F5EFE4] text-[#181513]'
          }`}
        >
          <OfficialGoogleGLogo />
          <span>{isSubmitting ? 'Verifying Curator Session…' : 'Sign in with Google Curator'}</span>
        </button>

        <div className="relative my-5 flex items-center">
          <div className="grow border-t border-current/15" />
          <span className="px-3 text-[10px] uppercase tracking-widest font-semibold opacity-50">
            or email credentials
          </span>
          <div className="grow border-t border-current/15" />
        </div>

        <form onSubmit={handleEmailAdminSignIn} className="space-y-3.5">
          <div>
            <label
              htmlFor="admin-modal-email"
              className="block text-[11px] uppercase tracking-widest font-semibold opacity-70 mb-1.5"
            >
              Curator Email
            </label>
            <div className="relative">
              <input
                id="admin-modal-email"
                ref={emailInputRef}
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="curator@kalakatha.app"
                className={`${inputClass} pr-10`}
                autoComplete="email"
                disabled={isSubmitting}
              />
              <div className="absolute right-3 top-3 pointer-events-none opacity-45">
                <Mail size={16} />
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-modal-password"
              className="block text-[11px] uppercase tracking-widest font-semibold opacity-70 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="admin-modal-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Enter password"
                className={`${inputClass} pr-10`}
                autoComplete="current-password"
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-2.5 p-0.5 opacity-55 hover:opacity-100 cursor-pointer"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className={`text-xs font-semibold pt-1 ${
                isDark ? 'text-[#E06A55]' : 'text-[#B33925]'
              }`}
            >
              {error}
            </p>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 px-4 py-2.5 rounded-lg text-xs uppercase tracking-widest font-bold border border-current/20 hover:bg-current/5 transition-colors cursor-pointer disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`flex-1 px-4 py-2.5 rounded-lg text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 ${primaryBtnClass}`}
            >
              <Lock size={13} />
              <span>Unlock</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
