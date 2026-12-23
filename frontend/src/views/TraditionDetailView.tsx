import React, { useState, useEffect, useRef } from 'react';
import { useUser } from '../context/UserContext';
import { TraditionData, GalleryItem, MotifHotspot } from '../types';
import {
  ArrowLeft,
  Check,
  CheckCircle,
  XCircle,
  ResetBatch,
  CopperSeal,
  SpotlightRosette,
  TerritorialPin,
  OralChant,
  KalamNib,
  RitualFlame,
  ZoomIn,
  CloseX,
  Copy,
} from '../components/ArchivalIcons';
import { CertificateModal } from '../components/CertificateModal';
import { getScoreTier } from '../data/certificateData';

interface TraditionDetailViewProps {
  tradition: TraditionData;
  onNavigateHome: () => void;
  isDark: boolean;
  userName?: string;
  onNavigateToLineage?: () => void;
}

const GalleryCardImage: React.FC<{
  src: string;
  alt: string;
  isDark: boolean;
}> = ({ src, alt, isDark }) => {
  return (
    <div
      className={`w-full h-56 rounded-xl overflow-hidden mb-4 relative border bg-stone-100 dark:bg-stone-900 ${
        isDark ? 'border-[#2C2621]' : 'border-[#E0D7C7]'
      }`}
    >
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500 block"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center pointer-events-none">
        <span className="opacity-0 group-hover:opacity-100 px-3 py-1.5 rounded-full text-xs font-semibold bg-black/75 text-white backdrop-blur-md transition-opacity flex items-center gap-1.5 shadow-lg">
          <ZoomIn size={13} />
          <span>Inspect Artwork</span>
        </span>
      </div>
    </div>
  );
};

