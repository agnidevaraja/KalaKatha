import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CloseX } from './ArchivalIcons';
import { iconButton } from '../lib/ui';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
}

/** The curator's note. Mounted on the body so that no parent can clip it. */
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

  const link = `font-semibold underline underline-offset-4 ${
    isDark ? 'text-marigold' : ''
  }`;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-ink/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-curator-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl ${
          isDark ? 'bg-night-card text-moon border border-night-line' : 'bg-paper-card text-ink'
        }`}
      >
        <div
          className={`sticky top-0 px-6 sm:px-10 pt-6 pb-5 flex items-start justify-between gap-4 ${
            isDark ? 'bg-night-well' : 'bg-mist'
          }`}
        >
          <h2 id="about-curator-title" className="text-4xl">
            About KalāKathā: Curator's Note
          </h2>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="Close"
            className={`${iconButton(isDark)} shrink-0 -mr-2`}
          >
            <CloseX size={24} monochrome />
          </button>
        </div>

        <div className="px-6 sm:px-10 py-8 space-y-5 text-lg leading-relaxed">
          <p>
            Growing up, rituals and festivals felt like things you just followed because family did. Spending a year and a half studying at a traditional{' '}
            <a
              href="https://www.youtube.com/watch?v=_sneqtX6TC0&list=PL06ZLT1E8VKIq8ssbGripICuTGqsPN0xc&index=2"
              target="_blank"
              rel="noopener noreferrer"
              className={link}
            >
              Gurukulam (Anaadi Foundation)
            </a>{' '}
            changed that, as learning systems like Ayurveda and Ganita showed me there was actual observational science and reasoning behind Indian traditions.
          </p>
          <p>
            Later, co-hosting the podcast{' '}
            <a
              href="https://www.youtube.com/watch?v=fzd9AIHoOmA&t=3s"
              target="_blank"
              rel="noopener noreferrer"
              className={link}
            >
              Stories We Tell
            </a>{' '}
            made me realize how closely traditional folk art grew alongside oral storytelling. Today in cities, patterns like Warli or Kalamkari end up printed on bags and mugs as plain decoration without anyone knowing the symbols, natural dyes, or the communities behind them. KalāKathā is built to look past just the surface designs and decode the real stories, motifs, and material science behind these living art forms.
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
};
