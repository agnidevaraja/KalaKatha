import React, { useEffect } from 'react';
import { useModalBackdropLock } from '../../utils/adminSettings';
import { dangerButton, quietButton } from '../../lib/ui';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  isDark: boolean;
  artworkTitle: string;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  isDark,
  artworkTitle,
  isDeleting,
  onConfirm,
  onCancel,
}) => {
  const [isBackdropLocked] = useModalBackdropLock();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBackdropLocked && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isBackdropLocked, isDeleting, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-desc"
      onClick={() => {
        if (!isBackdropLocked && !isDeleting) onCancel();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/80"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-md max-h-[88vh] overflow-y-auto p-6 sm:p-8 ${
          isDark ? 'bg-night-card text-moon' : 'bg-paper text-ink'
        }`}
      >
        <h2 id="delete-dialog-title" className="text-3xl">
          Delete this artwork?
        </h2>
        <p id="delete-dialog-desc" className="mt-3 text-[17px] break-words">
          “{artworkTitle}” will be gone for good. You can’t bring it back.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={onConfirm} disabled={isDeleting} className={dangerButton}>
            {isDeleting ? 'Deleting' : 'Delete the artwork'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className={quietButton(isDark)}
          >
            Keep it
          </button>
        </div>
      </div>
    </div>
  );
};
