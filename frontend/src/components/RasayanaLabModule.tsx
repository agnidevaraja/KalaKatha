import React, { useState } from 'react';
import {
  FlaskConical,
  Droplets,
  Layers,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';

interface RasayanaLabModuleProps {
  isDark: boolean;
  defaultContext?: string;
}

const CONTEXT_OPTIONS = [
  { id: 'sandbox', label: '[Placeholder: Full Multi-Tradition Sandbox]' },
  { id: 'tradition-1', label: '[Placeholder: Tradition 1 Regional Palette Only]' },
  { id: 'tradition-2', label: '[Placeholder: Tradition 2 Regional Palette Only]' },
  { id: 'tradition-3', label: '[Placeholder: Tradition 3 Regional Palette Only]' },
  { id: 'tradition-4', label: '[Placeholder: Tradition 4 Regional Palette Only]' },
  { id: 'tradition-5', label: '[Placeholder: Tradition 5 Regional Palette Only]' },
];

const RAW_MATERIALS = [
  {
    id: 'raw-1',
    title: '[Placeholder: Raw Material Name]',
    classification: '[Placeholder: Botanical / Mineral / Earth / Charred Carbon]',
    swatchColor: '#9E3B24',
    hexPlaceholder: '[Placeholder: #9E3B24]',
  },
  {
    id: 'raw-2',
    title: '[Placeholder: Raw Material Name]',
    classification: '[Placeholder: Botanical / Mineral / Earth / Charred Carbon]',
    swatchColor: '#C88A2B',
    hexPlaceholder: '[Placeholder: #C88A2B]',
  },
  {
    id: 'raw-3',
    title: '[Placeholder: Raw Material Name]',
    classification: '[Placeholder: Botanical / Mineral / Earth / Charred Carbon]',
    swatchColor: '#2B4C65',
    hexPlaceholder: '[Placeholder: #2B4C65]',
  },
  {
    id: 'raw-4',
    title: '[Placeholder: Raw Material Name]',
    classification: '[Placeholder: Botanical / Mineral / Earth / Charred Carbon]',
    swatchColor: '#2A2623',
    hexPlaceholder: '[Placeholder: #2A2623]',
  },
];

const NATURAL_BINDERS = [
  {
    id: 'binder-1',
    title: '[Placeholder: Natural Binder Name]',
    mechanism: '[Placeholder: Resin / Starch / Fermented Liquid / Animal-Safe Gum]',
  },
  {
    id: 'binder-2',
    title: '[Placeholder: Natural Binder Name]',
    mechanism: '[Placeholder: Resin / Starch / Fermented Liquid / Animal-Safe Gum]',
  },
  {
    id: 'binder-3',
    title: '[Placeholder: Natural Binder Name]',
    mechanism: '[Placeholder: Resin / Starch / Fermented Liquid / Animal-Safe Gum]',
  },
  {
    id: 'binder-4',
    title: '[Placeholder: Natural Binder Name]',
    mechanism: '[Placeholder: Resin / Starch / Fermented Liquid / Animal-Safe Gum]',
  },
];

const SURFACE_SUBSTRATES = [
  { id: 'surface-a', label: '[Surface A: Earthen Mud & Dung Plaster]' },
  { id: 'surface-b', label: '[Surface B: Unbleached Handwoven Fabric]' },
  { id: 'surface-c', label: '[Surface C: Handmade Cellulosic Rag Paper]' },
];

export const RasayanaLabModule: React.FC<RasayanaLabModuleProps> = ({
  isDark,
  defaultContext = 'sandbox',
}) => {
  const [selectedContext, setSelectedContext] = useState<string>(defaultContext);
  const [selectedRawId, setSelectedRawId] = useState<string | null>(null);
  const [selectedBinderId, setSelectedBinderId] = useState<string | null>(null);
  const [selectedSurfaceId, setSelectedSurfaceId] = useState<string>('surface-a');
  const [simulateMistake, setSimulateMistake] = useState<boolean>(false);
  const [isBreakdownExpanded, setIsBreakdownExpanded] = useState<boolean>(true);

  const selectedRaw = RAW_MATERIALS.find((r) => r.id === selectedRawId) || null;
  const selectedBinder = NATURAL_BINDERS.find((b) => b.id === selectedBinderId) || null;
  const isReady = Boolean(selectedRaw && selectedBinder);

  const handleReset = () => {
    setSelectedRawId(null);
    setSelectedBinderId(null);
    setSimulateMistake(false);
  };

  return (
    <div className="space-y-8">
      {/* ============================================================ */}
      {/* 1. STUDIO HEADER & CONTEXT FILTER                            */}
      {/* ============================================================ */}
      <div
        className={`rounded-2xl border p-6 sm:p-8 shadow-sm transition-colors ${
          isDark
            ? 'bg-stone-900 border-stone-800 text-stone-100'
            : 'bg-stone-50 border-stone-200 text-stone-900'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <FlaskConical
                size={18}
                className={isDark ? 'text-amber-400' : 'text-amber-800'}
              />
              <span className="text-xs font-bold uppercase tracking-widest text-amber-800 dark:text-amber-500">
                Prayoga &bull; Interactive Alchemy Lab
              </span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal tracking-tight">
              Rasāyana &bull; Material Chemistry Studio
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              [Placeholder: Instructions explaining how to select one raw source material and one natural binder to test pigment formation and surface adhesion]
            </p>
          </div>

          {/* Context Selector */}
          <div className="w-full lg:w-80 shrink-0 flex flex-col gap-1.5">
            <label
              htmlFor="rasayana-context-select"
              className="text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-500"
            >
              Studio Palette Context
            </label>
            <div className="relative">
              <select
                id="rasayana-context-select"
                value={selectedContext}
                onChange={(e) => setSelectedContext(e.target.value)}
                className={`w-full appearance-none px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-medium pr-10 cursor-pointer transition-colors focus:outline-none focus:ring-2 ${
                  isDark
                    ? 'bg-stone-950 border-stone-700 text-stone-100 focus:ring-amber-500/50'
                    : 'bg-white border-stone-300 text-stone-900 focus:ring-amber-700/40'
                }`}
              >
                {CONTEXT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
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
      </div>

      {/* ============================================================ */}
      {/* 2. DUAL INGREDIENT SELECTOR TRAYS                            */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Column 1: Raw Source Materials */}
        <div
          className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${
            isDark
              ? 'bg-stone-900/90 border-stone-800 text-stone-100'
              : 'bg-stone-50 border-stone-200 text-stone-900'
          }`}
        >
          <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-800 dark:text-amber-500 block">
                Step 1 &bull; Chromophore Source
              </span>
              <h3 className="font-serif text-lg sm:text-xl font-bold">
                Raw Source Materials
              </h3>
            </div>
            <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
              {selectedRawId ? '1 Selected' : 'Select 1'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {RAW_MATERIALS.map((raw, idx) => {
              const isSelected = selectedRawId === raw.id;
              return (
                <button
                  key={raw.id}
                  type="button"
                  onClick={() => setSelectedRawId(raw.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center gap-4 cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-amber-700 dark:ring-amber-500 bg-amber-50/70 dark:bg-amber-950/30 border-amber-700/50 dark:border-amber-500/50'
                      : isDark
                      ? 'bg-stone-950/60 border-stone-800 hover:border-stone-700'
                      : 'bg-white border-stone-200/90 hover:border-stone-300'
                  }`}
                >
                  {/* Thumbnail placeholder box */}
                  <div className="w-14 h-14 rounded-lg bg-stone-200 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 shrink-0 flex flex-col items-center justify-center text-[10px] font-mono text-stone-600 dark:text-stone-400">
                    <span
                      className="w-4 h-4 rounded-full mb-1 border border-black/20"
                      style={{ backgroundColor: raw.swatchColor }}
                    />
                    <span>RAW {idx + 1}</span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-serif text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100 truncate">
                        {raw.title}
                      </h4>
                      {isSelected && (
                        <CheckCircle2
                          size={16}
                          className="text-amber-700 dark:text-amber-400 shrink-0"
                        />
                      )}
                    </div>
                    <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 line-clamp-1">
                      {raw.classification}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Column 2: Natural Binders & Mordants */}
        <div
          className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${
            isDark
              ? 'bg-stone-900/90 border-stone-800 text-stone-100'
              : 'bg-stone-50 border-stone-200 text-stone-900'
          }`}
        >
          <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-800 dark:text-amber-500 block">
                Step 2 &bull; Fixative Vehicle
              </span>
              <h3 className="font-serif text-lg sm:text-xl font-bold">
                Natural Binders &amp; Mordants
              </h3>
            </div>
            <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
              {selectedBinderId ? '1 Selected' : 'Select 1'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {NATURAL_BINDERS.map((binder, idx) => {
              const isSelected = selectedBinderId === binder.id;
              return (
                <button
                  key={binder.id}
                  type="button"
                  onClick={() => setSelectedBinderId(binder.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center gap-4 cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-amber-700 dark:ring-amber-500 bg-amber-50/70 dark:bg-amber-950/30 border-amber-700/50 dark:border-amber-500/50'
                      : isDark
                      ? 'bg-stone-950/60 border-stone-800 hover:border-stone-700'
                      : 'bg-white border-stone-200/90 hover:border-stone-300'
                  }`}
                >
                  {/* Thumbnail placeholder box */}
                  <div className="w-14 h-14 rounded-lg bg-stone-200 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 shrink-0 flex flex-col items-center justify-center text-[10px] font-mono text-stone-600 dark:text-stone-400">
                    <Droplets size={14} className="mb-1 opacity-70" />
                    <span>BND {idx + 1}</span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-serif text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100 truncate">
                        {binder.title}
                      </h4>
                      {isSelected && (
                        <CheckCircle2
                          size={16}
                          className="text-amber-700 dark:text-amber-400 shrink-0"
                        />
                      )}
                    </div>
                    <p className="text-xs text-stone-600 dark:text-stone-400 mt-1 line-clamp-1">
                      {binder.mechanism}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 3. DYNAMIC SWATCH VIEWPORT & SURFACE TESTING CANVAS          */}
      {/* ============================================================ */}
      <div
        className={`rounded-2xl border p-6 sm:p-8 space-y-6 shadow-sm ${
          isDark
            ? 'bg-stone-900 border-stone-800 text-stone-100'
            : 'bg-stone-50 border-stone-200 text-stone-900'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-800 dark:text-amber-500 block">
              Step 3 &bull; Grinding &amp; Adhesion Viewport
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-bold">
              Dynamic Swatch Viewport &amp; Surface Testing Canvas
            </h3>
          </div>

          {isReady && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-stone-300 dark:border-stone-700 text-xs font-semibold uppercase tracking-wider text-stone-700 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>Reset Mortar</span>
            </button>
          )}
        </div>

        {!isReady ? (
          /* Empty State (Nothing selected) */
          <div className="w-full py-14 px-6 rounded-xl border-2 border-dashed border-stone-300 dark:border-stone-700 bg-stone-100/60 dark:bg-stone-950/50 flex flex-col items-center justify-center text-center space-y-3">
            <FlaskConical
              size={32}
              className="text-amber-800/60 dark:text-amber-500/60"
            />
            <p className="font-serif text-base sm:text-lg text-stone-700 dark:text-stone-300 max-w-lg">
              [Select one raw material and one binder to initiate the grinding simulation]
            </p>
          </div>
        ) : (
          /* Active/Successful State */
          <div className="space-y-6">
            {/* Simulated Color Swatch Block */}
            <div className="space-y-3">
              <div
                className={`w-full h-32 rounded-lg border border-stone-300 dark:border-stone-700 relative overflow-hidden flex items-end justify-between p-4 transition-all duration-300 ${
                  simulateMistake ? 'opacity-45 grayscale-[45%]' : 'opacity-100 shadow-inner'
                }`}
                style={{
                  backgroundColor: selectedRaw?.swatchColor || '#9E3B24',
                  backgroundImage: simulateMistake
                    ? 'repeating-linear-gradient(45deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, transparent 2px, transparent 10px)'
                    : undefined,
                }}
              >
                <div className="px-3 py-1.5 rounded-md bg-black/75 text-white backdrop-blur-md text-xs font-semibold tracking-wide">
                  [Placeholder: Authentic Traditional Pigment Name]
                </div>

                <div className="px-2.5 py-1 rounded bg-black/75 text-amber-300 font-mono text-xs backdrop-blur-md">
                  {selectedRaw?.hexPlaceholder}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-400">
                <span>
                  Active Formulation: <strong>{selectedRaw?.title}</strong> +{' '}
                  <strong>{selectedBinder?.title}</strong>
                </span>
                <span>
                  Active Surface:{' '}
                  <strong>
                    {SURFACE_SUBSTRATES.find((s) => s.id === selectedSurfaceId)?.label}
                  </strong>
                </span>
              </div>
            </div>

            {/* Surface Substrate Toggle */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 block">
                Surface Substrate Toggle (Test Adhesion):
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {SURFACE_SUBSTRATES.map((surface) => {
                  const isActive = selectedSurfaceId === surface.id;
                  return (
                    <button
                      key={surface.id}
                      type="button"
                      onClick={() => setSelectedSurfaceId(surface.id)}
                      className={`px-4 py-3 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        isActive
                          ? 'bg-amber-800 text-white border-amber-800 dark:bg-amber-500 dark:text-stone-950 dark:border-amber-500 shadow-sm'
                          : isDark
                          ? 'bg-stone-950 border-stone-800 text-stone-200 hover:border-stone-700'
                          : 'bg-white border-stone-200 text-stone-800 hover:border-stone-300'
                      }`}
                    >
                      <span>{surface.label}</span>
                      {isActive && <Layers size={14} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* "Simulate Common Mistake" Toggle Switch */}
            <div
              className={`p-4 sm:p-5 rounded-xl border transition-colors ${
                simulateMistake
                  ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800/70'
                  : isDark
                  ? 'bg-stone-950 border-stone-800'
                  : 'bg-white border-stone-200'
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-400 block">
                    Simulate Common Mistake
                  </span>
                  <label
                    htmlFor="mistake-toggle"
                    className="font-serif text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100 cursor-pointer"
                  >
                    Omit Traditional Binder / Skip Mordant Preparation
                  </label>
                </div>

                <button
                  id="mistake-toggle"
                  type="button"
                  role="switch"
                  aria-checked={simulateMistake}
                  onClick={() => setSimulateMistake(!simulateMistake)}
                  className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-amber-600 ${
                    simulateMistake
                      ? 'bg-rose-600'
                      : 'bg-stone-300 dark:bg-stone-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      simulateMistake ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Failure Alert Card when toggled ON */}
              {simulateMistake && (
                <div className="mt-4 pt-4 border-t border-rose-200 dark:border-rose-800/60 flex items-start gap-3 text-rose-950 dark:text-rose-200">
                  <AlertTriangle
                    size={18}
                    className="text-rose-600 dark:text-rose-400 shrink-0 mt-0.5"
                  />
                  <div className="space-y-1 text-xs sm:text-sm leading-relaxed">
                    <strong className="block font-semibold uppercase tracking-wider text-xs text-rose-700 dark:text-rose-300">
                      Material Failure Detected (Faded / Cracked / Running Wash)
                    </strong>
                    <p>
                      [Placeholder: Detailed explanation of what physical or chemical failure occurred due to omitting the authentic traditional binder or step]
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ============================================================ */}
      {/* 4. REACTION & MATERIAL SCIENCE BREAKDOWN CARD                */}
      {/* ============================================================ */}
      <div
        className={`rounded-2xl border overflow-hidden transition-colors ${
          isDark
            ? 'bg-stone-900 border-stone-800 text-stone-100'
            : 'bg-stone-50 border-stone-200 text-stone-900'
        }`}
      >
        <button
          type="button"
          onClick={() => setIsBreakdownExpanded(!isBreakdownExpanded)}
          aria-expanded={isBreakdownExpanded}
          className="w-full p-5 sm:p-6 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-stone-100/70 dark:hover:bg-stone-800/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400">
              <Sparkles size={20} />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-800 dark:text-amber-500 block">
                Step 4 &bull; Epistemological &amp; Chemical Analysis
              </span>
              <h3 className="font-serif text-lg sm:text-xl font-bold">
                Reaction &amp; Material Science Breakdown
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-75">
            <span>{isBreakdownExpanded ? 'Collapse' : 'Expand'}</span>
            {isBreakdownExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        </button>

        {isBreakdownExpanded && (
          <div className="p-5 sm:p-6 pt-0 border-t border-stone-200 dark:border-stone-800 grid grid-cols-1 md:grid-cols-3 gap-5 mt-5">
            {/* Panel 1 - Natural Science */}
            <div
              className={`p-5 rounded-xl border space-y-2 ${
                isDark
                  ? 'bg-stone-950/70 border-stone-800'
                  : 'bg-white border-stone-200'
              }`}
            >
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-800 dark:text-amber-500 block">
                Panel 1 &bull; Natural Science
              </span>
              <h4 className="font-serif text-base font-bold">
                Chemical &amp; Physical Reaction
              </h4>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                [Placeholder: Scientific explanation of the chemical or physical reaction between this raw source and the selected binder]
              </p>
            </div>

            {/* Panel 2 - Surface Adhesion */}
            <div
              className={`p-5 rounded-xl border space-y-2 ${
                isDark
                  ? 'bg-stone-950/70 border-stone-800'
                  : 'bg-white border-stone-200'
              }`}
            >
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-800 dark:text-amber-500 block">
                Panel 2 &bull; Surface Adhesion
              </span>
              <h4 className="font-serif text-base font-bold">
                Substrate Bonding Mechanics
              </h4>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                [Placeholder: Breakdown of how the binder forms mechanical or chemical bonds with the selected substrate]
              </p>
            </div>

            {/* Panel 3 - Traditional Wisdom */}
            <div
              className={`p-5 rounded-xl border space-y-2 ${
                isDark
                  ? 'bg-stone-950/70 border-stone-800'
                  : 'bg-white border-stone-200'
              }`}
            >
              <span className="text-[11px] font-bold uppercase tracking-widest text-amber-800 dark:text-amber-500 block">
                Panel 3 &bull; Traditional Wisdom
              </span>
              <h4 className="font-serif text-base font-bold">
                Ecological &amp; Lineage Stewardship
              </h4>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                [Placeholder: Curatorial explanation of why indigenous artisans selected this specific local resource instead of synthetic substitutes]
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

