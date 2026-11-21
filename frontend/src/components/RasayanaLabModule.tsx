import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import {
  ResetBatch,
  SpotlightRosette,
  ChevronDown,
  ChevronUp,
} from './ArchivalIcons';

interface RasayanaLabModuleProps {
  isDark: boolean;
}

interface RawMaterial {
  id: string;
  title: string;
  classification: string;
  swatchColor: string;
  hexCode: string;
  traditions: string[];
  description: string;
}

interface NaturalBinder {
  id: string;
  title: string;
  mechanism: string;
  traditions: string[];
  description: string;
}

interface SurfaceSubstrate {
  id: string;
  label: string;
  porosity: string;
  description: string;
}

type BinderAmount = 'low' | 'balanced' | 'high';

const CONTEXT_OPTIONS = [
  { id: 'sandbox', label: 'Pan-Indian Multi-Tradition Sandbox' },
  { id: 'tradition-1', label: 'North Sahyadri Warli Palette (Maharashtra)' },
  { id: 'tradition-2', label: 'Coromandel Kalamkari Palette (Andhra Pradesh)' },
  { id: 'tradition-3', label: 'Mithila Madhubani Palette (Bihar)' },
  { id: 'tradition-4', label: 'Pardhan Gond Forest Palette (Madhya Pradesh)' },
  { id: 'tradition-5', label: 'Mewar Phad Sacred Scroll Palette (Rajasthan)' },
];

const RAW_MATERIALS: RawMaterial[] = [
  {
    id: 'raw-geru',
    title: 'Geru (Red Ochre Earth)',
    classification: 'Natural Earth Pigment',
    swatchColor: '#9E3B24',
    hexCode: '#9E3B24',
    traditions: ['sandbox', 'tradition-1', 'tradition-4', 'tradition-5'],
    description: 'Mined from hillside clay deposits and ground into a warm terracotta powder that gives deep, sunfast red tones.',
  },
  {
    id: 'raw-hartal',
    title: 'Hartal (Golden Orpiment Stone)',
    classification: 'Natural Mineral Crystal',
    swatchColor: '#E5B82C',
    hexCode: '#E5B82C',
    traditions: ['sandbox', 'tradition-5'],
    description: 'A volcanic stone crushed in granite mortars to produce a luminous, pest-resistant yellow that never fades with age.',
  },
  {
    id: 'raw-kasim',
    title: 'Kasim Kaaram (Fermented Iron Ink)',
    classification: 'Fermented Iron Solution',
    swatchColor: '#1F1C1A',
    hexCode: '#1F1C1A',
    traditions: ['sandbox', 'tradition-2'],
    description: 'Rusted iron fermented with jaggery and palm water to produce a dark liquor that reacts with cloth tannins to form permanent black.',
  },
  {
    id: 'raw-peeth',
    title: 'Tandulache Peeth (Rice Paste)',
    classification: 'Ground Rice Starch',
    swatchColor: '#F5F2EB',
    hexCode: '#F5F2EB',
    traditions: ['sandbox', 'tradition-1'],
    description: 'Local unpolished rice soaked overnight and stone-ground with water into a smooth paste that dries into a luminous, sacred white.',
  },
  {
    id: 'raw-hinglu',
    title: 'Hinglu (Natural Cinnabar Ore)',
    classification: 'Natural Mineral Ore',
    swatchColor: '#C4281C',
    hexCode: '#C4281C',
    traditions: ['sandbox', 'tradition-5'],
    description: 'Dense scarlet ore crushed in stone mortars and washed in water to yield a brilliant, eternal vermilion red.',
  },
  {
    id: 'raw-neel',
    title: 'Neel (Wild Indigo Leaves)',
    classification: 'Botanical Leaf Dye',
    swatchColor: '#26425A',
    hexCode: '#26425A',
    traditions: ['sandbox', 'tradition-2', 'tradition-3'],
    description: 'Fermented leaves of the wild indigo plant yield a deep, cooling blue that sets permanently into natural fibers.',
  },
  {
    id: 'raw-haldi',
    title: 'Pili Haldi (Turmeric Rhizome)',
    classification: 'Botanical Root Dye',
    swatchColor: '#DDA022',
    hexCode: '#DDA022',
    traditions: ['sandbox', 'tradition-3'],
    description: 'Fresh turmeric roots boiled and ground into an aromatic paste that yields bright warm yellows and shifts to crimson when mixed with lime.',
  },
  {
    id: 'raw-manjistha',
    title: 'Manjistha (Indian Madder Root)',
    classification: 'Botanical Root Dye',
    swatchColor: '#8C2424',
    hexCode: '#8C2424',
    traditions: ['sandbox', 'tradition-2', 'tradition-3'],
    description: 'Woody climbing roots boiled in copper vessels to release a rich crimson that locks into cloth when mordanted with alum.',
  },
  {
    id: 'raw-chui',
    title: 'Chui Mitti (White Forest Clay)',
    classification: 'Riverbed White Clay',
    swatchColor: '#EBE7DE',
    hexCode: '#EBE7DE',
    traditions: ['sandbox', 'tradition-4'],
    description: 'Soft white clay gathered from dry forest riverbeds, washed and strained through muslin cloth to provide clean, opaque grounds.',
  },
];

