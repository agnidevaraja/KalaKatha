import { useSettings } from '../context/SettingsContext';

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
