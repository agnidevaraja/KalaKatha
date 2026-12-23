import React, { useEffect, useId, useState } from 'react';
import {
  Check,
  ArrowLeft,
  DeepamAI,
  SpotlightRosette,
  RefreshSync,
  TerritorialPin,
  AlertTriangle,
} from '../components/ArchivalIcons';
import { CustomSelect } from '../components/CustomSelect';
import { AnonymousChoice } from '../components/AnonymousChoice';
import {
  LivingPerspective,
  LivingPerspectiveCategory,
  LivingPerspectiveStatus,
} from '../types/livingPerspective';
import {
  PERSPECTIVE_CATEGORIES,
  PERSPECTIVE_FORM_TRADITIONS,
  SPARK_PROMPTS,
} from '../data/mockPerspectives';
import { saveLivingPerspective } from '../services/perspectiveService';
import { ANONYMOUS_NAME } from '../services/privatePostService';
import { useSettings } from '../context/SettingsContext';
import { refineTextWithAI } from '../services/curatorialAiService';
import { UserProfile } from '../types';
import { auth } from '../lib/firebase';

interface SubmitPerspectiveViewProps {
  isDark: boolean;
  currentUser?: UserProfile | null;
  initialDraft?: LivingPerspective | null;
  onCancel: () => void;
  onPublish: (perspective: LivingPerspective) => void;
  onSaveDraft?: (draft: LivingPerspective) => void;
}

const CANONICAL_TRADITIONS = ['Warli', 'Kalamkari', 'Madhubani', 'Gond', 'Phad'];

