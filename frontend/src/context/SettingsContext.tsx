import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface AnnouncementBannerConfig {
  enabled: boolean;
  message: string;
}

export interface AppSettings {
  preventModalBackdropClose: boolean;
  submissionsEnabled: boolean;
  autoApprove: boolean;
  announcementBanner: AnnouncementBannerConfig;
  spotlightTradition: string; // 'NONE' | 'WARLI' | 'KALAMKARI' | 'PHAD' | 'GOND' | 'MADHUBANI'
  appCacheVersion: number;
  updatedAt?: any;
  [key: string]: any;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  preventModalBackdropClose: false,
  submissionsEnabled: true,
  autoApprove: true,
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
  updateSetting: (key: string, value: any) => Promise<void>;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const raw = localStorage.getItem('kalakatha_admin_settings');
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...DEFAULT_APP_SETTINGS,
          ...parsed,
          preventModalBackdropClose:
            typeof parsed.preventModalBackdropClose === 'boolean'
              ? parsed.preventModalBackdropClose
              : Boolean(parsed.lockModalBackdrops),
          submissionsEnabled:
            typeof parsed.submissionsEnabled === 'boolean'
              ? parsed.submissionsEnabled
              : parsed.pauseTributeSubmissions !== undefined
              ? !parsed.pauseTributeSubmissions
              : true,
          autoApprove:
            typeof parsed.autoApprove === 'boolean'
              ? parsed.autoApprove
              : parsed.directArchivePublication !== undefined
              ? Boolean(parsed.directArchivePublication)
              : true,
          announcementBanner: {
            enabled:
              parsed.announcementBanner?.enabled ??
              parsed.announcementEnabled ??
              false,
            message:
              parsed.announcementBanner?.message ??
              parsed.announcementText ??
              '',
          },
          spotlightTradition:
            parsed.spotlightTradition ??
            (parsed.featuredTradition && parsed.featuredTradition !== 'None'
              ? parsed.featuredTradition.toUpperCase()
              : 'NONE'),
          appCacheVersion: parsed.appCacheVersion ?? 1,
        };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_APP_SETTINGS;
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const settingsDocRef = doc(db, 'app_settings', 'global');

    const unsubscribe = onSnapshot(
      settingsDocRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data() as Partial<AppSettings>;

          // Robust normalization supporting both canonical schema and fallback keys
          const normSubmissionsEnabled =
            typeof data.submissionsEnabled === 'boolean'
              ? data.submissionsEnabled
              : data.pauseTributeSubmissions !== undefined
              ? !data.pauseTributeSubmissions
              : true;

          const normAutoApprove =
            typeof data.autoApprove === 'boolean'
              ? data.autoApprove
              : data.directArchivePublication !== undefined
              ? Boolean(data.directArchivePublication)
              : true;

          const normAnnouncementBanner: AnnouncementBannerConfig = {
            enabled:
              typeof data.announcementBanner?.enabled === 'boolean'
                ? data.announcementBanner.enabled
                : typeof (data as any).announcementEnabled === 'boolean'
                ? (data as any).announcementEnabled
                : false,
            message:
              typeof data.announcementBanner?.message === 'string'
                ? data.announcementBanner.message
                : typeof (data as any).announcementText === 'string'
                ? (data as any).announcementText
                : '',
          };

          const normSpotlightTradition =
            typeof data.spotlightTradition === 'string'
              ? data.spotlightTradition
              : typeof (data as any).featuredTradition === 'string' && (data as any).featuredTradition !== 'None'
              ? (data as any).featuredTradition.toUpperCase()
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
                  'kalakatha_admin_auth',
                  'kalakatha_app_cache_version',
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
          // Document does not exist yet; seed default settings to Firestore
          const seedPayload = {
            ...DEFAULT_APP_SETTINGS,
            updatedAt: serverTimestamp(),
          };
          setDoc(settingsDocRef, seedPayload, { merge: true }).catch((err) => {
            console.warn('Could not seed initial app_settings/global:', err);
          });
          setSettings(DEFAULT_APP_SETTINGS);
        }
        setIsLoading(false);
      },
      (error) => {
        console.warn('Real-time listener on app_settings/global encountered an error:', error);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const updateSettings = async (partial: Partial<AppSettings>) => {
    setSettings((prev) => ({
      ...prev,
      ...partial,
    }));

    try {
      const settingsDocRef = doc(db, 'app_settings', 'global');
      await setDoc(
        settingsDocRef,
        {
          ...partial,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (err) {
      console.error('Failed to update app_settings/global in Firestore:', err);
      throw err;
    }
  };

  const updateSetting = async (key: string, value: any) => {
    await updateSettings({ [key]: value });
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        preventModalBackdropClose: settings.preventModalBackdropClose,
        submissionsEnabled: settings.submissionsEnabled,
        autoApprove: settings.autoApprove,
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
    return {
      settings: DEFAULT_APP_SETTINGS,
      preventModalBackdropClose: false,
      submissionsEnabled: true,
      autoApprove: true,
      announcementBanner: { enabled: false, message: '' },
      spotlightTradition: 'NONE',
      appCacheVersion: 1,
      pauseTributeSubmissions: false,
      directArchivePublication: true,
      announcementEnabled: false,
      announcementText: '',
      featuredTradition: 'None',
      isLoading: false,
      updateSetting: async () => {},
      updateSettings: async () => {},
    };
  }
  return context;
};
