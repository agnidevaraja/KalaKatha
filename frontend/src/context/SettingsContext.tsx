import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export interface AnnouncementBannerConfig {
  enabled: boolean;
  message: string;
}

export interface AppSettings {
  preventModalBackdropClose: boolean;
  submissionsEnabled: boolean;
  autoApprove: boolean;
  requireTributeApproval: boolean;
  /** Guest posts in both Halls wait for a curator. Off means they publish instantly. */
  requireGuestApproval: boolean;
  announcementBanner: AnnouncementBannerConfig;
  spotlightTradition: string; // 'NONE' | 'WARLI' | 'KALAMKARI' | 'PHAD' | 'GOND' | 'MADHUBANI'
  appCacheVersion: number;
  updatedAt?: unknown;
  pauseTributeSubmissions?: boolean;
  directArchivePublication?: boolean;
  announcementEnabled?: boolean;
  announcementText?: string;
  featuredTradition?: string;
}

export type EditableSettingKey =
  | 'preventModalBackdropClose'
  | 'submissionsEnabled'
  | 'autoApprove'
  | 'requireTributeApproval'
  | 'requireGuestApproval'
  | 'announcementBanner'
  | 'spotlightTradition'
  | 'appCacheVersion';

export const DEFAULT_APP_SETTINGS: AppSettings = {
  preventModalBackdropClose: false,
  submissionsEnabled: true,
  autoApprove: true,
  requireTributeApproval: false,
  requireGuestApproval: false,
  announcementBanner: {
    enabled: false,
    message: '',
  },
  spotlightTradition: 'NONE',
  appCacheVersion: 1,
};

interface SettingsContextValue {
  settings: AppSettings;
  preventModalBackdropClose: boolean;
  submissionsEnabled: boolean;
  autoApprove: boolean;
  requireTributeApproval: boolean;
  requireGuestApproval: boolean;
  announcementBanner: AnnouncementBannerConfig;
  spotlightTradition: string;
  appCacheVersion: number;
  // Backward compatibility convenience aliases
  pauseTributeSubmissions: boolean;
  directArchivePublication: boolean;
  announcementEnabled: boolean;
  announcementText: string;
  featuredTradition: string;
  isLoading: boolean;
  updateSetting: <Key extends EditableSettingKey>(key: Key, value: AppSettings[Key]) => Promise<void>;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

const getActiveAdminId = (): string => {
  if (auth.currentUser?.uid) return auth.currentUser.uid;
  try {
    if (typeof localStorage !== 'undefined') {
      const explorerId = localStorage.getItem('kalakatha_explorer_id');
      if (explorerId && explorerId !== 'guest_explorer') return explorerId;
    }
  } catch {
    // ignore
  }
  return 'unauthenticated';
};

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Pure cloud-first initial state: no localStorage fallbacks
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const settingsRef = doc(db, 'app_settings', 'global');

