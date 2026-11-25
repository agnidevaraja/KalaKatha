import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CloseX,
  Download,
  Layers,
  Menu,
  Moon,
  ParchmentFolio,
  Sun,
  TalapatraScroll,
} from '../components/ArchivalIcons';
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
  shortTitle: string;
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
    shortTitle: 'Complete Edition · 20 Pages',
    pageCount: 20,
    variant: 'complete',
    summary:
      'Twenty-page archival edition covering all five living lineages, hands-on studio canvases, Parallel Canvases, community studios, and verified archives.',
    pdfUrl: '/magazines/KalaKatha_Complete_Edition.pdf',
    pdfFileName: 'KalaKatha_Complete_Edition.pdf',
    pages: buildPageList('complete', COMPLETE_PAGE_TITLES),
  },
  {
    id: 'Compact_Version',
    title: 'Compact Version',
    shortTitle: 'Compact Version · 8 Pages',
    pageCount: 8,
    variant: 'compact',
    summary:
      'Concise eight-page overview of India\'s five living art lineages, regional roots, material traditions, and studio highlights.',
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
      ? `Pages ${visiblePageIndices[0] + 1}-${visiblePageIndices[1] + 1} of ${allPages.length}`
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

  return (
    <>
      {/* ==================================================================== */}
      {/* SCREEN INTERACTIVE READER (HIDDEN AUTOMATICALLY IN @media print)     */}
      {/* ==================================================================== */}
      <div
        className={`mag-reader-screen-only min-h-screen w-full max-w-full overflow-x-hidden flex flex-col transition-colors duration-300 font-sans ${
          isDark
            ? 'bg-[#0D0C0B] text-[#EDE5D8] sanctum-grain'
            : 'bg-[#FAF6EE] text-[#181513] parchment-grain'
        }`}
      >
        {/* Top Archival Reader Toolbar */}
        <header
          className={`sticky top-0 z-40 w-full border-b backdrop-blur-xl transition-colors ${
            isDark
              ? 'bg-[#141210]/95 border-[#2C2621] shadow-[0_4px_20px_rgba(0,0,0,0.6)]'
              : 'bg-[#FAF6EE]/95 border-[#E0D7C7] shadow-[0_2px_10px_rgba(24,21,19,0.06)]'
          }`}
        >
          <div className="max-w-full mx-auto px-2.5 sm:px-5 lg:px-8 py-2 flex flex-col md:flex-row md:flex-wrap md:items-center md:justify-between gap-2">
            {/* Left + Mode Group */}
            <div className="w-full md:w-auto flex items-center justify-between md:justify-start gap-1.5 sm:gap-2.5 flex-wrap">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={onBack}
                  className={`inline-flex min-h-9 sm:min-h-10 items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg border text-[11px] sm:text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shrink-0 ${
                    isDark
                      ? 'bg-[#1B1815] border-[#332C25] text-[#EDE5D8] hover:border-[#EBB146] hover:text-[#EBB146]'
                      : 'bg-[#F4EFE5] border-[#D8CBB8] text-[#181513] hover:border-[#B33925] hover:text-[#B33925]'
                  }`}
                >
                  <ArrowLeft size={13} monochrome />
                  <span>Back to KalāKathā</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsDrawerOpen((prev) => !prev)}
                  aria-expanded={isDrawerOpen}
                  aria-label="Toggle magazine editions drawer"
                  className={`inline-flex min-h-9 sm:min-h-10 items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg border text-[11px] sm:text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shrink-0 ${
                    isDrawerOpen
                      ? isDark
                        ? 'bg-[#EBB146] border-[#EBB146] text-[#181513]'
                        : 'bg-[#B33925] border-[#B33925] text-[#FAF6EE]'
                      : isDark
                      ? 'bg-[#1B1815] border-[#332C25] text-[#EDE5D8] hover:border-[#EBB146]'
                      : 'bg-[#FDFBF7] border-[#D8CBB8] text-[#181513] hover:border-[#B33925]'
                  }`}
                >
                  <Menu size={13} monochrome />
                  <span>Editions</span>
                </button>
              </div>

              {/* View Mode Toggle: Single / Spread */}
              <div
                role="group"
                aria-label="Page display mode"
                className={`inline-flex rounded-lg border overflow-hidden shrink-0 ${
                  isDark ? 'border-[#332C25]' : 'border-[#D8CBB8]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleToggleViewMode('single')}
                  aria-pressed={viewMode === 'single'}
                  className={`inline-flex min-h-9 sm:min-h-10 items-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                    viewMode === 'single'
                      ? isDark
                        ? 'bg-[#EBB146] text-[#181513]'
                        : 'bg-[#B33925] text-[#FAF6EE]'
                      : isDark
                      ? 'bg-[#181512] text-[#EDE5D8] hover:bg-[#231F1B]'
                      : 'bg-[#FDFBF7] text-[#181513] hover:bg-[#EFE8DA]'
                  }`}
                >
                  <ParchmentFolio size={13} monochrome />
                  <span>Single</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleViewMode('spread')}
                  aria-pressed={viewMode === 'spread'}
                  className={`inline-flex min-h-9 sm:min-h-10 items-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                    viewMode === 'spread'
                      ? isDark
                        ? 'bg-[#EBB146] text-[#181513]'
                        : 'bg-[#B33925] text-[#FAF6EE]'
                      : isDark
                      ? 'bg-[#181512] text-[#EDE5D8] hover:bg-[#231F1B]'
                      : 'bg-[#FDFBF7] text-[#181513] hover:bg-[#EFE8DA]'
                  }`}
                >
                  <Layers size={13} monochrome />
                  <span>Spread</span>
                </button>
              </div>

              <div className="hidden 2xl:flex items-center gap-2.5 pl-3 border-l border-current/15 min-w-0">
                <img
                  src="/logo.png"
                  alt="KalāKathā"
                  className="w-7 h-7 rounded-md object-contain bg-[#FAF6EE] p-0.5 border border-[#D8CBB8] shrink-0"
                />
                <div className="min-w-0">
                  <span className="font-serif text-base leading-none block truncate">
                    KalāKathā Magazines
                  </span>
                  <span
                    className={`font-mono text-[10px] uppercase tracking-wider block truncate mt-0.5 ${
                      isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                    }`}
                  >
                    {activeEdition.shortTitle}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Group: Prev/Next + Download PDF + Print + Theme Toggle */}
            <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-1.5 sm:gap-2 flex-wrap">
              {/* Prev / Page Counter / Next */}
              <div
                className={`inline-flex items-center rounded-lg border p-0.5 shrink-0 ${
                  isDark ? 'bg-[#181512] border-[#332C25]' : 'bg-[#F4EFE5] border-[#D8CBB8]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setCurrentIndex(Math.max(0, safeIndex - 1))}
                  disabled={safeIndex === 0}
                  aria-label="Previous page"
                  className="inline-flex min-h-8 sm:min-h-9 min-w-8 sm:min-w-9 items-center justify-center rounded-md px-1.5 sm:px-2 text-xs font-semibold transition-colors disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed hover:bg-current/10"
                >
                  <ChevronLeft size={15} monochrome />
                </button>
                <span className="px-1.5 sm:px-2.5 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  {pageCounterLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentIndex(Math.min(totalSteps - 1, safeIndex + 1))}
                  disabled={safeIndex >= totalSteps - 1}
                  aria-label="Next page"
                  className="inline-flex min-h-8 sm:min-h-9 min-w-8 sm:min-w-9 items-center justify-center rounded-md px-1.5 sm:px-2 text-xs font-semibold transition-colors disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed hover:bg-current/10"
                >
                  <ChevronRight size={15} monochrome />
                </button>
              </div>

              {/* Direct Download PDF + Print + App Theme Toggle */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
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
                  className={`inline-flex min-h-9 sm:min-h-10 items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-colors shadow-sm shrink-0 ${
                    isDark
                      ? 'bg-[#EBB146] text-[#181513] hover:bg-[#D9A136]'
                      : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#962D1C]'
                  }`}
                >
                  <Download size={13} monochrome />
                  <span>Download PDF</span>
                </a>

                <button
                  type="button"
                  onClick={() => triggerPrintOrPdfExport(activeEdition.title)}
                  className={`inline-flex min-h-9 sm:min-h-10 items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg border text-[11px] sm:text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shrink-0 ${
                    isDark
                      ? 'bg-[#1B1815] border-[#332C25] text-[#EDE5D8] hover:border-[#EBB146] hover:text-[#EBB146]'
                      : 'bg-[#FDFBF7] border-[#D8CBB8] text-[#181513] hover:border-[#B33925] hover:text-[#B33925]'
                  }`}
                >
                  <TalapatraScroll size={13} monochrome />
                  <span>Print</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleTheme}
                  aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                  className={`inline-flex min-h-9 sm:min-h-10 min-w-9 sm:min-w-10 items-center justify-center rounded-lg border transition-colors cursor-pointer shrink-0 ${
                    isDark
                      ? 'bg-[#1B1815] border-[#332C25] text-[#EBB146] hover:border-[#EBB146]'
                      : 'bg-[#FDFBF7] border-[#D8CBB8] text-[#181513] hover:border-[#B33925]'
                  }`}
                >
                  {isDark ? <Sun size={15} monochrome /> : <Moon size={15} monochrome />}
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Workspace: Auto-Collapsing Left Drawer + Full-Width Scaled Reader Stage */}
        <div className="relative flex-1 flex min-h-0 w-full max-w-full overflow-x-hidden">
          {/* Mobile Backdrop when Drawer is Open */}
          {isDrawerOpen && (
            <div
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[1px] lg:hidden"
              aria-hidden="true"
            />
          )}

          {/* Auto-Collapsing Left Edition & Page Index Drawer */}
          <aside
            aria-label="Magazine editions selector"
            className={`fixed lg:sticky top-0 lg:top-[61px] left-0 z-50 lg:z-30 h-screen lg:h-[calc(100vh-61px)] shrink-0 overflow-y-auto border-r transition-all duration-300 ease-in-out ${
              isDark
                ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]'
                : 'bg-[#F6F1E8] border-[#DFD5C5] text-[#181513]'
            } ${
              isDrawerOpen
                ? 'w-[86vw] max-w-[320px] lg:w-[320px] translate-x-0 opacity-100'
                : 'w-0 -translate-x-full lg:translate-x-0 opacity-0 pointer-events-none border-r-0 overflow-hidden'
            }`}
          >
            <div className="p-4 sm:p-5 flex flex-col gap-4 min-w-[270px]">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-current/10">
                <div>
                  <span
                    className={`font-mono text-[10px] font-bold uppercase tracking-widest block ${
                      isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                    }`}
                  >
                    Select Edition
                  </span>
                  <h1 className="font-serif text-xl font-normal mt-0.5">
                    KalāKathā Magazines
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  aria-label="Close editions drawer"
                  className="p-1.5 rounded-lg hover:bg-current/10 transition-colors cursor-pointer"
                >
                  <CloseX size={16} monochrome />
                </button>
              </div>

              <div className="space-y-3">
                {EDITIONS.map((ed) => {
                  const isActive = ed.id === activeEdition.id;
                  return (
                    <button
                      key={ed.id}
                      type="button"
                      onClick={() => handleSelectEdition(ed.id)}
                      className={`w-full text-left rounded-xl p-3.5 border transition-all cursor-pointer ${
                        isActive
                          ? isDark
                            ? 'bg-[#1F1B16] border-[#EBB146] shadow-[0_0_16px_rgba(235,177,70,0.16)]'
                            : 'bg-[#FDFBF7] border-[#B33925] shadow-[0_2px_12px_rgba(179,57,37,0.12)]'
                          : isDark
                          ? 'bg-[#181512] border-[#2C2621] hover:border-[#EBB146]/50'
                          : 'bg-[#FAF6EE] border-[#E0D7C7] hover:border-[#B33925]/45'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span
                          className={`font-mono text-[10px] font-bold uppercase tracking-wider ${
                            isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                          }`}
                        >
                          {ed.pageCount} Pages · A4
                        </span>
                      </div>

                      <div className="font-serif text-base leading-snug">{ed.title}</div>
                      <p className="text-xs opacity-75 leading-relaxed mt-1.5">{ed.summary}</p>
                    </button>
                  );
                })}
              </div>

              {/* Page Index for Active Edition */}
              <div className="pt-3 border-t border-current/10">
                <span
                  className={`font-mono text-[10px] font-bold uppercase tracking-widest block mb-2 ${
                    isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                  }`}
                >
                  Page Index ({activeEdition.pageCount} Pages)
                </span>
                <div className="space-y-1">
                  {allPages.map((pg, idx) => {
                    const isCurrent = visiblePageIndices.includes(idx);
                    return (
                      <button
                        key={`${activeEdition.id}-nav-${pg.pageNumber}`}
                        type="button"
                        onClick={() => handleJumpToPage(idx)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-2 transition-colors cursor-pointer ${
                          isCurrent
                            ? isDark
                              ? 'bg-[#EBB146]/20 text-[#EBB146] font-semibold'
                              : 'bg-[#B33925]/12 text-[#B33925] font-semibold'
                            : 'opacity-80 hover:opacity-100 hover:bg-current/5'
                        }`}
                      >
                        <span className="font-mono text-[10px] opacity-70 w-5 shrink-0">
                          {String(pg.pageNumber).padStart(2, '0')}
                        </span>
                        <span className="truncate">{pg.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>

          {/* Non-Overlapping Desktop Left-Edge Drawer Handle */}
          {!isDrawerOpen && (
            <div className="hidden lg:flex shrink-0 items-start pt-6">
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                aria-label="Open magazine editions drawer"
                className={`sticky top-28 flex items-center gap-1.5 pl-2 pr-2.5 py-3 rounded-r-xl border border-l-0 shadow-md transition-all cursor-pointer ${
                  isDark
                    ? 'bg-[#181512]/95 border-[#EBB146]/50 text-[#EBB146] hover:bg-[#231F1A]'
                    : 'bg-[#FAF6EE]/95 border-[#B33925]/40 text-[#B33925] hover:bg-[#F2EAE0]'
                }`}
              >
                <ChevronRight size={15} monochrome />
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest [writing-mode:vertical-rl] rotate-180">
                  Editions
                </span>
              </button>
            </div>
          )}

          {/* Main Responsive Reader Stage */}
          <main
            ref={stageRef}
            className="flex-1 min-w-0 w-full overflow-x-hidden flex flex-col items-center py-4 sm:py-7"
          >
            {/* Active Edition Subheader Pill */}
            <div
              className="w-full flex flex-wrap items-center justify-between gap-2 mb-4 px-3 sm:px-6"
              style={{ maxWidth: `${Math.max(scaledBoundingWidth + horizontalPadding, 640)}px` }}
            >
              <div className="min-w-0">
                <span
                  className={`font-mono text-[10px] font-bold uppercase tracking-widest block ${
                    isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                  }`}
                >
                  Now Reading · {activeEdition.pageCount} Pages
                </span>
                <h2 className="font-serif text-base sm:text-xl leading-tight break-words">
                  {activeEdition.title}
                </h2>
              </div>
              <span className="font-mono text-[10px] sm:text-[11px] opacity-70 uppercase tracking-wider shrink-0">
                A4 Archival Format · {viewMode === 'spread' ? 'Two-Page Spread' : 'Single Page'}
              </span>
            </div>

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

            {/* Bottom Page Navigation Bar */}
            <div className="mt-5 sm:mt-6 px-3 flex items-center justify-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={() => setCurrentIndex(Math.max(0, safeIndex - 1))}
                disabled={safeIndex === 0}
                className={`inline-flex min-h-11 items-center gap-1.5 px-4 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                  isDark
                    ? 'bg-[#181512] border-[#332C25] text-[#EDE5D8] hover:border-[#EBB146]'
                    : 'bg-[#FDFBF7] border-[#D8CBB8] text-[#181513] hover:border-[#B33925]'
                }`}
              >
                <ChevronLeft size={15} monochrome />
                <span>Previous</span>
              </button>

              <span className="font-mono text-xs font-bold uppercase tracking-wider px-2">
                {pageCounterLabel}
              </span>

              <button
                type="button"
                onClick={() => setCurrentIndex(Math.min(totalSteps - 1, safeIndex + 1))}
                disabled={safeIndex >= totalSteps - 1}
                className={`inline-flex min-h-11 items-center gap-1.5 px-4 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                  isDark
                    ? 'bg-[#181512] border-[#332C25] text-[#EDE5D8] hover:border-[#EBB146]'
                    : 'bg-[#FDFBF7] border-[#D8CBB8] text-[#181513] hover:border-[#B33925]'
                }`}
              >
                <span>Next</span>
                <ChevronRight size={15} monochrome />
              </button>
            </div>
          </main>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* FULL A4 PRINT-ONLY STACK FOR THE CURRENTLY ACTIVE EDITION            */}
      {/* ==================================================================== */}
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
