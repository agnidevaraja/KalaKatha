import { TraditionKey } from '../types';
import { CalibratedSwatchItem, TRADITION_SPREADS } from '../magazine-complete/magazineCompleteContent';

const findSpread = (key: TraditionKey) => {
  const spread = TRADITION_SPREADS.find((s) => s.key === key);
  if (!spread) {
    throw new Error(`Missing tradition spread for ${key}`);
  }
  return spread;
};

const warliBase = findSpread('warli');
const kalamkariBase = findSpread('kalamkari');
const madhubaniBase = findSpread('madhubani');
const gondBase = findSpread('gond');
const phadBase = findSpread('phad');

export interface BookletDirectoryItem {
  pages: string;
  title: string;
  detail: string;
}

export interface BookletZoneItem {
  key: TraditionKey;
  zoneLabel: string;
  title: string;
  pageRef: string;
  summary: string;
  accentHex: string;
}

export interface BookletStudioPageData {
  key: TraditionKey;
  pageNumber: 3 | 4 | 5;
  side: 'left' | 'right';
  sectionTitle: string;
  title: string;
  region: string;
  giTag: string;
  accentHex: string;
  originSummary: string;
  motif: {
    name: string;
    meaning: string;
  };
  referenceArtwork: {
    src: string;
    caption: string;
    objectPosition?: string;
  };
  rasayanaCompact: string;
  canvas: {
    title: string;
    instruction: string;
    imageSrc: string;
  };
  swatches: [
    CalibratedSwatchItem,
    CalibratedSwatchItem,
    CalibratedSwatchItem,
    CalibratedSwatchItem,
  ];
}

export interface BookletSpotlightCard {
  key: TraditionKey;
  title: string;
  region: string;
  giTag: string;
  accentHex: string;
  artworkSrc: string;
  artworkCaption: string;
  narrative: string;
  motifName: string;
  motifDetail: string;
  rasayanaNote: string;
}

export interface BookletMatrixRow {
  dimension: string;
  warli: string;
  kalamkari: string;
  madhubani: string;
  gond: string;
  phad: string;
}

export interface BookletArchiveItem {
  name: string;
  region: string;
  urlDisplay: string;
}

export const BOOKLET_COVER = {
  title: 'KalāKathā',
  subtitle: 'Indigenous Indian Art as Living Identity',
  traditionStrip: ['Warli', 'Kalamkari', 'Madhubani', 'Pardhan Gond', 'Phad'],
  webLabel: 'Scan to Open KalāKathā',
  webUrl: 'https://kalaa-kathaa.vercel.app',
};

