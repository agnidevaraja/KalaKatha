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

  const isBusy = isSubmitting || isSavingDraft;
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/80"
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
              Your story has been sent to a curator. It will appear in the Hall of Living Perspectives once approved.
              You can find it under My Submissions on this device.
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => onPublish(pendingStory)}
              className={`mt-6 ${primaryButton(isDark)}`}
            >
              Continue to Hall of Living Perspectives
            </button>
          </div>
        </div>
      )}

      <PageHeader
        isDark={isDark}
        title={initialDraft?.id ? 'Edit Your Story' : 'Share Your Story'}
        intro="Contribute your personal encounter, living practice, or global reflection to the Hall of Living Perspectives."
        onBack={onCancel}
        backLabel="Back to Hall of Living Perspectives"
        narrow
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-16 md:pb-20 space-y-6"
      >
        <section className={`p-5 sm:p-8 rounded-2xl ${isDark ? 'bg-night-well' : 'bg-mist'}`}>
          <h2 className="text-2xl sm:text-3xl">Spark Prompts &bull; Thought-Starters</h2>
          <p className="mt-2 text-base">
            Reflect on a personal memory, cross-cultural parallel, or hands-on practice. Feel free to use any of these questions as an opening spark:
          </p>
          <ul className="mt-3 list-disc pl-5 space-y-1.5 text-base">
            {SPARK_PROMPTS.map((prompt) => (
              <li key={prompt}>“{prompt}”</li>
            ))}
          </ul>
        </section>

        <section className={`${card(isDark)} p-5 sm:p-8 space-y-6`}>
          <h2 className="text-2xl sm:text-3xl">Contributor &amp; Cultural Details</h2>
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
                Contributor Name {required}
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
                placeholder="Your full name (e.g., Aarav Sharma)"
                className={`${field(isDark)} ${errors.contributorName ? invalidBorder : ''}`}
              />
              <FieldError isDark={isDark} message={errors.contributorName} />
              </div>
            )}
            <div>
              <FieldLabel htmlFor={`${formId}-location`}>
                Location / Region {required}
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
                placeholder="City, State, Country (e.g., Pune, Maharashtra)"
                className={`${field(isDark)} ${errors.location ? invalidBorder : ''}`}
              />
              <FieldError isDark={isDark} message={errors.location} />
            </div>
            <div>
              <FieldLabel htmlFor={`${formId}-category`}>
                Story Category / Lens {required}
              </FieldLabel>
              <CustomSelect
                id={`${formId}-category`}
                value={category}
                onChange={(val) => {
                  setCategory(val);
                  clearError('category');
                }}
                options={PERSPECTIVE_CATEGORIES.map((c) => c.key)}
                placeholder="Select a category lens..."
                isDark={isDark}
                invalid={!!errors.category}
              />
              <FieldError isDark={isDark} message={errors.category} />
            </div>
            <div>
              <FieldLabel htmlFor={`${formId}-tradition`}>
                Tradition / Subject {required}
              </FieldLabel>
              <CustomSelect
                id={`${formId}-tradition`}
                value={traditionSelect}
                onChange={(val) => {
                  setTraditionSelect(val);
                  clearError('tradition');
                }}
                options={PERSPECTIVE_FORM_TRADITIONS}
                placeholder="Select a tradition..."
                isDark={isDark}
                invalid={!!errors.tradition}
              />
              <FieldError isDark={isDark} message={errors.tradition} />
            </div>
          </div>
          {traditionSelect === 'Other Tradition' && (
            <div>
              <FieldLabel htmlFor={`${formId}-custom-tradition`}>
                Specify Tradition or Cultural Practice {required}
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
                placeholder="e.g., Pithora, Cheriyal Scrolls, Celtic Knots, Indigenous Bark Painting"
                className={`${field(isDark)} ${errors.customTradition ? invalidBorder : ''}`}
              />
              <FieldError isDark={isDark} message={errors.customTradition} />
            </div>
          )}
        </section>

        <section className={`${card(isDark)} p-5 sm:p-8`}>
          <h2 className="text-2xl sm:text-3xl mb-5">Your Story &amp; Cultural Reflection</h2>
          <FieldLabel htmlFor={`${formId}-story`}>Written Reflection {required}</FieldLabel>
          <textarea
            id={`${formId}-story`}
            rows={10}
            value={story}
            aria-invalid={!!errors.story || undefined}
            onChange={(e) => {
              setStory(e.target.value);
              clearError('story');
            }}
            placeholder="Share your personal reflection, family memory, or cross-cultural encounter here in your own words..."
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
              {isRefiningStory ? 'Refining...' : 'Refine with KalāKathā AI'}
            </button>
            <span>
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
            </span>
          </div>
          <p className="text-[15px]">
            No character limit &bull; Take as much room as needed to tell your story.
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
              {isSubmitting ? 'Publishing...' : initialDraft?.id ? 'Update Story' : 'Submit Story'}
            </button>
            {!isEditingPosted && (
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={isBusy}
                className={quietButton(isDark)}
              >
                {isSavingDraft ? 'Saving Draft...' : 'Save as Draft'}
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
