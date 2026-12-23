import React, { useEffect, useRef, useState } from 'react';
import { CloseX, ImageOff, Trash } from '../ArchivalIcons';
import { CommunityTribute } from '../../types/communityTribute';
import { TRIBUTE_TRADITION_LABELS } from '../../data/mockTributes';
import { ExampleEntryNotice, isExampleEntry } from '../ExampleEntryNotice';
import { useModalBackdropLock } from '../../utils/adminSettings';
import { sanitizeImageSrc } from '../../utils/urlSafety';

/** Circled numerals used for motif pins and pills (supports up to 10 motifs). */
export const CIRCLED_NUMERALS = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'];

export const circledNumeral = (n: number): string => CIRCLED_NUMERALS[n - 1] ?? `${n}.`;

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

  const labelText = isDark ? 'text-[#E05A47]' : 'text-[#B33925]';
  const traditionLabel = TRIBUTE_TRADITION_LABELS[tribute.traditionId];
  const dateLabel = formatTributeDate(tribute.createdAt);

  return (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md p-4 sm:p-6 sm:py-8 flex justify-center items-start animate-fade-in ${
        isBackdropLocked ? 'cursor-not-allowed' : 'cursor-pointer'
      }`}
      onClick={() => {
        if (!isBackdropLocked) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tribute-dossier-title"
    >
      <div
        className={`relative my-4 sm:my-6 w-[92vw] max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl border shadow-2xl ${
          isDark
            ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]'
            : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Image Viewport */}
        <div className="relative w-full bg-black/5">
          {/* Toolbar: motif toggle + close */}
          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex items-center gap-2">
            {tribute.motifs.length > 0 && !imageFailed && (
              <div
                role="group"
                aria-label="Image annotation mode"
                className={`flex items-center rounded-full border p-0.5 shadow-lg text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold ${
                  isDark ? 'bg-[#181614]/95 border-[#2C2621]' : 'bg-white/95 border-[#E0D7C7]'
                }`}
              >
                <button
                  type="button"
                  aria-pressed={!showMotifs}
                  onClick={() => setShowMotifs(false)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-full transition-colors cursor-pointer ${
                    !showMotifs
                      ? isDark
                        ? 'bg-[#EBB146] text-[#0D0C0B]'
                        : 'bg-[#B33925] text-[#FAF6EE]'
                      : isDark
                      ? 'text-[#EDE5D8]/80 hover:text-[#FAF6EE]'
                      : 'text-[#181513]/75 hover:text-[#181513]'
                  }`}
                >
                  Clean Canvas
                </button>
                <button
                  type="button"
                  aria-pressed={showMotifs}
                  onClick={() => setShowMotifs(true)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-full transition-colors cursor-pointer ${
                    showMotifs
                      ? isDark
                        ? 'bg-[#EBB146] text-[#0D0C0B]'
                        : 'bg-[#B33925] text-[#FAF6EE]'
                      : isDark
                      ? 'text-[#EDE5D8]/80 hover:text-[#FAF6EE]'
                      : 'text-[#181513]/75 hover:text-[#181513]'
                  }`}
                >
                  Marked Motifs
                </button>
              </div>
            )}
            <button
              ref={closeBtnRef}
              onClick={onClose}
              type="button"
              className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center border shadow-lg transition-transform hover:scale-110 cursor-pointer ${
                isDark
                  ? 'bg-[#181614]/90 text-[#EDE5D8] border-[#2C2621] hover:bg-[#2C2621]'
                  : 'bg-white/95 text-[#181513] border-[#E0D7C7] hover:bg-[#EAE2D4]'
              }`}
              aria-label="Close dossier"
            >
              <CloseX size={18} />
            </button>
          </div>

          <div className="w-full flex items-center justify-center px-3 pb-3 pt-16 sm:px-5 sm:pb-5 sm:pt-16">
            {imageFailed ? (
              <div className="w-full h-56 flex flex-col items-center justify-center gap-2 text-sm opacity-70">
                <ImageOff size={28} />
                <span>This artwork image could not be loaded.</span>
              </div>
            ) : (
              <div className="relative inline-block max-w-full">
                <img
                  src={safeImageUrl}
                  alt={tribute.title}
                  onError={() => setImageFailed(true)}
                  className="block w-auto max-w-full h-auto max-h-[44vh] sm:max-h-[48vh] object-contain rounded-lg shadow-sm"
                />
                {showMotifs &&
                  tribute.motifs.map((m) => {
                    const isActive = activeMotifId === m.id;
                    return (
                      <span
                        key={m.id}
                        title={m.title}
                        aria-label={`Motif ${m.id}: ${m.title}`}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 shadow-lg transition-transform pointer-events-none ${
                          isDark
                            ? 'bg-[#EBB146] text-[#0D0C0B] border-[#0D0C0B]'
                            : 'bg-[#B33925] text-[#FAF6EE] border-[#FAF6EE]'
                        } ${isActive ? 'scale-125' : ''}`}
                        style={{ left: `${m.x}%`, top: `${m.y}%` }}
                      >
                        {m.id}
                      </span>
                    );
                  })}
              </div>
            )}
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          {/* Metadata Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 border-current/10">
            <span className={`text-xs uppercase tracking-widest font-semibold ${labelText}`}>
              Artist: {tribute.artistName}
              {tribute.artistRole ? ` · ${tribute.artistRole}` : ''}
            </span>
            <span
              className={`px-2.5 py-1 rounded text-[11px] font-mono font-semibold uppercase tracking-wider ${
                isDark
                  ? 'bg-[#EBB146]/15 text-[#EBB146] border border-[#EBB146]/30'
                  : 'bg-[#B33925]/10 text-[#B33925] border border-[#B33925]/25'
              }`}
            >
              {traditionLabel}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-current/70">
            <span>{tribute.mediumUsed}</span>
            {dateLabel && <span>{dateLabel}</span>}
          </div>

          {isExampleEntry(tribute.id) && (
            <ExampleEntryNotice isDark={isDark} variant="banner" kind="artwork" />
          )}

          {/* Title */}
          <h3 id="tribute-dossier-title" className="font-serif text-3xl font-normal leading-tight">
            {tribute.title}
          </h3>

          {/* Artwork Description */}
          {tribute.description && (
            <div className="space-y-1">
              <span className="text-[11px] uppercase tracking-wider font-semibold opacity-70 block">
                Description:
              </span>
              <p className="text-sm text-current/85 leading-relaxed whitespace-pre-line">
                {tribute.description}
              </p>
            </div>
          )}

          {/* Curatorial Reflection */}
          <div className="space-y-1">
            <span className="text-[11px] uppercase tracking-wider font-semibold opacity-70 block">
              Curatorial Reflection:
            </span>
            <p className="text-sm text-current/80 leading-relaxed whitespace-pre-line">
              {tribute.statement}
            </p>
          </div>

          {/* Canonical Motifs Identified */}
          {tribute.motifs.length > 0 && (
            <div className="pt-1">
              <span className="text-[11px] uppercase tracking-wider font-semibold opacity-70 block mb-1.5">
                Canonical Motifs Identified:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {tribute.motifs.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onMouseEnter={() => setActiveMotifId(m.id)}
                    onMouseLeave={() => setActiveMotifId(null)}
                    onFocus={() => setActiveMotifId(m.id)}
                    onBlur={() => setActiveMotifId(null)}
                    onClick={() => setShowMotifs(true)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                      isDark
                        ? 'bg-[#1C1916] border-[#2C2621] text-[#EBB146] hover:border-[#EBB146]/50'
                        : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#B33925] hover:border-[#B33925]/40'
                    }`}
                  >
                    {circledNumeral(m.id)} {m.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Extracted Mineral & Botanical Swatches */}
          {tribute.swatches.length > 0 && (
            <div className="pt-2">
              <span className="text-[11px] uppercase tracking-wider font-semibold opacity-70 block mb-2">
                Extracted Mineral &amp; Botanical Swatches:
              </span>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                {tribute.swatches.map((s, i) => (
                  <div key={`${s.hex}-${i}`} className="flex items-center gap-2 text-xs">
                    <span
                      className="w-6 h-6 rounded-full border border-black/20 shadow-sm shrink-0"
                      style={{ backgroundColor: s.hex }}
                    />
                    <span className="flex flex-col leading-tight">
                      <span className="font-medium">{s.label}</span>
                      <span className="text-[10px] font-mono opacity-70">{s.hex.toUpperCase()}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-current/10 flex items-center justify-between gap-3">
            {canDelete && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer"
              >
                <Trash size={14} />
                <span>Delete Artwork</span>
              </button>
            ) : <div />}
            <button
              onClick={onClose}
              type="button"
              className={`px-5 py-2.5 rounded-lg text-xs uppercase tracking-wider font-semibold cursor-pointer ${
                isDark
                  ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90'
                  : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90'
              }`}
            >
              Close Dossier
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
