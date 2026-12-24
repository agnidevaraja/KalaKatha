import React, { useEffect, useRef, useState } from 'react';
import { CloseX, ImageOff } from '../ArchivalIcons';
import { CommunityTribute } from '../../types/communityTribute';
import { TRIBUTE_TRADITION_LABELS, isExampleTribute } from '../../data/mockTributes';
import { PictureCreditLine } from '../PictureCreditLine';
import { useModalBackdropLock } from '../../utils/adminSettings';
import { sanitizeImageSrc } from '../../utils/urlSafety';
import { accentText, iconButton, quietButton } from '../../lib/ui';

/** Formats an ISO date string as e.g. "18 October 2026". */
export const formatTributeDate = (iso: string): string => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
};

interface TributeDossierModalProps {
  tribute: CommunityTribute;
  isDark: boolean;
  onClose: () => void;
  canDelete?: boolean;
  onDelete?: () => void;
}

export const TributeDossierModal: React.FC<TributeDossierModalProps> = ({
  tribute,
  isDark,
  onClose,
  canDelete = false,
  onDelete,
}) => {
  const [isBackdropLocked] = useModalBackdropLock();
  const [showMotifs, setShowMotifs] = useState<boolean>(true);
  const safeImageUrl = sanitizeImageSrc(tribute.imageUrl);
  const [imageFailed, setImageFailed] = useState<boolean>(!safeImageUrl);
  const [activeMotifId, setActiveMotifId] = useState<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Escape to close, lock background scroll, focus the close button
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBackdropLocked) onCloseRef.current();
    };
    window.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isBackdropLocked]);

  const traditionLabel = TRIBUTE_TRADITION_LABELS[tribute.traditionId];
  const dateLabel = formatTributeDate(tribute.createdAt);
  const hasMotifs = tribute.motifs.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-ink/80"
      onClick={() => {
        if (!isBackdropLocked) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tribute-dossier-title"
    >
      <div
        className={`w-full max-w-6xl max-h-[92vh] overflow-y-auto lg:overflow-hidden lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] rounded-2xl ${
          isDark ? 'bg-night-card text-moon border border-night-line' : 'bg-paper-card text-ink'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`relative flex items-center justify-center lg:h-[92vh] lg:max-h-[52rem] ${
            isDark ? 'bg-night-well' : 'bg-mist'
          }`}
        >
          {imageFailed ? (
            <div className="h-64 p-6 flex flex-col items-center justify-center gap-2 text-center">
              <ImageOff size={30} monochrome />
              <span>This picture didn’t load</span>
            </div>
          ) : (
            <div className="relative inline-block max-w-full">
              <img
                src={safeImageUrl}
                alt={tribute.title}
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="block w-auto max-w-full h-auto max-h-[56vh] lg:max-h-[min(92vh,52rem)]"
              />
              {showMotifs &&
                tribute.motifs.map((m) => (
                  <span
                    key={m.id}
                    aria-hidden="true"
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-base font-bold border-2 pointer-events-none ${
                      isDark
                        ? 'bg-marigold text-night border-night'
                        : 'bg-madder text-paper border-paper'
                    } ${activeMotifId === m.id ? 'scale-140' : ''}`}
                    style={{ left: `${m.x}%`, top: `${m.y}%` }}
                  >
                    {m.id}
                  </span>
                ))}
            </div>
          )}
        </div>

        <div className="p-6 sm:p-9 lg:h-[92vh] lg:max-h-[52rem] lg:overflow-y-auto text-base space-y-7">
          <div>
            <div className="flex items-start justify-between gap-4">
              <h2 id="tribute-dossier-title" className="text-3xl md:text-4xl break-words min-w-0">
                {tribute.title}
              </h2>
              <button
                ref={closeBtnRef}
                onClick={onClose}
                type="button"
                className={`${iconButton(isDark)} shrink-0 -mt-1 -mr-2 max-lg:fixed max-lg:top-9 max-lg:right-7 max-lg:z-10 ${
                  isDark ? 'max-lg:bg-night-card' : 'max-lg:bg-paper'
                }`}
                aria-label="Close"
              >
                <CloseX size={24} monochrome />
              </button>
            </div>
            <p className={`mt-2 font-semibold break-words ${accentText(isDark)}`}>
              By {tribute.artistName}
              {tribute.artistRole ? `, ${tribute.artistRole}` : ''}
              {dateLabel && `, ${dateLabel}`}
            </p>
            <p className="break-words">
              {traditionLabel}
              {tribute.mediumUsed && `. Medium: ${tribute.mediumUsed}`}
            </p>
          </div>

          {isExampleTribute(tribute.id) && (
            <div className="text-[15px]">
              <p>
                This artwork is an illustrative example provided by KalāKathā. It is not a community submission.
              </p>
              <PictureCreditLine image={tribute.imageUrl} className="mt-2" />
            </div>
          )}

          {tribute.description && (
            <div>
              <h3 className="text-xl mb-1">Description</h3>
              <p className="whitespace-pre-line break-words">{tribute.description}</p>
            </div>
          )}
          {tribute.statement && (
            <div>
              <h3 className="text-xl mb-1">Curatorial Reflection</h3>
              <p className="whitespace-pre-line break-words">{tribute.statement}</p>
            </div>
          )}

          {hasMotifs && (
            <div>
              <h3 className="text-xl mb-2">Canonical Motifs Identified</h3>
              <ol className="list-none p-0 m-0">
                {tribute.motifs.map((m) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveMotifId(m.id)}
                      onMouseLeave={() => setActiveMotifId(null)}
                      onFocus={() => setActiveMotifId(m.id)}
                      onBlur={() => setActiveMotifId(null)}
                      onClick={() => {
                        setShowMotifs(true);
                        setActiveMotifId(m.id);
                      }}
                      className={`w-full min-h-11 px-2 -mx-2 rounded-lg flex items-center gap-3 text-left cursor-pointer ${
                        activeMotifId === m.id ? (isDark ? 'bg-night-raised' : 'bg-mist') : ''
                      }`}
                    >
                      <span className="font-bold w-5 shrink-0">{m.id}</span>
                      <span className="break-words min-w-0">{m.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
              {!imageFailed && (
                <button
                  type="button"
                  aria-pressed={!showMotifs}
                  onClick={() => setShowMotifs((shown) => !shown)}
                  className="min-h-11 font-semibold underline underline-offset-4 cursor-pointer"
                >
                  {showMotifs ? 'Hide the numbers on the picture' : 'Show the numbers on the picture'}
                </button>
              )}
            </div>
          )}

          {tribute.swatches.length > 0 && (
            <div>
              <h3 className="text-xl mb-3">Extracted Mineral &amp; Botanical Swatches</h3>
              <ul className="list-none p-0 m-0 space-y-2">
                {tribute.swatches.map((s, i) => (
                  <li key={`${s.hex}-${i}`} className="flex items-center gap-3">
                    <span
                      className={`w-10 h-10 rounded-full shrink-0 border ${isDark ? 'border-night-line' : 'border-line'}`}
                      style={{ backgroundColor: s.hex }}
                    />
                    <span className="break-words min-w-0">
                      {s.label}, {s.hex.toUpperCase()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {canDelete && onDelete && (
            <button
              type="button"
              onClick={() => {
                onDelete();
                onClose();
              }}
              className={quietButton(isDark)}
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