export const TraditionDetailView: React.FC<TraditionDetailViewProps> = ({
  tradition,
  onNavigateHome,
  isDark,
  userName,
  onNavigateToLineage,
}) => {
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);
  // Selected Hotspot for Motif Explorer
  const [selectedHotspot, setSelectedHotspot] = useState<MotifHotspot>(() => {
    const initial = tradition.hotspots[0];
    return initial;
  });

  const { currentUser, exploreMotif, completeQuiz } = useUser();

  // Discovered Motifs state: strictly driven by active user's authenticated profile
  const [discoveredMotifs, setDiscoveredMotifs] = useState<string[]>(() => {
    if (currentUser?.motifsExplored) {
      return currentUser.motifsExplored;
    }
    try {
      const saved = localStorage.getItem('kalakatha_discovered_motifs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Keep discovered motifs in sync whenever active user's motifsExplored changes
  useEffect(() => {
    if (currentUser?.motifsExplored) {
      setDiscoveredMotifs(currentUser.motifsExplored);
    } else if (!currentUser) {
      setDiscoveredMotifs([]);
    }
  }, [currentUser?.motifsExplored, currentUser]);

  // Selected Gallery Artwork for Modal Inspection
  const [selectedArtwork, setSelectedArtwork] = useState<GalleryItem | null>(null);

  // 5-Question Quiz State
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState<boolean>(false);
  const [copiedMilestone, setCopiedMilestone] = useState<boolean>(false);
  const quizResultRecordedRef = useRef(false);
  const copiedMilestoneTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copiedMilestoneTimerRef.current !== null) {
        window.clearTimeout(copiedMilestoneTimerRef.current);
      }
    };
  }, []);

  // Select hotspot and track telemetry
  const handleSelectHotspot = (hotspot: MotifHotspot) => {
    setSelectedHotspot(hotspot);
    const isAlreadyDiscovered = discoveredMotifs.includes(hotspot.id);
    if (!isAlreadyDiscovered) {
      setDiscoveredMotifs((prev) => Array.from(new Set([...prev, hotspot.id])));
      exploreMotif?.(hotspot.id);
    }
  };

  const totalCount = tradition.hotspots.length;
  const discoveredCount = tradition.hotspots.filter((h) =>
    discoveredMotifs.includes(h.id)
  ).length;

  // Inspect artwork
  const handleSelectArtwork = (artwork: GalleryItem) => {
    setSelectedArtwork(artwork);
  };

  // Calculate Quiz Score from authentic tradition data
  const totalQuestions = tradition.quiz.length;
  const answeredCount = Object.keys(quizAnswers).length;
  const correctCount = Object.entries(quizAnswers).reduce((acc, [qIdx, ansIdx]) => {
    const q = tradition.quiz[Number(qIdx)];
    return q && q.correctIndex === ansIdx ? acc + 1 : acc;
  }, 0);
  const scorePercent = Math.round((correctCount / totalQuestions) * 100);
  const passedBenchmark = scorePercent >= 80;

  const currentQ = tradition.quiz[currentQuestionIdx];

  const handleSelectQuizOption = (optIdx: number) => {
    if (optIdx < 0 || optIdx >= currentQ.options.length) return;
    if (quizAnswers[currentQuestionIdx] !== undefined) return;
    const nextAnswers = { ...quizAnswers, [currentQuestionIdx]: optIdx };
    setQuizAnswers(nextAnswers);
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setCurrentQuestionIdx(0);
    setShowResults(false);
    setCopiedMilestone(false);
    quizResultRecordedRef.current = false;
  };

  const handleEndQuiz = () => {
    if (answeredCount !== totalQuestions) return;
    setShowResults(true);
    if (quizResultRecordedRef.current) return;
    quizResultRecordedRef.current = true;
    void completeQuiz(tradition.key, correctCount, totalQuestions);
  };

  const handleCopyMilestone = async () => {
    const summary = `KalāKathā Mastery Quiz Achieved: ${tradition.name}! Score: ${scorePercent}% (${correctCount}/${totalQuestions} Correct). Certified knowledge in material culture and indigenous lineages.`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedMilestone(true);
      if (copiedMilestoneTimerRef.current !== null) {
        window.clearTimeout(copiedMilestoneTimerRef.current);
      }
      copiedMilestoneTimerRef.current = window.setTimeout(() => {
        setCopiedMilestone(false);
        copiedMilestoneTimerRef.current = null;
      }, 3000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="w-full max-w-full overflow-x-hidden pt-6 sm:pt-8 pb-12 md:pb-16">
      <div className="max-w-340 mx-auto px-4 sm:px-6 md:px-8 lg:px-12 space-y-16">
        {/* ============================================================ */}
        {/* 1. HEADER & OVERVIEW                                         */}
        {/* Breadcrumb, Tradition Title, 1-sentence cultural summary     */}
        {/* ============================================================ */}
        <section className="space-y-4">
          {/* Breadcrumb Navigation */}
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

          {/* Region Lockup & GI Badge */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2 py-0.5 sm:px-3 sm:py-1 rounded text-[11px] sm:text-xs font-mono font-semibold uppercase tracking-wider ${
                  isDark
                    ? 'bg-[#EBB146]/15 text-[#EBB146] border border-[#EBB146]/30'
                    : 'bg-[#B33925]/10 text-[#B33925] border border-[#B33925]/25'
                }`}
              >
                {tradition.giStatus}
              </span>
              <span className="text-[11px] sm:text-xs uppercase tracking-widest font-medium opacity-70">
                {tradition.zone}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs opacity-75">
              <TerritorialPin size={14} className={isDark ? 'text-[#EBB146]' : 'text-[#B33925]'} />
              <span>{tradition.state}</span>
            </div>
          </div>

          {/* Title & Summary */}
          <div>
            <h1
              className={`font-serif text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight mt-1 scroll-mt-24 ${
                isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
              }`}
            >
              {tradition.name}
            </h1>
            {tradition.key === 'kalamkari' && (
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 sm:px-3.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-mono font-semibold tracking-wide border shadow-xs break-words ${
                    isDark
                      ? 'bg-[#181614] text-[#f5f0eb] border-[#EBB146]/45'
                      : 'bg-[#FAF6EE] text-[#2c221e] border-[#B33925]/35'
                  }`}
                >
                  Srikalahasti (Freehand Bamboo Kalam)
                </span>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 sm:px-3.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-mono font-semibold tracking-wide border shadow-xs break-words ${
                    isDark
                      ? 'bg-[#181614] text-[#f5f0eb] border-[#EBB146]/45'
                      : 'bg-[#FAF6EE] text-[#2c221e] border-[#B33925]/35'
                  }`}
                >
                  Machilipatnam (Carved Teak Block-Printing)
                </span>
              </div>
            )}
            <p
              className={`text-base sm:text-lg max-w-4xl mt-3 font-serif italic leading-relaxed ${
                isDark ? 'text-[#f5f0eb]' : 'text-[#2c221e]'
              }`}
            >
              {tradition.summary}
            </p>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 2. VISUAL GALLERY (6 to 8 artworks)                          */}
        {/* ============================================================ */}
        <section className="space-y-6">
          <div className="flex items-center justify-between border-b pb-3 border-current/10">
            <div>
              <span
                className={`text-xs uppercase tracking-widest font-bold block ${
                  isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
                }`}
              >
                Archival Folio Collection
              </span>
              <h2
                className={`font-serif text-2xl sm:text-3xl font-normal mt-0.5 scroll-mt-24 ${
                  isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
                }`}
              >
                Visual Gallery ({tradition.gallery.length} Artworks)
              </h2>
            </div>
            <span className="text-xs text-current/60 hidden sm:inline">
              Click any artwork to inspect palette & medium
            </span>
          </div>

          {/* Responsive Gallery Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {tradition.gallery.map((artwork) => (
              <div
                key={artwork.id}
                onClick={() => handleSelectArtwork(artwork)}
                className={`rounded-2xl border overflow-hidden p-4 cursor-pointer group transition-all duration-300 hover:-translate-y-1 shadow-sm flex flex-col justify-between ${
                  isDark
                    ? 'bg-[#181614] border-[#2C2621] hover:border-[#EBB146]/50 hover:bg-[#1E1B18]'
                    : 'bg-[#FAF6EE] border-[#E0D7C7] hover:border-[#B33925]/40 hover:bg-[#FDFBF7]'
                }`}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && handleSelectArtwork(artwork)}
              >
                <div>
                  <GalleryCardImage src={artwork.imageUrl} alt={artwork.title} isDark={isDark} />

                  <span
                    className={`text-[10px] uppercase tracking-wider font-semibold block mb-1 ${
                      isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
                    }`}
                  >
                    {artwork.periodOrStyle}
                  </span>
                  <h3
                    className={`font-serif text-xl font-normal leading-snug mb-1.5 ${
                      isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
                    }`}
                  >
                    {artwork.title}
                  </h3>
                  <p className="text-xs text-current/75 line-clamp-2 leading-relaxed">
                    {artwork.description}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-current/10 flex items-center justify-between text-[11px] text-current/60">
                  <span className="line-clamp-1">{artwork.medium}</span>
                  {/* Swatches */}
                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    {artwork.palette.map((hex, i) => (
                      <span
                        key={i}
                        className="w-3 h-3 rounded-full border border-black/20 inline-block"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 3. TRADITION CONTEXT, SUBSTRATE & TOOLS                      */}
        {/* 3 Cards: Sacred Purpose, Oral & Music, Indigenous Tools      */}
        {/* ============================================================ */}
        <section className="space-y-6">
          <div className="border-b pb-3 border-current/10">
            <span
              className={`text-xs uppercase tracking-widest font-bold block ${
                isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
              }`}
            >
              Context &amp; Material Culture
            </span>
            <h2
              className={`font-serif text-2xl sm:text-3xl font-normal mt-0.5 scroll-mt-24 ${
                isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
              }`}
            >
              Tradition Context, Substrate & Tools
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {/* Card 1: Sacred Purpose */}
            <div
              className={`w-full min-w-0 p-5 sm:p-7 rounded-2xl border shadow-sm flex flex-col justify-between ${
                isDark
                  ? 'bg-[#181614] border-[#2C2621]'
                  : 'bg-[#FAF6EE] border-[#E0D7C7]'
              }`}
            >
              <div>
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center mb-4 ${
                    isDark
                      ? 'bg-[#EBB146]/15 text-[#EBB146]'
                      : 'bg-[#B33925]/10 text-[#B33925]'
                  }`}
                >
                  <RitualFlame size={20} />
                </div>
                <span className="text-[11px] uppercase tracking-wider font-semibold opacity-60 block mb-1">
                  Ritual Epistemology
                </span>
                <h3 className="font-serif text-2xl font-normal mb-3">
                  {tradition.sacredPurpose.title}
                </h3>
                <p className="text-sm text-current/80 leading-relaxed mb-4">
                  {tradition.sacredPurpose.description}
                </p>
              </div>
              <div
                className={`p-3 rounded-lg border text-xs leading-relaxed ${
                  isDark
                    ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]/80'
                    : 'bg-[#F4EFE5] border-[#E0D7C7] text-[#181513]/80'
                }`}
              >
                {tradition.sacredPurpose.details}
              </div>
            </div>

            {/* Card 2: Oral & Musical Heritage */}
            <div
              className={`w-full min-w-0 p-5 sm:p-7 rounded-2xl border shadow-sm flex flex-col justify-between ${
                isDark
                  ? 'bg-[#181614] border-[#2C2621]'
                  : 'bg-[#FAF6EE] border-[#E0D7C7]'
              }`}
            >
              <div>
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center mb-4 ${
                    isDark
                      ? 'bg-[#EBB146]/15 text-[#EBB146]'
                      : 'bg-[#B33925]/10 text-[#B33925]'
                  }`}
                >
                  <OralChant size={20} />
                </div>
                <span className="text-[11px] uppercase tracking-wider font-semibold opacity-60 block mb-1">
                  Living Orality
                </span>
                <h3 className="font-serif text-2xl font-normal mb-1">
                  {tradition.oralHeritage.title}
                </h3>
                <span
                  className={`text-xs font-serif italic block mb-3 ${
                    isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                  }`}
                >
                  Instruments: {tradition.oralHeritage.instrument}
                </span>
                <p className="text-sm text-current/80 leading-relaxed mb-4">
                  {tradition.oralHeritage.description}
                </p>
              </div>
              <div
                className={`p-3 rounded-lg border text-xs leading-relaxed ${
                  isDark
                    ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]/80'
                    : 'bg-[#F4EFE5] border-[#E0D7C7] text-[#181513]/80'
                }`}
              >
                <strong className="block font-sans uppercase text-[10px] tracking-wider mb-0.5 opacity-70">
                  Performance Liturgy:
                </strong>
                {tradition.oralHeritage.recitationTradition}
              </div>
            </div>

            {/* Card 3: Indigenous Tools & Material Craft */}
            <div
              className={`w-full min-w-0 p-5 sm:p-7 rounded-2xl border shadow-sm flex flex-col justify-between md:col-span-2 lg:col-span-1 ${
                isDark
                  ? 'bg-[#181614] border-[#2C2621]'
                  : 'bg-[#FAF6EE] border-[#E0D7C7]'
              }`}
            >
              <div>
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center mb-4 ${
                    isDark
                      ? 'bg-[#EBB146]/15 text-[#EBB146]'
                      : 'bg-[#B33925]/10 text-[#B33925]'
                  }`}
                >
                  <KalamNib size={20} />
                </div>
                <span className="text-[11px] uppercase tracking-wider font-semibold opacity-60 block mb-1">
                  Substrate & Chemistry
                </span>
                <h3 className="font-serif text-2xl font-normal mb-3">
                  {tradition.materialCraft.title}
                </h3>
                <div className="space-y-2.5 text-xs leading-relaxed text-current/80 mb-4">
                  <div>
                    <strong className="block font-sans uppercase text-[10px] tracking-wider opacity-70">
                      Canvas Substrate:
                    </strong>
                    <span>{tradition.materialCraft.canvasSubstrate}</span>
                  </div>
                  <div>
                    <strong className="block font-sans uppercase text-[10px] tracking-wider opacity-70">
                      Indigenous Stylus & Tools:
                    </strong>
                    <span>{tradition.materialCraft.tools}</span>
                  </div>
                </div>
              </div>
              <div
                className={`p-3 rounded-lg border text-xs leading-relaxed ${
                  isDark
                    ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]/80'
                    : 'bg-[#F4EFE5] border-[#E0D7C7] text-[#181513]/80'
                }`}
              >
                <strong className="block font-sans uppercase text-[10px] tracking-wider mb-0.5 opacity-70">
                  Binder & Organic Alchemy:
                </strong>
                {tradition.materialCraft.pigmentsAndBinders}
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 4. INTERACTIVE CLICK-TO-DECODE MOTIF EXPLORER                */}
        {/* Hotspot pins placed on key motifs                            */}
        {/* ============================================================ */}
        <section className="space-y-6">
          <div className="border-b pb-3 border-current/10">
            <span
              className={`text-xs uppercase tracking-widest font-bold block ${
                isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
              }`}
            >
              Visual Epistemology
            </span>
            <h2
              className={`font-serif text-2xl sm:text-3xl font-normal mt-0.5 scroll-mt-24 ${
                isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
              }`}
            >
              Click-to-Decode Motif Explorer
            </h2>
            <p className="text-xs sm:text-sm text-current/70 mt-1">
              Click the numbered visual hotspot pins on the canonical artwork to inspect its symbolic
              meaning and cultural cosmology.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Artwork Canvas with Hotspot Pins (7 Cols) */}
            <div
              className={`lg:col-span-7 rounded-2xl p-4 sm:p-5 border shadow-sm relative overflow-hidden ${
                isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#FAF6EE] border-[#E0D7C7]'
              }`}
            >
{/* Discovery Progress Counter */}
              <div className="flex items-center justify-between gap-4 mb-3">
                <span className="text-xs font-medium text-current/80">
                  Explored{' '}
                  <strong className={isDark ? 'text-[#EBB146]' : 'text-[#B33925]'}>
                    {discoveredCount}
                  </strong>{' '}
                  of <strong>{totalCount}</strong> motifs
                </span>
                <div className="w-28 sm:w-36 h-1.5 rounded-full overflow-hidden bg-current/10">
                  <div
                    className={`h-full transition-all duration-300 ${
                      discoveredCount === totalCount
                        ? 'bg-emerald-500'
                        : isDark
                        ? 'bg-[#EBB146]'
                        : 'bg-[#B33925]'
                    }`}
                    style={{
                      width: `${totalCount > 0 ? (discoveredCount / totalCount) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>

              <div
                className="relative w-full rounded-xl overflow-hidden border border-current/10 bg-black/5 select-none shadow-inner"
                style={{
                  aspectRatio:
                    tradition.key === 'gond'
                      ? '1280 / 1707'
                      : tradition.key === 'warli'
                      ? '1280 / 960'
                      : '1200 / 896',
                }}
              >
                <img
                  src={tradition.hotspotArtworkImage}
                  alt={tradition.name}
                  className="w-full h-full object-cover block select-none"
                  loading="eager"
                />

                {/* Hotspot Pins */}
                {tradition.hotspots.map((hotspot, idx) => {
                  const isSelected = selectedHotspot.id === hotspot.id;
                  const isDiscovered = discoveredMotifs.includes(hotspot.id);
                  return (
                    <button
                      key={hotspot.id}
                      onClick={() => handleSelectHotspot(hotspot)}
                      style={{
                        top: `clamp(4%, ${hotspot.pinY}%, 94%)`,
                        left: `clamp(4%, ${hotspot.pinX}%, 96%)`,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-xl transition-all duration-300 z-20 cursor-pointer ${
                        isDiscovered
                          ? isSelected
                            ? isDark
                              ? 'bg-emerald-950/95 text-emerald-400 border-2 border-emerald-500 scale-125 ring-4 ring-emerald-500/30 shadow-lg'
                              : 'bg-emerald-50/95 text-emerald-700 border-2 border-emerald-600 scale-125 ring-4 ring-emerald-500/30 shadow-lg'
                            : isDark
                            ? 'bg-[#181614]/90 text-emerald-400 border-2 border-emerald-500/60 hover:scale-110'
                            : 'bg-white/95 text-emerald-700 border-2 border-emerald-600/60 hover:scale-110'
                          : isSelected
                          ? isDark
                            ? 'bg-[#EBB146] text-[#0D0C0B] scale-125 ring-4 ring-[#EBB146]/50 shadow-[0_0_20px_#EBB146]'
                            : 'bg-[#B33925] text-white scale-125 ring-4 ring-[#B33925]/40 shadow-lg'
                          : isDark
                          ? 'bg-[#0D0C0B]/90 text-[#EDE5D8] border-2 border-[#EBB146] hover:scale-110'
                          : 'bg-white/95 text-[#181513] border-2 border-[#B33925] hover:scale-110'
                      }`}
                      aria-label={`Inspect motif ${idx + 1}: ${hotspot.name}${isDiscovered ? ' (Explored)' : ''}`}
                    >
                      {!isDiscovered && (
                        <span
                          className={`absolute inset-0 rounded-full animate-ping motion-reduce:animate-none opacity-45 pointer-events-none ${
                            isDark ? 'bg-[#EBB146]' : 'bg-[#B33925]'
                          }`}
                        />
                      )}
                      <span className="relative z-10 flex items-center justify-center">
                        {isDiscovered ? <Check size={14} strokeWidth={2.5} /> : idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Pin Switcher Buttons */}
              <div className="flex flex-wrap items-center gap-2 mt-4">
                <span className="text-xs uppercase tracking-wider font-semibold opacity-60 mr-1">
                  Select Motif:
                </span>
                {tradition.hotspots.map((hotspot, idx) => {
                  const isDiscovered = discoveredMotifs.includes(hotspot.id);
                  return (
                    <button
                      key={hotspot.id}
                      onClick={() => handleSelectHotspot(hotspot)}
                      type="button"
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all border inline-flex items-center gap-1.5 cursor-pointer ${
                        selectedHotspot.id === hotspot.id
                          ? isDark
                            ? 'bg-[#EBB146] text-[#0D0C0B] border-[#EBB146] shadow-sm'
                            : 'bg-[#B33925] text-[#FAF6EE] border-[#B33925] shadow-sm'
                          : isDiscovered
                          ? isDark
                            ? 'border-emerald-500/40 text-emerald-400/90 hover:bg-[#221F1C]'
                            : 'border-emerald-600/40 text-emerald-800 hover:bg-[#EAE2D4]'
                          : isDark
                          ? 'border-[#2C2621] text-[#EDE5D8]/70 hover:bg-[#221F1C]'
                          : 'border-[#E0D7C7] text-[#181513]/70 hover:bg-[#EAE2D4]'
                      }`}
                    >
                      {isDiscovered && <Check size={12} strokeWidth={2.5} />}
                      <span>
                        {idx + 1}. {hotspot.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Inspection Card (5 Cols) */}
            <div
              className={`lg:col-span-5 rounded-2xl p-6 sm:p-7 border shadow-md flex flex-col justify-between ${
                isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#FAF6EE] border-[#E0D7C7]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-current/10">
                  <span
                    className={`text-xs uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded ${
                      isDark
                        ? 'bg-[#EBB146]/10 text-[#EBB146]'
                        : 'bg-[#B33925]/10 text-[#B33925]'
                    }`}
                  >
                    Motif Decoded
                  </span>
                  <span className="text-xs text-current/60 font-mono">
                    Hotspot Pin Selected
                  </span>
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl font-normal mb-3">
                  {selectedHotspot.title}
                </h3>

                <div className="space-y-4 text-xs sm:text-sm">
                  <div>
                    <strong className="block font-sans uppercase text-[11px] tracking-wider opacity-70 mb-1">
                      Visual Symbolism & Structure:
                    </strong>
                    <p className="text-current/80 leading-relaxed">
                      {selectedHotspot.symbolism}
                    </p>
                  </div>

                  <div
                    className={`p-4 rounded-xl border leading-relaxed ${
                      isDark
                        ? 'bg-[#141210] border-[#2C2621]'
                        : 'bg-[#F4EFE5] border-[#E2DACD]'
                    }`}
                  >
                    <strong
                      className={`block font-sans uppercase text-[11px] tracking-wider mb-1 ${
                        isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                      }`}
                    >
                      Cultural Cosmology:
                    </strong>
                    <p className="font-serif italic text-sm">
                      "{selectedHotspot.cosmology}"
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-3 border-t border-current/10 flex items-center justify-between text-xs text-current/60">
                <span>Tradition: {tradition.name}</span>
                <span>{tradition.zone}</span>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 5. 5-QUESTION INTERACTIVE MASTERY QUIZ                       */}
        {/* Dedicated to this specific tradition                         */}
        {/* ============================================================ */}
        <section className="space-y-6">
          <div className="border-b pb-3 border-current/10">
            <span
              className={`text-xs uppercase tracking-widest font-bold block ${
                isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
              }`}
            >
              Knowledge Verification
            </span>
            <h2
              className={`font-serif text-2xl sm:text-3xl font-normal mt-0.5 scroll-mt-24 ${
                isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
              }`}
            >
              5-Question {tradition.name} Mastery Quiz
            </h2>
          </div>

          <div
            className={`rounded-2xl border p-6 sm:p-8 space-y-6 shadow-sm ${
              isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#FAF6EE] border-[#E0D7C7]'
            }`}
          >
            {/* Scoreboard Ribbon */}
            <div
              className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                isDark ? 'bg-[#141210] border-[#2C2621]' : 'bg-[#F4EFE5] border-[#E2DACD]'
              }`}
            >
              <div>
                <span className="text-xs uppercase tracking-wider text-current/60 font-semibold block mb-0.5">
                  Dynamic Mastery Score
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-3xl font-normal">{scorePercent}%</span>
                  <span className="text-xs text-current/70">
                    ({correctCount} / {totalQuestions} answered correctly)
                  </span>
                </div>
              </div>

              <div className="flex items-center flex-wrap gap-2.5">
                <div
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-2 border ${
                    passedBenchmark
                      ? isDark
                        ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      : isDark
                      ? 'bg-[#1F1C19] text-[#EDE5D8]/70 border-[#2C2621]'
                      : 'bg-[#F2ECE1] text-[#181513]/70 border-[#E0D7C7]'
                  }`}
                >
                  <CopperSeal size={16} />
                  <span>
                    {passedBenchmark
                      ? '80% Benchmark Achieved'
                      : 'Target Benchmark: 80%'}
                  </span>
                </div>

                {answeredCount === totalQuestions && !showResults && (
                  <button
                    onClick={handleEndQuiz}
                    type="button"
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                      isDark
                        ? 'bg-[#EBB146]/15 border-[#EBB146]/40 text-[#EBB146] hover:bg-[#EBB146]/25'
                        : 'bg-[#B33925]/10 border-[#B33925]/30 text-[#B33925] hover:bg-[#B33925]/20'
                    }`}
                  >
                    View Score
                  </button>
                )}

                {showResults && (
                  <button
                    onClick={() => setShowResults(false)}
                    type="button"
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                      isDark
                        ? 'border-[#2C2621] text-[#EDE5D8] hover:bg-[#2C2621]'
                        : 'border-[#E0D7C7] text-[#181513] hover:bg-[#EAE2D4]'
                    }`}
                  >
                    Review Questions
                  </button>
                )}

                <button
                  onClick={handleResetQuiz}
                  type="button"
                  className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                    isDark
                      ? 'hover:bg-[#2C2621] border-[#2C2621] text-[#EDE5D8]'
                      : 'hover:bg-[#EAE2D4] border-[#E0D7C7] text-[#181513]'
                  }`}
                  title="Retake Quiz"
                  aria-label="Retake Quiz"
                >
                  <ResetBatch size={15} />
                </button>
              </div>
            </div>

            {/* RESULTS VIEW */}
            {showResults ? (
              <div className="space-y-8 animate-fade-in">
                {/* Visual Circular Score Card */}
                <div
                  className={`p-6 sm:p-8 rounded-xl border flex flex-col md:flex-row items-center gap-6 sm:gap-8 ${
                    isDark ? 'bg-[#141210] border-[#2C2621]' : 'bg-[#F4EFE5] border-[#E2DACD]'
                  }`}
                >
                  {/* SVG Donut / Circle Chart */}
                  <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
                    <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 120 120">
                      {/* Background Track Circle */}
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        stroke="currentColor"
                        strokeWidth="10"
                        fill="transparent"
                        className={isDark ? 'text-[#2C2621]' : 'text-[#E2DACD]'}
                      />
                      {/* Foreground Progress Circle */}
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        stroke={
                          scorePercent >= 80
                            ? '#10B981'
                            : scorePercent >= 60
                            ? '#EBB146'
                            : '#E05A47'
                        }
                        strokeWidth="10"
                        strokeDasharray={314.16}
                        strokeDashoffset={314.16 - (314.16 * scorePercent) / 100}
                        strokeLinecap="round"
                        fill="transparent"
                        className="transition-all duration-1000 ease-out"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span className="text-3xl font-serif font-normal tracking-tight">{scorePercent}%</span>
                      <span className="text-[10px] uppercase font-mono tracking-wider opacity-70">
                        {correctCount}/{totalQuestions} Correct
                      </span>
                    </div>
                  </div>

                  {/* Summary Text & Benchmark Status */}
                  <div className="space-y-3 grow text-center md:text-left">
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                          passedBenchmark
                            ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-500 border-amber-500/30'
                        }`}
                      >
                        {passedBenchmark
                          ? '80% Benchmark Achieved'
                          : `Benchmark: 80% (${Math.max(0, Math.ceil(totalQuestions * 0.8) - correctCount)} more needed)`}
                      </span>
                      <span className="text-xs font-mono uppercase tracking-wider opacity-60">
                        {correctCount} Correct • {totalQuestions - correctCount} Incorrect
                      </span>
                    </div>

                    <h3 className="font-serif text-2xl sm:text-3xl font-normal">
                      {scorePercent === 100
                        ? `Master Scholar of ${tradition.name}!`
                        : scorePercent >= 80
                        ? `Certified Knowledge of ${tradition.name}`
                        : scorePercent >= 60
                        ? `Solid Foundations in ${tradition.name}`
                        : `Apprentice Explorer of ${tradition.name}`}
                    </h3>

                    <p className="text-sm text-current/80 leading-relaxed max-w-xl">
                      {scorePercent >= 80
                        ? `Congratulations! You have demonstrated exceptional mastery over the material culture, cosmological symbolism, and master lineages of ${tradition.name}.`
                        : `You have made an insightful start. Explore the motif decoder, masterworks, and material chemistry to master the complete cultural canon of ${tradition.name}.`}
                    </p>

                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-2">
                      <button
                        onClick={handleResetQuiz}
                        type="button"
                        className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                          isDark
                            ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90'
                            : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90'
                        }`}
                      >
                        <ResetBatch size={14} />
                        <span>Retake Quiz</span>
                      </button>

                      {getScoreTier(correctCount, totalQuestions) && (
                        <button
                          onClick={() => setIsCertificateOpen(true)}
                          type="button"
                          className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
                            isDark
                              ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90'
                              : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90'
                          }`}
                        >
                          <CopperSeal size={14} monochrome={!isDark} />
                          <span>View Certificate</span>
                        </button>
                      )}

                      <button
                        onClick={handleCopyMilestone}
                        type="button"
                        className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider border flex items-center gap-2 transition-colors cursor-pointer ${
                          isDark
                            ? 'border-[#2C2621] text-[#EDE5D8] hover:bg-[#2C2621]'
                            : 'border-[#E0D7C7] text-[#181513] hover:bg-[#EAE2D4]'
                        }`}
                      >
                        {copiedMilestone ? (
                          <>
                            <Check size={14} className="text-emerald-500" />
                            <span>Milestone Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy size={14} />
                            <span>Copy Milestone</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => setShowResults(false)}
                        type="button"
                        className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                          isDark
                            ? 'border-[#2C2621] text-[#EDE5D8] hover:bg-[#2C2621]'
                            : 'border-[#E0D7C7] text-[#181513] hover:bg-[#EAE2D4]'
                        }`}
                      >
                        Review Interactively
                      </button>
                    </div>
                  </div>
                </div>

                {/* Detailed Question Diagnostic Breakdown */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-2 border-current/10">
                    <h4 className="font-serif text-xl font-normal">
                      Detailed Response Breakdown
                    </h4>
                    <span className="text-xs uppercase tracking-wider opacity-60">
                      All {totalQuestions} Questions Evaluated
                    </span>
                  </div>

                  <div className="space-y-4">
                    {tradition.quiz.map((q, qIdx) => {
                      const ans = quizAnswers[qIdx];
                      const isAnswered = ans !== undefined;
                      const isCorrect = ans === q.correctIndex;

                      return (
                        <div
                          key={q.id}
                          className={`p-5 rounded-xl border space-y-3 transition-all ${
                            isCorrect
                              ? isDark
                                ? 'bg-emerald-950/20 border-emerald-800/60'
                                : 'bg-emerald-50/50 border-emerald-300'
                              : isAnswered
                              ? isDark
                                ? 'bg-rose-950/20 border-rose-800/60'
                                : 'bg-rose-50/50 border-rose-300'
                              : isDark
                              ? 'bg-[#141210] border-[#2C2621]'
                              : 'bg-[#F4EFE5] border-[#E2DACD]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-xs font-semibold uppercase tracking-wider opacity-70">
                              Question {qIdx + 1} of {totalQuestions}
                            </span>
                            {isCorrect ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                                <CheckCircle size={15} />
                                <span>Correct (+20%)</span>
                              </span>
                            ) : isAnswered ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-500 border border-rose-500/30">
                                <XCircle size={15} />
                                <span>Incorrect</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium opacity-50 bg-current/10 border border-current/20">
                                Unanswered
                              </span>
                            )}
                          </div>

                          <h5 className="font-serif text-lg font-normal leading-snug">
                            {q.question}
                          </h5>

                          {/* Cropped Motif View (Review Mode) */}
                          {q.motifCrop && (
                            <div className="relative w-full max-w-md h-52 mx-auto my-3 overflow-hidden rounded-lg border border-black/10 dark:border-white/10 bg-black/5 dark:bg-black/30">
                              <img
                                src={q.motifCrop.imageSrc}
                                alt="Cropped Motif View"
                                className="absolute top-1/2 left-1/2 max-w-none pointer-events-none select-none"
                                style={{
                                  width: '100%',
                                  height: 'auto',
                                  transform: `translate(-${q.motifCrop.x}%, -${q.motifCrop.y}%) scale(${q.motifCrop.zoom || 2.8})`,
                                  transformOrigin: `${q.motifCrop.x}% ${q.motifCrop.y}%`,
                                }}
                              />
                            </div>
                          )}

                          {/* Options Review */}
                          <div className="space-y-1.5 pt-1">
                            {q.options.map((opt, optIdx) => {
                              const isSelectedByUser = ans === optIdx;
                              const isCorrectOpt = optIdx === q.correctIndex;

                              let rowStyle = isDark ? 'text-current/60' : 'text-current/60';
                              if (isCorrectOpt) {
                                rowStyle = isDark
                                  ? 'text-emerald-300 font-semibold'
                                  : 'text-emerald-900 font-semibold';
                              } else if (isSelectedByUser && !isCorrectOpt) {
                                rowStyle = isDark
                                  ? 'text-rose-300 line-through'
                                  : 'text-rose-900 line-through';
                              }

                              return (
                                <div
                                  key={optIdx}
                                  className={`text-xs p-2 rounded flex items-center justify-between ${rowStyle} ${
                                    isCorrectOpt
                                      ? isDark ? 'bg-emerald-950/40' : 'bg-emerald-100/60'
                                      : isSelectedByUser
                                      ? isDark ? 'bg-rose-950/40' : 'bg-rose-100/60'
                                      : ''
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="opacity-70 font-mono">
                                      {String.fromCharCode(65 + optIdx)}.
                                    </span>
                                    <span>{opt}</span>
                                  </div>
                                  {isCorrectOpt && (
                                    <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-500 shrink-0 ml-2">
                                      Correct Lineage Answer
                                    </span>
                                  )}
                                  {isSelectedByUser && !isCorrectOpt && (
                                    <span className="text-[10px] uppercase font-bold tracking-wider text-rose-500 shrink-0 ml-2">
                                      Your Answer
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          {/* Lineage Clarification */}
                          <div
                            className={`p-3.5 rounded-lg border text-xs leading-relaxed ${
                              isDark
                                ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]/90'
                                : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]/90'
                            }`}
                          >
                            <div className="font-semibold uppercase tracking-wider text-[11px] mb-1 flex items-center gap-1.5 text-amber-500">
                              <SpotlightRosette size={14} />
                              <span>Lineage Clarification</span>
                            </div>
                            <p>{q.explanation}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              /* QUESTION BY QUESTION INTERACTIVE VIEW */
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs uppercase tracking-wider text-current/60 font-semibold">
                  <span>Question {currentQuestionIdx + 1} of {totalQuestions}</span>
                  <span className={isDark ? 'text-[#EBB146]' : 'text-[#B33925]'}>
                    {tradition.name}
                  </span>
                </div>

                <h4 className="font-serif text-xl sm:text-2xl font-normal leading-snug">
                  {currentQ.question}
                </h4>

                {/* Cropped Motif View (Visual Motif Identification) */}
                {currentQ.motifCrop && (
                  <div className="relative w-full max-w-md h-52 mx-auto my-3 overflow-hidden rounded-lg border border-black/10 dark:border-white/10 bg-black/5 dark:bg-black/30">
                    <img
                      src={currentQ.motifCrop.imageSrc}
                      alt="Cropped Motif View"
                      className="absolute top-1/2 left-1/2 max-w-none pointer-events-none select-none"
                      style={{
                        width: '100%',
                        height: 'auto',
                        transform: `translate(-${currentQ.motifCrop.x}%, -${currentQ.motifCrop.y}%) scale(${currentQ.motifCrop.zoom || 2.8})`,
                        transformOrigin: `${currentQ.motifCrop.x}% ${currentQ.motifCrop.y}%`,
                      }}
                    />
                  </div>
                )}

                {/* Options */}
                <div className="space-y-3">
                  {currentQ.options.map((option, optIdx) => {
                    const isSelected = quizAnswers[currentQuestionIdx] === optIdx;
                    const isAnswered = quizAnswers[currentQuestionIdx] !== undefined;
                    const isCorrect = optIdx === currentQ.correctIndex;

                    let optClass = isDark
                      ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8] hover:border-[#EBB146]/50'
                      : 'bg-[#F4EFE5] border-[#E2DACD] text-[#181513] hover:border-[#B33925]/40';

                    if (isAnswered) {
                      if (isCorrect) {
                        optClass = isDark
                          ? 'bg-emerald-950/40 border-emerald-600 text-emerald-200'
                          : 'bg-emerald-50 border-emerald-500 text-emerald-900 font-medium';
                      } else if (isSelected && !isCorrect) {
                        optClass = isDark
                          ? 'bg-rose-950/40 border-rose-600 text-rose-200'
                          : 'bg-rose-50 border-rose-400 text-rose-900';
                      } else {
                        optClass = isDark
                          ? 'bg-[#141210]/40 border-[#2C2621]/40 text-current/40'
                          : 'bg-[#F4EFE5]/40 border-[#E2DACD]/40 text-current/40';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        onClick={() => handleSelectQuizOption(optIdx)}
                        disabled={isAnswered}
                        type="button"
                        className={`w-full p-4 rounded-xl border text-left text-xs sm:text-sm transition-all flex items-start justify-between gap-3 cursor-pointer ${optClass}`}
                      >
                        <div className="flex items-start gap-3">
                          <span className="font-bold opacity-60">
                            {String.fromCharCode(65 + optIdx)}.
                          </span>
                          <span>{option}</span>
                        </div>
                        {isAnswered && isCorrect && (
                          <CheckCircle size={18} className="text-emerald-500 shrink-0 mt-0.5" />
                        )}
                        {isAnswered && isSelected && !isCorrect && (
                          <XCircle size={18} className="text-rose-500 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Instant Educational Feedback */}
                {quizAnswers[currentQuestionIdx] !== undefined && (
                  <div
                    className={`p-4 rounded-xl border text-xs leading-relaxed ${
                      quizAnswers[currentQuestionIdx] === currentQ.correctIndex
                        ? isDark
                          ? 'bg-emerald-950/20 border-emerald-800 text-emerald-200'
                          : 'bg-emerald-50/70 border-emerald-300 text-emerald-900'
                        : isDark
                        ? 'bg-[#141210] border-[#2C2621] text-current/80'
                        : 'bg-[#F4EFE5] border-[#E2DACD] text-current/80'
                    }`}
                  >
                    <div className="font-semibold uppercase tracking-wider text-[11px] mb-1 flex items-center gap-1.5">
                      <SpotlightRosette size={14} />
                      <span>
                        {quizAnswers[currentQuestionIdx] === currentQ.correctIndex
                          ? 'Accurate Lineage Knowledge'
                          : 'Lineage Clarification'}
                      </span>
                    </div>
                    <p>{currentQ.explanation}</p>
                  </div>
                )}

                {/* Question Navigation Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-4 border-t border-current/10">
                  <button
                    onClick={() => setCurrentQuestionIdx(Math.max(0, currentQuestionIdx - 1))}
                    disabled={currentQuestionIdx === 0}
                    type="button"
                    className="px-3 py-2 rounded text-xs font-semibold uppercase tracking-wider disabled:opacity-30 border border-current/15 transition-opacity cursor-pointer"
                  >
                    &larr; Previous
                  </button>

                  <div className="flex items-center gap-1.5">
                    {tradition.quiz.map((_, dotIdx) => (
                      <button
                        key={dotIdx}
                        onClick={() => setCurrentQuestionIdx(dotIdx)}
                        className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                          currentQuestionIdx === dotIdx
                            ? isDark ? 'bg-[#EBB146] scale-125' : 'bg-[#B33925] scale-125'
                            : quizAnswers[dotIdx] !== undefined
                            ? quizAnswers[dotIdx] === tradition.quiz[dotIdx].correctIndex
                              ? 'bg-emerald-500'
                              : 'bg-rose-500'
                            : isDark ? 'bg-[#2C2621]' : 'bg-[#D6CBB9]'
                        }`}
                        aria-label={`Jump to question ${dotIdx + 1}`}
                      />
                    ))}
                  </div>

                  {currentQuestionIdx < totalQuestions - 1 ? (
                    <div className="flex items-center gap-2">
                      {answeredCount === totalQuestions && (
                        <button
                          onClick={handleEndQuiz}
                          type="button"
                          className={`px-3 py-2 rounded text-xs font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                            isDark
                              ? 'border-[#EBB146]/50 text-[#EBB146] hover:bg-[#EBB146]/10'
                              : 'border-[#B33925]/50 text-[#B33925] hover:bg-[#B33925]/10'
                          }`}
                        >
                          View Score
                        </button>
                      )}
                      <button
                        onClick={() => setCurrentQuestionIdx(currentQuestionIdx + 1)}
                        type="button"
                        className={`px-4 py-2 rounded text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                          isDark
                            ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90'
                            : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90'
                        }`}
                      >
                        Next &rarr;
                      </button>
                    </div>
                  ) : answeredCount < totalQuestions ? (
                    <button
                      onClick={() => {
                        const firstUnanswered = tradition.quiz.findIndex(
                          (_, idx) => quizAnswers[idx] === undefined
                        );
                        if (firstUnanswered !== -1) {
                          setCurrentQuestionIdx(firstUnanswered);
                        }
                      }}
                      type="button"
                      className={`px-4 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                        isDark
                          ? 'bg-[#EBB146]/15 border-[#EBB146]/40 text-[#EBB146] hover:bg-[#EBB146]/25'
                          : 'bg-[#B33925]/10 border-[#B33925]/30 text-[#B33925] hover:bg-[#B33925]/20'
                      }`}
                    >
                      Complete Remaining ({answeredCount}/{totalQuestions})
                    </button>
                  ) : (
                    <button
                      onClick={handleEndQuiz}
                      type="button"
                      className={`px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-md flex items-center gap-1.5 cursor-pointer ${
                        isDark
                          ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90 shadow-[#EBB146]/20'
                          : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90 shadow-[#B33925]/20'
                      }`}
                    >
                      <span>End Quiz &amp; View Score</span>
                      <span>&rarr;</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 6. CONTINUE THE LINEAGE - Hall of Living Lineage callout     */}
        {/* ============================================================ */}
        {onNavigateToLineage && (
          <section
            className={`rounded-2xl border p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-sm ${
              isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#F4EFE5] border-[#E2DACD]'
            }`}
          >
            <div className="flex items-start gap-4">
              <div
                className={`w-12 h-12 shrink-0 rounded-full flex items-center justify-center border ${
                  isDark
                    ? 'bg-[#EBB146]/10 border-[#EBB146]/30 text-[#EBB146]'
                    : 'bg-[#B33925]/10 border-[#B33925]/25 text-[#B33925]'
                }`}
              >
                <KalamNib size={22} />
              </div>
              <div>
                <span
                  className={`text-xs uppercase tracking-widest font-bold block ${
                    isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
                  }`}
                >
                  Continue the Lineage
                </span>
                <p
                  className={`font-serif text-lg sm:text-xl mt-1 leading-snug ${
                    isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
                  }`}
                >
                  Have you created your own tribute? Exhibit your work in the Hall of Living Lineage.
                </p>
              </div>
            </div>
            <button
              onClick={onNavigateToLineage}
              type="button"
              className={`shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer ${
                isDark
                  ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90 shadow-[#EBB146]/20'
                  : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90 shadow-[#B33925]/20'
              }`}
            >
              <span>Explore Lineage</span>
              <span>&rarr;</span>
            </button>
          </section>
        )}
      </div>

      {/* Artwork Modal Inspection Viewer */}
      {selectedArtwork && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md p-4 sm:p-6 sm:py-8 flex justify-center items-center animate-fade-in"
          onClick={() => setSelectedArtwork(null)}
        >
          <div
            className={`relative my-auto w-[92vw] max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl border shadow-2xl ${
              isDark
                ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]'
                : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Dedicated Top-Right Close Button */}
            <button
              onClick={() => setSelectedArtwork(null)}
              type="button"
              className={`absolute top-3 right-3 z-50 p-3 rounded-full flex items-center justify-center border shadow-lg transition-transform hover:scale-110 cursor-pointer ${
                isDark
                  ? 'bg-[#181614]/90 text-[#EDE5D8] border-[#2C2621] hover:bg-[#2C2621]'
                  : 'bg-white/95 text-[#181513] border-[#E0D7C7] hover:bg-[#EAE2D4]'
              }`}
              aria-label="Close modal"
            >
              <CloseX size={18} />
            </button>

            {/* Artwork Image Container - Fits comfortably within view and maintains aspect ratio */}
            <div className="relative w-full max-h-[48vh] sm:max-h-[52vh] overflow-hidden bg-black/5 flex items-center justify-center p-3 sm:p-5">
              <img
                src={selectedArtwork.imageUrl}
                alt={selectedArtwork.title}
                className="w-full h-auto max-h-[44vh] sm:max-h-[48vh] object-contain rounded-lg shadow-sm"
              />
            </div>

            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b pb-2 border-current/10 pr-10">
                <span
                  className={`text-xs uppercase tracking-wider font-semibold ${
                    isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
                  }`}
                >
                  {selectedArtwork.periodOrStyle}
                </span>
                <span className="text-xs text-current/60 font-medium">
                  {selectedArtwork.medium}
                </span>
              </div>

              <h3 className="font-serif text-3xl font-normal">{selectedArtwork.title}</h3>
              <p className="text-sm text-current/80 leading-relaxed">
                {selectedArtwork.description}
              </p>

              {/* Canonical Motifs Identified */}
              {selectedArtwork.motifs && selectedArtwork.motifs.length > 0 && (
                <div className="pt-1">
                  <span className="text-[11px] uppercase tracking-wider font-semibold opacity-70 block mb-1.5">
                    Canonical Motifs Identified:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedArtwork.motifs.map((motif, i) => (
                      <span
                        key={i}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium border ${
                          isDark
                            ? 'bg-[#1C1916] border-[#2C2621] text-[#EBB146]'
                            : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#B33925]'
                        }`}
                      >
                        {motif}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Natural Pigment Palette Swatches */}
              <div className="pt-2">
                <span className="text-[11px] uppercase tracking-wider font-semibold opacity-70 block mb-2">
                  Extracted Mineral & Botanical Swatches:
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  {selectedArtwork.palette.map((hex, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-xs font-mono">
                      <span
                        className="w-5 h-5 rounded-full border border-black/20 shadow-sm"
                        style={{ backgroundColor: hex }}
                      />
                      <span className="text-[11px] opacity-75">{hex}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-current/10 flex justify-end">
                <button
                  onClick={() => setSelectedArtwork(null)}
                  type="button"
                  className={`px-5 py-2.5 rounded-lg text-xs uppercase tracking-wider font-semibold cursor-pointer ${
                    isDark
                      ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90'
                      : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90'
                  }`}
                >
                  Close Inspection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <CertificateModal
        isOpen={isCertificateOpen}
        isDark={isDark}
        onClose={() => setIsCertificateOpen(false)}
        recipientName={userName}
        traditionName={tradition.name}
        traditionKey={tradition.key}
        correctCount={correctCount}
        totalQuestions={totalQuestions}
      />
    </div>
  );
};