export const SubmitPerspectiveView: React.FC<SubmitPerspectiveViewProps> = ({
  isDark,
  currentUser,
  initialDraft,
  onCancel,
  onPublish,
  onSaveDraft,
}) => {
  const formId = useId();

  const isKnownTradition = (trad?: string) =>
    !trad || CANONICAL_TRADITIONS.some((c) => c.toLowerCase() === trad.trim().toLowerCase());

  const { requireGuestApproval } = useSettings();
  const isGuest = !currentUser || Boolean(currentUser.isGuest);
  // An already posted story is edited in place; "Save as Draft" would only make a second copy
  const isEditingPosted = Boolean(initialDraft?.privateOwner && initialDraft.status !== 'draft');

  const [isAnonymous, setIsAnonymous] = useState<boolean>(() =>
    initialDraft ? initialDraft.contributorName === ANONYMOUS_NAME : isGuest
  );
  const [contributorName, setContributorName] = useState<string>(
    () =>
      (initialDraft?.contributorName === ANONYMOUS_NAME ? '' : initialDraft?.contributorName) ||
      (currentUser && !currentUser.isGuest ? currentUser.name : '') ||
      ''
  );
  const [location, setLocation] = useState<string>(() => initialDraft?.location || '');
  const [category, setCategory] = useState<string>(() => initialDraft?.category || '');
  const [traditionSelect, setTraditionSelect] = useState<string>(() => {
    if (!initialDraft?.tradition) return '';
    return isKnownTradition(initialDraft.tradition)
      ? CANONICAL_TRADITIONS.find(
          (c) => c.toLowerCase() === initialDraft.tradition.trim().toLowerCase()
        ) || 'Warli'
      : 'Other Tradition';
  });
  const [customTradition, setCustomTradition] = useState<string>(() => {
    if (!initialDraft?.tradition) return '';
    return isKnownTradition(initialDraft.tradition) ? '' : initialDraft.tradition;
  });
  const [story, setStory] = useState<string>(() => initialDraft?.story || '');
  const [activeDraftId, setActiveDraftId] = useState<string | undefined>(() => initialDraft?.id);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSavingDraft, setIsSavingDraft] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [pendingStory, setPendingStory] = useState<LivingPerspective | null>(null);
  const [isRefiningStory, setIsRefiningStory] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>('');

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(''), 4000);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const activeUserId =
    auth.currentUser?.uid ||
    currentUser?.uid ||
    currentUser?.explorerId ||
    'guest_explorer';

  const resolvedTradition =
    traditionSelect === 'Other Tradition'
      ? customTradition.trim() || 'Other Tradition'
      : traditionSelect.trim() || 'Warli';

  const wordCount = story.trim() ? story.trim().split(/\s+/).length : 0;

  const handleRefineStory = async () => {
    if (!story.trim() || isRefiningStory || isSubmitting || isSavingDraft) return;
    setIsRefiningStory(true);
    try {
      const refined = await refineTextWithAI(story, 'reflection');
      if (refined) {
        setStory(refined);
        setToastMessage('Story refined with KalāKathā AI while preserving your personal voice.');
      }
    } catch (err) {
      console.warn('[SubmitPerspectiveView] AI refinement error:', err);
      setToastMessage('Could not refine text right now. Your original draft is intact.');
    } finally {
      setIsRefiningStory(false);
    }
  };

  const handleSaveDraft = async () => {
    if (isSavingDraft || isSubmitting) return;
    setIsSavingDraft(true);
    setErrors({});
    try {
      const validCat = (PERSPECTIVE_CATEGORIES.find((c) => c.key === category)?.key ||
        'Perspective Shifts') as LivingPerspectiveCategory;

      const saved = await saveLivingPerspective({
        id: activeDraftId,
        userId: activeUserId,
        contributorName: isAnonymous
          ? ANONYMOUS_NAME
          : contributorName.trim() ||
            currentUser?.name ||
            'Explorer',
        location: location.trim() || 'Global',
        category: validCat,
        tradition: resolvedTradition,
        story: story.trim(),
        status: 'draft',
        createdAt: initialDraft?.createdAt,
      });

      setActiveDraftId(saved.id);
      onSaveDraft?.(saved);
      setToastMessage('Draft saved! You can resume editing anytime under My Submissions.');
    } catch (err) {
      console.error('[SubmitPerspectiveView] Failed to save draft:', err);
      setErrors({ form: 'Could not save draft. Please try again.' });
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isSavingDraft) return;

    const nextErrors: Record<string, string> = {};
    if (!isAnonymous && !contributorName.trim()) {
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

      // A guest's story that is not public yet stays in the approval queue when edited
      const isAwaitingApproval = Boolean(isEditingPosted && initialDraft?.status !== 'published');
      const needsApproval = isGuest && (requireGuestApproval || isAwaitingApproval);

      const saved = await saveLivingPerspective(
        {
          id: activeDraftId,
          userId: activeUserId,
          contributorName: contributorName.trim(),
          location: location.trim(),
          category: validCat,
          tradition: resolvedTradition,
          story: story.trim(),
          status: needsApproval ? 'pending' : 'published',
          createdAt: initialDraft?.createdAt,
        },
        { anonymous: isAnonymous }
      );

      if (saved.status === 'pending') {
        setPendingStory(saved);
        setIsSubmitting(false);
      } else {
        onPublish(saved);
      }
    } catch (err) {
      console.error('[SubmitPerspectiveView] Failed to publish story:', err);
      setErrors({ form: 'Could not publish your story right now. Please try again.' });
      setIsSubmitting(false);
    }
  };

  const cardSurface = isDark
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

  const labelClass =
    'block text-[11px] font-mono uppercase tracking-widest font-semibold opacity-75 mb-1.5';
  const labelText = isDark ? 'text-[#E05A47]' : 'text-[#B33925]';
  const accentText = isDark ? 'text-[#EBB146]' : 'text-[#B33925]';
  const errorText = isDark ? 'text-[#E06A55]' : 'text-[#B33925]';

  return (
    <div className="w-full max-w-full overflow-x-hidden pt-6 pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border animate-in slide-in-from-top duration-300 bg-emerald-600 text-white border-emerald-500"
        >
          <Check size={17} className="shrink-0" />
          <span className="text-xs font-medium">{toastMessage}</span>
        </div>
      )}

      {pendingStory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${formId}-pending-title`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
        >
          <div
            className={`w-full max-w-md max-h-[88vh] overflow-y-auto rounded-2xl border p-6 sm:p-8 text-center space-y-4 shadow-2xl ${cardSurface}`}
          >
            <h2 id={`${formId}-pending-title`} className="font-serif text-2xl font-normal">
              Waiting for approval
            </h2>
            <p className="text-sm opacity-80 leading-relaxed">
              Your story has been sent to a curator. It will appear in the Hall of Living Perspectives once approved.
              You can find it under My Submissions on this device.
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => onPublish(pendingStory)}
              className={`px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                isDark
                  ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#D9A136]'
                  : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#8F2C1B]'
              }`}
            >
              Continue to Hall of Living Perspectives
            </button>
          </div>
        </div>
      )}

      <div className="max-w-275 mx-auto px-4 sm:px-6 md:px-8 lg:px-12 space-y-8">
        {/* Back navigation */}
        <button
          onClick={onCancel}
          type="button"
          disabled={isSubmitting || isSavingDraft}
          className={`inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold transition-colors group disabled:opacity-50 cursor-pointer ${
            isDark ? 'text-[#EBB146] hover:text-[#FAF6EE]' : 'text-[#B33925] hover:text-[#181513]'
          }`}
        >
          <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
          <span>Back to Hall of Living Perspectives</span>
        </button>

        {/* Header */}
        <header className="space-y-2">
          <span className={`text-xs uppercase tracking-widest font-bold block ${labelText}`}>
            Community Cultural Exchange &amp; Perspectives
          </span>
          <h1
            className={`font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight scroll-mt-24 ${
              isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
            }`}
          >
            {initialDraft?.id ? 'Edit Your Story' : 'Share Your Story'}
          </h1>
          <p className="font-serif italic text-base sm:text-lg text-current/85 max-w-3xl leading-relaxed">
            Contribute your personal encounter, living practice, or global reflection to the Hall of Living Perspectives.
          </p>

          {/* Homepage Exhibition Spotlight Banner */}
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs leading-relaxed mt-1 ${
              isDark
                ? 'bg-[#181614] border-[#EBB146]/30 text-[#EDE5D8]'
                : 'bg-[#F5EFE4]/80 border-[#B33925]/25 text-[#181513]'
            }`}
          >
            <SpotlightRosette size={14} className={`shrink-0 ${labelText}`} />
            <span>
              <strong className={`font-semibold uppercase tracking-wider text-[11px] ${labelText}`}>
                Homepage Exhibition Spotlight:
              </strong>{' '}
              Thoughtful reflections and active community contributors are prioritized and featured directly on the KalāKathā Homepage showcase.
            </span>
          </div>
        </header>

        {/* Form Container */}
        <form onSubmit={handleSubmit} noValidate className="space-y-8">
          {/* General Form Error Banner */}
          {errors.form && (
            <div
              className={`p-4 rounded-xl border flex items-center gap-2.5 text-xs font-medium ${
                isDark
                  ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                  : 'bg-rose-50 border-rose-300 text-rose-800'
              }`}
            >
              <AlertTriangle size={16} className="shrink-0" />
              <span>{errors.form}</span>
            </div>
          )}

          {/* SECTION 1: Spark Prompts & Guidance */}
          <section className={`rounded-2xl border p-5 sm:p-6 space-y-3.5 shadow-sm ${subBox}`}>
            <div className="flex items-center gap-2">
              <SpotlightRosette size={16} className={accentText} />
              <h2 className={`text-xs font-mono uppercase tracking-widest font-bold ${accentText}`}>
                Spark Prompts &bull; Thought-Starters
              </h2>
            </div>
            <p className="text-xs opacity-75">
              Reflect on a personal memory, cross-cultural parallel, or hands-on practice. Feel free to use any of these questions as an opening spark:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm leading-relaxed opacity-90 list-disc pl-5 font-sans">
              {SPARK_PROMPTS.map((prompt, idx) => (
                <li key={idx} className="italic">
                  &ldquo;{prompt}&rdquo;
                </li>
              ))}
            </ul>
          </section>

          {/* SECTION 2: Contributor & Cultural Details */}
          <section className={`rounded-2xl border p-6 space-y-6 shadow-sm ${cardSurface}`}>
            <div className="border-b border-current/10 pb-3 flex items-center gap-2.5">
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold font-mono text-white ${
                isDark ? 'bg-[#EBB146] text-[#181513]' : 'bg-[#B33925]'
              }`}>
                A
              </span>
              <h2 className="font-serif text-xl sm:text-2xl font-normal">
                Contributor &amp; Cultural Details
              </h2>
            </div>

            <AnonymousChoice
              id={`${formId}-anonymous`}
              checked={isAnonymous}
              onChange={setIsAnonymous}
              isDark={isDark}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Contributor Name */}
              {!isAnonymous && (
              <div>
                <label htmlFor={`${formId}-contributor`} className={labelClass}>
                  Contributor Name <span className={errorText}>*</span>
                </label>
                <input
                  id={`${formId}-contributor`}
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
                  maxLength={80}
                  placeholder="Your full name (e.g., Aarav Sharma)"
                  className={`${fieldClass} ${errors.contributorName ? 'border-rose-500' : ''}`}
                />
                {errors.contributorName && (
                  <p className={`text-xs font-medium mt-1.5 ${errorText}`}>
                    {errors.contributorName}
                  </p>
                )}
              </div>
              )}

              {/* Location / Region */}
              <div>
                <label htmlFor={`${formId}-location`} className={labelClass}>
                  Location / Region <span className={errorText}>*</span>
                </label>
                <div className="relative">
                  <TerritorialPin
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none"
                  />
                  <input
                    id={`${formId}-location`}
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
                    maxLength={100}
                    placeholder="City, State, Country (e.g., Pune, Maharashtra)"
                    className={`${fieldClass} pl-10 ${errors.location ? 'border-rose-500' : ''}`}
                  />
                </div>
                {errors.location && (
                  <p className={`text-xs font-medium mt-1.5 ${errorText}`}>
                    {errors.location}
                  </p>
                )}
              </div>

              {/* Category Lens */}
              <div>
                <span id={`${formId}-category-label`} className={labelClass}>
                  Story Category / Lens <span className={errorText}>*</span>
                </span>
                <CustomSelect
                  id={`${formId}-category`}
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
                  ariaLabelledBy={`${formId}-category-label`}
                />
                {errors.category && (
                  <p className={`text-xs font-medium mt-1.5 ${errorText}`}>
                    {errors.category}
                  </p>
                )}
              </div>

              {/* Tradition / Subject */}
              <div>
                <span id={`${formId}-tradition-label`} className={labelClass}>
                  Tradition / Subject <span className={errorText}>*</span>
                </span>
                <CustomSelect
                  id={`${formId}-tradition`}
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
                  ariaLabelledBy={`${formId}-tradition-label`}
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
              <div className="animate-fade-in pt-1">
                <label htmlFor={`${formId}-custom-tradition`} className={labelClass}>
                  Specify Tradition or Cultural Practice <span className={errorText}>*</span>
                </label>
                <input
                  id={`${formId}-custom-tradition`}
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
                  maxLength={100}
                  placeholder="e.g., Pithora, Cheriyal Scrolls, Celtic Knots, Indigenous Bark Painting"
                  className={`${fieldClass} ${errors.customTradition ? 'border-rose-500' : ''}`}
                />
                {errors.customTradition && (
                  <p className={`text-xs font-medium mt-1.5 ${errorText}`}>
                    {errors.customTradition}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* SECTION 3: Your Story & Cultural Reflection */}
          <section className={`rounded-2xl border p-6 space-y-4 shadow-sm ${cardSurface}`}>
            <div className="border-b border-current/10 pb-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold font-mono text-white ${
                  isDark ? 'bg-[#EBB146] text-[#181513]' : 'bg-[#B33925]'
                }`}>
                  B
                </span>
                <h2 className="font-serif text-xl sm:text-2xl font-normal">
                  Your Story &amp; Cultural Reflection
                </h2>
              </div>
              <span className="text-xs font-mono opacity-70">
                {wordCount} {wordCount === 1 ? 'word' : 'words'}
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label htmlFor={`${formId}-story`} className="block text-[11px] font-mono uppercase tracking-widest font-semibold opacity-75">
                  Written Reflection <span className={errorText}>*</span>
                </label>
                <button
                  type="button"
                  onClick={handleRefineStory}
                  disabled={!story.trim() || isRefiningStory || isSubmitting || isSavingDraft}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-[11px] font-semibold uppercase tracking-wider transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    isDark
                      ? 'bg-[#EBB146]/10 border-[#EBB146]/35 text-[#EBB146] hover:bg-[#EBB146]/20'
                      : 'bg-[#B33925]/10 border-[#B33925]/30 text-[#B33925] hover:bg-[#B33925]/20'
                  }`}
                >
                  {isRefiningStory ? (
                    <>
                      <RefreshSync size={12} className="animate-spin" />
                      <span>Refining...</span>
                    </>
                  ) : (
                    <>
                      <DeepamAI size={12} />
                      <span>Refine with KalāKathā AI</span>
                    </>
                  )}
                </button>
              </div>
              <textarea
                id={`${formId}-story`}
                rows={10}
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
                placeholder="Share your personal reflection, family memory, or cross-cultural encounter here in your own words..."
                className={`w-full px-4 py-3 rounded-xl border text-sm leading-relaxed transition-colors resize-y min-h-[220px] focus:outline-none font-sans ${
                  isDark
                    ? 'bg-[#12100E] border-[#2C2621] text-[#EDE5D8] placeholder:text-[#EDE5D8]/35 focus:border-[#EBB146]'
                    : 'bg-[#FDFBF7] border-[#D8CFC0] text-[#181513] placeholder:text-[#181513]/40 focus:border-[#B33925]'
                } ${errors.story ? 'border-rose-500' : ''}`}
              />
              <div className="flex items-center justify-between mt-1.5 text-xs opacity-65">
                <span>No character limit &bull; Take as much room as needed to tell your story.</span>
                <span className="font-mono">{wordCount} words</span>
              </div>
              {errors.story && (
                <p className={`text-xs font-medium mt-1.5 ${errorText}`}>
                  {errors.story}
                </p>
              )}
            </div>
          </section>

          {/* BOTTOM ACTIONS BAR */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-current/10">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting || isSavingDraft}
              className={`px-5 py-2.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 ${
                isDark
                  ? 'border-[#2C2621] bg-[#1E1B18] text-[#EDE5D8] hover:bg-[#282420]'
                  : 'border-[#E0D7C7] bg-[#F2ECE1] text-[#181513] hover:bg-[#E6DEC8]'
              }`}
            >
              Cancel
            </button>

            <div className="flex flex-wrap items-center gap-3">
              {!isEditingPosted && (
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={isSubmitting || isSavingDraft}
                className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 ${
                  isDark
                    ? 'border-[#EBB146]/50 text-[#EBB146] hover:bg-[#EBB146]/10'
                    : 'border-[#B33925]/50 text-[#B33925] hover:bg-[#B33925]/10'
                }`}
              >
                {isSavingDraft ? (
                  <>
                    <RefreshSync size={13} className="animate-spin" />
                    <span>Saving Draft...</span>
                  </>
                ) : (
                  <span>Save as Draft</span>
                )}
              </button>
              )}

              <button
                type="submit"
                disabled={isSubmitting || isSavingDraft}
                className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer disabled:opacity-50 ${
                  isDark
                    ? 'bg-[#EBB146] hover:bg-[#D9A136] text-[#0D0C0B]'
                    : 'bg-[#B33925] hover:bg-[#8F2C1B] text-[#FAF6EE]'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <RefreshSync size={14} className="animate-spin" />
                    <span>Publishing...</span>
                  </>
                ) : (
                  <>
                    <Check size={14} />
                    <span>{initialDraft?.id ? 'Update Story' : 'Submit Story'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

