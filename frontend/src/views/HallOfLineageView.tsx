import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArtisanBrush, CloseX, ImageOff, Plus, Search, Trash } from '../components/ArchivalIcons';
import { Notice } from '../components/FormParts';
import { PageHeader } from '../components/PageHeader';
import {
  card,
  cardHover,
  choice,
  field,
  headingText,
  iconButton,
  primaryButton,
  quietButton,
  tag,
} from '../lib/ui';
import { pageArt, smallArt } from '../lib/smallArt';
import { CommunityTribute } from '../types/communityTribute';
import { searchGalleryWithAI } from '../services/curatorialAiService';
import {
  TRIBUTE_TRADITION_LABELS,
  TRIBUTE_TRADITION_ORDER,
  TributeTraditionId,
  isExampleTribute,
} from '../data/mockTributes';
import {
  TributeDossierModal,
  formatTributeDate,
} from '../components/lineage/TributeDossierModal';
import { EditTributeModal } from '../components/lineage/EditTributeModal';
import { DeleteConfirmModal } from '../components/lineage/DeleteConfirmModal';
import { deleteCommunityTribute } from '../services/tributeService';
import { logTributeModeratorDeleted } from '../lib/telemetry';
import { sanitizeImageSrc } from '../utils/urlSafety';
import { UserProfile } from '../types';

interface HallOfLineageViewProps {
  tributes: CommunityTribute[];
  isLoading?: boolean;
  isDark: boolean;
  currentUser?: UserProfile | null;
  onNavigateHome: () => void;
  onAddTribute: () => void;
  onEditDraft?: (draft: CommunityTribute) => void;
  onUpdateTribute?: (updated: CommunityTribute) => void;
  onDeleteTribute?: (id: string) => void;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  error?: string;
  onRetry?: () => void;
}

type FilterKey = 'all' | 'my' | TributeTraditionId;

const CURATORIAL_TRADITION_CORPUS: Record<TributeTraditionId, string> = {
  warli:
    'warli circular tarpa dance spiral circle triangle village homestead rice paste geru ochre maharashtra sahyadri tribal',
  kalamkari:
    'kalamkari indigo natural dye kalam pen srikalahasti machilipatnam myrobalan madder chay root kasimi cotton tree of life kalpavriksha lotus pond pushkarini',
  phad:
    'phad scroll narrative pabuji devnarayan bhopa bhopi shahpura bhilwara rajasthan heroic epic',
  gond:
    'gond pardhan bana digna patangarh dot dash signature pattern mahua bara deo jangarh nature',
  madhubani:
    'madhubani mithila kohbar aripan kachni bharni godna lotus fish bamboo nib bihar geometric',
};

const SEARCH_STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'in',
  'on',
  'of',
  'with',
  'and',
  'or',
  'for',
  'to',
  'by',
  'from',
  'at',
]);

