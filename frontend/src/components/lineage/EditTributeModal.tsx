import React, { useState, useEffect } from 'react';
import { CloseX } from '../ArchivalIcons';
import { CommunityTribute } from '../../types/communityTribute';
import { CustomSelect } from '../CustomSelect';
import { FieldLabel, Notice } from '../FormParts';
import { field, iconButton, primaryButton, quietButton } from '../../lib/ui';
import {
  TRIBUTE_TRADITION_LABELS,
  TRIBUTE_TRADITION_ORDER,
  TributeTraditionId,
} from '../../data/mockTributes';
import { updateCommunityTribute } from '../../services/tributeService';
import { useModalBackdropLock } from '../../utils/adminSettings';
import { useSettings } from '../../context/SettingsContext';
import { useUser } from '../../context/UserContext';
import { reportProblem } from '../../lib/insights';
import { whySaveFailed } from '../../lib/saveError';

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
  const { requireGuestApproval, requireTributeApproval, submissionsEnabled } = useSettings();
  const { currentUser } = useUser();
  const returnsToQueue = requireTributeApproval || Boolean(currentUser?.isGuest && requireGuestApproval);
  const blockedWhilePaused = !currentUser?.isGuest && !submissionsEnabled && returnsToQueue;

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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (blockedWhilePaused) {
      setError('Sharing artworks is paused right now, so this edit cannot be sent for approval yet.');
      return;
    }
    if (!title.trim()) {
      setError('Give your artwork a title.');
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
      reportProblem('artwork', err);
      setError(`The changes could not be saved. ${whySaveFailed(err)}`);
    } finally {
      setIsSaving(false);
    }
  };

  const input = field(isDark);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-tribute-title"
      onClick={() => {
        if (!isBackdropLocked && !isSaving) onClose();
      }}
      className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-ink/80"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-xl max-h-[92vh] overflow-y-auto p-6 sm:p-9 rounded-2xl ${
          isDark ? 'bg-night-card text-moon border border-night-line' : 'bg-paper-card text-ink'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="edit-tribute-title" className="text-3xl">
            Edit your artwork
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className={`${iconButton(isDark)} -mt-1 -mr-2`}
            aria-label="Close"
          >
            <CloseX size={24} monochrome />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-6 space-y-6">
          <div>
            <FieldLabel htmlFor="edit-title">Title</FieldLabel>
            <input
              id="edit-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              required
              className={input}
            />
          </div>
          <div>
            <FieldLabel htmlFor="edit-tradition">Which art is it?</FieldLabel>
            <CustomSelect
              id="edit-tradition"
              value={traditionId}
              onChange={(value) => setTraditionId(value as TributeTraditionId)}
              options={TRIBUTE_TRADITION_ORDER.map((k) => ({
                value: k,
                label: TRIBUTE_TRADITION_LABELS[k],
              }))}
              isDark={isDark}
            />
          </div>
          <div>
            <FieldLabel htmlFor="edit-description">Description</FieldLabel>
            <textarea
              id="edit-description"
              value={description}
              onChange={(e) => {
                if (e.target.value.length <= 600) setDescription(e.target.value);
              }}
              rows={3}
              maxLength={600}
              className={`${input} resize-y`}
            />
            <p className="text-right">{description.length} of 600</p>
          </div>
          <div>
            <FieldLabel htmlFor="edit-statement">The thought behind it</FieldLabel>
            <textarea
              id="edit-statement"
              value={statement}
              onChange={(e) => {
                if (e.target.value.length <= 1200) setStatement(e.target.value);
              }}
              rows={4}
              maxLength={1200}
              className={`${input} resize-y`}
            />
            <p className="text-right">{statement.length} of 1200</p>
          </div>

          {blockedWhilePaused && (
            <Notice isDark={isDark} tone="problem">
              Sharing artworks is paused right now. Edits that need approval cannot be saved until sharing reopens.
            </Notice>
          )}
          {error && (
            <Notice isDark={isDark} tone="problem">
              {error}
            </Notice>
          )}
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={isSaving || blockedWhilePaused} className={primaryButton(isDark)}>
              {isSaving ? 'Saving' : 'Save the changes'}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className={quietButton(isDark)}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
