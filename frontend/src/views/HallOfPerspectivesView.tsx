import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArtisanBrush, CloseX, Plus, Search, Trash } from '../components/ArchivalIcons';
import { PageHeader } from '../components/PageHeader';
import {
  accentText,
  card,
  cardHover,
  choice,
  dangerButton,
  field,
  iconButton,
  primaryButton,
  quietButton,
  tag,
  headingText,
} from '../lib/ui';
import { pageArt } from '../lib/smallArt';
import { CustomSelect } from '../components/CustomSelect';
import {
  LivingPerspective,
  LivingPerspectiveCategory,
} from '../types/livingPerspective';
import {
  PERSPECTIVE_CATEGORIES,
  PERSPECTIVE_TRADITION_FILTERS,
  PerspectiveTraditionFilter,
} from '../data/mockPerspectives';
import { formatTributeDate } from '../components/lineage/TributeDossierModal';
import { PerspectiveReaderModal } from '../components/perspectives/PerspectiveReaderModal';
import { deleteLivingPerspective } from '../services/perspectiveService';
import { logPerspectiveModeratorDeleted } from '../lib/telemetry';
import { useModalBackdropLock } from '../utils/adminSettings';
import { UserProfile } from '../types';

interface HallOfPerspectivesViewProps {
  perspectives: LivingPerspective[];
  isLoading?: boolean;
  isDark: boolean;
  currentUser?: UserProfile | null;
  onNavigateHome: () => void;
  onShareStory: () => void;
  onEditStory?: (story: LivingPerspective) => void;
  onUpsertPerspective: (saved: LivingPerspective) => void;
  onDeletePerspective: (id: string) => void;
}

type PrimaryFilterKey = 'all' | 'my' | LivingPerspectiveCategory;

const CANONICAL_FIVE = new Set(['warli', 'kalamkari', 'madhubani', 'gond', 'phad']);

const SEARCH_STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'in',
  'on',
  'of',
  'and',
  'or',
  'with',
  'for',
  'to',
  'from',
  'by',
  'at',
  'is',
  'are',
]);

