import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp, CloseX, SpotlightRosette } from './ArchivalIcons';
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
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isOverflowing, setIsOverflowing] = useState<boolean>(false);
  const messageSpanRef = useRef<HTMLSpanElement | null>(null);

  // Re-appear and collapse if the announcement text is updated to a new message
  useEffect(() => {
    setIsExpanded(false);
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

  // Measure whether the single-line announcement truncates or overflows at the current viewport width
  useEffect(() => {
    if (!isEnabled || !message || isDismissed) return;
    const el = messageSpanRef.current;
    if (!el) return;

    const checkOverflow = () => {
      if (!isExpanded && el) {
        const clipped = el.scrollWidth > el.clientWidth + 1;
        setIsOverflowing(clipped || window.innerWidth < 768 || message.length > 52);
      }
    };

    checkOverflow();
    const rafId = window.requestAnimationFrame(checkOverflow);

    const observer = new ResizeObserver(checkOverflow);
    observer.observe(el);
    window.addEventListener('resize', checkOverflow);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', checkOverflow);
    };
  }, [isEnabled, message, isDismissed, isExpanded]);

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

  const canToggleExpand = isOverflowing || isExpanded || message.length > 45;

  return (
    <aside
      aria-label="Top site announcement"
      className={`relative z-[60] w-full max-w-full overflow-x-hidden px-3.5 sm:px-5 py-2.5 transition-all duration-200 border-b text-xs sm:text-sm font-medium shadow-sm flex items-start sm:items-center justify-between gap-2.5 ${
        isDark
          ? 'bg-[#1E1B18] border-[#3A332C] text-[#EDE5D8]'
          : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#181513]'
      }`}
    >
      <div
        onClick={() => {
          if (canToggleExpand) {
            setIsExpanded((prev) => !prev);
          }
        }}
        role={canToggleExpand ? 'button' : undefined}
        tabIndex={canToggleExpand ? 0 : undefined}
        aria-expanded={canToggleExpand ? isExpanded : undefined}
        onKeyDown={(e) => {
          if (canToggleExpand && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            setIsExpanded((prev) => !prev);
          }
        }}
        className={`flex-1 min-w-0 flex items-start sm:items-center justify-center gap-2 ${
          canToggleExpand ? 'cursor-pointer select-none' : ''
        }`}
      >
        <SpotlightRosette
          size={14}
          className={`shrink-0 mt-0.5 sm:mt-0 ${isDark ? 'text-[#EBB146]' : 'text-[#B33925]'}`}
        />
        <span
          ref={messageSpanRef}
          className={
            isExpanded
              ? 'whitespace-normal break-words text-left sm:text-center leading-relaxed'
              : 'truncate text-center'
          }
        >
          {message}
        </span>

        {canToggleExpand && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded((prev) => !prev);
            }}
            aria-expanded={isExpanded}
            aria-label={isExpanded ? 'Collapse full announcement' : 'Expand full announcement'}
            title={isExpanded ? 'Collapse announcement' : 'Read full announcement'}
            className={`shrink-0 inline-flex items-center justify-center p-0.5 rounded-md transition-colors cursor-pointer ${
              isDark
                ? 'text-[#EBB146] hover:bg-[#EBB146]/15'
                : 'text-[#B33925] hover:bg-[#B33925]/10'
            }`}
          >
            {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>
        )}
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
