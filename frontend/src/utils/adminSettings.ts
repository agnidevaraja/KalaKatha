import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useSettings } from '../context/SettingsContext';

export interface AdminSettings {
  preventModalBackdropClose: boolean;
  updatedAt?: any;
}

/**
 * Persists the "Lock Modal Backdrops" setting directly to Cloud Firestore (`app_settings/global`).
 * Single source of truth is Firestore.
 */
export async function setModalBackdropLocked(locked: boolean): Promise<void> {
  try {
    const settingsDocRef = doc(db, 'app_settings', 'global');
    const adminId =
      (typeof localStorage !== 'undefined' &&
        (localStorage.getItem('kalakatha_active_admin_id') ||
          localStorage.getItem('kalakatha_explorer_id'))) ||
      'achalesh_grade_10';
    await setDoc(
      settingsDocRef,
      {
        preventModalBackdropClose: locked,
        adminId: adminId,
        updatedBy: adminId,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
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
    await updateSetting('preventModalBackdropClose', nextVal);
  };

  return [preventModalBackdropClose, updateLocked];
}
