import React, { useEffect } from 'react';
import {
  CloseX,
  User,
  MessageNote,
  ParchmentFolio,
  Trash,
  ArtisanBrush,
  MudraVerified,
  Mail,
  AstrolabeCompass,
} from './ArchivalIcons';
import { UserProfile } from '../types';
import { useModalBackdropLock } from '../utils/adminSettings';
import { FeedbackDraft } from './FeedbackModal';
import { LineageSeals } from './LineageSeals';
import { sanitizeImageSrc } from '../utils/urlSafety';

interface AccountDrawerProps {
  isOpen: boolean;
  isDark: boolean;
  user: UserProfile | null;
  onClose: () => void;
  onSignOut: () => void;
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

  const fields = [
    { label: 'Name', value: isGuest ? 'Guest Explorer' : user?.name || 'Explorer' },
    {
      label: 'Email',
      value: isGuest ? 'Guest Mode (Local session only)' : user?.email || user?.explorerId || 'Not provided',
    },
    { label: 'Grade / Role', value: isGuest ? 'Guest Explorer' : user?.grade || 'Independent Explorer' },
  ];

  // Live dynamic progress counters from active user state (deduplicated & clamped)
  const uniqueMotifs = user?.motifsExplored ? Array.from(new Set(user.motifsExplored)) : [];
  const motifsCount = Math.min(uniqueMotifs.length, 24);
  const traditionsCount = user?.quizzes ? Math.min(Object.keys(user.quizzes).length, 5) : 0;

  const stats = [
    { label: 'Motifs Explored', value: motifsCount, total: 24 },
    { label: 'Traditions Mastered', value: traditionsCount, total: 5 },
  ];

