import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import {
  FlaskConical,
  Droplets,
  RotateCcw,
  AlertTriangle,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Layers,
  CheckCircle2,
} from 'lucide-react';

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
  activeChemical: string;
  description: string;
}

interface NaturalBinder {
  id: string;
  title: string;
  mechanism: string;
  traditions: string[];
  biopolymerClass: string;
  stabilizationAction: string;
}

interface SurfaceSubstrate {
  id: string;
  label: string;
  porosity: string;
  physicsDescription: string;
}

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
    title: 'Geru (Red Ochre / Terracotta)',
    classification: 'Natural Ferric Oxide Earth • Hematite α-Fe₂O₃',
    swatchColor: '#9E3B24',
    hexCode: '#9E3B24',
    traditions: ['sandbox', 'tradition-1', 'tradition-4'],
    activeChemical: 'Anhydrous Iron(III) Oxide (Hematite ~70% Fe₂O₃)',
    description: 'Crushed and levigated sedimentary rock mined from Sahyadri and Narmada river basins; natural clay silicates deliver deep opacity.',
  },
  {
    id: 'raw-hartal',
    title: 'Hartal (Orpiment Yellow Stone)',
    classification: 'Heavy Sulfide Mineral • Arsenic Trisulfide As₂S₃',
    swatchColor: '#E5B82C',
    hexCode: '#E5B82C',
    traditions: ['sandbox', 'tradition-5'],
    activeChemical: 'Monoclinic Arsenic Trisulfide (Direct-bandgap semiconductor ~2.6 eV)',
    description: 'Luminous volcanic mineral ground in granite mortars; highly toxic in raw state but imparts brilliant, unalterable gold-yellow.',
  },
  {
    id: 'raw-kasim',
    title: 'Kasim Kaaram (Fermented Iron Rust)',
    classification: 'Organometallic Ferrous Solution • Iron Acetate',
    swatchColor: '#1F1C1A',
    hexCode: '#1F1C1A',
    traditions: ['sandbox', 'tradition-2'],
    activeChemical: 'Ferrous Acetate (Fe(CH₃COO)₂) + Tannin Complex',
    description: 'Rusted wrought iron scrap fermented for 21 days with jaggery and palm water; reacts with cloth tannins to produce indelible black.',
  },
  {
    id: 'raw-peeth',
    title: 'Tandulache Peeth (Wet-Milled Rice Paste)',
    classification: 'Indigenous Botanical Starch • Amylose / Amylopectin',
    swatchColor: '#F5F2EB',
    hexCode: '#F5F2EB',
    traditions: ['sandbox', 'tradition-1'],
    activeChemical: 'High-Amylose Rice Starch (Oryza sativa var. indica)',
    description: 'Soaked polished rice milled with water on grinding stones; dries to a crystalline white film with high refractive index.',
  },
  {
    id: 'raw-hinglu',
    title: 'Hinglu (Natural Cinnabar Ore)',
    classification: 'Heavy Metal Sulfide Ore • Mercuric Sulfide α-HgS',
    swatchColor: '#C4281C',
    hexCode: '#C4281C',
    traditions: ['sandbox', 'tradition-5'],
    activeChemical: 'Mercuric Sulfide (α-HgS, Refractive Index n = 2.905)',
    description: 'Natural scarlet cinnabar stone washed repeatedly in water to isolate dense direct-bandgap microcrystals with supreme lightfastness.',
  },
  {
    id: 'raw-haldi',
    title: 'Pili Haldi (Turmeric Rhizome)',
    classification: 'Botanical Polyphenol • Diketone Curcuminoids',
    swatchColor: '#DDA022',
    hexCode: '#DDA022',
    traditions: ['sandbox', 'tradition-3'],
    activeChemical: 'Curcumin ((1E,6E)-1,7-bis(4-hydroxy-3-methoxyphenyl)hepta-1,6-diene-3,5-dione)',
    description: 'Boiled fresh turmeric roots yielding bright golden-yellow dye that exhibits reversible keto-enol tautomerism in alkaline conditions.',
  },
  {
    id: 'raw-manjistha',
    title: 'Manjistha (Indian Madder Root)',
    classification: 'Botanical Anthraquinone • 1,2-Dihydroxyanthraquinone',
    swatchColor: '#8C2424',
    hexCode: '#8C2424',
    traditions: ['sandbox', 'tradition-2'],
    activeChemical: 'Alizarin (C₁₄H₈O₄) & Purpurin (C₁₄H₈O₅)',
    description: 'Woody roots of Rubia cordifolia decocted in copper cauldrons to form insoluble, lightfast crimson-red coordination lakes with alum.',
  },
  {
    id: 'raw-chui',
    title: 'Chui Mitti (Forest Stream White Clay)',
    classification: 'Layered Aluminosilicate Clay • Kaolinite Al₂Si₂O₅(OH)₄',
    swatchColor: '#EBE7DE',
    hexCode: '#EBE7DE',
    traditions: ['sandbox', 'tradition-4'],
    activeChemical: '1:1 Dioctahedral Kaolinite',
    description: 'Harvested from dry riverbeds in Dindori and strained through cloth; high light-scattering platelet crystals provide opacity on mud walls.',
  },
];

