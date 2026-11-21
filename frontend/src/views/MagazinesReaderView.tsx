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

// A4 at 96 CSS DPI: 210mm = 793.70px, 297mm = 1122.52px
const A4_WIDTH_PX = 793.7;
const A4_HEIGHT_PX = 1122.52;
const SPREAD_GAP_PX = 12;

export const MagazinesReaderView: React.FC<MagazinesReaderViewProps> = ({
  isDark,
  onToggleTheme,
  onBack,
}) => {
  const [selectedEditionId, setSelectedEditionId] = useState<EditionId>(
    'Complete_Version_Parchment_Terracotta'
  );
  // Drawer starts OPEN so the user can choose an edition immediately
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'single' | 'spread'>('single');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [stageWidth, setStageWidth] = useState<number>(1024);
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

  // Observe available stage width for dynamic A4 scaling (360px phones up to wide desktops)
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateWidth = () => {
      setStageWidth(el.clientWidth);
    };
    updateWidth();

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setStageWidth(entry.contentRect.width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Automatically keep Single Page active on smaller screens (< 900px)
  const canUseSpread = stageWidth >= 880;
  const effectiveViewMode: 'single' | 'spread' = canUseSpread ? viewMode : 'single';

  // Sync currentIndex safely when switching between single and spread
  const handleToggleViewMode = (nextMode: 'single' | 'spread') => {
    if (nextMode === effectiveViewMode) return;
    if (nextMode === 'spread') {
      // Find which spread group contains currentIndex
      const found = spreadGroups.findIndex((grp) => grp.includes(currentIndex));
      setCurrentIndex(found >= 0 ? found : 0);
    } else {
      // Map spread group index back to its first page index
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

  const totalSteps = effectiveViewMode === 'single' ? allPages.length : spreadGroups.length;
  const safeIndex = Math.min(currentIndex, Math.max(0, totalSteps - 1));

  const visiblePageIndices =
    effectiveViewMode === 'single'
      ? [safeIndex]
      : spreadGroups[safeIndex] || [0];

  const pageCounterLabel =
    visiblePageIndices.length === 2
      ? `Pages ${visiblePageIndices[0] + 1}-${visiblePageIndices[1] + 1} of ${allPages.length}`
      : `Page ${visiblePageIndices[0] + 1} of ${allPages.length}`;

  // Calculate exact responsive scale factor so A4 page(s) fit cleanly with zero horizontal overflow
  const horizontalPad = stageWidth < 640 ? 24 : 56;
  const availableWidth = Math.max(280, stageWidth - horizontalPad);
  const naturalContentWidth =
    visiblePageIndices.length === 2 ? A4_WIDTH_PX * 2 + SPREAD_GAP_PX : A4_WIDTH_PX;
  const scaleFactor = Math.min(1, availableWidth / naturalContentWidth);
  const scaledWidth = naturalContentWidth * scaleFactor;
  const scaledHeight = A4_HEIGHT_PX * scaleFactor;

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
        {/* Top Archival Reader Toolbar */}
        <header
          className={`sticky top-0 z-40 w-full border-b backdrop-blur-xl transition-colors ${
            isDark
              ? 'bg-[#141210]/95 border-[#2C2621] shadow-[0_4px_20px_rgba(0,0,0,0.6)]'
              : 'bg-[#FAF6EE]/95 border-[#E0D7C7] shadow-[0_2px_10px_rgba(24,21,19,0.06)]'
          }`}
        >
          <div className="max-w-full mx-auto px-3 sm:px-5 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
            {/* Left Group: Back Button + Editions Drawer Toggle + Brand */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={onBack}
                className={`inline-flex min-h-10 items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shrink-0 ${
                  isDark
                    ? 'bg-[#1B1815] border-[#332C25] text-[#EDE5D8] hover:border-[#EBB146] hover:text-[#EBB146]'
                    : 'bg-[#F4EFE5] border-[#D8CBB8] text-[#181513] hover:border-[#B33925] hover:text-[#B33925]'
                }`}
              >
                <ArrowLeft size={14} monochrome />
                <span className="hidden xs:inline sm:inline">Back to KalāKathā</span>
                <span className="sm:hidden">Back</span>
              </button>

              <button
                type="button"
                onClick={() => setIsDrawerOpen((prev) => !prev)}
                aria-expanded={isDrawerOpen}
                aria-label="Toggle magazine editions drawer"
                className={`inline-flex min-h-10 items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer shrink-0 ${
                  isDrawerOpen
                    ? isDark
                      ? 'bg-[#EBB146] border-[#EBB146] text-[#181513]'
                      : 'bg-[#B33925] border-[#B33925] text-[#FAF6EE]'
                    : isDark
                    ? 'bg-[#1B1815] border-[#332C25] text-[#EDE5D8] hover:border-[#EBB146]'
                    : 'bg-[#FDFBF7] border-[#D8CBB8] text-[#181513] hover:border-[#B33925]'
                }`}
              >
                <Menu size={14} monochrome />
                <span>Editions</span>
              </button>

              <div className="hidden xl:flex items-center gap-2.5 pl-3 border-l border-current/15 min-w-0">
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

            {/* Center Group: Page Navigation & View Mode Toggle */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* Prev / Page Counter / Next */}
              <div
                className={`inline-flex items-center rounded-lg border p-0.5 ${
                  isDark ? 'bg-[#181512] border-[#332C25]' : 'bg-[#F4EFE5] border-[#D8CBB8]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setCurrentIndex(Math.max(0, safeIndex - 1))}
                  disabled={safeIndex === 0}
                  aria-label="Previous page"
                  className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-md px-2 text-xs font-semibold transition-colors disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed hover:bg-current/10"
                >
                  <ChevronLeft size={16} monochrome />
                </button>
                <span className="px-2.5 font-mono text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                  {pageCounterLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentIndex(Math.min(totalSteps - 1, safeIndex + 1))}
                  disabled={safeIndex >= totalSteps - 1}
                  aria-label="Next page"
                  className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-md px-2 text-xs font-semibold transition-colors disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed hover:bg-current/10"
                >
                  <ChevronRight size={16} monochrome />
                </button>
              </div>

              {/* View Mode Toggle (Single Page / Two-Page Spread on wider screens) */}
              {canUseSpread && (
                <div
                  className={`inline-flex rounded-lg border overflow-hidden ${
                    isDark ? 'border-[#332C25]' : 'border-[#D8CBB8]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleToggleViewMode('single')}
                    className={`inline-flex min-h-10 items-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                      effectiveViewMode === 'single'
                        ? isDark
                          ? 'bg-[#EBB146] text-[#181513]'
                          : 'bg-[#B33925] text-[#FAF6EE]'
                        : isDark
                        ? 'bg-[#181512] text-[#EDE5D8] hover:bg-[#231F1B]'
                        : 'bg-[#FDFBF7] text-[#181513] hover:bg-[#EFE8DA]'
                    }`}
                  >
                    <ParchmentFolio size={14} monochrome />
                    <span className="hidden md:inline">Single Page</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleViewMode('spread')}
                    className={`inline-flex min-h-10 items-center gap-1.5 px-3 py-2 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                      effectiveViewMode === 'spread'
                        ? isDark
                          ? 'bg-[#EBB146] text-[#181513]'
                          : 'bg-[#B33925] text-[#FAF6EE]'
                        : isDark
                        ? 'bg-[#181512] text-[#EDE5D8] hover:bg-[#231F1B]'
                        : 'bg-[#FDFBF7] text-[#181513] hover:bg-[#EFE8DA]'
                    }`}
                  >
                    <Layers size={14} monochrome />
                    <span className="hidden md:inline">Two-Page Spread</span>
                  </button>
                </div>
              )}
            </div>

            {/* Right Group: Direct Download PDF + Print + Theme Toggle */}
            <div className="flex items-center gap-2">
              <a
                href={activeEdition.pdfUrl}
                download={activeEdition.pdfFileName}
                className={`inline-flex min-h-10 items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors shadow-sm ${
                  isDark
                    ? 'bg-[#EBB146] text-[#181513] hover:bg-[#D9A136]'
                    : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#962D1C]'
                }`}
              >
                <Download size={14} monochrome />
                <span>Download PDF</span>
              </a>

              <button
                type="button"
                onClick={() => window.print()}
                className={`inline-flex min-h-10 items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-[#1B1815] border-[#332C25] text-[#EDE5D8] hover:border-[#EBB146] hover:text-[#EBB146]'
                    : 'bg-[#FDFBF7] border-[#D8CBB8] text-[#181513] hover:border-[#B33925] hover:text-[#B33925]'
                }`}
              >
                <TalapatraScroll size={14} monochrome />
                <span>Print</span>
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className={`inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-[#1B1815] border-[#332C25] text-[#EBB146] hover:border-[#EBB146]'
                    : 'bg-[#FDFBF7] border-[#D8CBB8] text-[#181513] hover:border-[#B33925]'
                }`}
              >
                {isDark ? <Sun size={16} monochrome /> : <Moon size={16} monochrome />}
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace: Auto-Collapsing Left Drawer + Full-Width Scaled Reader Stage */}
        <div className="relative flex-1 flex min-h-0 w-full">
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
            <div className="p-4 sm:p-5 flex flex-col gap-4 min-w-[280px]">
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

          {/* Compact Pinned Left-Edge Drawer Toggle (visible whenever drawer is collapsed) */}
          {!isDrawerOpen && (
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              aria-label="Open magazine editions drawer"
              className={`fixed left-0 top-1/2 -translate-y-1/2 z-30 flex items-center gap-1.5 pl-2 pr-2.5 py-3 rounded-r-xl border border-l-0 shadow-lg transition-all cursor-pointer ${
                isDark
                  ? 'bg-[#181512]/95 border-[#EBB146]/50 text-[#EBB146] hover:bg-[#231F1A]'
                  : 'bg-[#FAF6EE]/95 border-[#B33925]/40 text-[#B33925] hover:bg-[#F2EAE0]'
              }`}
            >
              <ChevronRight size={16} monochrome />
              <span className="hidden sm:inline font-mono text-[10px] font-bold uppercase tracking-widest [writing-mode:vertical-rl] rotate-180">
                Editions
              </span>
            </button>
          )}

          {/* Main Responsive Reader Stage */}
          <main
            ref={stageRef}
            className="flex-1 min-w-0 flex flex-col items-center py-5 sm:py-8 px-3 sm:px-6"
          >
            {/* Active Edition Subheader Pill */}
            <div className="w-full max-w-4xl flex flex-wrap items-center justify-between gap-2 mb-4 px-1">
              <div>
                <span
                  className={`font-mono text-[10px] font-bold uppercase tracking-widest block ${
                    isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                  }`}
                >
                  Now Reading · {activeEdition.paletteLabel}
                </span>
                <h2 className="font-serif text-lg sm:text-xl leading-tight">
                  {activeEdition.title}
                </h2>
              </div>
              <span className="font-mono text-[11px] opacity-70 uppercase tracking-wider">
                A4 Archival Format
              </span>
            </div>

            {/* Dynamically Scaled A4 Canvas Wrapper (Zero Horizontal Overflow) */}
            <div
              className="relative flex items-start justify-center overflow-hidden"
              style={{
                width: `${scaledWidth}px`,
                height: `${scaledHeight}px`,
              }}
            >
              <div
                className={`mag-reader-scaled-frame ${editionThemeClass}`}
                style={{
                  backgroundColor: 'transparent',
                  minHeight: 0,
                  width: `${naturalContentWidth}px`,
                  height: `${A4_HEIGHT_PX}px`,
                  transform: `scale(${scaleFactor})`,
                  transformOrigin: 'top left',
                  display: 'flex',
                  flexDirection: 'row',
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
            <div className="mt-5 sm:mt-6 flex items-center justify-center gap-3 flex-wrap">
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
