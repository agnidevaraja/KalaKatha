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
  requireTributeApproval: boolean;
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
  requireTributeApproval: false,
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

const getActiveAdminId = (): string => {
  try {
    if (typeof localStorage !== 'undefined') {
      const activeAdmin = localStorage.getItem('kalakatha_active_admin_id');
      if (activeAdmin) return activeAdmin;
      const explorerId = localStorage.getItem('kalakatha_explorer_id');
      if (explorerId) return explorerId;
    }
  } catch {
    // ignore
  }
  return 'achalesh_grade_10';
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
            requireTributeApproval: normRequireTributeApproval,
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
                  'kalakatha_active_admin_id',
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
          console.warn('[Firestore Sync] Document does not exist. Initializing defaults...');
          const adminId = getActiveAdminId();
          setDoc(
            settingsRef,
            {
              preventModalBackdropClose: false,
              submissionsEnabled: true,
              autoApprove: true,
              requireTributeApproval: false,
              announcementBanner: { enabled: false, message: '' },
              spotlightTradition: 'NONE',
              appCacheVersion: 1,
              adminId: adminId,
              updatedBy: adminId,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          ).catch((err) => {
            console.error('[Firestore Sync Error] Failed to initialize default app_settings/global:', err);
          });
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

  const updateSetting = async (key: string, value: any) => {
    try {
      console.log(`[Firestore Write] Attempting to set ${key} =`, value);
      const settingsRef = doc(db, 'app_settings', 'global');
      const adminId = getActiveAdminId();
      const payload: Record<string, any> = {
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
    } catch (err: any) {
      console.error(`[Firestore Write FAILED] Error writing ${key} to Firestore:`, err);
      alert(`Admin setting failed to sync to cloud: ${err.message}`);
      throw err;
    }
  };

  const updateSettings = async (partial: Partial<AppSettings>) => {
    try {
      console.log(`[Firestore Write] Attempting to update partial =`, partial);
      const settingsRef = doc(db, 'app_settings', 'global');
      const adminId = getActiveAdminId();
      const payload: Record<string, any> = {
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
    } catch (err: any) {
      console.error('[Firestore Write FAILED] Error writing partial to Firestore:', err);
      alert(`Admin setting failed to sync to cloud: ${err.message}`);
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