const NATURAL_BINDERS: NaturalBinder[] = [
  {
    id: 'binder-babool',
    title: 'Babool Gum / Dink (Acacia)',
    mechanism: 'Soluble Tree Gum',
    traditions: ['sandbox', 'tradition-1', 'tradition-3', 'tradition-5'],
    description: 'Gentle resin from the babool tree that holds pigment particles together, keeping dried paint flexible so it does not flake off.',
  },
  {
    id: 'binder-tamarind',
    title: 'Tamarind Seed Paste',
    mechanism: 'Seed Kernel Paste',
    traditions: ['sandbox', 'tradition-4'],
    description: 'Roasted and boiled tamarind seeds ground into a strong paste that binds heavy clay and mineral earth firmly to plaster and paper.',
  },
  {
    id: 'binder-milk',
    title: 'Raw Buffalo Milk & Casein',
    mechanism: 'Natural Milk Emulsion',
    traditions: ['sandbox', 'tradition-2'],
    description: 'Natural butterfats coat the cotton cloth to stop watery dyes from bleeding sideways, while milk proteins anchor colors to the fibers.',
  },
  {
    id: 'binder-neem',
    title: 'Neem Bark Gum',
    mechanism: 'Protective Tree Resin',
    traditions: ['sandbox', 'tradition-3'],
    description: 'Natural gum tapped from neem bark that keeps fine ink particles floating evenly so pen lines flow smoothly without clumping.',
  },
  {
    id: 'binder-kalp',
    title: 'Kalp Starch (Flour Paste)',
    mechanism: 'Cooked Flour Paste',
    traditions: ['sandbox', 'tradition-5'],
    description: 'Slow-cooked wheat flour paste worked into cotton cloth to create a smooth, flexible foundation that cushions paint when scrolls are rolled.',
  },
  {
    id: 'binder-alum',
    title: 'Potash Alum / Phitkari',
    mechanism: 'Natural Mineral Fixative',
    traditions: ['sandbox', 'tradition-2'],
    description: 'Natural salt that anchors vegetable dyes deep into cloth fibers, turning plant colors into permanent, wash-resistant shades.',
  },
];

const SURFACE_SUBSTRATES: SurfaceSubstrate[] = [
  {
    id: 'sub-mud',
    label: 'Wattle & Daub Mud Plaster',
    porosity: 'High Absorption',
    description: 'An earthen wall of clay and straw that drinks paint in quickly, needing a gentle natural gum so the dry color stays bonded.',
  },
  {
    id: 'sub-cloth',
    label: 'Handwoven Cotton Gada (Cloth)',
    porosity: 'Medium Absorption',
    description: 'Pure unbleached cotton that readily pulls in liquids, needing milk fat or wheat starch sizing so delicate lines stay sharp.',
  },
  {
    id: 'sub-paper',
    label: 'Gobar-Primed Vasli (Paper)',
    porosity: 'Low Absorption',
    description: 'Layered handmade rag paper smoothed with a fine clay and dung wash, giving a matte surface ideal for fine pen and brush work.',
  },
];

