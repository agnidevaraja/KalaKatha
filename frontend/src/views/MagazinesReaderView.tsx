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
import { buildAllCompleteMagazinePages } from '../magazine-complete/MagazineCompletePages';
import { buildAllCompactMagazinePages } from '../magazine-compact/MagazineCompactPages';
import { MagazineTheme } from '../magazine-complete/StudioCanvasesSvg';
import {
  triggerNativeDownloadIfAvailable,
  triggerPrintOrPdfExport,
} from '../lib/androidBridge';
import '../magazine-complete/magazineCompletePrint.css';
import '../magazine-compact/magazineCompactPrint.css';
import './magazinesReader.css';

interface MagazinesReaderViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onBack: () => void;
}

type EditionId =
  | 'Complete_Version_Parchment_Terracotta'
  | 'Complete_Version_Kohl_Mustard'
  | 'Compact_Version_Parchment_Terracotta'
  | 'Compact_Version_Kohl_Mustard';

interface MagazineEditionMeta {
  id: EditionId;
  title: string;
  shortTitle: string;
  pageCount: number;
  variant: 'complete' | 'compact';
  theme: MagazineTheme;
  paletteLabel: string;
  summary: string;
  pdfUrl: string;
  pdfFileName: string;
  swatchPrimary: string;
  swatchAccent: string;
}

const EDITIONS: MagazineEditionMeta[] = [
  {
    id: 'Complete_Version_Parchment_Terracotta',
    title: 'Complete Edition (20 Pages) - Parchment & Terracotta',
    shortTitle: 'Complete (20p) · Parchment & Terracotta',
    pageCount: 20,
    variant: 'complete',
    theme: 'parchment-terracotta',
    paletteLabel: 'Parchment & Terracotta',
    summary:
      'All five lineages with full motif decoders, Rasayana chemistry boxes, studio canvases, Parallel Canvases matrix, community pages, archives, and quiz.',
    pdfUrl: '/magazines/KalaKatha_Complete_Version_Parchment_Terracotta.pdf',
    pdfFileName: 'KalaKatha_Complete_Version_Parchment_Terracotta.pdf',
    swatchPrimary: '#FAF6EE',
    swatchAccent: '#B33925',
  },
  {
    id: 'Complete_Version_Kohl_Mustard',
    title: 'Complete Edition (20 Pages) - Kohl & Mustard',
    shortTitle: 'Complete (20p) · Kohl & Mustard',
    pageCount: 20,
    variant: 'complete',
    theme: 'kohl-mustard',
    paletteLabel: 'Kohl & Mustard',
    summary:
      'Deep kohl editorial pages with mustard gold accents and warm parchment inset panels for studio canvases, swatch tests, writing boxes, and QR codes.',
    pdfUrl: '/magazines/KalaKatha_Complete_Version_Kohl_Mustard.pdf',
    pdfFileName: 'KalaKatha_Complete_Version_Kohl_Mustard.pdf',
    swatchPrimary: '#0D0C0B',
    swatchAccent: '#EBB146',
  },
  {
    id: 'Compact_Version_Parchment_Terracotta',
    title: 'Compact Edition (8 Pages) - Parchment & Terracotta',
    shortTitle: 'Compact (8p) · Parchment & Terracotta',
    pageCount: 8,
    variant: 'compact',
    theme: 'parchment-terracotta',
    paletteLabel: 'Parchment & Terracotta',
    summary:
      'Saddle-stitch booklet featuring the subcontinental map, three hands-on studio pages, Kalamkari and Phad spotlights, quick matrix, and community studio.',
    pdfUrl: '/magazines/KalaKatha_Compact_Version_Parchment_Terracotta.pdf',
    pdfFileName: 'KalaKatha_Compact_Version_Parchment_Terracotta.pdf',
    swatchPrimary: '#FAF6EE',
    swatchAccent: '#B33925',
  },
  {
    id: 'Compact_Version_Kohl_Mustard',
    title: 'Compact Edition (8 Pages) - Kohl & Mustard',
    shortTitle: 'Compact (8p) · Kohl & Mustard',
    pageCount: 8,
    variant: 'compact',
    theme: 'kohl-mustard',
    paletteLabel: 'Kohl & Mustard',
    summary:
      'Compact 8-page booklet in deep kohl black and mustard gold with warm parchment studio insets for drawing, pigment testing, and reflections.',
    pdfUrl: '/magazines/KalaKatha_Compact_Version_Kohl_Mustard.pdf',
    pdfFileName: 'KalaKatha_Compact_Version_Kohl_Mustard.pdf',
    swatchPrimary: '#0D0C0B',
    swatchAccent: '#EBB146',
  },
];

