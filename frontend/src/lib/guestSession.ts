import { getApps, initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  indexedDBLocalPersistence,
  initializeAuth,
  signInAnonymously,
  type Auth,
} from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { app, connectToEmulators } from './firebase';

/**
 * Guest identity: a Firebase Anonymous Auth user held in its own named app.
 *
 * Keeping it apart from the main `auth` means `auth.currentUser` is never a guest, so
 * profile, admin and login checks are unaffected, and a guest keeps ownership of their
 * posts in this browser after signing out or after logging in with an account.
 */
const GUEST_APP_NAME = 'kalakatha-guest';

interface GuestServices {
  auth: Auth;
  db: Firestore;
}

export interface GuestSession {
  uid: string;
  db: Firestore;
}

let services: GuestServices | null = null;
let pendingSignIn: Promise<GuestSession> | null = null;

function getGuestServices(): GuestServices {
  if (!services) {
    const guestApp =
      getApps().find((a) => a.name === GUEST_APP_NAME) ?? initializeApp(app.options, GUEST_APP_NAME);
    // IndexedDB first: the app's cache reset clears localStorage
    const guestAuth = initializeAuth(guestApp, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence],
    });
    const guestDb = getFirestore(guestApp);
    connectToEmulators(guestAuth, guestDb);
    services = { auth: guestAuth, db: guestDb };
  }
  return services;
}

/** Returns this browser's guest identity if one was already created. Never creates one. */
export async function getExistingGuestSession(): Promise<GuestSession | null> {
  const { auth: guestAuth, db } = getGuestServices();
  await guestAuth.authStateReady();
  return guestAuth.currentUser ? { uid: guestAuth.currentUser.uid, db } : null;
}

/** Returns this browser's guest identity, creating it on first use. Throws if it cannot. */
export async function ensureGuestSession(): Promise<GuestSession> {
  const existing = await getExistingGuestSession();
  if (existing) return existing;
  if (!pendingSignIn) {
    const { auth: guestAuth, db } = getGuestServices();
    pendingSignIn = signInAnonymously(guestAuth)
      .then((credential) => ({ uid: credential.user.uid, db }))
      .finally(() => {
        pendingSignIn = null;
      });
  }
  return pendingSignIn;
}
