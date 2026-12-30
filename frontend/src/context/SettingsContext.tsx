import React, { createContext, useContext, useEffect, useState } from 'react';
import { deleteField, doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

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
  /** Members' stories wait for a curator. */
  requirePerspectiveApproval: boolean;
  /** Off pauses new stories, as submissionsEnabled does for artworks. */
  storySubmissionsEnabled: boolean;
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
  | 'requirePerspectiveApproval'
  | 'storySubmissionsEnabled'
  | 'announcementBanner'
  | 'spotlightTradition'
  | 'appCacheVersion';

export const DEFAULT_APP_SETTINGS: AppSettings = {
  preventModalBackdropClose: false,
  submissionsEnabled: true,
  autoApprove: true,
  requireTributeApproval: false,
  requireGuestApproval: false,
  requirePerspectiveApproval: false,
  storySubmissionsEnabled: true,
  announcementBanner: {
    enabled: false,
    message: '',
  },
  spotlightTradition: 'NONE',
  appCacheVersion: 1,
};

const SITE_VERSION_KEY = 'kalakatha_app_cache_version';

interface SettingsContextValue {
  settings: AppSettings;
  preventModalBackdropClose: boolean;
  submissionsEnabled: boolean;
  autoApprove: boolean;
  requireTributeApproval: boolean;
  requireGuestApproval: boolean;
  requirePerspectiveApproval: boolean;
  storySubmissionsEnabled: boolean;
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
  loadError: string;
  updateSetting: <Key extends EditableSettingKey>(key: Key, value: AppSettings[Key]) => Promise<void>;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

/** Everyone can read the settings, so they do not say which admin changed them. The log does. */
const withoutAdminIds = {
  adminId: deleteField(),
  updatedBy: deleteField(),
  activeAdminId: deleteField(),
  adminActionExpiresAt: deleteField(),
};

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Pure cloud-first initial state: no localStorage fallbacks
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_APP_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const settingsRef = doc(db, 'app_settings', 'global');

    const unsubscribe = onSnapshot(
      settingsRef,
      (snapshot) => {
        if (snapshot.exists()) {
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
            requirePerspectiveApproval: data.requirePerspectiveApproval === true,
            storySubmissionsEnabled: data.storySubmissionsEnabled !== false,
            announcementBanner: normAnnouncementBanner,
            spotlightTradition: normSpotlightTradition,
            appCacheVersion: normCacheVersion,
          };

          // An admin can ask every open copy of the site to load again, for example after an update.
          // Logins, drafts and a guest's progress stay as they are.
          try {
            const seenVersion = parseInt(localStorage.getItem(SITE_VERSION_KEY) ?? '', 10);
            localStorage.setItem(SITE_VERSION_KEY, String(normCacheVersion));
            if (normCacheVersion > seenVersion) {
              window.location.reload();
              return;
            }
          } catch {
            // Without local storage the page cannot remember that it already loaded again
          }

          setSettings(updated);
          setLoadError('');
        } else {
          setSettings(DEFAULT_APP_SETTINGS);
          setLoadError('');
        }
        setIsLoading(false);
      },
      (error) => {
        console.error('[Firestore Sync Error] onSnapshot listener failed:', error);
        setLoadError('Could not load live settings. Showing default values for now.');
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const updateSetting = async <Key extends EditableSettingKey>(key: Key, value: AppSettings[Key]) => {
    try {
      const settingsRef = doc(db, 'app_settings', 'global');
      const payload: Record<string, unknown> = {
        [key]: value,
        ...withoutAdminIds,
        updatedAt: serverTimestamp(),
      };
      // Keep autoApprove and requireTributeApproval in sync
      if (key === 'requireTributeApproval') {
        payload.autoApprove = !value;
      } else if (key === 'autoApprove') {
        payload.requireTributeApproval = !value;
      }
      await setDoc(settingsRef, payload, { merge: true });
    } catch (err: unknown) {
      console.error(`[Firestore Write FAILED] Error writing ${key} to Firestore:`, err);
      throw err;
    }
  };

  const updateSettings = async (partial: Partial<AppSettings>) => {
    try {
      const settingsRef = doc(db, 'app_settings', 'global');
      const payload: Record<string, unknown> = {
        ...partial,
        ...withoutAdminIds,
        updatedAt: serverTimestamp(),
      };
      if (partial.requireTributeApproval !== undefined) {
        payload.autoApprove = !partial.requireTributeApproval;
      } else if (partial.autoApprove !== undefined) {
        payload.requireTributeApproval = !partial.autoApprove;
      }
      await setDoc(settingsRef, payload, { merge: true });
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
        requirePerspectiveApproval: settings.requirePerspectiveApproval,
        storySubmissionsEnabled: settings.storySubmissionsEnabled,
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
        loadError,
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