export const BOOKLET_PAGE2 = {
  sectionTitle: 'ORIENTATION & MAP',
  whatTitle: 'What KalāKathā Is',
  whatParagraphs: [
    'KalāKathā is an interactive platform exploring five unbroken indigenous Indian art lineages: Warli, Srikalahasti and Machilipatnam Kalamkari, Madhubani (Mithila), Pardhan Gond, and Phad Scroll Painting. Across India, these traditions grew as sacred domestic liturgies, portable temple shrines, oral song lineages, and ecological maps sustained by hereditary communities.',
    'Each lineage rests on empirical material science, regional pigment chemistry, and community-held symbolism. From stone-ground rice paste with babool gum on Sahyadri mud walls to twenty-one-day fermented iron ink on buffalo-milk cotton, this booklet brings that research onto paper so you can read, draw, test pigments, and reflect.',
  ],
  directoryTitle: 'Inside This Booklet',
  directoryItems: [
    {
      pages: 'Page 02',
      title: 'Orientation & Subcontinental Map',
      detail: 'Platform overview, map of five regional epicenters, and checklist.',
    },
    {
      pages: 'Pages 03 to 05',
      title: 'Three Hands-On Tradition Studios',
      detail: 'Warli, Madhubani, and Pardhan Gond origins, canvases, and pigment tests.',
    },
    {
      pages: 'Page 06',
      title: 'Kalamkari, Phad & Parallel Canvases',
      detail: 'Dual scroll and textile spotlights paired with a 5-lineage quick matrix.',
    },
    {
      pages: 'Pages 07 to 08',
      title: 'Community Studio & Verified Directory',
      detail: 'Reflection prompts, open tribute canvas, feedback path, QR links, and guilds.',
    },
  ] as BookletDirectoryItem[],
  mapEyebrow: 'INDIGENOUS SUBCONTINENTAL CARTOGRAPHY',
  mapTitle: 'Geographic Map of Living Traditions',
  projectionLeft: 'Subcontinental Projection (WGS-84)',
  projectionRight: '5 REGIONAL ZONES',
  checklistTitle: 'Regional Zones Checklist',
  zones: [
    {
      key: 'warli',
      zoneLabel: 'West · Maharashtra',
      title: 'Warli Tribal Art',
      pageRef: 'Page 03',
      summary: 'White rice paste geometry painted by Savasini women on red ochre mud walls.',
      accentHex: '#8B5E3C',
    },
    {
      key: 'madhubani',
      zoneLabel: 'East · Bihar',
      title: 'Madhubani (Mithila) Painting',
      pageRef: 'Page 04',
      summary: 'Matrilineal Bharni and Kachni ritual painting with bamboo nibs and natural dyes.',
      accentHex: '#C2410C',
    },
    {
      key: 'gond',
      zoneLabel: 'Central · Madhya Pradesh',
      title: 'Pardhan Gond Tribal Art',
      pageRef: 'Page 05',
      summary: 'Animist Jangarh Kalam dot-and-dash infills translating Bana fiddle songs.',
      accentHex: '#B86B27',
    },
    {
      key: 'kalamkari',
      zoneLabel: 'South · Andhra Pradesh',
      title: 'Srikalahasti & Machilipatnam Kalamkari',
      pageRef: 'Page 06',
      summary: 'Bamboo-pen narrative cotton bathed 21 times in flowing river currents.',
      accentHex: '#9A3412',
    },
    {
      key: 'phad',
      zoneLabel: 'North · Rajasthan',
      title: 'Phad Scroll Painting',
      pageRef: 'Page 06',
      summary: 'Portable khadi temple scrolls unfurled at night by Bhopa priest-singers.',
      accentHex: '#B33925',
    },
  ] as BookletZoneItem[],
};

