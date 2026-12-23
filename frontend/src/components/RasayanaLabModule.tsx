import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { FieldLabel, SelectField } from './FormParts';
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
  { id: 'sandbox', label: 'Everything' },
  { id: 'tradition-1', label: 'What Warli painters use' },
  { id: 'tradition-2', label: 'What Kalamkari artists use' },
  { id: 'tradition-3', label: 'What Madhubani painters use' },
  { id: 'tradition-4', label: 'What Gond painters use' },
  { id: 'tradition-5', label: 'What Phad painters use' },
];

const RAW_MATERIALS: RawMaterial[] = [
  {
    id: 'raw-geru',
    title: 'Geru',
    classification: 'Red earth',
    swatchColor: '#9E3B24',
    hexCode: '#9E3B24',
    traditions: ['sandbox', 'tradition-1', 'tradition-4', 'tradition-5'],
    description: 'Red clay dug from hillsides and ground into powder. It gives the red of Warli walls.',
  },
  {
    id: 'raw-hartal',
    title: 'Hartal',
    classification: 'Yellow stone',
    swatchColor: '#E5B82C',
    hexCode: '#E5B82C',
    traditions: ['sandbox', 'tradition-5'],
    description: 'A soft yellow stone, crushed to powder. It contains arsenic, so it is poisonous and must be handled with care.',
  },
  {
    id: 'raw-kasim',
    title: 'Kasim',
    classification: 'Iron ink',
    swatchColor: '#1F1C1A',
    hexCode: '#1F1C1A',
    traditions: ['sandbox', 'tradition-2'],
    description: 'Rusty iron left in water with jaggery for about three weeks. It turns black when it touches cloth soaked in myrobalan.',
  },
  {
    id: 'raw-peeth',
    title: 'Tandulache peeth',
    classification: 'Rice paste',
    swatchColor: '#F5F2EB',
    hexCode: '#F5F2EB',
    traditions: ['sandbox', 'tradition-1'],
    description: 'Rice soaked in water and ground on a stone. This is the white of every Warli figure.',
  },
  {
    id: 'raw-hinglu',
    title: 'Hinglu',
    classification: 'Cinnabar',
    swatchColor: '#C4281C',
    hexCode: '#C4281C',
    traditions: ['sandbox', 'tradition-5'],
    description: 'A heavy red stone, crushed and washed. It contains mercury, so it is poisonous and must be handled with care.',
  },
  {
    id: 'raw-neel',
    title: 'Neel',
    classification: 'Indigo leaves',
    swatchColor: '#26425A',
    hexCode: '#26425A',
    traditions: ['sandbox', 'tradition-2', 'tradition-3'],
    description: 'The leaves of the indigo plant are left in water to ferment, and a deep blue comes out.',
  },
  {
    id: 'raw-haldi',
    title: 'Haldi',
    classification: 'Turmeric root',
    swatchColor: '#DDA022',
    hexCode: '#DDA022',
    traditions: ['sandbox', 'tradition-3'],
    description: 'The same turmeric you cook with. It gives a bright yellow, and turns red if you add lime powder.',
  },
  {
    id: 'raw-manjistha',
    title: 'Manjistha',
    classification: 'Madder root',
    swatchColor: '#8C2424',
    hexCode: '#8C2424',
    traditions: ['sandbox', 'tradition-2', 'tradition-3'],
    description: 'The roots of a climbing plant, boiled until the water is red. Cloth treated with alum holds on to the colour.',
  },
  {
    id: 'raw-chui',
    title: 'Chui mitti',
    classification: 'White clay',
    swatchColor: '#EBE7DE',
    hexCode: '#EBE7DE',
    traditions: ['sandbox', 'tradition-4'],
    description: 'Soft white clay collected from the ground, washed and strained through cloth.',
  },
];

const NATURAL_BINDERS: NaturalBinder[] = [
  {
    id: 'binder-babool',
    title: 'Babool gum',
    mechanism: 'From the acacia tree',
    traditions: ['sandbox', 'tradition-1', 'tradition-3', 'tradition-5'],
    description: 'Sap from the babool tree, melted in water. It holds the colour together so it does not flake off.',
  },
  {
    id: 'binder-tamarind',
    title: 'Tamarind seed paste',
    mechanism: 'From cooked seeds',
    traditions: ['sandbox', 'tradition-4'],
    description: 'Tamarind seeds, roasted, boiled and ground. Strong enough to hold heavy clay on a wall.',
  },
  {
    id: 'binder-milk',
    title: 'Buffalo milk',
    mechanism: 'Goes on before the dye',
    traditions: ['sandbox', 'tradition-2'],
    description: 'The fat in the milk coats the cotton, so a wet line stays thin and does not spread.',
  },
  {
    id: 'binder-neem',
    title: 'Neem gum',
    mechanism: 'From the neem tree',
    traditions: ['sandbox', 'tradition-3'],
    description: 'Gum from the bark of the neem tree. It keeps ink smooth, which helps with very thin lines.',
  },
  {
    id: 'binder-kalp',
    title: 'Kalap',
    mechanism: 'Cooked flour paste',
    traditions: ['sandbox', 'tradition-5'],
    description: 'Flour cooked into a paste and rubbed into cotton. It fills the gaps in the cloth so it can be painted and rolled.',
  },
  {
    id: 'binder-alum',
    title: 'Alum (phitkari)',
    mechanism: 'A salt that fixes dye',
    traditions: ['sandbox', 'tradition-2'],
    description: 'A white salt that joins the dye to the cloth, so the colour stays when it is washed.',
  },
];

