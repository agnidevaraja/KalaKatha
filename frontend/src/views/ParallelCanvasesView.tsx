import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Sparkles,
  CheckCircle2,
  ChevronDown,
} from 'lucide-react';

interface ParallelCanvasesViewProps {
  isDark: boolean;
  onNavigateHome: () => void;
}

interface SchoolOption {
  id: string;
  name: string;
  zone: string;
}

const COMPARISON_SCHOOLS: SchoolOption[] = [
  { id: 'school-1', name: '[Placeholder: School 1 - West]', zone: '[Placeholder: Western Zone]' },
  { id: 'school-2', name: '[Placeholder: School 2 - South]', zone: '[Placeholder: Southern Zone]' },
  { id: 'school-3', name: '[Placeholder: School 3 - North]', zone: '[Placeholder: Northern Zone]' },
  { id: 'school-4', name: '[Placeholder: School 4 - Central]', zone: '[Placeholder: Central Zone]' },
  { id: 'school-5', name: '[Placeholder: School 5 - East]', zone: '[Placeholder: Eastern Zone]' },
];

const THEMATIC_LENSES = [
  { id: 'lens-1', title: 'The Ground & Substrate' },
  { id: 'lens-2', title: 'Inscription Instruments' },
  { id: 'lens-3', title: 'Natural Chemistry & Binders' },
  { id: 'lens-4', title: 'Ritual & Sacred Purpose' },
  { id: 'lens-5', title: 'Linework Geometry & Semiotics' },
];

