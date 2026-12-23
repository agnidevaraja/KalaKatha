import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  TerritorialPin,
  SpotlightRosette,
  KalamNib,
  TalapatraScroll,
  CopperSeal,
} from '../ArchivalIcons';
import { CommunityTribute } from '../../types/communityTribute';
import { LivingPerspective } from '../../types/livingPerspective';
import { TRIBUTE_TRADITION_LABELS, MOCK_TRIBUTES } from '../../data/mockTributes';
import { MOCK_PERSPECTIVES } from '../../data/mockPerspectives';
import { ExampleEntryNotice, isExampleEntry } from '../ExampleEntryNotice';
import { TributeDossierModal } from '../lineage/TributeDossierModal';
import { PerspectiveReaderModal } from '../perspectives/PerspectiveReaderModal';
import { sanitizeImageSrc } from '../../utils/urlSafety';

interface CommunityShowcaseSectionProps {
  tributes: CommunityTribute[];
  perspectives: LivingPerspective[];
  isDark: boolean;
  onNavigate: (path: string) => void;
}

interface AutoScrollShelfProps {
  ariaLabel: string;
  isDark: boolean;
  itemCount: number;
  speedPxPerSecond?: number;
  children: React.ReactNode;
}

/**
 * Apple-style horizontal card shelf that combines gentle continuous auto-gliding
 * with floating < (Left) and > (Right) navigation buttons.
 */
