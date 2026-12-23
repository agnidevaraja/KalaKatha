import React, { useEffect, useState } from 'react';
import { CloseX, Star, CheckCircle, Check, Plus, Trash } from './ArchivalIcons';
import { CustomSelect } from './CustomSelect';
import { submitFeedbackEntry } from '../lib/telemetry';
import { UserProfile } from '../types';
import { useModalBackdropLock } from '../utils/adminSettings';

export interface FeedbackObservation {
  category: string;
  text: string;
}

export interface FeedbackSubmissionPayload {
  culturalAestheticRating: number;
  navigationUsabilityRating: number;
  interactiveLearningRating: number;
  tradition: string;
  observations: FeedbackObservation[];
  additionalFeedback: string;
  guestName?: string;
}

export interface FeedbackDraft {
  id: string;
  /** Who saved the draft in this browser; guest drafts use 'guest_explorer'. */
  userId?: string;
  culturalAestheticRating?: number;
  navigationUsabilityRating?: number;
  interactiveLearningRating?: number;
  tradition?: string;
  observations?: FeedbackObservation[] | string;
  additional?: string;
  savedAt: string;

  // Legacy compatibility fields for draft lists and Firestore backward compatibility
  category?: string;
  otherCategory?: string;
  rating?: number;
}

interface FeedbackModalProps {
  isDark: boolean;
  currentUser?: UserProfile | null;
  initialDraft?: FeedbackDraft | null;
  onClose: () => void;
  onSuccess?: (submittedDraftId?: string) => void;
  onSaveDraft?: (draft: FeedbackDraft) => void;
  onSubmitFeedback?: (payload: FeedbackSubmissionPayload) => Promise<void> | void;
}

const TRADITION_EXPLORE_OPTIONS = [
  'All 5 Traditions',
  'Warli (Maharashtra)',
  'Kalamkari (Andhra Pradesh)',
  'Madhubani (Bihar)',
  'Gond (Madhya Pradesh)',
  'Phad (Rajasthan)',
];

const OBSERVATION_AREA_OPTIONS = [
  'Aesthetics & Visual Design',
  'Navigation & 3-Click Rule',
  'Content Depth & Traditions',
  'Interactive Tools (Rasayana Studio, Quiz)',
  'Bug / Layout Issue',
  'Other',
];

/**
 * Feedback & Impressions modal.
 * Rubric-aligned multi-rating evaluation, dynamic modular observations builder,
 * and seamless Firestore telemetry synchronization.
 */
