import React, { useEffect, useRef } from 'react';
import { CloseX, TerritorialPin, Calendar, Trash, ArtisanBrush, TalapatraScroll } from '../ArchivalIcons';
import { LivingPerspective } from '../../types/livingPerspective';
import { formatTributeDate } from '../lineage/TributeDossierModal';
import { useModalBackdropLock } from '../../utils/adminSettings';
import { ExampleEntryNotice, isExampleEntry } from '../ExampleEntryNotice';

interface PerspectiveReaderModalProps {
  perspective: LivingPerspective;
  isDark: boolean;
  isOwner?: boolean;
  canDelete?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  onClose: () => void;
}

export const PerspectiveReaderModal: React.FC<PerspectiveReaderModalProps> = ({
  perspective,
  isDark,
  isOwner = false,
  canDelete = false,
  onEdit,
  onDelete,
  onClose,
}) => {
  const [isBackdropLocked] = useModalBackdropLock();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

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
  const accentText = isDark ? 'text-[#EBB146]' : 'text-[#B33925]';
  const dateLabel = formatTributeDate(perspective.createdAt);

  return (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md p-4 sm:p-6 sm:py-10 flex justify-center items-start animate-fade-in ${
        isBackdropLocked ? 'cursor-not-allowed' : 'cursor-pointer'
      }`}
      onClick={() => {
        if (!isBackdropLocked) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="perspective-reader-title"
    >
      <div
        className={`relative my-4 sm:my-6 w-[92vw] max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl border shadow-2xl cursor-default ${
          isDark
            ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]'
            : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Metadata Banner */}
        <div
          className={`px-6 sm:px-8 py-5 border-b flex items-start justify-between gap-4 ${
            isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#F4EFE5] border-[#E0D7C7]'
          }`}
        >
          <div className="space-y-2">
            {isExampleEntry(perspective.id) && (
              <ExampleEntryNotice isDark={isDark} variant="banner" kind="story" />
            )}
            <div className="flex flex-wrap items-center gap-2">
              {/* Category Lens Pill */}
              <span
                className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider border ${
                  isDark
                    ? 'bg-[#EBB146]/15 text-[#EBB146] border-[#EBB146]/30'
                    : 'bg-[#B33925]/10 text-[#B33925] border-[#B33925]/25'
                }`}
              >
                {perspective.category.toUpperCase()}
              </span>

              {/* Tradition Badge */}
              <span
                className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider border ${
                  isDark
                    ? 'bg-[#221F1C] text-[#EDE5D8] border-[#3A332C]'
                    : 'bg-[#FAF6EE] text-[#181513] border-[#D8CFC0]'
                }`}
              >
                {perspective.tradition}
              </span>

              {perspective.status === 'draft' && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-stone-500/15 text-stone-600 dark:text-stone-300 border border-stone-500/35">
                  DRAFT
                </span>
              )}
            </div>

            <h3
              id="perspective-reader-title"
              className="font-serif text-2xl sm:text-3xl font-normal leading-tight"
            >
              {perspective.contributorName}
            </h3>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs opacity-75 font-sans">
              <span className={`font-semibold ${labelText}`}>
                Contributor: {perspective.contributorName}
              </span>
              <span>&bull;</span>
              <span className="inline-flex items-center gap-1">
                <TerritorialPin size={12} className="opacity-70" />
                <span>{perspective.location}</span>
              </span>
              {dateLabel && (
                <>
                  <span>&bull;</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={12} className="opacity-70" />
                    <span>{dateLabel}</span>
                  </span>
                </>
              )}
            </div>
          </div>

          <button
            ref={closeBtnRef}
            onClick={onClose}
            type="button"
            className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center border shadow-sm transition-transform hover:scale-105 cursor-pointer ${
              isDark
                ? 'bg-[#181614] text-[#EDE5D8] border-[#2C2621] hover:bg-[#2C2621]'
                : 'bg-white text-[#181513] border-[#E0D7C7] hover:bg-[#EAE2D4]'
            }`}
            aria-label="Close story reader"
          >
            <CloseX size={18} />
          </button>
        </div>

        {/* Full Story Body */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 opacity-65">
              <TalapatraScroll size={14} className={accentText} />
              <span className="text-[11px] font-mono uppercase tracking-widest font-semibold">
                Full Cultural Reflection &amp; Story
              </span>
            </div>

            <div className="text-sm sm:text-base text-current/90 leading-relaxed whitespace-pre-line font-sans">
              {perspective.story}
            </div>
          </div>

          {/* Footer Action Bar */}
          <div className="pt-5 border-t border-current/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {isOwner && onEdit && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEdit();
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
                    isDark
                      ? 'border-[#EBB146]/40 text-[#EBB146] hover:bg-[#EBB146]/10'
                      : 'border-[#B33925]/40 text-[#B33925] hover:bg-[#B33925]/10'
                  }`}
                >
                  <ArtisanBrush size={14} />
                  <span>Edit Story</span>
                </button>
              )}

              {canDelete && onDelete && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onDelete();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer"
                >
                  <Trash size={14} />
                  <span>Delete Story</span>
                </button>
              )}
            </div>

            <button
              onClick={onClose}
              type="button"
              className={`px-5 py-2.5 rounded-lg text-xs uppercase tracking-wider font-semibold cursor-pointer ${
                isDark
                  ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90'
                  : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90'
              }`}
            >
              Close Story
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

