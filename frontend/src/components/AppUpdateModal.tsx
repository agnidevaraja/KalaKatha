import React, { useEffect, useState } from 'react';
import { isAndroidWebView } from '../lib/firebase';
import { getAndroidAppVersion, triggerNativeDownloadIfAvailable } from '../lib/androidBridge';
import { useModalBehavior } from '../lib/useModalBehavior';
import { CloseX, Download } from './ArchivalIcons';
import { iconButton, primaryButton, quietButton } from '../lib/ui';

interface AppVersionManifest {
  versionCode: number;
  versionName?: string;
  apkUrl?: string;
}

const DISMISSED_KEY = 'kalakatha_dismissed_update_v';
/** Legacy APK builds before versionCode exposure are assumed to be version 37 or earlier. */
const LEGACY_APK_MAX_VERSION = 37;

interface AppUpdateModalProps {
  isDark: boolean;
}

/**
 * In-app APK update pop-up. Runs strictly inside the Android APK WebView — never on the web site.
 */
export const AppUpdateModal: React.FC<AppUpdateModalProps> = ({ isDark }) => {
  const [available, setAvailable] = useState<{
    versionCode: number;
    versionName: string;
    currentVersionCode: number | null;
    apkUrl: string;
  } | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const dismiss = () => {
    if (available) {
      try {
        sessionStorage.setItem(DISMISSED_KEY, String(available.versionCode));
      } catch {
        // Ignore storage errors
      }
    }
    setAvailable(null);
  };

  const modalRef = useModalBehavior(Boolean(available), dismiss);

  useEffect(() => {
    if (typeof window === 'undefined' || !isAndroidWebView()) return;
    let active = true;

    const checkForUpdate = async () => {
      try {
        const res = await fetch(`/app-version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return;
        const manifest = (await res.json()) as Partial<AppVersionManifest>;
        const latestCode =
          typeof manifest.versionCode === 'number' && Number.isFinite(manifest.versionCode)
            ? Math.floor(manifest.versionCode)
            : 0;
        if (latestCode <= 0) return;

        try {
          if (sessionStorage.getItem(DISMISSED_KEY) === String(latestCode)) {
            return;
          }
        } catch {
          // Ignore storage errors
        }

        const installed = getAndroidAppVersion();
        const isOutdated =
          installed !== null
            ? installed.versionCode < latestCode
            : latestCode > LEGACY_APK_MAX_VERSION;

        if (!active || !isOutdated) return;

        const safeApkUrl =
          typeof manifest.apkUrl === 'string' && manifest.apkUrl.startsWith('/')
            ? manifest.apkUrl
            : `/kala-katha.apk?v=${latestCode}`;

        setAvailable({
          versionCode: latestCode,
          versionName:
            typeof manifest.versionName === 'string' && manifest.versionName.trim()
              ? manifest.versionName.trim()
              : `1.0.${latestCode}`,
          currentVersionCode: installed ? installed.versionCode : null,
          apkUrl: safeApkUrl,
        });
      } catch {
        // Silent when offline or version manifest unavailable
      }
    };

    void checkForUpdate();
    return () => {
      active = false;
    };
  }, []);

  if (!available) return null;

  const handleUpdateNow = () => {
    setIsDownloading(true);
    const fileName = `kala-katha-v${available.versionCode}.apk`;
    const handled = triggerNativeDownloadIfAvailable(
      available.apkUrl,
      fileName,
      'application/vnd.android.package-archive'
    );
    if (!handled) {
      const link = document.createElement('a');
      link.href = available.apkUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
    window.setTimeout(() => {
      setIsDownloading(false);
      dismiss();
    }, 900);
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-ink/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-update-title"
    >
      <div
        ref={modalRef}
        className={`w-full max-w-md max-h-[90vh] overflow-y-auto p-6 sm:p-8 rounded-2xl ${
          isDark ? 'bg-night-card text-moon border border-night-line' : 'bg-paper-card text-ink'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="app-update-title" className="text-3xl">
            Update available
          </h2>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Close"
            className={`${iconButton(isDark)} -mt-1 -mr-2`}
          >
            <CloseX size={22} monochrome />
          </button>
        </div>

        <p className="mt-3 text-base leading-relaxed">
          A newer version of the KalāKathā Android app (version {available.versionCode}) is ready.
          {available.currentVersionCode !== null && (
            <> You are currently using version {available.currentVersionCode}.</>
          )}
        </p>
        <p className={`mt-2 text-[15px] leading-relaxed ${isDark ? 'text-moon/80' : 'text-ink/75'}`}>
          Tap Update now to download the latest file. Open it from your Downloads to finish updating.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            autoFocus
            onClick={handleUpdateNow}
            disabled={isDownloading}
            className={primaryButton(isDark)}
          >
            <Download size={18} monochrome />
            <span>{isDownloading ? 'Starting download…' : 'Update now'}</span>
          </button>
          <button type="button" onClick={dismiss} className={quietButton(isDark)}>
            Not now
          </button>
        </div>
      </div>
    </div>
  );
};