export const RasayanaLabModule: React.FC<RasayanaLabModuleProps> = ({ isDark }) => {
  const [selectedContext, setSelectedContext] = useState<string>('sandbox');
  const [selectedRawId, setSelectedRawId] = useState<string | null>(null);
  const [selectedBinderId, setSelectedBinderId] = useState<string | null>(null);
  const [selectedSurfaceId, setSelectedSurfaceId] = useState<string>('sub-mud');
  const [binderAmount, setBinderAmount] = useState<BinderAmount>('balanced');
  const [isBreakdownExpanded, setIsBreakdownExpanded] = useState<boolean>(true);
  const { recordRasayanaExperiment } = useUser();

  useEffect(() => {
    if (selectedRawId && selectedBinderId) {
      const traditionMap: Record<string, string> = {
        'tradition-1': 'warli',
        'tradition-2': 'kalamkari',
        'tradition-3': 'madhubani',
        'tradition-4': 'gond',
        'tradition-5': 'phad',
      };
      const traditionSlug = traditionMap[selectedContext] || 'general';
      const experimentKey = `${selectedRawId}_${selectedBinderId}_${selectedSurfaceId}_${binderAmount}`;
      recordRasayanaExperiment(experimentKey, traditionSlug);
    }
  }, [selectedRawId, selectedBinderId, selectedSurfaceId, binderAmount, selectedContext, recordRasayanaExperiment]);

  const filteredRawMaterials = RAW_MATERIALS.filter((item) =>
    item.traditions.includes(selectedContext)
  );
  const filteredBinders = NATURAL_BINDERS.filter((item) =>
    item.traditions.includes(selectedContext)
  );

  const selectedRaw = RAW_MATERIALS.find((r) => r.id === selectedRawId) || null;
  const selectedBinder = NATURAL_BINDERS.find((b) => b.id === selectedBinderId) || null;
  const selectedSurface =
    SURFACE_SUBSTRATES.find((s) => s.id === selectedSurfaceId) || SURFACE_SUBSTRATES[0];

  const isReady = selectedRaw !== null && selectedBinder !== null;

  const handleReset = () => {
    setSelectedRawId(null);
    setSelectedBinderId(null);
    setBinderAmount('balanced');
  };

  const getBlendedFormulation = () => {
    if (!selectedRaw) {
      return {
        name: 'Unformulated Medium',
        color: '#E0D7C7',
        hex: '#E0D7C7',
      };
    }
    if (!selectedBinder) {
      return {
        name: `${selectedRaw.title} (Unbound)`,
        color: selectedRaw.hexCode,
        hex: selectedRaw.hexCode,
      };
    }

    const combinations: Record<string, { name: string; hex: string }> = {
      'raw-geru_binder-babool': { name: 'Geru Red Ochre Tempera', hex: '#A33D26' },
      'raw-geru_binder-tamarind': { name: 'Gond Red Ochre Paste', hex: '#94351F' },
      'raw-hartal_binder-kalp': { name: 'Phad Orpiment Gold Tempera', hex: '#E5B82C' },
      'raw-hartal_binder-babool': { name: 'Phad Orpiment Gum Paint', hex: '#E5B82C' },
      'raw-kasim_binder-milk': { name: 'Kalamkari Ferric-Tannate Black', hex: '#1C1917' },
      'raw-peeth_binder-babool': { name: 'Warli Sacred Rice Paste', hex: '#FAF6EE' },
      'raw-hinglu_binder-kalp': { name: 'Phad Cinnabar Vermilion Glaze', hex: '#C4281C' },
      'raw-hinglu_binder-babool': { name: 'Phad Cinnabar Gum Paint', hex: '#C4281C' },
      'raw-neel_binder-milk': { name: 'Kalamkari Wild Indigo Wash', hex: '#233B54' },
      'raw-neel_binder-alum': { name: 'Srikalahasti Indigo Lake', hex: '#233B54' },
      'raw-neel_binder-neem': { name: 'Mithila Indigo Ink', hex: '#233B54' },
      'raw-haldi_binder-neem': { name: 'Mithila Curcumin Yellow Ink', hex: '#D99B1D' },
      'raw-haldi_binder-babool': { name: 'Mithila Turmeric Tempera', hex: '#D99B1D' },
      'raw-manjistha_binder-alum': { name: 'Srikalahasti Madder Red Lake', hex: '#872020' },
      'raw-manjistha_binder-milk': { name: 'Kalamkari Madder Wash', hex: '#872020' },
      'raw-chui_binder-tamarind': { name: 'Pardhan Kaolinite White Mural Tempera', hex: '#F0EBE1' },
    };

    const pairKey = `${selectedRaw.id}_${selectedBinder.id}`;
    if (combinations[pairKey]) {
      return {
        name: combinations[pairKey].name,
        color: combinations[pairKey].hex,
        hex: combinations[pairKey].hex,
      };
    }

    return {
      name: `${selectedRaw.title} + ${selectedBinder.title}`,
      color: selectedRaw.hexCode,
      hex: selectedRaw.hexCode,
    };
  };

  const formulation = getBlendedFormulation();

  // Tradition match detection
  const getTraditionMatch = () => {
    if (!selectedRaw || !selectedBinder) return null;

    // 1. Warli: Rice Paste / Geru + Babool Gum + Mud Plaster
    if (
      selectedSurface.id === 'sub-mud' &&
      (selectedRaw.id === 'raw-peeth' || selectedRaw.id === 'raw-geru') &&
      selectedBinder.id === 'binder-babool'
    ) {
      return {
        title: 'Traditional match - Warli wall painting',
        description:
          'Warli women paint ritual marriage chowks and spiral dances onto red ochre mud walls using chewed bamboo sticks.',
      };
    }

    // 2. Kalamkari: Fermented Iron / Madder / Indigo + Buffalo Milk / Alum + Cotton Cloth
    if (
      selectedSurface.id === 'sub-cloth' &&
      (selectedRaw.id === 'raw-kasim' || selectedRaw.id === 'raw-manjistha' || selectedRaw.id === 'raw-neel') &&
      (selectedBinder.id === 'binder-milk' || selectedBinder.id === 'binder-alum')
    ) {
      return {
        title: 'Traditional match - Srikalahasti Kalamkari',
        description:
          'Artisans draw temple narratives onto buffalo-milk treated cotton cloth using hand-carved bamboo kalam pens.',
      };
    }

    // 3. Madhubani / Mithila: Turmeric / Madder / Indigo / Geru + Neem Gum / Babool Gum + Paper / Mud Wall
    if (
      (selectedSurface.id === 'sub-paper' || selectedSurface.id === 'sub-mud') &&
      (selectedRaw.id === 'raw-haldi' || selectedRaw.id === 'raw-manjistha' || selectedRaw.id === 'raw-neel' || selectedRaw.id === 'raw-geru') &&
      (selectedBinder.id === 'binder-neem' || selectedBinder.id === 'binder-babool')
    ) {
      return {
        title: 'Traditional match - Mithila Madhubani painting',
        description:
          'Mithila women paint sacred matrimonial Kohbar and cosmic symbols on treated paper or mud walls using fine bamboo twigs.',
      };
    }

    // 4. Gond: White Clay / Geru / Turmeric + Tamarind Seed Paste + Mud Wall / Paper
    if (
      (selectedSurface.id === 'sub-mud' || selectedSurface.id === 'sub-paper') &&
      (selectedRaw.id === 'raw-chui' || selectedRaw.id === 'raw-geru' || selectedRaw.id === 'raw-haldi') &&
      selectedBinder.id === 'binder-tamarind'
    ) {
      return {
        title: 'Traditional match - Pardhan Gond forest art',
        description:
          'Pardhan Gond artists paint sacred nature deities and forest life across mud walls and paper using fine repetitive line-hatching.',
      };
    }

    // 5. Phad: Cinnabar / Orpiment / Geru + Kalp Starch / Babool Gum + Cotton Cloth
    if (
      selectedSurface.id === 'sub-cloth' &&
      (selectedRaw.id === 'raw-hinglu' || selectedRaw.id === 'raw-hartal' || selectedRaw.id === 'raw-geru') &&
      (selectedBinder.id === 'binder-kalp' || selectedBinder.id === 'binder-babool')
    ) {
      return {
        title: 'Traditional match - Mewar Phad scroll painting',
        description:
          'Chitera painters size long handwoven cotton scrolls with boiled flour paste and burnish them with cowrie shells before applying stone colors.',
      };
    }

    // Cross-tradition mix fallback
    const surfaceNotes: Record<string, string> = {
      'raw-peeth': 'Rice paste is traditionally painted on earthen mud walls in Warli tribal homes.',
      'raw-kasim': 'Fermented iron ink is traditionally painted on milk-treated cotton cloth in Kalamkari.',
      'raw-neel': 'Wild indigo dye is traditionally mordanted with alum onto handwoven cotton in Kalamkari.',
      'raw-hinglu': 'Natural cinnabar is traditionally applied to sized handwoven cotton scrolls in Phad art.',
      'raw-hartal': 'Golden orpiment stone is traditionally painted onto starched cotton scrolls in Phad art.',
      'raw-haldi': 'Turmeric yellow is traditionally applied with neem gum on paper or mud walls in Mithila art.',
      'raw-manjistha': 'Indian madder root is traditionally mordanted with alum onto handwoven cotton in Kalamkari.',
      'raw-chui': 'White river clay is traditionally bound with tamarind seed paste on mud walls in Gond art.',
      'raw-geru': 'Red ochre earth is traditionally painted onto mud walls in Warli and Gond villages.',
    };

    return {
      title: 'Cross-tradition mix',
      description: surfaceNotes[selectedRaw.id] || 'This formulation blends materials from different traditional painting practices.',
    };
  };

  const traditionMatch = getTraditionMatch();

  return (
    <div className="w-full max-w-full overflow-x-hidden space-y-8">
      {/* ============================================================ */}
      {/* 1. STUDIO HEADER & CONTEXT FILTER                            */}
      {/* ============================================================ */}
      <div
        className={`rounded-2xl border p-6 sm:p-8 shadow-sm transition-colors ${
          isDark
            ? 'bg-[#181614] border-[#2C2621] text-[#FAF6EE]'
            : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span
              className={`text-xs uppercase tracking-widest font-semibold block ${
                isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
              }`}
            >
              MATERIAL SCIENCE &amp; SACRED CRAFT
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight">
              Rasāyana Studio
            </h2>
            <p className="text-sm text-current/80 leading-relaxed">
              Select an earth, mineral, or plant color alongside a traditional natural binder. Test how the paint behaves across earthen walls, woven cloth, and paper, and adjust the binder amount to see how the paint holds.
            </p>
          </div>

          {/* Context Selector */}
          <div className="w-full lg:w-84 shrink-0 flex flex-col gap-1.5">
            <label
              htmlFor="rasayana-context-select"
              className={`text-xs font-semibold uppercase tracking-wider ${
                isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
              }`}
            >
              Studio Palette Context
            </label>
            <div className="relative">
              <select
                id="rasayana-context-select"
                value={selectedContext}
                onChange={(e) => {
                  setSelectedContext(e.target.value);
                  setSelectedRawId(null);
                  setSelectedBinderId(null);
                  setBinderAmount('balanced');
                }}
                className={`w-full appearance-none px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-medium pr-10 cursor-pointer transition-colors focus:outline-none focus:ring-2 ${
                  isDark
                    ? 'bg-[#0D0C0B] border-[#2C2621] text-[#EDE5D8] focus:ring-[#EBB146]/50'
                    : 'bg-[#FAF6EE] border-[#D6CBB9] text-[#181513] focus:ring-[#B33925]/40'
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {/* Column 1: Raw Source Materials */}
        <div
          className={`w-full min-w-0 p-5 sm:p-7 rounded-2xl border shadow-sm space-y-4 ${
            isDark
              ? 'bg-[#181614] border-[#2C2621] text-[#FAF6EE]'
              : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
          }`}
        >
          <div className="border-b pb-3 border-current/10">
            <span className="text-[11px] uppercase tracking-wider font-semibold opacity-60 block mb-1">
              RAW COLOR SOURCE
            </span>
            <h3 className="font-serif text-2xl font-normal">
              Raw Source Materials
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto pr-1">
            {filteredRawMaterials.map((raw) => {
              const isSelected = selectedRawId === raw.id;
              return (
                <button
                  key={raw.id}
                  type="button"
                  onClick={() => setSelectedRawId(raw.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                    isSelected
                      ? isDark
                        ? 'ring-2 ring-[#EBB146] bg-[#EBB146]/10 border-[#EBB146]'
                        : 'ring-2 ring-[#B33925] bg-[#B33925]/10 border-[#B33925]'
                      : isDark
                      ? 'bg-[#141210] border-[#2C2621] hover:border-[#EBB146]/40 hover:bg-[#1E1B18]'
                      : 'bg-[#FDFBF7] border-[#E0D7C7] hover:border-[#B33925]/40 hover:bg-white'
                  }`}
                >
                  {/* Swatch color chip */}
                  <span
                    className="w-5 h-5 rounded-full border border-black/20 shrink-0 mt-0.5 shadow-sm"
                    style={{ backgroundColor: raw.swatchColor }}
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                      <h4 className="font-serif text-base sm:text-lg font-normal text-current leading-snug">
                        {raw.title}
                      </h4>
                      <span className="text-[11px] font-sans opacity-60 shrink-0">
                        {raw.classification}
                      </span>
                    </div>
                    <p className="text-xs text-current/75 mt-1 leading-relaxed">
                      {raw.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Column 2: Natural Binders & Mordants */}
        <div
          className={`w-full min-w-0 p-5 sm:p-7 rounded-2xl border shadow-sm space-y-4 ${
            isDark
              ? 'bg-[#181614] border-[#2C2621] text-[#FAF6EE]'
              : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
          }`}
        >
          <div className="border-b pb-3 border-current/10">
            <span className="text-[11px] uppercase tracking-wider font-semibold opacity-60 block mb-1">
              NATURAL BINDER OR FIXATIVE
            </span>
            <h3 className="font-serif text-2xl font-normal">
              Natural Binders &amp; Mordants
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3 max-h-96 overflow-y-auto pr-1">
            {filteredBinders.map((binder) => {
              const isSelected = selectedBinderId === binder.id;
              return (
                <button
                  key={binder.id}
                  type="button"
                  onClick={() => setSelectedBinderId(binder.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                    isSelected
                      ? isDark
                        ? 'ring-2 ring-[#EBB146] bg-[#EBB146]/10 border-[#EBB146]'
                        : 'ring-2 ring-[#B33925] bg-[#B33925]/10 border-[#B33925]'
                      : isDark
                      ? 'bg-[#141210] border-[#2C2621] hover:border-[#EBB146]/40 hover:bg-[#1E1B18]'
                      : 'bg-[#FDFBF7] border-[#E0D7C7] hover:border-[#B33925]/40 hover:bg-white'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                      <h4 className="font-serif text-base sm:text-lg font-normal text-current leading-snug">
                        {binder.title}
                      </h4>
                      <span className="text-[11px] font-sans opacity-60 shrink-0">
                        {binder.mechanism}
                      </span>
                    </div>
                    <p className="text-xs text-current/75 mt-1 leading-relaxed">
                      {binder.description}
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
        className={`p-6 sm:p-8 rounded-2xl border shadow-sm space-y-6 ${
          isDark
            ? 'bg-[#181614] border-[#2C2621] text-[#FAF6EE]'
            : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4 border-current/10">
          <div>
            <span
              className={`text-xs uppercase tracking-widest font-semibold block ${
                isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
              }`}
            >
              PAINT FORMULATION &amp; TESTING
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal mt-0.5">
              Paint Swatch &amp; Surface Readout
            </h2>
          </div>

          {isReady && (
            <button
              type="button"
              onClick={handleReset}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                isDark
                  ? 'border-[#2C2621] bg-[#141210] text-[#EDE5D8] hover:border-[#EBB146]/40'
                  : 'border-[#E0D7C7] bg-[#FDFBF7] text-[#181513] hover:border-[#B33925]/40'
              }`}
            >
              <ResetBatch size={13} />
              <span>Reset Selection</span>
            </button>
          )}
        </div>

        {!isReady ? (
          /* Empty State */
          <div
            className={`w-full py-12 px-6 rounded-xl border-2 border-dashed flex flex-col items-center justify-center text-center space-y-2.5 ${
              isDark
                ? 'border-[#2C2621] bg-[#0D0C0B]/60'
                : 'border-[#E0D7C7] bg-[#F4EFE5]/50'
            }`}
          >
            <p className="font-serif text-base sm:text-lg text-current/80 max-w-lg leading-relaxed">
              Select one raw source material and one natural binder above to formulate the paint.
            </p>
          </div>
        ) : (
          /* Active State */
          <div className="space-y-6">
            {/* Color Swatch Block */}
            <div className="space-y-2">
              <div
                className={`w-full h-32 rounded-xl border relative overflow-hidden transition-all duration-300 shadow-sm ${
                  isDark ? 'border-[#2C2621]' : 'border-[#E0D7C7]'
                }`}
                style={{
                  backgroundColor: formulation.color,
                  opacity: binderAmount === 'low' ? 0.55 : 1,
                }}
              >
                {/* High Binder: Subtle cracked texture overlay */}
                {binderAmount === 'high' && (
                  <svg
                    className="absolute inset-0 w-full h-full pointer-events-none opacity-45 mix-blend-multiply dark:mix-blend-screen"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 400 128"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M30,0 L45,35 L38,60 L55,95 L50,128 M45,35 L75,45 M38,60 L20,75 L15,128 M140,0 L135,40 L150,70 L142,100 L148,128 M135,40 L115,55 L90,60 M150,70 L175,85 L190,128 M260,0 L250,30 L265,65 L255,90 L262,128 M250,30 L230,40 M265,65 L290,75 L300,128 M350,0 L360,45 L345,80 L355,128 M360,45 L385,55"
                      fill="none"
                      stroke={isDark ? '#FFFFFF' : '#000000'}
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </div>

              {/* Formulation Name & Hex - Clean Plain Text */}
              <div className="flex flex-wrap items-baseline justify-between gap-2 pt-1">
                <span className="font-serif text-lg font-normal text-current">
                  {formulation.name}
                </span>
                <span className="font-mono text-xs opacity-60">
                  {formulation.hex}
                </span>
              </div>
            </div>

            {/* Simple, Calm Binder Amount Control */}
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider opacity-70 block">
                Binder Amount:
              </span>
              <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-current/15 bg-current/5">
                {(['low', 'balanced', 'high'] as const).map((amt) => {
                  const isSelected = binderAmount === amt;
                  const labels = { low: 'Low', balanced: 'Balanced', high: 'High' };
                  return (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setBinderAmount(amt)}
                      className={`px-4 py-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                        isSelected
                          ? isDark
                            ? 'bg-[#EBB146] text-[#0D0C0B] font-semibold shadow-sm'
                            : 'bg-[#B33925] text-white font-semibold shadow-sm'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      {labels[amt]}
                    </button>
                  );
                })}
              </div>

              {/* Binder state description text */}
              <p className="text-xs sm:text-sm text-current/80 leading-relaxed pt-0.5">
                {binderAmount === 'low' &&
                  'Without enough natural gum or milk fat, the dry pigment stays powdery and rubs off on touch.'}
                {binderAmount === 'balanced' &&
                  'The natural binder holds the pigment onto the surface while staying flexible.'}
                {binderAmount === 'high' &&
                  'Too much gum pulls tight as it dries, causing the paint to crack when a cloth scroll is rolled up.'}
              </p>
            </div>

            {/* Surface Substrate Toggle */}
            <div className="space-y-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider opacity-70 block">
                Surface Substrate:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {SURFACE_SUBSTRATES.map((surface) => {
                  const isActive = selectedSurfaceId === surface.id;
                  return (
                    <button
                      key={surface.id}
                      type="button"
                      onClick={() => setSelectedSurfaceId(surface.id)}
                      className={`px-4 py-3 rounded-xl border text-xs text-left transition-all cursor-pointer ${
                        isActive
                          ? isDark
                            ? 'bg-[#EBB146] text-[#0D0C0B] border-[#EBB146] shadow-sm font-semibold'
                            : 'bg-[#B33925] text-white border-[#B33925] shadow-sm font-semibold'
                          : isDark
                          ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8] hover:border-[#EBB146]/40'
                          : 'bg-[#FDFBF7] border-[#E0D7C7] text-[#181513] hover:border-[#B33925]/40'
                      }`}
                    >
                      <span className="block leading-snug">{surface.label}</span>
                      <span className="text-[10px] opacity-65 block mt-0.5">
                        {surface.porosity}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quiet Tradition Match Note at the Bottom */}
            {traditionMatch && (
              <div className="pt-4 border-t border-current/10 space-y-1">
                <div className="font-serif text-base sm:text-lg font-normal text-current">
                  {traditionMatch.title}
                </div>
                <p className="text-xs sm:text-sm text-current/80 leading-relaxed">
                  {traditionMatch.description}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ============================================================ */}
      {/* 4. REACTION & MATERIAL SCIENCE BREAKDOWN CARD                */}
      {/* ============================================================ */}
      <div
        className={`rounded-2xl border overflow-hidden transition-colors shadow-sm ${
          isDark
            ? 'bg-[#181614] border-[#2C2621] text-[#FAF6EE]'
            : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
        }`}
      >
        <button
          type="button"
          onClick={() => setIsBreakdownExpanded(!isBreakdownExpanded)}
          aria-expanded={isBreakdownExpanded}
          className="w-full p-5 sm:p-6 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-current/5 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                isDark
                  ? 'bg-[#EBB146]/15 text-[#EBB146]'
                  : 'bg-[#B33925]/10 text-[#B33925]'
              }`}
            >
              <SpotlightRosette size={20} />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider font-semibold opacity-60 block mb-0.5">
                CRAFT SCIENCE &amp; ARCHIVAL KNOWLEDGE
              </span>
              <h3 className="font-serif text-2xl font-normal">
                How the Paint Works
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider opacity-75">
            <span>{isBreakdownExpanded ? 'Collapse' : 'Expand'}</span>
            {isBreakdownExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        </button>

        {isBreakdownExpanded && (
          <div className="p-5 sm:p-6 pt-0 border-t border-current/10 grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5 mt-5">
            {/* Panel 1 */}
            <div
              className={`w-full min-w-0 p-5 rounded-xl border flex flex-col justify-between ${
                isDark
                  ? 'bg-[#141210] border-[#2C2621]'
                  : 'bg-[#FDFBF7] border-[#E0D7C7]'
              }`}
            >
              <div>
                <h4 className="font-serif text-xl font-normal mb-2 text-current">
                  Natural Paint Interaction
                </h4>
                <p className="text-xs sm:text-sm text-current/80 leading-relaxed mb-4">
                  {selectedRaw && selectedBinder
                    ? `${selectedRaw.title} is blended with ${selectedBinder.title}. ${selectedBinder.description}`
                    : 'Select a raw color source and a natural binder above to see how they work together.'}
                </p>
              </div>
              <div
                className={`p-3 rounded-lg border text-xs leading-relaxed ${
                  isDark
                    ? 'bg-[#0D0C0B] border-[#2C2621] text-[#EDE5D8]/80'
                    : 'bg-[#F4EFE5] border-[#E0D7C7] text-[#181513]/80'
                }`}
              >
                <strong className="block font-sans uppercase text-[10px] tracking-wider mb-0.5 opacity-70">
                  Binder Action:
                </strong>
                <span>
                  {selectedBinder ? selectedBinder.mechanism : 'Awaiting selection'}
                </span>
              </div>
            </div>

            {/* Panel 2 */}
            <div
              className={`w-full min-w-0 p-5 rounded-xl border flex flex-col justify-between ${
                isDark
                  ? 'bg-[#141210] border-[#2C2621]'
                  : 'bg-[#FDFBF7] border-[#E0D7C7]'
              }`}
            >
              <div>
                <h4 className="font-serif text-xl font-normal mb-2 text-current">
                  Surface Adhesion
                </h4>
                <p className="text-xs sm:text-sm text-current/80 leading-relaxed mb-4">
                  {selectedSurface.description}
                </p>
              </div>
              <div
                className={`p-3 rounded-lg border text-xs leading-relaxed ${
                  isDark
                    ? 'bg-[#0D0C0B] border-[#2C2621] text-[#EDE5D8]/80'
                    : 'bg-[#F4EFE5] border-[#E0D7C7] text-[#181513]/80'
                }`}
              >
                <strong className="block font-sans uppercase text-[10px] tracking-wider mb-0.5 opacity-70">
                  Surface Character:
                </strong>
                <span>{selectedSurface.porosity}</span>
              </div>
            </div>

            {/* Panel 3 */}
            <div
              className={`w-full min-w-0 p-5 rounded-xl border flex flex-col justify-between ${
                isDark
                  ? 'bg-[#141210] border-[#2C2621]'
                  : 'bg-[#FDFBF7] border-[#E0D7C7]'
              }`}
            >
              <div>
                <h4 className="font-serif text-xl font-normal mb-2 text-current">
                  Traditional Wisdom &amp; Ecology
                </h4>
                <p className="text-xs sm:text-sm text-current/80 leading-relaxed mb-4">
                  Hereditary painters gather these gums, roots, and earth clays seasonally from surrounding forests. Free of artificial chemicals, the finished artworks age gracefully and can return to the earth without harming the soil.
                </p>
              </div>
              <div
                className={`p-3 rounded-lg border text-xs leading-relaxed ${
                  isDark
                    ? 'bg-[#0D0C0B] border-[#2C2621] text-[#EDE5D8]/80'
                    : 'bg-[#F4EFE5] border-[#E0D7C7] text-[#181513]/80'
                }`}
              >
                <strong className="block font-sans uppercase text-[10px] tracking-wider mb-0.5 opacity-70">
                  Ecological Practice:
                </strong>
                <span>100% Natural, Forest-Harvested &amp; Biodegradable</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
