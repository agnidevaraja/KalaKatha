import React, { useMemo, useState } from 'react';
import { ArrowLeft, Plus, Sprout, ImageOff, MapPin } from 'lucide-react';
import { CommunityTribute } from '../types/communityTribute';
import {
  TRIBUTE_TRADITION_LABELS,
  TRIBUTE_TRADITION_ORDER,
  TributeTraditionId,
} from '../data/mockTributes';
import {
  TributeDossierModal,
  formatTributeDate,
} from '../components/lineage/TributeDossierModal';

interface HallOfLineageViewProps {
  tributes: CommunityTribute[];
  isLoading?: boolean;
  isDark: boolean;
  onNavigateHome: () => void;
  onAddTribute: () => void;
}

type FilterKey = 'all' | TributeTraditionId;

/** Thumbnail with its own loading skeleton and error fallback. */
const TributeThumb: React.FC<{ src: string; alt: string; isDark: boolean; motifCount: number }> = ({
  src,
  alt,
  isDark,
  motifCount,
}) => {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  return (
    <div
      className={`relative w-full aspect-[4/3] rounded-xl overflow-hidden ${
        isDark ? 'bg-[#141210]' : 'bg-[#F2ECE1]'
      }`}
    >
      {status === 'loading' && (
        <div className="absolute inset-0 animate-pulse bg-current/5" aria-hidden="true" />
      )}
      {status === 'error' ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-xs opacity-60">
          <ImageOff size={22} />
          <span>Image unavailable</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-[1.03] ${
            status === 'loaded' ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
      {motifCount > 0 && status !== 'error' && (
        <span
          className={`absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider shadow ${
            isDark ? 'bg-[#0D0C0B]/85 text-[#EBB146]' : 'bg-[#FAF6EE]/95 text-[#B33925]'
          }`}
        >
          <MapPin size={11} />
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
  onNavigateHome,
  onAddTribute,
}) => {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selected, setSelected] = useState<CommunityTribute | null>(null);

  const visibleTributes = useMemo(
    () => (filter === 'all' ? tributes : tributes.filter((t) => t.traditionId === filter)),
    [tributes, filter]
  );

  const filterOptions: { key: FilterKey; label: string }[] = [
    { key: 'all', label: 'All Traditions' },
    ...TRIBUTE_TRADITION_ORDER.map((key) => ({ key, label: TRIBUTE_TRADITION_LABELS[key] })),
  ];

  const accentText = isDark ? 'text-[#EBB146]' : 'text-[#B33925]';
  const labelText = isDark ? 'text-[#E05A47]' : 'text-[#B33925]';
  const primaryBtn = isDark
    ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90 shadow-[#EBB146]/20'
    : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90 shadow-[#B33925]/20';
  const secondaryBtn = isDark
    ? 'border-[#EBB146]/50 text-[#EBB146] hover:bg-[#EBB146]/10'
    : 'border-[#B33925]/50 text-[#B33925] hover:bg-[#B33925]/10';

  return (
    <div className="w-full py-8 md:py-12">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 space-y-10">
        {/* Top action bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onNavigateHome}
            type="button"
            className={`inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold transition-colors group ${
              isDark ? 'text-[#EBB146] hover:text-[#FAF6EE]' : 'text-[#B33925] hover:text-[#181513]'
            }`}
          >
            <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
            <span>Back to Map</span>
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
          <span className={`text-xs uppercase tracking-widest font-bold block ${labelText}`}>
            Community Artwork Gallery
          </span>
          <h1
            className={`font-serif text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight ${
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
        </header>

        {/* Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter tributes by tradition"
          className="flex flex-wrap gap-2 border-b pb-4 border-current/10"
        >
          {filterOptions.map((opt) => {
            const isActive = filter === opt.key;
            const count =
              opt.key === 'all'
                ? tributes.length
                : tributes.filter((t) => t.traditionId === opt.key).length;
            return (
              <button
                key={opt.key}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => setFilter(opt.key)}
                className={`px-4 py-1.5 rounded-full border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                  isActive
                    ? isDark
                      ? 'bg-[#EBB146] border-[#EBB146] text-[#0D0C0B]'
                      : 'bg-[#B33925] border-[#B33925] text-[#FAF6EE]'
                    : isDark
                    ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8] hover:border-[#EBB146]/50'
                    : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513] hover:border-[#B33925]/40'
                }`}
              >
                {opt.label}
                <span className={`ml-1.5 ${isActive ? 'opacity-80' : 'opacity-50'}`}>({count})</span>
              </button>
            );
          })}
        </div>

        {/* Card Grid, Loading Skeleton, or Empty State */}
        {isLoading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            aria-label="Loading community tributes"
          >
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className={`rounded-2xl border p-4 space-y-4 animate-pulse ${
                  isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#FAF6EE] border-[#E0D7C7]'
                }`}
              >
                <div
                  className={`w-full aspect-[4/3] rounded-xl ${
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
              No tributes recorded for this tradition yet. Be the first to continue the lineage.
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
            {visibleTributes.map((t) => (
              <div
                key={t.id}
                onClick={() => setSelected(t)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelected(t);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Open dossier for ${t.title}`}
                className={`rounded-2xl border overflow-hidden p-4 cursor-pointer group transition-all duration-300 hover:-translate-y-1 shadow-sm flex flex-col gap-4 ${
                  isDark
                    ? 'bg-[#181614] border-[#2C2621] hover:border-[#EBB146]/50 hover:bg-[#1E1B18]'
                    : 'bg-[#FAF6EE] border-[#E0D7C7] hover:border-[#B33925]/40 hover:bg-[#FDFBF7]'
                }`}
              >
                <TributeThumb
                  src={t.imageUrl}
                  alt={t.title}
                  isDark={isDark}
                  motifCount={t.motifs.length}
                />
                <div className="space-y-2.5 flex-grow flex flex-col">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider ${
                        isDark
                          ? 'bg-[#EBB146]/15 text-[#EBB146] border border-[#EBB146]/30'
                          : 'bg-[#B33925]/10 text-[#B33925] border border-[#B33925]/25'
                      }`}
                    >
                      {TRIBUTE_TRADITION_LABELS[t.traditionId]}
                    </span>
                    <span className="text-[11px] text-current/60">{formatTributeDate(t.createdAt)}</span>
                  </div>
                  <h3 className="font-serif text-xl font-normal leading-snug break-words">{t.title}</h3>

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

                  <p className={`text-xs uppercase tracking-wider font-semibold pt-1 mt-auto ${accentText}`}>
                    {t.artistName}
                  </p>
                </div>
              </div>
            ))}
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

      {selected && (
        <TributeDossierModal tribute={selected} isDark={isDark} onClose={() => setSelected(null)} />
      )}
    </div>
  );
};

