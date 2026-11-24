import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  GoogleAuthProvider,
  inMemoryPersistence,
  setPersistence,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { ArrowRight, CheckCircle, MudraVerified } from '../components/ArchivalIcons';

type BridgePhase = 'ready' | 'authenticating' | 'completed' | 'error' | 'invalid';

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

function buildAndroidReturnIntentUrl(fragmentParams: URLSearchParams): string {
  const hash = fragmentParams.toString();
  return `intent://oauth-callback#${hash}#Intent;scheme=kalakatha;package=com.kalakatha.app;end`;
}

function buildCustomSchemeReturnUrl(fragmentParams: URLSearchParams): string {
  return `kalakatha://oauth-callback#${fragmentParams.toString()}`;
}

function mapBridgeAuthError(err: unknown): string {
  const errObj =
    typeof err === 'object' && err !== null
      ? (err as { code?: unknown; message?: unknown })
      : {};
  const code = typeof errObj.code === 'string' ? errObj.code : '';
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'The Google sign-in window was closed before completing. Tap below to try again or return to the app.';
    case 'auth/popup-blocked':
      return 'Your browser paused the Google sign-in window. Please allow popups for this site and tap Continue with Google.';
    case 'auth/network-request-failed':
      return 'Network interruption while contacting Google. Please check your connection and try again.';
    default:
      return typeof errObj.message === 'string' && errObj.message
        ? errObj.message
        : 'Unable to complete Google Sign-In right now. Please try again.';
  }
}