export const BOOKLET_STUDIO_PAGES: BookletStudioPageData[] = [
  {
    key: 'warli',
    pageNumber: 3,
    side: 'right',
    sectionTitle: 'WARLI TRIBAL ART',
    title: 'Warli (Varli) Tribal Art',
    region: 'North Sahyadri Hills (Palghar & Thane, Maharashtra)',
    giTag: warliBase.giTag,
    accentHex: warliBase.accentHex,
    originSummary:
      'Warli painting is the ancestral ritual mural art of the Warli Adivasi community of Maharashtra. Built solely from circles, triangles, and straight lines on mud-ochre walls, it honors nature spirits such as Hirva and Mother Earth (Dhartari Mata). Married women (Savasinis) under the elder priestess (Dhavaleri) painted the Lagna Chawk bridal mural; in the 1970s, Padma Shri Jivya Soma Mashe carried these forms onto paper and canvas.',
    motif: {
      name: 'Tarpa Dance Spiral (Eternal Community Dance)',
      meaning:
        'Interlocking dual-triangle dancers clasp hands in a counter-clockwise spiral around the central Tarpa horn player, embodying cyclical harvest time, unity, and ecological harmony.',
    },
    referenceArtwork: warliBase.referenceArtwork,
    rasayanaCompact:
      'Stone-ground rice paste (Tandulache peeth) + babool tree gum (Dink) on geru mud walls, applied with a chewed bamboo twig (kamthi).',
    canvas: warliBase.canvas,
    swatches: warliBase.paletteTest.swatches,
  },
  {
    key: 'madhubani',
    pageNumber: 4,
    side: 'left',
    sectionTitle: 'MADHUBANI PAINTING',
    title: 'Madhubani (Mithila) Painting',
    region: 'Mithilanchal (Madhubani & Darbhanga, Bihar)',
    giTag: madhubaniBase.giTag,
    accentHex: madhubaniBase.accentHex,
    originSummary:
      'Originating in ancient Mithila across northern Bihar, Madhubani painting is traditionally traced to bridal murals commissioned for Sita and Rama. Women passed this matrilineal liturgy from mother to daughter on mud walls (Bhittichitra) and courtyard floors (Aripana). Adapted onto cow-dung primed paper after the 1966 drought, it spans Bharni, Kachni, Tantrik, Godna, and Kohbar styles led by masters like Sita Devi, Ganga Devi, and Baua Devi.',
    motif: {
      name: 'Matsya (Paired Swimming Fish)',
      meaning:
        'Always painted in pairs with signature parallel double outlines and fine Kachni crosshatching, Matsya symbolizes marital harmony, fertility, abundance, and the flow of vital life force (Prana).',
    },
    referenceArtwork: madhubaniBase.referenceArtwork,
    rasayanaCompact:
      'Lampblack (Kajal), turmeric, sindoor, and bilva leaf green + neem bark gum on gobar-primed paper, drawn with bamboo nibs and matchsticks.',
    canvas: madhubaniBase.canvas,
    swatches: madhubaniBase.paletteTest.swatches,
  },
  {
    key: 'gond',
    pageNumber: 5,
    side: 'right',
    sectionTitle: 'PARDHAN GOND ART',
    title: 'Gond (Pardhan Gond) Tribal Art',
    region: 'Narmada Basin & Satpura Range (Patangarh & Dindori, MP)',
    giTag: gondBase.giTag,
    accentHex: gondBase.accentHex,
    originSummary:
      'Pardhan Gond painting grows from hereditary bards who sang clan epics to the three-stringed Bana fiddle, invoking creator spirit Bara Dev in the sacred Saja tree while women sculpted Digna mud wall reliefs. In 1981, Jangarh Singh Shyam translated these oral songs onto paper at Bharat Bhavan, Bhopal, founding Jangarh Kalam with signature dot-and-dash infills continued by Padma Shri Durgabai Vyam and Bhajju Shyam.',
    motif: {
      name: 'The Sacred Mahua Tree (Cosmic Axis Mundi)',
      meaning:
        'A luminous forest tree sheltering songbirds and spirits, vibrating with seed-stippling (Bindiya) and dashes (Chawal). Its metamorphosis expresses the animist truth that all beings share one soul (Jeeva).',
    },
    referenceArtwork: gondBase.referenceArtwork,
    rasayanaCompact:
      'Chui Mitti white clay, Ramraj yellow ochre, and laterite earth + boiled tamarind seed xyloglucan binder, painted with chewed neem twigs (Koochi) or fine brushes.',
    canvas: gondBase.canvas,
    swatches: gondBase.paletteTest.swatches,
  },
];

