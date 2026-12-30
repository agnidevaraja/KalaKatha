import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { CustomSelect } from './CustomSelect';
import { FieldLabel } from './FormParts';
import { accentText, card, choice, headingText, quietButton } from '../lib/ui';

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
  { id: 'sandbox', label: 'All five arts together' },
  { id: 'tradition-1', label: 'Warli colours (Maharashtra)' },
  { id: 'tradition-2', label: 'Kalamkari colours (Andhra Pradesh)' },
  { id: 'tradition-3', label: 'Madhubani colours (Bihar)' },
  { id: 'tradition-4', label: 'Gond colours (Madhya Pradesh)' },
  { id: 'tradition-5', label: 'Phad colours (Rajasthan)' },
];

const RAW_MATERIALS: RawMaterial[] = [
  {
    id: 'raw-geru',
    title: 'Geru (Red Ochre Earth)',
    classification: 'Colour from the earth',
    swatchColor: '#9E3B24',
    hexCode: '#9E3B24',
    traditions: ['sandbox', 'tradition-1', 'tradition-4', 'tradition-5'],
    description: 'Red clay dug from hillsides and ground into a warm, red-brown powder. It gives deep red colours that last well in the sun.',
  },
  {
    id: 'raw-hartal',
    title: 'Hartal (Golden Orpiment Stone)',
    classification: 'Colour from a stone',
    swatchColor: '#E5B82C',
    hexCode: '#E5B82C',
    traditions: ['sandbox', 'tradition-5'],
    description: 'A stone from volcanic areas, crushed in a granite mortar. It gives a bright yellow that insects stay away from, but it slowly fades in strong light.',
    caution: 'It contains arsenic, so it is poisonous and must be handled with care.',
  },
  {
    id: 'raw-kasim',
    title: 'Kasim Kaaram (Fermented Iron Ink)',
    classification: 'Ink from fermented iron',
    swatchColor: '#1F1C1A',
    hexCode: '#1F1C1A',
    traditions: ['sandbox', 'tradition-2'],
    description: 'Rusted iron is left to ferment with jaggery and palm water. The dark liquid turns into a lasting black on cloth that has been treated with myrobalan.',
  },
  {
    id: 'raw-peeth',
    title: 'Tandulache Peeth (Rice Paste)',
    classification: 'Paste from rice',
    swatchColor: '#F5F2EB',
    hexCode: '#F5F2EB',
    traditions: ['sandbox', 'tradition-1'],
    description: 'Rice from the area is soaked in water and ground with water on a stone. The smooth paste dries to a bright, sacred white.',
  },
  {
    id: 'raw-hinglu',
    title: 'Hinglu (Natural Cinnabar Ore)',
    classification: 'Colour from a stone',
    swatchColor: '#C4281C',
    hexCode: '#C4281C',
    traditions: ['sandbox', 'tradition-5'],
    description: 'A heavy red stone, crushed in a mortar and washed in water. It gives a brilliant vermilion red, which can darken over a long time.',
    caution: 'It contains mercury, so it is poisonous and must be handled with care.',
  },
  {
    id: 'raw-neel',
    title: 'Neel (Wild Indigo Leaves)',
    classification: 'Dye from leaves',
    swatchColor: '#26425A',
    hexCode: '#26425A',
    traditions: ['sandbox', 'tradition-2', 'tradition-3'],
    description: 'The leaves of the wild indigo plant are left to ferment. They give a deep, cool blue that stays in natural cloth.',
  },
  {
    id: 'raw-haldi',
    title: 'Pili Haldi (Turmeric Rhizome)',
    classification: 'Dye from a root',
    swatchColor: '#DDA022',
    hexCode: '#DDA022',
    traditions: ['sandbox', 'tradition-3'],
    description: 'Fresh turmeric is boiled and ground into a fragrant paste. It gives a bright, warm yellow, and turns deep red when lime is added.',
  },
  {
    id: 'raw-manjistha',
    title: 'Manjistha (Indian Madder Root)',
    classification: 'Dye from a root',
    swatchColor: '#8C2424',
    hexCode: '#8C2424',
    traditions: ['sandbox', 'tradition-2', 'tradition-3'],
    description: 'The woody roots of a climbing plant are boiled in copper pots. They give a rich, deep red that holds on to cloth treated with alum.',
  },
  {
    id: 'raw-chui',
    title: 'Chui Mitti (White Forest Clay)',
    classification: 'White clay from the river',
    swatchColor: '#EBE7DE',
    hexCode: '#EBE7DE',
    traditions: ['sandbox', 'tradition-4'],
    description: 'Soft white clay from dry riverbeds in the forest, washed and strained through muslin. It makes a clean white layer that covers well.',
  },
];