// A4 at 96 CSS DPI: 210mm = 793.7px (~794px), 297mm = 1122.5px
const SINGLE_PAGE_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1122.5;
const SPREAD_GAP_PX = 24;
const SPREAD_TARGET_WIDTH_PX = SINGLE_PAGE_WIDTH_PX * 2 + SPREAD_GAP_PX; // 1612px

export const MagazinesReaderView: React.FC<MagazinesReaderViewProps> = ({
  isDark,
  onToggleTheme,
  onBack,
}) => {
  const [selectedEditionId, setSelectedEditionId] = useState<EditionId>(
    'Complete_Version_Parchment_Terracotta'
  );
  // Start open on large desktop screens (>= 1024px) and collapsed on mobile/tablet so pages are immediately readable
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [viewMode, setViewMode] = useState<'single' | 'spread'>('single');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [containerWidth, setContainerWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );
  const stageRef = useRef<HTMLDivElement | null>(null);

  const activeEdition = useMemo(
    () => EDITIONS.find((ed) => ed.id === selectedEditionId) || EDITIONS[0],
    [selectedEditionId]
  );

  // Build pages for the currently selected edition
  const allPages = useMemo(() => {
    if (activeEdition.variant === 'complete') {
      return buildAllCompleteMagazinePages(activeEdition.theme);
    }
    return buildAllCompactMagazinePages(activeEdition.theme);
  }, [activeEdition]);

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
        const nextWidth = entry.target instanceof HTMLElement ? entry.target.clientWidth : entry.contentRect.width;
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

  const totalSteps = viewMode === 'single' ? allPages.length : spreadGroups.length;
  const safeIndex = Math.min(currentIndex, Math.max(0, totalSteps - 1));

  const visiblePageIndices =
    viewMode === 'single'
      ? [safeIndex]
      : spreadGroups[safeIndex] || [0];

  const pageCounterLabel =
    visiblePageIndices.length === 2
      ? `Pages ${visiblePageIndices[0] + 1}-${visiblePageIndices[1] + 1} of ${allPages.length}`
      : `Page ${visiblePageIndices[0] + 1} of ${allPages.length}`;

  // Calculate exact target unscaled width and viewport-fit scale factor
  const targetWidth =
    viewMode === 'spread' ? SPREAD_TARGET_WIDTH_PX : SINGLE_PAGE_WIDTH_PX;
  const horizontalPadding = containerWidth < 768 ? 24 : 48;
  const availableWidth = Math.max(200, containerWidth - horizontalPadding);
  const scale = Math.min(1, availableWidth / targetWidth);
  const scaledBoundingWidth = targetWidth * scale;
  const scaledBoundingHeight = A4_HEIGHT_PX * scale;

  const editionThemeClass =
    activeEdition.variant === 'complete'
      ? activeEdition.theme === 'kohl-mustard'
        ? 'mag-root mag-theme-kohl-mustard'
        : 'mag-root mag-theme-parchment-terracotta'
      : activeEdition.theme === 'kohl-mustard'
      ? 'mag8-root mag8-theme-kohl-mustard'
      : 'mag8-root mag8-theme-parchment-terracotta';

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
        {/* Top Archival Reader Toolbar:
            Wraps cleanly across two neat rows on mobile (< 768px) so no buttons are hidden or pushed off-screen */}
        <header
          className={`sticky top-0 z-40 w-full border-b backdrop-blur-xl transition-colors ${
            isDark
              ? 'bg-[#141210]/95 border-[#2C2621] shadow-[0_4px_20px_rgba(0,0,0,0.6)]'
              : 'bg-[#FAF6EE]/95 border-[#E0D7C7] shadow-[0_2px_10px_rgba(24,21,19,0.06)]'
          }`}
        >
          <div className="max-w-full mx-auto px-2.5 sm:px-5 lg:px-8 py-2 flex flex-col md:flex-row md:flex-wrap md:items-center md:justify-between gap-2">
            {/* Row 1 on mobile (< 768px) / Left + Mode Group: Back to KalāKathā + Editions + Single/Spread Toggle */}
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

              {/* View Mode Toggle: Single / Spread (visible on all screen sizes, defaults to Single) */}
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

            {/* Row 2 on mobile (< 768px) / Right Group: Prev/Next Page X of Y + Download PDF + Print + Theme Toggle */}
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

              {/* Direct Download PDF + Print + Theme Toggle */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <a
                  href={activeEdition.pdfUrl}
                  download={activeEdition.pdfFileName}
                  onClick={(e) => {
                    if (
                      triggerNativeDownloadIfAvailable(
                        activeEdition.pdfUrl,
                        activeEdition.pdfFileName,
                        'application/pdf',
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

          {/* Auto-Collapsing Left Edition Drawer */}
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
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span
                          className={`font-mono text-[10px] font-bold uppercase tracking-wider ${
                            isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                          }`}
                        >
                          {ed.variant === 'complete' ? 'Complete · 20 Pages' : 'Compact · 8 Pages'}
                        </span>
                        <span className="inline-flex items-center gap-1 shrink-0" aria-hidden="true">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-current/30"
                            style={{ backgroundColor: ed.swatchPrimary }}
                          />
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-current/30"
                            style={{ backgroundColor: ed.swatchAccent }}
                          />
                        </span>
                      </div>

                      <div className="font-serif text-base leading-snug">{ed.title}</div>
                      <p className="text-xs opacity-75 leading-relaxed mt-1.5">{ed.summary}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Non-Overlapping Desktop Left-Edge Drawer Handle (visible on lg+ when drawer is collapsed;
              sits in its own flex column so it never overlaps or covers page text) */}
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

          {/* Main Responsive Reader Stage (measured by ResizeObserver) */}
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
                  Now Reading · {activeEdition.paletteLabel}
                </span>
                <h2 className="font-serif text-base sm:text-xl leading-tight break-words">
                  {activeEdition.title}
                </h2>
              </div>
              <span className="font-mono text-[10px] sm:text-[11px] opacity-70 uppercase tracking-wider shrink-0">
                A4 Archival Format · {viewMode === 'spread' ? 'Two-Page Spread' : 'Single Page'}
              </span>
            </div>

            {/* CRITICAL CSS BOUNDING BOX WRAPPER:
                Explicit scaled width & height centered with margin: 0 auto, and inner container scaled from top-left */}
            <div
              className="relative"
              style={{
                width: `${scaledBoundingWidth}px`,
                height: `${scaledBoundingHeight}px`,
                margin: '0 auto',
              }}
            >
              <div
                className={`mag-reader-scaled-frame ${editionThemeClass}`}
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
                {visiblePageIndices.map((pageIdx) => (
                  <React.Fragment key={`${activeEdition.id}-screen-${pageIdx}`}>
                    {allPages[pageIdx]}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Bottom Page Navigation Bar (Touch-Friendly on Mobile) */}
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
        <div className={editionThemeClass}>{allPages}</div>
      </div>
    </>
  );
};