export const BOOKLET_PAGE6 = {
  sectionTitle: 'KALAMKARI, PHAD & PARALLEL CANVASES',
  spotlights: [
    {
      key: 'kalamkari',
      title: 'Srikalahasti & Machilipatnam Kalamkari',
      region: 'Coromandel Coast, Andhra Pradesh',
      giTag: kalamkariBase.giTag,
      accentHex: kalamkariBase.accentHex,
      artworkSrc: kalamkariBase.referenceArtwork.src,
      artworkCaption: 'Tree of Life with Kalpavriksha Vines (Coromandel Palampore)',
      narrative:
        'Meaning "pen-work," Kalamkari is a 600-year-old natural-dye textile lineage of Andhra Pradesh. In Srikalahasti, hereditary guilds hand-drew monumental temple hangings (Ther Seelai) for Harikatha epics, while Machilipatnam paired carved teak blocks with brush painting. Authentic cloth undergoes up to 21 washings in the flowing Swarnamukhi River so currents clear unbonded dye cleanly.',
      motifName: 'Kalpavriksha (Wish-Fulfilling Tree of Life)',
      motifDetail:
        'A symmetrical scale-textured trunk rising from a lotus pond into sweeping pomegranate and rosette boughs, uniting subterranean waters, earth, and sky.',
      rasayanaNote:
        'Raw buffalo milk + crushed myrobalan tannins stop dye bleeding; 21-day fermented iron-jaggery ink (Kasim Kaaram) locks black lines with a wool-wrapped bamboo kalam.',
    },
    {
      key: 'phad',
      title: 'Phad Scroll Painting',
      region: 'Shahpura & Bhilwara, Rajasthan',
      giTag: phadBase.giTag,
      accentHex: phadBase.accentHex,
      artworkSrc: phadBase.referenceArtwork.src,
      artworkCaption: 'Kesar Kalmi & Pabuji in Royal Retinue (Joshi Lineage)',
      narrative:
        'Safeguarded for 400 years by the Joshi family of Bhilwara and Shahpura, a Phad is a 15-to-30-foot consecrated portable temple (Chalit Mandir) depicting folk heroes Pabuji and Devnarayan. Unfurled dusk-to-dawn by Bhopa and Bhopi singers with the Rawanhattha fiddle, the scroll awakens when the painter performs Aankh Kholna, painting the deity\'s eyes last.',
      motifName: 'Pabuji, Kesar Kalmi & Moral Eyelines',
      motifDetail:
        'Pabuji rides his black mare Kesar Kalmi in hierarchical scale; ethical gaze directs heroes inward toward council while villains face outward toward the scroll borders.',
      rasayanaNote:
        'Handwoven khadi sized with boiled wheat Kalp starch and cowrie-shell burnishing (Mohra) protects stone minerals (Hinglu vermilion, Hartal yellow) bound in babool gum.',
    },
  ] as [BookletSpotlightCard, BookletSpotlightCard],
  matrixEyebrow: 'PARALLEL CANVASES · QUICK-REFERENCE MATRIX',
  matrixTitle: 'Five Lineages Side by Side',
  matrixRows: [
    {
      dimension: 'Surface / Substrate',
      warli: 'Karvi reed mud walls plastered with clay, cow dung (shend), and red geru wash.',
      kalamkari: 'Unbleached kora cotton scoured, sun-bleached, and steeped in myrobalan and buffalo milk.',
      madhubani: 'Clay-and-dung bridal walls (Gobar lepan), courtyard floors, and cow-dung primed vasli paper.',
      gond: 'Cow-dung and white Chui Mitti mud walls (Digna); now also archival canvas and paper.',
      phad: 'Coarse handwoven khadi stiffened with boiled wheat Kalp starch and cowrie-shell burnished.',
    },
    {
      dimension: 'Inscription Tools',
      warli: 'Chewed green bamboo twigs (kamthi) or dry grass stalks used as capillary brushes.',
      kalamkari: 'Split bamboo pen (kalam) with wool ink ball; carved teak blocks in Machilipatnam.',
      madhubani: 'Cotton-wrapped bamboo slivers, matchsticks for Kachni lines, and porcupine quills.',
      gond: 'Chewed neem twigs (Koochi) and fingertips traditionally; fine rigger brushes today.',
      phad: 'Shed Indian palm squirrel-tail hair brushes (Gilhari ki baal) bound in feather quills.',
    },
    {
      dimension: 'Pigments & Chemistry',
      warli: 'Stone-ground white rice paste stabilized with babool gum (Dink) to prevent wall flaking.',
      kalamkari: '21-day fermented iron black, chay/madder red with alum mordant, indigo vat, pomegranate yellow.',
      madhubani: 'Lampblack (Kajal), sindoor, turmeric, and bilva leaf green bound with neem bark gum.',
      gond: 'White kaolin clay, Ramraj ochre, laterite red, and charcoal bound in tamarind seed xyloglucan.',
      phad: 'Levigated stone minerals (Hinglu cinnabar, Hartal orpiment, Ramraj green) bound in acacia gum.',
    },
  ] as BookletMatrixRow[],
};

