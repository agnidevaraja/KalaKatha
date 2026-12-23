import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from '../ArchivalIcons';
import { CommunityTribute } from '../../types/communityTribute';
import { LivingPerspective } from '../../types/livingPerspective';
import { TRIBUTE_TRADITION_LABELS } from '../../data/mockTributes';
import { SPARK_PROMPTS } from '../../data/mockPerspectives';
import { TRADITIONS } from '../../data/traditionsData';
import { ART_ORDER, ART_THEME } from '../../data/artTheme';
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

/** One card in a moving row. The row draws every card three times to loop without a gap. */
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

/** Fewer cards than this would let the same card show twice on a wide screen. */
const MIN_CARDS = 10;

/** Questions about one art, shown beside its picture until enough people have written. */
const ART_QUESTIONS: Record<(typeof ART_ORDER)[number], string> = {
  warli: 'Have you seen Warli figures on a wall, a bag or a train station?',
  madhubani: 'Does anyone in your family draw on the walls or the floor for a festival?',
  gond: 'Which animal or tree would you fill with your own pattern?',
  kalamkari: 'Is there an old cloth at home that somebody has kept for years?',
  phad: 'Who told you stories when you were small, and how?',
};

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
        {[0, 1, 2].map((copy) =>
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
      (t) => t.status !== 'draft' && t.status !== 'pending' && t.status !== 'archived'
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

  const cardLook = `overflow-hidden text-left cursor-pointer group ${card(isDark)} ${cardHover(isDark)}`;

  const pictureCard = (
    image: string | undefined,
    title: string,
    caption: string,
    onOpen: () => void,
    isCopy: boolean
  ) => (
    <button
      type="button"
      tabIndex={isCopy ? -1 : undefined}
      onClick={onOpen}
      className={`w-[270px] sm:w-[320px] flex flex-col ${cardLook}`}
    >
      <span className={`block w-full h-64 sm:h-72 overflow-hidden ${isDark ? 'bg-[#12100E]' : 'bg-[#F4EFE5]'}`}>
        <img
          src={image && smallArt(image)}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.style.visibility = 'hidden';
          }}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </span>
      <span className="block px-5 py-4">
        <span className={`font-serif text-xl leading-snug line-clamp-2 ${headingText(isDark)}`}>
          {title}
        </span>
        <span className="block mt-1 text-[15px] leading-snug">{caption}</span>
      </span>
    </button>
  );

  // Shared artworks come first. Photos from the art pages fill the row until there are enough.
  const artworkCards: ShelfCard[] = prioritizedTributes.map((tribute) => ({
    id: tribute.id,
    render: (isCopy) =>
      pictureCard(
        sanitizeImageSrc(tribute.imageUrl) || undefined,
        tribute.title,
        `${TRIBUTE_TRADITION_LABELS[tribute.traditionId]} by ${tribute.artistName}`,
        () => setSelectedTribute(tribute),
        isCopy
      ),
  }));
  const galleryCards: ShelfCard[] = [1, 2, 3].flatMap((picture) =>
    ART_ORDER.map((key) => {
      const item = TRADITIONS[key].gallery[picture];
      return {
        id: item.id,
        render: (isCopy: boolean) =>
          pictureCard(
            item.imageUrl,
            item.title,
            `From our ${ART_THEME[key].shortName} page`,
            () => onNavigate(`/tradition/${key}`),
            isCopy
          ),
      };
    })
  );
  const lineageCards = [
    ...artworkCards,
    ...galleryCards.slice(0, Math.max(0, MIN_CARDS - artworkCards.length)),
  ];

  const storyLook = `w-[290px] sm:w-[400px] min-h-56 ${cardLook}`;

  const storyCards: ShelfCard[] = prioritizedPerspectives.map((story) => ({
    id: story.id,
    render: (isCopy) => (
      <button
        type="button"
        tabIndex={isCopy ? -1 : undefined}
        onClick={() => setSelectedPerspective(story)}
        className={`p-6 flex flex-col justify-between gap-4 ${storyLook}`}
      >
        <span className="text-lg leading-relaxed line-clamp-5 break-words">{story.story}</span>
        <span className={`font-serif text-lg leading-snug ${accentText(isDark)}`}>
          {story.contributorName}
          {story.location ? `, ${story.location}` : ''}
        </span>
      </button>
    ),
  }));

  const askToWrite = () => onNavigate('/prayoga/perspectives/submit');
  const questionCards: ShelfCard[] = ART_ORDER.flatMap((key, index) => {
    const art = ART_THEME[key];
    const cardsForArt: ShelfCard[] = [
      {
        id: `question-${key}`,
        render: (isCopy) => (
          <button
            type="button"
            tabIndex={isCopy ? -1 : undefined}
            onClick={askToWrite}
            className={`grid grid-cols-[38%_62%] ${storyLook}`}
          >
            <span
              aria-hidden="true"
              className="block h-full bg-cover"
              style={{
                backgroundImage: `url(${smallArt(TRADITIONS[key].gallery[4].imageUrl)})`,
                backgroundPosition: 'center',
              }}
            />
            <span className="p-5 flex flex-col justify-between gap-4">
              <span className={`font-serif text-lg sm:text-xl leading-snug ${headingText(isDark)}`}>
                {ART_QUESTIONS[key]}
              </span>
              <span className={`text-[15px] font-semibold ${accentText(isDark)}`}>Tell us</span>
            </span>
          </button>
        ),
      },
    ];
    const prompt = SPARK_PROMPTS[index];
    if (prompt) {
      cardsForArt.push({
        id: `prompt-${index}`,
        render: (isCopy) => (
          <button
            type="button"
            tabIndex={isCopy ? -1 : undefined}
            onClick={askToWrite}
            style={{ backgroundColor: art.wall, color: art.text }}
            className="art-wall w-[290px] sm:w-[400px] min-h-56 rounded-2xl p-6 text-left cursor-pointer flex flex-col justify-between gap-4 transition-transform duration-300 hover:-translate-y-1"
          >
            <span className="font-serif text-xl sm:text-2xl leading-snug">{prompt}</span>
            <span className="text-[15px] font-semibold">Tell us</span>
          </button>
        ),
      });
    }
    return cardsForArt;
  });
  const perspectiveCards = [
    ...storyCards,
    ...questionCards.slice(0, Math.max(0, MIN_CARDS - storyCards.length)),
  ];

  return (
    <div className="py-14 md:py-20 space-y-14 md:space-y-20">
      <AutoScrollShelf
        title="Hall of Living Lineage"
        text="Artworks that visitors have made and shared, next to photos from our five art pages."
        linkLabel="Open the hall"
        onOpenLink={() => onNavigate('/lineage')}
        isDark={isDark}
        cards={lineageCards}
        speedPxPerSecond={27}
      />

      <AutoScrollShelf
        title="Hall of Living Perspectives"
        text="Stories and memories from visitors. Pick a question and tell us yours."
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
            Share an artwork
          </button>
          <button type="button" onClick={askToWrite} className={quietButton(isDark)}>
            Tell a story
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
