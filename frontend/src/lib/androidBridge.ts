import {
  GoogleAuthProvider,
  reauthenticateWithCredential,
  signInWithCredential,
  type OAuthCredential,
  type User,
  type UserCredential,
} from 'firebase/auth';
import {
  auth,
  ensureAuthPersistence,
  isAndroidWebView,
  type PendingOAuthRedirectSource,
} from './firebase';

export interface KalaKathaAndroidBridge {
  getBridgeVersion?: () => number;
  getAppVersionCode?: () => number;
  getAppVersionName?: () => string;
  notifyAuthListenerReady?: () => void;
  setSystemBarsAppearance?: (isDark: boolean) => void;
  launchGoogleAuth?: (bridgeUrl: string) => void;
  openExternalUrl?: (url: string) => void;
  downloadFile?: (url: string, suggestedFileName: string, mimeType: string) => void;
  saveBase64File?: (base64Data: string, fileName: string, mimeType: string) => void;
  printCurrentPage?: (jobTitle: string) => void;
  shareLink?: (title: string, text: string, url: string) => void;
}

declare global {
  interface Window {
    KalaKathaAndroid?: KalaKathaAndroidBridge;
    __handleKalaKathaOAuthCallback?: (rawUri: string) => void;
    __pendingKalaKathaOAuthCallbackUri?: string;
  }
}

export interface ParsedAndroidOAuthCallback {
  state: string;
  source: PendingOAuthRedirectSource;
  idToken: string;
  accessToken: string;
  error: string;
  errorDescription: string;
  cancelled: boolean;
}

interface StoredAndroidOAuthState {
  state: string;
  source: PendingOAuthRedirectSource;
  timestamp: number;
}

const ANDROID_OAUTH_STATE_KEY = 'kalakatha_android_oauth_state';
const OAUTH_STATE_MAX_AGE_MS = 10 * 60 * 1000;
const RESUME_SETTLE_DELAY_MS = 1600;
const OVERALL_AUTH_TIMEOUT_MS = 3 * 60 * 1000;

export function getAndroidBridge(): KalaKathaAndroidBridge | null {
  if (typeof window === 'undefined') return null;
  const bridge = window.KalaKathaAndroid;
  if (!bridge || typeof bridge !== 'object') return null;
  return bridge;
}

export function hasNativeAndroidGoogleAuth(): boolean {
  const bridge = getAndroidBridge();
  return Boolean(bridge && typeof bridge.launchGoogleAuth === 'function');
}

export function getAndroidAppVersion(): { versionCode: number; versionName: string } | null {
  const bridge = getAndroidBridge();
  if (!bridge || typeof bridge.getAppVersionCode !== 'function') return null;
  try {
    const code = Number(bridge.getAppVersionCode());
    if (!Number.isFinite(code) || code <= 0) return null;
    const name =
      typeof bridge.getAppVersionName === 'function'
        ? String(bridge.getAppVersionName() || `1.0.${code}`)
        : `1.0.${code}`;
    return { versionCode: Math.floor(code), versionName: name };
  } catch {
    return null;
  }
}

export function notifyAndroidAuthListenerReady(): void {
  const bridge = getAndroidBridge();
  try {
    bridge?.notifyAuthListenerReady?.();
  } catch {
    // Ignore on older WebViews
  }
}

export function syncAndroidSystemBarsAppearance(isDark: boolean): void {
  const bridge = getAndroidBridge();
  try {
    bridge?.setSystemBarsAppearance?.(isDark);
  } catch {
    // Ignore on older WebViews
  }
}

function generateOAuthStateToken(): string {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(24);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  throw createAuthError(
    'auth/operation-not-supported-in-this-environment',
    'Secure random generator is not available in this browser.'
  );
}

function persistAndroidOAuthState(payload: StoredAndroidOAuthState): void {
  const serialized = JSON.stringify(payload);
  try {
    localStorage.setItem(ANDROID_OAUTH_STATE_KEY, serialized);
  } catch {
    // ignore storage limits
  }
  try {
    sessionStorage.setItem(ANDROID_OAUTH_STATE_KEY, serialized);
  } catch {
    // ignore storage limits
  }
}

