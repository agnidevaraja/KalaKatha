import { useState, useEffect } from 'react';

export const ADMIN_SETTINGS_STORAGE_KEY = 'kalakatha_admin_settings';
const LEGACY_LOCK_KEY = 'kalakatha_lock_modal_backdrops';
const SETTINGS_EVENT_NAME = 'kalakatha-admin-settings-change';

export interface AdminSettings {
  lockModalBackdrops: boolean;
  updatedAt?: string;
}

const DEFAULT_SETTINGS: AdminSettings = {
  lockModalBackdrops: false,
};

/**
 * Reads current admin settings from localStorage (`kalakatha_admin_settings`).
 */
export function getAdminSettings(): AdminSettings {
  try {
    const raw = localStorage.getItem(ADMIN_SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        lockModalBackdrops: Boolean(parsed.lockModalBackdrops),
      };
    }
    const legacy = localStorage.getItem(LEGACY_LOCK_KEY);
    if (legacy !== null) {
      return {
        lockModalBackdrops: legacy === 'true',
      };
    }
  } catch {
    // ignore storage read errors
  }
  return DEFAULT_SETTINGS;
}

/**
 * Returns true when "Lock Modal Backdrops (Disable Click-Outside-to-Close)" is active.
 */
export function isModalBackdropLocked(): boolean {
  return getAdminSettings().lockModalBackdrops;
}

/**
 * Persists the "Lock Modal Backdrops" setting in `kalakatha_admin_settings`
 * and broadcasts a custom event so all mounted modals/drawers update immediately.
 */
export function setModalBackdropLocked(locked: boolean): AdminSettings {
  const next: AdminSettings = {
    ...getAdminSettings(),
    lockModalBackdrops: locked,
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(ADMIN_SETTINGS_STORAGE_KEY, JSON.stringify(next));
    localStorage.setItem(LEGACY_LOCK_KEY, String(locked));
    window.dispatchEvent(new CustomEvent(SETTINGS_EVENT_NAME, { detail: next }));
  } catch {
    // ignore storage write errors
  }
  return next;
}

/**
 * React hook that subscribes to the global "Lock Modal Backdrops" state.
 */
export function useModalBackdropLock(): [boolean, (locked: boolean) => void] {
  const [locked, setLocked] = useState<boolean>(() => isModalBackdropLocked());

  useEffect(() => {
    const sync = () => {
      setLocked(isModalBackdropLocked());
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === ADMIN_SETTINGS_STORAGE_KEY || e.key === LEGACY_LOCK_KEY || e.key === null) {
        sync();
      }
    };

    window.addEventListener(SETTINGS_EVENT_NAME, sync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(SETTINGS_EVENT_NAME, sync);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const updateLocked = (nextVal: boolean) => {
    setModalBackdropLocked(nextVal);
    setLocked(nextVal);
  };

  return [locked, updateLocked];
}