  return (
    <div
      className={`fixed inset-0 z-[60] ${isOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
      aria-hidden={!isOpen}
    >
      <div
        onClick={() => {
          if (!isBackdropLocked) onClose();
        }}
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0'
        } ${isBackdropLocked ? 'cursor-not-allowed' : 'cursor-pointer'}`}
      />
      <aside
        role="dialog"
        aria-label="Account profile"
        className={`absolute right-0 top-0 h-full w-full max-w-full sm:w-11/12 sm:max-w-md overflow-x-hidden border-l shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        } ${
          isDark
            ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]'
            : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
        }`}
      >
        <div className="flex items-center justify-between px-4 sm:px-6 h-20 border-b border-current/10">
          <h2 className="font-serif text-2xl">Your Profile</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-current/10 transition-colors cursor-pointer"
          >
            <CloseX size={18} />
          </button>
        </div>

        <div className="flex-1 px-4 sm:px-6 py-6 sm:py-8 overflow-y-auto overflow-x-hidden">
          <div className="flex flex-col items-center mb-6 gap-3">
            {!isGuest && sanitizeImageSrc(user?.photoURL) ? (
              <img
                src={sanitizeImageSrc(user?.photoURL)}
                alt={user?.name || 'Explorer avatar'}
                referrerPolicy="no-referrer"
                className={`w-20 h-20 rounded-full object-cover border-2 shadow-sm ${
                  isDark ? 'border-[#EBB146]/50' : 'border-[#B33925]/40'
                }`}
              />
            ) : (
              <div
                className={`w-20 h-20 rounded-full flex items-center justify-center border ${
                  isDark ? 'bg-[#221F1C] border-[#EBB146]/40 text-[#EBB146]' : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#B33925]'
                }`}
              >
                <User size={36} />
              </div>
            )}

            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider border ${
                isDark
                  ? 'bg-[#1E1B18] border-[#2C2621] text-[#EDE5D8]/85'
                  : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#181513]/80'
              }`}
            >
              {providerType === 'google' ? (
                <>
                  <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                    <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                  </svg>
                  <span>Signed in with Google</span>
                </>
              ) : providerType === 'email' ? (
                <>
                  <Mail size={12} />
                  <span>Signed in with Email</span>
                </>
              ) : (
                <>
                  <AstrolabeCompass size={12} />
                  <span>Guest Session</span>
                </>
              )}
            </span>
          </div>

          {user?.role === 'admin' && (
            <div className="flex justify-center mb-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                <MudraVerified size={14} />
                Curator Privileges Active
              </span>
            </div>
          )}

          <dl className="space-y-5">
            {fields.map((f) => (
              <div key={f.label} className="pb-4 border-b border-current/10">
                <dt className="text-[11px] uppercase tracking-widest font-semibold opacity-60 mb-1">{f.label}</dt>
                <dd className="text-base">{f.value}</dd>
              </div>
            ))}
          </dl>

          {/* Progress preview */}
          <div className="mt-8">
            <h3 className="text-[11px] uppercase tracking-widest font-semibold opacity-60 mb-3 font-sans">
              Explorer Progress
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className={`rounded-xl border p-4 ${
                    isDark ? 'bg-[#1E1B18] border-[#2C2621]' : 'bg-[#F5EFE4] border-[#E0D7C7]'
                  }`}
                >
                  <div className="font-serif text-2xl leading-none mb-1.5">
                    <span className={isDark ? 'text-[#EBB146]' : 'text-[#B33925]'}>
                      {Math.min(s.value, s.total)}
                    </span>
                    <span className="opacity-40 text-lg"> / {s.total}</span>
                  </div>
                  <div className="text-[11px] leading-snug opacity-70">{s.label}</div>
                  <div className="mt-3 h-1 rounded-full bg-current/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isDark ? 'bg-[#EBB146]' : 'bg-[#B33925]'}`}
                      style={{ width: `${Math.min(100, Math.max(0, (s.value / s.total) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Authentic Lineage Seals Section */}
          <LineageSeals user={user} isDark={isDark} />

          {/* Saved Feedback Drafts Section */}
          <div className="mt-8 pt-6 border-t border-current/10">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[11px] uppercase tracking-widest font-semibold opacity-60 font-sans flex items-center gap-1.5">
                <ParchmentFolio size={14} />
                <span>Saved Feedback Drafts</span>
              </h3>
              {feedbackDrafts.length > 0 && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-current/10">
                  {feedbackDrafts.length}
                </span>
              )}
            </div>

            {feedbackDrafts.length === 0 ? (
              <p className="text-xs opacity-50 italic">No saved feedback drafts.</p>
            ) : (
              <div className="space-y-2">
                {feedbackDrafts.map((draft) => (
                  <div
                    key={draft.id}
                    className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-3 ${
                      isDark ? 'bg-[#1E1B18] border-[#2C2621]' : 'bg-[#FDFBF7] border-[#E0D7C7]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold truncate">{draft.category || 'General Impression'}</div>
                      <div className="opacity-60 text-[10px] truncate">
                        Rating: {draft.rating}/10 • {new Date(draft.savedAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onResumeFeedbackDraft?.(draft)}
                        className="p-1.5 rounded-lg hover:bg-current/10 text-amber-600 dark:text-amber-400 cursor-pointer"
                        title="Resume editing draft"
                        aria-label="Resume draft"
                      >
                        <ArtisanBrush size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDiscardFeedbackDraft?.(draft.id)}
                        className="p-1.5 rounded-lg hover:bg-current/10 text-rose-500 cursor-pointer"
                        title="Discard draft"
                        aria-label="Discard draft"
                      >
                        <Trash size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="p-6 border-t border-current/10 flex flex-col gap-3">
          <button
            type="button"
            onClick={onOpenFeedback}
            className={`w-full py-2.5 rounded-lg text-xs uppercase tracking-wider font-semibold border flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              isDark
                ? 'border-[#EBB146]/50 text-[#EBB146] hover:bg-[#EBB146]/10'
                : 'border-[#B33925]/50 text-[#B33925] hover:bg-[#B33925]/10'
            }`}
          >
            <MessageNote size={16} />
            <span>Share Your Feedback</span>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className={`w-full py-2.5 rounded-lg text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
              isDark ? 'bg-[#2C2621] hover:bg-[#3A332C] text-[#FAF6EE]' : 'bg-[#EAE2D4] hover:bg-[#D8CFC0] text-[#181513]'
            }`}
          >
            Sign Out
          </button>
        </div>
      </aside>
    </div>
  );
};
