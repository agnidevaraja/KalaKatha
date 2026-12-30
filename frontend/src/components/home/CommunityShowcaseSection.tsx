import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from '../ArchivalIcons';
import { CommunityTribute } from '../../types/communityTribute';
import { LivingPerspective } from '../../types/livingPerspective';
import { isExampleTribute } from '../../data/mockTributes';
import { SPARK_PROMPTS } from '../../data/mockPerspectives';
import { TRADITIONS } from '../../data/traditionsData';
import { ART_ORDER } from '../../data/artTheme';
import { findPictureCredit } from '../../data/pictureCredits';
import { TributeDossierModal } from '../lineage/TributeDossierModal';
import { PerspectiveReaderModal } from '../perspectives/PerspectiveReaderModal';
import { sanitizeImageSrc } from '../../utils/urlSafety';
import { accentText, card, cardHover, headingText, primaryButton, quietButton } from '../../lib/ui';
import { smallArt } from '../../lib/smallArt';

interface CommunityShowcaseSectionProps {
  tributes: CommunityTribute[];
  perspectives: LivingPerspective[];
  isDark: boolean;
  onNavigate: (path: string) => void;
}

/** One card in a moving row. The row repeats all cards often enough to loop without a gap. */
interface ShelfCard {
  id: string;
  render: (isCopy: boolean) => React.ReactNode;
}

interface AutoScrollShelfProps {
  title: string;
  text: string;
  linkLabel: string;
  onOpenLink: () => void;
  isDark: boolean;
  cards: ShelfCard[];
  speedPxPerSecond: number;
}

/** Rows with fewer posts than this are filled up with studio artworks or prompts. */
const MIN_CARDS = 6;

const STUDIO_ARTIST = 'KalāKathā Studio Artist';

/** The gallery artwork of each art that is shown while there are few posts. */
const STUDIO_ARTWORKS: Record<(typeof ART_ORDER)[number], string> = {
  warli: 'w4',
  madhubani: 'm6',
  gond: 'g5',
  kalamkari: 'k6',
  phad: 'p5',
};

const PROMPT_PICTURES = [
  '/images/warli/lagnachawk.jpg',
  '/images/madhubani/matsya.jpg',
  '/images/kalamkari/floral.jpg',
  '/images/phad/battle.jpg',
  '/images/warli/homestead.jpg',
];