const AutoScrollShelf: React.FC<AutoScrollShelfProps> = ({
  ariaLabel,
  isDark,
  itemCount,
  speedPxPerSecond = 27,
  children,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef(false);
  const manualPauseUntilRef = useRef<number>(0);
  const accumScrollRef = useRef<number>(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotionPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    syncMotionPreference();
    mediaQuery.addEventListener('change', syncMotionPreference);
    return () => mediaQuery.removeEventListener('change', syncMotionPreference);
  }, []);

  // Initialize scroll position to the start of the middle duplicated set
  useEffect(() => {
    const el = trackRef.current;
    if (!el || itemCount === 0) return;
    const initTimer = window.setTimeout(() => {
      if (!trackRef.current) return;
      const singleSetWidth = trackRef.current.scrollWidth / 3;
      if (singleSetWidth > 0 && trackRef.current.scrollLeft < 10) {
        trackRef.current.scrollLeft = singleSetWidth;
      }
    }, 60);
    return () => window.clearTimeout(initTimer);
  }, [itemCount]);

  // Continuous smooth auto-drift loop
  useEffect(() => {
    if (prefersReducedMotion || itemCount === 0) return;
    let rafId: number;
    let lastTimestamp: number | null = null;

    const step = (timestamp: number) => {
      const elapsedSeconds =
        lastTimestamp === null ? 0 : Math.min((timestamp - lastTimestamp) / 1000, 0.1);
      lastTimestamp = timestamp;
      const el = trackRef.current;
      if (el && !isHoveredRef.current && Date.now() > manualPauseUntilRef.current) {
        const singleSetWidth = el.scrollWidth / 3;
        if (singleSetWidth > 0) {
          accumScrollRef.current += speedPxPerSecond * elapsedSeconds;
          if (accumScrollRef.current >= 1) {
            const delta = Math.floor(accumScrollRef.current);
            accumScrollRef.current -= delta;
            el.scrollLeft += delta;

            if (el.scrollLeft >= singleSetWidth * 2) {
              el.scrollLeft -= singleSetWidth;
            } else if (el.scrollLeft <= 2) {
              el.scrollLeft += singleSetWidth;
            }
          }
        }
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [itemCount, prefersReducedMotion, speedPxPerSecond]);

  const handleManualStep = (direction: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;

    manualPauseUntilRef.current = Date.now() + 4000;
    const singleSetWidth = el.scrollWidth / 3;

    // Ensure scrollLeft stays within the middle buffer before smooth scrolling
    if (singleSetWidth > 0) {
      if (direction === 'left' && el.scrollLeft < singleSetWidth * 0.5) {
        el.scrollLeft += singleSetWidth;
      } else if (direction === 'right' && el.scrollLeft > singleSetWidth * 1.8) {
        el.scrollLeft -= singleSetWidth;
      }
    }

    const stepDistance = 372;
    el.scrollBy({
      left: direction === 'left' ? -stepDistance : stepDistance,
      behavior: 'smooth',
    });
  };

  const navBtnTone = isDark
    ? 'bg-[#1E1B18]/90 hover:bg-[#282420] text-[#FAF6EE] border-[#3A332C] shadow-black/60'
    : 'bg-[#FAF6EE]/95 hover:bg-white text-[#181513] border-[#D8CFC0] shadow-stone-900/15';

  return (
    <div
      className="relative group/shelf"
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
      onTouchStart={() => {
        isHoveredRef.current = true;
      }}
      onTouchEnd={() => {
        manualPauseUntilRef.current = Date.now() + 3000;
        isHoveredRef.current = false;
      }}
    >
      {/* Floating Left (<) Button */}
      <button
        type="button"
        onClick={() => handleManualStep('left')}
        aria-label={`Scroll ${ariaLabel} left`}
        title="Move left"
        className={`absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full border shadow-lg backdrop-blur-md flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer ${navBtnTone}`}
      >
        <ChevronLeft size={20} />
      </button>

      {/* Floating Right (>) Button */}
      <button
        type="button"
        onClick={() => handleManualStep('right')}
        aria-label={`Scroll ${ariaLabel} right`}
        title="Move right"
        className={`absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full border shadow-lg backdrop-blur-md flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer ${navBtnTone}`}
      >
        <ChevronRight size={20} />
      </button>

      {/* Edge Fade Masks */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-12 z-10 bg-linear-to-r ${
          isDark ? 'from-[#0D0C0B] to-transparent' : 'from-[#FAF6EE] to-transparent'
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-12 z-10 bg-linear-to-l ${
          isDark ? 'from-[#0D0C0B] to-transparent' : 'from-[#FAF6EE] to-transparent'
        }`}
      />

      {/* Horizontal Track */}
      <div
        ref={trackRef}
        role="region"
        aria-label={ariaLabel}
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        className="flex items-stretch gap-5 overflow-x-auto py-2 px-6 sm:px-10 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
    </div>
  );
};

export const CommunityShowcaseSection: React.FC<CommunityShowcaseSectionProps> = ({
  tributes,
  perspectives,
  isDark,
  onNavigate,
}) => {
  const [selectedTribute, setSelectedTribute] = useState<CommunityTribute | null>(null);
  const [selectedPerspective, setSelectedPerspective] = useState<LivingPerspective | null>(null);

  // 1. Prioritize and rank Hall of Living Lineage tributes
  const prioritizedTributes = useMemo(() => {
    const source = tributes && tributes.length > 0 ? tributes : MOCK_TRIBUTES;
    const published = source.filter(
      (t) => t.status !== 'draft' && t.status !== 'pending' && t.status !== 'archived'
    );
    const list = published.length > 0 ? published : MOCK_TRIBUTES;

    // Count how many published artworks each contributor has submitted
    const authorCounts = new Map<string, number>();
    list.forEach((t) => {
      if (!isExampleEntry(t.id)) {
        const key = (t.authorId || t.artistName || '').trim().toLowerCase();
        if (key) {
          authorCounts.set(key, (authorCounts.get(key) || 0) + 1);
        }
      }
    });

    const scoreTribute = (t: CommunityTribute): number => {
      const isExample = isExampleEntry(t.id);
      let score = isExample ? 0 : 10000;
      if (t.featured) score += 5000;
      const key = (t.authorId || t.artistName || '').trim().toLowerCase();
      const count = authorCounts.get(key) || 1;
      if (!isExample && count > 1) {
        score += Math.min(count - 1, 5) * 450;
      }
      const motifBonus = (t.motifs?.length || 0) * 90;
      const swatchBonus = (t.swatches?.length || 0) * 45;
      const textDepth = Math.min(
        (t.description?.length || 0) + (t.statement?.length || 0),
        600
      );
      return score + motifBonus + swatchBonus + textDepth;
    };

    return [...list].sort((a, b) => {
      const diff = scoreTribute(b) - scoreTribute(a);
      if (diff !== 0) return diff;
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });
  }, [tributes]);

  // 2. Prioritize and rank Hall of Living Perspectives stories
  const prioritizedPerspectives = useMemo(() => {
    const source = perspectives && perspectives.length > 0 ? perspectives : MOCK_PERSPECTIVES;
    const published = source.filter((p) => p.status === 'published');
    const list = published.length > 0 ? published : MOCK_PERSPECTIVES;

    // Count how many published reflections each contributor has submitted
    const contributorCounts = new Map<string, number>();
    list.forEach((p) => {
      if (!isExampleEntry(p.id)) {
        const key = (
          p.userId && p.userId !== 'kalakatha_seed' ? p.userId : p.contributorName
        )
          .trim()
          .toLowerCase();
        if (key) {
          contributorCounts.set(key, (contributorCounts.get(key) || 0) + 1);
        }
      }
    });

    const scorePerspective = (p: LivingPerspective): number => {
      const isExample = isExampleEntry(p.id);
      let score = isExample ? 0 : 10000;
      if (p.featured) score += 5000;
      const key = (
        p.userId && p.userId !== 'kalakatha_seed' ? p.userId : p.contributorName
      )
        .trim()
        .toLowerCase();
      const count = contributorCounts.get(key) || 1;
      if (!isExample && count > 1) {
        score += Math.min(count - 1, 5) * 450;
      }
      const storyDepth = Math.min(p.story?.length || 0, 1200);
      return score + storyDepth;
    };

    return [...list].sort((a, b) => {
      const diff = scorePerspective(b) - scorePerspective(a);
      if (diff !== 0) return diff;
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });
  }, [perspectives]);

  // Collect unique real community contributor names for the honour roll strip
  const communityContributors = useMemo(() => {
    const seen = new Set<string>();
    const roster: { name: string; tag: string }[] = [];

    prioritizedTributes.forEach((t) => {
      if (!isExampleEntry(t.id) && t.artistName) {
        const clean = t.artistName.trim();
        const k = clean.toLowerCase();
        if (clean && !seen.has(k)) {
          seen.add(k);
          roster.push({
            name: clean,
            tag: TRIBUTE_TRADITION_LABELS[t.traditionId] || 'Living Lineage',
          });
        }
      }
    });

    prioritizedPerspectives.forEach((p) => {
      if (!isExampleEntry(p.id) && p.contributorName) {
        const clean = p.contributorName.trim();
        const k = clean.toLowerCase();
        if (clean && !seen.has(k)) {
          seen.add(k);
          roster.push({
            name: clean,
            tag: p.tradition || 'Living Perspectives',
          });
        }
      }
    });

    return roster;
  }, [prioritizedTributes, prioritizedPerspectives]);

  // Build 3x repeated sets (ensuring each single set has at least 4 cards so the shelf always spans wide screens)
  const lineageSingleSet = useMemo(() => {
    const base = prioritizedTributes;
    if (base.length === 0) return [];
    const padded: CommunityTribute[] = [];
    while (padded.length < 4) {
      padded.push(...base);
    }
    return padded;
  }, [prioritizedTributes]);

  const lineageDisplayList = useMemo(
    () => [...lineageSingleSet, ...lineageSingleSet, ...lineageSingleSet],
    [lineageSingleSet]
  );

  const perspectiveSingleSet = useMemo(() => {
    const base = prioritizedPerspectives;
    if (base.length === 0) return [];
    const padded: LivingPerspective[] = [];
    while (padded.length < 4) {
      padded.push(...base);
    }
    return padded;
  }, [prioritizedPerspectives]);

  const perspectiveDisplayList = useMemo(
    () => [...perspectiveSingleSet, ...perspectiveSingleSet, ...perspectiveSingleSet],
    [perspectiveSingleSet]
  );

  const cardSurface = isDark
    ? 'bg-[#181614] border-[#2C2621] hover:border-[#EBB146]/50 hover:bg-[#1E1B18] text-[#FAF6EE]'
    : 'bg-[#FAF6EE] border-[#E0D7C7] hover:border-[#B33925]/40 hover:bg-white text-[#181513]';

  const accentText = isDark ? 'text-[#EBB146]' : 'text-[#B33925]';
  const eyebrowTone = isDark ? 'text-[#E05A47]' : 'text-[#B33925]';

  return (
    <div className="mt-14 md:mt-20 space-y-14">
      {/* ================================================================== */}
      {/* CONTRIBUTOR SPOTLIGHT BANNER & HONOUR ROLL                         */}
      {/* ================================================================== */}
      <div
        className={`rounded-2xl border p-5 sm:p-6 flex flex-col gap-4 ${
          isDark
            ? 'bg-[#161412] border-[#2C2621] text-[#EDE5D8]'
            : 'bg-[#F5EFE4]/80 border-[#E0D7C7] text-[#181513]'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CopperSeal size={15} className={accentText} />
              <span className={`text-[11px] font-mono uppercase tracking-widest font-bold ${eyebrowTone}`}>
                Homepage Exhibition Spotlight
              </span>
            </div>
            <h2 className="font-serif text-xl sm:text-2xl font-normal">
              Featured Community Voices &amp; Living Lineages
            </h2>
            <p className="text-xs sm:text-sm opacity-80 leading-relaxed max-w-3xl">
              Detailed artworks and thoughtful cultural reflections submitted to the Hall of Living Lineage and Hall of Living Perspectives are prioritized and featured directly on the KalāKathā Homepage showcase.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/lineage/submit')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                isDark
                  ? 'bg-[#EBB146] text-[#181513] hover:bg-[#D9A136]'
                  : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#8F2C1B]'
              }`}
            >
              <KalamNib size={13} monochrome={!isDark} />
              <span>Submit Artwork</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/prayoga/perspectives/submit')}
              className={`px-4 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                isDark
                  ? 'border-[#EBB146]/50 text-[#EBB146] hover:bg-[#EBB146]/10'
                  : 'border-[#B33925]/50 text-[#B33925] hover:bg-[#B33925]/10'
              }`}
            >
              <TalapatraScroll size={13} />
              <span>Share Your Story</span>
            </button>
          </div>
        </div>

        {communityContributors.length > 0 && (
          <div className="pt-3 border-t border-current/10 flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-widest font-bold opacity-65 mr-1">
              Featured Contributors:
            </span>
            {communityContributors.map((c, idx) => (
              <span
                key={`${c.name}-${idx}`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                  isDark
                    ? 'bg-[#1E1B18] border-[#EBB146]/30 text-[#FAF6EE]'
                    : 'bg-[#FAF6EE] border-[#B33925]/25 text-[#181513]'
                }`}
              >
                <SpotlightRosette size={11} className={accentText} />
                <span className="font-semibold">{c.name}</span>
                <span className="opacity-55 text-[10px] font-mono uppercase">· {c.tag}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ================================================================== */}
      {/* SHELF 1: HALL OF LIVING LINEAGE (APPLE-STYLE HORIZONTAL CARDS)     */}
      {/* ================================================================== */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-current/10 pb-3">
          <div>
            <span className={`text-xs uppercase tracking-widest font-bold block ${eyebrowTone}`}>
              Community Artwork Exhibition
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal mt-0.5">
              Hall of Living Lineage.{' '}
              <span className="text-current/60 text-lg sm:text-2xl">
                Interpretations and decoded motifs from our community.
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/lineage')}
            className={`inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-semibold transition-colors cursor-pointer shrink-0 ${accentText} hover:underline`}
          >
            <span>Open Hall of Lineage</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <AutoScrollShelf
          ariaLabel="Hall of Living Lineage Showcase"
          isDark={isDark}
          itemCount={lineageDisplayList.length}
          speedPxPerSecond={27}
        >
          {lineageDisplayList.map((tribute, idx) => {
            const isExample = isExampleEntry(tribute.id);
            const tagline = tribute.description || tribute.statement || '';

            return (
              <div
                key={`${tribute.id}-shelf-${idx}`}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedTribute(tribute)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedTribute(tribute);
                  }
                }}
                aria-label={`Inspect ${tribute.title} by ${tribute.artistName}`}
                className={`w-[300px] sm:w-[350px] h-[425px] shrink-0 rounded-2xl border p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 shadow-sm cursor-pointer group ${cardSurface}`}
              >
                {/* Top Editorial Header (Matches Apple Card Top Layout) */}
                <div className="space-y-2">
                  {isExample ? (
                    <ExampleEntryNotice isDark={isDark} kind="artwork" />
                  ) : (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider border ${
                          isDark
                            ? 'bg-emerald-950/50 text-emerald-300 border-emerald-500/40'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        }`}
                      >
                        Featured Contributor
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span
                      className={`text-[10px] font-mono font-bold uppercase tracking-widest ${eyebrowTone}`}
                    >
                      {TRIBUTE_TRADITION_LABELS[tribute.traditionId] || tribute.traditionId}
                    </span>
                    <span className="text-[11px] font-medium opacity-75 truncate">
                      By <strong className="font-semibold">{tribute.artistName}</strong>
                    </span>
                  </div>

                  <h3 className="font-serif text-xl sm:text-2xl font-normal leading-snug line-clamp-1">
                    {tribute.title}
                  </h3>

                  <p className="text-xs opacity-75 leading-relaxed line-clamp-2 font-sans">
                    {tagline}
                  </p>
                </div>

                {/* Bottom Visual Artwork Frame (Matches Apple Card Bottom Product Showcase) */}
                <div
                  className={`relative h-48 w-full rounded-xl overflow-hidden border mt-3 shrink-0 ${
                    isDark ? 'bg-[#12100E] border-[#2C2621]' : 'bg-[#F4EFE5] border-[#E0D7C7]'
                  }`}
                >
                  {sanitizeImageSrc(tribute.imageUrl) && (
                    <img
                      src={sanitizeImageSrc(tribute.imageUrl)}
                      alt={tribute.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider bg-black/70 text-[#FAF6EE] backdrop-blur-xs">
                    {tribute.motifs?.length || 0} Motifs Decoded
                  </div>
                </div>
              </div>
            );
          })}
        </AutoScrollShelf>
      </div>

      {/* ================================================================== */}
      {/* SHELF 2: HALL OF LIVING PERSPECTIVES (APPLE-STYLE STORY CARDS)     */}
      {/* ================================================================== */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-current/10 pb-3">
          <div>
            <span className={`text-xs uppercase tracking-widest font-bold block ${eyebrowTone}`}>
              Community Cultural Exchange &amp; Reflections
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal mt-0.5">
              Hall of Living Perspectives.{' '}
              <span className="text-current/60 text-lg sm:text-2xl">
                Personal encounters and evolving perspectives on living traditions.
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/prayoga/perspectives')}
            className={`inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-semibold transition-colors cursor-pointer shrink-0 ${accentText} hover:underline`}
          >
            <span>Visit Stories</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <AutoScrollShelf
          ariaLabel="Hall of Living Perspectives Showcase"
          isDark={isDark}
          itemCount={perspectiveDisplayList.length}
          speedPxPerSecond={24}
        >
          {perspectiveDisplayList.map((perspective, idx) => {
            const isExample = isExampleEntry(perspective.id);

            return (
              <div
                key={`${perspective.id}-shelf-${idx}`}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedPerspective(perspective)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedPerspective(perspective);
                  }
                }}
                aria-label={`Read reflection by ${perspective.contributorName}`}
                className={`w-[300px] sm:w-[350px] h-[390px] shrink-0 rounded-2xl border p-5 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 shadow-sm cursor-pointer group ${cardSurface}`}
              >
                {/* Top Editorial Header */}
                <div className="space-y-2">
                  {isExample ? (
                    <ExampleEntryNotice isDark={isDark} kind="story" />
                  ) : (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider border ${
                          isDark
                            ? 'bg-emerald-950/50 text-emerald-300 border-emerald-500/40'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        }`}
                      >
                        Featured Contributor
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span
                      className={`text-[10px] font-mono font-bold uppercase tracking-widest ${eyebrowTone}`}
                    >
                      {perspective.category}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider border ${
                        isDark
                          ? 'bg-[#141210] text-[#EDE5D8]/85 border-[#2C2621]'
                          : 'bg-[#F4EFE5] text-[#181513]/85 border-[#E0D7C7]'
                      }`}
                    >
                      {perspective.tradition}
                    </span>
                  </div>

                  <h3 className="font-serif text-xl sm:text-2xl font-normal leading-snug line-clamp-1">
                    {perspective.contributorName}
                  </h3>

                  <div className="text-xs opacity-75 inline-flex items-center gap-1.5">
                    <TerritorialPin size={12} className="shrink-0 opacity-70" />
                    <span className="truncate">{perspective.location}</span>
                  </div>
                </div>

                {/* Bottom Inset Reflection Frame */}
                <div
                  className={`rounded-xl border p-4 mt-3 flex-1 flex flex-col justify-between ${
                    isDark
                      ? 'bg-[#13110F] border-[#2C2621]'
                      : 'bg-[#F5EFE4]/75 border-[#E0D7C7]'
                  }`}
                >
                  <p className="text-xs sm:text-sm leading-relaxed opacity-85 line-clamp-5 font-sans">
                    &ldquo;{perspective.story}&rdquo;
                  </p>
                  <div className="pt-2 border-t border-current/10 flex items-center justify-between">
                    <span
                      className={`text-[11px] font-mono uppercase tracking-wider font-semibold inline-flex items-center gap-1 ${accentText}`}
                    >
                      <span>Visit Stories</span>
                      <ArrowRight
                        size={12}
                        className="transition-transform group-hover:translate-x-0.5"
                      />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </AutoScrollShelf>
      </div>

      {/* Inspection Modals */}
      {selectedTribute && (
        <TributeDossierModal
          tribute={selectedTribute}
          isDark={isDark}
          onClose={() => setSelectedTribute(null)}
        />
      )}

      {selectedPerspective && (
        <PerspectiveReaderModal
          perspective={selectedPerspective}
          isDark={isDark}
          onClose={() => setSelectedPerspective(null)}
        />
      )}
    </div>
  );
};