export const BOOKLET_PAGE7 = {
  sectionTitle: 'COMMUNITY PERSPECTIVES & LINEAGE',
  perspectives: {
    eyebrow: 'COMMUNITY CULTURAL EXCHANGE',
    heading: 'Hall of Living Perspectives',
    intro:
      'Reflect on how these lineages connect to your own daily surroundings, then share your story with readers on KalāKathā.',
    prompts: [
      {
        number: 1,
        title: 'Perspective Shift',
        prompt:
          'Did learning about a technique, pigment chemistry, or story here change how you see an everyday pattern or textile around you?',
      },
      {
        number: 2,
        title: 'Living Traditions Around You',
        prompt:
          'How is traditional art, floor drawing, or folk craft practiced or remembered in your home, neighborhood, or culture?',
      },
    ],
    uploadPath:
      'Open KalāKathā > Prayoga > Hall of Living Perspectives > Click "+ Share Your Story"',
  },
  lineage: {
    eyebrow: 'COMMUNITY ARTWORKS & STUDENT TRIBUTES',
    heading: 'Hall of Living Lineage',
    invitation:
      'Sketch an original tribute inside the archival frame below inspired by any of the five lineages, using your own motifs, infill rhythms, and colors.',
    uploadPath:
      'Open KalāKathā > Prayoga > Hall of Living Lineage > Click "+ Add Your Tribute"',
  },
};

export const BOOKLET_BACK_COVER = {
  title: 'KalāKathā',
  subtitle: 'Indigenous Indian Art as Living Identity',
  feedbackHeading: 'Share Your Feedback',
  feedbackInvitation:
    'Did a motif, pigment note, or studio canvas spark a new question? Share your impressions of this booklet and the KalāKathā platform so we can keep refining our research and tools.',
  feedbackPath:
    'Log in to KalāKathā > Open the main page > Click your Profile icon > Select "Share Feedback" to submit your response.',
  webUrl: 'https://kalaa-kathaa.vercel.app',
  webQrLabel: 'Scan to Open KalāKathā',
  apkUrl: 'https://kalaa-kathaa.vercel.app/kala-katha.apk',
  apkQrLabel: 'Scan to Download the KalāKathā Android App',
  archivesHeading: 'Verified Archives & Artisan Guilds',
  archives: [
    {
      name: 'Paramparik Karigar',
      region: 'Pan-India Artisan Collective',
      urlDisplay: 'paramparikkarigar.com',
    },
    {
      name: 'Dwaraka',
      region: 'Srikalahasti, Andhra Pradesh',
      urlDisplay: 'dwarakacommunity.org',
    },
    {
      name: 'Chitrashala',
      region: 'Bhilwara, Rajasthan (Phad)',
      urlDisplay: 'phadchitra.com',
    },
    {
      name: 'National Institute of Mithila Art',
      region: 'Madhubani, Bihar',
      urlDisplay: 'mithila-art.com',
    },
    {
      name: 'Tribes India / TRIFED',
      region: 'Ministry of Tribal Affairs',
      urlDisplay: 'tribesindia.com',
    },
    {
      name: 'Dastkari Haat Samiti',
      region: 'Pan-India Craft Association',
      urlDisplay: 'dastkarihaat.com',
    },
  ] as BookletArchiveItem[],
  researchSources:
    'Compiled from field documentation, Intellectual Property India GI Registry dossiers, IGNCA, National Crafts Museum (New Delhi), Bharat Bhavan (Bhopal), and conservation chemistry literature.',
  custodiansAck:
    'Living Custodians Acknowledged: Warli Savasini and Dhavaleri lineages; Srikalahasti and Machilipatnam Kalamkari guilds; Mithila women artists of Bihar; Pardhan Gond bards and painters of Patangarh and Dindori; and the Joshi Phad masters and Bhopa-Bhopi storytellers of Rajasthan.',
  copyright: '© 2026 KALĀKATHĀ',
};
