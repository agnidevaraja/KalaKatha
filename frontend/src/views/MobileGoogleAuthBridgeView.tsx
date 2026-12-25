import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  GoogleAuthProvider,
  inMemoryPersistence,
  setPersistence,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { Notice } from '../components/FormParts';
import { card, primaryButton, quietButton } from '../lib/ui';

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
        // The ID token is enough to sign in. The access token only goes along when there is none.
        else if (accessToken) fragment.set('accessToken', accessToken);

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

  const wide = `w-full ${primaryButton(isDark)}`;
  const wideQuiet = `w-full ${quietButton(isDark)}`;

  return (
    <div
      className={`min-h-dvh w-full flex items-center justify-center p-4 sm:p-6 text-base ${
        isDark ? 'bg-night text-moon' : 'bg-paper text-ink'
      }`}
    >
      <div className={`w-full max-w-md p-6 sm:p-9 ${card(isDark)}`}>
        <img src="/logo.png" alt="KalāKathā" className="w-16 h-16 rounded-xl object-contain bg-paper" />
        <h1 className="mt-5 text-4xl">
          {phase === 'completed' ? 'You are signed in' : 'Sign in with Google'}
        </h1>
        <p className="mt-3">
          {phase === 'invalid'
            ? 'Start signing in from the KalāKathā app, and this page will open by itself.'
            : phase === 'completed'
              ? 'Now go back to the KalāKathā app.'
              : 'Google opens here in your browser. After that you go straight back to the app.'}
        </p>

        <div className="mt-7 space-y-4">
          {phase === 'invalid' && (
            <a href="/" className={wide}>
              Open the KalāKathā website
            </a>
          )}

          {(phase === 'ready' || phase === 'authenticating' || phase === 'error') && (
            <>
              {errorMessage && (
                <Notice isDark={isDark} tone="problem">
                  {errorMessage}
                </Notice>
              )}
              <button
                type="button"
                onClick={handleStartGoogleSignIn}
                disabled={phase === 'authenticating'}
                className={wide}
              >
                <OfficialGoogleGLogo className="w-6 h-6 rounded-full bg-white p-0.5 shrink-0" />
                <span>
                  {phase === 'authenticating'
                    ? 'Waiting for Google'
                    : phase === 'error'
                      ? 'Try again'
                      : 'Continue with Google'}
                </span>
              </button>
              <a href={cancelReturnHref} className={wideQuiet}>
                Cancel and go back to the app
              </a>
            </>
          )}

          {phase === 'completed' && returnHref && (
            <>
              {verifiedEmail && <p className="font-bold break-all">{verifiedEmail}</p>}
              <a ref={returnAnchorRef} href={returnHref} className={wide}>
                Go back to the app
              </a>
              {customSchemeHref && (
                <a href={customSchemeHref} className={wideQuiet}>
                  Nothing happened? Try this
                </a>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
