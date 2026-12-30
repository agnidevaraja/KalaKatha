import React, { useState } from 'react';
import { CloseX } from './ArchivalIcons';
import { useModalBehavior } from '../lib/useModalBehavior';
import { UserProfile } from '../types';
import { TRADITIONS } from '../data/traditionsData';
import { TRADITION_SEALS, TraditionSeal } from '../data/certificateData';
import { iconButton } from '../lib/ui';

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
  const modalRef = useModalBehavior(Boolean(preview), () => setPreview(null));
  const unlockedCount = TRADITION_SEALS.filter((s) => isSealUnlocked(user, s)).length;

  return (
    <section>
      <h3 className="text-2xl">Your seals</h3>
      <p className="mt-1">
        {unlockedCount} of {TRADITION_SEALS.length}. You get one when you have opened every point on
        an artwork and finished its quiz.
      </p>
      <ul className="list-none p-0 mt-4 grid grid-cols-2 gap-3">
        {TRADITION_SEALS.map((seal) => {
          const unlocked = isSealUnlocked(user, seal);
          const label = (
            <>
              <span className="mt-2 block text-base font-semibold leading-tight">{seal.sanskrit}</span>
              <span className="block text-base leading-tight">{seal.traditionName}</span>
            </>
          );
          return (
            <li key={seal.key} className={`rounded-xl text-center ${isDark ? 'bg-night-raised' : 'bg-mist'}`}>
              {unlocked ? (
                <button
                  type="button"
                  onClick={() => setPreview(seal)}
                  aria-label={`Open the ${seal.sanskrit} seal`}
                  className="w-full p-4 cursor-pointer"
                >
                  <img src={seal.badgeSrc} alt="" className="w-20 h-20 mx-auto object-contain" />
                  {label}
                </button>
              ) : (
                <div className="p-4">
                  <img
                    src={seal.badgeSrc}
                    alt=""
                    className="w-20 h-20 mx-auto object-contain grayscale opacity-30"
                  />
                  {label}
                  <span className="sr-only">Not earned yet</span>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {preview && (
        <div
          className="fixed inset-0 z-[80] p-4 flex items-center justify-center bg-ink/80"
          onClick={() => setPreview(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${preview.sanskrit} seal`}
        >
          <div
            ref={modalRef}
            className={`w-full max-w-sm max-h-[92vh] overflow-y-auto p-6 text-center rounded-2xl ${
              isDark ? 'bg-night-card text-moon border border-night-line' : 'bg-paper-card text-ink'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end">
              <button
                type="button"
                autoFocus
                onClick={() => setPreview(null)}
                aria-label="Close"
                className={iconButton(isDark)}
              >
                <CloseX size={24} monochrome />
              </button>
            </div>
            <img
              src={preview.badgeSrc}
              alt={`${preview.sanskrit} seal`}
              className="w-56 h-56 mx-auto object-contain"
            />
            <h4 className="text-3xl mt-4">{preview.sanskrit}</h4>
            <p className="text-lg">{preview.traditionName}</p>
          </div>
        </div>
      )}
    </section>
  );
};
