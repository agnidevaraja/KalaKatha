import React, { useEffect, useState } from 'react';
import { CloseX, SpotlightRosette, Check, TalapatraScroll, RefreshSync } from '../ArchivalIcons';
import { CustomSelect } from '../CustomSelect';
import {
  LivingPerspective,
  LivingPerspectiveCategory,
  LivingPerspectiveStatus,
} from '../../types/livingPerspective';
import {
  PERSPECTIVE_CATEGORIES,
  PERSPECTIVE_FORM_TRADITIONS,
  SPARK_PROMPTS,
} from '../../data/mockPerspectives';
import { UserProfile } from '../../types';
import { useModalBackdropLock } from '../../utils/adminSettings';

interface ShareStoryModalProps {
  isOpen: boolean;
  isDark: boolean;
  currentUser?: UserProfile | null;
  initialStory?: LivingPerspective | null;
  onClose: () => void;
  onSave: (
    data: {
      id?: string;
      userId: string;
      contributorName: string;
      location: string;
      category: LivingPerspectiveCategory;
      tradition: string;
      story: string;
      status: LivingPerspectiveStatus;
      createdAt?: string;
    }
  ) => Promise<void>;
}

const CANONICAL_TRADITIONS = ['Warli', 'Kalamkari', 'Madhubani', 'Gond', 'Phad'];