/** Picture of an artwork, with a plain message when it cannot be loaded. */
const TributeThumb: React.FC<{ src: string; alt: string; isDark: boolean }> = ({
  src,
  alt,
  isDark,
}) => {
  const safeSrc = sanitizeImageSrc(src);
  const [hasError, setHasError] = useState(!safeSrc);

  React.useEffect(() => {
    setHasError(!safeSrc);
  }, [safeSrc]);

  return (
    <div className={`w-full aspect-square rounded-xl overflow-hidden ${isDark ? 'bg-night-well' : 'bg-mist'}`}>
      {hasError ? (
        <div className="h-full flex flex-col items-center justify-center gap-2 p-4 text-center">
          <ImageOff size={26} monochrome />
          <span>This picture didn’t load</span>
        </div>
      ) : (
        <img
          src={safeSrc}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="block w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      )}
    </div>
  );
};

export const HallOfLineageView: React.FC<HallOfLineageViewProps> = ({
  tributes,
  isLoading = false,
  isDark,
  currentUser,
  onNavigateHome,
  onAddTribute,
  onEditDraft,
  onUpdateTribute,
  onDeleteTribute,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  error = '',
  onRetry,
}) => {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selected, setSelected] = useState<CommunityTribute | null>(null);

  // Smart Search Bar state
  const [searchInput, setSearchInput] = useState<string>('');
  const [activeSearchQuery, setActiveSearchQuery] = useState<string>('');
  const [isSearchingWithAI, setIsSearchingWithAI] = useState<boolean>(false);
  const [semanticMatchedIds, setSemanticMatchedIds] = useState<string[] | null>(null);

  // Edit / Delete dialog state
  const [editingTribute, setEditingTribute] = useState<CommunityTribute | null>(null);
  const [deletingTribute, setDeletingTribute] = useState<CommunityTribute | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string>('');
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Active user identifier for ownership check
  const activeExplorerId =
    currentUser?.explorerId ||
    (() => {
      try {
        return typeof localStorage !== 'undefined' ? localStorage.getItem('kalakatha_explorer_id') || '' : '';
      } catch {
        return '';
      }
    })();

  // Helper: does the active user own this tribute?
  const isAdmin = currentUser?.role === 'admin';
  const canDeleteTribute = (t: CommunityTribute) => isOwner(t) || isAdmin;

  const isOwner = (t: CommunityTribute) => {
    if (!activeExplorerId) return false;
    if (t.privateOwner) return Boolean(t.isMine);
    const ownerId = t.authorId || t.userId || t.explorerId;
    if (!ownerId || ownerId === 'kalakatha_studio_artist') return false;
    if (activeExplorerId === 'guest_explorer' && !t.id.startsWith('guest-') && t.status !== 'draft') {
      return false;
    }
    return ownerId === activeExplorerId;
  };

  const myTributesCount = useMemo(
    () => tributes.filter((t) => isOwner(t)).length,
    [tributes, activeExplorerId]
  );

  // In the public gallery, only display tributes where status === 'approved'
  const approvedTributes = useMemo(
    () => tributes.filter((t) => t.status === 'approved' || t.status === 'published' || !t.status),
    [tributes]
  );

  const visibleTributes = useMemo(() => {
    let baseList: CommunityTribute[];
    if (filter === 'my') {
      baseList = tributes.filter((t) => isOwner(t));
    } else if (filter === 'all') {
      baseList = approvedTributes;
    } else {
      baseList = approvedTributes.filter((t) => t.traditionId === filter);
    }

    const q = activeSearchQuery.trim().toLowerCase();
    if (!q) return baseList;

    // If Gemini semantic search returned ranked IDs, prioritize that ranking
    if (semanticMatchedIds !== null) {
      const idSet = new Set(semanticMatchedIds);
      const matched = baseList.filter((t) => idSet.has(t.id));
      const idRank = new Map(semanticMatchedIds.map((id, idx) => [id, idx]));
      return matched.sort((a, b) => (idRank.get(a.id) ?? 999) - (idRank.get(b.id) ?? 999));
    }

    const tokens = q
      .replace(/[^\w\s#-]/g, ' ')
      .split(/\s+/)
      .filter((tok) => tok.length > 1 && !SEARCH_STOP_WORDS.has(tok));

    const effectiveTokens = tokens.length > 0 ? tokens : [q];

    return baseList.filter((t) => {
      const tributeCorpus = [
        t.title,
        t.artistName,
        t.artistRole || '',
        t.traditionId,
        TRIBUTE_TRADITION_LABELS[t.traditionId] || '',
        t.description || '',
        t.statement || '',
        t.mediumUsed || '',
        ...t.motifs.map((m) => m.title),
        ...t.swatches.map((s) => `${s.label} ${s.hex}`),
        CURATORIAL_TRADITION_CORPUS[t.traditionId] || '',
      ]
        .join(' ')
        .toLowerCase();

      return effectiveTokens.every((token) => tributeCorpus.includes(token));
    });
  }, [tributes, approvedTributes, filter, activeExplorerId, activeSearchQuery, semanticMatchedIds]);

  const handleSearchSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanQuery = searchInput.trim();
    setActiveSearchQuery(cleanQuery);

    if (!cleanQuery) {
      setSemanticMatchedIds(null);
      return;
    }

    setIsSearchingWithAI(true);
    try {
      const results = await searchGalleryWithAI(cleanQuery, approvedTributes);
      setSemanticMatchedIds(results.map((r) => r.id));
    } catch (err) {
      console.warn('Semantic search error, continuing with fallback:', err);
      setSemanticMatchedIds(null);
    } finally {
      setIsSearchingWithAI(false);
    }
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setActiveSearchQuery('');
    setSemanticMatchedIds(null);
  };

  const filterOptions: { key: FilterKey; label: string; count: number }[] = [
    { key: 'all', label: 'All Traditions', count: approvedTributes.length },
    ...TRIBUTE_TRADITION_ORDER.map((key) => ({
      key: key as FilterKey,
      label: TRIBUTE_TRADITION_LABELS[key],
      count: approvedTributes.filter((t) => t.traditionId === key).length,
    })),
    { key: 'my', label: 'My Submissions', count: myTributesCount },
  ];

  const publishedAndStagedTributes = useMemo(
    () => visibleTributes.filter((t) => t.status !== 'draft'),
    [visibleTributes]
  );

  const archivedDraftTributes = useMemo(
    () => visibleTributes.filter((t) => t.status === 'draft'),
    [visibleTributes]
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage('');
      toastTimerRef.current = null;
    }, 4000);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingTribute) return;
    setIsDeleting(true);
    try {
      const isModeratorAction = isAdmin && !isOwner(deletingTribute);
      await deleteCommunityTribute(deletingTribute.id, deletingTribute.authorId || deletingTribute.userId);
      if (isModeratorAction && currentUser) {
        await logTributeModeratorDeleted(
          deletingTribute.id,
          deletingTribute.title,
          currentUser.explorerId,
          currentUser.name
        );
      }
      if (onDeleteTribute) {
        onDeleteTribute(deletingTribute.id);
      }
      showToast(`"${deletingTribute.title}" was deleted.`);
      setDeletingTribute(null);
    } catch (err) {
      console.error('Failed to delete tribute:', err);
      showToast('The artwork could not be deleted. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const openTribute = (t: CommunityTribute) => {
    if (t.status === 'draft' && onEditDraft) onEditDraft(t);
    else setSelected(t);
  };

  const renderTributeCard = (t: CommunityTribute) => {
    const owned = isOwner(t);
    const isDraft = t.status === 'draft';
    const labels = [
      isDraft && 'Draft',
      t.status === 'pending' && 'Waiting for approval',
      t.status === 'archived' && 'Not approved',
      t.id.startsWith('guest-') && 'Only on this device',
    ].filter((label): label is string => Boolean(label));

    return (
      <li key={t.id} className={`min-w-0 p-3 sm:p-4 flex flex-col ${card(isDark)} ${cardHover(isDark)}`}>
        <button
          type="button"
          onClick={() => openTribute(t)}
          aria-label={isDraft ? `Continue your draft, ${t.title}` : `Open ${t.title}`}
          className="group block w-full text-left cursor-pointer"
        >
          <TributeThumb src={smallArt(t.imageUrl)} alt="" isDark={isDark} />
          <span className={`block mt-4 px-1 font-serif text-lg sm:text-xl leading-snug break-words ${headingText(isDark)}`}>
            {t.title}
          </span>
          <span className="block mt-1 px-1 text-[15px] leading-snug break-words">
            {t.artistName}
            {owned ? ' (You)' : ''}, {TRIBUTE_TRADITION_LABELS[t.traditionId]}, {formatTributeDate(t.createdAt)}
          </span>
          {t.description && (
            <span className="block mt-3 px-1 text-[15px] leading-snug">
              <span className="block font-semibold">Description</span>
              <span className="line-clamp-2 break-words">{t.description}</span>
            </span>
          )}
          {t.statement && (
            <span className="block mt-3 px-1 text-[15px] leading-snug">
              <span className="block font-semibold">The thought behind it</span>
              <span className="line-clamp-2 break-words">{t.statement}</span>
            </span>
          )}
        </button>

        {isExampleTribute(t.id) && (
          <p className="mt-3 px-1 text-sm">Example artwork, not a community submission</p>
        )}

        {labels.length > 0 && (
          <p className="mt-3 px-1 flex flex-wrap gap-2">
            {labels.map((label) => (
              <span key={label} className={tag(isDark)}>
                {label}
              </span>
            ))}
          </p>
        )}

        {(owned || isAdmin) && (
          <div className="mt-auto pt-2 -ml-1 flex">
            {owned && t.status !== 'archived' && (
              <button
                type="button"
                onClick={() => (isDraft ? onEditDraft?.(t) : setEditingTribute(t))}
                aria-label={`Edit ${t.title}`}
                title="Edit"
                className={iconButton(isDark)}
              >
                <ArtisanBrush size={18} monochrome />
              </button>
            )}
            <button
              type="button"
              onClick={() => setDeletingTribute(t)}
              aria-label={`Delete ${t.title}`}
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

  const cardGrid = 'list-none p-0 m-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6';
  const activeArt = filter === 'all' || filter === 'my' ? null : TRIBUTE_TRADITION_LABELS[filter];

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
        title="Hall of Living Lineage"
        intro="Artworks that visitors and students have made in the spirit of the five arts. Yours can hang here too."
        onBack={onNavigateHome}
      >
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onAddTribute}
            className={primaryButton(isDark)}
          >
            <Plus size={18} monochrome />
            <span>Share Your Artwork</span>
          </button>
          {isAdmin && <span className={tag(isDark)}>You are logged in as a curator</span>}
        </div>
      </PageHeader>

      <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 pt-8 pb-16 md:pb-20">
        <div className="flex flex-col-reverse lg:flex-row lg:items-center justify-between gap-5">
          <div role="group" aria-label="Show artworks from" className="flex flex-wrap gap-2">
            {filterOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                aria-pressed={filter === opt.key}
                onClick={() => setFilter(opt.key)}
                className={choice(isDark, filter === opt.key)}
              >
                <span>{opt.label}</span>
                {opt.count > 0 && <span className="font-normal">{opt.count}</span>}
              </button>
            ))}
          </div>

          <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full lg:max-w-md">
            <div className="relative grow min-w-0">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search, for example indigo or tarpa dance"
                aria-label="Search the artworks"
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
              disabled={isSearchingWithAI}
              aria-label="Search"
              className={`${primaryButton(isDark)} shrink-0`}
            >
              {isSearchingWithAI ? 'Searching' : <Search size={20} monochrome />}
            </button>
          </form>
        </div>

        <div className="mt-10">
          {error && (
            <div className="mb-6">
              <Notice isDark={isDark} tone="problem">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span>{error}</span>
                  {onRetry && (
                    <button type="button" onClick={onRetry} className={quietButton(isDark)}>
                      Try again
                    </button>
                  )}
                </div>
              </Notice>
            </div>
          )}
          {isLoading ? (
            <div role="status">
              <span className="sr-only">Loading the artworks</span>
              <div className={cardGrid} aria-hidden="true">
                {[0, 1, 2, 3].map((idx) => (
                  <div key={idx} className="animate-pulse">
                    <div className={`aspect-square rounded-2xl ${isDark ? 'bg-night-card' : 'bg-mist'}`} />
                    <div className={`mt-3 h-6 w-3/4 rounded ${isDark ? 'bg-night-card' : 'bg-mist'}`} />
                    <div className={`mt-2 h-5 w-1/2 rounded ${isDark ? 'bg-night-card' : 'bg-mist'}`} />
                  </div>
                ))}
              </div>
            </div>
          ) : visibleTributes.length === 0 ? (
            <div className={`grid md:grid-cols-2 rounded-2xl overflow-hidden ${isDark ? 'bg-night-card' : 'bg-mist'}`}>
              <div className="p-6 sm:p-10 lg:p-14 flex flex-col items-start justify-center gap-5">
                <h2 className="text-3xl md:text-4xl">
                  {filter === 'my' ? 'Your shared artworks' : activeArt ?? 'Community Artwork Gallery'}
                </h2>
                <p className="text-base sm:text-lg max-w-[32em]">
                  {activeSearchQuery
                    ? `Nothing matches "${activeSearchQuery}". Try another word, or clear the search.`
                    : filter === 'my'
                      ? 'You have not shared an artwork yet. When you do, you will find it here.'
                      : 'There is no artwork here yet. You can be the first to share one.'}
                </p>
                {activeSearchQuery ? (
                  <button type="button" onClick={handleClearSearch} className={quietButton(isDark)}>
                    Clear the search
                  </button>
                ) : (
                  <button type="button" onClick={onAddTribute} className={primaryButton(isDark)}>
                    Share Your Artwork
                  </button>
                )}
              </div>
              <img
                src={pageArt('/images/kalamkari/birds.jpg')}
                alt="Kalamkari with peacocks on flowering branches"
                loading="lazy"
                className="w-full h-72 md:h-full md:max-h-[520px] object-cover"
              />
            </div>
          ) : filter === 'my' ? (
            <div className="space-y-14">
              {publishedAndStagedTributes.length > 0 && (
                <section>
                  <h2 className={`text-3xl mb-6 ${headingText(isDark)}`}>Your shared artworks</h2>
                  <ul className={cardGrid}>{publishedAndStagedTributes.map(renderTributeCard)}</ul>
                </section>
              )}
              {archivedDraftTributes.length > 0 && (
                <section>
                  <h2 className={`text-3xl mb-6 ${headingText(isDark)}`}>Your drafts</h2>
                  <ul className={cardGrid}>{archivedDraftTributes.map(renderTributeCard)}</ul>
                </section>
              )}
            </div>
          ) : (
            <ul className={cardGrid}>{visibleTributes.map(renderTributeCard)}</ul>
          )}
          {hasMore && filter !== 'my' && (
            <div className="mt-8 text-center">
              <button type="button" onClick={onLoadMore} disabled={isLoadingMore} className={quietButton(isDark)}>
                {isLoadingMore ? 'Loading…' : 'Show more artworks'}
              </button>
            </div>
          )}
        </div>

        <section
          className={`mt-14 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 ${
            isDark ? 'bg-night-card' : 'bg-mist'
          }`}
        >
          <div>
            <h2 className={`text-2xl ${headingText(isDark)}`}>Continue the Lineage</h2>
            <p className="mt-1 text-[15px] leading-relaxed max-w-xl">
              Make something of your own in the spirit of Warli, Kalamkari, Phad, Gond or Madhubani. Then share it here, and point out the motifs and colours you used.
            </p>
          </div>
          <button type="button" onClick={onAddTribute} className={`shrink-0 ${primaryButton(isDark)}`}>
            <Plus size={18} monochrome />
            <span>Share Your Artwork</span>
          </button>
        </section>
      </div>

      {/* Dossier Modal */}
      {selected && (
        <TributeDossierModal
          tribute={selected}
          isDark={isDark}
          canDelete={canDeleteTribute(selected)}
          onDelete={() => setDeletingTribute(selected)}
          onClose={() => setSelected(null)}
        />
      )}

      {/* Edit Artwork Modal */}
      {editingTribute && (
        <EditTributeModal
          tribute={editingTribute}
          isDark={isDark}
          isOpen={!!editingTribute}
          onClose={() => setEditingTribute(null)}
          onUpdated={(updated) => {
            if (onUpdateTribute) onUpdateTribute(updated);
            showToast(
              updated.status === 'pending'
                ? `"${updated.title}" was sent for approval.`
                : `"${updated.title}" was updated.`
            );
          }}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deletingTribute && (
        <DeleteConfirmModal
          isOpen={!!deletingTribute}
          isDark={isDark}
          artworkTitle={deletingTribute.title}
          isDeleting={isDeleting}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeletingTribute(null)}
        />
      )}
    </div>
  );
};
