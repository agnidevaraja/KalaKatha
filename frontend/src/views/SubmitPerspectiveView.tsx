import React, { useEffect, useId, useState } from 'react';
import { AnonymousChoice } from '../components/AnonymousChoice';
import { FieldError, FieldLabel, Notice, SelectField } from '../components/FormParts';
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
  perspectiveTraditionLabel,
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
        setToastMessage('The AI changed the wording. Read it again to check that it still sounds like you.');
      }
    } catch (err) {
      console.warn('[SubmitPerspectiveView] AI refinement error:', err);
      setToastMessage('The AI is not available right now. Your text has not changed.');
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
      setToastMessage('Draft saved. You can find it in the Hall under Mine.');
    } catch (err) {
      console.error('[SubmitPerspectiveView] Failed to save draft:', err);
      setErrors({ form: 'The draft could not be saved. Check your connection and try again.' });
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isSavingDraft) return;

    const nextErrors: Record<string, string> = {};
    if (!isAnonymous && !contributorName.trim()) {
      nextErrors.contributorName = 'Enter your name, or post anonymously.';
    }
    if (!location.trim()) {
      nextErrors.location = 'Tell us where you are from.';
    }
    if (!category.trim()) {
      nextErrors.category = 'Choose what kind of story it is.';
    }
    if (!traditionSelect.trim()) {
      nextErrors.tradition = 'Choose which art it is about.';
    } else if (traditionSelect === 'Other Tradition' && !customTradition.trim()) {
      nextErrors.customTradition = 'Write the name of the art or craft.';
    }
    if (!story.trim()) {
      nextErrors.story = 'Write your story first.';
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
      setErrors({ form: 'Your story could not be shared. Check your connection and try again.' });
      setIsSubmitting(false);
    }
  };

  const isBusy = isSubmitting || isSavingDraft;
  const invalidBorder = isDark ? 'border-coral!' : 'border-madder!';
  const linkButton =
    'min-h-11 font-semibold underline underline-offset-4 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed';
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/80"
        >
          <div
            className={`w-full max-w-lg max-h-[88vh] overflow-y-auto p-6 sm:p-9 text-base rounded-2xl ${
              isDark ? 'bg-night-card text-moon border border-night-line' : 'bg-paper-card text-ink'
            }`}
          >
            <h2 id={`${formId}-pending-title`} className="text-3xl">
              Sent. Now it waits for approval
            </h2>
            <p className="mt-3">
              Someone reads every new story first. Yours will show up in the Hall of Living
              Perspectives as soon as it is approved. Until then you can find it there under Mine.
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => onPublish(pendingStory)}
              className={`mt-6 ${primaryButton(isDark)}`}
            >
              Go to the Hall
            </button>
          </div>
        </div>
      )}

      <PageHeader
        isDark={isDark}
        title={initialDraft?.id ? 'Edit your story' : 'Tell a story'}
        intro="Three lines or three pages, both are fine. Write it the way you would tell it to a friend."
        onBack={onCancel}
        backLabel="Hall of Living Perspectives"
        narrow
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-16 md:pb-20 space-y-6"
      >
        <section className={`${card(isDark)} p-5 sm:p-8`}>
          <FieldLabel htmlFor={`${formId}-story`}>
            <span className="font-serif text-2xl sm:text-3xl font-normal">Your story</span>
          </FieldLabel>
          <textarea
            id={`${formId}-story`}
            rows={11}
            value={story}
            aria-invalid={!!errors.story || undefined}
            onChange={(e) => {
              setStory(e.target.value);
              clearError('story');
            }}
            className={`${field(isDark)} text-lg! leading-relaxed resize-y min-h-56 mt-2 ${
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
              {isRefiningStory ? 'The AI is reading it' : 'Help me with the wording (AI)'}
            </button>
            <span>
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
            </span>
          </div>
          <FieldError isDark={isDark} message={errors.story} />

          <div className={`mt-6 p-5 sm:p-6 rounded-2xl overflow-hidden ${isDark ? 'bg-night-well' : 'bg-mist'}`}>
            <h2 className="text-xl">Not sure where to start?</h2>
            <ul className="mt-3 list-disc pl-5 space-y-1.5 text-base">
              {SPARK_PROMPTS.map((prompt) => (
                <li key={prompt}>{prompt}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${card(isDark)} p-5 sm:p-8 space-y-6`}>
          <h2 className="text-2xl sm:text-3xl">About the story</h2>
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-6">
            <div>
              <FieldLabel htmlFor={`${formId}-tradition`}>Which art is it about?</FieldLabel>
              <SelectField
                id={`${formId}-tradition`}
                value={traditionSelect}
                onChange={(val) => {
                  setTraditionSelect(val);
                  clearError('tradition');
                }}
                options={PERSPECTIVE_FORM_TRADITIONS.map((t) => ({
                  value: t,
                  label: perspectiveTraditionLabel(t),
                }))}
                placeholder="Choose one"
                isDark={isDark}
                invalid={!!errors.tradition}
              />
              <FieldError isDark={isDark} message={errors.tradition} />
            </div>
            <div>
              <FieldLabel htmlFor={`${formId}-category`}>What kind of story is it?</FieldLabel>
              <SelectField
                id={`${formId}-category`}
                value={category}
                onChange={(val) => {
                  setCategory(val);
                  clearError('category');
                }}
                options={PERSPECTIVE_CATEGORIES.map((c) => ({ value: c.key, label: c.pillLabel }))}
                placeholder="Choose one"
                isDark={isDark}
                invalid={!!errors.category}
              />
              <FieldError isDark={isDark} message={errors.category} />
            </div>
            {traditionSelect === 'Other Tradition' && (
              <div className="sm:col-span-2">
                <FieldLabel htmlFor={`${formId}-custom-tradition`}>
                  What is that art or craft called?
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
                  placeholder="For example, Pithora or rangoli"
                  className={`${field(isDark)} ${errors.customTradition ? invalidBorder : ''}`}
                />
                <FieldError isDark={isDark} message={errors.customTradition} />
              </div>
            )}
            <div>
              <FieldLabel htmlFor={`${formId}-location`}>Where are you from?</FieldLabel>
              <input
                id={`${formId}-location`}
                type="text"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  clearError('location');
                }}
                maxLength={100}
                placeholder="For example, Pune"
                className={`${field(isDark)} ${errors.location ? invalidBorder : ''}`}
              />
              <FieldError isDark={isDark} message={errors.location} />
            </div>
          </div>
        </section>

        <section className={`${card(isDark)} p-5 sm:p-8 space-y-6`}>
          <h2 className="text-2xl sm:text-3xl">Your name</h2>
          <AnonymousChoice
            id={`${formId}-anonymous`}
            checked={isAnonymous}
            onChange={setIsAnonymous}
            isDark={isDark}
          />
          {!isAnonymous && (
            <div className="max-w-md">
              <FieldLabel htmlFor={`${formId}-contributor`}>Name to show</FieldLabel>
              <input
                id={`${formId}-contributor`}
                type="text"
                value={contributorName}
                onChange={(e) => {
                  setContributorName(e.target.value);
                  clearError('contributorName');
                }}
                maxLength={80}
                className={`${field(isDark)} ${errors.contributorName ? invalidBorder : ''}`}
              />
              <FieldError isDark={isDark} message={errors.contributorName} />
            </div>
          )}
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
              {isSubmitting ? 'Sharing' : isEditingPosted ? 'Save the changes' : 'Share the story'}
            </button>
            {!isEditingPosted && (
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={isBusy}
                className={quietButton(isDark)}
              >
                {isSavingDraft ? 'Saving' : 'Save as a draft'}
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
