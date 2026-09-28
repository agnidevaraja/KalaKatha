import React, { useState } from 'react';
import { TraditionData, GalleryItem, MotifHotspot } from '../types';
import {
  ArrowLeft,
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
  ZoomIn
} from 'lucide-react';

interface TraditionDetailViewProps {
  tradition: TraditionData;
  onNavigateHome: () => void;
  isDark: boolean;
}

export const TraditionDetailView: React.FC<TraditionDetailViewProps> = ({
  tradition,
  onNavigateHome,
  isDark
}) => {
  // Selected Hotspot for Motif Explorer
  const [selectedHotspot, setSelectedHotspot] = useState<MotifHotspot>(tradition.hotspots[0]);

  // Selected Gallery Artwork for Modal Inspection
  const [selectedArtwork, setSelectedArtwork] = useState<GalleryItem | null>(null);

  // 5-Question Quiz State
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizCompleted, setQuizCompleted] = useState<boolean>(false);

  // Calculate Quiz Score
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
    if (quizAnswers[currentQuestionIdx] !== undefined) return;
    const nextAnswers = { ...quizAnswers, [currentQuestionIdx]: optIdx };
    setQuizAnswers(nextAnswers);
    if (Object.keys(nextAnswers).length === totalQuestions) {
      setQuizCompleted(true);
    }
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setCurrentQuestionIdx(0);
    setQuizCompleted(false);
  };

  return (
    <div className="w-full py-8 md:py-12">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 space-y-16">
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
              className={`font-serif text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight mt-1 ${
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
                className={`font-serif text-2xl sm:text-3xl font-normal mt-0.5 ${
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
                onClick={() => setSelectedArtwork(artwork)}
                className={`rounded-2xl border overflow-hidden p-4 cursor-pointer group transition-all duration-300 hover:-translate-y-1 shadow-sm flex flex-col justify-between ${
                  isDark
                    ? 'bg-[#181614] border-[#2C2621] hover:border-[#EBB146]/50 hover:bg-[#1E1B18]'
                    : 'bg-[#FAF6EE] border-[#E0D7C7] hover:border-[#B33925]/40 hover:bg-[#FDFBF7]'
                }`}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelectedArtwork(artwork)}
              >
                <div>
                  <div
                    className={`w-full h-56 rounded-xl overflow-hidden mb-4 relative border ${
                      isDark ? 'border-[#2C2621] bg-[#141210]' : 'border-[#E0D7C7] bg-[#F2ECE1]'
                    }`}
                  >
                    <img
                      src={artwork.imageUrl}
                      alt={artwork.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 px-3 py-1.5 rounded-full text-xs font-semibold bg-black/75 text-white backdrop-blur-md transition-opacity flex items-center gap-1.5 shadow-lg">
                        <ZoomIn size={13} />
                        <span>Inspect Artwork</span>
                      </span>
                    </div>
                  </div>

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
              className={`font-serif text-2xl sm:text-3xl font-normal mt-0.5 ${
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
              className={`font-serif text-2xl sm:text-3xl font-normal mt-0.5 ${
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
              <div className="relative w-full rounded-xl overflow-hidden border border-current/10 bg-black/5 select-none shadow-inner">
                <img
                  src={tradition.hotspotArtworkImage}
                  alt={tradition.name}
                  className="w-full h-auto block select-none"
                  loading="eager"
                />

                {/* Hotspot Pins */}
                {tradition.hotspots.map((hotspot, idx) => {
                  const isSelected = selectedHotspot.id === hotspot.id;
                  return (
                    <button
                      key={hotspot.id}
                      onClick={() => setSelectedHotspot(hotspot)}
                      style={{ top: `${hotspot.pinY}%`, left: `${hotspot.pinX}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-xl transition-all duration-300 z-20 cursor-pointer ${
                        isSelected
                          ? isDark
                            ? 'bg-[#EBB146] text-[#0D0C0B] scale-125 ring-4 ring-[#EBB146]/50 shadow-[0_0_20px_#EBB146]'
                            : 'bg-[#B33925] text-white scale-125 ring-4 ring-[#B33925]/40 shadow-lg'
                          : isDark
                          ? 'bg-[#0D0C0B]/90 text-[#EDE5D8] border-2 border-[#EBB146] hover:scale-110'
                          : 'bg-white/95 text-[#181513] border-2 border-[#B33925] hover:scale-110'
                      }`}
                      aria-label={`Inspect motif ${idx + 1}: ${hotspot.name}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Pin Switcher Buttons */}
              <div className="flex flex-wrap items-center gap-2 mt-4">
                <span className="text-xs uppercase tracking-wider font-semibold opacity-60 mr-1">
                  Select Motif:
                </span>
                {tradition.hotspots.map((hotspot, idx) => (
                  <button
                    key={hotspot.id}
                    onClick={() => setSelectedHotspot(hotspot)}
                    type="button"
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all border cursor-pointer ${
                      selectedHotspot.id === hotspot.id
                        ? isDark
                          ? 'bg-[#EBB146] text-[#0D0C0B] border-[#EBB146] shadow-sm'
                          : 'bg-[#B33925] text-[#FAF6EE] border-[#B33925] shadow-sm'
                        : isDark
                        ? 'border-[#2C2621] text-[#EDE5D8]/70 hover:bg-[#221F1C]'
                        : 'border-[#E0D7C7] text-[#181513]/70 hover:bg-[#EAE2D4]'
                    }`}
                  >
                    {idx + 1}. {hotspot.name}
                  </button>
                ))}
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
              className={`font-serif text-2xl sm:text-3xl font-normal mt-0.5 ${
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
                  <span className="font-serif text-3xl font-semibold">{scorePercent}%</span>
                  <span className="text-xs text-current/70">
                    ({correctCount} / {totalQuestions} answered correctly)
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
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
                      ? '80% Benchmark Achieved'
                      : 'Target Benchmark: 80%'}
                  </span>
                </div>

                <button
                  onClick={handleResetQuiz}
                  type="button"
                  className={`p-2 rounded-lg border transition-colors ${
                    isDark
                      ? 'hover:bg-[#2C2621] border-[#2C2621] text-[#EDE5D8]'
                      : 'hover:bg-[#EAE2D4] border-[#E0D7C7] text-[#181513]'
                  }`}
                  title="Retake Quiz"
                  aria-label="Retake Quiz"
                >
                  <RotateCcw size={15} />
                </button>
              </div>
            </div>

            {/* Current Question */}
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
                      className={`w-full p-4 rounded-xl border text-left text-xs sm:text-sm transition-all flex items-start justify-between gap-3 ${optClass}`}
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

              {/* Instant Educational Feedback */}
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
                        ? 'Accurate Lineage Knowledge'
                        : 'Lineage Clarification'}
                    </span>
                  </div>
                  <p>{currentQ.explanation}</p>
                </div>
              )}

              {/* Paging Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-current/10">
                <button
                  onClick={() => setCurrentQuestionIdx(Math.max(0, currentQuestionIdx - 1))}
                  disabled={currentQuestionIdx === 0}
                  type="button"
                  className={`px-4 py-2 rounded text-xs font-semibold uppercase tracking-wider transition-opacity ${
                    currentQuestionIdx === 0 ? 'opacity-30 cursor-not-allowed' : 'hover:bg-current/10'
                  }`}
                >
                  &larr; Previous
                </button>

                <div className="flex items-center gap-1.5">
                  {tradition.quiz.map((_, dotIdx) => (
                    <button
                      key={dotIdx}
                      onClick={() => setCurrentQuestionIdx(dotIdx)}
                      className={`w-2.5 h-2.5 rounded-full transition-all ${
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

                <button
                  onClick={() => {
                    if (currentQuestionIdx < totalQuestions - 1) {
                      setCurrentQuestionIdx(currentQuestionIdx + 1);
                    }
                  }}
                  disabled={currentQuestionIdx === totalQuestions - 1}
                  type="button"
                  className={`px-4 py-2 rounded text-xs font-semibold uppercase tracking-wider transition-colors ${
                    currentQuestionIdx === totalQuestions - 1
                      ? 'opacity-40 cursor-not-allowed'
                      : isDark
                      ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90'
                      : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90'
                  }`}
                >
                  Next &rarr;
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Artwork Modal Inspection Viewer */}
      {selectedArtwork && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/80 backdrop-blur-md animate-fade-in"
          onClick={() => setSelectedArtwork(null)}
        >
          <div
            className={`relative w-full max-w-3xl rounded-2xl border shadow-2xl overflow-hidden ${
              isDark
                ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]'
                : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full h-80 sm:h-96 overflow-hidden bg-black/10">
              <img
                src={selectedArtwork.imageUrl}
                alt={selectedArtwork.title}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b pb-2 border-current/10">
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
                  className={`px-5 py-2.5 rounded-lg text-xs uppercase tracking-wider font-semibold ${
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
