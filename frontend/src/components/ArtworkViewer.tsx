import React, { useEffect, useRef } from 'react';
import { GalleryItem } from '../types';
import { accentText } from '../lib/ui';
import { pageArt } from '../lib/smallArt';
import { CloseX } from './ArchivalIcons';
import { PictureCreditLine } from './PictureCreditLine';
import { ZoomablePicture } from './ZoomablePicture';

interface ArtworkViewerProps {
  artwork: GalleryItem;
  isDark: boolean;
  onClose: () => void;
}

/** An opened gallery picture with zoom, next to everything that is known about it. */
export const ArtworkViewer: React.FC<ArtworkViewerProps> = ({ artwork, isDark, onClose }) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Escape closes, Tab stays inside, the page behind keeps still, and focus goes back to the card
  useEffect(() => {
    const openedFrom = document.activeElement as HTMLElement | null;
    dialogRef.current?.querySelector<HTMLElement>('[data-close]')?.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const stops = dialogRef.current.querySelectorAll<HTMLElement>('button, a[href], [tabindex="0"]');
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      openedFrom?.focus({ preventScroll: true });
    };
  }, []);

  const label = 'text-[15px] font-semibold';

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-[60] bg-black/85 p-3 sm:p-6 flex animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="artwork-viewer-title"
    >
      <div
        className={`relative m-auto w-full max-w-6xl max-h-full rounded-2xl overflow-hidden shadow-2xl flex flex-col lg:grid lg:grid-cols-[3fr_2fr] ${
          isDark ? 'bg-[#181614] text-[#EDE5D8]' : 'bg-[#FAF6EE] text-[#181513]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          data-close
          onClick={onClose}
          type="button"
          className={`absolute top-3 right-3 z-10 w-11 h-11 rounded-full flex items-center justify-center shadow-lg cursor-pointer ${
            isDark ? 'bg-[#2C2621] hover:bg-[#3A332C]' : 'bg-white hover:bg-[#EAE2D4]'
          }`}
          aria-label="Close"
        >
          <CloseX size={20} />
        </button>
        <ZoomablePicture
          src={artwork.imageUrl}
          preview={pageArt(artwork.imageUrl)}
          alt={artwork.title}
          className="shrink-0 h-[46dvh] lg:h-[min(84dvh,46rem)]"
        />
        <div className="min-h-0 overflow-y-auto overscroll-contain p-6 sm:p-8 lg:pt-16 lg:max-h-[min(84dvh,46rem)]">
          <p className={`${label} ${accentText(isDark)}`}>{artwork.periodOrStyle}</p>
          <h2 id="artwork-viewer-title" className="mt-1.5 font-serif text-3xl leading-tight">
            {artwork.title}
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed">Materials of this style: {artwork.medium}</p>
          <p className="mt-4 text-base leading-relaxed">{artwork.description}</p>

          {artwork.motifs && artwork.motifs.length > 0 && (
            <div className="mt-5">
              <h3 className="font-serif text-xl">Motifs in this artwork</h3>
              <ul className="mt-1.5 list-disc pl-5 text-[15px] leading-relaxed">
                {artwork.motifs.map((motif) => (
                  <li key={motif}>{motif}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-5">
            <h3 className="font-serif text-xl">Colours in this artwork</h3>
            <ul className="mt-2.5 list-none p-0 flex flex-wrap gap-x-5 gap-y-3">
              {artwork.palette.map((hex, i) => (
                <li key={i} className="flex items-center gap-2 text-[15px]">
                  <span
                    aria-hidden="true"
                    className="w-8 h-8 rounded-full border border-current/20"
                    style={{ backgroundColor: hex }}
                  />
                  {hex}
                </li>
              ))}
            </ul>
          </div>

          <PictureCreditLine image={artwork.imageUrl} className="mt-6" />
        </div>
      </div>
    </div>
  );
};
