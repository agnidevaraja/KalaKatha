import { TraditionKey } from '../types';

export interface CoverData {
  title: string;
  subtitle: string;
  lineageStrip: string[];
  digitalSectionLabel: string;
  webLabel: string;
  webUrl: string;
}

export interface OrientationGuideStep {
  num: number;
  title: string;
  body: string;
}

export interface TocEntry {
  page: string;
  title: string;
}

export interface ZoneChecklistItem {
  key: TraditionKey;
  zoneLabel: string;
  title: string;
  pages: string;
  summary: string;
  accentHex: string;
}

export interface MotifSpotlightItem {
  name: string;
  visualDescription: string;
  symbolicMeaning: string;
}

export interface CalibratedSwatchItem {
  label: string;
  hex: string;
}

export interface TraditionSpreadContent {
  key: TraditionKey;
  leftPageNumber: number;
  rightPageNumber: number;
  sectionTitle: string;
  studioSectionTitle: string;
  title: string;
  region: string;
  giTag: string;
  accentHex: string;
  referenceArtwork: {
    src: string;
    caption: string;
    objectPosition?: string;
  };
  narrativeParagraphs: string[];
  motifs: [MotifSpotlightItem, MotifSpotlightItem];
  rasayana: {
    primaryColorSource: string;
    groundOrSecondary: string;
    naturalBinderChemistry: string;
    substrateAndTools: string;
  };
  canvas: {
    title: string;
    instruction: string;
    imageSrc: string;
  };
  paletteTest: {
    heading: string;
    caption: string;
    swatches: [
      CalibratedSwatchItem,
      CalibratedSwatchItem,
      CalibratedSwatchItem,
      CalibratedSwatchItem,
    ];
  };
  motifDrill: {
    heading: string;
    steps: [string, string, string];
  };
}

export interface MatrixRow {
  dimension: string;
  warli: string;
  kalamkari: string;
  madhubani: string;
  gond: string;
  phad: string;
}

export interface RiddleItem {
  number: number;
  title: string;
  question: string;
  answer: string;
}

export interface ReflectionPromptItem {
  number: number;
  title: string;
  prompt: string;
}

export interface ArchiveDirectoryEntry {
  id: string;
  name: string;
  region: string;
  craftFocus: string;
  description: string;
  websites: string[];
}