const NATURAL_BINDERS: NaturalBinder[] = [
  {
    id: 'binder-babool',
    title: 'Babool Gum / Dink (Acacia nilotica)',
    mechanism: 'Arabinogalactan Hydrocolloid • Steric Plasticizer (~925 kDa)',
    traditions: ['sandbox', 'tradition-1', 'tradition-3', 'tradition-5'],
    biopolymerClass: '1,3-linked β-D-galactopyranosyl core substituted with L-arabinofuranosyl side chains',
    stabilizationAction: 'Intercalates between linear starch and mineral particles, preventing retrogradation crystallization and flaking across monsoon humidity cycles.',
  },
  {
    id: 'binder-tamarind',
    title: 'Tamarind Seed Xyloglucan (Tamarindus indica)',
    mechanism: 'Seed Endosperm Polysaccharide • Crosslinking Mucilage (1,735 kDa)',
    traditions: ['sandbox', 'tradition-4'],
    biopolymerClass: 'Cellulose-like β-(1→4)-D-glucan backbone heavily branched with α-D-xylose',
    stabilizationAction: 'Exhibits 87% swelling index and 350 °C thermal stability; bridges heavy clay and ochre platelets into a flexible, non-chalking tempera film.',
  },
  {
    id: 'binder-milk',
    title: 'Raw Buffalo Milk & Casein (Bubalus bubalis)',
    mechanism: 'Lipid Emulsion (7-8% Fat) + Phosphoprotein Micelles',
    traditions: ['sandbox', 'tradition-2'],
    biopolymerClass: 'Triacylglycerols encapsulated in milk-fat globule membranes + amphoteric casein proteins',
    stabilizationAction: 'Hydrophobic butterfat coats cotton microfibrils, raising surface tension to stop lateral capillary bleeding, while casein provides auxiliary dye-anchoring sites.',
  },
  {
    id: 'binder-neem',
    title: 'Neem Bark Exudate Gum (Azadirachta indica)',
    mechanism: 'Galactan Hetero-Polysaccharide with D-Glucosamine',
    traditions: ['sandbox', 'tradition-3'],
    biopolymerClass: 'Water-soluble galactan hetero-polysaccharide with glycoprotein fractions (70% water-holding)',
    stabilizationAction: 'Glycoproteins adsorb onto hydrophobic carbon soot nanoparticles, providing an electrosteric colloidal barrier that prevents ink flocculation.',
  },
  {
    id: 'binder-kalp',
    title: 'Kalp Starch Gel (Wheat/Barley Flour Paste)',
    mechanism: 'Hydrated Starch Hydrocolloid Gel (~25% Amylose / 75% Amylopectin)',
    traditions: ['sandbox', 'tradition-5'],
    biopolymerClass: 'Thermally ruptured starch granules gelatinized at 65–85 °C',
    stabilizationAction: 'Forms a dense, flexible sizing layer forced deep into cotton interstices during cowrie-shell friction burnishing, preventing paint cracking when rolled.',
  },
  {
    id: 'binder-alum',
    title: 'Potash Alum / Phitkari (KAl(SO₄)₂·12H₂O)',
    mechanism: 'Trivalent Metallic Mordant • Hexaaquaaluminium(III) Cation',
    traditions: ['sandbox', 'tradition-2'],
    biopolymerClass: 'Hydrated double sulfate salt crystalline mordant',
    stabilizationAction: 'Forms octahedral coordination complexes with alizarin and purpurin dye hydroxyls, creating permanent insoluble lake pigments covalently bonded to cellulose.',
  },
];