    const unsubscribe = onSnapshot(
      settingsRef,
      (snapshot) => {
        if (snapshot.exists()) {
          console.log('[Firestore Sync] Received cloud settings:', snapshot.data());
          const data = snapshot.data() as Partial<AppSettings>;

          const normSubmissionsEnabled =
            typeof data.submissionsEnabled === 'boolean'
              ? data.submissionsEnabled
              : data.pauseTributeSubmissions !== undefined
              ? !data.pauseTributeSubmissions
              : true;

          const normRequireTributeApproval =
            typeof data.requireTributeApproval === 'boolean'
              ? data.requireTributeApproval
              : typeof data.autoApprove === 'boolean'
              ? !data.autoApprove
              : data.directArchivePublication !== undefined
              ? !Boolean(data.directArchivePublication)
              : false;

          const normAutoApprove = !normRequireTributeApproval;

          const normAnnouncementBanner: AnnouncementBannerConfig = {
            enabled:
              typeof data.announcementBanner?.enabled === 'boolean'
                ? data.announcementBanner.enabled
                : typeof data.announcementEnabled === 'boolean'
                ? data.announcementEnabled
                : false,
            message:
              typeof data.announcementBanner?.message === 'string'
                ? data.announcementBanner.message
                : typeof data.announcementText === 'string'
                ? data.announcementText
                : '',
          };

          const normSpotlightTradition =
            typeof data.spotlightTradition === 'string'
              ? data.spotlightTradition
              : typeof data.featuredTradition === 'string' && data.featuredTradition !== 'None'
              ? data.featuredTradition.toUpperCase()
              : 'NONE';

          const normCacheVersion =
            typeof data.appCacheVersion === 'number' ? data.appCacheVersion : 1;

          const updated: AppSettings = {
            ...DEFAULT_APP_SETTINGS,
            ...data,
            preventModalBackdropClose:
              typeof data.preventModalBackdropClose === 'boolean'
                ? data.preventModalBackdropClose
                : false,
            submissionsEnabled: normSubmissionsEnabled,
            autoApprove: normAutoApprove,
            requireTributeApproval: normRequireTributeApproval,
            requireGuestApproval: data.requireGuestApproval === true,
            announcementBanner: normAnnouncementBanner,
            spotlightTradition: normSpotlightTradition,
            appCacheVersion: normCacheVersion,
          };

          // Cache Invalidation Bump check:
          // When cloud version exceeds local version, invalidate volatile storage and reload
          try {
            const localVersionStr = localStorage.getItem('kalakatha_app_cache_version');
            if (localVersionStr) {
              const localVersion = parseInt(localVersionStr, 10);
              if (normCacheVersion > localVersion) {
                localStorage.setItem('kalakatha_app_cache_version', String(normCacheVersion));
                const preservedKeys = new Set([
                  'kalakatha_active_admin_id',
                  'kalakatha_app_cache_version',
                  // A guest's own posts and drafts exist only in this browser
                  'kalakatha_guest_tributes',
                  'kalakatha_guest_perspectives',
                  'kalakatha_lineage_drafts',
                  'kalakatha_perspective_drafts',
                  'kalakatha_feedback_drafts',
                ]);
                const keysToRemove: string[] = [];
                for (let i = 0; i < localStorage.length; i++) {
                  const k = localStorage.key(i);
                  if (k && !preservedKeys.has(k)) {
                    keysToRemove.push(k);
                  }
                }
                keysToRemove.forEach((k) => localStorage.removeItem(k));
                sessionStorage.clear();
                window.location.reload();
                return;
              }
            } else {
              localStorage.setItem('kalakatha_app_cache_version', String(normCacheVersion));
            }
          } catch {
            // Ignore cache storage check errors
          }

          setSettings(updated);
        } else {
          setSettings(DEFAULT_APP_SETTINGS);
        }
        setIsLoading(false);
      },
      (error) => {
        console.error('[Firestore Sync Error] onSnapshot listener failed:', error);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const updateSetting = async <Key extends EditableSettingKey>(key: Key, value: AppSettings[Key]) => {
    try {
      console.log(`[Firestore Write] Attempting to set ${key} =`, value);
      const settingsRef = doc(db, 'app_settings', 'global');
      const adminId = getActiveAdminId();
      const payload: Record<string, unknown> = {
        [key]: value,
        adminId: adminId,
        updatedBy: adminId,
        updatedAt: serverTimestamp(),
      };
      // Keep autoApprove and requireTributeApproval in sync
      if (key === 'requireTributeApproval') {
        payload.autoApprove = !value;
      } else if (key === 'autoApprove') {
        payload.requireTributeApproval = !value;
      }
      await setDoc(settingsRef, payload, { merge: true });
      console.log(`[Firestore Write Success] Cloud updated for ${key}`);
    } catch (err: unknown) {
      console.error(`[Firestore Write FAILED] Error writing ${key} to Firestore:`, err);
      throw err;
    }
  };

  const updateSettings = async (partial: Partial<AppSettings>) => {
    try {
      console.log(`[Firestore Write] Attempting to update partial =`, partial);
      const settingsRef = doc(db, 'app_settings', 'global');
      const adminId = getActiveAdminId();
      const payload: Record<string, unknown> = {
        ...partial,
        adminId: adminId,
        updatedBy: adminId,
        updatedAt: serverTimestamp(),
      };
      if (partial.requireTributeApproval !== undefined) {
        payload.autoApprove = !partial.requireTributeApproval;
      } else if (partial.autoApprove !== undefined) {
        payload.requireTributeApproval = !partial.autoApprove;
      }
      await setDoc(settingsRef, payload, { merge: true });
      console.log('[Firestore Write Success] Cloud updated partial settings');
    } catch (err: unknown) {
      console.error('[Firestore Write FAILED] Error writing partial to Firestore:', err);
      throw err;
    }
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        preventModalBackdropClose: settings.preventModalBackdropClose,
        submissionsEnabled: settings.submissionsEnabled,
        autoApprove: settings.autoApprove,
        requireTributeApproval: settings.requireTributeApproval,
        requireGuestApproval: settings.requireGuestApproval,
        announcementBanner: settings.announcementBanner,
        spotlightTradition: settings.spotlightTradition,
        appCacheVersion: settings.appCacheVersion,
        // Convenience aliases
        pauseTributeSubmissions: !settings.submissionsEnabled,
        directArchivePublication: settings.autoApprove,
        announcementEnabled: settings.announcementBanner.enabled,
        announcementText: settings.announcementBanner.message,
        featuredTradition:
          settings.spotlightTradition === 'NONE'
            ? 'None'
            : settings.spotlightTradition.charAt(0) +
              settings.spotlightTradition.slice(1).toLowerCase(),
        isLoading,
        updateSetting,
        updateSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = (): SettingsContextValue => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

export const useGlobalSettings = useSettings;