export const ParallelCanvasesView: React.FC<ParallelCanvasesViewProps> = ({
  isDark,
  onNavigateHome,
}) => {
  // Dropdown states for Tradition A and Tradition B
  const [selectedSchoolA, setSelectedSchoolA] = useState<string>('school-1');
  const [selectedSchoolB, setSelectedSchoolB] = useState<string>('school-2');
  const [activeLensIdx, setActiveLensIdx] = useState<number>(0);

  // Swap handler
  const handleSwap = () => {
    const temp = selectedSchoolA;
    setSelectedSchoolA(selectedSchoolB);
    setSelectedSchoolB(temp);
  };

  const schoolA =
    COMPARISON_SCHOOLS.find((s) => s.id === selectedSchoolA) || COMPARISON_SCHOOLS[0];
  const schoolB =
    COMPARISON_SCHOOLS.find((s) => s.id === selectedSchoolB) || COMPARISON_SCHOOLS[1];
  const activeLens = THEMATIC_LENSES[activeLensIdx];

  return (
    <div className="w-full pt-6 sm:pt-8 pb-16 md:pb-20">
      <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 space-y-10 sm:space-y-12">
        {/* ============================================================ */}
        {/* 1. VIEW HEADER & BREADCRUMB NAVIGATION                       */}
        {/* ============================================================ */}
        <section className="space-y-3">
          <button
            onClick={onNavigateHome}
            type="button"
            className={`inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold transition-colors group cursor-pointer ${
              isDark ? 'text-[#EBB146] hover:text-[#FAF6EE]' : 'text-[#B33925] hover:text-[#181513]'
            }`}
          >
            <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
            <span>&larr; Return to Sanctuary</span>
          </button>

          <div className="pt-2 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isDark ? 'bg-[#EBB146]' : 'bg-[#B33925]'
                  }`}
                />
                <span className="text-xs uppercase tracking-widest font-bold text-amber-800 dark:text-amber-500">
                  Comparative Epistemology &amp; Linework
                </span>
              </div>
              <h1
                className={`font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight ${
                  isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
                }`}
              >
                Parallel Canvases
              </h1>
            </div>
            <p
              className={`max-w-xl text-xs sm:text-sm leading-relaxed ${
                isDark ? 'text-[#EDE5D8]/80' : 'text-[#181513]/80'
              }`}
            >
              [Placeholder: Overview text explaining how to select two traditions to inspect material and philosophical contrasts]
            </p>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 2. DUAL SELECTOR CONTROL BAR WITH SWAP ACTION                 */}
        {/* ============================================================ */}
        <section
          className={`rounded-2xl border p-4 sm:p-6 shadow-sm transition-colors ${
            isDark
              ? 'bg-[#181614] border-[#2C2621]'
              : 'bg-[#F4EFE5] border-[#E2DACD]'
          }`}
        >
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            {/* Left Dropdown: Tradition A */}
            <div className="w-full lg:w-5/12 flex flex-col gap-1.5">
              <label
                htmlFor="tradition-a-select"
                className={`text-xs font-semibold uppercase tracking-wider ${
                  isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                }`}
              >
                Select Tradition A
              </label>
              <div className="relative">
                <select
                  id="tradition-a-select"
                  value={selectedSchoolA}
                  onChange={(e) => setSelectedSchoolA(e.target.value)}
                  className={`w-full appearance-none px-4 py-3 rounded-xl border text-sm font-medium pr-10 cursor-pointer transition-colors focus:outline-none focus:ring-2 ${
                    isDark
                      ? 'bg-[#0D0C0B] border-[#2C2621] text-[#EDE5D8] focus:ring-[#EBB146]/50'
                      : 'bg-[#FAF6EE] border-[#D6CBB9] text-[#181513] focus:ring-[#B33925]/40'
                  }`}
                >
                  {COMPARISON_SCHOOLS.map((school) => (
                    <option key={`a-${school.id}`} value={school.id}>
                      {school.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-60"
                />
              </div>
            </div>

            {/* Center Action: Circular Swap Button */}
            <div className="shrink-0 flex items-center justify-center pt-2 lg:pt-5">
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Swap Traditions"
                title="Swap Tradition A and Tradition B"
                className={`p-3 rounded-full border transition-all duration-300 transform hover:scale-110 active:scale-95 cursor-pointer shadow-md flex items-center justify-center ${
                  isDark
                    ? 'bg-[#2C2621] border-[#3D352E] text-[#EBB146] hover:bg-[#3D352E] hover:text-[#FAF6EE]'
                    : 'bg-[#FAF6EE] border-[#D6CBB9] text-[#B33925] hover:bg-[#EAE2D4] hover:text-[#181513]'
                }`}
              >
                <ArrowLeftRight size={18} className="transition-transform group-hover:rotate-180" />
              </button>
            </div>

            {/* Right Dropdown: Tradition B */}
            <div className="w-full lg:w-5/12 flex flex-col gap-1.5">
              <label
                htmlFor="tradition-b-select"
                className={`text-xs font-semibold uppercase tracking-wider ${
                  isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                }`}
              >
                Select Tradition B
              </label>
              <div className="relative">
                <select
                  id="tradition-b-select"
                  value={selectedSchoolB}
                  onChange={(e) => setSelectedSchoolB(e.target.value)}
                  className={`w-full appearance-none px-4 py-3 rounded-xl border text-sm font-medium pr-10 cursor-pointer transition-colors focus:outline-none focus:ring-2 ${
                    isDark
                      ? 'bg-[#0D0C0B] border-[#2C2621] text-[#EDE5D8] focus:ring-[#EBB146]/50'
                      : 'bg-[#FAF6EE] border-[#D6CBB9] text-[#181513] focus:ring-[#B33925]/40'
                  }`}
                >
                  {COMPARISON_SCHOOLS.map((school) => (
                    <option key={`b-${school.id}`} value={school.id}>
                      {school.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={16}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-60"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 3. THEMATIC LENS NAVIGATION BAR (5 COMPARATIVE LENSES)        */}
        {/* ============================================================ */}
        <section className="space-y-3">
          <div className="flex items-center justify-between border-b border-current/10 pb-2">
            <span
              className={`text-xs uppercase tracking-widest font-bold ${
                isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
              }`}
            >
              Thematic Comparative Lenses
            </span>
            <span className="text-xs opacity-60 font-mono">
              Lens {activeLensIdx + 1} of {THEMATIC_LENSES.length}
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {THEMATIC_LENSES.map((lens, idx) => {
              const isActive = idx === activeLensIdx;
              return (
                <button
                  key={lens.id}
                  type="button"
                  onClick={() => setActiveLensIdx(idx)}
                  className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 whitespace-nowrap cursor-pointer shrink-0 border ${
                    isActive
                      ? isDark
                        ? 'bg-[#EBB146] text-[#0D0C0B] border-[#EBB146] font-semibold shadow-md'
                        : 'bg-[#B33925] text-white border-[#B33925] font-semibold shadow-md'
                      : isDark
                      ? 'bg-[#181614] border-[#2C2621] text-stone-200 hover:border-[#EBB146]/40 hover:text-white'
                      : 'bg-[#FAF6EE] border-[#E0D7C7] text-stone-800 hover:border-[#B33925]/40 hover:text-black'
                  }`}
                >
                  <span className="opacity-70 font-mono mr-1.5">{idx + 1}.</span>
                  <span>{lens.title}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 4. SPLIT-COLUMN COMPARISON STAGE                              */}
        {/* ============================================================ */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-start">
          {/* Card A: Selected Tradition A */}
          <div
            className={`rounded-xl p-6 border transition-all ${
              isDark
                ? 'bg-stone-900 border-stone-800 text-stone-100'
                : 'bg-stone-50 border-stone-200 text-stone-900'
            }`}
          >
            {/* Tradition Header */}
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-current/10">
              <div>
                <span
                  className={`text-[11px] font-bold uppercase tracking-widest ${
                    isDark ? 'text-amber-400' : 'text-amber-800'
                  }`}
                >
                  Tradition A &bull; {schoolA.zone}
                </span>
                <h2 className="font-serif text-xl sm:text-2xl font-bold mt-0.5">
                  {schoolA.name}
                </h2>
              </div>
              <span
                className={`text-[10px] uppercase font-mono px-2.5 py-1 rounded-full border ${
                  isDark
                    ? 'bg-amber-950/40 border-amber-800/60 text-amber-300'
                    : 'bg-amber-100/70 border-amber-300 text-amber-900'
                }`}
              >
                Comparative Slot 1
              </span>
            </div>

            {/* Media Box: Ratio-boxed visual placeholder */}
            <div className="aspect-video bg-stone-200 dark:bg-stone-800 rounded-lg flex items-center justify-center text-stone-500 text-sm my-5 text-center p-4">
              <span>[Placeholder: Diagram/Macro Image for this Lens]</span>
            </div>

            {/* Lens Headline */}
            <div className="space-y-2 mb-4">
              <span
                className={`text-xs font-semibold uppercase tracking-wider ${
                  isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                }`}
              >
                Lens Focus: {activeLens.title}
              </span>
              <h3 className="font-serif text-lg sm:text-xl font-semibold leading-snug">
                [Placeholder: Lens Focus Headline for Tradition A]
              </h3>
            </div>

            {/* Primary Detailed Analysis */}
            <p className="text-sm leading-relaxed opacity-90 mb-6">
              [Placeholder: Narrative paragraph detailing how this tradition executes this specific parameter]
            </p>

            {/* Key Specifications (3 Itemized Points) */}
            <div className="space-y-3 pt-4 border-t border-current/10">
              <h4 className="text-xs uppercase tracking-wider font-bold opacity-75">
                Key Material &amp; Ritual Specifications
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-sm">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    size={16}
                    className={`shrink-0 mt-0.5 ${
                      isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                    }`}
                  />
                  <span>
                    [Placeholder: Habitat-sourced raw material or specific tool used]
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    size={16}
                    className={`shrink-0 mt-0.5 ${
                      isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                    }`}
                  />
                  <span>
                    [Placeholder: Traditional processing or ritual preparation method]
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    size={16}
                    className={`shrink-0 mt-0.5 ${
                      isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                    }`}
                  />
                  <span>
                    [Placeholder: Technical, visual, or sacred result]
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Card B: Selected Tradition B */}
          <div
            className={`rounded-xl p-6 border transition-all ${
              isDark
                ? 'bg-stone-900 border-stone-800 text-stone-100'
                : 'bg-stone-50 border-stone-200 text-stone-900'
            }`}
          >
            {/* Tradition Header */}
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-current/10">
              <div>
                <span
                  className={`text-[11px] font-bold uppercase tracking-widest ${
                    isDark ? 'text-amber-400' : 'text-amber-800'
                  }`}
                >
                  Tradition B &bull; {schoolB.zone}
                </span>
                <h2 className="font-serif text-xl sm:text-2xl font-bold mt-0.5">
                  {schoolB.name}
                </h2>
              </div>
              <span
                className={`text-[10px] uppercase font-mono px-2.5 py-1 rounded-full border ${
                  isDark
                    ? 'bg-amber-950/40 border-amber-800/60 text-amber-300'
                    : 'bg-amber-100/70 border-amber-300 text-amber-900'
                }`}
              >
                Comparative Slot 2
              </span>
            </div>

            {/* Media Box: Ratio-boxed visual placeholder */}
            <div className="aspect-video bg-stone-200 dark:bg-stone-800 rounded-lg flex items-center justify-center text-stone-500 text-sm my-5 text-center p-4">
              <span>[Placeholder: Diagram/Macro Image for this Lens]</span>
            </div>

            {/* Lens Headline */}
            <div className="space-y-2 mb-4">
              <span
                className={`text-xs font-semibold uppercase tracking-wider ${
                  isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                }`}
              >
                Lens Focus: {activeLens.title}
              </span>
              <h3 className="font-serif text-lg sm:text-xl font-semibold leading-snug">
                [Placeholder: Lens Focus Headline for Tradition B]
              </h3>
            </div>

            {/* Primary Detailed Analysis */}
            <p className="text-sm leading-relaxed opacity-90 mb-6">
              [Placeholder: Narrative paragraph detailing how this tradition executes this specific parameter]
            </p>

            {/* Key Specifications (3 Itemized Points) */}
            <div className="space-y-3 pt-4 border-t border-current/10">
              <h4 className="text-xs uppercase tracking-wider font-bold opacity-75">
                Key Material &amp; Ritual Specifications
              </h4>
              <ul className="space-y-2.5 text-xs sm:text-sm">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    size={16}
                    className={`shrink-0 mt-0.5 ${
                      isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                    }`}
                  />
                  <span>
                    [Placeholder: Habitat-sourced raw material or specific tool used]
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    size={16}
                    className={`shrink-0 mt-0.5 ${
                      isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                    }`}
                  />
                  <span>
                    [Placeholder: Traditional processing or ritual preparation method]
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2
                    size={16}
                    className={`shrink-0 mt-0.5 ${
                      isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                    }`}
                  />
                  <span>
                    [Placeholder: Technical, visual, or sacred result]
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 5. CONFLUENCE TAKEAWAY BANNER (FULL WIDTH AT BOTTOM)         */}
        {/* ============================================================ */}
        <section
          className={`bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl p-5 md:p-6 mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-4 transition-colors ${
            isDark ? 'text-amber-100' : 'text-amber-950'
          }`}
        >
          <div
            className={`p-3 rounded-full shrink-0 ${
              isDark
                ? 'bg-amber-900/40 text-amber-400 border border-amber-700/50'
                : 'bg-amber-100 text-amber-800 border border-amber-300'
            }`}
          >
            <Sparkles size={24} />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif text-lg md:text-xl font-bold">
              Curatorial Confluence &amp; Divergence
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed opacity-90">
              [Placeholder: A one-sentence takeaway highlighting the primary philosophical or material contrast between the two selected schools]
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
