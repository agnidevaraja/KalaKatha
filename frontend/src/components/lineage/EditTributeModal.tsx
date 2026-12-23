import React, { useState, useEffect } from 'react';
import { CloseX, RefreshSync, AlertCircle } from '../ArchivalIcons';
import { CommunityTribute } from '../../types/communityTribute';
import { CustomSelect } from '../CustomSelect';
import {
  TRIBUTE_TRADITION_LABELS,
  TRIBUTE_TRADITION_ORDER,
  TributeTraditionId,
} from '../../data/mockTributes';
import { updateCommunityTribute } from '../../services/tributeService';
import { useModalBackdropLock } from '../../utils/adminSettings';
import { useSettings } from '../../context/SettingsContext';
import { useUser } from '../../context/UserContext';

interface EditTributeModalProps {
  tribute: CommunityTribute;
  isDark: boolean;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: (updated: CommunityTribute) => void;
}

export const EditTributeModal: React.FC<EditTributeModalProps> = ({
  tribute,
  isDark,
  isOpen,
  onClose,
  onUpdated,
}) => {
  const [title, setTitle] = useState(tribute.title || '');
  const [traditionId, setTraditionId] = useState<TributeTraditionId>(tribute.traditionId);
  const [description, setDescription] = useState(tribute.description || '');
  const [statement, setStatement] = useState(tribute.statement || '');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [isBackdropLocked] = useModalBackdropLock();
  const { requireGuestApproval, requireTributeApproval } = useSettings();
  const { currentUser } = useUser();
  const returnsToQueue = Boolean(
    currentUser?.isGuest && tribute.isMine && (requireGuestApproval || requireTributeApproval)
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBackdropLocked && !isSaving) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isBackdropLocked, isSaving, onClose]);

  if (!isOpen) return null;

  const traditionOptions = TRIBUTE_TRADITION_ORDER.map((k) => TRIBUTE_TRADITION_LABELS[k]);
  const currentTraditionLabel = TRIBUTE_TRADITION_LABELS[traditionId];

  const handleSelectTradition = (label: string) => {
    const found = TRIBUTE_TRADITION_ORDER.find((k) => TRIBUTE_TRADITION_LABELS[k] === label);
    if (found) setTraditionId(found);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title cannot be empty.');
      return;
    }
    setError('');
    setIsSaving(true);
    try {
      const updatedFields = {
        title: title.trim(),
        traditionId,
        description: description.trim(),
        statement: statement.trim(),
        ...(returnsToQueue ? { status: 'pending' } : {}),
      };
      await updateCommunityTribute(tribute.id, updatedFields);
      onUpdated({
        ...tribute,
        ...updatedFields,
      });
      onClose();
    } catch (err) {
      console.error('Failed to update tribute:', err);
      setError('Unable to save changes right now. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const getCounterStyle = (count: number, max: number) => {
    const ratio = count / max;
    if (ratio >= 1.0) return 'text-rose-600 dark:text-rose-400 font-bold';
    if (ratio >= 0.85) return 'text-amber-600 dark:text-amber-400 font-semibold';
    return 'text-current/50';
  };

  const inputBase = `w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition-colors focus:ring-2 ${
    isDark
      ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8] placeholder:text-[#EDE5D8]/40 focus:border-[#EBB146] focus:ring-[#EBB146]/20'
      : 'bg-[#FDFBF7] border-[#E0D7C7] text-[#181513] placeholder:text-[#181513]/40 focus:border-[#B33925] focus:ring-[#B33925]/15'
  }`;
  const labelText = isDark ? 'text-[#E05A47]' : 'text-[#B33925]';
  const fieldLabel = 'block text-[11px] uppercase tracking-wider font-semibold opacity-80 mb-1.5';
  const primaryBtn = isDark
    ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90 shadow-[#EBB146]/20'
    : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90 shadow-[#B33925]/20';
  const secondaryBtn = isDark
    ? 'border-[#EBB146]/50 text-[#EBB146] hover:bg-[#EBB146]/10'
    : 'border-[#B33925]/50 text-[#B33925] hover:bg-[#B33925]/10';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-tribute-title"
      onClick={() => {
        if (!isBackdropLocked && !isSaving) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-[92vw] max-w-lg max-h-[88vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${
          isDark ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]' : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-current/10">
          <div>
            <span className={`text-[10px] uppercase tracking-widest font-bold block ${labelText}`}>
              Artisan Dossier
            </span>
            <h2 id="edit-tribute-title" className="font-serif text-xl sm:text-2xl font-normal mt-0.5">
              Edit Artwork
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="p-1.5 rounded-lg text-current/60 hover:text-current hover:bg-current/5 transition-colors cursor-pointer"
            aria-label="Close edit modal"
          >
            <CloseX size={18} />
          </button>
        </div>

        {/* Form Body (Scrolls internally) */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg border border-rose-500/40 bg-rose-500/10 text-xs flex items-center gap-2 text-rose-500">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className={fieldLabel}>Tradition</label>
            <CustomSelect
              value={currentTraditionLabel}
              onChange={handleSelectTradition}
              options={traditionOptions}
              isDark={isDark}
            />
          </div>

          <div>
            <label htmlFor="edit-title" className={fieldLabel}>
              Title
            </label>
            <input
              id="edit-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              required
              className={inputBase}
            />
          </div>

          <div>
            <label htmlFor="edit-description" className={fieldLabel}>
              Description
            </label>
            <textarea
              id="edit-description"
              value={description}
              onChange={(e) => {
                if (e.target.value.length <= 600) setDescription(e.target.value);
              }}
              rows={3}
              maxLength={600}
              placeholder="Describe what you created..."
              className={`${inputBase} resize-y min-h-[72px]`}
            />
            <div className="flex justify-end mt-1">
              <span className={`text-[11px] ${getCounterStyle(description.length, 600)}`}>
                {description.length} / 600
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="edit-statement" className={fieldLabel}>
              Curatorial Reflection
            </label>
            <textarea
              id="edit-statement"
              value={statement}
              onChange={(e) => {
                if (e.target.value.length <= 1200) setStatement(e.target.value);
              }}
              rows={4}
              maxLength={1200}
              placeholder="Curatorial reflection..."
              className={`${inputBase} resize-y min-h-[96px]`}
            />
            <div className="flex justify-end mt-1">
              <span className={`text-[11px] ${getCounterStyle(statement.length, 1200)}`}>
                {statement.length} / 1200
              </span>
            </div>
          </div>

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-current/10">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className={`px-4 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 ${secondaryBtn}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer disabled:opacity-60 ${primaryBtn}`}
            >
              {isSaving && <RefreshSync size={13} className="animate-spin" />}
              <span>{isSaving ? 'Saving…' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