const SURFACE_SUBSTRATES: SurfaceSubstrate[] = [
  {
    id: 'sub-mud',
    label: 'Wattle & Daub Mud Plaster',
    porosity: 'High (Macro-porous capillary matrix)',
    physicsDescription: 'Absorbs aqueous vehicles within seconds via capillary draw. Hydrocolloids must penetrate the porous cow-dung and geru lepan without shearing.',
  },
  {
    id: 'sub-cloth',
    label: 'Handwoven Cotton Gada (Cloth)',
    porosity: 'Medium (Inter-yarn micro-capillaries)',
    physicsDescription: 'Unsized cotton induces severe lateral dye bleeding. Requires pre-treatment with buffalo milk fat and myrobalan tannins to plug inter-yarn capillary pores.',
  },
  {
    id: 'sub-paper',
    label: 'Gobar-Primed Vasli (Paper)',
    porosity: 'Low-Medium (Sized cellulosic sheet)',
    physicsDescription: 'Handmade cotton rag paper treated with strained cow-dung wash; provides an antiseptic, semi-absorbent surface that anchors fine nib ink strokes.',
  },
];

export const RasayanaLabModule: React.FC<RasayanaLabModuleProps> = ({ isDark }) => {
  const [selectedContext, setSelectedContext] = useState<string>('sandbox');
  const [selectedRawId, setSelectedRawId] = useState<string | null>(null);
  const [selectedBinderId, setSelectedBinderId] = useState<string | null>(null);
  const [selectedSurfaceId, setSelectedSurfaceId] = useState<string>('sub-mud');
  const [simulateMistake, setSimulateMistake] = useState<boolean>(false);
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
      const experimentKey = `${selectedRawId}_${selectedBinderId}${simulateMistake ? '_mistake' : ''}`;
      recordRasayanaExperiment(experimentKey, traditionSlug);
    }
  }, [selectedRawId, selectedBinderId, simulateMistake, selectedContext, recordRasayanaExperiment]);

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
    setSimulateMistake(false);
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
      'raw-geru_binder-babool': { name: 'Geru-Dink Terracotta Tempera', hex: '#A33D26' },
      'raw-geru_binder-tamarind': { name: 'Gond Red Ochre Xyloglucan Paste', hex: '#94351F' },
      'raw-hartal_binder-kalp': { name: 'Phad Sacred Orpiment Gold Tempera', hex: '#E5B82C' },
      'raw-kasim_binder-milk': { name: 'Kalamkari Ferric-Tannate Black Ink', hex: '#1C1917' },
      'raw-peeth_binder-babool': { name: 'Warli Sacred Rice Paste (Lagnachauk White)', hex: '#FAF6EE' },
      'raw-hinglu_binder-babool': { name: 'Phad Cinnabar Vermilion Glaze', hex: '#C4281C' },
      'raw-haldi_binder-neem': { name: 'Madhubani Curcumin-Neem Yellow Ink', hex: '#D99B1D' },
      'raw-manjistha_binder-alum': { name: 'Srikalahasti Alizarin-Alum Crimson Lake', hex: '#872020' },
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

  const getMistakeAnalysis = () => {
    if (!selectedRaw || !selectedBinder) return null;
    if (selectedRaw.id === 'raw-peeth') {
      return 'Omitting Babool gum induces rapid starch retrogradation. Unbound amylose chains recrystallize upon drying, causing white Warli wedding figures to crack, crumble, and flake off porous mud plaster within 48 hours.';
    }
    if (selectedRaw.id === 'raw-kasim') {
      return 'Applying fermented iron solution without buffalo milk pre-treatment causes aggressive lateral capillary bleed across cotton yarns and excess acetic acid damage, burning holes into the cloth fibers.';
    }
    if (selectedRaw.id === 'raw-hinglu') {
      return 'Grinding cinnabar without protective arabinogalactan colloid leads to photochemical oxidation. Direct exposure to desert sunlight turns brilliant vermilion into dull gray-black metacinnabar.';
    }
    return 'Omitting the traditional biopolymer binder prevents mechanical anchoring. Without adhesive polymer chains bridging the pigment particles to surface micro-crevices, the color rubs away as dry powder upon touch.';
  };

  return (
    <div className="space-y-8">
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
              className={`text-xs uppercase tracking-widest font-bold block ${
                isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
              }`}
            >
              MATERIAL SCIENCE &amp; SACRED ALCHEMY
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight">
              Rasāyana Studio
            </h2>
            <p className="text-sm text-current/80 leading-relaxed">
              Select one raw earth, mineral, or botanical chromophore alongside an indigenous natural binder to synthesize traditional paint. Test adhesion across authentic earthen, textile, and paper substrates, or toggle simulated preparation errors to inspect chemical failure modes.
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
                  setSimulateMistake(false);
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
      <div className="flex flex-wrap gap-4 md:gap-6">
        {/* Column 1: Raw Source Materials */}
        <div
          className={`flex-1 min-w-[290px] p-6 sm:p-7 rounded-2xl border shadow-sm space-y-4 ${
            isDark
              ? 'bg-[#181614] border-[#2C2621] text-[#FAF6EE]'
              : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
          }`}
        >
          <div className="border-b pb-3 border-current/10">
            <span
              className={`text-[11px] uppercase tracking-wider font-semibold opacity-60 block mb-1`}
            >
              CHROMOPHORE SOURCE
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
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center gap-4 cursor-pointer ${
                    isSelected
                      ? isDark
                        ? 'ring-2 ring-[#EBB146] bg-[#EBB146]/10 border-[#EBB146]'
                        : 'ring-2 ring-[#B33925] bg-[#B33925]/10 border-[#B33925]'
                      : isDark
                      ? 'bg-[#141210] border-[#2C2621] hover:border-[#EBB146]/40 hover:bg-[#1E1B18]'
                      : 'bg-[#FDFBF7] border-[#E0D7C7] hover:border-[#B33925]/40 hover:bg-white'
                  }`}
                >
                  {/* Thumbnail Swatch Badge */}
                  <div className="w-12 h-12 rounded-xl bg-stone-200/80 dark:bg-stone-800/80 border border-stone-300 dark:border-stone-700 shrink-0 flex items-center justify-center p-2 shadow-inner">
                    <span
                      className="w-7 h-7 rounded-full border border-black/25 shadow-sm"
                      style={{ backgroundColor: raw.swatchColor }}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-serif text-lg font-normal text-current leading-snug truncate">
                        {raw.title}
                      </h4>
                      {isSelected && (
                        <CheckCircle2
                          size={18}
                          className={`shrink-0 ${isDark ? 'text-[#EBB146]' : 'text-[#B33925]'}`}
                        />
                      )}
                    </div>
                    <p className="text-xs text-current/75 mt-0.5 line-clamp-1 leading-relaxed">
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
          className={`flex-1 min-w-[290px] p-6 sm:p-7 rounded-2xl border shadow-sm space-y-4 ${
            isDark
              ? 'bg-[#181614] border-[#2C2621] text-[#FAF6EE]'
              : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
          }`}
        >
          <div className="border-b pb-3 border-current/10">
            <span
              className={`text-[11px] uppercase tracking-wider font-semibold opacity-60 block mb-1`}
            >
              FIXATIVE VEHICLE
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
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center gap-4 cursor-pointer ${
                    isSelected
                      ? isDark
                        ? 'ring-2 ring-[#EBB146] bg-[#EBB146]/10 border-[#EBB146]'
                        : 'ring-2 ring-[#B33925] bg-[#B33925]/10 border-[#B33925]'
                      : isDark
                      ? 'bg-[#141210] border-[#2C2621] hover:border-[#EBB146]/40 hover:bg-[#1E1B18]'
                      : 'bg-[#FDFBF7] border-[#E0D7C7] hover:border-[#B33925]/40 hover:bg-white'
                  }`}
                >
                  {/* Thumbnail Binder Badge */}
                  <div
                    className={`w-12 h-12 rounded-xl border shrink-0 flex items-center justify-center shadow-inner ${
                      isDark
                        ? 'bg-[#0D0C0B] border-[#2C2621] text-[#EBB146]'
                        : 'bg-[#F4EFE5] border-[#E0D7C7] text-[#B33925]'
                    }`}
                  >
                    <Droplets size={20} className="opacity-85" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-serif text-lg font-normal text-current leading-snug truncate">
                        {binder.title}
                      </h4>
                      {isSelected && (
                        <CheckCircle2
                          size={18}
                          className={`shrink-0 ${isDark ? 'text-[#EBB146]' : 'text-[#B33925]'}`}
                        />
                      )}
                    </div>
                    <p className="text-xs text-current/75 mt-0.5 line-clamp-1 leading-relaxed">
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
        className={`p-6 sm:p-8 rounded-2xl border shadow-sm space-y-6 ${
          isDark
            ? 'bg-[#181614] border-[#2C2621] text-[#FAF6EE]'
            : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4 border-current/10">
          <div>
            <span
              className={`text-xs uppercase tracking-widest font-bold block ${
                isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
              }`}
            >
              GRINDING &amp; ADHESION VIEWPORT
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal mt-0.5">
              Dynamic Swatch Viewport &amp; Surface Testing Canvas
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
              <RotateCcw size={13} />
              <span>Reset Mortar</span>
            </button>
          )}
        </div>

        {!isReady ? (
          /* Empty State */
          <div
            className={`w-full py-14 px-6 rounded-xl border-2 border-dashed flex flex-col items-center justify-center text-center space-y-3 ${
              isDark
                ? 'border-[#2C2621] bg-[#0D0C0B]/60'
                : 'border-[#E0D7C7] bg-[#F4EFE5]/50'
            }`}
          >
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center ${
                isDark
                  ? 'bg-[#EBB146]/15 text-[#EBB146]'
                  : 'bg-[#B33925]/10 text-[#B33925]'
              }`}
            >
              <FlaskConical size={24} className="animate-pulse" />
            </div>
            <p className="font-serif text-base sm:text-lg italic text-current/80 max-w-lg leading-relaxed">
              Select one raw source material and one natural binder above to initiate the grinding simulation.
            </p>
          </div>
        ) : (
          /* Active State */
          <div className="space-y-6">
            {/* Simulated Color Swatch Block */}
            <div className="space-y-3">
              <div
                className={`w-full h-32 rounded-xl border relative overflow-hidden flex items-end justify-between p-4 transition-all duration-500 shadow-md ${
                  isDark ? 'border-[#2C2621]' : 'border-[#E0D7C7]'
                } ${simulateMistake ? 'opacity-40 grayscale-[50%]' : 'opacity-100'}`}
                style={{
                  backgroundColor: formulation.color,
                  backgroundImage: simulateMistake
                    ? 'repeating-linear-gradient(45deg, rgba(0,0,0,0.25) 0px, rgba(0,0,0,0.25) 3px, transparent 3px, transparent 12px)'
                    : undefined,
                }}
              >
                <div className="px-3.5 py-1.5 rounded-lg bg-black/80 text-white backdrop-blur-md text-xs font-semibold tracking-wide shadow">
                  {formulation.name}
                </div>

                <div className="px-3 py-1.5 rounded-lg bg-black/80 text-amber-300 font-mono text-xs backdrop-blur-md shadow">
                  {formulation.hex}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-current/75">
                <span>
                  Active Formulation: <strong className="font-semibold text-current">{selectedRaw?.title}</strong> +{' '}
                  <strong className="font-semibold text-current">{selectedBinder?.title}</strong>
                </span>
                <span>
                  Active Substrate:{' '}
                  <strong className="font-semibold text-current">{selectedSurface.label}</strong>
                </span>
              </div>
            </div>

            {/* Surface Substrate Toggle */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider opacity-75 block">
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
                          ? isDark
                            ? 'bg-[#EBB146] text-[#0D0C0B] border-[#EBB146] shadow-sm font-bold'
                            : 'bg-[#B33925] text-white border-[#B33925] shadow-sm font-bold'
                          : isDark
                          ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8] hover:border-[#EBB146]/40'
                          : 'bg-[#FDFBF7] border-[#E0D7C7] text-[#181513] hover:border-[#B33925]/40'
                      }`}
                    >
                      <span className="leading-snug">{surface.label}</span>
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
                  ? 'bg-[#141210] border-[#2C2621]'
                  : 'bg-[#FDFBF7] border-[#E0D7C7]'
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-400 block">
                    Simulate Common Mistake
                  </span>
                  <label
                    htmlFor="mistake-toggle"
                    className="font-serif text-base font-normal text-current cursor-pointer"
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
                  className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 ${
                    simulateMistake
                      ? 'bg-rose-600'
                      : isDark
                      ? 'bg-[#2C2621]'
                      : 'bg-stone-300'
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
                    <p>{getMistakeAnalysis()}</p>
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
              <Sparkles size={20} />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider font-semibold opacity-60 block mb-0.5">
                EPISTEMOLOGICAL &amp; CHEMICAL ANALYSIS
              </span>
              <h3 className="font-serif text-2xl font-normal">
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
          <div className="p-5 sm:p-6 pt-0 border-t border-current/10 flex flex-wrap gap-4 md:gap-5 mt-5">
            {/* Panel 1 */}
            <div
              className={`flex-1 min-w-[260px] p-5 rounded-xl border flex flex-col justify-between ${
                isDark
                  ? 'bg-[#141210] border-[#2C2621]'
                  : 'bg-[#FDFBF7] border-[#E0D7C7]'
              }`}
            >
              <div>
                <h4 className="font-serif text-xl font-normal mb-2 text-current">
                  Chemical &amp; Physical Reaction
                </h4>
                <p className="text-xs sm:text-sm text-current/80 leading-relaxed mb-4">
                  {selectedRaw && selectedBinder
                    ? `${selectedRaw.activeChemical} interacts with ${selectedBinder.biopolymerClass}. ${selectedBinder.stabilizationAction}`
                    : 'Select an authentic chromophore and binder to inspect molecular chelation, hydrocolloid plasticization, and crystalline light reflectance mechanisms.'}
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
                  Molecular Interaction:
                </strong>
                <span>{selectedRaw ? selectedRaw.activeChemical : 'Awaiting chromophore selection'}</span>
              </div>
            </div>

            {/* Panel 2 */}
            <div
              className={`flex-1 min-w-[260px] p-5 rounded-xl border flex flex-col justify-between ${
                isDark
                  ? 'bg-[#141210] border-[#2C2621]'
                  : 'bg-[#FDFBF7] border-[#E0D7C7]'
              }`}
            >
              <div>
                <h4 className="font-serif text-xl font-normal mb-2 text-current">
                  Substrate Bonding Mechanics
                </h4>
                <p className="text-xs sm:text-sm text-current/80 leading-relaxed mb-4">
                  {selectedSurface.physicsDescription}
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
                  Substrate Porosity:
                </strong>
                <span>{selectedSurface.porosity}</span>
              </div>
            </div>

            {/* Panel 3 */}
            <div
              className={`flex-1 min-w-[260px] p-5 rounded-xl border flex flex-col justify-between ${
                isDark
                  ? 'bg-[#141210] border-[#2C2621]'
                  : 'bg-[#FDFBF7] border-[#E0D7C7]'
              }`}
            >
              <div>
                <h4 className="font-serif text-xl font-normal mb-2 text-current">
                  Ecological &amp; Lineage Stewardship
                </h4>
                <p className="text-xs sm:text-sm text-current/80 leading-relaxed mb-4">
                  Hereditary guilds harvest these non-toxic forest gums, mineral stones, and plant extracts seasonally without synthetic petro-chemicals. When sacred scrolls or murals retire, their organic components return safely to the soil or sacred waters without toxic microplastics.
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
                  Environmental Footprint:
                </strong>
                <span>100% Bio-Circular &amp; Biodegradable</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