export const HallOfPerspectivesView: React.FC<HallOfPerspectivesViewProps> = ({
  perspectives,
  isLoading = false,
  isDark,
  currentUser,
  onNavigateHome,
  onShareStory,
  onEditStory,
  onUpsertPerspective,
  onDeletePerspective,
}) => {
  const [primaryFilter, setPrimaryFilter] = useState<PrimaryFilterKey>('all');
  const [traditionFilter, setTraditionFilter] = useState<PerspectiveTraditionFilter>('All Traditions');
  const [selectedStory, setSelectedStory] = useState<LivingPerspective | null>(null);

  // Search state
  const [searchInput, setSearchInput] = useState<string>('');
  const [activeSearchQuery, setActiveSearchQuery] = useState<string>('');

  // Delete modal states
  const [deletingStory, setDeletingStory] = useState<LivingPerspective | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>('');
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);
  const [isBackdropLocked] = useModalBackdropLock();

  const activeExplorerId =
    currentUser?.explorerId ||
    (() => {
      try {
        return typeof localStorage !== 'undefined' ? localStorage.getItem('kalakatha_explorer_id') || '' : '';
      } catch {
        return '';
      }
    })();
  const isAdmin = currentUser?.role === 'admin';

  const isOwner = (p: LivingPerspective): boolean => {
    if (!activeExplorerId || p.id.startsWith('perspective-seed-')) return false;
    if (p.privateOwner) return Boolean(p.isMine);
    if (activeExplorerId === 'guest_explorer' && !p.id.startsWith('guest-') && p.status !== 'draft') {
      return false;
    }
    return Boolean(p.userId && p.userId === activeExplorerId);
  };

  const canModifyOrDelete = (p: LivingPerspective): boolean => isOwner(p) || isAdmin;

  const matchesTraditionFilter = (p: LivingPerspective, tf: PerspectiveTraditionFilter): boolean => {
    if (tf === 'All Traditions') return true;
    const norm = (p.tradition || '').trim().toLowerCase();
    if (tf === 'Other Tradition') {
      return !CANONICAL_FIVE.has(norm);
    }
    return norm === tf.toLowerCase();
  };

  // Published stories visible to everyone
  const publishedStories = useMemo(
    () => perspectives.filter((p) => p.status === 'published'),
    [perspectives]
  );

  // User's own submissions (both published stories and saved drafts)
  const mySubmissions = useMemo(
    () => perspectives.filter((p) => isOwner(p)),
    [perspectives, activeExplorerId]
  );

  // Dynamic counts for the primary filter pill row (respecting secondary tradition filter)
  const traditionFilteredPublished = useMemo(
    () => publishedStories.filter((p) => matchesTraditionFilter(p, traditionFilter)),
    [publishedStories, traditionFilter]
  );

  const traditionFilteredMySubmissions = useMemo(
    () => mySubmissions.filter((p) => matchesTraditionFilter(p, traditionFilter)),
    [mySubmissions, traditionFilter]
  );

  const primaryFilterPills: { key: PrimaryFilterKey; label: string; count: number }[] = [
    { key: 'all', label: 'All Stories', count: traditionFilteredPublished.length },
    ...PERSPECTIVE_CATEGORIES.map((cat) => ({
      key: cat.key as PrimaryFilterKey,
      label: cat.key,
      count: traditionFilteredPublished.filter((p) => p.category === cat.key).length,
    })),
    { key: 'my', label: 'My Submissions', count: traditionFilteredMySubmissions.length },
  ];

  // Filtered stories based on primary pill, secondary tradition filter, and search query
  const visibleStories = useMemo(() => {
    let baseList: LivingPerspective[];
    if (primaryFilter === 'my') {
      baseList = traditionFilteredMySubmissions;
    } else if (primaryFilter === 'all') {
      baseList = traditionFilteredPublished;
    } else {
      baseList = traditionFilteredPublished.filter((p) => p.category === primaryFilter);
    }

    const q = activeSearchQuery.trim().toLowerCase();
    if (!q) return baseList;

    const tokens = q
      .replace(/[^\w\s#-]/g, ' ')
      .split(/\s+/)
      .filter((tok) => tok.length > 1 && !SEARCH_STOP_WORDS.has(tok));
    const effectiveTokens = tokens.length > 0 ? tokens : [q];

    return baseList.filter((p) => {
      const corpus = [
        p.contributorName,
        p.location,
        p.category,
        p.tradition,
        p.story,
      ]
        .join(' ')
        .toLowerCase();
      return effectiveTokens.every((token) => corpus.includes(token));
    });
  }, [
    primaryFilter,
    traditionFilteredPublished,
    traditionFilteredMySubmissions,
    activeSearchQuery,
  ]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage('');
      toastTimerRef.current = null;
    }, 4000);
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setActiveSearchQuery(searchInput.trim());
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setActiveSearchQuery('');
  };

  const handleConfirmDelete = async () => {
    if (!deletingStory) return;
    setIsDeleting(true);
    try {
      const isModeratorAction = isAdmin && !isOwner(deletingStory);
      await deleteLivingPerspective(deletingStory.id, deletingStory.userId);
      if (isModeratorAction && currentUser) {
        await logPerspectiveModeratorDeleted(
          deletingStory.id,
          deletingStory.contributorName,
          deletingStory.category,
          currentUser.explorerId,
          currentUser.name
        );
      }
      onDeletePerspective(deletingStory.id);
      if (selectedStory?.id === deletingStory.id) {
        setSelectedStory(null);
      }
      showToast(
        deletingStory.status === 'draft'
          ? 'Draft deleted.'
          : `Story by ${deletingStory.contributorName} was deleted.`
      );
      setDeletingStory(null);
    } catch (err) {
      console.error('Failed to delete story:', err);
      showToast('Could not delete story. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const openStory = (p: LivingPerspective) => {
    if (p.status === 'draft' && onEditStory) onEditStory(p);
    else setSelectedStory(p);
  };

  const renderStoryCard = (p: LivingPerspective) => {
    const owned = isOwner(p);
    const isDraft = p.status === 'draft';
    const labels = [
      owned && isDraft && 'Draft',
      p.status === 'pending' && 'Under Review',
      p.status === 'archived' && 'Not Approved',
      (p.id.startsWith('guest-') || p.id.startsWith('local-')) && 'Only on This Device',
    ].filter((label): label is string => Boolean(label));

    return (
      <li
        key={p.id}
        className={`min-w-0 p-6 sm:p-7 flex flex-col ${card(isDark)} ${cardHover(isDark)}`}
      >
        <button
          type="button"
          onClick={() => openStory(p)}
          aria-label={
            isDraft ? 'Continue your draft' : `Read the whole story by ${p.contributorName}`
          }
          className="group grow flex flex-col items-start text-left cursor-pointer"
        >
          <span className="text-base sm:text-lg leading-relaxed line-clamp-7 break-words whitespace-pre-line">
            {p.story.trim() || 'Draft in progress. Click to inspect or continue writing.'}
          </span>
          <span className={`block mt-auto pt-5 font-serif text-xl leading-snug break-words ${accentText(isDark)}`}>
            {p.contributorName}
            {owned ? ' (You)' : ''}
            {p.location ? `, ${p.location}` : ''}
          </span>
          <span className="block mt-1 text-[15px]">
            {p.tradition}. {p.category}. {formatTributeDate(p.createdAt)}
          </span>
        </button>

        {labels.length > 0 && (
          <p className="mt-3 flex flex-wrap gap-2">
            {labels.map((label) => (
              <span key={label} className={tag(isDark)}>
                {label}
              </span>
            ))}
          </p>
        )}

        {(owned || isAdmin) && (
          <div className="mt-2 -ml-3 -mb-3 flex">
            {owned && p.status !== 'archived' && (
              <button
                type="button"
                onClick={() => onEditStory?.(p)}
                aria-label="Edit your story"
                title="Edit"
                className={iconButton(isDark)}
              >
                <ArtisanBrush size={18} monochrome />
              </button>
            )}
            <button
              type="button"
              onClick={() => setDeletingStory(p)}
              aria-label={`Delete the story by ${p.contributorName}`}
              title={isAdmin && !owned ? 'Delete as curator' : 'Delete'}
              className={iconButton(isDark)}
            >
              <Trash size={18} monochrome />
            </button>
          </div>
        )}
      </li>
    );
  };

  const cardGrid = 'list-none p-0 m-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';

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

      <PageHeader
        isDark={isDark}
        title="Hall of Living Perspectives"
        intro="Personal encounters, living practices, and evolving perspectives on indigenous traditions from around the world."
        onBack={onNavigateHome}
      >
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onShareStory}
            className={primaryButton(isDark)}
          >
            <Plus size={18} monochrome />
            <span>Share Your Story</span>
          </button>
          {isAdmin && <span className={tag(isDark)}>Curator Privileges Active</span>}
        </div>
      </PageHeader>

      <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 pt-8 pb-16 md:pb-20">
        <div className="grid sm:grid-cols-[minmax(0,1fr)_14rem] gap-3 max-w-3xl">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative grow min-w-0">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search reflections (e.g., 'everyday rituals', 'natural dyes', 'perspective shift')..."
                aria-label="Search reflections"
                className={`${field(isDark)} pr-12`}
              />
              {(searchInput || activeSearchQuery) && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear the search"
                  className="absolute right-0.5 top-0.5 w-11 h-11 flex items-center justify-center cursor-pointer"
                >
                  <CloseX size={18} monochrome />
                </button>
              )}
            </div>
            <button
              type="submit"
              aria-label="Search"
              className={`${primaryButton(isDark)} shrink-0`}
            >
              <Search size={20} monochrome />
            </button>
          </form>
          <CustomSelect
            id="story-tradition-filter"
            ariaLabel="Show stories about"
            value={traditionFilter}
            onChange={(value) => setTraditionFilter(value as PerspectiveTraditionFilter)}
            options={PERSPECTIVE_TRADITION_FILTERS}
            isDark={isDark}
          />
        </div>

        <div role="group" aria-label="Kind of story" className="mt-5 flex flex-wrap gap-2">
          {primaryFilterPills.map((opt) => (
            <button
              key={opt.key}
              type="button"
              aria-pressed={primaryFilter === opt.key}
              onClick={() => setPrimaryFilter(opt.key)}
              className={choice(isDark, primaryFilter === opt.key)}
            >
              <span>{opt.label}</span>
              {opt.count > 0 && <span className="font-normal">{opt.count}</span>}
            </button>
          ))}
        </div>

        <div className="mt-10">
          {isLoading ? (
            <div role="status">
              <span className="sr-only">Loading the stories</span>
              <div className={cardGrid} aria-hidden="true">
                {[0, 1, 2].map((idx) => (
                  <div
                    key={idx}
                    className={`h-64 animate-pulse rounded-2xl overflow-hidden ${isDark ? 'bg-night-card' : 'bg-mist'}`}
                  />
                ))}
              </div>
            </div>
          ) : visibleStories.length === 0 ? (
            <div className={`grid md:grid-cols-2 rounded-2xl overflow-hidden ${isDark ? 'bg-night-card' : 'bg-mist'}`}>
              <div className="p-6 sm:p-10 lg:p-14 flex flex-col items-start justify-center gap-5">
                <h2 className="text-3xl md:text-4xl">
                  {primaryFilter === 'my' ? 'My Submissions' : 'Share Your Story'}
                </h2>
                <p className="text-base sm:text-lg max-w-[32em]">
                  {activeSearchQuery
                    ? `No reflections matched "${activeSearchQuery}". Try another search term or clear the search filter.`
                    : primaryFilter === 'my'
                      ? 'You have not submitted or saved any story drafts yet. Share your first cultural reflection!'
                      : 'No stories recorded for this filter yet. Be the first to share your perspective.'}
                </p>
                {activeSearchQuery ? (
                  <button type="button" onClick={handleClearSearch} className={quietButton(isDark)}>
                    Clear Search
                  </button>
                ) : (
                  <button type="button" onClick={onShareStory} className={primaryButton(isDark)}>
                    Share Your Story
                  </button>
                )}
              </div>
              <img
                src={pageArt('/images/warli/homestead.jpg')}
                alt="Warli painting of daily life in a village"
                loading="lazy"
                className="w-full h-72 md:h-full md:max-h-[520px] object-cover"
              />
            </div>
          ) : (
            <ul className={cardGrid}>{visibleStories.map(renderStoryCard)}</ul>
          )}
        </div>

        <section
          className={`mt-14 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 ${
            isDark ? 'bg-night-card' : 'bg-mist'
          }`}
        >
          <div>
            <h2 className={`text-2xl ${headingText(isDark)}`}>Add Your Voice to the Exchange</h2>
            <p className="mt-1 text-[15px] leading-relaxed max-w-xl">
              Reflect on how indigenous techniques, oral epics, or natural pigments connect with your own home, region, or cultural memory.
            </p>
          </div>
          <button type="button" onClick={onShareStory} className={`shrink-0 ${primaryButton(isDark)}`}>
            <Plus size={18} monochrome />
            <span>Share Your Story</span>
          </button>
        </section>
      </div>

      {/* Full Story Reader Modal */}
      {selectedStory && (
        <PerspectiveReaderModal
          perspective={selectedStory}
          isDark={isDark}
          isOwner={isOwner(selectedStory) && selectedStory.status !== 'archived'}
          canDelete={canModifyOrDelete(selectedStory)}
          onEdit={() => {
            const storyToEdit = selectedStory;
            setSelectedStory(null);
            onEditStory?.(storyToEdit);
          }}
          onDelete={() => setDeletingStory(selectedStory)}
          onClose={() => setSelectedStory(null)}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deletingStory && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-perspective-title"
          onClick={() => {
            if (!isBackdropLocked && !isDeleting) setDeletingStory(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/80"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md p-6 sm:p-8 rounded-2xl ${
              isDark ? 'bg-night-card text-moon border border-night-line' : 'bg-paper-card text-ink'
            }`}
          >
            <h2 id="delete-perspective-title" className="text-3xl">
              Delete Story Reflection?
            </h2>
            <p className="mt-3 text-base">
              Are you sure you want to delete the reflection by <strong>{deletingStory.contributorName}</strong> (
              {deletingStory.category}) from the Hall of Living Perspectives? This action cannot be undone.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className={dangerButton}
              >
                {isDeleting ? 'Deleting' : 'Delete Story'}
              </button>
              <button
                type="button"
                onClick={() => setDeletingStory(null)}
                disabled={isDeleting}
                className={quietButton(isDark)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

