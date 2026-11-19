import React, { useState } from 'react';
import { Lock, CloseX } from './ArchivalIcons';
import { UserProfile } from '../types';
import { TRADITIONS } from '../data/traditionsData';
import { TRADITION_SEALS, TraditionSeal } from '../data/certificateData';

interface LineageSealsProps {
  user: UserProfile | null;
  isDark: boolean;
}

/** A seal unlocks only when every motif of the tradition is explored AND its quiz is completed, or if recorded in user.sealsEarned. */
export const isSealUnlocked = (user: UserProfile | null, seal: TraditionSeal): boolean => {
  if (!user) return false;
  if (Array.isArray(user.sealsEarned) && user.sealsEarned.includes(seal.key)) {
    return true;
  }
  const tradition = TRADITIONS[seal.key];
  if (!tradition) return false;
  const explored = new Set(user.motifsExplored || []);
  const allMotifs = tradition.hotspots.every((h) => explored.has(h.id));
  const quizDone = !!(user.quizzes && user.quizzes[seal.key]);
  return allMotifs && quizDone;
};

export const LineageSeals: React.FC<LineageSealsProps> = ({ user, isDark }) => {
  const [preview, setPreview] = useState<TraditionSeal | null>(null);
  const unlockedCount = TRADITION_SEALS.filter((s) => isSealUnlocked(user, s)).length;

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[11px] uppercase tracking-widest font-semibold opacity-60 font-sans">
          Lineage Seals Earned
        </h3>
        <span
          className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
            isDark
              ? 'bg-[#1E1B18] border-[#2C2621] text-[#EBB146]'
              : 'bg-[#F5EFE4] border-[#E0D7C7] text-[#B33925]'
          }`}
        >
          {unlockedCount} / {TRADITION_SEALS.length}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {TRADITION_SEALS.map((seal) => {
          const unlocked = isSealUnlocked(user, seal);
          return (
            <div
              key={seal.key}
              className={`rounded-xl border p-3 flex flex-col items-center text-center ${
                isDark ? 'bg-[#1E1B18] border-[#2C2621]' : 'bg-[#F5EFE4] border-[#E0D7C7]'
              }`}
            >
              {unlocked ? (
                <button
                  type="button"
                  onClick={() => setPreview(seal)}
                  aria-label={`Preview ${seal.sanskrit} seal`}
                  className="w-20 h-20 rounded-full overflow-hidden transition-transform duration-200 hover:scale-110 cursor-pointer"
                >
                  <img
                    src={seal.badgeSrc}
                    alt={`${seal.sanskrit} seal`}
                    className="w-full h-full object-contain"
                  />
                </button>
              ) : (
                <div
                  className={`w-20 h-20 rounded-full flex items-center justify-center border border-dashed opacity-60 ${
                    isDark ? 'border-[#EDE5D8]/30 bg-[#141210]' : 'border-[#181513]/30 bg-[#EAE2D4]'
                  }`}
                  aria-label={`${seal.sanskrit} seal locked`}
                >
                  <Lock size={22} className="opacity-60" />
                </div>
              )}
              <div className="mt-2 font-serif text-sm leading-tight">{seal.sanskrit}</div>
              <div className="text-[11px] opacity-70 leading-snug">{seal.traditionName}</div>
              {!unlocked && (
                <div className="mt-1.5 text-[10px] leading-snug opacity-60">
                  Explore all motifs &amp; complete the quiz to unlock
                </div>
              )}
            </div>
          );
        })}
      </div>

      {preview && (
        <div
          className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm p-4 flex items-center justify-center overflow-y-auto"
          onClick={() => setPreview(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${preview.sanskrit} seal`}
        >
          <div
            className={`relative w-full max-w-sm rounded-2xl border shadow-2xl p-6 text-center ${
              isDark
                ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]'
                : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreview(null)}
              aria-label="Close seal preview"
              className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center hover:bg-current/10 transition-colors cursor-pointer"
            >
              <CloseX size={18} />
            </button>
            <img
              src={preview.badgeSrc}
              alt={`${preview.sanskrit} seal`}
              className="w-56 h-56 mx-auto object-contain"
            />
            <h4 className="font-serif text-2xl mt-4">{preview.sanskrit}</h4>
            <p className="text-sm opacity-70">{preview.traditionName}</p>
          </div>
        </div>
      )}
    </div>
  );
};
