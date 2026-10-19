import { doc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useSettings } from '../context/SettingsContext';

export const ADMIN_SETTINGS_STORAGE_KEY = 'kalakatha_admin_settings';
export const LEGACY_LOCK_KEY = 'kalakatha_lock_modal_backdrops';

export interface AdminSettings {
  preventModalBackdropClose: boolean;
  updatedAt?: string;
}

/**
 * Returns true when "Lock Modal Backdrops (Disable Click-Outside-to-Close)" is active
 * using the best available local cached state.
 */
export function isModalBackdropLocked(): boolean {
  try {
    const raw = localStorage.getItem(ADMIN_SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed.preventModalBackdropClose === 'boolean') {
        return parsed.preventModalBackdropClose;
      }
      if (typeof parsed.lockModalBackdrops === 'boolean') {
        return parsed.lockModalBackdrops;
      }
    }
    const legacy = localStorage.getItem(LEGACY_LOCK_KEY);
    if (legacy !== null) {
      return legacy === 'true';
    }
  } catch {
    // Ignore storage read errors
  }
  return false;
}

/**
 * Persists the "Lock Modal Backdrops" setting directly to Cloud Firestore (`app_settings/global`)
 * and caches locally for instantaneous fallback.
 */
export async function setModalBackdropLocked(locked: boolean): Promise<void> {
  try {
    // Update local cache
    localStorage.setItem(
      ADMIN_SETTINGS_STORAGE_KEY,
      JSON.stringify({
        preventModalBackdropClose: locked,
        updatedAt: new Date().toISOString(),
      })
    );
    localStorage.setItem(LEGACY_LOCK_KEY, String(locked));

    // Update Firestore global cloud document
    const settingsDocRef = doc(db, 'app_settings', 'global');
    await setDoc(settingsDocRef, { preventModalBackdropClose: locked }, { merge: true });
  } catch (err) {
    console.error('Failed to persist preventModalBackdropClose to Firestore:', err);
    throw err;
  }
}

/**
 * React hook that subscribes in real-time to the Cloud Firestore `app_settings/global` document
 * via SettingsContext. Any change made on any device immediately syncs across all connected clients.
 */
export function useModalBackdropLock(): [boolean, (locked: boolean) => Promise<void>] {
  const { preventModalBackdropClose, updateSetting } = useSettings();

  const updateLocked = async (nextVal: boolean) => {
    // Sync local cache
    try {
      localStorage.setItem(
        ADMIN_SETTINGS_STORAGE_KEY,
        JSON.stringify({
          preventModalBackdropClose: nextVal,
          updatedAt: new Date().toISOString(),
        })
      );
      localStorage.setItem(LEGACY_LOCK_KEY, String(nextVal));
    } catch {
      // Ignore storage errors
    }

    await updateSetting('preventModalBackdropClose', nextVal);
  };

  return [preventModalBackdropClose, updateLocked];
}
