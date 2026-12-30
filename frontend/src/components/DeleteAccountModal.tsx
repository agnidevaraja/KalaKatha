import React, { useEffect, useState } from 'react';
import { CloseX } from './ArchivalIcons';
import { FieldLabel, Notice } from './FormParts';
import { useUser } from '../context/UserContext';
import { confirmIdentity, usesPassword, type AccountDeletion } from '../services/accountService';
import { dangerButton, field, iconButton, quietButton } from '../lib/ui';

interface DeleteAccountModalProps {
  isDark: boolean;
  onClose: () => void;
  /** The account is gone and the person is logged out. */
  onDeleted: () => void;
}

const CHOICES: { kind: AccountDeletion; title: string; text: string }[] = [
  {
    kind: 'account',
    title: 'Delete only my account',
    text: 'Your login, profile, progress, seals and drafts are deleted. The artworks and stories you shared stay in the Halls, with the name you gave them. Your feedback, your questions to Ask AI and the record of what you did on the site are kept too.',
  },
  {
    kind: 'everything',
    title: 'Delete my account and everything I made',
    text: 'Everything above is deleted, and also every artwork and story you shared, the anonymous ones too, your feedback, your questions to Ask AI and the record of what you did on the site.',
  },
];

function explain(err: unknown): string {
  const code = typeof err === 'object' && err !== null ? (err as { code?: unknown }).code : '';
  switch (code) {
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'The password is not right. Nothing was deleted.';
    case 'auth/user-mismatch':
      return 'That is a different Google account. Please choose the one you use here. Nothing was deleted.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'The Google window was closed too early. Nothing was deleted.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google window. Please allow pop-ups for this website and try again.';
    case 'auth/requires-recent-login':
      return 'For your safety, please confirm who you are again before deleting your account. Nothing new was deleted.';
    case 'auth/too-many-requests':
      return 'That was tried too many times. Please wait a little and try again.';
    default:
      if (err instanceof Error && err.message.includes('update the KalāKathā app')) {
        return err.message;
      }
      return 'Your account could not be deleted completely. You still have your login, so please check your connection and try again.';
  }
}

/** A person deletes their own account, with or without everything they made. */
export const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({ isDark, onClose, onDeleted }) => {
  const { firebaseUser, removeAccount } = useUser();
  const [kind, setKind] = useState<AccountDeletion | null>(null);
  const [password, setPassword] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');
  const needsPassword = Boolean(firebaseUser && usesPassword(firebaseUser));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isDeleting) onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isDeleting, onClose]);

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDeleting || !firebaseUser) return;
    if (!kind) {
      setError('Please choose what should be deleted.');
      return;
    }
    if (needsPassword && !password) {
      setError('Please enter your password.');
      return;
    }
    setError('');
    setIsDeleting(true);
    try {
      await confirmIdentity(firebaseUser, password, isDark);
      await removeAccount(kind);
      onDeleted();
    } catch (err) {
      console.error('[DeleteAccountModal] The account was not deleted:', err);
      setError(explain(err));
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-ink/80">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-account-title"
        className={`w-full max-w-xl max-h-[92vh] overflow-y-auto p-6 sm:p-9 text-base rounded-2xl ${
          isDark ? 'bg-night-card text-moon border border-night-line' : 'bg-paper-card text-ink'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="delete-account-title" className="text-3xl">
            Delete your account
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            aria-label="Close"
            className={`${iconButton(isDark)} -mt-1 -mr-2 disabled:opacity-60`}
          >
            <CloseX size={24} monochrome />
          </button>
        </div>

        <form onSubmit={handleDelete} className="mt-5 space-y-6">
          <fieldset disabled={isDeleting} className="space-y-3">
            <legend className="mb-3">What should be deleted? This cannot be undone.</legend>
            {CHOICES.map((choice) => (
              <label
                key={choice.kind}
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${
                  kind === choice.kind
                    ? isDark
                      ? 'border-marigold bg-night-raised'
                      : 'border-madder bg-mist'
                    : isDark
                      ? 'border-night-line'
                      : 'border-line'
                }`}
              >
                <input
                  type="radio"
                  name="account-deletion"
                  checked={kind === choice.kind}
                  onChange={() => {
                    setKind(choice.kind);
                    setError('');
                  }}
                  className={`mt-1 h-5 w-5 shrink-0 ${isDark ? 'accent-[#EBB146]' : 'accent-[#B33925]'}`}
                />
                <span>
                  <span className="block font-semibold">{choice.title}</span>
                  <span className="block mt-1 leading-relaxed">{choice.text}</span>
                </span>
              </label>
            ))}
          </fieldset>

          {needsPassword ? (
            <div>
              <FieldLabel htmlFor="delete-account-password">Your password, so we know it is you</FieldLabel>
              <input
                id="delete-account-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                disabled={isDeleting}
                className={field(isDark)}
              />
            </div>
          ) : (
            <p>Google will ask you to choose your account once more, so we know it is you.</p>
          )}

          {error && (
            <Notice isDark={isDark} tone="problem">
              {error}
            </Notice>
          )}

          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={isDeleting} className={dangerButton}>
              {isDeleting ? 'Deleting…' : kind === 'everything' ? 'Delete everything' : 'Delete my account'}
            </button>
            <button type="button" onClick={onClose} disabled={isDeleting} className={quietButton(isDark)}>
              Keep my account
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
