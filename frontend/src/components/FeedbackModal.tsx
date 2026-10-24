import React, { useEffect, useState } from 'react';
import { X, Star, CheckCircle2, Check } from 'lucide-react';
import { CustomSelect } from './CustomSelect';
import { FEEDBACK_CATEGORY_OPTIONS, TRADITION_FOCUS_OPTIONS } from '../data/formOptions';

import { submitFeedbackEntry } from '../lib/telemetry';
import { UserProfile } from '../types';
import { useModalBackdropLock } from '../utils/adminSettings';

export interface FeedbackDraft {
  id: string;
  category: string;
  otherCategory: string;
  rating: number;
  tradition: string;
  observations: string;
  additional: string;
  savedAt: string;
}

interface FeedbackModalProps {
  isDark: boolean;
  currentUser?: UserProfile | null;
  initialDraft?: FeedbackDraft | null;
  onClose: () => void;
  onSuccess?: (submittedDraftId?: string) => void;
  onSaveDraft?: (draft: FeedbackDraft) => void;
}

const MAX_RATING = 10;

/**
 * Feedback & Impressions modal.
 * Connects to live Firestore telemetry while maintaining seamless UI confirmation states.
 */
export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isDark,
  currentUser,
  initialDraft,
  onClose,
  onSuccess,
  onSaveDraft,
}) => {
  const [isBackdropLocked] = useModalBackdropLock();
  const [draftId, setDraftId] = useState<string | null>(() => initialDraft?.id || null);
  const [category, setCategory] = useState(() => initialDraft?.category || '');
  const [otherCategory, setOtherCategory] = useState(() => initialDraft?.otherCategory || '');
  const [rating, setRating] = useState(() => initialDraft?.rating || 0);
  const [hoverRating, setHoverRating] = useState(0);
  const [tradition, setTradition] = useState(() => initialDraft?.tradition || '');
  const [observations, setObservations] = useState(() => initialDraft?.observations || '');
  const [additional, setAdditional] = useState(() => initialDraft?.additional || '');
  const [errors, setErrors] = useState<{ category?: string; other?: string; rating?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [draftSavedNotice, setDraftSavedNotice] = useState<string>('');

  // Escape to close + lock background scroll while open
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBackdropLocked) onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose, isBackdropLocked]);

  const isOther = category === 'Other';
  const displayRating = hoverRating || rating;

  const handleSaveDraft = () => {
    const id = draftId || `fb-draft-${Date.now()}`;
    setDraftId(id);
    const draft: FeedbackDraft = {
      id,
      category,
      otherCategory: otherCategory.trim(),
      rating,
      tradition,
      observations: observations.trim(),
      additional: additional.trim(),
      savedAt: new Date().toISOString(),
    };
    onSaveDraft?.(draft);
    setDraftSavedNotice('Draft saved to your profile under Saved Feedback Drafts.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const next: typeof errors = {};
    if (!category) next.category = 'Please choose a category.';
    if (isOther && (!otherCategory.trim() || otherCategory.trim().length > 50)) next.other = 'Please specify a valid category (max 50 chars).';
    if (rating === 0) next.rating = 'Please select a rating.';
    if (observations.trim().length > 500 || additional.trim().length > 500) next.category = 'Feedback exceeds maximum length limit (500 chars).';
    setErrors(next);

    if (Object.keys(next).length === 0) {
      setIsSubmitting(true);
      await submitFeedbackEntry(
        {
          category,
          categoryOther: isOther ? otherCategory.trim() : undefined,
          rating,
          traditionFocus: tradition || 'General / All',
          primaryObservations: observations.trim(),
          additionalNotes: additional.trim(),
        },
        currentUser
      );
      setIsSubmitting(false);
      setIsSubmitted(true);
      onSuccess?.(draftId || undefined);
    }
  };

  // Theme tokens (reuse existing palette)
  const surface = isDark
    ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]'
    : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]';
  const accentText = isDark ? 'text-[#EBB146]' : 'text-[#B33925]';
  const errorText = isDark ? 'text-[#E06A55]' : 'text-[#B33925]';
  const labelClass = 'block text-[11px] uppercase tracking-widest font-semibold opacity-70 mb-2';
  const fieldClass = isDark
    ? 'w-full px-4 py-3 rounded-lg border border-[#3A332C] bg-[#1E1B18] text-[#EDE5D8] text-sm placeholder:text-[#EDE5D8]/35 focus:outline-none focus:border-[#EBB146] focus:ring-2 focus:ring-[#EBB146]/20 transition-colors'
    : 'w-full px-4 py-3 rounded-lg border border-[#E0D7C7] bg-[#FDFBF6] text-[#181513] text-sm placeholder:text-[#181513]/40 focus:outline-none focus:border-[#B33925] focus:ring-2 focus:ring-[#B33925]/15 transition-colors';
  const primaryBtn = isDark
    ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#F2BE5E]'
    : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D]';
  const secondaryBtn = 'border border-current/20 hover:bg-current/5';

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6">
      <div
        onClick={() => {
          if (!isBackdropLocked) onClose();
        }}
        className={`absolute inset-0 bg-black/50 backdrop-blur-[2px] animate-fade-in ${
          isBackdropLocked ? 'cursor-not-allowed' : 'cursor-pointer'
        }`}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-title"
        className={`relative w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl border shadow-2xl animate-fade-in ${surface} ${
          isDark ? 'sanctum-grain' : 'parchment-grain'
        }`}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close feedback"
          className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center hover:bg-current/10 transition-colors cursor-pointer z-10"
        >
          <X size={18} />
        </button>

        {isSubmitted ? (
          /* ---------- Confirmation state ---------- */
          <div className="px-8 sm:px-12 py-14 flex flex-col items-center text-center animate-fade-in">
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center border mb-6 ${
                isDark ? 'bg-[#221F1C] border-[#EBB146]/40' : 'bg-[#F2ECE1] border-[#E0D7C7]'
              }`}
            >
              <CheckCircle2 size={30} className={accentText} />
            </div>
            <h2 className="font-serif text-3xl mb-3">Thank you for your reflections!</h2>
            <p className="text-sm leading-relaxed opacity-75 max-w-sm mb-8">
              Your impressions have been recorded and will help strengthen KalāKathā.
            </p>
            <button
              type="button"
              onClick={onClose}
              className={`px-8 py-3 rounded-lg text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer ${primaryBtn}`}
            >
              Return to Atlas
            </button>
          </div>
        ) : (
          /* ---------- Form state ---------- */
          <form onSubmit={handleSubmit} noValidate className="flex flex-col min-h-0">
            {/* Header */}
            <div className="px-6 sm:px-8 pt-7 pb-5 pr-14 border-b border-current/10">
              <h2 id="feedback-title" className="font-serif text-2xl sm:text-3xl mb-1.5">
                Share Feedback &amp; Impressions
              </h2>
              <p className="text-sm leading-relaxed opacity-70">
                Help refine the living atlas with your observations and suggestions.
              </p>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-6">
              {/* 1. Category */}
              <div>
                <label id="fb-category-label" className={labelClass}>
                  Category Focus <span className={accentText}>*</span>
                </label>
                <CustomSelect
                  id="fb-category"
                  value={category}
                  onChange={(v) => {
                    setCategory(v);
                    setErrors((er) => ({ ...er, category: undefined, other: undefined }));
                  }}
                  options={FEEDBACK_CATEGORY_OPTIONS}
                  placeholder="Choose a category"
                  isDark={isDark}
                  invalid={!!errors.category}
                  ariaLabelledBy="fb-category-label"
                />
                {errors.category && <p className={`text-xs font-medium mt-2 ${errorText}`}>{errors.category}</p>}

                {/* Dynamic "Other" reveal */}
                <div
                  className={`grid transition-all duration-300 ease-out ${
                    isOther ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0'
                  }`}
                  aria-hidden={!isOther}
                >
                  <div className="overflow-hidden">
                    <input
                      id="fb-category-other"
                      type="text"
                      value={otherCategory}
                      tabIndex={isOther ? 0 : -1}
                      onChange={(e) => {
                        setOtherCategory(e.target.value);
                        if (errors.other) setErrors((er) => ({ ...er, other: undefined }));
                      }}
                      placeholder="Specify category..."
                      aria-label="Specify category"
                      className={fieldClass}
                    />
                    {errors.other && <p className={`text-xs font-medium mt-2 ${errorText}`}>{errors.other}</p>}
                  </div>
                </div>
              </div>

              {/* 2. Rating */}
              <div>
                <span id="fb-rating-label" className={labelClass}>
                  Overall Impression Rating <span className={accentText}>*</span>
                </span>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <div
                    role="radiogroup"
                    aria-labelledby="fb-rating-label"
                    className="flex items-center gap-0.5"
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    {Array.from({ length: MAX_RATING }, (_, i) => i + 1).map((n) => {
                      const filled = n <= displayRating;
                      return (
                        <button
                          key={n}
                          type="button"
                          role="radio"
                          aria-checked={rating === n}
                          aria-label={`${n} out of ${MAX_RATING}`}
                          onMouseEnter={() => setHoverRating(n)}
                          onFocus={() => setHoverRating(n)}
                          onBlur={() => setHoverRating(0)}
                          onClick={() => {
                            setRating(n);
                            if (errors.rating) setErrors((er) => ({ ...er, rating: undefined }));
                          }}
                          className="p-0.5 rounded cursor-pointer transition-transform duration-150 hover:scale-125 focus:outline-none focus-visible:ring-2 focus-visible:ring-current/30"
                        >
                          <Star
                            size={22}
                            strokeWidth={1.5}
                            className={`transition-colors ${
                              filled
                                ? isDark
                                  ? 'fill-[#EBB146] text-[#EBB146]'
                                  : 'fill-[#B33925] text-[#B33925]'
                                : 'fill-transparent text-current opacity-30'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span
                    className={`font-serif text-lg tabular-nums min-w-[4.5rem] ${displayRating ? accentText : 'opacity-40'}`}
                    aria-live="polite"
                  >
                    {displayRating ? displayRating : '–'} / {MAX_RATING}
                  </span>
                </div>
                {errors.rating && <p className={`text-xs font-medium mt-2 ${errorText}`}>{errors.rating}</p>}
              </div>

              {/* 3. Tradition focus */}
              <div>
                <label id="fb-tradition-label" className={labelClass}>
                  Which tradition did you focus on most? <span className="normal-case tracking-normal opacity-70">(Optional)</span>
                </label>
                <CustomSelect
                  id="fb-tradition"
                  value={tradition}
                  onChange={setTradition}
                  options={TRADITION_FOCUS_OPTIONS}
                  placeholder="Select a tradition"
                  isDark={isDark}
                  ariaLabelledBy="fb-tradition-label"
                />
              </div>

              {/* 4. Observations */}
              <div>
                <label htmlFor="fb-observations" className={labelClass}>
                  Primary Qualitative Observations
                </label>
                <textarea
                  id="fb-observations"
                  rows={4}
                  value={observations}
                  onChange={(e) => setObservations(e.target.value)}
                  placeholder="What stood out during your exploration, or what should be improved?"
                  className={`${fieldClass} resize-y leading-relaxed`}
                />
              </div>

              {/* 5. Additional */}
              <div>
                <label htmlFor="fb-additional" className={labelClass}>
                  Additional / Other Feedback <span className="normal-case tracking-normal opacity-70">(Optional)</span>
                </label>
                <textarea
                  id="fb-additional"
                  rows={3}
                  value={additional}
                  onChange={(e) => setAdditional(e.target.value)}
                  placeholder="Any additional notes, feature ideas, or thoughts..."
                  className={`${fieldClass} resize-y leading-relaxed`}
                />
              </div>

              {/* 6. Privacy note */}
              <p className="text-[11px] leading-relaxed opacity-55 pt-1">
                Your feedback will be linked to your Explorer ID and name solely for curatorial review and platform
                improvements. It will not be shared externally.
              </p>

              {draftSavedNotice && (
                <div
                  role="status"
                  aria-live="polite"
                  className="p-3.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-xs flex items-center justify-between gap-2 text-emerald-600 dark:text-emerald-400"
                >
                  <div className="flex items-center gap-2">
                    <Check size={15} className="shrink-0" />
                    <span>{draftSavedNotice}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDraftSavedNotice('')}
                    aria-label="Dismiss draft notice"
                    className="p-1 rounded hover:bg-emerald-500/20 cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                </div>
              )}
            </div>

            {/* Footer actions */}
            <div className="px-6 sm:px-8 py-5 border-t border-current/10 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className={`px-5 py-3 rounded-lg text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer ${secondaryBtn}`}
              >
                Cancel
              </button>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  disabled={isSubmitting}
                  className={`px-5 py-3 rounded-lg text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer disabled:opacity-50 ${secondaryBtn}`}
                >
                  Save as Draft
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`px-6 py-3 rounded-lg text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${primaryBtn}`}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
