import React, { useEffect } from 'react';
import { X, User, MessageSquareText, FileText, Trash2, Edit3, ShieldCheck } from 'lucide-react';
import { UserProfile } from '../types';
import { useModalBackdropLock } from '../utils/adminSettings';
import { FeedbackDraft } from './FeedbackModal';
import { LineageSeals } from './LineageSeals';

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

  const fields = [
    { label: 'Display Name', value: user?.isGuest ? 'Guest Explorer' : user?.name || 'Explorer' },
    { label: 'Login ID', value: user?.isGuest ? 'Guest Mode (No data recorded)' : user?.explorerId || 'explorer_01' },
    { label: 'Grade / Role', value: user?.isGuest ? 'Guest Explorer' : user?.grade || 'General Explorer' },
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
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 px-4 sm:px-6 py-6 sm:py-8 overflow-y-auto overflow-x-hidden">
          <div className="flex justify-center mb-6">
            <div
              className={`w-20 h-20 rounded-full flex items-center justify-center border ${
                isDark ? 'bg-[#221F1C] border-[#EBB146]/40 text-[#EBB146]' : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#B33925]'
              }`}
            >
              <User size={36} />
            </div>
          </div>

          {user?.role === 'admin' && (
            <div className="flex justify-center mb-6">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                <ShieldCheck size={14} />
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
                <FileText size={14} />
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
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDiscardFeedbackDraft?.(draft.id)}
                        className="p-1.5 rounded-lg hover:bg-current/10 text-rose-500 cursor-pointer"
                        title="Discard draft"
                        aria-label="Discard draft"
                      >
                        <Trash2 size={14} />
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
            <MessageSquareText size={16} />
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
