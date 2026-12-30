import React, { useEffect, useId, useState } from 'react';
import { AnonymousChoice } from '../components/AnonymousChoice';
import { CustomSelect } from '../components/CustomSelect';
import { FieldError, FieldLabel, Notice } from '../components/FormParts';
import { PageHeader } from '../components/PageHeader';
import { card, field, primaryButton, quietButton } from '../lib/ui';
import {
  LivingPerspective,
  LivingPerspectiveCategory,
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
import { reportProblem } from '../lib/insights';
import { whySaveFailed } from '../lib/saveError';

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

  const { requireGuestApproval, requirePerspectiveApproval, storySubmissionsEnabled } = useSettings();
  const isPaused = !storySubmissionsEnabled;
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
        setToastMessage('KalāKathā AI has improved the wording. Please read it again, to be sure it still sounds like you.');
      }
    } catch (err) {
      console.warn('[SubmitPerspectiveView] AI refinement error:', err);
      setToastMessage('The AI is not available just now. Your text has not changed.');
    } finally {
      setIsRefiningStory(false);
    }
  };

  const handleSaveDraft = async () => {
    if (isSavingDraft || isSubmitting || isPaused) return;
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
      setToastMessage(
        saved.savedLocalOnly
          ? 'Saved on this device only. It could not sync to your account right now.'
          : 'Your draft is saved. You can go on with it at any time, under My Submissions.'
      );
    } catch (err) {
      console.error('[SubmitPerspectiveView] Failed to save draft:', err);
      setErrors({ form: 'Your draft could not be saved. Please try again.' });
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isSavingDraft || isPaused) return;

    const nextErrors: Record<string, string> = {};
    if (!isAnonymous && !contributorName.trim()) {
      nextErrors.contributorName = 'Please enter your name.';
    }
    if (!location.trim()) {
      nextErrors.location = 'Please tell us where you are from.';
    }
    if (!category.trim()) {
      nextErrors.category = 'Please choose what kind of story it is.';
    }
    if (!traditionSelect.trim()) {
      nextErrors.tradition = 'Please choose which art it is about.';
    } else if (traditionSelect === 'Other Tradition' && !customTradition.trim()) {
      nextErrors.customTradition = 'Please write the name of the art or custom.';
    }
    if (!story.trim()) {
      nextErrors.story = 'Please write your story.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const validCat = (PERSPECTIVE_CATEGORIES.find((c) => c.key === category)?.key ||
        'Perspective Shifts') as LivingPerspectiveCategory;

      // A post that is not public yet stays in the approval queue when edited (for both members and guests)
      const isAwaitingApproval = Boolean(isEditingPosted && initialDraft?.status !== 'published');
      const needsApproval =
        requirePerspectiveApproval || isAwaitingApproval || (isGuest && requireGuestApproval);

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
        { anonymous: isAnonymous, isEdit: Boolean(initialDraft && initialDraft.status !== 'draft') }
      );

      if (saved.status === 'pending') {
        setPendingStory(saved);
        setIsSubmitting(false);
      } else {
        onPublish(saved);
      }
    } catch (err) {
      console.error('[SubmitPerspectiveView] Failed to publish story:', err);
      reportProblem('story', err);
      setErrors({ form: `Your story could not be shared just now. ${whySaveFailed(err)}` });
      setIsSubmitting(false);
    }
  };

  const isBusy = isSubmitting || isSavingDraft || isPaused;
  const invalidBorder = isDark ? 'border-coral!' : 'border-madder!';
  const linkButton =
    'min-h-11 font-semibold underline underline-offset-4 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed';
  const required = (
    <span aria-hidden="true" className={isDark ? 'text-coral' : 'text-madder'}>
      *
    </span>
  );
  const clearError = (key: string) => {
    if (!errors[key]) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  return (
    <div className="w-full">
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 left-4 sm:left-auto sm:max-w-sm z-50 px-5 py-4 text-base font-semibold rounded-xl shadow-xl bg-leaf text-paper"
        >
          {toastMessage}
        </div>
      )}

      {pendingStory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${formId}-pending-title`}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onPublish(pendingStory);
          }}
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-ink/80"
        >
          <div
            className={`w-full max-w-lg max-h-[88vh] overflow-y-auto p-6 sm:p-9 text-base rounded-2xl ${
              isDark ? 'bg-night-card text-moon border border-night-line' : 'bg-paper-card text-ink'
            }`}
          >
            <h2 id={`${formId}-pending-title`} className="text-3xl">
              Waiting for approval
            </h2>
            <p className="mt-3">
              A curator will read your story. Once it is approved, you will see it in the Hall of Living
              Perspectives. Until then, you can find it under My Submissions on this device.
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => onPublish(pendingStory)}
              className={`mt-6 ${primaryButton(isDark)}`}
            >
              Go to Hall of Living Perspectives
            </button>
          </div>
        </div>
      )}

      <PageHeader
        isDark={isDark}
        title={initialDraft?.id ? 'Change Your Story' : 'Share Your Story'}
        intro="Share a memory, a custom from your home, or a thought about folk art from anywhere in the world."
        onBack={onCancel}
        backLabel="Back to Hall of Living Perspectives"
        narrow
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-16 md:pb-20 space-y-6"
      >
        {isPaused && (
          <Notice isDark={isDark}>
            <p className="font-bold">Sharing is paused for now</p>
            <p>
              New stories cannot be shared at the moment, because our team is looking through the ones we have. You can look around, and share yours later.
            </p>
          </Notice>
        )}
        <section className={`p-5 sm:p-8 rounded-2xl ${isDark ? 'bg-night-well' : 'bg-mist'}`}>
          <h2 className="text-2xl sm:text-3xl">Spark Prompts</h2>
          <p className="mt-2 text-base">
            You can write about a memory, something similar in another culture, or something you have made yourself. If you like, start with one of these questions:
          </p>
          <ul className="mt-3 list-disc pl-5 space-y-1.5 text-base">
            {SPARK_PROMPTS.map((prompt) => (
              <li key={prompt}>“{prompt}”</li>
            ))}
          </ul>
        </section>

        <section className={`${card(isDark)} p-5 sm:p-8 space-y-6`}>
          <h2 className="text-2xl sm:text-3xl">About You and Your Story</h2>
          <AnonymousChoice
            id={`${formId}-anonymous`}
            checked={isAnonymous}
            onChange={setIsAnonymous}
            isDark={isDark}
          />
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-6">
            {!isAnonymous && (
              <div>
              <FieldLabel htmlFor={`${formId}-contributor`}>
                Your name {required}
              </FieldLabel>
              <input
                id={`${formId}-contributor`}
                type="text"
                value={contributorName}
                onChange={(e) => {
                  setContributorName(e.target.value);
                  clearError('contributorName');
                }}
                maxLength={80}
                placeholder="For example, Aarav Sharma"
                className={`${field(isDark)} ${errors.contributorName ? invalidBorder : ''}`}
              />
              <FieldError isDark={isDark} message={errors.contributorName} />
              </div>
            )}
            <div>
              <FieldLabel htmlFor={`${formId}-location`}>
                Where are you from? {required}
              </FieldLabel>
              <input
                id={`${formId}-location`}
                type="text"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  clearError('location');
                }}
                maxLength={100}
                placeholder="City, state or country, for example Pune, Maharashtra"
                className={`${field(isDark)} ${errors.location ? invalidBorder : ''}`}
              />
              <FieldError isDark={isDark} message={errors.location} />
            </div>
            <div>
              <FieldLabel htmlFor={`${formId}-category`}>
                What kind of story is it? {required}
              </FieldLabel>
              <CustomSelect
                id={`${formId}-category`}
                value={category}
                onChange={(val) => {
                  setCategory(val);
                  clearError('category');
                }}
                options={PERSPECTIVE_CATEGORIES.map((c) => c.key)}
                placeholder="Choose a kind of story"
                isDark={isDark}
                invalid={!!errors.category}
              />
              <FieldError isDark={isDark} message={errors.category} />
            </div>
            <div>
              <FieldLabel htmlFor={`${formId}-tradition`}>
                Which art is it about? {required}
              </FieldLabel>
              <CustomSelect
                id={`${formId}-tradition`}
                value={traditionSelect}
                onChange={(val) => {
                  setTraditionSelect(val);
                  clearError('tradition');
                }}
                options={PERSPECTIVE_FORM_TRADITIONS}
                placeholder="Choose an art"
                isDark={isDark}
                invalid={!!errors.tradition}
              />
              <FieldError isDark={isDark} message={errors.tradition} />
            </div>
          </div>
          {traditionSelect === 'Other Tradition' && (
            <div>
              <FieldLabel htmlFor={`${formId}-custom-tradition`}>
                What is the art or custom called? {required}
              </FieldLabel>
              <input
                id={`${formId}-custom-tradition`}
                type="text"
                value={customTradition}
                onChange={(e) => {
                  setCustomTradition(e.target.value);
                  clearError('customTradition');
                }}
                maxLength={100}
                placeholder="For example, Pithora, Cheriyal scrolls, Celtic knots or bark painting"
                className={`${field(isDark)} ${errors.customTradition ? invalidBorder : ''}`}
              />
              <FieldError isDark={isDark} message={errors.customTradition} />
            </div>
          )}
        </section>

        <section className={`${card(isDark)} p-5 sm:p-8`}>
          <h2 className="text-2xl sm:text-3xl mb-5">Your Story</h2>
          <FieldLabel htmlFor={`${formId}-story`}>Write it here {required}</FieldLabel>
          <textarea
            id={`${formId}-story`}
            rows={10}
            maxLength={50000}
            value={story}
            aria-invalid={!!errors.story || undefined}
            onChange={(e) => {
              setStory(e.target.value);
              clearError('story');
            }}
            placeholder="Tell your story, a family memory, or something you saw in another culture, in your own words."
            className={`${field(isDark)} text-lg! leading-relaxed resize-y min-h-56 ${
              errors.story ? invalidBorder : ''
            }`}
          />
          <div className="flex flex-wrap items-center justify-between gap-x-6">
            <button
              type="button"
              onClick={handleRefineStory}
              disabled={!story.trim() || isRefiningStory || isBusy}
              className={linkButton}
            >
              {isRefiningStory ? 'The AI is reading it…' : 'Improve the wording with KalāKathā AI'}
            </button>
            <span>
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
            </span>
          </div>
          <p className="text-[15px]">
            There is no limit. Take all the space you need.
          </p>
          <FieldError isDark={isDark} message={errors.story} />
        </section>

        <section className="space-y-5">
          {errors.form && (
            <Notice isDark={isDark} tone="problem">
              {errors.form}
            </Notice>
          )}
          {!errors.form && Object.keys(errors).length > 0 && (
            <Notice isDark={isDark} tone="problem">
              Something is still missing. Look for the red messages above.
            </Notice>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={isBusy} className={primaryButton(isDark)}>
              {isPaused ? 'Sharing is paused' : isSubmitting ? 'Sharing…' : initialDraft?.id ? 'Save the story' : 'Share Your Story'}
            </button>
            {!isEditingPosted && (
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={isBusy}
                className={quietButton(isDark)}
              >
                {isSavingDraft ? 'Saving…' : 'Save as a draft'}
              </button>
            )}
            <button
              type="button"
              onClick={onCancel}
              disabled={isBusy}
              className={`${linkButton} px-3`}
            >
              Cancel
            </button>
          </div>
        </section>
      </form>
    </div>
  );
};
