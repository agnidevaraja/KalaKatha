import React, { useState, useEffect } from 'react';
import { CloseX, SpotlightRosette } from './ArchivalIcons';
import { useSettings } from '../context/SettingsContext';

interface AnnouncementRibbonProps {
  isDark: boolean;
}

export const AnnouncementRibbon: React.FC<AnnouncementRibbonProps> = ({ isDark }) => {
  const { announcementBanner } = useSettings();
  const isEnabled = announcementBanner?.enabled ?? false;
  const message = (announcementBanner?.message ?? '').trim();

  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('kalakatha_announcement_dismissed') === 'true';
    } catch {
      return false;
    }
  });

  // Re-appear if the announcement text is updated to a new message
  useEffect(() => {
    try {
      const lastDismissedMsg = sessionStorage.getItem('kalakatha_announcement_msg');
      if (lastDismissedMsg && lastDismissedMsg !== message) {
        setIsDismissed(false);
        sessionStorage.removeItem('kalakatha_announcement_dismissed');
      }
    } catch {
      // Ignore storage errors
    }
  }, [message]);

  if (!isEnabled || !message || isDismissed) {
    return null;
  }

  const handleDismiss = () => {
    setIsDismissed(true);
    try {
      sessionStorage.setItem('kalakatha_announcement_dismissed', 'true');
      sessionStorage.setItem('kalakatha_announcement_msg', message);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <aside
      aria-label="Top site announcement"
      className={`relative z-[60] w-full px-4 py-2.5 transition-colors border-b text-xs sm:text-sm font-medium shadow-sm flex items-center justify-between gap-3 ${
        isDark
          ? 'bg-[#1E1B18] border-[#3A332C] text-[#EDE5D8]'
          : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#181513]'
      }`}
    >
      <div className="flex-1 flex items-center justify-center gap-2 text-center truncate">
        <SpotlightRosette
          size={14}
          className={`shrink-0 ${isDark ? 'text-[#EBB146]' : 'text-[#B33925]'}`}
        />
        <span className="truncate">{message}</span>
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss announcement"
        className="shrink-0 p-1 rounded-md text-current/60 hover:text-current hover:bg-current/10 transition-colors cursor-pointer"
      >
        <CloseX size={15} />
      </button>
    </aside>
  );
};