function readAndroidOAuthState(): StoredAndroidOAuthState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw =
      localStorage.getItem(ANDROID_OAUTH_STATE_KEY) ||
      sessionStorage.getItem(ANDROID_OAUTH_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredAndroidOAuthState>;
    const ts = typeof parsed.timestamp === 'number' ? parsed.timestamp : 0;
    if (Date.now() - ts > OAUTH_STATE_MAX_AGE_MS) {
      clearAndroidOAuthState();
      return null;
    }
    if (
      typeof parsed.state === 'string' &&
      parsed.state.length > 0 &&
      (parsed.source === 'login' || parsed.source === 'admin')
    ) {
      return {
        state: parsed.state,
        source: parsed.source,
        timestamp: ts,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function clearAndroidOAuthState(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(ANDROID_OAUTH_STATE_KEY);
  } catch {
    // ignore
  }
  try {
    sessionStorage.removeItem(ANDROID_OAUTH_STATE_KEY);
  } catch {
    // ignore
  }
  try {
    delete window.__pendingKalaKathaOAuthCallbackUri;
  } catch {
    window.__pendingKalaKathaOAuthCallbackUri = undefined;
  }
}

export function parseAndroidOAuthCallbackUri(rawUri: string): ParsedAndroidOAuthCallback {
  const hashPart = rawUri.includes('#') ? rawUri.split('#').slice(1).join('#') : '';
  const queryPart = rawUri.includes('?') ? rawUri.split('?')[1]?.split('#')[0] || '' : '';
  const queryParams = new URLSearchParams(queryPart);
  const hashParams = new URLSearchParams(hashPart);

  const getParam = (key: string): string => hashParams.get(key) || queryParams.get(key) || '';
  const getTokenParam = (key: string): string => hashParams.get(key) || '';
  const rawSource = getParam('source');
  const source: PendingOAuthRedirectSource = rawSource === 'admin' ? 'admin' : 'login';
  const error = getParam('error');

  return {
    state: getParam('state'),
    source,
    idToken: getTokenParam('idToken'),
    accessToken: getTokenParam('accessToken'),
    error,
    errorDescription: getParam('errorDescription'),
    cancelled: getParam('cancelled') === '1' || error === 'cancelled',
  };
}

function createAuthError(code: string, message: string): Error & { code: string } {
  const err = new Error(message) as Error & { code: string };
  err.code = code;
  return err;
}

type CredentialUse = (credential: OAuthCredential) => Promise<UserCredential>;

const signInWithIt: CredentialUse = (credential) => signInWithCredential(auth, credential);

async function completeSignInFromParsedCallback(
  parsed: ParsedAndroidOAuthCallback,
  expectedState: string | null,
  use: CredentialUse = signInWithIt,
): Promise<UserCredential> {
  if (parsed.cancelled) {
    throw createAuthError('auth/popup-closed-by-user', 'Google sign-in was cancelled.');
  }
  if (!expectedState || !parsed.state || parsed.state !== expectedState) {
    throw createAuthError(
      'auth/invalid-credential',
      'Security verification failed for mobile Google Sign-In response. Please initiate sign-in from KalāKathā again.',
    );
  }
  if (parsed.error) {
    throw createAuthError(
      parsed.error,
      parsed.errorDescription || 'Google sign-in did not complete in the browser.',
    );
  }
  if (!parsed.idToken && !parsed.accessToken) {
    throw createAuthError(
      'auth/invalid-credential',
      'Google Sign-In did not return an authentication token. Please try again.',
    );
  }

  await ensureAuthPersistence();
  const credential = GoogleAuthProvider.credential(
    parsed.idToken || null,
    parsed.accessToken || undefined,
  );
  return use(credential);
}

export async function consumePendingAndroidOAuthCallbackOnBoot(): Promise<{
  userCredential: UserCredential;
  source: PendingOAuthRedirectSource;
} | null> {
  if (typeof window === 'undefined') return null;
  const rawUri = window.__pendingKalaKathaOAuthCallbackUri;
  if (!rawUri) return null;

  const stored = readAndroidOAuthState();
  clearAndroidOAuthState();
  const parsed = parseAndroidOAuthCallbackUri(rawUri);
  const userCredential = await completeSignInFromParsedCallback(parsed, stored?.state || null);
  return {
    userCredential,
    source: stored?.source || parsed.source,
  };
}

/** Asks Google who the person is, before their account is deleted. Another account is refused. */
export async function confirmGoogleAccountViaAndroidBridge(user: User, isDark: boolean): Promise<void> {
  await signInWithGoogleViaAndroidBridge('login', isDark, (credential) =>
    reauthenticateWithCredential(user, credential),
  );
}

export async function signInWithGoogleViaAndroidBridge(
  source: PendingOAuthRedirectSource,
  isDark: boolean,
  use: CredentialUse = signInWithIt,
): Promise<UserCredential> {
  const bridge = getAndroidBridge();
  if (!bridge?.launchGoogleAuth) {
    throw createAuthError(
      'auth/operation-not-supported-in-this-environment',
      'Native browser sign-in bridge is not available in this app build.',
    );
  }

  const stateToken = generateOAuthStateToken();
  persistAndroidOAuthState({
    state: stateToken,
    source,
    timestamp: Date.now(),
  });

  const bridgeUrl = new URL('/auth/mobile-google', window.location.origin);
  bridgeUrl.searchParams.set('state', stateToken);
  bridgeUrl.searchParams.set('source', source);
  bridgeUrl.searchParams.set('theme', isDark ? 'dark' : 'light');

  return new Promise<UserCredential>((resolve, reject) => {
    let settled = false;
    let resumeTimer: number | null = null;
    let overallTimer: number | null = null;

    const prevHandler = window.__handleKalaKathaOAuthCallback;

    const cleanup = () => {
      if (resumeTimer !== null) {
        window.clearTimeout(resumeTimer);
        resumeTimer = null;
      }
      if (overallTimer !== null) {
        window.clearTimeout(overallTimer);
        overallTimer = null;
      }
      window.removeEventListener('kalakatha:app-resumed', handleAppReturn);
      document.removeEventListener('visibilitychange', handleVisibilityReturn);
      if (window.__handleKalaKathaOAuthCallback === handleCallbackUri) {
        window.__handleKalaKathaOAuthCallback = prevHandler;
      }
    };

    const handleCallbackUri = (rawUri: string) => {
      if (settled) return;
      settled = true;
      cleanup();
      clearAndroidOAuthState();

      const parsed = parseAndroidOAuthCallbackUri(rawUri);
      void completeSignInFromParsedCallback(parsed, stateToken, use).then(resolve, reject);
    };

    const scheduleCancelCheck = () => {
      if (settled) return;
      if (window.__pendingKalaKathaOAuthCallbackUri) {
        handleCallbackUri(window.__pendingKalaKathaOAuthCallbackUri);
        return;
      }
      if (resumeTimer !== null) {
        window.clearTimeout(resumeTimer);
      }
      resumeTimer = window.setTimeout(() => {
        if (settled) return;
        if (window.__pendingKalaKathaOAuthCallbackUri) {
          handleCallbackUri(window.__pendingKalaKathaOAuthCallbackUri);
          return;
        }
        settled = true;
        cleanup();
        // Keep stored state until its TTL expires so a late OAuth return after a transient app switch still validates.
        reject(
          createAuthError(
            'auth/popup-closed-by-user',
            'Google sign-in window was closed before returning to KalāKathā.',
          ),
        );
      }, RESUME_SETTLE_DELAY_MS);
    };

    const handleAppReturn = () => {
      scheduleCancelCheck();
    };

    const handleVisibilityReturn = () => {
      if (document.visibilityState === 'visible') {
        scheduleCancelCheck();
      }
    };

    window.__handleKalaKathaOAuthCallback = handleCallbackUri;
    window.addEventListener('kalakatha:app-resumed', handleAppReturn);
    document.addEventListener('visibilitychange', handleVisibilityReturn);

    overallTimer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      clearAndroidOAuthState();
      reject(
        createAuthError(
          'auth/popup-closed-by-user',
          'Google sign-in timed out. Please try again.',
        ),
      );
    }, OVERALL_AUTH_TIMEOUT_MS);

    try {
      bridge.launchGoogleAuth?.(bridgeUrl.toString());
    } catch (launchErr) {
      settled = true;
      cleanup();
      clearAndroidOAuthState();
      reject(launchErr);
    }
  });
}

