import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { CustomSelect } from './CustomSelect';
import { FieldLabel } from './FormParts';
import { card, choice, headingText, quietButton } from '../lib/ui';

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
  /** A safety warning that is always shown with the description. */
  caution?: string;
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
  /** Background colour of the test surface. */
  tone: string;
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
    caution: 'It contains arsenic, so it is poisonous and must be handled with care.',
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
    caution: 'It contains mercury, so it is poisonous and must be handled with care.',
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
    tone: '#A9784F',
    description: 'An earthen wall of clay and straw that drinks paint in quickly, needing a gentle natural gum so the dry color stays bonded.',
  },
  {
    id: 'sub-cloth',
    label: 'Handwoven Cotton Gada (Cloth)',
    porosity: 'Medium Absorption',
    tone: '#EFE4CC',
    description: 'Pure unbleached cotton that readily pulls in liquids, needing milk fat or wheat starch sizing so delicate lines stay sharp.',
  },
  {
    id: 'sub-paper',
    label: 'Gobar-Primed Vasli (Paper)',
    porosity: 'Low Absorption',
    tone: '#E3DDBE',
    description: 'Layered handmade rag paper smoothed with a fine clay and dung wash, giving a matte surface ideal for fine pen and brush work.',
  },
];

export const RasayanaLabModule: React.FC<RasayanaLabModuleProps> = ({ isDark }) => {
  const [selectedContext, setSelectedContext] = useState<string>('sandbox');
  const [selectedRawId, setSelectedRawId] = useState<string | null>(null);
  const [selectedBinderId, setSelectedBinderId] = useState<string | null>(null);
  const [selectedSurfaceId, setSelectedSurfaceId] = useState<string>('sub-mud');
  const [binderAmount, setBinderAmount] = useState<BinderAmount>('balanced');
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

  const option = (isSelected: boolean) =>
    `w-full text-left p-3.5 rounded-xl flex items-start gap-4 transition-colors cursor-pointer ${
      isSelected
        ? isDark
          ? 'bg-marigold/15 ring-2 ring-marigold'
          : 'bg-madder/10 ring-2 ring-madder'
        : isDark
          ? 'hover:bg-night-raised'
          : 'hover:bg-mist'
    }`;

  return (
    <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 pt-8 pb-16 md:pb-20 space-y-6">
      <div className="max-w-md">
        <FieldLabel htmlFor="rasayana-context-select">Studio Palette Context</FieldLabel>
        <CustomSelect
          id="rasayana-context-select"
          value={selectedContext}
          onChange={(value) => {
            setSelectedContext(value);
            setSelectedRawId(null);
            setSelectedBinderId(null);
            setBinderAmount('balanced');
          }}
          options={CONTEXT_OPTIONS.map((opt) => ({ value: opt.id, label: opt.label }))}
          isDark={isDark}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className={`${card(isDark)} p-5 sm:p-7 min-w-0`}>
          <h2 className={`text-2xl sm:text-3xl ${headingText(isDark)}`}>Raw Source Materials</h2>
          <div className="mt-4 -mx-2 px-2 py-1 space-y-1">
            {filteredRawMaterials.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={selectedRawId === item.id}
                onClick={() => setSelectedRawId(item.id)}
                className={option(selectedRawId === item.id)}
              >
                <span
                  aria-hidden="true"
                  className={`w-12 h-12 rounded-full border shrink-0 ${
                    isDark ? 'border-white/30' : 'border-black/15'
                  }`}
                  style={{ backgroundColor: item.swatchColor }}
                />
                <span className="min-w-0 flex-1">
                  <span className={`block font-serif text-lg leading-snug ${headingText(isDark)}`}>
                    {item.title}
                  </span>
                  <span className="block mt-0.5 text-[15px] font-semibold">{item.classification}</span>
                  <span className="block mt-0.5 text-[15px] leading-snug">
                    {item.description}
                    {item.caution && <strong> {item.caution}</strong>}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className={`${card(isDark)} p-5 sm:p-7 min-w-0`}>
          <h2 className={`text-2xl sm:text-3xl ${headingText(isDark)}`}>Natural Binders &amp; Mordants</h2>
          <div className="mt-4 -mx-2 px-2 py-1 space-y-1">
            {filteredBinders.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={selectedBinderId === item.id}
                onClick={() => setSelectedBinderId(item.id)}
                className={option(selectedBinderId === item.id)}
              >
                <span className="min-w-0 flex-1">
                  <span className={`block font-serif text-lg leading-snug ${headingText(isDark)}`}>
                    {item.title}
                  </span>
                  <span className="block mt-0.5 text-[15px] font-semibold">{item.mechanism}</span>
                  <span className="block mt-0.5 text-[15px] leading-snug">{item.description}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <section
        className={`${card(isDark)} p-5 sm:p-7`}
      >
        <h2 className={`text-2xl sm:text-3xl ${headingText(isDark)}`}>Paint Swatch &amp; Surface Readout</h2>
        <div className="mt-5 grid lg:grid-cols-2 gap-7 lg:gap-10 items-start">
        <div
          className="relative aspect-4/3 rounded-xl overflow-hidden"
          style={{
            backgroundColor: selectedSurface.tone,
            backgroundImage:
              selectedSurface.id === 'sub-cloth'
                ? 'repeating-linear-gradient(0deg, rgba(90,60,20,.13) 0 1px, transparent 1px 5px), repeating-linear-gradient(90deg, rgba(90,60,20,.13) 0 1px, transparent 1px 5px)'
                : undefined,
          }}
        >
          {isReady ? (
            <svg
              viewBox="0 0 400 300"
              className="absolute inset-0 w-full h-full"
              role="img"
              aria-label={`${formulation.name} painted on ${selectedSurface.label.toLowerCase()}`}
            >
              <defs>
                <clipPath id="lab-stroke">
                  <path d="M38 96 C90 70 170 92 236 78 C296 66 344 74 366 90 L360 132 C330 142 280 128 226 140 C160 154 96 136 44 150 Z M52 186 C110 170 188 190 262 178 C312 170 340 176 356 188 L348 226 C300 238 240 224 178 234 C122 242 86 230 56 238 Z" />
                </clipPath>
              </defs>
              <g clipPath="url(#lab-stroke)">
                <rect
                  width="400"
                  height="300"
                  fill={formulation.color}
                  opacity={binderAmount === 'low' ? 0.5 : 1}
                />
                {binderAmount === 'low' &&
                  Array.from({ length: 170 }, (_, i) => (
                    <circle
                      key={i}
                      cx={(i * 67) % 400}
                      cy={60 + ((i * 41) % 190)}
                      r={1.2 + (i % 4)}
                      fill={selectedSurface.tone}
                    />
                  ))}
                {binderAmount === 'high' && (
                  <path
                    d="M70 60 L86 110 L74 150 L96 200 L84 250 M86 110 L140 124 L156 80 M140 124 L150 170 L132 214 L146 250 M206 60 L196 112 L222 148 L210 192 L230 250 M222 148 L276 136 L290 70 M276 136 L268 186 L296 218 L288 250 M340 60 L326 118 L344 160 L322 204 L336 250 M326 118 L276 136 M96 200 L132 214 M210 192 L150 170 M322 204 L268 186"
                    fill="none"
                    stroke={selectedSurface.tone}
                    strokeWidth="3"
                    strokeLinejoin="round"
                  />
                )}
              </g>
            </svg>
          ) : (
            <p className="absolute inset-0 flex items-center justify-center p-8 text-center font-serif text-xl text-ink">
              Select one raw source material and one natural binder above to formulate the paint.
            </p>
          )}
        </div>

        <div className="space-y-6 text-base">
          <div>
            <h3 className={`text-xl mb-2 ${headingText(isDark)}`}>Binder Amount</h3>
            <div role="group" aria-label="Binder Amount" className="flex flex-wrap gap-1">
              {(['low', 'balanced', 'high'] as const).map((amt) => {
                const labels = { low: 'Low', balanced: 'Balanced', high: 'High' };
                return (
                  <button
                    key={amt}
                    type="button"
                    aria-pressed={binderAmount === amt}
                    onClick={() => setBinderAmount(amt)}
                    className={choice(isDark, binderAmount === amt)}
                  >
                    {labels[amt]}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className={`text-xl mb-2 ${headingText(isDark)}`}>Surface Substrate</h3>
            <div role="group" aria-label="Surface Substrate" className="flex flex-wrap gap-1">
              {SURFACE_SUBSTRATES.map((surface) => (
                <button
                  key={surface.id}
                  type="button"
                  aria-pressed={selectedSurfaceId === surface.id}
                  onClick={() => setSelectedSurfaceId(surface.id)}
                  className={choice(isDark, selectedSurfaceId === surface.id)}
                >
                  <span className="text-left">
                    <span className="block">{surface.label}</span>
                    <span className="block text-sm font-normal">{surface.porosity}</span>
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-2 leading-relaxed">{selectedSurface.description}</p>
          </div>

          <div aria-live="polite" className="space-y-3 leading-relaxed">
          {isReady && (
            <>
              <h3 className={`text-2xl sm:text-3xl ${headingText(isDark)}`}>{formulation.name}</h3>
              <p>{formulation.hex}</p>
              <p>
                {binderAmount === 'low' &&
                  'Without enough natural gum or milk fat, the dry pigment stays powdery and rubs off on touch.'}
                {binderAmount === 'balanced' && 'The natural binder holds the pigment onto the surface while staying flexible.'}
                {binderAmount === 'high' &&
                  'Too much gum pulls tight as it dries, causing the paint to crack when a cloth scroll is rolled up.'}
              </p>
            </>
          )}
            {traditionMatch && (
              <p>
                <strong className="font-semibold">{traditionMatch.title}.</strong>{' '}
                {traditionMatch.description}
              </p>
            )}
          </div>

          {(selectedRaw || selectedBinder) && (
            <button type="button" onClick={handleReset} className={quietButton(isDark)}>
              Reset Selection
            </button>
          )}
        </div>
        </div>
      </section>

      <section className={`${card(isDark)} p-5 sm:p-7`}>
        <h2 className={`text-2xl sm:text-3xl ${headingText(isDark)}`}>How the Paint Works</h2>
        <div className="mt-5 grid lg:grid-cols-3 gap-x-8 gap-y-7 text-[15px] leading-relaxed">
          <div>
            <h3 className={`text-xl mb-2 ${headingText(isDark)}`}>Natural Paint Interaction</h3>
            <p>
                {selectedRaw && selectedBinder
                  ? `${selectedRaw.title} is blended with ${selectedBinder.title}. ${selectedBinder.description}`
                  : 'Select a raw color source and a natural binder above to see how they work together.'}
            </p>
            <p className="mt-3">
              <strong>Binder Action:</strong> {selectedBinder ? selectedBinder.mechanism : 'Awaiting selection'}
            </p>
          </div>
          <div>
            <h3 className={`text-xl mb-2 ${headingText(isDark)}`}>Surface Adhesion</h3>
            <p>{selectedSurface.description}</p>
            <p className="mt-3">
              <strong>Surface Character:</strong> {selectedSurface.porosity}
            </p>
          </div>
          <div>
            <h3 className={`text-xl mb-2 ${headingText(isDark)}`}>Traditional Wisdom &amp; Ecology</h3>
            <p>
              Hereditary painters gather these gums, roots, and earth clays seasonally from surrounding forests. Free of artificial chemicals, the finished artworks age gracefully and can return to the earth without harming the soil.
            </p>
            <p className="mt-3">
              <strong>Ecological Practice:</strong> 100% Natural, Forest-Harvested &amp; Biodegradable
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
