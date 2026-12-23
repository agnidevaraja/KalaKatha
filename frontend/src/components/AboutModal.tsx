import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CloseX, ExternalLink } from './ArchivalIcons';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
}

/**
 * About KalāKathā: Curator's Note Modal
 * Accessible modal displaying the founding ethos, gurukulam observational science origins,
 * and storytelling context behind KalāKathā.
 * Uses createPortal to mount directly to document.body, ensuring it is never trapped
 * by ancestor elements that declare `backdrop-filter`, `transform`, or `overflow`.
 */
export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose, isDark }) => {
  // ESC key handler and body scroll lock
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-curator-title"
    >
      {/* Full-screen Backdrop Overlay */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-fade-in cursor-pointer"
        aria-hidden="true"
      />

      {/* Modal Dialog Card */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-[92vw] max-w-xl max-h-[88vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden my-auto animate-fade-in z-10 ${
          isDark
            ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8] sanctum-grain'
            : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513] parchment-grain'
        }`}
      >
        {/* Header */}
        <div
          className={`flex items-start justify-between px-6 py-5 sm:px-8 sm:py-6 border-b shrink-0 ${
            isDark ? 'border-[#2C2621]' : 'border-[#E0D7C7]'
          }`}
        >
          <div className="flex flex-col gap-1 pr-6">
            <span
              className={`text-[11px] uppercase tracking-widest font-semibold ${
                isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
              }`}
            >
              Curator's Note
            </span>
            <h2
              id="about-curator-title"
              className={`font-serif text-2xl sm:text-3xl font-normal tracking-tight ${
                isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
              }`}
            >
              About KalāKathā: Curator's Note
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Curator's Note"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-current/10 transition-colors cursor-pointer shrink-0 -mr-2 -mt-1 text-current/70 hover:text-current"
          >
            <CloseX size={18} />
          </button>
        </div>

        {/* Scrollable Body Content */}
        <div className="px-6 py-6 sm:px-8 sm:py-7 overflow-y-auto space-y-5 text-sm sm:text-base leading-relaxed font-sans">
          <p className={isDark ? 'text-[#EDE5D8]/95' : 'text-[#2C221E]'}>
            Growing up, rituals and festivals felt like things you just followed because family did. Spending a year and a half studying at a traditional{' '}
            <a
              href="https://www.youtube.com/watch?v=_sneqtX6TC0&list=PL06ZLT1E8VKIq8ssbGripICuTGqsPN0xc&index=2"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 font-semibold underline underline-offset-4 transition-colors ${
                isDark
                  ? 'text-[#EBB146] hover:text-[#FFC966] decoration-[#EBB146]/50 hover:decoration-[#FFC966]'
                  : 'text-[#B33925] hover:text-[#8E2817] decoration-[#B33925]/50 hover:decoration-[#8E2817]'
              }`}
            >
              <span>Gurukulam (Anaadi Foundation)</span>
              <ExternalLink size={13} className="shrink-0" />
            </a>{' '}
            changed that, as learning systems like Ayurveda and Ganita showed me there was actual observational science and reasoning behind Indian traditions.
          </p>

          <p className={isDark ? 'text-[#EDE5D8]/95' : 'text-[#2C221E]'}>
            Later, co-hosting the podcast{' '}
            <a
              href="https://www.youtube.com/watch?v=fzd9AIHoOmA&t=3s"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 font-semibold underline underline-offset-4 transition-colors ${
                isDark
                  ? 'text-[#EBB146] hover:text-[#FFC966] decoration-[#EBB146]/50 hover:decoration-[#FFC966]'
                  : 'text-[#B33925] hover:text-[#8E2817] decoration-[#B33925]/50 hover:decoration-[#8E2817]'
              }`}
            >
              <span>Stories We Tell</span>
              <ExternalLink size={13} className="shrink-0" />
            </a>{' '}
            made me realize how closely traditional folk art grew alongside oral storytelling. Today in cities, patterns like Warli or Kalamkari end up printed on bags and mugs as plain decoration without anyone knowing the symbols, natural dyes, or the communities behind them. KalāKathā is built to look past just the surface designs and decode the real stories, motifs, and material science behind these living art forms.
          </p>
        </div>

        {/* Footer */}
        <div
          className={`px-6 py-4 sm:px-8 sm:py-5 border-t flex justify-end shrink-0 ${
            isDark ? 'border-[#2C2621]' : 'border-[#E0D7C7]'
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            className={`px-5 py-2.5 rounded-xl text-xs uppercase tracking-widest font-semibold cursor-pointer transition-colors shadow-sm ${
              isDark
                ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#F2BE5E]'
                : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D]'
            }`}
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