export interface QuizQuestionItem {
  number: number;
  tradition: string;
  question: string;
  options: { letter: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctLetter: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export const COVER_DATA: CoverData = {
  title: 'KalāKathā',
  subtitle: 'Indigenous Indian Art as Living Identity',
  lineageStrip: [
    'Warli (Maharashtra)',
    'Kalamkari (Andhra Pradesh)',
    'Madhubani (Bihar)',
    'Pardhan Gond (Madhya Pradesh)',
    'Phad (Rajasthan)',
  ],
  digitalSectionLabel: 'DIGITAL COMPANION',
  webLabel: 'Scan to Open KalāKathā',
  webUrl: 'https://kalaa-kathaa.vercel.app',
};

export const PAGE2_INTRO = {
  sectionTitle: 'ORIENTATION SPREAD',
  whatTitle: 'What KalāKathā Is',
  whatParagraphs: [
    'KalāKathā is an interactive platform exploring five unbroken indigenous Indian art lineages: Warli, Srikalahasti and Machilipatnam Kalamkari, Madhubani (Mithila), Pardhan Gond, and Phad Scroll Painting. Across India, these traditions were never created as passive wall decoration. They grew as sacred domestic liturgies, portable temple shrines, oral song archives, and ecological maps sustained by hereditary communities across Maharashtra, Andhra Pradesh, Bihar, Madhya Pradesh, and Rajasthan.',
    'Each tradition rests on empirical material science, regional pigment chemistry, and community-held symbolism. From stone-ground rice paste stabilized with babool tree gum on Sahyadri mud walls to twenty-one-day fermented iron ink locked into buffalo-milk cotton along the Swarnamukhi River, these art forms carry centuries of observational knowledge. This guide brings that research off the screen and onto paper so you can read, draw, test pigments, and reflect at your own pace.',
  ],
  howTitle: 'How to Use This Guide',
  howLead:
    'This edition is designed to work alongside the KalāKathā web portal and Android app. Each component serves a distinct role in your exploration:',
  howSteps: [
    {
      num: 1,
      title: 'Reading & Motif Decoder Pages (Left Pages, 4 to 12)',
      body: 'Study the cultural history, geographic roots, reference artworks, and Geographical Indication (GI) status of each lineage. Decode two sacred motifs per tradition and inspect the Rasāyana Pigment Box for exact natural color sources, binders, and surfaces.',
    },
    {
      num: 2,
      title: 'Studio Canvases (Right Pages, 5 to 13)',
      body: 'Put pen, brush, or pencil directly onto the page. Complete the black-and-white line-art templates, match and test four traditional hues in the split Palette Swatch circles, and practice a core symbol step by step in the 3-Step Motif Drill.',
    },
    {
      num: 3,
      title: 'Parallel Canvases & Reference Pages (Pages 14 to 19)',
      body: 'Compare all five lineages side by side, solve the material chemistry riddles, check your mastery with five quiz questions, and connect directly with verified artisan cooperatives.',
    },
    {
      num: 4,
      title: 'Community Reflection & Tribute Pages (Pages 16 and 17)',
      body: 'Draft your personal reflections and sketch an original tribute on paper, then publish both to the live KalāKathā platform using the step-by-step paths printed at the bottom of those pages.',
    },
  ] as OrientationGuideStep[],
  tocTitle: 'Table of Contents',
  tocEntries: [
    { page: '01', title: 'Front Cover: KalāKathā' },
    { page: '02', title: 'What KalāKathā Is & How to Use This Guide' },
    { page: '03', title: 'Subcontinental Map & 5 Regional Zones Field Checklist' },
    { page: '04', title: 'Warli Tribal Art (Maharashtra): Knowledge & Motif Decoder' },
    { page: '05', title: 'Warli Studio Canvas: Tarpa Dance Spiral & Motif Drill' },
    { page: '06', title: 'Srikalahasti & Machilipatnam Kalamkari: Knowledge & Decoder' },
    { page: '07', title: 'Kalamkari Studio Canvas: Kalpavriksha Tree of Life' },
    { page: '08', title: 'Madhubani / Mithila Painting (Bihar): Knowledge & Decoder' },
    { page: '09', title: 'Madhubani Studio Canvas: Kachni & Bharni Paired Fish' },
    { page: '10', title: 'Pardhan Gond Tribal Art (Madhya Pradesh): Knowledge & Decoder' },
    { page: '11', title: 'Pardhan Gond Studio Canvas: Sacred Forest Infill' },
    { page: '12', title: 'Phad Scroll Painting (Rajasthan): Knowledge & Decoder' },
    { page: '13', title: 'Phad Studio Canvas: Heroic Scroll Narrative Panel' },
    { page: '14', title: 'Parallel Canvases: Cross-Tradition Matrix (Part 1)' },
    { page: '15', title: 'Parallel Canvases: Matrix (Part 2) & Spot the Connection' },
    { page: '16', title: 'Hall of Living Perspectives: Guided Reflection Journal' },
    { page: '17', title: 'Hall of Living Lineage: Original Tribute Studio Canvas' },
    { page: '18', title: 'Verified Archives: Cooperatives & Guild Directory' },
    { page: '19', title: 'Knowledge Check: Mastery Quiz & Complete Answer Key' },
    { page: '20', title: 'Back Cover: Reader Feedback, Digital Links & Credits' },
  ] as TocEntry[],
};

export const PAGE3_MAP_DATA = {
  sectionTitle: 'SUBCONTINENTAL MAP',
  eyebrow: 'INDIGENOUS SUBCONTINENTAL CARTOGRAPHY',
  title: 'Geographic Map of Living Traditions',
  projectionLeft: 'Subcontinental Projection (WGS-84)',
  projectionRight: '5 REGIONAL ZONES',
  mapCaption:
    'Five unbroken regional art lineages mapped across India. Check off each zone below as you read its spread, complete its studio canvas, and explore each tradition further on KalāKathā.',
  checklistTitle: '5 Regional Zones Field Checklist',
  zones: [
    {
      key: 'warli',
      zoneLabel: 'West Zone · Maharashtra',
      title: 'Warli (Varli) Tribal Art',
      pages: 'Pages 4 to 5',
      summary:
        'Prehistoric-lineage ritual mural art executed by married tribal women (Savasinis) using white rice paste on cow dung and red geru-ochre walls, expressing an animist communion with Mother Earth.',
      accentHex: '#8B5E3C',
    },
    {
      key: 'kalamkari',
      zoneLabel: 'South Zone · Andhra Pradesh',
      title: 'Srikalahasti & Machilipatnam Kalamkari',
      pages: 'Pages 6 to 7',
      summary:
        'Centuries-old narrative textile art drawn with split bamboo pens (Kalam) and printed with carved teak blocks, bathed 21 times in flowing river currents with natural chay root and fermented iron chemistry.',
      accentHex: '#9A3412',
    },
    {
      key: 'madhubani',
      zoneLabel: 'East Zone · Bihar',
      title: 'Madhubani (Mithila) Painting',
      pages: 'Pages 8 to 9',
      summary:
        'Ancient matrilineal ritual art of northern Bihar, painted with bamboo nibs, cotton swabs, and natural pigments across distinct Bharni, Kachni, Tantrik, and Godna styles.',
      accentHex: '#C2410C',
    },
    {
      key: 'gond',
      zoneLabel: 'Central Zone · Madhya Pradesh',
      title: 'Gond (Pardhan Gond) Tribal Art',
      pages: 'Pages 10 to 11',
      summary:
        'Vibrant animist paintings composed of vibrating micro-dots, dashes, and seed-stippling by hereditary Pardhan Gond bards, transforming folklore into luminous sacred trees of life.',
      accentHex: '#B86B27',
    },
    {
      key: 'phad',
      zoneLabel: 'North Zone · Rajasthan',
      title: 'Phad (Scroll Painting) of Rajasthan',
      pages: 'Pages 12 to 13',
      summary:
        'Consecrated 15-to-30-foot portable khadi scroll shrines painted by the Joshi family of Shahpura, unfurled at night by itinerant Bhopa priest-singers to perform epic ballads with the Rawanhattha fiddle.',
      accentHex: '#B33925',
    },
  ] as ZoneChecklistItem[],
};

export const TRADITION_SPREADS: TraditionSpreadContent[] = [
  {
    key: 'warli',
    leftPageNumber: 4,
    rightPageNumber: 5,
    sectionTitle: 'WARLI TRIBAL ART',
    studioSectionTitle: 'WARLI STUDIO CANVAS',
    title: 'Warli (Varli) Tribal Art',
    region: 'North Sahyadri Hills (Palghar, Thane, and Nashik Districts, Maharashtra)',
    giTag: 'GI App. No. 239 · Cert. No. 208 (31 Mar 2014; Adivasi Yuva Seva Sangh, Dahanu)',
    accentHex: '#8B5E3C',
    referenceArtwork: {
      src: '/images/warli/tarpa.jpg',
      caption: 'Tarpa Dance Spiral: White rice paste mural on earth-ochre ground',
      objectPosition: 'center center',
    },
    narrativeParagraphs: [
      'Warli painting is the ancestral ritual mural art of the Warli (Varli) Adivasi community inhabiting the forested northern Sahyadri hills of Maharashtra and adjoining Gujarat. Built exclusively from circles, triangles, and straight lines on mud-ochre walls, its stark geometric language shares deep kinship with prehistoric Bhimbetka rock engravings.',
      'In Warli belief, divinity lives within nature: Hirva (vegetation spirit), Naran Dev (field guardian), Waghya (sacred tiger), and Dhartari Mata (Mother Earth). Historically an exclusive female liturgy, married women (Savasinis) guided by the elder priestess (Dhavaleri) painted the Lagna Chawk bridal mural; without it, a wedding was ritually incomplete. In the 1970s, Padma Shri Jivya Soma Mashe (1934 to 2018) transferred these murals to paper and canvas.',
    ],
    motifs: [
      {
        name: 'Tarpa Dance Spiral (The Eternal Community Dance)',
        visualDescription:
          'Concentric interlocking chains of geometric human figures clasping hands around a solo central musician blowing a curved gourd-and-bamboo horn (Tarpa) in a counter-clockwise Archimedean spiral.',
        symbolicMeaning:
          'Echoing growth spirals of snails and tendrils, the Tarpa spiral embodies cyclical time: life, death, harvest, and regeneration. Dancers face inward and never turn their backs to the musician, honoring shared community harmony.',
      },
      {
        name: 'Dual-Triangle Human Form (Purusha & Prakriti)',
        visualDescription:
          'Human bodies built strictly from two inverted equilateral triangles meeting at one central vertex, paired with a circular head and straight linear limbs with no facial features or curves.',
        symbolicMeaning:
          'The upper inverted triangle signifies sky and heavenly breath (Purusha), while the lower upright triangle signifies earth and stability (Prakriti). Their shared point marks universal equilibrium.',
      },
    ],
    rasayana: {
      primaryColorSource:
        'Tandulache Peeth: unpolished winter rice soaked overnight and stone-ground on a pata-varvanta mill into a silky white starch slurry.',
      groundOrSecondary:
        'Geru (ferric red ochre earth) blended with fresh cow dung (shend) for the terracotta wall wash; Palash flowers for rare orange accents.',
      naturalBinderChemistry:
        'Dink (Babool tree gum, Acacia nilotica). Branched arabinogalactan plasticizes rice amylose starch, halting crystallization and wall flaking.',
      substrateAndTools:
        'Karvi reed wattle-and-daub mud walls plastered with clay and antifungal dung; drawn with a kamthi (chewed green bamboo twig).',
    },
    canvas: {
      title: 'The Eternal Tarpa Dance Spiral',
      instruction:
        'Complete the outer ring of hand-holding dancers using only triangles, circles, and straight lines, then shade the surrounding Sahyadri ground in warm terracotta ochre while keeping the figures crisp white.',
      imageSrc: '/magazine-art/warli_canvas.jpg',
    },
    paletteTest: {
      heading: 'Palette Swatch Test',
      caption: 'Match the reference hues and test your medium in both halves of each circle.',
      swatches: [
        { label: 'Tandulache Peeth (Rice Paste White)', hex: '#F7F5EF' },
        { label: 'Geru (Red Ochre Earth)', hex: '#8C3E24' },
        { label: 'Shend & Clay (Mud Plaster Base)', hex: '#4A3728' },
        { label: 'Palash / Tesu (Forest Orange Accent)', hex: '#C96A2B' },
      ],
    },
    motifDrill: {
      heading: '3-Step Motif Drill: Dual-Triangle Dancer',
      steps: [
        'Draw an inverted equilateral triangle pointing downward, then draw an upright equilateral triangle touching it at the exact central apex to form an hourglass torso.',
        'Place a small solid circle slightly above the upper triangle connected by a short straight neck stroke, adding a small side bun for female dancers.',
        'Add angled straight-line arms raised outward to clasp neighboring hands, and bent straight-line legs stepping rhythmically in counter-clockwise motion.',
      ],
    },
  },
  {
    key: 'kalamkari',
    leftPageNumber: 6,
    rightPageNumber: 7,
    sectionTitle: 'KALAMKARI',
    studioSectionTitle: 'KALAMKARI STUDIO CANVAS',
    title: 'Srikalahasti & Machilipatnam Kalamkari',
    region: 'Coromandel Coast (Srikalahasti & Pedana / Machilipatnam, Andhra Pradesh)',
    giTag: 'GI App. No. 28 (Srikalahasti, Cert. No. 29, 12 Jan 2006) & App. No. 19 (Machilipatnam)',
    accentHex: '#9A3412',
    referenceArtwork: {
      src: '/images/kalamkari/kalpavriksha.jpg',
      caption: 'Tree of Life with Kalpavriksha Vines: Coromandel Palampore on cotton',
      objectPosition: 'center center',
    },
    narrativeParagraphs: [
      'Kalamkari, meaning "pen-work" (kalam, pen; kari, craftsmanship), is a 600-year-old natural-dye textile tradition of the Coromandel Coast. In Srikalahasti under Vijayanagara patronage (14th to 17th century), hereditary Balija and Chitrakar guilds painted monumental freehand temple hangings (Ther Seelai) up to twenty feet long depicting the Ramayana, Mahabharata, and Puranas for Harikatha recitations.',
      'In Machilipatnam and Pedana, artisans paired carved teak blocks with hand-painting to produce Coromandel Palampore export textiles that shaped European chintz from the 17th century onward. Authentic Srikalahasti work undergoes up to twenty-one washings in the flowing Swarnamukhi River so natural currents clear unbonded dye cleanly.',
    ],
    motifs: [
      {
        name: 'Kalpavriksha (The Wish-Fulfilling Tree of Life)',
        visualDescription:
          'A symmetrical, sinuous scale-textured trunk rising from a rocky hillock and lotus pond (Pushkarini) at its base, fanning into sweeping boughs bearing pomegranates, blossoms, and lotus rosettes.',
        symbolicMeaning:
          'Acts as the cosmic axis mundi uniting subterranean waters (Patala), mortal earth (Bhuloka), and celestial canopy (Svarga), symbolizing abundance and the synthesis of Coromandel temple and Persian Palampore art.',
      },
      {
        name: 'Mayur & Hamsa (Perched Celestial Bird Guardians)',
        visualDescription:
          'Paired crested peacocks (Mayur) with ornate scrolling tail feathers and sacred swans (Hamsa) perched symmetrically along curving tree branches, outlined in fermented black.',
        symbolicMeaning:
          'The peacock embodies royal majesty, monsoon renewal, and vigilance guarding sacred blossoms, while the Hamsa represents Viveka, the spiritual discernment to separate truth from illusion.',
      },
    ],
    rasayana: {
      primaryColorSource:
        'Kasim Kaaram (21-day iron-jaggery ferment for black); Manjistha and Chay root for alizarin red; pomegranate rind yellow; Indigofera vat blue.',
      groundOrSecondary:
        'Crushed myrobalan nut (Karakkaya / Terminalia chebula) tannins mixed with raw unboiled buffalo milk, plus potash alum (Phitkari) mordant.',
      naturalBinderChemistry:
        'Milk lipids plug cotton capillaries to stop lateral bleeding; iron ions react with myrobalan tannins in air to form insoluble black ferric tannate.',
      substrateAndTools:
        'Unbleached handspun kora cotton scoured and sun-bleached; drawn with a split bamboo kalam wrapped with a sheep-wool ink reservoir.',
    },
    canvas: {
      title: 'The Coromandel Kalpavriksha Palampore',
      instruction:
        'Color the wish-fulfilling tree using traditional madder crimson, indigo blue, and pomegranate gold, then fill the unshaded right-hand boughs with matching lotus rosettes and pomegranate blossoms.',
      imageSrc: '/magazine-art/kalamkari_canvas.jpg',
    },
    paletteTest: {
      heading: 'Palette Swatch Test',
      caption: 'Match the reference hues and test your medium in both halves of each circle.',
      swatches: [
        { label: 'Kasim Kaaram (Fermented Iron Black)', hex: '#1F1B18' },
        { label: 'Manjistha / Chay Root (Madder Red)', hex: '#A93529' },
        { label: 'Neel (Indigo Vat Blue)', hex: '#315C7E' },
        { label: 'Pomegranate Rind (Myrobalan Yellow)', hex: '#C89B54' },
      ],
    },
    motifDrill: {
      heading: '3-Step Motif Drill: Pomegranate & Lotus Blossom',
      steps: [
        'Draw a rounded teardrop fruit body with a three-pointed notched crown (calyx) at the tip, attached to a gentle S-curved vine stem.',
        'Divide the fruit center with a scalloped teardrop window to reveal rows of tiny circular seeds, adding a double contour line around the outer rim.',
        'Tuck two small serrated leaves and a five-petal lotus rosette behind the stem junction, finishing with fine black outline accents.',
      ],
    },
  },
  {
    key: 'madhubani',
    leftPageNumber: 8,
    rightPageNumber: 9,
    sectionTitle: 'MADHUBANI PAINTING',
    studioSectionTitle: 'MADHUBANI STUDIO CANVAS',
    title: 'Madhubani (Mithila) Painting',
    region: 'Mithilanchal (Madhubani, Darbhanga, Sitamarhi & Jitwarpur, Bihar)',
    giTag: 'GI App. No. 37 · Cert. No. 31 (16 May 2007; Dept. of Industries, Govt. of Bihar)',
    accentHex: '#C2410C',
    referenceArtwork: {
      src: '/images/madhubani/kohbar.jpg',
      caption: 'Kohbar: Sacred Nuptial Chamber with Twin Matsya Fish, Lotus & Bamboo',
      objectPosition: 'center center',
    },
    narrativeParagraphs: [
      'Madhubani painting originates in ancient Mithila across northern Bihar and the adjoining Terai, traditionally traced to King Janaka commissioning bridal murals for Sita and Rama. For centuries, women passed this domestic art from mother to daughter on mud walls (Bhittichitra) and courtyard floors (Aripana) alongside Maithili folk songs and sketchbooks (kagaj).',
      'Exposed to the wider world after the 1934 Bihar earthquake (documented by William G. Archer) and adapted onto cow-dung primed vasli paper after the 1966 drought, Mithila painting spans five sub-schools: Bharni (bold color fills), Kachni (fine monochrome hatching), Tantrik, Godna (Dalit tattoo-derived art pioneered on paper by Chano Devi), and Kohbar bridal murals, championed by Padma Shri masters Sita Devi, Jagdamba Devi, Ganga Devi, and Baua Devi.',
    ],
    motifs: [
      {
        name: 'Kamal & Bans (The Kohbar Lotus-Bamboo Axis)',
        visualDescription:
          'A multi-petaled lotus ring (Kamal / Purain) pierced at its center by a tall segmented bamboo stalk (Bans) crowned with spreading leaves inside the bridal chamber (Kohbar Ghar).',
        symbolicMeaning:
          'The twin generative pillars of Mithila cosmology: the lotus embodies the feminine principle, purity, and cosmic womb (Garbha), while bamboo signifies masculine vitality and unbroken lineage (Vamsha).',
      },
      {
        name: 'Matsya (Paired Swimming Fish)',
        visualDescription:
          'Two curving fish drawn with signature parallel double-ruled black outlines, large round profile eyes, and intricate Kachni crosshatched scales.',
        symbolicMeaning:
          'Always painted in pairs for weddings, Matsya symbolizes marital harmony, fertility, abundance, and the continuous flow of Prana (vital life force) through the home.',
      },
    ],
    rasayana: {
      primaryColorSource:
        'Kajal (mustard-oil lampblack soot); Sindoor and Kusum safflower red; Pili Haldi turmeric yellow; Bilva wood-apple leaf green; Neel indigo; Palash orange.',
      groundOrSecondary:
        'Neem bark exudate gum (Azadirachta indica galactan hetero-polysaccharide) and goat milk casein.',
      naturalBinderChemistry:
        'Neem glycoproteins keep hydrophobic lampblack soot dispersed evenly; turmeric curcumin shifts from yellow to crimson in alkaline slaked lime (chuna).',
      substrateAndTools:
        'Mud-and-dung walls (Gobar lepan) or cow-dung primed vasli rag paper; drawn with cotton-wrapped bamboo slivers, matchsticks, and porcupine quills (kanta).',
    },
    canvas: {
      title: 'Matsya: Twin Fish in Kachni & Bharni',
      instruction:
        'Fill the upper fish with fine parallel Kachni crosshatching lines and flood the lower fish with vibrant Bharni jewel tones, leaving no empty background space (Horror Vacui).',
      imageSrc: '/magazine-art/madhubani_canvas.jpg',
    },
    paletteTest: {
      heading: 'Palette Swatch Test',
      caption: 'Match the reference hues and test your medium in both halves of each circle.',
      swatches: [
        { label: 'Kajal (Mustard-Oil Lampblack)', hex: '#1C1A18' },
        { label: 'Sindoor / Kusum (Vermilion Red)', hex: '#C23E2B' },
        { label: 'Haldi (Turmeric Yellow)', hex: '#D99B2B' },
        { label: 'Bilva Patra (Wood-Apple Green)', hex: '#4D7B3E' },
      ],
    },
    motifDrill: {
      heading: '3-Step Motif Drill: Kachni Double-Line Fish',
      steps: [
        'Sketch a curved almond-shaped body tapering to a flared forked tail, then trace a second parallel contour line just inside the entire outline.',
        'Divide the body into three arched bands for the head, torso, and tail, adding a large circular profile eye and curved gill crescent.',
        'Fill the inner border gap with rhythmic tiny cross-ticks, then pack the torso bands with tight parallel diagonal lines and scalloped fish scales.',
      ],
    },
  },
  {
    key: 'gond',
    leftPageNumber: 10,
    rightPageNumber: 11,
    sectionTitle: 'PARDHAN GOND ART',
    studioSectionTitle: 'PARDHAN GOND STUDIO CANVAS',
    title: 'Gond (Pardhan Gond) Tribal Art',
    region: 'Narmada Basin & Satpura Range (Patangarh, Dindori & Bhopal, Madhya Pradesh)',
    giTag: 'GI App. No. 701 · Cert. No. 439 (22 Feb 2023; Tejaswani Mekalsuta Mahasangh, Dindori)',
    accentHex: '#B86B27',
    referenceArtwork: {
      src: '/images/gond/songbirds.jpg',
      caption: 'Sacred Tree & Songbirds by Padma Shri Durgabai Vyam (Pardhan Gond School)',
      objectPosition: 'center 46%',
    },
    narrativeParagraphs: [
      'Pardhan Gond painting grows from the hereditary bards and musicians of the Gond community. Playing the three-stringed bowed Bana fiddle, Pardhan bards sang clan genealogies and epics invoking Bara Dev, the creator spirit dwelling in the sacred Saja tree, while women painted geometric Digna mud reliefs on home walls.',
      'In 1981, J. Swaminathan discovered young painter Jangarh Singh Shyam (1962 to 2001) in Patangarh and invited him to Bharat Bhavan, Bhopal. Translating oral Bana songs and Digna reliefs onto paper and canvas with hypnotic dot-and-dash infills, Jangarh founded the Jangarh Kalam school, carried forward by Padma Shri Durgabai Vyam, Bhajju Shyam, Ram Singh Urveti, and Venkat Raman Singh Shyam.',
    ],
    motifs: [
      {
        name: 'The Sacred Mahua Tree (Cosmic Axis Mundi)',
        visualDescription:
          'A sinuous, expanding forest tree whose trunk and canopy shelter songbirds, hornbills, serpents, and woodland spirits, vibrating with seed-stippling and miniature scales.',
        symbolicMeaning:
          'Revered as the Tree of Life providing food, medicine, and shade, its metamorphosis (antlers blooming into boughs) expresses the animist truth that flora, fauna, and spirits share one unified soul (Jeeva).',
      },
      {
        name: 'Bara Dev (The Tiger Guardian) & Bana Signature Infill',
        visualDescription:
          'An assertive profile tiger with watchful almond eyes and grounded claws, its coat partitioned into flowing sections filled with micro-dots (Bindiya), rice-grain ovals (Chawal), or crescent arcs (Chanda).',
        symbolicMeaning:
          'Bara Dev manifests in feline form as the supreme protector maintaining Satpura forest balance, while each artist\'s personal infill translates the acoustic cadence of the Bana fiddle into visual life force.',
      },
    ],
    rasayana: {
      primaryColorSource:
        'Chui Mitti (riverbed white kaolin clay); Ramraj / Pili Mitti (yellow goethite ochre); Geru / Laterite red earth; wood charcoal; seasonal forest leaf saps.',
      groundOrSecondary:
        'Boiled tamarind seed kernel paste (Tamarindus indica branched xyloglucan, 1,735 kDa) alongside Mahua or Dhaora (Anogeissus latifolia) gum.',
      naturalBinderChemistry:
        'High-molecular-weight xyloglucan crosslinks heavy clay and ochre platelets into a flexible film resistant to chalking and dust-off.',
      substrateAndTools:
        'Cow-dung and Chui Mitti mud walls (Digna) transitioning to archival canvas and paper; applied with chewed neem twigs (Koochi) and fine rigger brushes.',
    },
    canvas: {
      title: 'Forest Metamorphosis: Invent Your Signature Infill',
      instruction:
        'Invent your own personal Jangarh Kalam signature pattern (dots, curved dashes, seed ovals, or water ripples) and fill every blank compartment of the Barasingha deer and Mahua canopy.',
      imageSrc: '/magazine-art/gond_canvas.jpg',
    },
    paletteTest: {
      heading: 'Palette Swatch Test',
      caption: 'Match the reference hues and test your medium in both halves of each circle.',
      swatches: [
        { label: 'Chui Mitti (White Kaolin Clay)', hex: '#ECE9E0' },
        { label: 'Ramraj (Yellow Goethite Ochre)', hex: '#E29B23' },
        { label: 'Laterite / Geru (Forest Red Earth)', hex: '#D64A29' },
        { label: 'Wood Charcoal (Deep Black)', hex: '#262320' },
      ],
    },
    motifDrill: {
      heading: '3-Step Motif Drill: Signature Seed-Stipple Leaf',
      steps: [
        'Draw a sweeping, flame-shaped Mahua leaf outline with a curved central vein dividing the leaf into two symmetrical halves.',
        'Divide each half into three slender diagonal ribs curving outward from the central vein toward the leaf edge.',
        'Fill alternating ribs with tightly spaced micro-dots (Bindiya) and parallel curved dash strokes (Chawal) to create a vibrating acoustic rhythm.',
      ],
    },
  },
  {
    key: 'phad',
    leftPageNumber: 12,
    rightPageNumber: 13,
    sectionTitle: 'PHAD SCROLL PAINTING',
    studioSectionTitle: 'PHAD STUDIO CANVAS',
    title: 'Phad (Scroll Painting) of Rajasthan',
    region: 'Shahpura and Bhilwara (Mewar Region, Southern Rajasthan)',
    giTag: 'GI App. No. 1265 (Filed 11 Jun 2024; Exam. Report Mar 2026, Under Examination; Chitran Kala Seva Sansthan)',
    accentHex: '#B33925',
    referenceArtwork: {
      src: '/images/phad/mare.jpg',
      caption: 'Kesar Kalmi & Pabuji in Royal Retinue: Bhilwara Joshi Lineage Phad Scroll',
      objectPosition: 'center center',
    },
    narrativeParagraphs: [
      'Phad painting is a 400-year-old epic scroll tradition from Bhilwara and Shahpura safeguarded by the Joshi (Chhipa) family. Spanning fifteen feet for 14th-century folk hero Pabuji and up to thirty feet for Devnarayan, a Phad is a consecrated portable temple (Chalit Mandir). After the strict Panna outline sequence (yellow, red-brown, then black), the painter performs Aankh Kholna, painting the deity\'s eyes last to awaken divine presence.',
      'Itinerant Rebari and Gurjar priest-singers, the Bhopa and Bhopi, unfurl the scroll dusk-to-dawn during nocturnal Phad Vachan performances with the Rawanhattha bowed fiddle and brass diya lamp. Aged scrolls are ceremonially retired via Thandi Karna in Pushkar Lake. Padma Shri Shree Lal Joshi (1928 to 2009) founded Chitrashala in 1960 to train students beyond family lines.',
    ],
    motifs: [
      {
        name: 'Pabuji Rathore & Kesar Kalmi (The Heroic Covenant)',
        visualDescription:
          'Pabuji drawn largest (hierarchical scale) in strict profile with almond eyes, vermilion robes, and raised lance astride his galloping black mare Kesar Kalmi with flaring mane.',
        symbolicMeaning:
          'Pabuji is revered by Rebari pastoralists as defender of dharma and cattle herds. Gifted by holy woman Deval Charani, Kesar Kalmi embodies speed, loyalty, and the sacred vow that summoned Pabuji into battle.',
      },
      {
        name: 'Moral Directional Eyelines & Architectural Borders',
        visualDescription:
          'Scalloped palace pavilions (jharokhas), forts, and floral creeper borders dividing the scroll into geographical zones rather than a linear timeline, with all figures in strict profile.',
        symbolicMeaning:
          'Spatial gaze encodes ethics: righteous heroes and allies face inward toward one another in harmony and council, while villains face outward toward the scroll edges to signify discord.',
      },
    ],
    rasayana: {
      primaryColorSource:
        'Hinglu (cinnabar vermilion); Hartal (golden orpiment yellow); Jangal verdigris and Ramraj green; Geru ochre brown; Kesariya saffron orange; Kajal lampblack.',
      groundOrSecondary:
        'Heavy stone minerals levigated on granite kharal mortars and bound with Kheriya / Babool gum (Acacia nilotica).',
      naturalBinderChemistry:
        'Khadi cloth sized with boiled wheat Kalp starch and friction-burnished (Ghutai) with a cowrie shell (Mohra) prevents dense minerals from cracking when rolled.',
      substrateAndTools:
        'Handwoven khadi cotton (khaddar); painted with shed Indian palm squirrel-tail hair brushes (Gilhari ki baal) bound in hollow feather quills.',
    },
    canvas: {
      title: 'The Portable Temple: Heroic Scroll Panel',
      instruction:
        'Follow the traditional Phad color code (vermilion for divine power, saffron for courage, golden yellow for royalty, and green for prosperity) to complete this royal narrative register.',
      imageSrc: '/magazine-art/phad_canvas.jpg',
    },
    paletteTest: {
      heading: 'Palette Swatch Test',
      caption: 'Match the reference hues and test your medium in both halves of each circle.',
      swatches: [
        { label: 'Hinglu (Cinnabar Vermilion Red)', hex: '#AF3320' },
        { label: 'Hartal / Peori (Golden Yellow)', hex: '#D89C2A' },
        { label: 'Ramraj (Terre Verte Green)', hex: '#5D7344' },
        { label: 'Kesariya (Saffron Orange)', hex: '#D26324' },
      ],
    },
    motifDrill: {
      heading: '3-Step Motif Drill: Scalloped Jharokha Arch & Creeper Border',
      steps: [
        'Draw two vertical pavilion pillars topped by a five-lobed scalloped Rajput archway, adding a small lotus finial at the peak.',
        'Frame the outer edge of the panel with two parallel horizontal guide bands, then sketch a continuous waving vine down the center of the band.',
        'Tuck alternating teardrop leaves and five-petal rosettes into every wave curve of the vine, finishing with a bold dark outer frame line.',
      ],
    },
  },
];

export const PARALLEL_CANVASES_DATA = {
  sectionTitle: 'PARALLEL CANVASES',
  eyebrow: 'CROSS-TRADITION COMPARATIVE STUDY',
  heading: 'Parallel Canvases: Five Lineages Side by Side',
  intro:
    'Compare all five indigenous Indian art traditions across their physical surfaces, organic tools, natural pigment chemistry, visual geometry, and sacred storytelling purposes. Notice how local ecology shapes every brushstroke, then test your detective skills with the four riddles at the bottom of Page 15.',
  rows: [
    {
      dimension: 'Primary Surface / Substrate',
      warli:
        'Woven Karvi reed wattle-and-daub mud walls plastered with alluvial clay, cow dung (shend), and ferric red ochre (geru) wash.',
      kalamkari:
        'Unbleached handwoven organic cotton (gada / kora) river-scoured, sun-bleached, and steeped in myrobalan nut and raw buffalo milk.',
      madhubani:
        'Pond-clay and cow-dung plastered bridal walls (Gobar lepan), courtyard floors (Aripana), and cow-dung primed handmade rag paper (vasli).',
      gond:
        'Architectural mud walls and hearths plastered with cow dung and riverbed white clay (Chui Mitti); now also gesso-primed archival canvas and paper.',
      phad:
        'Coarse handwoven khadi cotton (khaddar) stiffened with boiled wheat-flour starch (Kalp) and friction-burnished smooth with a cowrie shell (Mohra).',
    },
    {
      dimension: 'Inscription Tools',
      warli:
        'Masticated green bamboo twigs (kamthi) or dry grass stalks chewed at the tip into fibrous capillary brushes.',
      kalamkari:
        'Split bamboo or date-palm reed pen (kalam) bound with a sheep-wool ink reservoir ball; carved teak blocks in Machilipatnam.',
      madhubani:
        'Cotton tufts wrapped around split bamboo slivers, matchsticks for fine Kachni lines, porcupine quills (kanta), and fingertips for Aripana.',
      gond:
        'Chewed neem twigs (Koochi), bird quills, and fingertips traditionally; ultra-fine rigger brushes (000 to 1) in modern Jangarh Kalam.',
      phad:
        'Shed Indian palm squirrel-tail hair brushes (Gilhari ki baal) aligned and bound in hollow pigeon or eagle feather quills.',
    },
    {
      dimension: 'Signature Pigments',
      warli:
        'Single-pigment white stone-ground rice paste (Tandulache peeth) on red geru mud ground; rare Palash flower orange accents.',
      kalamkari:
        'Fermented iron-jaggery black (Kasimi), chay root and madder root crimson (alizarin), indigo vat blue, and pomegranate rind yellow.',
      madhubani:
        'Mustard-oil lampblack (Kajal), sindoor and safflower (Kusum) red, turmeric yellow (Haldi), wood-apple leaf green (Bilva), indigo blue, and Palash orange.',
      gond:
        'Forest-stream white kaolin clay (Chui Mitti), yellow goethite ochre (Ramraj), laterite red earth (Geru), wood charcoal, and seasonal leaf saps.',
      phad:
        'Levigated stone minerals: cinnabar red (Hinglu), orpiment yellow (Hartal), terre verte green (Ramraj), red ochre (Geru), saffron-stone (Kesariya), and lampblack.',
    },
    {
      dimension: 'Binding Agents / Chemistry',
      warli:
        'Babool tree gum (Dink, Acacia nilotica). Branched arabinogalactan plasticizes rice amylose starch, halting crystallization and wall flaking.',
      kalamkari:
        'Myrobalan ellagitannins plus raw buffalo milk fats (block capillary bleeding); ferrous acetate oxidizes to insoluble ferric tannate; potash alum chelates madder red.',
      madhubani:
        'Neem bark gum (Azadirachta indica galactan) and goat milk casein stabilize hydrophobic lampblack soot; turmeric shifts red in alkaline lime.',
      gond:
        'Boiled tamarind seed kernel xyloglucan (1,735 kDa mucilage) and Mahua or Dhaora gum crosslink heavy clay platelets to prevent chalking.',
      phad:
        'Acacia gum (Kheriya / Babool) suspends dense mineral ores; boiled wheat Kalp starch and cowrie-shell calendering prevent cracking when scrolls roll.',
    },
    {
      dimension: 'Visual Geometry',
      warli:
        'Strictly three primitives: circles, triangles, and straight lines. Dual apex-to-apex triangles form bodies; counter-clockwise Archimedean spirals mark dance.',
      kalamkari:
        'Horizontal narrative registers (pattis) separated by floral vine borders (Bel) and Telugu script; symmetrical three-tier Kalpavriksha Tree of Life.',
      madhubani:
        'Horror Vacui (every void filled with motifs or crosshatching), parallel double-line outlines with cross-ticks, and large profile eyes.',
      gond:
        'Floating silhouettes with no fixed horizon, trans-species metamorphosis (antlers blooming into trees), and personal signature dot-and-dash infill.',
      phad:
        'Conceptual hierarchy of scale (heroes largest), strict profile figures with large almond eyes, and moral directional eyelines (allies face inward, foes outward).',
    },
    {
      dimension: 'Ritual / Storytelling Purpose',
      warli:
        'Matriarchal wedding murals (Lagnachauk) painted by married women (Savasinis) under Dhavaleri priestesses; harvest Tarpa spiral dance honoring Mother Earth.',
      kalamkari:
        'Monumental Vijayanagara temple chariot hangings (Ther Seelai) and canopies used by Harikatha bards chanting Ramayana and Puranic epics.',
      madhubani:
        'Matrilineal life-cycle sacraments, bridal Kohbar Ghar fertility murals, and Chhath courtyard Aripana accompanied by Maithili folk songs.',
      gond:
        'Pardhan bardic priesthood translating three-stringed Bana fiddle songs into visual blessings honoring creator deity Bara Dev and forest ancestors.',
      phad:
        'Consecrated portable temple scrolls (Chalit Mandir) unfurled dusk-to-dawn by Bhopa and Bhopi singers with the Rawanhattha fiddle and oil lamp; retired by lake immersion.',
    },
  ] as MatrixRow[],
  confluenceNotes: [
    {
      pair: 'Warli vs. Madhubani',
      text: 'Warli captures Sahyadri animism through stark geometric minimalism and zero facial features, whereas Madhubani expresses Maithili domestic sacraments through Horror Vacui, vibrant botanical dyes, and double-line contours.',
    },
    {
      pair: 'Kalamkari vs. Phad',
      text: 'Both are monumental cotton textile narrative traditions, yet Kalamkari uses organic mordant chemistry and bamboo pens for temple hangings, while Phad uses ground stone minerals and squirrel-hair brushes for hero epics.',
    },
    {
      pair: 'Gond vs. Warli',
      text: 'Both honor forest cosmologies, yet Warli adheres to monochromatic triangles on mud walls while Gond bursts into fluid trans-species metamorphosis and signature infill textures inspired by the Bana fiddle.',
    },
  ],
  riddlesHeading: 'Spot the Connection: 4 Material & Visual Riddles',
  riddlesIntro:
    'Every answer below is hidden in plain sight inside the Parallel Canvases matrix. Deduce each lineage, then check Page 19 to verify your score.',
  riddles: [
    {
      number: 1,
      title: 'The Kitchen & The Cowrie',
      question:
        'My thirty-foot cotton canvas is stiffened with cooked wheat flour and polished under pressure with a sea shell so my heavy ground stone crystals never crack when I am rolled up for desert travel. Which tradition am I?',
      answer:
        'Phad Scroll Painting of Rajasthan (Kalp wheat-flour starch sizing and Mohra cowrie-shell burnishing protect heavy mineral crystals like cinnabar and orpiment during scroll flexure).',
    },
    {
      number: 2,
      title: 'The Milk Barrier',
      question:
        'Before a single black line is drawn with my wool-wrapped reed pen, my unbleached cloth must drink raw buffalo milk and crushed astringent nuts so my twenty-one-day fermented iron ink never bleeds sideways. Which tradition am I?',
      answer:
        'Srikalahasti Kalamkari of Andhra Pradesh (myrobalan tannins and raw buffalo milk lipids prevent lateral wicking of 21-day fermented Kasimi iron ink).',
    },
    {
      number: 3,
      title: 'The Chewable Brush',
      question:
        'I reject all curved lines for human bodies, rely on a single white grain ground on a stone mill, and my artists chew green bamboo twigs with their molars to craft their own fibrous brushes. Which tradition am I?',
      answer:
        'Warli Tribal Art of Maharashtra (masticated green bamboo kamthi twigs applying stone-ground Tandulache peeth rice paste in strictly geometric forms).',
    },
    {
      number: 4,
      title: 'The Silent Dread of Empty Space',
      question:
        'My artists believe blank spaces invite misfortune, so every inch of my cow-dung primed paper is sealed with double outlines, crosshatched scales, or blossoms using soot stabilized by neem bark gum. Which tradition am I?',
      answer:
        'Madhubani / Mithila Painting of Bihar (Horror Vacui infill on Gobar-lepan primed paper using Kajal lampblack stabilized with neem bark gum).',
    },
  ] as RiddleItem[],
};

export const PAGE16_PERSPECTIVES = {
  sectionTitle: 'HALL OF LIVING PERSPECTIVES',
  eyebrow: 'COMMUNITY CULTURAL EXCHANGE & PERSPECTIVES',
  heading: 'Hall of Living Perspectives',
  intro:
    'Indigenous art is not a relic behind museum glass; it lives in how we see everyday patterns, remember family crafts, and recognize shared human storytelling across cultures. Use the three guided journal prompts below to write your personal reflections right here on the page, then publish your story to the global KalāKathā community.',
  prompts: [
    {
      number: 1,
      title: 'Perspective Shift',
      prompt:
        'Did learning about a technique, pigment chemistry, or sacred story in this guide change how you see an everyday pattern, textile, or household object around you? Describe what you used to overlook and what you notice now.',
    },
    {
      number: 2,
      title: 'Living Traditions Around You',
      prompt:
        'How is traditional art, seasonal floor drawing, natural dye work, or folk craft practiced, celebrated, or remembered in your own home, neighborhood, or family?',
    },
    {
      number: 3,
      title: 'Cultural Parallels',
      prompt:
        'Does one of the five lineages here (Warli, Kalamkari, Madhubani, Pardhan Gond, or Phad) remind you of an indigenous art form, oral ballad, or textile craft from another region or country? What shared values or storytelling methods connect them?',
    },
  ] as ReflectionPromptItem[],
  ctaHeading: 'Publish Your Reflection Online',
  ctaCopy:
    'Ready to add your voice to KalāKathā? Thoughtful reflections and active contributors are featured directly on the KalāKathā Homepage Exhibition Spotlight.',
  ctaPath: 'Open KalāKathā > Prayoga > Hall of Living Perspectives > Click "+ Share Your Story"',
  ctaNote:
    'Choose your story lens (Perspective Shifts, Living Traditions, or Global Parallels), select the tradition that inspired you, type your journal reflection, and click Publish.',
};

export const PAGE17_LINEAGE = {
  sectionTitle: 'HALL OF LIVING LINEAGE',
  eyebrow: 'COMMUNITY ARTWORKS & STUDENT TRIBUTES',
  heading: 'Hall of Living Lineage',
  invitation:
    'Create an original, unguided artwork in the framed canvas below inspired by any of the five lineages explored in this edition, using your own choice of motifs, rhythmic patterns, and natural or studio colors. Whether you honor Warli geometry, Gond stippling, Mithila linework, Kalamkari florals, or Phad borders, let your piece tell a story rooted in your own observation.',
  metadataLabels: {
    title: 'Artwork Title:',
    tradition: 'Tradition Inspired By:',
    medium: 'Medium Used:',
    signature: 'Your Name / Signature:',
  },
  ctaHeading: 'Exhibit Your Artwork in the Digital Gallery',
  ctaCopy:
    'Share your finished tribute with learners and art lovers around the world. Take a clear, well-lit overhead photograph of your completed canvas on this page, then upload it directly to the Hall of Living Lineage.',
  ctaPath: 'Open KalāKathā > Prayoga > Hall of Living Lineage > Click "+ Add Your Tribute"',
  ctaTip:
    'Inside the Creator Studio, upload your photo, add your artwork title and medium, tag your pigment swatches, and drop interactive motif pins so visitors can decode the symbols in your creation.',
};

export const PAGE18_ARCHIVES = {
  sectionTitle: 'VERIFIED ARCHIVES',
  eyebrow: 'ARTISAN GOVERNANCE & GI PROTECTION REGISTRY',
  heading: 'Verified Archives',
  introPrefix:
    'Supporting indigenous art begins with respecting community ownership and buying or learning directly from authenticated guilds. Every organization below is a verified cooperative, academy, or national craft body listed in the ',
  introRoute: 'KalāKathā /archives registry.',
  organizations: [
    {
      id: 'paramparik-karigar',
      name: 'Paramparik Karigar',
      region: 'Pan-India',
      craftFocus: 'Kalamkari, Gond, Pottery & Traditional Crafts (Artisan Collective, Est. 1996)',
      description:
        "An artistic collective founded in 1996 to preserve and promote India's traditional arts and crafts. They support artisans directly, helping them sell their work, conducting workshops, and organizing exhibitions across India featuring authentic crafts including Kalamkari, Gond, and pottery.",
      websites: ['https://paramparikkarigar.com/'],
    },
    {
      id: 'dwaraka-kalamkari',
      name: 'Dwaraka (Development of Weavers and Rural Artisans in Kalamkari Art)',
      region: 'Srikalahasti, Andhra Pradesh',
      craftFocus: 'Hand-Painted Srikalahasti Kalamkari (GI Reg. Srikalahasti Kalamkari)',
      description:
        'A non-profit social enterprise focused on reviving the traditional art of hand-painted Kalamkari. Originating in the Srikalahasti region of Andhra Pradesh, they empower women artisans and ensure the lineage of natural-dye, hand-drawn Kalamkari is protected from cheap screen-printed imitations.',
      websites: ['https://dwarakacommunity.org/'],
    },
    {
      id: 'chitrashala-phad',
      name: 'Chitrashala by Kalyan Joshi (Joshi Kala Kendra)',
      region: 'Bhilwara, Rajasthan',
      craftFocus: 'Phad Painting & Scroll Storytelling (Founded 1960 by Padma Shri Shree Lal Joshi)',
      description:
        'Originally founded as Joshi Kala Kunj in 1960 by Padma Shri Shree Lal Joshi, it was later rebranded as Chitrashala. Located in Bhilwara, Rajasthan, it is the premier institution dedicated to preserving Phad painting. Today, master artist Kalyan Joshi leads the effort to teach and preserve this ancient storytelling scroll art.',
      websites: ['https://www.phadchitra.com/'],
    },
    {
      id: 'nima-mithila',
      name: 'National Institute of Mithila Art (NIMA)',
      region: 'Madhubani, Bihar',
      craftFocus: 'Mithila / Madhubani Art (GI Reg. Madhubani Art)',
      description:
        'An organization dedicated to teaching and preserving the authentic styles of Madhubani (Mithila) art. They offer structured certificate courses to ensure the stylistic integrity, motifs, and traditional methods of Mithila painting are passed down to new generations without dilution.',
      websites: ['https://mithila-art.com/'],
    },
    {
      id: 'tribes-india',
      name: 'Tribes India (TRIFED)',
      region: 'New Delhi & Pan-India',
      craftFocus: 'All Tribal Arts: Gond, Warli, Saura, Pithora, and more (Ministry of Tribal Affairs, Govt. of India)',
      description:
        'The Tribal Cooperative Marketing Development Federation of India (TRIFED) is a government agency under the Ministry of Tribal Affairs. Tribes India is their flagship initiative that markets authentic tribal products, ensuring fair prices and sovereign protection for tribal artisans, including Gond and Warli painters.',
      websites: ['https://tribesindia.com/', 'https://trifed.tribal.gov.in/'],
    },
    {
      id: 'dastkari-haat-samiti',
      name: 'Dastkari Haat Samiti',
      region: 'New Delhi & Pan-India',
      craftFocus: 'Pan-Indian Handicrafts and Handlooms (1,500+ Artisan Collective, Founded by Jaya Jaitly, 1986)',
      description:
        'A national association of Indian crafts-people founded by Jaya Jaitly in 1986. The Samiti has over 1,500 artisan members and focuses on providing them dignity, fair wages, and direct access to markets through haats (bazaars) and exhibitions without the interference of middlemen.',
      websites: ['https://dastkarihaat.com/'],
    },
  ] as ArchiveDirectoryEntry[],
};

export const PAGE19_QUIZ = {
  sectionTitle: 'KNOWLEDGE CHECK',
  eyebrow: 'CULTURAL MASTERY CHECK',
  heading: 'Knowledge Check: Five Living Lineages',
  intro:
    'Test what you have decoded across all five spreads. Circle one answer per question, then turn the page upside down to check the Answer Key below.',
  questions: [
    {
      number: 1,
      tradition: 'Warli Tribal Art (Maharashtra)',
      question:
        'What do the two inverted triangles forming a Warli human figure represent cosmologically?',
      options: [
        { letter: 'A', text: 'Royal thrones of Maratha rulers' },
        {
          letter: 'B',
          text: 'The harmonious balance of cosmic elements: the upper triangle represents fire and sky (Purusha) and the lower triangle represents earth and water (Prakriti)',
        },
        { letter: 'C', text: 'Navigational compass coordinates used by coastal sailors' },
        { letter: 'D', text: 'Two sacred hills of the Western Ghats' },
      ],
      correctLetter: 'B',
      explanation:
        'In Warli cosmology, human life is synthesized by joining two triangles: one pointing skyward (celestial energy, Purusha) and one anchored toward earth (terrestrial balance, Prakriti).',
    },
    {
      number: 2,
      tradition: 'Srikalahasti & Machilipatnam Kalamkari (Andhra Pradesh)',
      question:
        'Why must organic cotton in Srikalahasti Kalamkari be treated with raw buffalo milk prior to painting?',
      options: [
        { letter: 'A', text: 'To impart a glossy white industrial sheen to the fabric' },
        { letter: 'B', text: 'To repel desert insects and humidity' },
        {
          letter: 'C',
          text: 'The milk fat and natural proteins coat the fibers, preventing organic dyes from bleeding and feathering',
        },
        { letter: 'D', text: 'To make the cloth waterproof for temple courtyards' },
      ],
      correctLetter: 'C',
      explanation:
        'Raw buffalo milk is rich in natural fats and casein proteins that bond with cellulose fibers, creating a barrier that stops bamboo-reed ink from bleeding uncontrollably.',
    },
    {
      number: 3,
      tradition: 'Madhubani / Mithila Painting (Bihar)',
      question:
        'What is the stylistic distinction between "Kachni" and "Bharni" styles in Madhubani art?',
      options: [
        {
          letter: 'A',
          text: 'Kachni relies exclusively on delicate parallel cross-hatching linework, whereas Bharni utilizes bold, solid color fills',
        },
        { letter: 'B', text: 'Kachni uses synthetic acrylics, while Bharni uses clay minerals' },
        { letter: 'C', text: 'Kachni is painted by men and Bharni by children' },
        { letter: 'D', text: 'Kachni is painted on wood and Bharni on silk' },
      ],
      correctLetter: 'A',
      explanation:
        'Kachni (meaning line) relies on fine monochromatic hatching with bamboo nibs, while Bharni (meaning filling) employs vibrant solid washes of natural pigments.',
    },
    {
      number: 4,
      tradition: 'Pardhan Gond Tribal Art (Madhya Pradesh)',
      question:
        'What is the "Bana", and how is it related to the visual patterns in Gond art?',
      options: [
        { letter: 'A', text: 'A type of woven bamboo hat worn by farmers' },
        { letter: 'B', text: 'A natural red berry used for coloring lips' },
        { letter: 'C', text: 'A stone mortar used for grinding spices' },
        {
          letter: 'D',
          text: 'A 3-string bowed fiddle played by Pardhan bards; the rhythmic cadences of its songs directly inspire the artists\' signature infill patterns (dots, dashes, curves)',
        },
      ],
      correctLetter: 'D',
      explanation:
        'The Bana is the sacred three-stringed fiddle of Pardhan bards; artists describe their stippling and dotting as visually playing the music of the Bana onto paper.',
    },
    {
      number: 5,
      tradition: 'Phad Scroll Painting (Rajasthan)',
      question:
        'What is the sacred ritual of "Aankh Kholna" (Opening of the Eyes) in Phad scroll making?',
      options: [
        { letter: 'A', text: 'Sprinkling the canvas with blessed holy water' },
        {
          letter: 'B',
          text: 'The final ceremonial act where the master painter paints the pupils of the deity\'s eyes, consecrating the cloth from an illustration into a living shrine',
        },
        { letter: 'C', text: 'A night prayer before mixing cinnabar mineral pigments' },
        { letter: 'D', text: 'Unrolling the scroll for the first time in front of royal patrons' },
      ],
      correctLetter: 'B',
      explanation:
        'Before the eyes are painted, the scroll is merely cloth and paint; painting the pupils consecrates the deity\'s presence, after which the scroll is treated as a living temple.',
    },
  ] as QuizQuestionItem[],
};

export const BACK_COVER_DATA = {
  feedbackHeading: 'Share Your Feedback',
  feedbackInvitation:
    'Did a motif decoder spark a new question, or did a studio canvas inspire your next sketch? We would love to hear your impressions of both this edition and the KalāKathā digital platform so we can keep refining our research and interactive tools.',
  feedbackInstructions:
    'Log in to KalāKathā > Open the main page > Click your Profile icon > Select "Share Feedback" to submit your response.',
  webUrl: 'https://kalaa-kathaa.vercel.app',
  webQrLabel: 'Scan to Open KalāKathā',
  apkUrl: 'https://kalaa-kathaa.vercel.app/kala-katha.apk',
  apkQrLabel: 'Scan to Download the KalāKathā Android App',
  projectCredit: 'KalāKathā: Indigenous Indian Art as Living Identity',
  researchSources:
    'Compiled from verified field documentation, Intellectual Property India Geographical Indications (GI) Registry dossiers, Indira Gandhi National Centre for the Arts (IGNCA), National Crafts Museum (New Delhi), Bharat Bhavan (Bhopal), and open-access conservation chemistry literature.',
  custodiansAck:
    'Living Custodians Acknowledged: The Warli Savasini and Dhavaleri lineages of Palghar; Srikalahasti and Machilipatnam Kalamkari guilds; Mithila women artists of Bihar; Pardhan Gond bards and painters of Patangarh and Dindori; and the Joshi Phad masters and Bhopa-Bhopi storytellers of Rajasthan.',
  copyright: '© 2026 KALĀKATHĀ',
};