export const ShareStoryModal: React.FC<ShareStoryModalProps> = ({
  isOpen,
  isDark,
  currentUser,
  initialStory,
  onClose,
  onSave,
}) => {
  const [isBackdropLocked] = useModalBackdropLock();

  const isKnownTradition = (trad?: string) =>
    !trad || CANONICAL_TRADITIONS.some((c) => c.toLowerCase() === trad.trim().toLowerCase());

  const [contributorName, setContributorName] = useState<string>(
    initialStory?.contributorName ||
      (currentUser && !currentUser.isGuest ? currentUser.name : '') ||
      ''
  );
  const [location, setLocation] = useState<string>(initialStory?.location || '');
  const [category, setCategory] = useState<string>(
    initialStory?.category || ''
  );
  const [traditionSelect, setTraditionSelect] = useState<string>(() => {
    if (!initialStory?.tradition) return '';
    return isKnownTradition(initialStory.tradition)
      ? CANONICAL_TRADITIONS.find(
          (c) => c.toLowerCase() === initialStory.tradition.trim().toLowerCase()
        ) || 'Warli'
      : 'Other Tradition';
  });
  const [customTradition, setCustomTradition] = useState<string>(() => {
    if (!initialStory?.tradition) return '';
    return isKnownTradition(initialStory.tradition) ? '' : initialStory.tradition;
  });
  const [story, setStory] = useState<string>(initialStory?.story || '');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSavingDraft, setIsSavingDraft] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [draftSavedNotice, setDraftSavedNotice] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    setContributorName(
      initialStory?.contributorName ||
        (currentUser && !currentUser.isGuest ? currentUser.name : '') ||
        ''
    );
    setLocation(initialStory?.location || '');
    setCategory(initialStory?.category || '');
    if (!initialStory?.tradition) {
      setTraditionSelect('');
      setCustomTradition('');
    } else if (isKnownTradition(initialStory.tradition)) {
      const matched =
        CANONICAL_TRADITIONS.find(
          (c) => c.toLowerCase() === initialStory.tradition.trim().toLowerCase()
        ) || 'Warli';
      setTraditionSelect(matched);
      setCustomTradition('');
    } else {
      setTraditionSelect('Other Tradition');
      setCustomTradition(initialStory.tradition);
    }
    setStory(initialStory?.story || '');
    setErrors({});
    setDraftSavedNotice('');
  }, [isOpen, initialStory, currentUser]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBackdropLocked && !isSubmitting && !isSavingDraft) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, isBackdropLocked, isSubmitting, isSavingDraft, onClose]);

  if (!isOpen) return null;

  const activeUserId =
    currentUser?.explorerId ||
    (typeof localStorage !== 'undefined' ? localStorage.getItem('kalakatha_explorer_id') : '') ||
    'anonymous_explorer';

  const resolvedTradition =
    traditionSelect === 'Other Tradition'
      ? customTradition.trim() || 'Other Tradition'
      : traditionSelect.trim() || 'Warli';

  const handleSaveAsDraft = async () => {
    if (isSavingDraft || isSubmitting) return;
    setIsSavingDraft(true);
    setErrors({});
    try {
      const validCat = (PERSPECTIVE_CATEGORIES.find((c) => c.key === category)?.key ||
        'Perspective Shifts') as LivingPerspectiveCategory;
      await onSave({
        id: initialStory?.id,
        userId: activeUserId,
        contributorName:
          contributorName.trim() ||
          currentUser?.name ||
          'Explorer',
        location: location.trim() || 'Unspecified Region',
        category: validCat,
        tradition: resolvedTradition,
        story: story.trim(),
        status: 'draft',
        createdAt: initialStory?.createdAt,
      });
      setDraftSavedNotice('Draft saved! You can view and resume it anytime under MY SUBMISSIONS.');
    } catch (err) {
      console.error('[ShareStoryModal] Failed to save draft:', err);
      setErrors({ form: 'Could not save draft. Please try again.' });
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleSubmitStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isSavingDraft) return;

    const nextErrors: Record<string, string> = {};
    if (!contributorName.trim()) {
      nextErrors.contributorName = 'Please enter your contributor name.';
    }
    if (!location.trim()) {
      nextErrors.location = 'Please enter your location or region.';
    }
    if (!category.trim()) {
      nextErrors.category = 'Please choose a story category / lens.';
    }
    if (!traditionSelect.trim()) {
      nextErrors.tradition = 'Please select a tradition or subject.';
    } else if (traditionSelect === 'Other Tradition' && !customTradition.trim()) {
      nextErrors.customTradition = 'Please specify the tradition or craft name.';
    }
    if (!story.trim()) {
      nextErrors.story = 'Please share your story and cultural reflection.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const validCat = (PERSPECTIVE_CATEGORIES.find((c) => c.key === category)?.key ||
        'Perspective Shifts') as LivingPerspectiveCategory;
      await onSave({
        id: initialStory?.id,
        userId: activeUserId,
        contributorName: contributorName.trim(),
        location: location.trim(),
        category: validCat,
        tradition: resolvedTradition,
        story: story.trim(),
        status: 'published',
        createdAt: initialStory?.createdAt,
      });
      onClose();
    } catch (err) {
      console.error('[ShareStoryModal] Failed to publish story:', err);
      setErrors({ form: 'Could not publish your story right now. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const surface = isDark
    ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]'
    : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]';

  const subBox = isDark
    ? 'bg-[#141210] border-[#2C2621]'
    : 'bg-[#F4EFE5] border-[#E0D7C7]';

  const fieldClass = `w-full px-4 py-2.5 rounded-xl border text-sm transition-colors focus:outline-none ${
    isDark
      ? 'bg-[#12100E] border-[#2C2621] text-[#EDE5D8] placeholder:text-[#EDE5D8]/35 focus:border-[#EBB146]'
      : 'bg-[#FDFBF7] border-[#D8CFC0] text-[#181513] placeholder:text-[#181513]/40 focus:border-[#B33925]'
  }`;

  const labelClass = 'block text-[11px] font-mono uppercase tracking-widest font-semibold opacity-75 mb-1.5';
  const accentText = isDark ? 'text-[#EBB146]' : 'text-[#B33925]';
  const errorText = isDark ? 'text-[#E06A55]' : 'text-[#B33925]';

  const wordCount = story.trim() ? story.trim().split(/\s+/).length : 0;

  return (
    <div
      className={`fixed inset-0 z-70 flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-fade-in bg-black/75 backdrop-blur-sm ${
        isBackdropLocked ? 'cursor-not-allowed' : 'cursor-pointer'
      }`}
      onClick={() => {
        if (!isBackdropLocked && !isSubmitting && !isSavingDraft) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-story-modal-title"
    >
      <div
        className={`relative w-[92vw] max-w-2xl rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[88vh] cursor-default ${surface}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-current/10 flex items-center justify-between shrink-0">
          <div>
            <span className={`text-[10px] font-mono uppercase tracking-widest font-bold block ${accentText}`}>
              Community Cultural Exchange &amp; Perspectives
            </span>
            <h2 id="share-story-modal-title" className="font-serif text-xl sm:text-2xl font-normal mt-0.5">
              {initialStory && initialStory.status === 'published'
                ? 'Edit Your Story & Cultural Reflection'
                : 'Share Your Story'}
            </h2>
            <p className="text-xs opacity-65 mt-0.5 font-sans">
              Contribute your personal encounter, living practice, or global reflection to the Hall of Living Perspectives.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-current/10 transition-colors cursor-pointer shrink-0"
          >
            <CloseX size={18} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmitStory} noValidate className="flex flex-col flex-1 overflow-hidden">
          <div className="px-6 py-5 space-y-5 overflow-y-auto flex-1">
            {/* Homepage Exhibition Spotlight Callout */}
            <div
              className={`p-3.5 sm:p-4 rounded-xl border flex items-start gap-3 text-xs leading-relaxed ${
                isDark
                  ? 'bg-[#EBB146]/10 border-[#EBB146]/30 text-[#FAF6EE]'
                  : 'bg-[#B33925]/8 border-[#B33925]/25 text-[#181513]'
              }`}
            >
              <SpotlightRosette size={15} className={`shrink-0 mt-0.5 ${accentText}`} />
              <div>
                <span className={`font-mono uppercase tracking-wider font-bold block ${accentText}`}>
                  Homepage Exhibition Spotlight
                </span>
                <p className="opacity-85 mt-0.5">
                  Thoughtful, detailed reflections and active community contributors are prioritized and featured directly on the KalāKathā Homepage showcase.
                </p>
              </div>
            </div>

            {/* Spark Prompts Box (Top Guidance) */}
            <div className={`p-4 sm:p-5 rounded-xl border space-y-2.5 ${subBox}`}>
              <div className="flex items-center gap-2">
                <SpotlightRosette size={15} className={accentText} />
                <span className={`text-[11px] font-mono uppercase tracking-widest font-bold ${accentText}`}>
                  Spark Prompts &bull; Thought-Starters
                </span>
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed opacity-85 list-disc pl-4 font-sans">
                {SPARK_PROMPTS.map((prompt, idx) => (
                  <li key={idx} className="italic">
                    &ldquo;{prompt}&rdquo;
                  </li>
                ))}
              </ul>
            </div>

            {errors.form && (
              <div
                className={`p-3.5 rounded-xl border text-xs font-medium ${
                  isDark
                    ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                    : 'bg-rose-50 border-rose-300 text-rose-800'
                }`}
              >
                {errors.form}
              </div>
            )}

            {/* 1. Contributor Name & 2. Location / Region */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="story-contributor-name" className={labelClass}>
                  Contributor Name <span className={errorText}>*</span>
                </label>
                <input
                  id="story-contributor-name"
                  type="text"
                  value={contributorName}
                  onChange={(e) => {
                    setContributorName(e.target.value);
                    if (errors.contributorName) {
                      setErrors((prev) => {
                        const n = { ...prev };
                        delete n.contributorName;
                        return n;
                      });
                    }
                  }}
                  placeholder="Your full name (e.g., Aarav Sharma)"
                  className={fieldClass}
                />
                {errors.contributorName && (
                  <p className={`text-xs font-medium mt-1.5 ${errorText}`}>
                    {errors.contributorName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="story-location" className={labelClass}>
                  Location / Region <span className={errorText}>*</span>
                </label>
                <input
                  id="story-location"
                  type="text"
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    if (errors.location) {
                      setErrors((prev) => {
                        const n = { ...prev };
                        delete n.location;
                        return n;
                      });
                    }
                  }}
                  placeholder='e.g., "Pune, Maharashtra" or "Dublin, Ireland"'
                  className={fieldClass}
                />
                {errors.location && (
                  <p className={`text-xs font-medium mt-1.5 ${errorText}`}>
                    {errors.location}
                  </p>
                )}
              </div>
            </div>

            {/* 3. Story Category / Lens & 4. Tradition / Subject */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="story-category-select" className={labelClass}>
                  Story Category / Lens <span className={errorText}>*</span>
                </label>
                <CustomSelect
                  id="story-category-select"
                  value={category}
                  onChange={(val) => {
                    setCategory(val);
                    if (errors.category) {
                      setErrors((prev) => {
                        const n = { ...prev };
                        delete n.category;
                        return n;
                      });
                    }
                  }}
                  options={PERSPECTIVE_CATEGORIES.map((c) => c.key)}
                  placeholder="Select a category lens..."
                  isDark={isDark}
                  invalid={!!errors.category}
                />
                {errors.category && (
                  <p className={`text-xs font-medium mt-1.5 ${errorText}`}>
                    {errors.category}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="story-tradition-select" className={labelClass}>
                  Tradition / Subject <span className={errorText}>*</span>
                </label>
                <CustomSelect
                  id="story-tradition-select"
                  value={traditionSelect}
                  onChange={(val) => {
                    setTraditionSelect(val);
                    if (errors.tradition) {
                      setErrors((prev) => {
                        const n = { ...prev };
                        delete n.tradition;
                        return n;
                      });
                    }
                  }}
                  options={[...PERSPECTIVE_FORM_TRADITIONS]}
                  placeholder="Select a tradition..."
                  isDark={isDark}
                  invalid={!!errors.tradition}
                />
                {errors.tradition && (
                  <p className={`text-xs font-medium mt-1.5 ${errorText}`}>
                    {errors.tradition}
                  </p>
                )}
              </div>
            </div>

            {/* Conditional Fallback Input when "Other Tradition" is selected */}
            {traditionSelect === 'Other Tradition' && (
              <div className="animate-fade-in">
                <label htmlFor="story-custom-tradition" className={labelClass}>
                  Specify Tradition or Cultural Practice <span className={errorText}>*</span>
                </label>
                <input
                  id="story-custom-tradition"
                  type="text"
                  value={customTradition}
                  onChange={(e) => {
                    setCustomTradition(e.target.value);
                    if (errors.customTradition) {
                      setErrors((prev) => {
                        const n = { ...prev };
                        delete n.customTradition;
                        return n;
                      });
                    }
                  }}
                  placeholder='e.g., "Scottish Folk Weaving", "Pattachitra", "Navajo Sand Painting"'
                  className={fieldClass}
                />
                {errors.customTradition && (
                  <p className={`text-xs font-medium mt-1.5 ${errorText}`}>
                    {errors.customTradition}
                  </p>
                )}
              </div>
            )}

            {/* 5. Your Story & Cultural Reflection (Open-ended, no word/character cap) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="story-reflection-textarea" className="text-[11px] font-mono uppercase tracking-widest font-semibold opacity-75">
                  Your Story &amp; Cultural Reflection <span className={errorText}>*</span>
                </label>
                <span className="text-[11px] font-mono opacity-55 inline-flex items-center gap-1">
                  <TalapatraScroll size={12} />
                  <span>{wordCount} {wordCount === 1 ? 'word' : 'words'} &bull; No word limit</span>
                </span>
              </div>
              <textarea
                id="story-reflection-textarea"
                rows={7}
                value={story}
                onChange={(e) => {
                  setStory(e.target.value);
                  if (errors.story) {
                    setErrors((prev) => {
                      const n = { ...prev };
                      delete n.story;
                      return n;
                    });
                  }
                }}
                placeholder="Write your reflection, personal encounter, living memory, or cross-cultural parallel..."
                className={`${fieldClass} resize-y leading-relaxed`}
              />
              {errors.story && (
                <p className={`text-xs font-medium mt-1.5 ${errorText}`}>
                  {errors.story}
                </p>
              )}
            </div>
          </div>

          {/* Bottom Bar: Action Buttons */}
          <div className="px-6 py-4 border-t border-current/10 flex flex-col gap-2.5 shrink-0">
            {draftSavedNotice && (
              <div
                role="status"
                aria-live="polite"
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border animate-fade-in ${
                  isDark
                    ? 'bg-emerald-950/40 text-emerald-300 border-emerald-700/50'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                }`}
              >
                <Check size={14} className="shrink-0" />
                <span>{draftSavedNotice}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting || isSavingDraft}
                className={`px-4 py-2.5 rounded-xl border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 ${
                  isDark
                    ? 'border-[#2C2621] hover:bg-[#221F1C]'
                    : 'border-[#D8CFC0] hover:bg-[#F2ECE1]'
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveAsDraft}
                disabled={isSubmitting || isSavingDraft}
                className={`px-4 py-2.5 rounded-xl border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-50 ${
                  isDark
                    ? 'border-[#EBB146]/45 text-[#EBB146] hover:bg-[#EBB146]/10'
                    : 'border-[#B33925]/40 text-[#B33925] hover:bg-[#B33925]/10'
                }`}
              >
                {isSavingDraft && <RefreshSync size={13} className="animate-spin" />}
                <span>{isSavingDraft ? 'Saving Draft...' : 'Save as Draft'}</span>
              </button>
              <button
                type="submit"
                disabled={isSubmitting || isSavingDraft}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60 ${
                  isDark
                    ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#F2BE5E]'
                    : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D]'
                }`}
              >
                {isSubmitting && <RefreshSync size={13} className="animate-spin" />}
                <span>{isSubmitting ? 'Submitting...' : 'Submit Story'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
