import React, { useEffect } from 'react';
import { X, User, MessageSquareText } from 'lucide-react';
import { UserProfile } from '../types';
import { useModalBackdropLock } from '../utils/adminSettings';

interface AccountDrawerProps {
  isOpen: boolean;
  isDark: boolean;
  user: UserProfile | null;
  onClose: () => void;
  onSignOut: () => void;
  onOpenFeedback: () => void;
}

export const AccountDrawer: React.FC<AccountDrawerProps> = ({
  isOpen,
  isDark,
  user,
  onClose,
  onSignOut,
  onOpenFeedback,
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
    { label: 'Display Name', value: user?.name || 'Bhopa' },
    { label: 'Login ID', value: user?.explorerId || 'bhopa_grade_10' },
    { label: 'Grade / Role', value: user?.grade || 'Grade 10' },
  ];

  // Live dynamic progress counters from active user state
  const motifsCount = user?.motifsExplored ? user.motifsExplored.length : 0;
  const traditionsCount = user?.quizzes ? Object.keys(user.quizzes).length : 0;

  const stats = [
    { label: 'Motifs Explored', value: motifsCount, total: 15 },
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
        className={`absolute right-0 top-0 h-full w-full max-w-sm border-l shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        } ${
          isDark
            ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]'
            : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
        }`}
      >
        <div className="flex items-center justify-between px-6 h-20 border-b border-current/10">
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

        <div className="flex-1 px-6 py-8 overflow-y-auto">
          <div className="flex justify-center mb-8">
            <div
              className={`w-20 h-20 rounded-full flex items-center justify-center border ${
                isDark ? 'bg-[#221F1C] border-[#EBB146]/40 text-[#EBB146]' : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#B33925]'
              }`}
            >
              <User size={36} />
            </div>
          </div>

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
                    <span className={isDark ? 'text-[#EBB146]' : 'text-[#B33925]'}>{s.value}</span>
                    <span className="opacity-40 text-lg"> / {s.total}</span>
                  </div>
                  <div className="text-[11px] leading-snug opacity-70">{s.label}</div>
                  <div className="mt-3 h-1 rounded-full bg-current/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isDark ? 'bg-[#EBB146]' : 'bg-[#B33925]'}`}
                      style={{ width: `${(s.value / s.total) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Feedback action */}
          <button
            type="button"
            onClick={onOpenFeedback}
            className={`mt-6 w-full px-5 py-3 rounded-lg border text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 ${
              isDark
                ? 'bg-[#1E1B18] border-[#EBB146]/40 text-[#EBB146] hover:bg-[#EBB146]/10'
                : 'bg-[#FAF6EE] border-[#B33925]/35 text-[#B33925] hover:bg-[#B33925]/5'
            }`}
          >
            <MessageSquareText size={15} />
            Share Feedback &amp; Impressions
          </button>
        </div>

        <div className="px-6 py-6 border-t border-current/10 space-y-3">
          <button
            type="button"
            onClick={onSignOut}
            className={`w-full px-6 py-3 rounded-lg text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer ${
              isDark ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#F2BE5E]' : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D]'
            }`}
          >
            Sign Out
          </button>
          <button
            type="button"
            disabled
            className="w-full px-6 py-3 rounded-lg text-xs uppercase tracking-widest font-bold border border-current/15 opacity-40 cursor-not-allowed"
          >
            Delete Account
          </button>
        </div>
      </aside>
    </div>
  );
};
