import React, { useEffect } from 'react';
import { Trash, AlertTriangle, RefreshSync } from '../ArchivalIcons';
import { useModalBackdropLock } from '../../utils/adminSettings';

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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-[92vw] max-w-md max-h-[88vh] overflow-y-auto rounded-2xl border p-6 shadow-2xl space-y-5 ${
          isDark ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]' : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-rose-500/15 text-rose-500 shrink-0">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h3 id="delete-dialog-title" className="font-serif text-lg font-normal">
              Delete Artwork?
            </h3>
            <p className="text-xs text-current/60">This action cannot be undone.</p>
          </div>
        </div>

        <p id="delete-dialog-desc" className="text-sm text-current/80 leading-relaxed">
          Are you sure you want to delete <span className="font-semibold italic">"{artworkTitle}"</span> from the Hall of Living Lineage?
        </p>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className={`px-4 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 ${
              isDark
                ? 'border-[#2C2621] text-[#EDE5D8] hover:bg-[#1E1B18]'
                : 'border-[#E0D7C7] text-[#181513] hover:bg-[#F2ECE1]'
            }`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-md cursor-pointer disabled:opacity-60"
          >
            {isDeleting ? <RefreshSync size={13} className="animate-spin" /> : <Trash size={13} monochrome />}
            <span>{isDeleting ? 'Deleting…' : 'Delete Artwork'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

