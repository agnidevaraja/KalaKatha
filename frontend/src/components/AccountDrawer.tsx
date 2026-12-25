import React, { useEffect } from 'react';
import { CloseX, Trash } from './ArchivalIcons';
import { iconButton, primaryButton, quietButton } from '../lib/ui';
import { TRADITIONS } from '../data/traditionsData';
import { UserProfile } from '../types';
import { useModalBackdropLock } from '../utils/adminSettings';
import { FeedbackDraft } from './FeedbackModal';
import { LineageSeals } from './LineageSeals';
import { sanitizeImageSrc } from '../utils/urlSafety';
import { isPermanentAdminEmail } from '../lib/permanentAdmins';

const TOTAL_POINTS = Object.values(TRADITIONS).reduce((sum, art) => sum + art.hotspots.length, 0);
const TOTAL_ARTS = Object.keys(TRADITIONS).length;

interface AccountDrawerProps {
  isOpen: boolean;
  isDark: boolean;
  user: UserProfile | null;
  onClose: () => void;
  onSignOut: () => void;
  onDeleteAccount: () => void;
  onOpenFeedback: () => void;
  feedbackDrafts?: FeedbackDraft[];
  onResumeFeedbackDraft?: (draft: FeedbackDraft) => void;
  onDiscardFeedbackDraft?: (id: string) => void;
}

export const AccountDrawer: React.FC<AccountDrawerProps> = ({
  isOpen,
  isDark,
  user,
  onClose,
  onSignOut,
  onDeleteAccount,
  onOpenFeedback,
  feedbackDrafts = [],
  onResumeFeedbackDraft,
  onDiscardFeedbackDraft,
}) => {
  const [isBackdropLocked] = useModalBackdropLock();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBackdropLocked) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose, isBackdropLocked]);

  const isGuest = Boolean(user?.isGuest);
  const providerType = isGuest ? 'guest' : user?.authProvider || (user?.photoURL ? 'google' : 'email');
  const photo = isGuest ? undefined : sanitizeImageSrc(user?.photoURL);

  const pointsOpened = Math.min(new Set(user?.motifsExplored ?? []).size, TOTAL_POINTS);
  const quizzesDone = user?.quizzes ? Math.min(Object.keys(user.quizzes).length, TOTAL_ARTS) : 0;
  const stats = [
    { label: 'points opened on the artworks', value: pointsOpened, total: TOTAL_POINTS },
    { label: 'quizzes finished', value: quizzesDone, total: TOTAL_ARTS },
  ];

  return (
    <div
      className={`fixed inset-0 z-[60] ${isOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
      aria-hidden={!isOpen}
      inert={!isOpen}
    >
      <div
        onClick={() => {
          if (!isBackdropLocked) onClose();
        }}
        className={`absolute inset-0 bg-ink/80 transition-opacity duration-200 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <aside
        role="dialog"
        aria-label="Your profile"
        className={`absolute right-0 top-0 h-full w-full sm:max-w-md overflow-y-auto shadow-2xl text-base transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full invisible'
        } ${isDark ? 'bg-night-card text-moon' : 'bg-paper-card text-ink'}`}
      >
        <div className={`px-5 sm:px-8 pt-5 pb-7 ${isDark ? 'bg-night-well' : 'bg-mist'}`}>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close your profile"
              className={`${iconButton(isDark)} -mr-2`}
            >
              <CloseX size={24} monochrome />
            </button>
          </div>
          <div className="flex items-center gap-4">
            {photo && (
              <img
                src={photo}
                alt=""
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full shrink-0 object-cover"
              />
            )}
            <div className="min-w-0">
              <h2 className="text-3xl break-words">
                {isGuest ? 'You are a guest' : user?.name || 'Your profile'}
              </h2>
              {!isGuest && user?.grade && <p className="break-words">{user.grade}</p>}
            </div>
          </div>
          <p className="mt-3 break-words">
            {isGuest
              ? 'Your progress is kept in this browser only. Make an account if you want it everywhere.'
              : `Logged in with ${providerType === 'google' ? 'Google' : 'email'}${
                  user?.email ? `, ${user.email}` : ''
                }`}
          </p>
          {user?.role === 'admin' && <p className="mt-1 font-bold">You are a curator</p>}
        </div>

        <div className="px-5 sm:px-8 py-8 space-y-10">
          <section>
            <h3 className="text-2xl">What you have done</h3>
            <ul className="list-none p-0 mt-4 space-y-5">
              {stats.map((s) => (
                <li key={s.label}>
                  <span className="font-bold">
                    {s.value} of {s.total}
                  </span>{' '}
                  {s.label}
                  <span className={`mt-2 block h-2.5 rounded-full overflow-hidden ${isDark ? 'bg-night-line' : 'bg-mist-deep'}`}>
                    <span
                      className={`block h-full rounded-full ${isDark ? 'bg-marigold' : 'bg-madder'}`}
                      style={{ width: `${(s.value / s.total) * 100}%` }}
                    />
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <LineageSeals user={user} isDark={isDark} />

          {feedbackDrafts.length > 0 && (
            <section>
              <h3 className="text-2xl">Feedback you haven’t sent</h3>
              <ul className="list-none p-0 mt-3 space-y-2">
                {feedbackDrafts.map((draft) => (
                  <li
                    key={draft.id}
                    className={`rounded-xl flex items-center justify-between gap-2 pl-4 ${
                      isDark ? 'bg-night-raised' : 'bg-mist'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onResumeFeedbackDraft?.(draft)}
                      className="min-w-0 flex-1 min-h-14 text-left font-semibold underline underline-offset-4 cursor-pointer"
                    >
                      Continue the draft from {new Date(draft.savedAt).toLocaleDateString('en-IN')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDiscardFeedbackDraft?.(draft.id)}
                      aria-label="Delete this draft"
                      className={`${iconButton(isDark)} shrink-0`}
                    >
                      <Trash size={18} monochrome />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={onOpenFeedback} className={primaryButton(isDark)}>
              Give feedback
            </button>
            <button type="button" onClick={onSignOut} className={quietButton(isDark)}>
              {isGuest ? 'Leave guest mode' : 'Log out'}
            </button>
          </div>

          {user && !isGuest && !isPermanentAdminEmail(user.email) && (
            <button
              type="button"
              onClick={onDeleteAccount}
              className="min-h-11 font-semibold underline underline-offset-4 cursor-pointer"
            >
              Delete my account
            </button>
          )}
        </div>
      </aside>
    </div>
  );
};