export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isDark,
  currentUser,
  initialDraft,
  onClose,
  onSuccess,
  onSaveDraft,
  onSubmitFeedback,
}) => {
  const [isBackdropLocked] = useModalBackdropLock();
  const isGuest = !currentUser || Boolean(currentUser.isGuest);
  const [guestName, setGuestName] = useState('');
  const [draftId, setDraftId] = useState<string | null>(() => initialDraft?.id || null);

  // Rubric-aligned 5-star ratings (Scale 1–5, default empty, required)
  const [aestheticRating, setAestheticRating] = useState<number>(() => {
    if (initialDraft?.culturalAestheticRating) return initialDraft.culturalAestheticRating;
    if (initialDraft?.rating) return Math.min(5, Math.max(1, Math.round(initialDraft.rating / 2)));
    return 0;
  });
  const [hoverAesthetic, setHoverAesthetic] = useState(0);

  const [navigationRating, setNavigationRating] = useState<number>(() => {
    if (initialDraft?.navigationUsabilityRating) return initialDraft.navigationUsabilityRating;
    if (initialDraft?.rating) return Math.min(5, Math.max(1, Math.round(initialDraft.rating / 2)));
    return 0;
  });
  const [hoverNavigation, setHoverNavigation] = useState(0);

  const [learningRating, setLearningRating] = useState<number>(() => {
    if (initialDraft?.interactiveLearningRating) return initialDraft.interactiveLearningRating;
    if (initialDraft?.rating) return Math.min(5, Math.max(1, Math.round(initialDraft.rating / 2)));
    return 0;
  });
  const [hoverLearning, setHoverLearning] = useState(0);

  // Tradition selector (optional)
  const [tradition, setTradition] = useState(() => initialDraft?.tradition || '');

  // Dynamic modular observations (default 1 row visible)
  const [observations, setObservations] = useState<FeedbackObservation[]>(() => {
    if (initialDraft?.observations) {
      if (Array.isArray(initialDraft.observations) && initialDraft.observations.length > 0) {
        return initialDraft.observations.map((item) => {
          if (typeof item === 'string') {
            return { category: 'Aesthetics & Visual Design', text: item };
          }
          return { category: item.category || '', text: item.text || '' };
        });
      }
      if (typeof initialDraft.observations === 'string') {
        try {
          const parsed = JSON.parse(initialDraft.observations);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed.map((item) => ({
              category: item.category || '',
              text: item.text || '',
            }));
          }
        } catch {
          if (initialDraft.observations.trim()) {
            return [
              {
                category: initialDraft.category || 'Aesthetics & Visual Design',
                text: initialDraft.observations,
              },
            ];
          }
        }
      }
    }
    return [{ category: '', text: '' }];
  });

  // Additional / other feedback (optional)
  const [additional, setAdditional] = useState(() => initialDraft?.additional || '');

  const [errors, setErrors] = useState<Record<string, string>>({});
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

  const addObservation = () => {
    setObservations((prev) => [...prev, { category: '', text: '' }]);
  };

  const removeObservation = (indexToRemove: number) => {
    if (observations.length <= 1) return;
    setObservations((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    setErrors((prev) => {
      const next: Record<string, string> = {};
      Object.entries(prev).forEach(([key, val]) => {
        if (!key.startsWith(`obs_category_${indexToRemove}`) && !key.startsWith(`obs_text_${indexToRemove}`)) {
          next[key] = val;
        }
      });
      return next;
    });
  };

  const updateObservation = (index: number, field: 'category' | 'text', value: string) => {
    setObservations((prev) =>
      prev.map((obs, idx) => (idx === index ? { ...obs, [field]: value } : obs))
    );
    const errKey = `obs_${field}_${index}`;
    if (errors[errKey]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[errKey];
        return next;
      });
    }
  };

  const handleSaveDraft = () => {
    const id = draftId || `fb-draft-${Date.now()}`;
    setDraftId(id);
    const draft: FeedbackDraft = {
      id,
      culturalAestheticRating: aestheticRating,
      navigationUsabilityRating: navigationRating,
      interactiveLearningRating: learningRating,
      tradition,
      observations: observations.map((o) => ({
        category: o.category.trim(),
        text: o.text.trim(),
      })),
      additional: additional.trim(),
      savedAt: new Date().toISOString(),
      // Backward compatibility fields for legacy views
      category: observations[0]?.category.trim() || 'General Impression',
      rating: Math.round(((aestheticRating + navigationRating + learningRating) / 15) * 10) || 5,
    };
    onSaveDraft?.(draft);
    setDraftSavedNotice('Draft saved to your profile under Saved Feedback Drafts.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const nextErrors: Record<string, string> = {};
    if (!aestheticRating) {
      nextErrors.aestheticRating = 'Please rate Cultural Aesthetic & Design.';
    }
    if (!navigationRating) {
      nextErrors.navigationRating = 'Please rate Navigation & Usability.';
    }
    if (!learningRating) {
      nextErrors.learningRating = 'Please rate Interactive Learning & Retention.';
    }

    if (observations.length === 0) {
      nextErrors.observations = 'Please provide at least one observation.';
    } else {
      observations.forEach((obs, idx) => {
        if (!obs.category.trim()) {
          nextErrors[`obs_category_${idx}`] = 'Please choose an area of feedback.';
        }
        if (!obs.text.trim()) {
          nextErrors[`obs_text_${idx}`] = 'Please share your observation or suggestion.';
        } else if (obs.text.trim().length > 2000) {
          nextErrors[`obs_text_${idx}`] = 'Observation exceeds maximum length (2000 chars).';
        }
      });
    }

    if (additional.trim().length > 2000) {
      nextErrors.additional = 'Additional feedback exceeds maximum length (2000 chars).';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      setIsSubmitting(true);
      const payload: FeedbackSubmissionPayload = {
        culturalAestheticRating: aestheticRating,
        navigationUsabilityRating: navigationRating,
        interactiveLearningRating: learningRating,
        tradition: tradition || 'All 5 Traditions',
        observations: observations.map((o) => ({
          category: o.category.trim(),
          text: o.text.trim(),
        })),
        additionalFeedback: additional.trim(),
        ...(isGuest ? { guestName: guestName.trim() } : {}),
      };

      try {
        if (onSubmitFeedback) {
          await onSubmitFeedback(payload);
        }
        const ok = await submitFeedbackEntry(payload, currentUser);
        if (!ok) {
          setErrors((prev) => ({
            ...prev,
            submit: 'Unable to submit your feedback right now. Your responses have been preserved. Please try again.',
          }));
          return;
        }
        setIsSubmitted(true);
        onSuccess?.(draftId || undefined);
      } catch (err) {
        console.error('[FeedbackModal] Error submitting feedback:', err);
        setErrors((prev) => ({
          ...prev,
          submit: 'Unable to submit your feedback right now. Please check your connection and try again.',
        }));
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  // Theme tokens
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

  const renderStarRatingRow = (
    label: string,
    caption: string,
    value: number,
    hoverValue: number,
    onHover: (val: number) => void,
    onChange: (val: number) => void,
    errorKey: string
  ) => {
    const displayVal = hoverValue || value;
    const hasError = !!errors[errorKey];

    return (
      <div
        className={`p-3.5 sm:p-4 rounded-xl border transition-colors ${
          hasError
            ? isDark
              ? 'border-rose-500/50 bg-rose-950/15'
              : 'border-rose-400 bg-rose-50/60'
            : isDark
            ? 'bg-[#1E1B18]/60 border-[#2C2621]'
            : 'bg-[#FDFBF7] border-[#E0D7C7]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="max-w-md">
            <div className="text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <span>{label}</span>
              <span className={accentText}>*</span>
            </div>
            <p className="text-xs opacity-65 mt-0.5 leading-relaxed font-sans">{caption}</p>
          </div>

          <div className="flex items-center gap-3 shrink-0 pt-1 sm:pt-0">
            <div
              role="radiogroup"
              aria-label={`${label} rating`}
              className="flex items-center gap-0.5"
              onMouseLeave={() => onHover(0)}
            >
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = star <= displayVal;
                return (
                  <button
                    key={star}
                    type="button"
                    role="radio"
                    aria-checked={value === star}
                    aria-label={`${star} out of 5 stars for ${label}`}
                    onMouseEnter={() => onHover(star)}
                    onFocus={() => onHover(star)}
                    onBlur={() => onHover(0)}
                    onClick={() => {
                      onChange(star);
                      if (errors[errorKey]) {
                        setErrors((e) => {
                          const n = { ...e };
                          delete n[errorKey];
                          return n;
                        });
                      }
                    }}
                    className="p-1 rounded cursor-pointer transition-transform duration-150 hover:scale-125 focus:outline-none focus-visible:ring-2 focus-visible:ring-current/30"
                  >
                    <Star
                      size={22}
                      strokeWidth={1.5}
                      monochrome={filled}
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
              className={`font-serif text-sm tabular-nums min-w-[3rem] text-right font-normal ${
                displayVal ? accentText : 'opacity-40'
              }`}
              aria-live="polite"
            >
              {displayVal ? `${displayVal} / 5` : '– / 5'}
            </span>
          </div>
        </div>
        {hasError && <p className={`text-xs font-medium mt-2 ${errorText}`}>{errors[errorKey]}</p>}
      </div>
    );
  };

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
        className={`relative w-[92vw] max-w-xl max-h-[88vh] flex flex-col rounded-2xl border shadow-2xl animate-fade-in ${surface} ${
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
          <CloseX size={18} />
        </button>

        {isSubmitted ? (
          /* ---------- Confirmation state ---------- */
          <div className="px-8 sm:px-12 py-14 flex flex-col items-center text-center animate-fade-in">
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center border mb-6 ${
                isDark ? 'bg-[#221F1C] border-[#EBB146]/40' : 'bg-[#F2ECE1] border-[#E0D7C7]'
              }`}
            >
              <CheckCircle size={30} className={accentText} />
            </div>
            <h2 className="font-serif text-3xl font-normal mb-3">Thank you for your reflections!</h2>
            <p className="text-sm leading-relaxed opacity-75 max-w-sm mb-8 font-sans">
              Your impressions have been recorded and will help strengthen KalāKathā.
            </p>
            <button
              type="button"
              onClick={onClose}
              className={`px-8 py-3 rounded-lg text-xs uppercase tracking-widest font-bold transition-colors cursor-pointer ${primaryBtn}`}
            >
              Back to Home
            </button>
          </div>
        ) : (
          /* ---------- Form state ---------- */
          <form onSubmit={handleSubmit} noValidate className="flex flex-col min-h-0">
            {/* Header */}
            <div className="px-6 sm:px-8 pt-7 pb-5 pr-14 border-b border-current/10">
              <h2 id="feedback-title" className="font-serif text-2xl sm:text-3xl font-normal mb-1.5">
                Share Feedback &amp; Impressions
              </h2>
              <p className="text-sm leading-relaxed opacity-70 font-sans">
                Help refine KalāKathā with your ratings, observations, and suggestions.
              </p>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-6">
              {/* 1. Rubric-Aligned 5-Star Ratings */}
              <div className="space-y-3">
                <div>
                  <span className={labelClass}>
                    Rubric-Aligned Ratings <span className={accentText}>*</span>
                  </span>
                  <p className="text-xs opacity-65 -mt-1 leading-relaxed font-sans">
                    Rate each dimension from 1 to 5 stars to evaluate the portal experience.
                  </p>
                </div>

                <div className="space-y-3">
                  {renderStarRatingRow(
                    'Cultural Aesthetic & Design',
                    'Authentic earthy palettes, typography, and interactive SVG map texture',
                    aestheticRating,
                    hoverAesthetic,
                    setHoverAesthetic,
                    setAestheticRating,
                    'aestheticRating'
                  )}

                  {renderStarRatingRow(
                    'Navigation & Usability',
                    'Ease of reaching any section in 3 clicks or fewer across screens',
                    navigationRating,
                    hoverNavigation,
                    setHoverNavigation,
                    setNavigationRating,
                    'navigationRating'
                  )}

                  {renderStarRatingRow(
                    'Interactive Learning & Retention',
                    'Educational clarity of Motif Decoders, Rasayana Studio, and Visual Quiz',
                    learningRating,
                    hoverLearning,
                    setHoverLearning,
                    setLearningRating,
                    'learningRating'
                  )}
                </div>
              </div>

              {/* 2. Tradition Selector */}
              <div>
                <label id="fb-tradition-label" className={labelClass}>
                  Which tradition did you explore most? <span className="normal-case tracking-normal opacity-70">(Optional)</span>
                </label>
                <CustomSelect
                  id="fb-tradition"
                  value={tradition}
                  onChange={setTradition}
                  options={TRADITION_EXPLORE_OPTIONS}
                  placeholder="Select a tradition"
                  isDark={isDark}
                  ariaLabelledBy="fb-tradition-label"
                />
              </div>

              {/* 3. Structured Qualitative Observations (Dynamic Multi-Row Input) */}
              <div className="space-y-3">
                <div>
                  <div className="flex items-center gap-1">
                    <span className={labelClass}>Structured Qualitative Observations</span>
                    <span className={`${accentText} text-xs font-bold -mt-2`}>*</span>
                  </div>
                  <p className="text-xs opacity-65 -mt-1 leading-relaxed font-sans">
                    Tag your observation to a specific area so feedback remains targeted.
                  </p>
                  {errors.observations && (
                    <p className={`text-xs font-medium mt-1.5 ${errorText}`}>
                      {errors.observations}
                    </p>
                  )}
                </div>

                <div className="space-y-3">
                  {observations.map((obs, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-xl border relative transition-colors ${
                        isDark ? 'bg-[#1E1B18]/70 border-[#2C2621]' : 'bg-[#FDFBF7] border-[#E0D7C7]'
                      }`}
                    >
                      <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-current/10">
                        <span className="text-[10px] font-mono uppercase tracking-wider font-semibold opacity-70">
                          Observation #{idx + 1}
                        </span>
                        {observations.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeObservation(idx)}
                            aria-label={`Remove observation ${idx + 1}`}
                            className="text-rose-500 hover:text-rose-600 p-1 rounded-md hover:bg-rose-500/10 transition-colors cursor-pointer flex items-center gap-1 text-xs"
                            title="Remove this observation"
                          >
                            <Trash size={14} />
                            <span className="text-[11px] font-medium hidden sm:inline">Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label id={`fb-obs-area-${idx}-label`} className={labelClass}>
                            Area of Feedback <span className={accentText}>*</span>
                          </label>
                          <CustomSelect
                            id={`fb-obs-area-${idx}`}
                            value={obs.category}
                            onChange={(val) => updateObservation(idx, 'category', val)}
                            options={OBSERVATION_AREA_OPTIONS}
                            placeholder="Choose an area of feedback"
                            isDark={isDark}
                            invalid={!!errors[`obs_category_${idx}`]}
                            ariaLabelledBy={`fb-obs-area-${idx}-label`}
                          />
                          {errors[`obs_category_${idx}`] && (
                            <p className={`text-xs font-medium mt-1.5 ${errorText}`}>
                              {errors[`obs_category_${idx}`]}
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor={`fb-obs-text-${idx}`} className={labelClass}>
                            Observation &amp; Suggestions <span className={accentText}>*</span>
                          </label>
                          <textarea
                            id={`fb-obs-text-${idx}`}
                            rows={3}
                            value={obs.text}
                            onChange={(e) => updateObservation(idx, 'text', e.target.value)}
                            placeholder="Share specific feedback, what worked well, or what needs refinement..."
                            className={`${fieldClass} resize-y leading-relaxed`}
                          />
                          {errors[`obs_text_${idx}`] && (
                            <p className={`text-xs font-medium mt-1.5 ${errorText}`}>
                              {errors[`obs_text_${idx}`]}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  <div>
                    <button
                      type="button"
                      onClick={addObservation}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer border border-dashed ${
                        isDark
                          ? 'border-[#EBB146]/40 text-[#EBB146] hover:bg-[#EBB146]/10'
                          : 'border-[#B33925]/40 text-[#B33925] hover:bg-[#B33925]/10'
                      }`}
                    >
                      <Plus size={14} />
                      <span>+ Add Observation</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 4. Additional / Other Feedback (Optional) */}
              <div>
                <label htmlFor="fb-additional" className={labelClass}>
                  Additional / Other Feedback <span className="normal-case tracking-normal opacity-70">(Optional)</span>
                </label>
                <textarea
                  id="fb-additional"
                  rows={3}
                  value={additional}
                  onChange={(e) => {
                    setAdditional(e.target.value);
                    if (errors.additional) {
                      setErrors((prev) => {
                        const n = { ...prev };
                        delete n.additional;
                        return n;
                      });
                    }
                  }}
                  placeholder="Any additional notes, feature ideas, or thoughts..."
                  className={`${fieldClass} resize-y leading-relaxed`}
                />
                {errors.additional && (
                  <p className={`text-xs font-medium mt-1.5 ${errorText}`}>
                    {errors.additional}
                  </p>
                )}
              </div>

              {/* 5. Name (guests only, optional) */}
              {isGuest && (
                <div>
                  <label htmlFor="fb-guest-name" className={labelClass}>
                    Your Name <span className="normal-case tracking-normal opacity-70">(Optional)</span>
                  </label>
                  <input
                    id="fb-guest-name"
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    maxLength={80}
                    className={fieldClass}
                  />
                </div>
              )}

              {/* 6. Privacy note */}
              <p className="text-[11px] leading-relaxed opacity-55 pt-1 font-sans">
                {isGuest
                  ? 'Leave your name blank to send this anonymously. Your feedback is used only for curatorial review and platform improvements. It will not be shared externally.'
                  : 'Your feedback will be linked to your Explorer ID and name solely for curatorial review and platform improvements. It will not be shared externally.'}
              </p>

              {errors.submit && (
                <div
                  role="alert"
                  className={`p-3.5 rounded-xl border text-xs font-medium ${
                    isDark
                      ? 'bg-[#2C1513] border-[#E06A55]/40 text-[#E06A55]'
                      : 'bg-[#B33925]/10 border-[#B33925]/30 text-[#B33925]'
                  }`}
                >
                  {errors.submit}
                </div>
              )}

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
                    <CloseX size={13} />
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