const NATURAL_BINDERS: NaturalBinder[] = [
  {
    id: 'binder-babool',
    title: 'Babool Gum / Dink (Acacia)',
    mechanism: 'Tree gum that melts in water',
    traditions: ['sandbox', 'tradition-1', 'tradition-3', 'tradition-4', 'tradition-5'],
    description: 'A gentle gum from the babool tree. It holds the colour together and keeps the dry paint flexible, so it does not flake off.',
  },
  {
    id: 'binder-tamarind',
    title: 'Tamarind Seed Paste',
    mechanism: 'Paste from seeds',
    traditions: ['sandbox', 'tradition-4'],
    description: 'Tamarind seeds are roasted, boiled and ground into a strong paste. It holds heavy clay and earth colours firmly. The scroll painters of Cheriyal in Telangana use it. Here you can try it with Gond colours.',
  },
  {
    id: 'binder-milk',
    title: 'Raw Buffalo Milk & Casein',
    mechanism: 'Milk with its natural fat',
    traditions: ['sandbox', 'tradition-2'],
    description: 'The fat in the milk covers the cotton, so watery dye does not spread. The protein in the milk helps the colour hold on to the threads.',
  },
  {
    id: 'binder-neem',
    title: 'Neem Bark Gum',
    mechanism: 'Tree gum that melts in water',
    traditions: ['sandbox', 'tradition-3'],
    description: 'A natural gum from the neem tree. Indian folk painters mix it with powdered colour and water, so the colour can be painted and stays on.',
  },
  {
    id: 'binder-kalp',
    title: 'Kalp Starch (Flour Paste)',
    mechanism: 'Cooked flour paste',
    traditions: ['sandbox', 'tradition-5'],
    description: 'A paste of wheat flour, cooked slowly and rubbed into cotton. It makes a smooth, flexible base that protects the paint when a scroll is rolled up.',
  },
  {
    id: 'binder-alum',
    title: 'Potash Alum / Phitkari',
    mechanism: 'A salt that fixes dye',
    traditions: ['sandbox', 'tradition-2'],
    description: 'A natural salt that fixes plant dyes deep in the threads, so the colours stay when the cloth is washed.',
  },
];