export const MobileGoogleAuthBridgeView: React.FC = () => {
  const searchParams = useMemo(() => {
    if (typeof window === 'undefined') return new URLSearchParams();
    return new URLSearchParams(window.location.search);
  }, []);

  const stateToken = (searchParams.get('state') || '').trim();
  const source = searchParams.get('source') === 'admin' ? 'admin' : 'login';
  const isDark = searchParams.get('theme') === 'dark';

  const [phase, setPhase] = useState<BridgePhase>(stateToken ? 'ready' : 'invalid');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [verifiedEmail, setVerifiedEmail] = useState<string>('');
  const [returnHref, setReturnHref] = useState<string>('');
  const [customSchemeHref, setCustomSchemeHref] = useState<string>('');
  const returnAnchorRef = useRef<HTMLAnchorElement | null>(null);

  const cancelReturnHref = useMemo(() => {
    const params = new URLSearchParams();
    params.set('error', 'cancelled');
    if (stateToken) params.set('state', stateToken);
    params.set('source', source);
    return `kalakatha://oauth-callback?${params.toString()}`;
  }, [stateToken, source]);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    void setPersistence(auth, inMemoryPersistence).catch(() => {});
  }, [isDark]);

  useEffect(() => {
    if (phase === 'completed' && returnHref) {
      returnAnchorRef.current?.focus();
    }
  }, [phase, returnHref]);

  const handleStartGoogleSignIn = () => {
    if (!stateToken || phase === 'authenticating') return;
    setErrorMessage(null);
    setPhase('authenticating');

    // Call signInWithPopup synchronously inside the click handler to preserve browser user activation
    void signInWithPopup(auth, googleProvider)
      .then((result) => {
        const oauthCred = GoogleAuthProvider.credentialFromResult(result);
        const idToken = oauthCred?.idToken || '';
        const accessToken = oauthCred?.accessToken || '';

        if (!idToken && !accessToken) {
          throw new Error('Google authentication succeeded, but no OAuth credential token was returned.');
        }

        const fragment = new URLSearchParams();
        fragment.set('state', stateToken);
        fragment.set('source', source);
        if (idToken) fragment.set('idToken', idToken);
        if (accessToken) fragment.set('accessToken', accessToken);

        const nextIntentUrl = buildAndroidReturnIntentUrl(fragment);
        const nextCustomSchemeUrl = buildCustomSchemeReturnUrl(fragment);
        setVerifiedEmail(result.user.email || result.user.displayName || '');
        setReturnHref(nextIntentUrl);
        setCustomSchemeHref(nextCustomSchemeUrl);
        setPhase('completed');

        void signOut(auth).catch(() => {});
        window.location.replace(nextIntentUrl);
      })
      .catch((err: unknown) => {
        setErrorMessage(mapBridgeAuthError(err));
        setPhase('error');
      });
  };

  const surfaceCard = isDark
    ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]'
    : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]';

  const primaryBtn = isDark
    ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#F2BE5E]'
    : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D]';

  const secondaryBtn = isDark
    ? 'border-[#3A332C] bg-[#1E1B18] text-[#EDE5D8] hover:bg-[#26221E]'
    : 'border-[#E0D7C7] bg-[#F2ECE1] text-[#181513] hover:bg-[#EAE2D4]';

  const accentText = isDark ? 'text-[#EBB146]' : 'text-[#B33925]';

  return (
    <div
      className={`min-h-screen w-full overflow-x-hidden flex items-center justify-center p-4 sm:p-6 font-sans selection:bg-[#B33925] selection:text-[#FAF6EE] ${
        isDark
          ? 'bg-[#0D0C0B] text-[#EDE5D8] sanctum-grain'
          : 'bg-[#FAF6EE] text-[#181513] parchment-grain'
      }`}
    >
      <div className={`w-full max-w-md rounded-2xl border p-6 sm:p-8 shadow-2xl ${surfaceCard}`}>
        <div className="flex flex-col items-center text-center mb-6">
          <div
            className={`w-14 h-14 rounded-xl overflow-hidden border p-0.5 mb-4 flex items-center justify-center shadow-sm ${
              isDark
                ? 'bg-[#FAF6EE] border-[#EBB146]/50 shadow-[0_0_12px_rgba(235,177,70,0.2)]'
                : 'bg-[#FAF6EE] border-[#E0D7C7]'
            }`}
          >
            <img src="/logo.png" alt="KalāKathā Logo" className="w-full h-full object-contain rounded-lg" />
          </div>

          <span className={`text-[11px] font-bold uppercase tracking-widest mb-1.5 ${accentText}`}>
            {source === 'admin' ? 'Curator Verification' : 'Explorer Sign-In'}
          </span>

          <h1 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight">
            {phase === 'completed' ? 'Verification Complete' : 'Sign In with Google'}
          </h1>

          <p className="text-sm leading-relaxed opacity-75 mt-2">
            {phase === 'invalid'
              ? 'Open Google Sign-In directly from the KalāKathā Android app to continue.'
              : phase === 'completed'
              ? 'Your Google session is verified. Return to the KalāKathā app to enter the archive.'
              : 'Authenticate securely in your device browser, then return directly to the KalāKathā Android app.'}
          </p>
        </div>

        {phase === 'invalid' && (
          <a
            href="/"
            className={`w-full min-h-11 py-3 px-4 rounded-xl text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 transition-colors shadow-sm ${primaryBtn}`}
          >
            <span>Open KalāKathā Portal</span>
            <ArrowRight size={15} monochrome />
          </a>
        )}

        {(phase === 'ready' || phase === 'authenticating' || phase === 'error') && (
          <div className="space-y-4">
            {errorMessage && (
              <div
                role="alert"
                className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                  isDark
                    ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                    : 'bg-rose-50 border-rose-300 text-rose-900'
                }`}
              >
                {errorMessage}
              </div>
            )}

            <button
              type="button"
              onClick={handleStartGoogleSignIn}
              disabled={phase === 'authenticating'}
              className={`w-full min-h-12 py-3.5 px-4 rounded-xl text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2.5 transition-colors shadow-sm cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${primaryBtn}`}
            >
              <OfficialGoogleGLogo className="w-5 h-5 bg-white rounded-full p-0.5 shrink-0" />
              <span>
                {phase === 'authenticating'
                  ? 'Waiting for Google Sign-In…'
                  : phase === 'error'
                  ? 'Try Google Sign-In Again'
                  : 'Continue with Google'}
              </span>
            </button>

            <a
              href={cancelReturnHref}
              className={`w-full min-h-11 py-2.5 px-4 rounded-xl border text-xs uppercase tracking-widest font-semibold flex items-center justify-center transition-colors ${secondaryBtn}`}
            >
              Cancel &amp; Return to KalāKathā
            </a>
          </div>
        )}

        {phase === 'completed' && returnHref && (
          <div className="space-y-4">
            <div
              className={`p-4 rounded-xl border flex items-start gap-3 ${
                isDark
                  ? 'bg-[#221F1C] border-[#EBB146]/40 text-[#EDE5D8]'
                  : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#181513]'
              }`}
            >
              <CheckCircle size={20} className={`${accentText} shrink-0 mt-0.5`} monochrome />
              <div className="min-w-0 text-left">
                <p className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <MudraVerified size={14} className={accentText} monochrome />
                  <span>Google Account Confirmed</span>
                </p>
                {verifiedEmail && (
                  <p className="text-sm font-medium mt-1 break-all opacity-90">{verifiedEmail}</p>
                )}
              </div>
            </div>

            <a
              ref={returnAnchorRef}
              href={returnHref}
              className={`w-full min-h-12 py-3.5 px-4 rounded-xl text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2 transition-colors shadow-sm ${primaryBtn}`}
            >
              <span>OPEN KALĀKATHĀ APP</span>
              <ArrowRight size={15} monochrome />
            </a>

            {customSchemeHref && (
              <a
                href={customSchemeHref}
                className={`w-full min-h-11 py-2.5 px-4 rounded-xl border text-xs uppercase tracking-widest font-semibold flex items-center justify-center transition-colors ${secondaryBtn}`}
              >
                Return via Deep Link
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
