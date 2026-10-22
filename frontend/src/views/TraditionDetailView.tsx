import React, { useState } from 'react';
import { TraditionData, GalleryItem, MotifHotspot } from '../types';
import { RasayanaLabModule } from '../components/RasayanaLabModule';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  Sparkles,
  MapPin,
  ExternalLink,
  Music,
  Feather,
  Flame,
  ZoomIn,
  X,
  Download,
  Copy,
  ShieldCheck,
} from 'lucide-react';

interface TraditionDetailViewProps {
  tradition: TraditionData;
  onNavigateHome: () => void;
  isDark: boolean;
  onExploreMotif?: (motifId: string) => void;
  onCompleteQuiz?: (traditionKey: string, score: number, total: number) => void;
  onNavigateToLineage?: () => void;
}

const GalleryCardImage: React.FC<{
  src: string;
  alt: string;
  isDark: boolean;
}> = ({ src, alt, isDark }) => {
  const [isLoaded, setIsLoaded] = useState(false);

  React.useEffect(() => {
    setIsLoaded(false);
  }, [src]);

  return (
    <div
      className={`w-full h-56 rounded-xl overflow-hidden mb-4 relative border bg-stone-200 dark:bg-stone-800 ${
        isDark ? 'border-[#2C2621]' : 'border-[#E0D7C7]'
      }`}
    >
      {!isLoaded && (
        <div className="absolute inset-0 animate-pulse bg-stone-200 dark:bg-stone-800" aria-hidden="true" />
      )}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setIsLoaded(true)}
        className={`w-full h-full object-cover group-hover:scale-105 transition-all duration-500 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
        <span className="opacity-0 group-hover:opacity-100 px-3 py-1.5 rounded-full text-xs font-semibold bg-black/75 text-white backdrop-blur-md transition-opacity flex items-center gap-1.5 shadow-lg">
          <ZoomIn size={13} />
          <span>Inspect Artwork</span>
        </span>
      </div>
    </div>
  );
};

const EVALUATION_QUESTIONS = [
  {
    id: 'eval-1',
    question: '[Placeholder: Question testing recognition of traditional methods or motifs]',
    options: [
      '[Placeholder: Option A]',
      '[Placeholder: Option B]',
      '[Placeholder: Option C]',
      '[Placeholder: Option D]',
    ],
    correctIndex: 0,
  },
  {
    id: 'eval-2',
    question: '[Placeholder: Question testing recognition of traditional methods or motifs]',
    options: [
      '[Placeholder: Option A]',
      '[Placeholder: Option B]',
      '[Placeholder: Option C]',
      '[Placeholder: Option D]',
    ],
    correctIndex: 1,
  },
  {
    id: 'eval-3',
    question: '[Placeholder: Question testing recognition of traditional methods or motifs]',
    options: [
      '[Placeholder: Option A]',
      '[Placeholder: Option B]',
      '[Placeholder: Option C]',
      '[Placeholder: Option D]',
    ],
    correctIndex: 2,
  },
  {
    id: 'eval-4',
    question: '[Placeholder: Question testing recognition of traditional methods or motifs]',
    options: [
      '[Placeholder: Option A]',
      '[Placeholder: Option B]',
      '[Placeholder: Option C]',
      '[Placeholder: Option D]',
    ],
    correctIndex: 0,
  },
  {
    id: 'eval-5',
    question: '[Placeholder: Question testing recognition of traditional methods or motifs]',
    options: [
      '[Placeholder: Option A]',
      '[Placeholder: Option B]',
      '[Placeholder: Option C]',
      '[Placeholder: Option D]',
    ],
    correctIndex: 3,
  },
];

export const TraditionDetailView: React.FC<TraditionDetailViewProps> = ({
  tradition,
  onNavigateHome,
  isDark,
  onExploreMotif,
  onCompleteQuiz,
  onNavigateToLineage,
}) => {
  // Selected Hotspot for Motif Explorer
  const [selectedHotspot, setSelectedHotspot] = useState<MotifHotspot>(() => {
    const initial = tradition.hotspots[0];
    return initial;
  });

  // Discovered Hotspots state (persisted in localStorage)
  const [discoveredMotifs, setDiscoveredMotifs] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('kalakatha_discovered_motifs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Selected Gallery Artwork for Modal Inspection
  const [selectedArtwork, setSelectedArtwork] = useState<GalleryItem | null>(null);

  // 5-Question Custodian Evaluation State
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState<boolean>(false);
  const [copiedMilestone, setCopiedMilestone] = useState<boolean>(false);

  // Select hotspot, record discovered state, and track telemetry
  const handleSelectHotspot = (hotspot: MotifHotspot) => {
    setSelectedHotspot(hotspot);
    setDiscoveredMotifs((prev) => {
      if (prev.includes(hotspot.id)) return prev;
      const next = [...prev, hotspot.id];
      try {
        localStorage.setItem('kalakatha_discovered_motifs', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
    onExploreMotif?.(hotspot.id);
  };

  const totalCount = tradition.hotspots.length;
  const discoveredCount = tradition.hotspots.filter((h) =>
    discoveredMotifs.includes(h.id)
  ).length;

  // Inspect artwork and track motifs
  const handleSelectArtwork = (artwork: GalleryItem) => {
    setSelectedArtwork(artwork);
    if (artwork.motifs && artwork.motifs.length > 0) {
      artwork.motifs.forEach((m) => onExploreMotif?.(m));
    }
  };

  // Calculate Evaluation Score
  const totalQuestions = EVALUATION_QUESTIONS.length;
  const answeredCount = Object.keys(quizAnswers).length;
  const correctCount = Object.entries(quizAnswers).reduce((acc, [qIdx, ansIdx]) => {
    const q = EVALUATION_QUESTIONS[Number(qIdx)];
    return q && q.correctIndex === ansIdx ? acc + 1 : acc;
  }, 0);
  const scorePercent = Math.round((correctCount / totalQuestions) * 100);
  const passedBenchmark = correctCount >= 4; // Score >= 4/5 per specification

  const currentQ = EVALUATION_QUESTIONS[currentQuestionIdx];

  const handleSelectQuizOption = (optIdx: number) => {
    if (quizAnswers[currentQuestionIdx] !== undefined) return;
    const nextAnswers = { ...quizAnswers, [currentQuestionIdx]: optIdx };
    setQuizAnswers(nextAnswers);
    if (Object.keys(nextAnswers).length === totalQuestions) {
      const finalCorrect = Object.entries(nextAnswers).reduce((acc, [qIdx, ansIdx]) => {
        const q = EVALUATION_QUESTIONS[Number(qIdx)];
        return q && q.correctIndex === ansIdx ? acc + 1 : acc;
      }, 0);
      onCompleteQuiz?.(tradition.key, finalCorrect, totalQuestions);
    }
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setCurrentQuestionIdx(0);
    setShowResults(false);
    setCopiedMilestone(false);
  };

  const handleEndQuiz = () => {
    setShowResults(true);
    onCompleteQuiz?.(tradition.key, correctCount, totalQuestions);
  };

  const handleDownloadCharter = () => {
    const charterDate = new Date().toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    const charterText = `=======================================================
FOLK ART CUSTODIAN CHARTER — KALĀKATHĀ
=======================================================
Recipient: [Placeholder: Recipient Name]
Issue Date: ${charterDate}
Evaluation Score: ${correctCount} / 5 (${scorePercent}%)
Certification Status: Certified Folk Art Custodian

Authorized Regional School Seals:
• [Placeholder: Tradition 1 Seal] (North • Phad)
• [Placeholder: Tradition 2 Seal] (West • Warli)
• [Placeholder: Tradition 3 Seal] (Central • Gond)
• [Placeholder: Tradition 4 Seal] (East • Madhubani)
• [Placeholder: Tradition 5 Seal] (South • Kalamkari)

Issued under the governance of the KalāKathā Living Lineage Sanctuary.
=======================================================`;
    const blob = new Blob([charterText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Kalakatha_Custodian_Charter_${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyMilestone = async () => {
    const summary = `KalāKathā Folk Art Custodian Charter Achieved! Score: ${correctCount}/5 (${scorePercent}%). Verified 5 Regional Seals: [Placeholder: Tradition 1 Seal], [Placeholder: Tradition 2 Seal], [Placeholder: Tradition 3 Seal], [Placeholder: Tradition 4 Seal], [Placeholder: Tradition 5 Seal].`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedMilestone(true);
      setTimeout(() => setCopiedMilestone(false), 3000);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="w-full pt-6 sm:pt-8 pb-12 md:pb-16">
      <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 space-y-16">
        {/* ============================================================ */}
        {/* 1. HEADER & OVERVIEW                                         */}
        {/* Breadcrumb, Tradition Title, 1-sentence cultural summary     */}
        {/* ============================================================ */}
        <section className="space-y-4">
          {/* Breadcrumb Navigation */}
          <button
            onClick={onNavigateHome}
            type="button"
            className={`inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold transition-colors group ${
              isDark ? 'text-[#EBB146] hover:text-[#FAF6EE]' : 'text-[#B33925] hover:text-[#181513]'
            }`}
          >
            <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
            <span>&larr; Back to Map</span>
          </button>

          {/* Region Lockup & GI Badge */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded text-xs font-mono font-semibold uppercase tracking-wider ${
                  isDark
                    ? 'bg-[#EBB146]/15 text-[#EBB146] border border-[#EBB146]/30'
                    : 'bg-[#B33925]/10 text-[#B33925] border border-[#B33925]/25'
                }`}
              >
                {tradition.giStatus}
              </span>
              <span className="text-xs uppercase tracking-widest font-medium opacity-70">
                {tradition.zone}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs opacity-75">
              <MapPin size={14} className={isDark ? 'text-[#EBB146]' : 'text-[#B33925]'} />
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
            <p
              className={`text-base sm:text-lg max-w-4xl mt-3 font-serif italic leading-relaxed ${
                isDark ? 'text-[#EDE5D8]/90' : 'text-[#181513]/90'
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
              Curatorial Matrix
            </span>
            <h2
              className={`font-serif text-2xl sm:text-3xl font-normal mt-0.5 scroll-mt-24 ${
                isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
              }`}
            >
              Tradition Context, Substrate & Tools
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Sacred Purpose */}
            <div
              className={`p-6 sm:p-7 rounded-2xl border shadow-sm flex flex-col justify-between ${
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
                  <Flame size={20} />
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
              className={`p-6 sm:p-7 rounded-2xl border shadow-sm flex flex-col justify-between ${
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
                  <Music size={20} />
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
              className={`p-6 sm:p-7 rounded-2xl border shadow-sm flex flex-col justify-between ${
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
                  <Feather size={20} />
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
                          ? 'bg-[#EBB146] text-[#0D0C0B] border-2 border-[#0D0C0B]/40 hover:scale-110 shadow-[0_0_14px_rgba(235,177,70,0.45)]'
                          : 'bg-[#B33925] text-white border-2 border-white/80 hover:scale-110 shadow-md'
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
        {/* 4B. RASĀYANA INTERACTIVE PIGMENT & BINDER STUDIO             */}
        {/* ============================================================ */}
        <section className="space-y-6">
          <RasayanaLabModule isDark={isDark} />
        </section>

        {/* ============================================================ */}
        {/* 5. 5-QUESTION CUSTODIAN EVALUATION & CHARTER FLOW            */}
        {/* ============================================================ */}
        <section className="space-y-6">
          <div className="border-b pb-3 border-current/10">
            <span
              className={`text-xs uppercase tracking-widest font-bold block ${
                isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
              }`}
            >
              Knowledge Verification &amp; Custodian Certification
            </span>
            <h2
              className={`font-serif text-2xl sm:text-3xl font-normal mt-0.5 scroll-mt-24 ${
                isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
              }`}
            >
              5-Question {tradition.name} Custodian Evaluation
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
                <div className="flex items-baseline gap-2">
                  <span className="font-serif text-3xl font-semibold">{scorePercent}%</span>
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
                  <Award size={16} />
                  <span>
                    {passedBenchmark
                      ? 'Custodian Threshold Achieved (≥ 80%)'
                      : 'Target Custodian Benchmark: 4/5 (80%)'}
                  </span>
                </div>

                {answeredCount > 0 && !showResults && (
                  <button
                    onClick={handleEndQuiz}
                    type="button"
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                      isDark
                        ? 'bg-[#EBB146]/15 border-[#EBB146]/40 text-[#EBB146] hover:bg-[#EBB146]/25'
                        : 'bg-[#B33925]/10 border-[#B33925]/30 text-[#B33925] hover:bg-[#B33925]/20'
                    }`}
                  >
                    End Evaluation &amp; View Results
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
                  title="Retake Evaluation"
                  aria-label="Retake Evaluation"
                >
                  <RotateCcw size={15} />
                </button>
              </div>
            </div>

            {/* RESULTS VIEW WITH POST-QUIZ RESULT SPLITTING & DIRECTORY */}
            {showResults ? (
              <div className="space-y-10 animate-fade-in">
                {/* -------------------------------------------------------- */}
                {/* POST-QUIZ RESULT SPLITTING                               */}
                {/* -------------------------------------------------------- */}
                {correctCount < 4 ? (
                  /* SUB-THRESHOLD (< 4/5) RETRY CARD */
                  <div
                    className={`p-8 sm:p-10 rounded-2xl border text-center flex flex-col items-center max-w-2xl mx-auto shadow-sm ${
                      isDark ? 'bg-[#141210] border-[#2C2621]' : 'bg-[#F4EFE5] border-[#E2DACD]'
                    }`}
                  >
                    <div
                      className={`w-16 h-16 rounded-full flex items-center justify-center border mb-4 shadow-sm ${
                        isDark
                          ? 'bg-amber-950/40 text-amber-400 border-amber-800'
                          : 'bg-amber-50 text-amber-800 border-amber-300'
                      }`}
                    >
                      <RotateCcw size={28} />
                    </div>
                    <span
                      className={`text-xs font-semibold uppercase tracking-widest mb-1.5 ${
                        isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
                      }`}
                    >
                      Evaluation Result: {correctCount} / 5 ({scorePercent}%)
                    </span>
                    <h3 className="font-serif text-2xl sm:text-3xl mb-3">
                      Benchmark Threshold Incomplete
                    </h3>
                    <p className="text-sm text-current/80 leading-relaxed max-w-lg mb-6">
                      [Placeholder: Curatorial guidance advising user on which traditions to review before retesting]
                    </p>
                    <button
                      type="button"
                      onClick={handleResetQuiz}
                      className={`px-6 py-3 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-md cursor-pointer ${
                        isDark
                          ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90'
                          : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90'
                      }`}
                    >
                      <RotateCcw size={15} />
                      <span>Retake Evaluation</span>
                    </button>
                  </div>
                ) : (
                  /* SCORE >= 4/5: FOLK ART CUSTODIAN CHARTER CARD */
                  <div
                    className={`relative p-6 sm:p-10 rounded-2xl border-4 border-double shadow-2xl transition-all ${
                      isDark
                        ? 'bg-[#181614] border-[#EBB146]/50 text-[#EDE5D8] shadow-[0_0_30px_rgba(235,177,70,0.18)]'
                        : 'bg-[#FAF6EE] border-[#B33925]/50 text-[#181513] shadow-[0_4px_30px_rgba(179,57,37,0.14)]'
                    }`}
                  >
                    {/* Charter Ornate Header */}
                    <div className="text-center space-y-2 border-b border-current/15 pb-6">
                      <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-widest font-bold border border-current/20">
                        <Sparkles size={12} className={isDark ? 'text-[#EBB146]' : 'text-[#B33925]'} />
                        <span>Folk Art Custodian Charter</span>
                      </div>
                      <h3 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight">
                        Folk Art Custodian Charter
                      </h3>
                      <p className="text-xs uppercase tracking-widest opacity-75 font-sans">
                        Sovereign Custody of Indigenous Indian Art Lineages
                      </p>
                    </div>

                    {/* Recipient, Timestamp, & Score Indicator */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-6 p-4 rounded-xl border border-current/10 text-center text-xs">
                      <div>
                        <span className="block text-[10px] uppercase tracking-wider font-semibold opacity-60 mb-1">
                          Recipient Name
                        </span>
                        <span className="font-serif text-base sm:text-lg font-bold">
                          [Placeholder: Recipient Name]
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase tracking-wider font-semibold opacity-60 mb-1">
                          Issue Timestamp
                        </span>
                        <span className="font-mono text-xs sm:text-sm">
                          {new Date().toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase tracking-wider font-semibold opacity-60 mb-1">
                          Overall Score Indicator
                        </span>
                        <span
                          className={`font-serif text-base sm:text-lg font-bold ${
                            isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                          }`}
                        >
                          {correctCount} / 5 ({scorePercent}%) — Certified
                        </span>
                      </div>
                    </div>

                    {/* 5 Circular Stamp Slots Representing the 5 Regional Schools */}
                    <div className="my-8">
                      <div className="text-center mb-4">
                        <span className="text-[11px] uppercase tracking-widest font-semibold opacity-70">
                          Regional School Lineage Authorizations
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5 sm:gap-4">
                        {[
                          { label: '[Placeholder: Tradition 1 Seal]', school: 'North • Phad' },
                          { label: '[Placeholder: Tradition 2 Seal]', school: 'West • Warli' },
                          { label: '[Placeholder: Tradition 3 Seal]', school: 'Central • Gond' },
                          { label: '[Placeholder: Tradition 4 Seal]', school: 'East • Madhubani' },
                          { label: '[Placeholder: Tradition 5 Seal]', school: 'South • Kalamkari' },
                        ].map((stamp, i) => (
                          <div
                            key={i}
                            className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                              isDark
                                ? 'bg-[#141210] border-[#2C2621]'
                                : 'bg-[#F4EFE5] border-[#E0D7C7]'
                            }`}
                          >
                            <div
                              className={`w-14 h-14 rounded-full border-2 border-dashed flex items-center justify-center mb-2 shadow-inner ${
                                isDark
                                  ? 'border-[#EBB146]/60 bg-[#EBB146]/10 text-[#EBB146]'
                                  : 'border-[#B33925]/60 bg-[#B33925]/10 text-[#B33925]'
                              }`}
                            >
                              <ShieldCheck size={24} />
                            </div>
                            <span className="font-serif text-xs font-semibold leading-tight line-clamp-2">
                              {stamp.label}
                            </span>
                            <span className="text-[10px] font-mono uppercase tracking-wider opacity-60 mt-1">
                              {stamp.school}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Charter Action Buttons */}
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-4 border-t border-current/15">
                      <button
                        type="button"
                        onClick={handleDownloadCharter}
                        className={`px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shadow-md cursor-pointer ${
                          isDark
                            ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90 shadow-[#EBB146]/20'
                            : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90 shadow-[#B33925]/20'
                        }`}
                      >
                        <Download size={14} />
                        <span>Download Charter</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleCopyMilestone}
                        className={`px-5 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider border flex items-center gap-2 transition-colors cursor-pointer ${
                          isDark
                            ? 'border-[#2C2621] text-[#EDE5D8] hover:bg-[#2C2621]'
                            : 'border-[#E0D7C7] text-[#181513] hover:bg-[#EAE2D4]'
                        }`}
                      >
                        {copiedMilestone ? (
                          <>
                            <Check size={14} className="text-emerald-500" />
                            <span>Copied to Clipboard!</span>
                          </>
                        ) : (
                          <>
                            <Copy size={14} />
                            <span>Copy Milestone Summary</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleResetQuiz}
                        className={`px-4 py-2.5 rounded-lg text-xs font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                          isDark
                            ? 'border-[#2C2621] text-[#EDE5D8] hover:bg-[#2C2621]'
                            : 'border-[#E0D7C7] text-[#181513] hover:bg-[#EAE2D4]'
                        }`}
                      >
                        <RotateCcw size={14} />
                        <span>Retake Evaluation</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* -------------------------------------------------------- */}
                {/* VERIFIED ARTISAN & COOPERATIVE DIRECTORY                 */}
                {/* -------------------------------------------------------- */}
                <div className="pt-8 border-t border-current/10 space-y-6">
                  <div>
                    <span
                      className={`text-xs uppercase tracking-widest font-bold block ${
                        isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
                      }`}
                    >
                      Custodian Network &amp; Guild Directory
                    </span>
                    <h3 className="font-serif text-2xl sm:text-3xl font-normal mt-0.5">
                      Verified Artisan &amp; Cooperative Directory
                    </h3>
                    <p className="text-xs sm:text-sm text-current/70 mt-1 max-w-2xl leading-relaxed">
                      Sovereign cooperatives, certified artisan trusts, and accredited traditional crafts councils.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((cardIdx) => (
                      <div
                        key={cardIdx}
                        className={`rounded-2xl border p-5 sm:p-6 flex flex-col justify-between shadow-sm transition-all duration-300 hover:-translate-y-1 ${
                          isDark
                            ? 'bg-[#181614] border-[#2C2621] hover:border-[#EBB146]/50'
                            : 'bg-[#FAF6EE] border-[#E0D7C7] hover:border-[#B33925]/40'
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider opacity-60">
                            <span>Guild Collective #{cardIdx}</span>
                            <span className="px-2 py-0.5 rounded border border-current/20">Verified</span>
                          </div>

                          <h4 className="font-serif text-lg font-normal text-stone-900 dark:text-stone-100">
                            [Placeholder: Name of verified artisan cooperative / trust]
                          </h4>

                          <div className="space-y-1.5 text-xs text-current/80">
                            <div className="flex items-start gap-1.5">
                              <MapPin size={14} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                              <span>
                                <strong>Origin:</strong> [Placeholder: District, State of operation]
                              </span>
                            </div>
                            <div className="flex items-start gap-1.5">
                              <Feather size={14} className="shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                              <span>
                                <strong>Specialization:</strong> [Placeholder: Focus of traditional production today]
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-4 mt-4 border-t border-current/10">
                          <a
                            href="#"
                            onClick={(e) => e.preventDefault()}
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                              isDark ? 'text-[#EBB146] hover:text-[#FAF6EE]' : 'text-[#B33925] hover:text-[#181513]'
                            }`}
                          >
                            <span>[Placeholder: Link to official craft council or non-profit documentation]</span>
                            <ExternalLink size={12} />
                          </a>
                        </div>
                      </div>
                    ))}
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
                          <CheckCircle2 size={18} className="text-emerald-500 shrink-0 mt-0.5" />
                        )}
                        {isAnswered && isSelected && !isCorrect && (
                          <XCircle size={18} className="text-rose-500 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Instant Feedback indicator when answered */}
                {quizAnswers[currentQuestionIdx] !== undefined && (
                  <div
                    className={`p-4 rounded-xl border text-xs leading-relaxed ${
                      quizAnswers[currentQuestionIdx] === currentQ.correctIndex
                        ? isDark
                          ? 'bg-emerald-950/20 border-emerald-800 text-emerald-200'
                          : 'bg-emerald-50/70 border-emerald-300 text-emerald-900'
                        : isDark
                        ? 'bg-amber-950/20 border-amber-800 text-amber-200'
                        : 'bg-amber-50/70 border-amber-300 text-amber-900'
                    }`}
                  >
                    <div className="font-semibold uppercase tracking-wider text-[11px] mb-1 flex items-center gap-1.5">
                      <Sparkles size={14} />
                      <span>
                        {quizAnswers[currentQuestionIdx] === currentQ.correctIndex
                          ? 'Answer Recorded: Accurate Knowledge'
                          : 'Answer Recorded: Lineage Review Advised'}
                      </span>
                    </div>
                    <p>
                      {quizAnswers[currentQuestionIdx] === currentQ.correctIndex
                        ? '[Placeholder: Accurate understanding confirmed for this tradition]'
                        : '[Placeholder: Review authentic techniques and motifs to master this concept]'}
                    </p>
                  </div>
                )}

                {/* Paging Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-current/10">
                  <button
                    onClick={() => setCurrentQuestionIdx(Math.max(0, currentQuestionIdx - 1))}
                    disabled={currentQuestionIdx === 0}
                    type="button"
                    className={`px-4 py-2 rounded text-xs font-semibold uppercase tracking-wider transition-opacity cursor-pointer ${
                      currentQuestionIdx === 0 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-current/10'
                    }`}
                  >
                    &larr; Previous
                  </button>

                  <div className="flex items-center gap-1.5">
                    {EVALUATION_QUESTIONS.map((_, dotIdx) => (
                      <button
                        key={dotIdx}
                        onClick={() => setCurrentQuestionIdx(dotIdx)}
                        className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                          currentQuestionIdx === dotIdx
                            ? isDark ? 'bg-[#EBB146] scale-125' : 'bg-[#B33925] scale-125'
                            : quizAnswers[dotIdx] !== undefined
                            ? quizAnswers[dotIdx] === EVALUATION_QUESTIONS[dotIdx].correctIndex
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
                      <span>Complete Evaluation &amp; View Charter</span>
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
                <Feather size={22} />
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
              <span>Visit the Hall</span>
              <span>&rarr;</span>
            </button>
          </section>
        )}
      </div>

      {/* Artwork Modal Inspection Viewer */}
      {selectedArtwork && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md p-4 sm:p-6 sm:py-8 flex justify-center items-start animate-fade-in"
          onClick={() => setSelectedArtwork(null)}
        >
          <div
            className={`relative my-4 sm:my-6 w-full max-w-3xl rounded-2xl border shadow-2xl overflow-hidden ${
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
              className={`absolute top-4 right-4 z-20 w-9 h-9 rounded-full flex items-center justify-center border shadow-lg transition-transform hover:scale-110 cursor-pointer ${
                isDark
                  ? 'bg-[#181614]/90 text-[#EDE5D8] border-[#2C2621] hover:bg-[#2C2621]'
                  : 'bg-white/95 text-[#181513] border-[#E0D7C7] hover:bg-[#EAE2D4]'
              }`}
              aria-label="Close modal"
            >
              <X size={18} />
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
                <div className="flex items-center gap-3">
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
    </div>
  );
};
