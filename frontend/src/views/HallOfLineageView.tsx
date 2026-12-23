import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Plus,
  Sprout,
  ImageOff,
  TerritorialPin,
  ArtisanBrush,
  Trash,
  CheckCircle,
  User,
  Search,
  CloseX,
  SpotlightRosette,
  MudraVerified,
  RefreshSync,
} from '../components/ArchivalIcons';
import { CommunityTribute } from '../types/communityTribute';
import { searchGalleryWithAI } from '../services/curatorialAiService';
import {
  TRIBUTE_TRADITION_LABELS,
  TRIBUTE_TRADITION_ORDER,
  TributeTraditionId,
} from '../data/mockTributes';
import { ExampleEntryNotice, isExampleEntry } from '../components/ExampleEntryNotice';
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

/** Thumbnail with its own loading skeleton and error fallback. */
const TributeThumb: React.FC<{ src: string; alt: string; isDark: boolean; motifCount: number }> = ({
  src,
  alt,
  isDark,
  motifCount,
}) => {
  const safeSrc = sanitizeImageSrc(src);
  const [hasError, setHasError] = useState(!safeSrc);

  React.useEffect(() => {
    setHasError(!safeSrc);
  }, [safeSrc]);

  return (
    <div
      className="relative w-full aspect-4/3 rounded-xl overflow-hidden bg-stone-100 dark:bg-stone-900"
    >
      {hasError ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-xs opacity-60">
          <ImageOff size={22} />
          <span>Image unavailable</span>
        </div>
      ) : (
        <img
          src={safeSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] block"
        />
      )}
      {motifCount > 0 && !hasError && (
        <span
          className={`absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider shadow ${
            isDark ? 'bg-[#0D0C0B]/85 text-[#EBB146]' : 'bg-[#FAF6EE]/95 text-[#B33925]'
          }`}
        >
          <TerritorialPin size={11} />
          {motifCount} {motifCount === 1 ? 'Motif' : 'Motifs'}
        </span>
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

  const filterOptions: { key: FilterKey; label: string; count: number; icon?: React.ReactNode }[] = [
    { key: 'all', label: 'All Traditions', count: approvedTributes.length },
    { key: 'my', label: 'My Submissions', count: myTributesCount, icon: <User size={12} className="inline mr-1" /> },
    ...TRIBUTE_TRADITION_ORDER.map((key) => ({
      key: key as FilterKey,
      label: TRIBUTE_TRADITION_LABELS[key],
      count: approvedTributes.filter((t) => t.traditionId === key).length,
    })),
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
      if (!deletingTribute.id.startsWith('draft-')) {
        await deleteCommunityTribute(deletingTribute.id, deletingTribute.authorId || deletingTribute.userId);
      }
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
      showToast(`"${deletingTribute.title}" was successfully deleted.`);
      setDeletingTribute(null);
    } catch (err) {
      console.error('Failed to delete tribute:', err);
      if (deletingTribute.status === 'draft' && onDeleteTribute) {
        onDeleteTribute(deletingTribute.id);
        showToast(`Draft "${deletingTribute.title}" was deleted.`);
        setDeletingTribute(null);
      } else {
        showToast('Could not delete artwork. Please try again.');
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const accentText = isDark ? 'text-[#EBB146]' : 'text-[#B33925]';
  const labelText = isDark ? 'text-[#E05A47]' : 'text-[#B33925]';
  const primaryBtn = isDark
    ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90 shadow-[#EBB146]/20'
    : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90 shadow-[#B33925]/20';
  const secondaryBtn = isDark
    ? 'border-[#EBB146]/50 text-[#EBB146] hover:bg-[#EBB146]/10'
    : 'border-[#B33925]/50 text-[#B33925] hover:bg-[#B33925]/10';

  const renderTributeCard = (t: CommunityTribute) => {
    const owned = isOwner(t);
    const isDraft = t.status === 'draft';

    return (
      <div
        key={t.id}
        onClick={() => {
          if (isDraft && onEditDraft) {
            onEditDraft(t);
          } else {
            setSelected(t);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (isDraft && onEditDraft) {
              onEditDraft(t);
            } else {
              setSelected(t);
            }
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={isDraft ? `Edit draft ${t.title}` : `Open dossier for ${t.title}`}
        className={`rounded-2xl border overflow-hidden p-4 cursor-pointer group transition-all duration-300 hover:-translate-y-1 shadow-sm flex flex-col gap-4 relative ${
          isDark
            ? 'bg-[#181614] border-[#2C2621] hover:border-[#EBB146]/50 hover:bg-[#1E1B18]'
            : 'bg-[#FAF6EE] border-[#E0D7C7] hover:border-[#B33925]/40 hover:bg-[#FDFBF7]'
        }`}
      >
        {isExampleEntry(t.id) && <ExampleEntryNotice isDark={isDark} kind="artwork" />}
        <TributeThumb
          src={t.imageUrl}
          alt={t.title}
          isDark={isDark}
          motifCount={t.motifs.length}
        />

        <div className="space-y-2.5 grow flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider ${
                  isDark
                    ? 'bg-[#EBB146]/15 text-[#EBB146] border border-[#EBB146]/30'
                    : 'bg-[#B33925]/10 text-[#B33925] border border-[#B33925]/25'
                }`}
              >
                {TRIBUTE_TRADITION_LABELS[t.traditionId]}
              </span>
              {isDraft && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider bg-stone-500/15 text-stone-600 dark:text-stone-300 border border-stone-500/35">
                  DRAFT
                </span>
              )}
              {t.status === 'pending' && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                  Under Review
                </span>
              )}
              {t.status === 'archived' && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">
                  Not Approved
                </span>
              )}
              {t.id.startsWith('guest-') && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider bg-stone-500/15 text-stone-600 dark:text-stone-300 border border-stone-500/30">
                  Only on This Device
                </span>
              )}
            </div>
            <span className="text-[11px] text-current/60">{formatTributeDate(t.createdAt)}</span>
          </div>

          <h3 className="font-serif text-xl font-normal leading-snug wrap-break-word">{t.title}</h3>

          {t.description && (
            <div className="space-y-0.5 pt-0.5">
              <span className="text-[10px] uppercase tracking-wider font-semibold opacity-65 block">
                Description
              </span>
              <p className="text-xs text-current/80 leading-relaxed line-clamp-2">
                {t.description}
              </p>
            </div>
          )}

          {t.statement && (
            <div className="space-y-0.5 pt-0.5">
              <span className="text-[10px] uppercase tracking-wider font-semibold opacity-65 block">
                Curatorial Reflection
              </span>
              <p className="text-xs text-current/70 italic leading-relaxed line-clamp-2">
                {t.statement}
              </p>
            </div>
          )}

          {/* Artist & Ownership / Draft Actions */}
          {isDraft ? (
            <div
              className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-auto border-t border-current/10"
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditDraft?.(t);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all shadow-xs cursor-pointer ${primaryBtn}`}
              >
                <ArtisanBrush size={12} monochrome={!isDark} />
                <span>Edit &amp; Complete</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setDeletingTribute(t);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-500/35 text-rose-500 hover:bg-rose-500/10 text-[11px] font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                <Trash size={12} />
                <span>Delete Draft</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between pt-2 mt-auto border-t border-current/10">
              <p className={`text-xs uppercase tracking-wider font-semibold ${accentText}`}>
                {t.artistName}
                {owned && (
                  <span className="ml-1.5 opacity-60 text-[10px] font-normal normal-case">(You)</span>
                )}
              </p>

              {/* Ownership or Curator Action Buttons */}
              {(owned || isAdmin) && (
                <div
                  className="flex items-center gap-1"
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                >
                  {owned && t.status !== 'archived' && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingTribute(t);
                      }}
                      aria-label={`Edit ${t.title}`}
                      title="Edit Artwork"
                      className="p-1.5 rounded-lg text-current/60 hover:text-amber-500 hover:bg-amber-500/10 transition-colors cursor-pointer"
                    >
                      <ArtisanBrush size={15} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeletingTribute(t);
                    }}
                    aria-label={`Delete ${t.title}`}
                    title={isAdmin && !owned ? "Delete Artwork (Curator Privileges Active)" : "Delete Artwork"}
                    className="p-1.5 rounded-lg text-current/60 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash size={15} />
                  </button>
                </div>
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
        {/* Top action bar */}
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
            onClick={onAddTribute}
            type="button"
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${secondaryBtn}`}
          >
            <Plus size={14} />
            <span>Add Your Tribute</span>
          </button>
        </div>

        {/* Header */}
        <header className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className={`text-xs uppercase tracking-widest font-bold ${labelText}`}>
              Community Artwork Gallery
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
            Hall of Living Lineage
          </h1>
          <p
            className={`text-base sm:text-lg max-w-3xl font-serif italic leading-relaxed ${
              isDark ? 'text-[#EDE5D8]/90' : 'text-[#181513]/90'
            }`}
          >
            Community tributes, student creations, and living interpretations across our five sacred
            traditions.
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
              Detailed artworks with decoded motifs and pigment swatches are prioritized and featured directly on the KalāKathā Homepage showcase.
            </span>
          </div>
        </header>

        {/* Smart Search Bar & Filter Pills Container */}
        <div className="space-y-4">
          {/* Community Gallery Smart Search Bar */}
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
                placeholder="Curatorial search (e.g., 'indigo natural dye', 'circular tarpa dance')..."
                aria-label="Curatorial search"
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
              disabled={isSearchingWithAI}
              className={`shrink-0 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer ${primaryBtn} ${
                isSearchingWithAI ? 'opacity-80 cursor-wait' : ''
              }`}
            >
              {isSearchingWithAI && <RefreshSync size={13} className="animate-spin" />}
              <span>{isSearchingWithAI ? 'Curating...' : 'Search'}</span>
            </button>
          </form>

          {/* Filter Bar with "MY SUBMISSIONS" Pill */}
          <div
            role="tablist"
            aria-label="Filter tributes by tradition"
            className="flex flex-wrap gap-2 border-b pb-4 border-current/10"
          >
            {filterOptions.map((opt) => {
              const isActive = filter === opt.key;
              return (
                <button
                  key={opt.key}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setFilter(opt.key)}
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
        </div>

        {/* Card Grid, Loading Skeleton, or Empty State */}
        {isLoading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            aria-label="Loading community tributes"
          >
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className={`rounded-2xl border p-4 space-y-4 animate-pulse ${
                  isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#FAF6EE] border-[#E0D7C7]'
                }`}
              >
                <div
                  className={`w-full aspect-4/3 rounded-xl ${
                    isDark ? 'bg-[#141210]' : 'bg-[#F2ECE1]'
                  }`}
                />
                <div className="space-y-2.5">
                  <div className="h-4 w-24 rounded bg-current/10" />
                  <div className="h-6 w-3/4 rounded bg-current/10" />
                  <div className="h-12 w-full rounded bg-current/5" />
                  <div className="h-3 w-1/3 rounded bg-current/10" />
                </div>
              </div>
            ))}
          </div>
        ) : filter === 'my' ? (
          <div className="space-y-12">
            {/* Section 1: Published & Staged Tributes */}
            <section className="space-y-5">
              <div className="flex items-center justify-between border-b pb-3 border-current/10">
                <div>
                  <span className={`text-[10px] font-mono uppercase tracking-widest font-bold block ${labelText}`}>
                    Public &amp; Under Review
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-normal mt-0.5 scroll-mt-24">
                    Published &amp; Staged Tributes
                  </h2>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-mono border border-current/15 opacity-75">
                  {publishedAndStagedTributes.length}
                </span>
              </div>

              {publishedAndStagedTributes.length === 0 ? (
                <div
                  className={`rounded-2xl border border-dashed p-8 flex flex-col items-center text-center gap-3 ${
                    isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#FAF6EE] border-[#E0D7C7]'
                  }`}
                >
                  <p className="font-serif text-base sm:text-lg max-w-md opacity-80">
                    No published or staged tributes yet. Submit a completed tribute to exhibit in the Hall of Living Lineage.
                  </p>
                  <button
                    onClick={onAddTribute}
                    type="button"
                    className={`mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${secondaryBtn}`}
                  >
                    <Plus size={14} />
                    <span>Add Your Tribute</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {publishedAndStagedTributes.map((t) => renderTributeCard(t))}
                </div>
              )}
            </section>

            {/* Section 2: Archived Drafts */}
            <section className="space-y-5">
              <div className="flex items-center justify-between border-b pb-3 border-current/10">
                <div>
                  <span className={`text-[10px] font-mono uppercase tracking-widest font-bold block ${labelText}`}>
                    Work in Progress
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-normal mt-0.5 scroll-mt-24">
                    Archived Drafts
                  </h2>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-mono border border-current/15 opacity-75">
                  {archivedDraftTributes.length}
                </span>
              </div>

              {archivedDraftTributes.length === 0 ? (
                <div
                  className={`rounded-2xl border border-dashed p-8 flex flex-col items-center text-center gap-2 ${
                    isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#FAF6EE] border-[#E0D7C7]'
                  }`}
                >
                  <p className="text-xs sm:text-sm opacity-70 max-w-md">
                    You have no saved artwork drafts. While creating a tribute in the Creator Studio, click &ldquo;Save as Draft&rdquo; to stage your work here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {archivedDraftTributes.map((t) => renderTributeCard(t))}
                </div>
              )}
            </section>
          </div>
        ) : visibleTributes.length === 0 ? (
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
                ? `No tributes matched "${activeSearchQuery}". Try another curatorial search term or clear the search filter.`
                : 'No tributes recorded for this tradition yet. Be the first to continue the lineage.'}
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
                onClick={onAddTribute}
                type="button"
                className={`mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${secondaryBtn}`}
              >
                <Plus size={14} />
                <span>Add Your Tribute</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleTributes.map((t) => renderTributeCard(t))}
          </div>
        )}

        {/* Bottom CTA */}
        <div
          className={`rounded-2xl border p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm ${
            isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#F4EFE5] border-[#E2DACD]'
          }`}
        >
          <div>
            <h2 className="font-serif text-2xl font-normal">Continue the Lineage</h2>
            <p className="text-sm text-current/75 mt-1 max-w-xl">
              Share your own interpretation of Warli, Kalamkari, Phad, Gond or Madhubani, and mark the
              motifs and pigments you used.
            </p>
          </div>
          <button
            onClick={onAddTribute}
            type="button"
            className={`shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer ${primaryBtn}`}
          >
            <Plus size={16} />
            <span>Add Your Tribute</span>
          </button>
        </div>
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
                ? `"${updated.title}" was sent to a curator for approval.`
                : `"${updated.title}" updated successfully.`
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
