import React, { useEffect, useRef } from 'react';
import { CloseX } from '../ArchivalIcons';
import { LivingPerspective } from '../../types/livingPerspective';
import { formatTributeDate } from '../lineage/TributeDossierModal';
import { useModalBackdropLock } from '../../utils/adminSettings';
import { perspectiveCategoryLabel, perspectiveTraditionLabel } from '../../data/mockPerspectives';
import { iconButton, quietButton, tag } from '../../lib/ui';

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

  const dateLabel = formatTributeDate(perspective.createdAt);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-ink/80"
      onClick={() => {
        if (!isBackdropLocked) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="perspective-reader-title"
    >
      <div
        className={`w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl ${
          isDark ? 'bg-night-card text-moon border border-night-line' : 'bg-paper-card text-ink'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`sticky top-0 px-6 sm:px-10 pt-6 pb-5 flex items-start justify-between gap-4 ${
            isDark ? 'bg-night-well' : 'bg-mist'
          }`}
        >
          <div className="min-w-0">
            <h2 id="perspective-reader-title" className="text-3xl md:text-4xl break-words">
              {perspective.contributorName}
            </h2>
            <p className="mt-1 text-base break-words">
              {perspective.location}
              {dateLabel && `, ${dateLabel}`}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            onClick={onClose}
            type="button"
            className={`${iconButton(isDark)} shrink-0 -mr-2`}
            aria-label="Close the story"
          >
            <CloseX size={24} monochrome />
          </button>
        </div>

        <div className="px-6 sm:px-10 py-8">
          <p className="text-lg sm:text-xl leading-relaxed whitespace-pre-line break-words max-w-[38em]">
            {perspective.story}
          </p>
          <p className="mt-8 flex flex-wrap items-center gap-3 text-[15px]">
            <span>
              {perspectiveTraditionLabel(perspective.tradition)}.{' '}
              {perspectiveCategoryLabel(perspective.category)}.
            </span>
            {perspective.status === 'draft' && <span className={tag(isDark)}>Draft</span>}
          </p>

          {((isOwner && onEdit) || (canDelete && onDelete)) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {isOwner && onEdit && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEdit();
                  }}
                  className={quietButton(isDark)}
                >
                  Edit
                </button>
              )}
              {canDelete && onDelete && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onDelete();
                  }}
                  className={quietButton(isDark)}
                >
                  Delete
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