const AutoScrollShelf: React.FC<AutoScrollShelfProps> = ({
  title,
  text,
  linkLabel,
  onOpenLink,
  isDark,
  cards,
  speedPxPerSecond,
}) => {
  const itemCount = cards.length;
  const trackRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef(false);
  const manualPauseUntilRef = useRef<number>(0);
  const accumScrollRef = useRef<number>(0);
  const [copies, setCopies] = useState(3);
  const copiesRef = useRef(copies);
  copiesRef.current = copies;
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotionPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    syncMotionPreference();
    mediaQuery.addEventListener('change', syncMotionPreference);
    return () => mediaQuery.removeEventListener('change', syncMotionPreference);
  }, []);

  // A wide screen needs more copies of a short row, or the loop would run out of cards
  useEffect(() => {
    const el = trackRef.current;
    if (!el || itemCount === 0) return;
    const countCopies = () => {
      const singleSetWidth = el.scrollWidth / copiesRef.current;
      if (singleSetWidth > 0) setCopies(2 + Math.ceil(el.clientWidth / singleSetWidth));
    };
    countCopies();
    const observer = new ResizeObserver(countCopies);
    observer.observe(el);
    return () => observer.disconnect();
  }, [itemCount]);

  // Initialize scroll position to the start of the middle duplicated set
  useEffect(() => {
    const el = trackRef.current;
    if (!el || itemCount === 0) return;
    const initTimer = window.setTimeout(() => {
      if (!trackRef.current) return;
      const singleSetWidth = trackRef.current.scrollWidth / copiesRef.current;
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
        const singleSetWidth = el.scrollWidth / copiesRef.current;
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
    const singleSetWidth = el.scrollWidth / copiesRef.current;

    // Ensure scrollLeft stays within the middle buffer before smooth scrolling
    if (singleSetWidth > 0) {
      if (direction === 'left' && el.scrollLeft < singleSetWidth * 0.5) {
        el.scrollLeft += singleSetWidth;
      } else if (direction === 'right' && el.scrollLeft > singleSetWidth * 1.8) {
        el.scrollLeft -= singleSetWidth;
      }
    }

    const stepDistance = 340;
    el.scrollBy({
      left: direction === 'left' ? -stepDistance : stepDistance,
      behavior: 'smooth',
    });
  };

  const stepButton = `w-11 h-11 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
    isDark
      ? 'border-[#3A332C] text-[#EBB146] hover:bg-[#EBB146]/10'
      : 'border-[#D8CFC0] text-[#B33925] hover:bg-[#B33925]/10'
  }`;

  return (
    <section>
      <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <h2 className={`text-3xl sm:text-4xl tracking-tight ${headingText(isDark)}`}>{title}</h2>
          <p className="mt-2 text-base leading-relaxed max-w-[38em]">{text}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenLink}
            className={`min-h-11 mr-3 inline-flex items-center gap-2 text-[15px] font-semibold cursor-pointer hover:underline underline-offset-4 ${accentText(
              isDark
            )}`}
          >
            <span>{linkLabel}</span>
            <ArrowRight size={16} />
          </button>
          <button
            type="button"
            onClick={() => handleManualStep('left')}
            aria-label={`Move ${title} left`}
            className={stepButton}
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            onClick={() => handleManualStep('right')}
            aria-label={`Move ${title} right`}
            className={stepButton}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        role="region"
        aria-label={title}
        onMouseEnter={() => {
          isHoveredRef.current = true;
        }}
        onMouseLeave={() => {
          isHoveredRef.current = false;
        }}
        onFocus={() => {
          isHoveredRef.current = true;
        }}
        onBlur={() => {
          isHoveredRef.current = false;
        }}
        onTouchStart={() => {
          isHoveredRef.current = true;
        }}
        onTouchEnd={() => {
          manualPauseUntilRef.current = Date.now() + 3000;
          isHoveredRef.current = false;
        }}
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        className="mt-4 flex items-stretch overflow-x-auto py-3 [&::-webkit-scrollbar]:hidden"
      >
        {prefersReducedMotion
          ? cards.map((item) => (
              <div key={`${item.id}-single`} className="shrink-0 flex pr-5">
                {item.render(false)}
              </div>
            ))
          : Array.from({ length: copies }, (_, copy) =>
              cards.map((item) => (
                <div
                  key={`${item.id}-${copy}`}
                  aria-hidden={copy !== 1}
                  className="shrink-0 flex pr-5"
                >
                  {item.render(copy !== 1)}
                </div>
              ))
            )}
      </div>
    </section>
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
    const list = tributes.filter(
      (t) => t.status !== 'draft' && t.status !== 'pending' && t.status !== 'archived' && !isExampleTribute(t.id)
    );

    // Count how many published artworks each contributor has submitted
    const authorCounts = new Map<string, number>();
    list.forEach((t) => {
      const key = (t.authorId || t.artistName || '').trim().toLowerCase();
      if (key) {
        authorCounts.set(key, (authorCounts.get(key) || 0) + 1);
      }
    });

    const scoreTribute = (t: CommunityTribute): number => {
      let score = 0;
      if (t.featured) score += 5000;
      const key = (t.authorId || t.artistName || '').trim().toLowerCase();
      const count = authorCounts.get(key) || 1;
      if (count > 1) {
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
    const list = perspectives.filter((p) => p.status === 'published');

    // Count how many published reflections each contributor has submitted
    const contributorCounts = new Map<string, number>();
    list.forEach((p) => {
      const key = (
        p.userId && p.userId !== 'kalakatha_seed' ? p.userId : p.contributorName
      )
        .trim()
        .toLowerCase();
      if (key) {
        contributorCounts.set(key, (contributorCounts.get(key) || 0) + 1);
      }
    });

    const scorePerspective = (p: LivingPerspective): number => {
      let score = 0;
      if (p.featured) score += 5000;
      const key = (
        p.userId && p.userId !== 'kalakatha_seed' ? p.userId : p.contributorName
      )
        .trim()
        .toLowerCase();
      const count = contributorCounts.get(key) || 1;
      if (count > 1) {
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

  // Every card in both rows has the same size
  const cardLook = `w-[270px] sm:w-[320px] h-[390px] sm:h-[420px] flex flex-col overflow-hidden text-left cursor-pointer group ${card(
    isDark
  )} ${cardHover(isDark)}`;
  const seeMore =
    'absolute inset-0 flex items-center justify-center bg-[#0D0C0B]/60 text-[#FAF6EE] text-base font-semibold opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100';

  const artworkCard = (
    image: string | undefined,
    title: string,
    artist: string,
    onOpen: () => void,
    isCopy: boolean
  ) => (
    <button type="button" tabIndex={isCopy ? -1 : undefined} onClick={onOpen} className={cardLook}>
      <span
        className={`relative block w-full grow min-h-0 overflow-hidden ${isDark ? 'bg-[#12100E]' : 'bg-[#F4EFE5]'}`}
      >
        <img
          src={image}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.style.visibility = 'hidden';
          }}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className={seeMore}>Click to see more</span>
      </span>
      <span className="block shrink-0 px-5 py-4">
        <span className={`font-serif text-xl leading-snug line-clamp-2 ${headingText(isDark)}`}>{title}</span>
        <span className="block mt-1 text-[15px] leading-snug truncate">{artist}</span>
      </span>
    </button>
  );

  // What people shared comes first. Studio artworks fill the row until there is enough.
  const artworkCards: ShelfCard[] = prioritizedTributes.map((tribute) => ({
    id: tribute.id,
    render: (isCopy) =>
      artworkCard(
        sanitizeImageSrc(tribute.imageUrl) || undefined,
        tribute.title,
        tribute.artistName,
        () => setSelectedTribute(tribute),
        isCopy
      ),
  }));
  const studioCards: ShelfCard[] = ART_ORDER.flatMap((key) => {
    const item = TRADITIONS[key].gallery.find((artwork) => artwork.id === STUDIO_ARTWORKS[key]);
    if (!item) return [];
    // A painting by a known artist keeps the name of that artist and licence
    const credit = findPictureCredit(item.imageUrl);
    const artist = credit
      ? [credit.photographer || 'Artist not known', credit.licence].filter(Boolean).join(', ')
      : STUDIO_ARTIST;
    return {
      id: item.id,
      render: (isCopy: boolean) =>
        artworkCard(smallArt(item.imageUrl), item.title, artist, () => onNavigate(`/tradition/${key}`), isCopy),
    };
  });
  const lineageCards = [
    ...artworkCards,
    ...studioCards.slice(0, Math.max(0, MIN_CARDS - artworkCards.length)),
  ];

  const askToWrite = () => onNavigate('/prayoga/perspectives/submit');

  const reflectionCard = (story: LivingPerspective): ShelfCard => ({
    id: story.id,
    render: (isCopy) => (
      <button
        type="button"
        tabIndex={isCopy ? -1 : undefined}
        onClick={() => setSelectedPerspective(story)}
        className={`p-6 ${cardLook}`}
      >
        <span className={`font-serif text-xl leading-snug line-clamp-2 break-words ${headingText(isDark)}`}>
          {story.contributorName}
        </span>
        <span className={`mt-1 text-[15px] font-semibold truncate max-w-full ${accentText(isDark)}`}>
          {story.tradition}
        </span>
        <span className="mt-4 text-base leading-relaxed line-clamp-9 sm:line-clamp-10 break-words">{story.story}</span>
      </button>
    ),
  });

  const promptCard = (index: number): ShelfCard => ({
    id: `prompt-${index}`,
    render: (isCopy) => (
      <button type="button" tabIndex={isCopy ? -1 : undefined} onClick={askToWrite} className={cardLook}>
        <span className="block w-full grow min-h-0 overflow-hidden">
          <img
            src={smallArt(PROMPT_PICTURES[index % PROMPT_PICTURES.length])}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </span>
        <span className="block shrink-0 p-5">
          <span className={`block font-serif text-lg sm:text-xl leading-snug ${headingText(isDark)}`}>
            {SPARK_PROMPTS[index % SPARK_PROMPTS.length]}
          </span>
          <span className={`block mt-3 text-base font-semibold ${accentText(isDark)}`}>Share Your Story</span>
        </span>
      </button>
    ),
  });

  // One reflection, then one prompt, and so on. Without reflections every card is a prompt.
  const alternating = prioritizedPerspectives.flatMap((story, index) => [reflectionCard(story), promptCard(index)]);
  const promptsUsed = prioritizedPerspectives.length;
  const promptsToAdd =
    promptsUsed === 0 ? SPARK_PROMPTS.length : Math.max(0, MIN_CARDS - alternating.length);
  const perspectiveCards = [
    ...alternating,
    ...Array.from({ length: promptsToAdd }, (_, index) => promptCard(promptsUsed + index)),
  ];

  return (
    <div className="py-14 md:py-20 space-y-14 md:space-y-20">
      <AutoScrollShelf
        title="Hall of Living Lineage"
        text="Artworks by visitors, with the motifs they painted."
        linkLabel="Open the hall"
        onOpenLink={() => onNavigate('/lineage')}
        isDark={isDark}
        cards={lineageCards}
        speedPxPerSecond={27}
      />

      <AutoScrollShelf
        title="Hall of Living Perspectives"
        text="Memories and thoughts from visitors about living arts."
        linkLabel="Read the stories"
        onOpenLink={() => onNavigate('/prayoga/perspectives')}
        isDark={isDark}
        cards={perspectiveCards}
        speedPxPerSecond={24}
      />

      <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 flex flex-wrap items-center gap-x-6 gap-y-4">
        <p className={`font-serif text-2xl leading-snug ${headingText(isDark)}`}>
          Add your own. You don’t need an account.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/lineage/submit')}
            className={primaryButton(isDark)}
          >
            Share Your Artwork
          </button>
          <button type="button" onClick={askToWrite} className={quietButton(isDark)}>
            Share Your Story
          </button>
        </div>
      </div>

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