const SURFACE_SUBSTRATES: SurfaceSubstrate[] = [
  {
    id: 'sub-mud',
    label: 'Mud Wall (Clay and Straw)',
    porosity: 'Takes in a lot',
    tone: '#A9784F',
    description: 'A wall of clay and straw that drinks in paint quickly. It needs a gentle natural gum, so the dry colour stays on.',
  },
  {
    id: 'sub-cloth',
    label: 'Handwoven Cotton Gada (Cloth)',
    porosity: 'Takes in some',
    tone: '#EFE4CC',
    description: 'Pure unbleached cotton that soaks up liquid easily. It needs the fat of milk or a wheat paste first, so fine lines stay sharp.',
  },
  {
    id: 'sub-paper',
    label: 'Vasli Paper With a Cow Dung Wash',
    porosity: 'Takes in a little',
    tone: '#E3DDBE',
    description: 'Handmade paper of cotton rags, in layers, smoothed with a fine wash of clay and cow dung. The matte surface is good for fine work with a pen or brush.',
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
        name: 'Nothing mixed yet',
        color: '#E0D7C7',
        hex: '#E0D7C7',
      };
    }
    if (!selectedBinder) {
      return {
        name: `${selectedRaw.title} (nothing to hold it yet)`,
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
        title: 'This is a traditional Warli mix',
        description:
          'Warli women use it to paint the wedding square and the spiral dance on red mud walls, with chewed bamboo sticks.',
      };
    }

    // 2. Kalamkari: Fermented Iron / Madder / Indigo + Buffalo Milk / Alum + Cotton Cloth
    if (
      selectedSurface.id === 'sub-cloth' &&
      (selectedRaw.id === 'raw-kasim' || selectedRaw.id === 'raw-manjistha' || selectedRaw.id === 'raw-neel') &&
      (selectedBinder.id === 'binder-milk' || selectedBinder.id === 'binder-alum')
    ) {
      return {
        title: 'This is a traditional Srikalahasti Kalamkari mix',
        description:
          'Artists draw temple stories with it on cotton treated with buffalo milk, using a hand-carved bamboo kalam.',
      };
    }

    // 3. Madhubani / Mithila: Turmeric / Madder / Indigo / Geru + Neem Gum / Babool Gum + Paper / Mud Wall
    if (
      (selectedSurface.id === 'sub-paper' || selectedSurface.id === 'sub-mud') &&
      (selectedRaw.id === 'raw-haldi' || selectedRaw.id === 'raw-manjistha' || selectedRaw.id === 'raw-neel' || selectedRaw.id === 'raw-geru') &&
      (selectedBinder.id === 'binder-neem' || selectedBinder.id === 'binder-babool')
    ) {
      return {
        title: 'This is a traditional Madhubani mix',
        description:
          'The women of Mithila use it to paint the sacred Kohbar and signs of the heavens on treated paper or mud walls, with fine bamboo twigs.',
      };
    }

    // 4. Gond: White Clay / Geru / Turmeric + Babool Gum / Tamarind Seed Paste + Mud Wall / Paper
    if (
      (selectedSurface.id === 'sub-mud' || selectedSurface.id === 'sub-paper') &&
      (selectedRaw.id === 'raw-chui' || selectedRaw.id === 'raw-geru' || selectedRaw.id === 'raw-haldi') &&
      (selectedBinder.id === 'binder-babool' || selectedBinder.id === 'binder-tamarind')
    ) {
      return {
        title: 'These are the colours of Pardhan Gond walls',
        description:
          selectedBinder.id === 'binder-babool'
            ? 'Pardhan Gond artists paint the gods of nature and the life of the forest with clay and earth colours. Tree gum holds them on mud walls and paper.'
            : 'Pardhan Gond artists paint with these clays and earths. The tamarind paste comes from other folk paintings of India, so this mix is your own experiment.',
      };
    }

    // 5. Phad: Cinnabar / Orpiment / Geru + Kalp Starch / Babool Gum + Cotton Cloth
    if (
      selectedSurface.id === 'sub-cloth' &&
      (selectedRaw.id === 'raw-hinglu' || selectedRaw.id === 'raw-hartal' || selectedRaw.id === 'raw-geru') &&
      (selectedBinder.id === 'binder-kalp' || selectedBinder.id === 'binder-babool')
    ) {
      return {
        title: 'This is a traditional Phad mix from Mewar',
        description:
          'Chitera painters cover long handwoven cotton scrolls with boiled flour paste and rub them smooth with a polishing stone (mohra). Then they put on the stone colours.',
      };
    }

    // Cross-tradition mix fallback
    const surfaceNotes: Record<string, string> = {
      'raw-peeth': 'By tradition, rice paste is painted on the mud walls of Warli homes.',
      'raw-kasim': 'By tradition, fermented iron ink is used in Kalamkari, on cotton treated with milk.',
      'raw-neel': 'By tradition, wild indigo is used with alum on handwoven cotton in Kalamkari.',
      'raw-hinglu': 'By tradition, natural cinnabar is used on starched, handwoven cotton scrolls in Phad.',
      'raw-hartal': 'By tradition, golden orpiment is painted on starched cotton scrolls in Phad.',
      'raw-haldi': 'By tradition, turmeric is used with tree gum on paper or mud walls in Mithila painting.',
      'raw-manjistha': 'By tradition, madder root is used with alum on handwoven cotton in Kalamkari.',
      'raw-chui': 'By tradition, white clay is painted on mud walls in Gond art.',
      'raw-geru': 'By tradition, red ochre is painted on mud walls in Warli and Gond villages.',
    };

    return {
      title: 'Something new to try',
      description: surfaceNotes[selectedRaw.id] || 'The five arts do not usually use these together like this.',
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
        <FieldLabel htmlFor="rasayana-context-select">Which colours to show</FieldLabel>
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
          <h2 className={`text-2xl sm:text-3xl ${headingText(isDark)}`}>Where the Colour Comes From</h2>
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
          <h2 className={`text-2xl sm:text-3xl ${headingText(isDark)}`}>What Holds the Colour</h2>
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
        <h2 className={`text-2xl sm:text-3xl ${headingText(isDark)}`}>Your Paint</h2>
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
            <p className="absolute inset-0 flex items-center justify-center p-8 text-center font-serif text-xl text-[#181513] bg-[#E8DCC7]/65">
              Choose one colour and one thing to hold it above, and see your paint here.
            </p>
          )}
        </div>

        <div className="space-y-6 text-base">
          <div>
            <h3 className={`text-xl mb-2 ${headingText(isDark)}`}>How much to add</h3>
            <div role="group" aria-label="How much to add" className="flex flex-wrap gap-1">
              {(['low', 'balanced', 'high'] as const).map((amt) => {
                const labels = { low: 'A little', balanced: 'Just right', high: 'A lot' };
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
            <h3 className={`text-xl mb-2 ${headingText(isDark)}`}>What to paint on</h3>
            <div role="group" aria-label="What to paint on" className="flex flex-wrap gap-1">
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
                  'There is not enough gum or milk fat to hold it. The dry colour stays like powder and rubs off when you touch it.'}
                {binderAmount === 'balanced' && 'There is just enough to hold the colour on the surface, and it still bends.'}
                {binderAmount === 'high' &&
                  'Too much gum pulls tight while it dries. The paint cracks when a cloth scroll is rolled up.'}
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
              Start again
            </button>
          )}
        </div>
        </div>
      </section>

      <section className={`${card(isDark)} p-5 sm:p-7`}>
        <h2 className={`text-2xl sm:text-3xl ${headingText(isDark)}`}>How the Paint Works</h2>
        <p className={`mt-1 text-base italic font-serif ${accentText(isDark)}`}>Rasāyana · Material Chemistry</p>
        <div className="mt-5 grid lg:grid-cols-3 gap-x-8 gap-y-7 text-[15px] leading-relaxed">
          <div>
            <h3 className={`text-xl mb-2 ${headingText(isDark)}`}>How the Two Work Together</h3>
            <p>
                {selectedRaw && selectedBinder
                  ? `You mixed ${selectedRaw.title} with ${selectedBinder.title}. ${selectedBinder.description}`
                  : 'Choose a colour and something to hold it above, and see how they work together.'}
            </p>
            <p className="mt-3">
              <strong>What holds it:</strong> {selectedBinder ? selectedBinder.mechanism : 'Nothing chosen yet'}
            </p>
          </div>
          <div>
            <h3 className={`text-xl mb-2 ${headingText(isDark)}`}>How It Stays On</h3>
            <p>{selectedSurface.description}</p>
            <p className="mt-3">
              <strong>This surface:</strong> {selectedSurface.porosity}
            </p>
          </div>
          <div>
            <h3 className={`text-xl mb-2 ${headingText(isDark)}`}>Living With the Forest</h3>
            <p>
              The families of painters collect these gums, roots and clays from the forests around them, season by season. Traditional paints like these have no factory chemicals. Works made from plants and clay grow old gently and can go back to the earth without harming the soil. Orpiment and cinnabar are different: they are natural stones, but they are poisonous.
            </p>
            <p className="mt-3">
              <strong>From nature:</strong> Plants, clay and stones, collected by hand
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