export function triggerNativeDownloadIfAvailable(
  url: string,
  fileName: string,
  mimeType: string,
): boolean {
  const bridge = getAndroidBridge();
  if (!bridge?.downloadFile) return false;
  try {
    const absoluteUrl = new URL(url, window.location.origin).toString();
    bridge.downloadFile(absoluteUrl, fileName, mimeType);
    return true;
  } catch {
    return false;
  }
}

export function triggerNativeBlobOrDataDownload(
  dataOrBlob: Blob | string,
  fileName: string,
  mimeType: string,
): Promise<boolean> {
  const bridge = getAndroidBridge();
  if (!bridge?.saveBase64File) {
    return Promise.resolve(false);
  }

  if (typeof dataOrBlob === 'string') {
    try {
      bridge.saveBase64File(dataOrBlob, fileName, mimeType);
      return Promise.resolve(true);
    } catch {
      return Promise.resolve(false);
    }
  }

  return new Promise<boolean>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string' && bridge.saveBase64File) {
        try {
          bridge.saveBase64File(reader.result, fileName, dataOrBlob.type || mimeType);
          resolve(true);
          return;
        } catch {
          resolve(false);
          return;
        }
      }
      resolve(false);
    };
    reader.onerror = () => resolve(false);
    reader.readAsDataURL(dataOrBlob);
  });
}

export function triggerPrintOrPdfExport(jobTitle?: string): void {
  const bridge = getAndroidBridge();
  if (bridge?.printCurrentPage) {
    bridge.printCurrentPage(jobTitle || document.title || 'KalaKatha Document');
    return;
  }
  if (isAndroidWebView() && typeof window.print !== 'function') {
    return;
  }
  window.print();
}

export function openExternalUrlSafely(url: string): boolean {
  const bridge = getAndroidBridge();
  if (bridge?.openExternalUrl) {
    try {
      const parsed = new URL(url, window.location.origin);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        return false;
      }
      bridge.openExternalUrl(parsed.toString());
      return true;
    } catch {
      return false;
    }
  }
  return false;
}
