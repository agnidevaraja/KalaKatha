import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CloseX,
  Download,
  Moon,
  Sun,
} from '../components/ArchivalIcons';
import { backLink, choice, iconButton, primaryButton, quietButton } from '../lib/ui';
import {
  triggerNativeDownloadIfAvailable,
  triggerPrintOrPdfExport,
} from '../lib/androidBridge';
import './magazinesReader.css';

export type EditionId = 'Complete_Edition' | 'Compact_Version';

interface MagazinesReaderViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onBack: () => void;
  initialEdition?: EditionId;
}

interface MagazinePageMeta {
  pageNumber: number;
  title: string;
  imageUrl: string;
}

interface MagazineEditionMeta {
  id: EditionId;
  title: string;
  pageCount: number;
  variant: 'complete' | 'compact';
  summary: string;
  pdfUrl: string;
  pdfFileName: string;
  pages: MagazinePageMeta[];
}

const COMPLETE_PAGE_TITLES: string[] = [
  'Cover: KalāKathā Complete Edition',
  'Opening Spread: Living Art Heritage',
  'Contents & Regional Index',
  'Warli: Cultural & Historical Lineage',
  'Studio I: Warli Tarpa Dance Spiral',
  'Kalamkari: Cultural & Historical Lineage',
  'Studio II: Coromandel Kalpavriksha Palampore',
  'Madhubani: Cultural & Historical Lineage',
  'Studio III: Matsya in Kachni & Bharni',
  'Pardhan Gond: Cultural & Historical Lineage',
  'Studio IV: Gond Forest Metamorphosis',
  'Phad: Cultural & Historical Lineage',
  'Studio V: Phad Heroic Scroll Panel',
  'Parallel Canvases: Part I',
  'Parallel Canvases: Part II',
  'Hall of Living Perspectives',
  'Hall of Living Lineage',
  'Verified Archives & GI Registry',
  'Knowledge Check: Five Living Lineages',
  'Closing Spread: Reader Dialogue',
];

const COMPACT_PAGE_TITLES: string[] = [
  'Cover: KalāKathā Compact Version',
  'Orientation & Regional Overview',
  'Chapter 01: Warli Tribal Art',
  'Chapter 02: Srikalahasti & Machilipatnam Kalamkari',
  'Chapter 03: Madhubani (Mithila) Painting',
  'Chapter 04: Pardhan Gond Tribal Art',
  'Chapter 05: Phad & Material Comparison',
  'Closing Spread: Reader Dialogue',
];

function buildPageList(folder: 'complete' | 'compact', titles: string[]): MagazinePageMeta[] {
  return titles.map((title, idx) => {
    const pageNumber = idx + 1;
    const padded = String(pageNumber).padStart(2, '0');
    return {
      pageNumber,
      title,
      imageUrl: `/magazine-pages/${folder}/page-${padded}.webp`,
    };
  });
}

const EDITIONS: MagazineEditionMeta[] = [
  {
    id: 'Complete_Edition',
    title: 'Complete Edition',
    pageCount: 20,
    variant: 'complete',
    summary: 'Twenty-page archival edition covering all five living lineages, hands-on studio canvases, Parallel Canvases, community studios, and verified archives.',
    pdfUrl: '/magazines/KalaKatha_Complete_Edition.pdf',
    pdfFileName: 'KalaKatha_Complete_Edition.pdf',
    pages: buildPageList('complete', COMPLETE_PAGE_TITLES),
  },
  {
    id: 'Compact_Version',
    title: 'Compact Version',
    pageCount: 8,
    variant: 'compact',
    summary: 'Concise eight-page overview of India\'s five living art lineages, regional roots, material traditions, and studio highlights.',
    pdfUrl: '/magazines/KalaKatha_Compact_Version.pdf',
    pdfFileName: 'KalaKatha_Compact_Version.pdf',
    pages: buildPageList('compact', COMPACT_PAGE_TITLES),
  },
];

// A4 at 96dpi: 210mm x 297mm = 794px x 1123px
const SINGLE_PAGE_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
const SPREAD_GAP_PX = 16;
const SPREAD_TARGET_WIDTH_PX = SINGLE_PAGE_WIDTH_PX * 2 + SPREAD_GAP_PX; // 1604px

