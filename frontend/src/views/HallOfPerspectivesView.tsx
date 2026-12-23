import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Sprout,
  TerritorialPin,
  ArtisanBrush,
  Trash,
  CheckCircle,
  User,
  Search,
  CloseX,
  SpotlightRosette,
  MudraVerified,
  TalapatraScroll,
  AlertTriangle,
  RefreshSync,
} from '../components/ArchivalIcons';
import {
  LivingPerspective,
  LivingPerspectiveCategory,
  LivingPerspectiveStatus,
} from '../types/livingPerspective';
import {
  PERSPECTIVE_CATEGORIES,
  PERSPECTIVE_TRADITION_FILTERS,
  PerspectiveTraditionFilter,
} from '../data/mockPerspectives';
import { ExampleEntryNotice, isExampleEntry } from '../components/ExampleEntryNotice';
import { PerspectiveReaderModal } from '../components/perspectives/PerspectiveReaderModal';
import { deleteLivingPerspective } from '../services/perspectiveService';
import { logPerspectiveModeratorDeleted } from '../lib/telemetry';
import { formatTributeDate } from '../components/lineage/TributeDossierModal';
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

/**
 * Truncates text to a target word limit (~110 words) and appends "..." so cards maintain equal height.
 */
function truncateStoryExcerpt(text: string, maxWords: number = 110): string {
  const cleaned = (text || '').trim();
  if (!cleaned) return '';
  const words = cleaned.split(/\s+/);
  if (words.length <= maxWords) return cleaned;
  return `${words.slice(0, maxWords).join(' ')}...`;
}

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

  const primaryFilterPills: {
    key: PrimaryFilterKey;
    label: string;
    count: number;
    icon?: React.ReactNode;
  }[] = [
    { key: 'all', label: 'ALL STORIES', count: traditionFilteredPublished.length },
    {
      key: 'my',
      label: 'MY SUBMISSIONS',
      count: traditionFilteredMySubmissions.length,
      icon: <User size={12} className="inline mr-1" />,
    },
    ...PERSPECTIVE_CATEGORIES.map((cat) => ({
      key: cat.key as PrimaryFilterKey,
      label: cat.pillLabel,
      count: traditionFilteredPublished.filter((p) => p.category === cat.key).length,
    })),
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

  const labelText = isDark ? 'text-[#E05A47]' : 'text-[#B33925]';
  const primaryBtn = isDark
    ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90 shadow-[#EBB146]/20'
    : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90 shadow-[#B33925]/20';
  const secondaryBtn = isDark
    ? 'border-[#EBB146]/50 text-[#EBB146] hover:bg-[#EBB146]/10'
    : 'border-[#B33925]/50 text-[#B33925] hover:bg-[#B33925]/10';

  const renderStoryCard = (p: LivingPerspective) => {
    const owned = isOwner(p);
    const isDraft = p.status === 'draft';
    const excerpt = truncateStoryExcerpt(p.story, 110);
    const dateStr = formatTributeDate(p.createdAt);

    return (
      <div
        key={p.id}
        onClick={() => {
          if (isDraft && onEditStory) {
            onEditStory(p);
          } else {
            setSelectedStory(p);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (isDraft && onEditStory) {
              onEditStory(p);
            } else {
              setSelectedStory(p);
            }
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`Read full story by ${p.contributorName}`}
        className={`h-full rounded-2xl border p-5 sm:p-6 cursor-pointer group transition-all duration-300 hover:-translate-y-1 shadow-sm flex flex-col justify-between gap-4 relative ${
          isDark
            ? 'bg-[#181614] border-[#2C2621] hover:border-[#EBB146]/50 hover:bg-[#1E1B18]'
            : 'bg-[#FAF6EE] border-[#E0D7C7] hover:border-[#B33925]/40 hover:bg-[#FDFBF7]'
        }`}
      >
        {/* Top Content Block */}
        <div className="space-y-3.5 flex-1 flex flex-col">
          {isExampleEntry(p.id) && <ExampleEntryNotice isDark={isDark} kind="story" />}
          {/* Top Line: Category Lens Pill + Tradition Badge + Draft Badge */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              {/* Category Lens Pill */}
              <span
                className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider ${
                  isDark
                    ? 'bg-[#EBB146]/15 text-[#EBB146] border border-[#EBB146]/30'
                    : 'bg-[#B33925]/10 text-[#B33925] border border-[#B33925]/25'
                }`}
              >
                {p.category.toUpperCase()}
              </span>

              {/* Tradition Badge */}
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider border ${
                  isDark
                    ? 'bg-[#141210] text-[#EDE5D8]/85 border-[#2C2621]'
                    : 'bg-[#F4EFE5] text-[#181513]/85 border-[#E0D7C7]'
                }`}
              >
                {p.tradition}
              </span>

              {owned && isDraft && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-stone-500/15 text-stone-600 dark:text-stone-300 border border-stone-500/35">
                  DRAFT
                </span>
              )}
              {p.status === 'pending' && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                  Under Review
                </span>
              )}
              {p.status === 'archived' && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">
                  Not Approved
                </span>
              )}
              {(p.id.startsWith('guest-') || p.id.startsWith('local-')) && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider bg-stone-500/15 text-stone-600 dark:text-stone-300 border border-stone-500/30">
                  Only on This Device
                </span>
              )}
            </div>

            {dateStr && (
              <span className="text-[11px] opacity-55 shrink-0 font-sans">
                {dateStr}
              </span>
            )}
          </div>

          {/* Contributor Info */}
          <div className="text-xs font-medium leading-snug flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className={`uppercase tracking-wider font-semibold ${labelText}`}>
              Contributor: {p.contributorName}
              {owned && (
                <span className="ml-1 opacity-65 text-[10px] font-normal normal-case">(You)</span>
              )}
            </span>
            <span className="opacity-45">&bull;</span>
            <span className="inline-flex items-center gap-1 opacity-75">
              <TerritorialPin size={12} className="shrink-0 opacity-70" />
              <span>{p.location}</span>
            </span>
          </div>

          {/* Story Body Excerpt (~100-120 words, clamped for uniform height) */}
          <p className="text-sm text-current/80 leading-relaxed line-clamp-6 font-sans flex-1">
            {excerpt || 'Draft in progress. Click to inspect or continue writing.'}
          </p>
        </div>

        {/* Bottom Footer Row: Read Full Reflection prompt + Owner/Curator Actions */}
        <div className="pt-3 border-t border-current/10 flex items-center justify-between gap-2">
          <span
            className={`text-[11px] font-mono uppercase tracking-wider font-semibold inline-flex items-center gap-1.5 transition-colors ${
              isDark
                ? 'text-[#EBB146]/80 group-hover:text-[#EBB146]'
                : 'text-[#B33925]/80 group-hover:text-[#B33925]'
            }`}
          >
            <TalapatraScroll size={13} />
            <span>Visit Stories</span>
          </span>

          {(owned || isAdmin) && (
            <div
              className="flex items-center gap-1"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
            >
              {owned && p.status !== 'archived' && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditStory?.(p);
                  }}
                  aria-label={`Edit story by ${p.contributorName}`}
                  title={isDraft ? 'Resume & Edit Draft' : 'Edit Story'}
                  className="p-1.5 rounded-lg text-current/60 hover:text-amber-500 hover:bg-amber-500/10 transition-colors cursor-pointer"
                >
                  <ArtisanBrush size={15} />
                </button>
              )}
              {canModifyOrDelete(p) && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeletingStory(p);
                  }}
                  aria-label={`Delete story by ${p.contributorName}`}
                  title={
                    isAdmin && !owned
                      ? 'Delete / Moderate Story (Curator Privileges Active)'
                      : 'Delete Story'
                  }
                  className="p-1.5 rounded-lg text-current/60 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <Trash size={15} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-full overflow-x-hidden pt-6 sm:pt-8 pb-12 md:pb-16 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border animate-in slide-in-from-top duration-300 bg-emerald-600 text-white border-emerald-500"
        >
          <CheckCircle size={17} className="shrink-0" />
          <span className="text-xs font-medium">{toastMessage}</span>
        </div>
      )}

      <div className="max-w-340 mx-auto px-4 sm:px-6 md:px-8 lg:px-12 space-y-10">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onNavigateHome}
            type="button"
            className={`inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold transition-colors group cursor-pointer ${
              isDark ? 'text-[#EBB146] hover:text-[#FAF6EE]' : 'text-[#B33925] hover:text-[#181513]'
            }`}
          >
            <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
            <span>Back to Home</span>
          </button>

          <button
            onClick={onShareStory}
            type="button"
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${secondaryBtn}`}
          >
            <Plus size={14} />
            <span>Share Your Story</span>
          </button>
        </div>

        {/* Title Block */}
        <header className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className={`text-xs uppercase tracking-widest font-bold ${labelText}`}>
              COMMUNITY CULTURAL EXCHANGE &amp; PERSPECTIVES
            </span>
            {isAdmin && (
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                <MudraVerified size={13} />
                Curator Privileges Active
              </span>
            )}
          </div>
          <h1
            className={`font-serif text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight scroll-mt-24 ${
              isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
            }`}
          >
            Hall of Living Perspectives
          </h1>
          <p
            className={`text-base sm:text-lg max-w-3xl font-serif italic leading-relaxed ${
              isDark ? 'text-[#EDE5D8]/90' : 'text-[#181513]/90'
            }`}
          >
            Personal encounters, living practices, and evolving perspectives on indigenous traditions from around the world.
          </p>

          {/* Homepage Exhibition Spotlight Note */}
          <div
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs leading-relaxed ${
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

        {/* Search Bar & Filter Pills Container */}
        <div className="space-y-4">
          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2.5 w-full">
            <div className="relative grow">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none"
              />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search reflections (e.g., 'everyday rituals', 'natural dyes', 'perspective shift')..."
                aria-label="Search reflections"
                className={`w-full rounded-lg border pl-10 pr-10 py-2.5 text-sm outline-none transition-colors focus:ring-2 ${
                  isDark
                    ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8] placeholder:text-[#EDE5D8]/40 focus:border-[#EBB146] focus:ring-[#EBB146]/20'
                    : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513] placeholder:text-[#181513]/40 focus:border-[#B33925] focus:ring-[#B33925]/15'
                }`}
              />
              {(searchInput || activeSearchQuery) && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  title="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-current/60 hover:text-current hover:bg-current/10 transition-colors cursor-pointer"
                >
                  <CloseX size={14} />
                </button>
              )}
            </div>
            <button
              type="submit"
              className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer ${primaryBtn}`}
            >
              <span>Search</span>
            </button>
          </form>

          {/* Primary Filter Pill Row (Categories + ALL STORIES + MY SUBMISSIONS) */}
          <div
            role="tablist"
            aria-label="Filter perspectives by category lens"
            className="flex flex-wrap gap-2 pt-1"
          >
            {primaryFilterPills.map((opt) => {
              const isActive = primaryFilter === opt.key;
              return (
                <button
                  key={opt.key}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setPrimaryFilter(opt.key)}
                  className={`px-4 py-1.5 rounded-full border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer inline-flex items-center ${
                    isActive
                      ? isDark
                        ? 'bg-[#EBB146] border-[#EBB146] text-[#0D0C0B]'
                        : 'bg-[#B33925] border-[#B33925] text-[#FAF6EE]'
                      : isDark
                      ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8] hover:border-[#EBB146]/50'
                      : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513] hover:border-[#B33925]/40'
                  }`}
                >
                  {opt.icon}
                  <span>{opt.label}</span>
                  <span
                    className={`ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] ${
                      isActive
                        ? isDark
                          ? 'bg-black/20 text-[#0D0C0B]'
                          : 'bg-white/25 text-[#FAF6EE]'
                        : isDark
                        ? 'bg-white/10 text-[#EDE5D8]/70'
                        : 'bg-black/5 text-[#181513]/70'
                    }`}
                  >
                    {opt.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Secondary Filter (Tradition / Artform Pills) */}
          <div
            role="tablist"
            aria-label="Filter perspectives by tradition"
            className="flex flex-wrap items-center gap-1.5 border-b pb-4 border-current/10"
          >
            <span className="text-[11px] font-mono uppercase tracking-widest opacity-60 mr-1.5">
              Tradition:
            </span>
            {PERSPECTIVE_TRADITION_FILTERS.map((tf) => {
              const active = traditionFilter === tf;
              return (
                <button
                  key={tf}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setTraditionFilter(tf)}
                  className={`px-3 py-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                    active
                      ? isDark
                        ? 'bg-[#EBB146]/15 border-[#EBB146] text-[#EBB146] font-semibold'
                        : 'bg-[#B33925]/10 border-[#B33925] text-[#B33925] font-semibold'
                      : isDark
                      ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]/75 hover:border-[#EBB146]/40 hover:text-[#EDE5D8]'
                      : 'bg-[#F4EFE5] border-[#E0D7C7] text-[#181513]/75 hover:border-[#B33925]/35 hover:text-[#181513]'
                  }`}
                >
                  {tf}
                </button>
              );
            })}
          </div>
        </div>

        {/* Story Cards Grid, Loading Skeleton, or Empty State */}
        {isLoading ? (
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr"
            aria-label="Loading community perspectives"
          >
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className={`rounded-2xl border p-6 space-y-4 animate-pulse flex flex-col justify-between h-72 ${
                  isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#FAF6EE] border-[#E0D7C7]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-28 rounded bg-current/10" />
                    <div className="h-4 w-16 rounded bg-current/10" />
                  </div>
                  <div className="h-4 w-2/3 rounded bg-current/10" />
                  <div className="h-24 w-full rounded bg-current/5" />
                </div>
                <div className="h-4 w-1/3 rounded bg-current/10" />
              </div>
            ))}
          </div>
        ) : visibleStories.length === 0 ? (
          <div
            className={`rounded-2xl border border-dashed p-10 sm:p-14 flex flex-col items-center text-center gap-4 ${
              isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#FAF6EE] border-[#E0D7C7]'
            }`}
          >
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center border ${
                isDark
                  ? 'bg-[#EBB146]/10 border-[#EBB146]/30 text-[#EBB146]'
                  : 'bg-[#B33925]/10 border-[#B33925]/25 text-[#B33925]'
              }`}
            >
              <Sprout size={28} />
            </div>
            <p className="font-serif text-lg sm:text-xl max-w-md leading-relaxed">
              {activeSearchQuery
                ? `No reflections matched "${activeSearchQuery}". Try another search term or clear the search filter.`
                : primaryFilter === 'my'
                ? 'You have not submitted or saved any story drafts yet. Share your first cultural reflection!'
                : 'No stories recorded for this filter yet. Be the first to share your perspective.'}
            </p>
            {activeSearchQuery ? (
              <button
                onClick={handleClearSearch}
                type="button"
                className={`mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${secondaryBtn}`}
              >
                <CloseX size={14} />
                <span>Clear Search</span>
              </button>
            ) : (
              <button
                onClick={onShareStory}
                type="button"
                className={`mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${secondaryBtn}`}
              >
                <Plus size={14} />
                <span>Share Your Story</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr">
            {visibleStories.map((story) => renderStoryCard(story))}
          </div>
        )}

        {/* Bottom CTA */}
        <div
          className={`rounded-2xl border p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm ${
            isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#F4EFE5] border-[#E2DACD]'
          }`}
        >
          <div>
            <h2 className="font-serif text-2xl font-normal">Add Your Voice to the Exchange</h2>
            <p className="text-sm text-current/75 mt-1 max-w-xl">
              Reflect on how indigenous techniques, oral epics, or natural pigments connect with your own home, region, or cultural memory.
            </p>
          </div>
          <button
            onClick={onShareStory}
            type="button"
            className={`shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer ${primaryBtn}`}
          >
            <Plus size={16} />
            <span>Share Your Story</span>
          </button>
        </div>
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl space-y-5 ${
              isDark
                ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]'
                : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-rose-500/15 text-rose-500 shrink-0">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3 id="delete-perspective-title" className="font-serif text-lg font-normal">
                  Delete Story Reflection?
                </h3>
                <p className="text-xs text-current/60">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-sm text-current/80 leading-relaxed">
              Are you sure you want to delete the reflection by{' '}
              <span className="font-semibold">{deletingStory.contributorName}</span> (
              <span className="italic">{deletingStory.category}</span>) from the Hall of Living Perspectives?
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingStory(null)}
                disabled={isDeleting}
                className={`px-4 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 ${
                  isDark
                    ? 'border-[#2C2621] text-[#EDE5D8] hover:bg-[#1E1B18]'
                    : 'border-[#E0D7C7] text-[#181513] hover:bg-[#F2ECE1]'
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-md cursor-pointer disabled:opacity-60"
              >
                {isDeleting ? (
                  <RefreshSync size={13} className="animate-spin" />
                ) : (
                  <Trash size={13} monochrome />
                )}
                <span>{isDeleting ? 'Deleting…' : 'Delete Story'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

