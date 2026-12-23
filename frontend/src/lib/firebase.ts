import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import {
  browserLocalPersistence,
  connectAuthEmulator,
  getAuth,
  GoogleAuthProvider,
  indexedDBLocalPersistence,
  setPersistence,
  type Auth,
} from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore';
import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics';

const cleanEnv = (val?: string) => (typeof val === 'string' ? val.trim() : val);

const firebaseConfig = {
  apiKey: cleanEnv(import.meta.env.VITE_FIREBASE_API_KEY),
  authDomain: cleanEnv(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN),
  projectId: cleanEnv(import.meta.env.VITE_FIREBASE_PROJECT_ID),
  storageBucket: cleanEnv(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET),
  messagingSenderId: cleanEnv(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID),
  appId: cleanEnv(import.meta.env.VITE_FIREBASE_APP_ID),
  measurementId: cleanEnv(import.meta.env.VITE_FIREBASE_MEASUREMENT_ID),
};

// Initialize Firebase App
export const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firebase Authentication & Google Provider
export const auth: Auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Configure explicit localStorage persistence so auth state survives Android WebView redirects
let persistencePromise: Promise<void> | null = null;

export function ensureAuthPersistence(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.resolve();
  }
  if (!persistencePromise) {
    persistencePromise = setPersistence(auth, browserLocalPersistence).catch(() =>
      setPersistence(auth, indexedDBLocalPersistence).catch((err) => {
        console.warn('[firebase] Could not set explicit auth persistence:', err);
      })
    );
  }
  return persistencePromise;
}

if (typeof window !== 'undefined') {
  void ensureAuthPersistence();
}

export type PendingOAuthRedirectSource = 'login' | 'admin';
export const PENDING_OAUTH_REDIRECT_KEY = 'kalakatha_pending_oauth_redirect';

/**
 * Detects whether the app is running inside an Android WebView or the KalāKathā Android wrapper.
 */
export function isAndroidWebView(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (!/Android/i.test(ua)) return false;
  if (/KalaKathaAndroid/i.test(ua)) return true;
  if (/\bwv\b|Version\/\d+\.\d+/i.test(ua)) return true;
  return false;
}

/**
 * Detects whether the current environment is an Android WebView where `signInWithPopup`
 * cannot run reliably (Google blocks embedded WebView OAuth and popups lack browser cookies).
 */
export function isPopupUnsupportedWebView(): boolean {
  return isAndroidWebView();
}

export function markPendingOAuthRedirect(source: PendingOAuthRedirectSource): void {
  const payload = JSON.stringify({ source, timestamp: Date.now() });
  try {
    localStorage.setItem(PENDING_OAUTH_REDIRECT_KEY, payload);
  } catch {
    // ignore
  }
  try {
    sessionStorage.setItem(PENDING_OAUTH_REDIRECT_KEY, payload);
  } catch {
    // ignore
  }
}

export function peekPendingOAuthRedirect(): PendingOAuthRedirectSource | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw =
      localStorage.getItem(PENDING_OAUTH_REDIRECT_KEY) ||
      sessionStorage.getItem(PENDING_OAUTH_REDIRECT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { source?: unknown; timestamp?: unknown };
    const ts = typeof parsed.timestamp === 'number' ? parsed.timestamp : 0;
    // Expire pending redirect marker after 10 minutes
    if (Date.now() - ts > 10 * 60 * 1000) {
      clearPendingOAuthRedirect();
      return null;
    }
    if (parsed.source === 'login' || parsed.source === 'admin') {
      return parsed.source;
    }
    return null;
  } catch {
    return null;
  }
}

export function clearPendingOAuthRedirect(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(PENDING_OAUTH_REDIRECT_KEY);
  } catch {
    // ignore
  }
  try {
    sessionStorage.removeItem(PENDING_OAUTH_REDIRECT_KEY);
  } catch {
    // ignore
  }
}

export function consumePendingOAuthRedirect(): PendingOAuthRedirectSource | null {
  const source = peekPendingOAuthRedirect();
  clearPendingOAuthRedirect();
  return source;
}

/**
 * Purges stale Firebase pending redirect or popup state keys from sessionStorage and localStorage
 * so an interrupted OAuth redirect or `auth/missing-initial-state` error never blocks subsequent sign-ins.
 */
export function clearStaleFirebaseRedirectState(): void {
  if (typeof window === 'undefined') return;
  const shouldPurgeKey = (key: string) =>
    key.startsWith('firebase:pendingRedirect:') ||
    key.startsWith('firebase:redirectUser:') ||
    key.startsWith('firebase:previous_websocket_failure:') ||
    key.includes('firebase:authEvent:');

  for (const storage of [window.sessionStorage, window.localStorage]) {
    try {
      if (!storage) continue;
      const keysToRemove: string[] = [];
      for (let i = 0; i < storage.length; i += 1) {
        const key = storage.key(i);
        if (key && shouldPurgeKey(key)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((k) => storage.removeItem(k));
    } catch {
      // ignore storage access errors in restricted WebViews
    }
  }
}

// Initialize Cloud Firestore
export const db: Firestore = getFirestore(app);

/**
 * Points Firebase at the local emulators, only in `vite dev` with
 * VITE_USE_FIREBASE_EMULATORS=true. Never active in a production build.
 */
export function connectToEmulators(targetAuth: Auth, targetDb: Firestore): void {
  if (!import.meta.env.DEV || import.meta.env.VITE_USE_FIREBASE_EMULATORS !== 'true') return;
  connectAuthEmulator(targetAuth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(targetDb, '127.0.0.1', 8080);
}

connectToEmulators(auth, db);

// Conditionally initialize Analytics (browser only, when supported)
export let analytics: Analytics | null = null;

if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch((err) => {
      console.debug('Firebase Analytics is not supported in this environment:', err);
    });
}

export default app;
