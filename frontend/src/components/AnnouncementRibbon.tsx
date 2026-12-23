import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp, CloseX } from './ArchivalIcons';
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
      aria-label="Message from the site"
      className={`relative z-[60] w-full px-4 sm:px-6 lg:px-12 py-1 text-[17px] font-semibold flex items-center justify-between gap-3 ${
        isDark ? 'bg-night-line text-moon' : 'bg-ink text-paper'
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
        className={`flex-1 min-w-0 flex items-center gap-2 ${
          canToggleExpand ? 'cursor-pointer select-none' : ''
        }`}
      >
        <span
          ref={messageSpanRef}
          className={
            isExpanded
              ? 'whitespace-normal break-words py-2 leading-snug'
              : 'truncate'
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
            aria-label={isExpanded ? 'Show less' : 'Show the whole message'}
            title={isExpanded ? 'Show less' : 'Show the whole message'}
            className="shrink-0 w-11 h-11 inline-flex items-center justify-center cursor-pointer"
          >
            {isExpanded ? <ChevronUp size={18} monochrome /> : <ChevronDown size={18} monochrome />}
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Close this message"
        className="shrink-0 -mr-3 w-11 h-11 inline-flex items-center justify-center cursor-pointer"
      >
        <CloseX size={18} monochrome />
      </button>
    </aside>
  );
};