export const MagazinesReaderView: React.FC<MagazinesReaderViewProps> = ({
  isDark,
  onToggleTheme,
  onBack,
  initialEdition = 'Complete_Edition',
}) => {
  const [selectedEditionId, setSelectedEditionId] = useState<EditionId>(initialEdition);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'single' | 'spread'>('single');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [containerWidth, setContainerWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSelectedEditionId(initialEdition);
    setCurrentIndex(0);
  }, [initialEdition]);

  const activeEdition = useMemo(
    () => EDITIONS.find((ed) => ed.id === selectedEditionId) || EDITIONS[0],
    [selectedEditionId]
  );

  const allPages = activeEdition.pages;

  // Build facing spread groups: [0], [1,2], [3,4], ..., [last]
  const spreadGroups = useMemo(() => {
    const groups: number[][] = [[0]];
    for (let i = 1; i < allPages.length - 1; i += 2) {
      groups.push([i, i + 1]);
    }
    groups.push([allPages.length - 1]);
    return groups;
  }, [allPages.length]);

  // Measure the exact available inner width of the main reader stage on resize and drawer toggle
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const measure = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setContainerWidth(width);
      }
    };

    measure();
    const rafId = window.requestAnimationFrame(measure);
    const transitionTimer = window.setTimeout(measure, 320);

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nextWidth =
          entry.target instanceof HTMLElement ? entry.target.clientWidth : entry.contentRect.width;
        if (nextWidth > 0) {
          setContainerWidth(nextWidth);
        }
      }
    });
    observer.observe(el);
    window.addEventListener('resize', measure);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(transitionTimer);
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [isDrawerOpen]);

  // Sync currentIndex safely when switching between Single Page and Two-Page Spread
  const handleToggleViewMode = (nextMode: 'single' | 'spread') => {
    if (nextMode === viewMode) return;
    if (nextMode === 'spread') {
      const found = spreadGroups.findIndex((grp) => grp.includes(currentIndex));
      setCurrentIndex(found >= 0 ? found : 0);
    } else {
      const firstPage = spreadGroups[currentIndex]?.[0] ?? 0;
      setCurrentIndex(firstPage);
    }
    setViewMode(nextMode);
  };

  // Auto-collapse drawer when an edition is clicked
  const handleSelectEdition = (editionId: EditionId) => {
    setSelectedEditionId(editionId);
    setCurrentIndex(0);
    setIsDrawerOpen(false);
  };

  const handleJumpToPage = (pageIdx: number) => {
    if (viewMode === 'single') {
      setCurrentIndex(pageIdx);
    } else {
      const found = spreadGroups.findIndex((grp) => grp.includes(pageIdx));
      setCurrentIndex(found >= 0 ? found : 0);
    }
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setIsDrawerOpen(false);
    }
  };

  const totalSteps = viewMode === 'single' ? allPages.length : spreadGroups.length;
  const safeIndex = Math.min(currentIndex, Math.max(0, totalSteps - 1));

  const visiblePageIndices =
    viewMode === 'single' ? [safeIndex] : spreadGroups[safeIndex] || [0];

  const pageCounterLabel =
    visiblePageIndices.length === 2
      ? `Pages ${visiblePageIndices[0] + 1} and ${visiblePageIndices[1] + 1} of ${allPages.length}`
      : `Page ${visiblePageIndices[0] + 1} of ${allPages.length}`;

  // Calculate exact target unscaled width and viewport-fit scale factor
  const targetWidth =
    viewMode === 'spread' ? SPREAD_TARGET_WIDTH_PX : SINGLE_PAGE_WIDTH_PX;
  const horizontalPadding = containerWidth < 768 ? 24 : 48;
  const availableWidth = Math.max(240, containerWidth - horizontalPadding);
  const scale = Math.min(1, availableWidth / targetWidth);

  const visibleCount = visiblePageIndices.length;
  const unscaledFrameWidth =
    visibleCount === 2 ? SPREAD_TARGET_WIDTH_PX : SINGLE_PAGE_WIDTH_PX;
  const scaledBoundingWidth = unscaledFrameWidth * scale;
  const scaledBoundingHeight = A4_HEIGHT_PX * scale;

  const isFirst = safeIndex === 0;
  const isLast = safeIndex >= totalSteps - 1;
  const goBack = () => setCurrentIndex(Math.max(0, safeIndex - 1));
  const goForward = () => setCurrentIndex(Math.min(totalSteps - 1, safeIndex + 1));

  return (
    <>
      {/* The reader on screen. The print stylesheet hides it. */}
      <div
        className={`mag-reader-screen-only min-h-dvh w-full flex flex-col text-base ${
          isDark ? 'bg-night text-moon' : 'bg-mist text-ink'
        }`}
      >
        <header className={isDark ? 'bg-night-well' : 'bg-paper'}>
          <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 pt-3 pb-6">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onBack}
                className={backLink(isDark)}
              >
                <ArrowLeft size={18} monochrome />
                <span>Back to KalāKathā</span>
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className={iconButton(isDark)}
              >
                {isDark ? <Sun size={22} monochrome /> : <Moon size={22} monochrome />}
              </button>
            </div>

            <h1 className="mt-2 text-4xl sm:text-5xl tracking-tight">KalāKathā Magazines</h1>

            <div className="mt-5 grid sm:grid-cols-2 gap-3 max-w-4xl">
              {EDITIONS.map((ed) => {
                const isActive = ed.id === activeEdition.id;
                return (
                  <button
                    key={ed.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectEdition(ed.id)}
                    className={`p-3 rounded-2xl border flex items-center gap-4 text-left transition-colors cursor-pointer ${
                      isActive
                        ? isDark
                          ? 'bg-marigold border-marigold text-night'
                          : 'bg-madder border-madder text-paper'
                        : isDark
                          ? 'bg-night-card border-night-line hover:bg-night-raised'
                          : 'bg-paper-card border-line hover:bg-white'
                    }`}
                  >
                    <img
                      src={ed.pages[0].imageUrl}
                      alt=""
                      className="w-16 aspect-[210/297] rounded-md object-cover shrink-0"
                    />
                    <span>
                      <span className="block font-serif text-xl leading-snug">
                        {ed.title} · {ed.pageCount} Pages
                      </span>
                      <span className="block mt-0.5 text-base leading-snug">{ed.summary}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        <div
          className={`sticky top-0 z-30 border-b ${
            isDark ? 'bg-night-card border-night-line' : 'bg-paper border-line'
          }`}
        >
          <div className="max-w-340 mx-auto px-2 sm:px-6 lg:px-12 py-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center">
              <button
                type="button"
                onClick={goBack}
                disabled={isFirst}
                aria-label="Previous page"
                className={`${iconButton(isDark)} disabled:opacity-35 disabled:cursor-not-allowed`}
              >
                <ChevronLeft size={22} monochrome />
              </button>
              <span aria-live="polite" className="px-1 text-center tabular-nums whitespace-nowrap">
                {pageCounterLabel}
              </span>
              <button
                type="button"
                onClick={goForward}
                disabled={isLast}
                aria-label="Next page"
                className={`${iconButton(isDark)} disabled:opacity-35 disabled:cursor-not-allowed`}
              >
                <ChevronRight size={22} monochrome />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                aria-expanded={isDrawerOpen}
                className={choice(isDark, false)}
              >
                All pages
              </button>
              <button
                type="button"
                onClick={() => handleToggleViewMode(viewMode === 'single' ? 'spread' : 'single')}
                className={`${choice(isDark, false)} max-md:hidden`}
              >
                {viewMode === 'single' ? 'Two-Page Spread' : 'Single Page'}
              </button>
              <button
                type="button"
                onClick={() => triggerPrintOrPdfExport(activeEdition.title)}
                className={choice(isDark, false)}
              >
                Print
              </button>
              <a
                href={activeEdition.pdfUrl}
                download={activeEdition.pdfFileName}
                onClick={(e) => {
                  if (
                    triggerNativeDownloadIfAvailable(
                      activeEdition.pdfUrl,
                      activeEdition.pdfFileName,
                      'application/pdf'
                    )
                  ) {
                    e.preventDefault();
                  }
                }}
                className={`${choice(isDark, true)} inline-flex items-center gap-2`}
              >
                <Download size={18} monochrome />
                <span>Download PDF</span>
              </a>
            </div>
          </div>
        </div>

        {isDrawerOpen && (
          <div
            className="fixed inset-0 z-50 bg-ink/70"
            onClick={() => setIsDrawerOpen(false)}
          >
            <aside
              role="dialog"
              aria-modal="true"
              aria-label="All pages"
              onClick={(e) => e.stopPropagation()}
              className={`h-full w-[88vw] max-w-sm overflow-y-auto ${
                isDark ? 'bg-night-card text-moon border border-night-line' : 'bg-paper-card text-ink'
              }`}
            >
              <div className="flex items-center justify-between gap-3 pl-6 pr-3 pt-4 pb-2">
                <h2 className="text-2xl">{activeEdition.title}</h2>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setIsDrawerOpen(false)}
                  aria-label="Close"
                  className={iconButton(isDark)}
                >
                  <CloseX size={22} monochrome />
                </button>
              </div>
              <ol className="pb-6">
                {allPages.map((pg, idx) => {
                  const isCurrent = visiblePageIndices.includes(idx);
                  return (
                    <li key={`${activeEdition.id}-nav-${pg.pageNumber}`}>
                      <button
                        type="button"
                        aria-current={isCurrent ? 'page' : undefined}
                        onClick={() => {
                          handleJumpToPage(idx);
                          setIsDrawerOpen(false);
                        }}
                        className={`w-full min-h-11 px-6 py-2 flex gap-4 text-left cursor-pointer ${
                          isCurrent
                            ? isDark
                              ? 'bg-marigold text-night font-bold'
                              : 'bg-madder text-paper font-bold'
                            : isDark
                              ? 'hover:bg-night-raised'
                              : 'hover:bg-mist'
                        }`}
                      >
                        <span className="w-6 shrink-0 text-right tabular-nums">{pg.pageNumber}</span>
                        <span>{pg.title}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </aside>
          </div>
        )}

        <main ref={stageRef} className="flex-1 min-w-0 w-full overflow-x-hidden py-6 sm:py-10">
          {/* Scaled A4 Page Frame */}
          <div
            className="relative"
            style={{
              width: `${scaledBoundingWidth}px`,
              height: `${scaledBoundingHeight}px`,
              margin: '0 auto',
            }}
          >
            <div
              className="mag-reader-scaled-frame"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                backgroundColor: 'transparent',
                minHeight: 0,
                width: `${targetWidth}px`,
                height: `${A4_HEIGHT_PX}px`,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'flex-start',
                justifyContent: 'center',
                gap: `${SPREAD_GAP_PX}px`,
              }}
            >
              {visiblePageIndices.map((pageIdx) => {
                const pg = allPages[pageIdx];
                return (
                  <div
                    key={`${activeEdition.id}-screen-${pg.pageNumber}`}
                    className="mag-page-sheet"
                  >
                    <img
                      src={pg.imageUrl}
                      alt={`${activeEdition.title} - Page ${pg.pageNumber}: ${pg.title}`}
                      className="mag-page-img"
                      decoding="async"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-7 px-4 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={goBack}
              disabled={isFirst}
              className={quietButton(isDark)}
            >
              Previous
            </button>
            <button
              type="button"
              onClick={goForward}
              disabled={isLast}
              className={primaryButton(isDark)}
            >
              Next
            </button>
          </div>
        </main>
      </div>

      {/* Every page of the chosen magazine, for printing only. */}
      <div className="mag-reader-print-only" aria-hidden="true">
        {allPages.map((pg) => (
          <div key={`${activeEdition.id}-print-${pg.pageNumber}`} className="mag-print-page">
            <img
              src={pg.imageUrl}
              alt={`${activeEdition.title} - Page ${pg.pageNumber}`}
              className="mag-page-img"
            />
          </div>
        ))}
      </div>
    </>
  );
};