const SURFACE_SUBSTRATES: SurfaceSubstrate[] = [
  {
    id: 'sub-mud',
    label: 'Mud wall',
    porosity: 'Drinks up paint quickly',
    tone: '#A9784F',
    description: 'A mud wall soaks up water quickly. The colour needs some gum in it, or it turns to dust once it is dry.',
  },
  {
    id: 'sub-cloth',
    label: 'Cotton cloth',
    porosity: 'Wet colour spreads',
    tone: '#EFE4CC',
    description: 'Wet colour runs along the threads of cotton. Milk or flour paste is put on first so the lines stay sharp.',
  },
  {
    id: 'sub-paper',
    label: 'Handmade paper',
    porosity: 'Keeps lines sharp',
    tone: '#E3DDBE',
    description: 'Handmade paper is often given a thin wash of cow dung first. It makes the paper feel like a wall and keeps lines sharp.',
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
        name: `${selectedRaw.title} on its own`,
        color: selectedRaw.hexCode,
        hex: selectedRaw.hexCode,
      };
    }

    const combinations: Record<string, { name: string; hex: string }> = {
      'raw-geru_binder-babool': { name: 'Warli red earth', hex: '#A33D26' },
      'raw-geru_binder-tamarind': { name: 'Gond red earth', hex: '#94351F' },
      'raw-hartal_binder-kalp': { name: 'Phad yellow', hex: '#E5B82C' },
      'raw-hartal_binder-babool': { name: 'Phad yellow', hex: '#E5B82C' },
      'raw-kasim_binder-milk': { name: 'Kalamkari black', hex: '#1C1917' },
      'raw-peeth_binder-babool': { name: 'Warli white', hex: '#FAF6EE' },
      'raw-hinglu_binder-kalp': { name: 'Phad red', hex: '#C4281C' },
      'raw-hinglu_binder-babool': { name: 'Phad red', hex: '#C4281C' },
      'raw-neel_binder-milk': { name: 'Kalamkari blue', hex: '#233B54' },
      'raw-neel_binder-alum': { name: 'Kalamkari blue', hex: '#233B54' },
      'raw-neel_binder-neem': { name: 'Madhubani blue', hex: '#233B54' },
      'raw-haldi_binder-neem': { name: 'Madhubani yellow', hex: '#D99B1D' },
      'raw-haldi_binder-babool': { name: 'Madhubani yellow', hex: '#D99B1D' },
      'raw-manjistha_binder-alum': { name: 'Kalamkari red', hex: '#872020' },
      'raw-manjistha_binder-milk': { name: 'Kalamkari red', hex: '#872020' },
      'raw-chui_binder-tamarind': { name: 'Gond white', hex: '#F0EBE1' },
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
      name: `${selectedRaw.title} with ${selectedBinder.title.charAt(0).toLowerCase()}${selectedBinder.title.slice(1)}`,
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
        title: 'This is how Warli painters do it',
        description:
          'White rice paste and red earth on a mud wall, put on with a bamboo stick that has been chewed soft at one end.',
      };
    }

    // 2. Kalamkari: Fermented Iron / Madder / Indigo + Buffalo Milk / Alum + Cotton Cloth
    if (
      selectedSurface.id === 'sub-cloth' &&
      (selectedRaw.id === 'raw-kasim' || selectedRaw.id === 'raw-manjistha' || selectedRaw.id === 'raw-neel') &&
      (selectedBinder.id === 'binder-milk' || selectedBinder.id === 'binder-alum')
    ) {
      return {
        title: 'This is how Kalamkari artists do it',
        description:
          'Plant dyes and iron ink on cotton that has been treated first, drawn with a bamboo pen called a kalam.',
      };
    }

    // 3. Madhubani / Mithila: Turmeric / Madder / Indigo / Geru + Neem Gum / Babool Gum + Paper / Mud Wall
    if (
      (selectedSurface.id === 'sub-paper' || selectedSurface.id === 'sub-mud') &&
      (selectedRaw.id === 'raw-haldi' || selectedRaw.id === 'raw-manjistha' || selectedRaw.id === 'raw-neel' || selectedRaw.id === 'raw-geru') &&
      (selectedBinder.id === 'binder-neem' || selectedBinder.id === 'binder-babool')
    ) {
      return {
        title: 'This is how Madhubani painters do it',
        description:
          'Plant colours with tree gum, first on the walls of the house and today mostly on handmade paper.',
      };
    }

    // 4. Gond: White Clay / Geru / Turmeric + Tamarind seed paste + Mud Wall / Paper
    if (
      (selectedSurface.id === 'sub-mud' || selectedSurface.id === 'sub-paper') &&
      (selectedRaw.id === 'raw-chui' || selectedRaw.id === 'raw-geru' || selectedRaw.id === 'raw-haldi') &&
      selectedBinder.id === 'binder-tamarind'
    ) {
      return {
        title: 'This is how Gond painters do it',
        description:
          'Clay and earth colours on the walls of the house. Many Gond artists today use acrylic paint on canvas and paper.',
      };
    }

    // 5. Phad: Cinnabar / Orpiment / Geru + Kalp Starch / Babool Gum + Cotton Cloth
    if (
      selectedSurface.id === 'sub-cloth' &&
      (selectedRaw.id === 'raw-hinglu' || selectedRaw.id === 'raw-hartal' || selectedRaw.id === 'raw-geru') &&
      (selectedBinder.id === 'binder-kalp' || selectedBinder.id === 'binder-babool')
    ) {
      return {
        title: 'This is how Phad painters do it',
        description:
          'Stone colours on a long cotton cloth that has been stiffened with flour paste and rubbed smooth.',
      };
    }

    // A mix of your own fallback
    const surfaceNotes: Record<string, string> = {
      'raw-peeth': 'Rice paste usually goes on the mud walls of Warli homes, with babool gum.',
      'raw-kasim': 'Iron ink usually goes on milk-treated cotton, in Kalamkari.',
      'raw-neel': 'Indigo usually goes on cotton in Kalamkari, or on paper with neem gum in Madhubani.',
      'raw-hinglu': 'Hinglu usually goes on starched cotton, in Phad painting.',
      'raw-hartal': 'Hartal usually goes on starched cotton, in Phad painting.',
      'raw-haldi': 'Turmeric usually goes on paper or a mud wall with neem gum, in Madhubani.',
      'raw-manjistha': 'Madder usually goes on cotton with alum, in Kalamkari.',
      'raw-chui': 'White clay usually goes on mud walls with tamarind seed paste, in Gond art.',
      'raw-geru': 'Red earth usually goes on mud walls, in Warli and Gond villages.',
    };

    return {
      title: 'A mix of your own',
      description: surfaceNotes[selectedRaw.id] || 'These two come from different kinds of painting.',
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
        <FieldLabel htmlFor="rasayana-context-select">Show me</FieldLabel>
        <SelectField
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
          <h2 className={`text-2xl sm:text-3xl ${headingText(isDark)}`}>Pick a colour</h2>
          <p className="mt-1 text-[15px]">Ground from earth and stone, or made from plants.</p>
          <div className="mt-4 -mx-2 px-2 py-1 space-y-1 md:max-h-[26rem] md:overflow-y-auto">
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
                  <span className="block mt-0.5 text-[15px] leading-snug">{item.description}</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className={`${card(isDark)} p-5 sm:p-7 min-w-0`}>
          <h2 className={`text-2xl sm:text-3xl ${headingText(isDark)}`}>Pick something to hold it</h2>
          <p className="mt-1 text-[15px]">Dry colour is only powder. A gum, a paste or a salt keeps it in place.</p>
          <div className="mt-4 -mx-2 px-2 py-1 space-y-1 md:max-h-[26rem] md:overflow-y-auto">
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
                  <span className="block mt-0.5 text-[15px] leading-snug">{item.description}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <section
        aria-label="Your paint"
        className={`${card(isDark)} p-5 sm:p-7 grid lg:grid-cols-2 gap-7 lg:gap-10 items-start`}
      >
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
              {selectedRaw
                ? 'Now pick something to hold the colour.'
                : selectedBinder
                  ? 'Now pick a colour.'
                  : 'Your paint will show up here.'}
            </p>
          )}
        </div>

        <div className="space-y-6 text-base">
          <div>
            <h3 className={`text-xl mb-2 ${headingText(isDark)}`}>How much to add</h3>
            <div role="group" aria-label="How much to add" className="flex flex-wrap gap-1">
              {(['low', 'balanced', 'high'] as const).map((amt) => {
                const labels = { low: 'Too little', balanced: 'Just right', high: 'Too much' };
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
                  {surface.label}
                </button>
              ))}
            </div>
            <p className="mt-2 leading-relaxed">{selectedSurface.description}</p>
          </div>

          <div aria-live="polite" className="space-y-3 leading-relaxed">
          {isReady && (
            <>
              <h2 className={`text-3xl ${headingText(isDark)}`}>{formulation.name}</h2>
              <p>
                {binderAmount === 'low' &&
                  'There is not enough to hold it. Once it is dry, the colour rubs off on your hand.'}
                {binderAmount === 'balanced' && 'It holds well. The colour stays on and can still bend a little.'}
                {binderAmount === 'high' &&
                  'There is too much. It pulls tight while it dries and cracks, and on a rolled cloth it would break off.'}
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
      </section>
    </div>
  );
};
