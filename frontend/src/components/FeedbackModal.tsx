import React, { useEffect, useState } from 'react';
import { CloseX, Plus, Star } from './ArchivalIcons';
import { CustomSelect } from './CustomSelect';
import { FieldError, FieldLabel, Notice } from './FormParts';
import { accentText, field, iconButton, primaryButton, quietButton } from '../lib/ui';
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
  onSaveDraft?: (
    draft: FeedbackDraft
  ) => Promise<{ savedLocally: boolean; savedRemotely: boolean } | void> | void;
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

/** The saved values stay as they are, because older feedback uses them. Visitors see the labels. */
const OBSERVATION_AREA_OPTIONS = [
  { value: 'Aesthetics & Visual Design', label: 'How it looks' },
  { value: 'Navigation & 3-Click Rule', label: 'Finding my way around' },
  { value: 'Content Depth & Traditions', label: 'What is written about the arts' },
  { value: 'Interactive Tools (Rasayana Studio, Quiz)', label: 'Rasāyana Studio, the quiz and other tools' },
  { value: 'Bug / Layout Issue', label: 'Something does not work' },
  { value: 'Other', label: 'Something else' },
];

/** Feedback form: three ratings and one or more comments. */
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

  const [navigationRating, setNavigationRating] = useState<number>(() => {
    if (initialDraft?.navigationUsabilityRating) return initialDraft.navigationUsabilityRating;
    if (initialDraft?.rating) return Math.min(5, Math.max(1, Math.round(initialDraft.rating / 2)));
    return 0;
  });

  const [learningRating, setLearningRating] = useState<number>(() => {
    if (initialDraft?.interactiveLearningRating) return initialDraft.interactiveLearningRating;
    if (initialDraft?.rating) return Math.min(5, Math.max(1, Math.round(initialDraft.rating / 2)));
    return 0;
  });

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

  const handleSaveDraft = async () => {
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
    if (!onSaveDraft) return;
    try {
      const result = await onSaveDraft(draft);
      if (result && typeof result === 'object') {
        if (!result.savedLocally && !result.savedRemotely) {
          setDraftSavedNotice('Your draft could not be saved. Please check storage and connection.');
        } else if (!isGuest && !result.savedRemotely) {
          setDraftSavedNotice('Saved on this device only. Could not sync to your account right now.');
        } else {
          setDraftSavedNotice('Your draft is saved. You can find it in your profile.');
        }
      } else {
        setDraftSavedNotice('Your draft is saved. You can find it in your profile.');
      }
    } catch {
      setDraftSavedNotice('Your draft could not be saved. Please try again.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const nextErrors: Record<string, string> = {};
    if (!aestheticRating) {
      nextErrors.aestheticRating = 'Please give stars for how it looks.';
    }
    if (!navigationRating) {
      nextErrors.navigationRating = 'Please give stars for how easy it is to use.';
    }
    if (!learningRating) {
      nextErrors.learningRating = 'Please give stars for how much you learn.';
    }

    if (observations.length === 0) {
      nextErrors.observations = 'Please write at least one comment.';
    } else {
      observations.forEach((obs, idx) => {
        if (!obs.category.trim()) {
          nextErrors[`obs_category_${idx}`] = 'Please choose what it is about.';
        }
        if (!obs.text.trim()) {
          nextErrors[`obs_text_${idx}`] = 'Please write your comment.';
        } else if (obs.text.trim().length > 2000) {
          nextErrors[`obs_text_${idx}`] = 'This is too long. You can write up to 2000 characters.';
        }
      });
    }

    if (additional.trim().length > 2000) {
      nextErrors.additional = 'This is too long. You can write up to 2000 characters.';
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
            submit: 'Your feedback could not be sent just now. Everything you wrote is still here. Please try again.',
          }));
          return;
        }
        setIsSubmitted(true);
        onSuccess?.(draftId || undefined);
      } catch (err) {
        console.error('[FeedbackModal] Error submitting feedback:', err);
        setErrors((prev) => ({
          ...prev,
          submit: 'Your feedback could not be sent just now. Please check your connection and try again.',
        }));
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const input = field(isDark);
  const invalidBorder = isDark ? 'border-coral!' : 'border-madder!';
  const linkButton =
    'min-h-11 font-semibold underline underline-offset-4 cursor-pointer disabled:opacity-60';

  const required = (
    <span aria-hidden="true" className={accentText(isDark)}>
      *
    </span>
  );
  const optional = <span className="font-normal">(Optional)</span>;

  const renderRating = (
    label: string,
    caption: string,
    value: number,
    onChange: (val: number) => void,
    errorKey: string
  ) => (
    <fieldset className="border-0 p-0 min-w-0">
      <legend className="p-0 text-base font-semibold">
        {label} {required}
      </legend>
      <p className="mb-2 text-[15px]">{caption}</p>
      <div className="flex flex-wrap items-center gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <label
            key={n}
            className={`relative w-11 h-11 rounded-full flex items-center justify-center cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-marigold ${
              n <= value ? accentText(isDark) : 'opacity-70'
            }`}
          >
            <input
              type="radio"
              name={errorKey}
              value={n}
              checked={value === n}
              aria-label={`${n} out of 5 stars for ${label}`}
              onChange={() => {
                onChange(n);
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next[errorKey];
                  return next;
                });
              }}
              className="sr-only"
            />
            <Star size={26} strokeWidth={1.5} className={n <= value ? 'fill-current' : ''} />
          </label>
        ))}
        <span className="ml-1">{value ? `${value} / 5` : '– / 5'}</span>
      </div>
      <FieldError isDark={isDark} message={errors[errorKey]} />
    </fieldset>
  );

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-ink/80"
      onClick={() => {
        if (!isBackdropLocked) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-title"
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-2xl max-h-[92vh] overflow-y-auto text-base rounded-2xl ${
          isDark ? 'bg-night-card text-moon border border-night-line' : 'bg-paper-card text-ink'
        }`}
      >
        <div
          className={`sticky top-0 z-10 px-6 sm:px-10 pt-6 pb-5 flex items-start justify-between gap-4 ${
            isDark ? 'bg-night-well' : 'bg-mist'
          }`}
        >
          <h2 id="feedback-title" className="text-3xl md:text-4xl">
            {isSubmitted ? 'Thank you!' : 'Tell Us What You Think'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`${iconButton(isDark)} shrink-0 -mr-2`}
          >
            <CloseX size={24} monochrome />
          </button>
        </div>

        {isSubmitted ? (
          <div className="px-6 sm:px-10 py-9">
            <p className="text-lg">
              We have your feedback, and it will help to make KalāKathā better.
            </p>
            <button
              type="button"
              autoFocus
              onClick={onClose}
              className={`mt-6 ${primaryButton(isDark)}`}
            >
              Back to Home
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="px-6 sm:px-10 py-8 space-y-9">
            <div className="space-y-7">
              <p>Your ratings, comments and ideas help to make KalāKathā better.</p>
              <div>
                <h3 className="text-2xl">Your Ratings</h3>
                <p className="mt-1">Give 1 to 5 stars for each part of the website.</p>
              </div>
              {renderRating(
                'How it looks',
                'The earth colours, the lettering and the map',
                aestheticRating,
                setAestheticRating,
                'aestheticRating'
              )}
              {renderRating(
                'How easy it is to use',
                'Can you reach every part in 3 clicks or fewer, on any screen?',
                navigationRating,
                setNavigationRating,
                'navigationRating'
              )}
              {renderRating(
                'How much you learn',
                'Are the motif decoder, Rasāyana Studio and the quiz clear and helpful?',
                learningRating,
                setLearningRating,
                'learningRating'
              )}
            </div>

            <div>
              <FieldLabel htmlFor="fb-tradition">Which art did you look at most? {optional}</FieldLabel>
              <CustomSelect
                id="fb-tradition"
                value={tradition}
                onChange={setTradition}
                options={TRADITION_EXPLORE_OPTIONS.map((value) => ({
                  value,
                  label: value === 'All 5 Traditions' ? 'All five arts' : value,
                }))}
                placeholder="Choose an art"
                isDark={isDark}
              />
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-2xl">Your Comments</h3>
                <p className="mt-1">Tell us which part of the website each comment is about.</p>
              </div>
              {observations.map((obs, idx) => {
                const categoryError = errors[`obs_category_${idx}`];
                const commentError = errors[`obs_text_${idx}`];
                return (
                  <div key={idx} className={`p-5 space-y-5 rounded-2xl overflow-hidden ${isDark ? 'bg-night-raised' : 'bg-mist'}`}>
                    <h4 className="text-xl">Comment {idx + 1}</h4>
                    <div>
                      <FieldLabel htmlFor={`fb-obs-area-${idx}`}>What is it about? {required}</FieldLabel>
                      <CustomSelect
                        id={`fb-obs-area-${idx}`}
                        value={obs.category}
                        onChange={(val) => updateObservation(idx, 'category', val)}
                        options={OBSERVATION_AREA_OPTIONS}
                        placeholder="Choose a part of the website"
                        isDark={isDark}
                        invalid={!!categoryError}
                      />
                      <FieldError isDark={isDark} message={categoryError} />
                    </div>
                    <div>
                      <FieldLabel htmlFor={`fb-obs-text-${idx}`}>Your comment or idea {required}</FieldLabel>
                      <textarea
                        id={`fb-obs-text-${idx}`}
                        rows={3}
                        value={obs.text}
                        onChange={(e) => updateObservation(idx, 'text', e.target.value)}
                        placeholder="What did you like? What could be better?"
                        className={`${input} resize-y ${commentError ? invalidBorder : ''}`}
                      />
                      <FieldError isDark={isDark} message={commentError} />
                    </div>
                    {observations.length > 1 && (
                      <button type="button" onClick={() => removeObservation(idx)} className={linkButton}>
                        Remove this comment
                      </button>
                    )}
                  </div>
                );
              })}
              <FieldError isDark={isDark} message={errors.observations} />
              <button type="button" onClick={addObservation} className={quietButton(isDark)}>
                <Plus size={18} monochrome />
                Add a comment
              </button>
            </div>

            <div>
              <FieldLabel htmlFor="fb-additional">Anything else? {optional}</FieldLabel>
              <textarea
                id="fb-additional"
                rows={3}
                value={additional}
                onChange={(e) => {
                  setAdditional(e.target.value);
                  if (errors.additional) {
                    setErrors((prev) => {
                      const next = { ...prev };
                      delete next.additional;
                      return next;
                    });
                  }
                }}
                placeholder="More notes, ideas or thoughts"
                className={`${input} resize-y ${errors.additional ? invalidBorder : ''}`}
              />
              <FieldError isDark={isDark} message={errors.additional} />
            </div>

            {isGuest && (
              <div>
                <FieldLabel htmlFor="fb-guest-name">
                  Your name {optional}
                </FieldLabel>
                <input
                  id="fb-guest-name"
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  maxLength={80}
                  className={input}
                />
              </div>
            )}

            <p>
              {isGuest
                ? 'Leave your name empty to stay anonymous. We use your feedback only to look after KalāKathā and make it better. We do not share it with anyone else.'
                : 'Your feedback is saved with your name and account ID. We use it only to look after KalāKathā and make it better. We do not share it with anyone else.'}
            </p>

            {errors.submit && (
              <Notice isDark={isDark} tone="problem">
                {errors.submit}
              </Notice>
            )}
            {!errors.submit && Object.keys(errors).length > 0 && (
              <Notice isDark={isDark} tone="problem">
                Something is still missing. Look for the red messages above.
              </Notice>
            )}
            {draftSavedNotice && (
              <Notice isDark={isDark} tone="done" onDismiss={() => setDraftSavedNotice('')}>
                {draftSavedNotice}
              </Notice>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" disabled={isSubmitting} className={primaryButton(isDark)}>
                {isSubmitting ? 'Sending…' : 'Send feedback'}
              </button>
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={isSubmitting}
                className={quietButton(isDark)}
              >
                Save as a draft
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
