import { TraditionKey } from '../types';

export interface ComparisonTopic {
  /** Kept stable: saved explorer progress uses these ids. */
  id: string;
  title: string;
}

export interface ComparisonEntry {
  headline: string;
  narrative: string;
  visualDiagram: {
    badge: string;
    caption: string;
    keyMetric: string;
    metricLabel: string;
  };
  specs: [string, string, string];
}

export interface ComparisonSchool {
  /** Kept stable: saved explorer progress uses these ids. */
  id: string;
  art: TraditionKey;
  name: string;
  zone: string;
  /** One picture for each topic, in the order of COMPARISON_TOPICS. */
  pictures: [string, string, string, string, string];
}

export const COMPARISON_SCHOOLS: ComparisonSchool[] = [
  {
    id: 'school-1',
    art: 'warli',
    name: 'Warli Tribal Mural Tradition',
    zone: 'West India • North Sahyadri, Maharashtra',
    pictures: [
      '/art/warli-house.jpg',
      '/art/warli-farming.jpg',
      '/art/warli-spiral.jpg',
      '/art/warli-chauk.jpg',
      '/art/warli-circle.jpg',
    ],
  },
  {
    id: 'school-2',
    art: 'kalamkari',
    name: 'Srikalahasti & Machilipatnam Kalamkari',
    zone: 'South India • Coromandel Coast, Andhra Pradesh',
    pictures: [
      '/art/kalamkari-hanging.jpg',
      '/art/kalamkari-peacock.jpg',
      '/art/kalamkari-chintz.jpg',
      '/art/kalamkari-gita.jpg',
      '/art/kalamkari-vishnu.jpg',
    ],
  },
  {
    id: 'school-3',
    art: 'phad',
    name: 'Mewar Phad Scroll Painting',
    zone: 'North India • Shahpura & Bhilwara, Rajasthan',
    pictures: [
      '/art/phad-old.jpg',
      '/art/phad-court.jpg',
      '/art/phad-mare.jpg',
      '/art/phad-pabuji.jpg',
      '/art/phad-decoder.jpg',
    ],
  },
  {
    id: 'school-4',
    art: 'gond',
    name: 'Pardhan Gond Visual Cosmology',
    zone: 'Central India • Narmada Basin, Madhya Pradesh',
    pictures: [
      '/art/gond-durgabai.jpg',
      '/art/gond-artist.jpg',
      '/art/gond-bird.jpg',
      '/art/gond-elephant.jpg',
      '/art/gond-tiger.jpg',
    ],
  },
  {
    id: 'school-5',
    art: 'madhubani',
    name: 'Mithila Madhubani Painting',
    zone: 'East India • Mithila Region, Bihar',
    pictures: [
      '/art/madhubani-stack.jpg',
      '/art/madhubani-exhibition.jpg',
      '/art/madhubani-stall.jpg',
      '/art/madhubani-krishna.jpg',
      '/art/madhubani-decoder.jpg',
    ],
  },
];

export const COMPARISON_TOPICS: ComparisonTopic[] = [
  { id: 'lens-1', title: 'The Ground & Substrate' },
  { id: 'lens-2', title: 'Inscription Instruments' },
  { id: 'lens-3', title: 'Natural Chemistry & Binders' },
  { id: 'lens-4', title: 'Ritual & Sacred Purpose' },
  { id: 'lens-5', title: 'Linework Geometry & Semiotics' },
];

/** The words for each art and topic, by school id and topic id. */
export const COMPARISON_ENTRIES: Record<string, Record<string, ComparisonEntry>> = {
  'school-1': {
    'lens-1': {
      headline: 'Woven Karvi Reed Plastered with Cow Dung and Red Ochre Clay',
      narrative:
        'Warli murals are built directly upon the interior wattle-and-daub walls of tribal homes. Woven Karvi reed stems (Strobilanthes callosa) are plastered with a base layer of alluvial mud and fresh cow dung (shend), which provides natural antifungal protection, and sealed with an iron-rich red ochre (geru) wash to yield a porous, earthen terracotta ground.',
      visualDiagram: {
        badge: 'Substrate: Wattle-and-Daub Mud Wall',
        caption: 'Woven Karvi Reeds • Bovine Dung Lepan • Ferric Geru Wash',
        keyMetric: 'High Porosity',
        metricLabel: 'Capillary Wicking Network',
      },
      specs: [
        'Habitat Raw Material: Woven Karvi reed stems, alluvial river silt, fresh cow dung, and ferric red ochre (geru).',
        'Preparation Method: Multi-layer plastering followed by wet-mulling of red ochre wash; allowed to cure to a matte, porous texture.',
        "Technical & Sacred Result: Forms an absorbent, breathing ground that represents Mother Earth's fertile womb (Dhartari Mata).",
      ],
    },
    'lens-2': {
      headline: 'Masticated Bamboo Twigs (Kamthi) Fashioned into Fibrous Capillary Brushes',
      narrative:
        'Warli artisans eschew commercial hair brushes in favor of kamthi, slender green bamboo twigs harvested from local thickets. The artist gently chews and crushes the twig tip between their molars, teasing apart the vascular cellulose bundles into a flexible, fibrous brush capable of holding viscous rice paste.',
      visualDiagram: {
        badge: 'Tool: Masticated Kamthi Twig',
        caption: 'Vascular Bundle Separation • Tooth-Masticated Green Fibers',
        keyMetric: 'Micro-Wick',
        metricLabel: 'Capillary Starch Flow',
      },
      specs: [
        'Tool Material: Fresh green bamboo twigs (kamthi or kathi) or wild grass stalks harvested from the Sahyadri foothills.',
        'Crafting Technique: Mechanical mastication with teeth to expose vascular xylem/phloem bundles without snapping fibers.',
        'Graphic Result: Delivers sharp, consistent linear strokes and geometric vertices without paint splattering.',
      ],
    },
    'lens-3': {
      headline: 'Single-Pigment Rice Starch Stabilized by Acacia Arabinogalactan Gum',
      narrative:
        'Warli uses a stark bichromatic system dominated by white rice paste (Tandulache peeth). To prevent the retrogradation and flaking of drying starch, artisans dissolve gum tapped from the Babool tree (Acacia nilotica), introducing branched arabinogalactan polymers that sterically plasticize the starch film and bond with wall silicates.',
      visualDiagram: {
        badge: 'Chemistry: Arabinogalactan Polymer Base',
        caption: 'Oryza Sativa Amylose • Acacia Nilotica Exudate Solution',
        keyMetric: '925 kDa Complex',
        metricLabel: 'Steric Anti-Retrogradation',
      },
      specs: [
        'Primary Pigments: Wet-milled Indica rice starch (white), red ochre (geru base), and palas flower (orange accent).',
        'Fixative Vehicle: Babool gum (Dink), an arabinogalactan-protein biopolymer complex (~925 kDa).',
        'Chemical Reaction: Branched galactose-arabinose side chains halt amylose double-helix crystallization and flake-off.',
      ],
    },
    'lens-4': {
      headline: 'Matriarchal Wedding Murals (Lagnache Chitra) & The Communal Tarpa Dance',
      narrative:
        'Within Warli society, painting was historically an exclusive female liturgy. Weddings could not proceed without the Lagnachauk (sacred marriage square) painted inside the bridal hut by married women (Savasinis) directed by the widowed priestess (Dhavaleri). Outside, agrarian harvest celebrations center on the hypnotic wind music of the Tarpa horn.',
      visualDiagram: {
        badge: 'Sacred Space: Lagnache Ghor & Tarpa Ground',
        caption: 'Dhavaleri Priestess Chants • Mother Palghat Enclosure',
        keyMetric: 'Matriarchal',
        metricLabel: 'Oral Tribal Creation Liturgy',
      },
      specs: [
        'Priesthood & Custodianship: Directed by elder women priestesses (Dhavaleris) who chant oral tribal creation myths.',
        'Sacred Context: Bridal nuptial chamber (Lagnache Ghor) and post-harvest threshing grounds.',
        'Ritual Function: Invokes the vegetal fertility of Mother Goddess Palghat and ensures cosmic harmony.',
      ],
    },
    'lens-5': {
      headline: 'Stark Geometric Primitives, Kinetic Equilibrium & The Archimedean Spiral',
      narrative:
        'Warli visual grammar relies strictly on three proto-geometric shapes found in nature: the circle (sun/moon), triangle (mountains/pointed trees), and square (human-ordered sacred space). Human and animal bodies are constructed from two apex-to-apex triangles (Purusha and Prakriti), while the Tarpa dance is drawn as an anti-clockwise expanding spiral signifying cyclical time.',
      visualDiagram: {
        badge: 'Semiotic Structure: Kinetic Equilibrium',
        caption: 'Apex-to-Apex Triangles • Anti-Clockwise Archimedean Spiral',
        keyMetric: '3 Primitives',
        metricLabel: 'Circle, Triangle & Sacred Square',
      },
      specs: [
        'Dual Apex-to-Apex Triangles: Inverted upper triangle (thorax/sky/Purusha) meets lower upright triangle (pelvis/earth/Prakriti) at a single equilibrium point.',
        'Tarpa Dance Spiral: Anti-clockwise Archimedean spiral where dancers hold hands facing inward, symbolizing that humanity must never turn its back on nature.',
        'Lagnachauk Enclosure: Sacred rectangular border of bamboo lattices sheltering the headless fertility goddess Palghat.',
      ],
    },
  },

  'school-2': {
    'lens-1': {
      headline: 'Unbleached Handwoven Cotton Primed with Myrobalan Tannins & Buffalo Milk',
      narrative:
        'Kalamkari is executed on unbleached, hand-spun cotton (gada or kada). The cloth undergoes repeated river scouring, cow-dung sun-bleaching, and saturation in an astringent bath of crushed myrobalan nut (Terminalia chebula) and high-fat unboiled buffalo milk.',
      visualDiagram: {
        badge: 'Substrate: Handwoven Cotton Gada',
        caption: 'Swarnamukhi River Scouring • Buffalo Milk Lipid Saturation',
        keyMetric: '45% Tannin Fix',
        metricLabel: 'Polyphenol Mordant Binding',
      },
      specs: [
        'Habitat Raw Material: Coarse unbleached cotton, river water from the Swarnamukhi, myrobalan fruit (Karakkaya), and raw buffalo milk.',
        'Preparation Method: Desizing in flowing water, sun-bleaching with dung, and immersion in a lipid-tannin emulsion.',
        'Technical & Sacred Result: Milk lipids plug the inter-yarn capillaries to block dye-bleeding, while tannins anchor metallic iron and alum mordants.',
      ],
    },
    'lens-2': {
      headline: 'Thread-Wound Bamboo Kalam with Wool Reservoir Ball for Capillary Regulation',
      narrative:
        'The signature instrument of Srikalahasti is the kalam, a hollow bamboo reed carved to a sharp split nib. An inch above the tip, a compact ball of raw sheep wool is tightly bound with braided cotton thread. Squeezing the wool reservoir with fingers meters the flow of fermented iron ink onto the cloth.',
      visualDiagram: {
        badge: 'Tool: Dual-Chamber Bamboo Kalam',
        caption: 'Wool Reservoir Ball • Thread Binding • Split Reed Nib',
        keyMetric: 'Capillary Control',
        metricLabel: 'Manual Pressure Squeeze Flow',
      },
      specs: [
        'Tool Material: Seasoned bamboo reed, raw sheep wool or unspun cotton felt, and cotton twine.',
        'Crafting Technique: Hand-whittling of bamboo nibs paired with finger-pressure capillary control.',
        'Graphic Result: Enables continuous, fluid narrative outlines and micro-script Telugu cartouches across broad scrolls.',
      ],
    },
    'lens-3': {
      headline: '21-Day Anaerobic Iron Fermentation & Alum-Mordanted Alizarin Red Lakes',
      narrative:
        'Permanent black is synthesized by fermenting rusted iron scrap, cane jaggery, and water in sealed pots for 21 days to yield ferrous acetate (Kasimi). When applied to myrobalan-treated cotton, it oxidizes into insoluble ferric tannate. Brilliant reds are produced by painting potash alum and boiling in madder root (Rubia cordifolia) to form alizarin-aluminum coordination lakes.',
      visualDiagram: {
        badge: 'Chemistry: Organometallic Chelation',
        caption: 'Ferric Tannate (Kasim) • Alizarin-Alum Coordination Complex',
        keyMetric: 'Covalent Bond',
        metricLabel: 'Cellulose Coordination Lakes',
      },
      specs: [
        'Primary Pigments: Ferrous acetate (black), alizarin/purpurin from madder (red), pomegranate peel (yellow), indigo (blue).',
        'Fixative Vehicle: Natural bio-mordant tannins (30–55% ellagitannins in myrobalan) and potash alum dodecahydrate.',
        'Chemical Reaction: Coordination chelation between metal ions (Fe²⁺/Al³⁺), polyphenols, and cellulose microfibrils.',
      ],
    },
    'lens-4': {
      headline: 'Temple Chariot Hangings (Ther Seelai) & Harikatha Epic Recitations',
      narrative:
        'Srikalahasti Kalamkari emerged as a liturgical medium under Vijayanagara temple patronage. Hereditary Balija and Chitrakar artisans functioned as ritual scribes translating cosmic order (Rita). Monumental cloths up to 20 feet long served as chariot hangings (Ther Seelai) and mandapam canopies, pointed to by Harikatha bards singing classical Carnatic hymns.',
      visualDiagram: {
        badge: 'Sacred Space: Sanctum & Temple Chariot',
        caption: 'Ther Seelai Chariot Hangings • Harikatha Bard Narratives',
        keyMetric: 'Vijayanagara',
        metricLabel: 'Liturgical Scribe Vows',
      },
      specs: [
        'Priesthood & Custodianship: Hereditary Balija and Chitrakar guilds operating under temple vows.',
        'Sacred Context: Temple sanctum sanctorums, chariot processional cars, and festival canopies (Shamiana).',
        'Ritual Function: Visual storytelling instrument illustrating episodes from the Ramayana, Mahabharata, and Shiva Purana.',
      ],
    },
    'lens-5': {
      headline: 'Horizontal Narrative Registers (Pattis) & The Cosmic Kalpavriksha',
      narrative:
        'Kalamkari divides large textile surfaces into horizontal narrative registers (pattis) separated by borders inscribed with Telugu script. Compositions follow a three-tier vertical cosmology: the subterranean realm (Patala), terrestrial plane (Bhuloka), and celestial heavens (Svarga), anchored by the central Tree of Life (Kalpavriksha).',
      visualDiagram: {
        badge: 'Semiotic Structure: Tri-Tiered Cosmology',
        caption: 'Horizontal Pattis Registers • Central Kalpavriksha Tree of Life',
        keyMetric: '3-Tier Register',
        metricLabel: 'Telugu Inscriptional Borders',
      },
      specs: [
        'Kalpavriksha (Tree of Life): Bilaterally symmetrical cosmic axis uniting coiled underworld roots, terrestrial animals, and blooming celestial canopies.',
        'Hamsa (Sacred Swan): Interlocking S-shaped ogee borders symbolizing Viveka (the spiritual faculty to discern truth from illusion).',
        'Prabhavali & Ratham: Stepped temple archways guarded by leonine-elephant beasts (Yali), denoting royal and divine sovereignty.',
      ],
    },
  },

  'school-3': {
    'lens-1': {
      headline: 'Coarse Khadi Cotton Stiffened with Kalp Starch & Cowrie-Shell Calendered',
      narrative:
        'Phad scrolls require an ultra-durable canvas engineered to endure decades of desert rolling and unrolling. Coarse handwoven cotton (reza or khadi) is soaked in Kalp (a boiled paste of wheat flour and rice starch mixed with acacia gum), sun-dried, and burnished under high frictional shear using a heavy cowrie shell (Mohra).',
      visualDiagram: {
        badge: 'Substrate: Heavy Reza Khadi Canvas',
        caption: 'Wheat-Rice Kalp Paste • Frictional Cowrie Calendering (Ghutai)',
        keyMetric: 'Ivory Glaze',
        metricLabel: 'Crack-Proof Desert Durability',
      },
      specs: [
        'Habitat Raw Material: Hand-spun, handwoven khadi cotton, wheat/barley flour, acacia gum, and polished Cypraea moneta cowrie shells.',
        'Preparation Method: Boiling starch to rupture crystalline granules, heavy sizing application, and aggressive friction burnishing (Ghutai).',
        'Technical & Sacred Result: Yields an impenetrable, ivory-smooth glaze that prevents mineral ores from cracking when the 30-foot scroll is rolled.',
      ],
    },
    'lens-2': {
      headline: 'Gilhari Squirrel-Tail Hair Brushes Bound in Pigeon Quills',
      narrative:
        'The Joshi masters craft their fine line brushes from the soft, resilient tail hairs of domestic Indian palm squirrels (Gilhari ki baal). The hairs are gathered without harming the animals, aligned by hand, inserted into hollow pigeon or eagle feather quills, and secured with wax and thread.',
      visualDiagram: {
        badge: 'Tool: Gilhari Squirrel-Tail Quill',
        caption: 'Palm-Squirrel Tail Hair • Hollow Pigeon Feather Ferrule',
        keyMetric: 'High Resilience',
        metricLabel: 'Heavy Ore Pigment Carrying',
      },
      specs: [
        'Tool Material: Shed squirrel-tail hair, natural feather quills (pigeon/eagle), and stone mulling mortars (kharal).',
        'Crafting Technique: Precision bundle alignment inserted into tapered quills, providing snap and paint capacity.',
        'Graphic Result: Holds heavy mineral ore slurries while maintaining razor-sharp control for the final black outline (Syahi).',
      ],
    },
    'lens-3': {
      headline: 'Gravitationally Levigated Heavy Mineral Crystals & Acacia Arabica Emulsions',
      narrative:
        'Phad pigments are derived from raw, crushed mineral stones: cinnabar (Hinglu / mercury sulfide) for vermilion, orpiment (Hartal / arsenic trisulfide) for yellow, verdigris (Jangal / basic copper acetate) for green, and lampblack for outlines. Each is mulled in stone mortars and suspended in acacia gum to form water-resistant mineral tempera.',
      visualDiagram: {
        badge: 'Chemistry: Direct-Bandgap Mineral Tempera',
        caption: 'Cinnabar (α-HgS) • Orpiment (As2S3) • Kheriya Gond Medium',
        keyMetric: '100% Lightfast',
        metricLabel: 'Desert Ultraviolet Resistance',
      },
      specs: [
        'Primary Pigments: Cinnabar (α-HgS), Orpiment (As₂S₃), Verdigris (Cu(CH₃COO)₂), and Indigo.',
        'Fixative Vehicle: Kheriya gond / Babool gum mulled with water on heavy granite slabs.',
        'Chemical Reaction: High-molecular-weight arabinogalactan encapsulates dense mineral particles, preventing settlement.',
      ],
    },
    'lens-4': {
      headline: 'Portable Temple Scrolls (Chalit Mandir) & Nocturnal Bhopa Balladry',
      narrative:
        'A Phad scroll is treated not as a decorative painting, but as an active, living temple (Chalit Mandir). Crafted exclusively by the Joshi clan for nomadic Rebari and Gujjar pastoralists, the scroll is consecrated by painting the eyes (Prana Pratishtha). At night, priest-singers (Bhopa and Bhopi) unroll the scroll, reciting epic hero-ballads with the Rawanhattha spike fiddle.',
      visualDiagram: {
        badge: 'Sacred Space: Nomadic Chalit Mandir',
        caption: 'Dusk-to-Dawn Bhopa Recital • Rawanhattha Spike Fiddle',
        keyMetric: 'Prana Pratishtha',
        metricLabel: 'Consecrated Deified Eye-Opening',
      },
      specs: [
        'Priesthood & Custodianship: Joshi artisan family of Shahpura/Bhilwara and pastoral Bhopa–Bhopi priest-singers.',
        'Sacred Context: Temporary desert campsites and village squares illuminated by brass oil lamps (diya).',
        'Ritual Function: Protects camel herds from disease, honors deified folk heroes (Pabuji/Devnarayan), and undergoes sacred immersion (Thandi Karna).',
      ],
    },
    'lens-5': {
      headline: 'Hierarchical Scale, Moral Directional Eyelines & Non-Chronological Geography',
      narrative:
        'Phad scrolls reject Western perspective in favor of conceptual hierarchy: the physical size of a figure directly reflects their socio-spiritual stature. Characters are drawn in strict profile with large almond eyes. Righteous heroes face inward toward each other in council, while villains and enemies face outward toward the edges of the canvas.',
      visualDiagram: {
        badge: 'Semiotic Structure: Moral Directional Eyelines',
        caption: 'Conceptual Hierarchy • Symmetrical Inward/Outward Profile Angles',
        keyMetric: 'Status-Driven',
        metricLabel: 'Hierarchical Character Scale',
      },
      specs: [
        'Pabuji on Black Mare Kesar Kalami: Central heroic equestrian motif clad in vermilion robes, holding a spear alongside his devoted steed.',
        'Moral Directional Eyelines: Symmetrical inward-facing gazes indicate council and harmony; outward-facing figures signify discord.',
        'Self-Referential Bhopa-Bhopi Iconography: Depicts the priest playing the Rawanhattha and priestess raising the diya lamp within the scroll itself.',
      ],
    },
  },

  'school-4': {
    'lens-1': {
      headline: 'Architectural Mud Bas-Relief (Digna) Transitioning to Archival Canvas',
      narrative:
        'Originating as geometric floor patterns (Digna) and relief murals (Bhittichitra) on village mud huts, traditional Gond art utilized walls plastered with cow dung and white riverbed clay (Chui Mitti). In contemporary practice (Jangarh Kalam), this tactile surface is replicated on archival cotton canvas primed with chalk gesso.',
      visualDiagram: {
        badge: 'Substrate: Mud Wall to Archival Canvas',
        caption: 'Chui Mitti Kaolin Lepan • Non-Reflective Cotton Gesso',
        keyMetric: 'Tactile Relief',
        metricLabel: 'Matte Infill Tooth Structure',
      },
      specs: [
        'Habitat Raw Material: Natural river silt, cow dung, forest stream kaolinite clay (Chui Mitti), and modern primed canvas.',
        'Preparation Method: Manual wall troweling smoothed by palm pressure, or multi-coat cross-brushed acrylic-gesso sizing on canvas.',
        'Technical & Sacred Result: Provides a neutral, non-reflective ground allowing dense, vibrant micro-infill dots to vibrate visually.',
      ],
    },
    'lens-2': {
      headline: 'Fibrous Wooden Twigs (Koochi) Evolving into Ultra-Fine Rigger Brushes',
      narrative:
        'On mud walls, Gond painters applied clays using chewed fibrous sticks (Koochi), bird quills, and direct fingertips for rhythmic dotting. In contemporary Jangarh Kalam, masters utilize synthetic rigger brushes (Sizes 000 to 1) and technical rapidograph pens to execute thousands of uniform, pulsing infill marks.',
      visualDiagram: {
        badge: 'Tool: Rigger Brush & Koochi Stalk',
        caption: 'Size 000 Fine Filament • Acoustic Bana Cadence Stippling',
        keyMetric: '0.1mm Precision',
        metricLabel: 'Uniform Micro-Infill Density',
      },
      specs: [
        'Tool Material: Chewed neem twigs, bird feathers, fingertip pads, and synthetic sable rigger brushes.',
        'Crafting Technique: Rhythmic stippling and repetitive wrist pulsing matching the acoustic cadence of the Bana fiddle.',
        'Graphic Result: Generates hypnotic optical vibration through thousands of uniform micro-dots, dashes, and scales.',
      ],
    },
    'lens-3': {
      headline: 'River Clays, Ochres & Forest Seed Polysaccharides (Tamarind Xyloglucan)',
      narrative:
        'Pre-synthetic Gond painting drew upon local geomorphology: kaolinite clay (Chui Mitti), yellow goethite (Ramraj), and red hematite (Geru). These heavy inorganic particles are bound with boiled starch from tamarind seed kernels (Tamarindus indica) and resin from Mahua seeds (Madhuca longifolia).',
      visualDiagram: {
        badge: 'Chemistry: High-Molecular Xyloglucan Polymer',
        caption: 'Kaolinite Clay Silicates • Tamarindus Indica Seed Exudate',
        keyMetric: '1,735 kDa',
        metricLabel: 'High Thermal Stability Binder',
      },
      specs: [
        'Primary Pigments: Kaolinite aluminosilicate (white), goethite and hematite ochres, and wood charcoal.',
        'Fixative Vehicle: Tamarind seed xyloglucan (1,735 kDa, 87% swelling index) and Dhaora (Anogeissus latifolia) gum.',
        'Chemical Reaction: Branched xyloglucan chains bridge clay platelets, providing 350 °C thermal stability and moisture resistance.',
      ],
    },
    'lens-4': {
      headline: 'Pardhan Bardic Priesthood, the Sacred Saja Tree & the Bana Lute',
      narrative:
        'The Pardhan Gonds are the sacred bards, genealogists, and priests of the Gond nation. Traveling to patron households (jajmans), they play the three-stringed Bana fiddle to invoke the supreme creator deity Bara Dev, who dwells in the sacred Saja tree. The acoustic drone of the Bana is believed to summon ancestral spirits directly into the painted infill textures.',
      visualDiagram: {
        badge: 'Sacred Space: Saja Tree Clan Shrine (Devkot)',
        caption: 'Three-String Bana Drone • Summoning of Creator Bara Dev',
        keyMetric: 'Bardic Lineage',
        metricLabel: 'Gondvani Oral Epics Custody',
      },
      specs: [
        'Priesthood & Custodianship: Hereditary Pardhan Gond bards reciting the Gondvani and Pandwani epics.',
        'Sacred Context: Domestic mud dwellings, clan shrines (Devkot), and seasonal village festivals.',
        'Ritual Function: Translates sonic vibrations into visual blessings; viewing an authentic painting brings good fortune.',
      ],
    },
    'lens-5': {
      headline: 'Trans-Species Metamorphosis & Signature Infill Textures (Jangarh Kalam)',
      narrative:
        'Rejecting fixed horizons, Gond art visualizes animistic interconnectedness: deer antlers branch into leafy Mahua trees, and tree roots dissolve into serpents or water currents. Every master artist creates a personalized signature infill texture: dots (Bindiya), rice grains (Chawal), crescent moons (Chanda), or fish scales.',
      visualDiagram: {
        badge: 'Semiotic Structure: Metamorphic Continuity',
        caption: 'Antlers-to-Canopy • Signature Infill Micro-Dots (Bindiya)',
        keyMetric: 'Fluid Animism',
        metricLabel: 'Non-Linear Horizonless Syntax',
      },
      specs: [
        'Barasingha Metamorphosis: Hard-ground swamp deer whose branching antlers transform into dense forest canopies, asserting that fauna and flora share one soul.',
        'Signature Infill (Jangarh Kalam): Microscopic patterns representing raindrops, seeds, or the acoustic vibrations of the Bana fiddle strings.',
        "The Sacred Mahua Tree: 'Tree of Life' drawn with sinuous, expanding limbs sheltering animals and spirits, honoring its role as life-provider.",
      ],
    },
  },

  'school-5': {
    'lens-1': {
      headline: 'Antiseptic Mud Plaster (Gobar Lepan) and Cow-Dung Primed Vasli Paper',
      narrative:
        'Traditionally applied to the nuptial chamber walls (Bhittichitra) and courtyard floors (Aripan) plastered with pond mud and cow dung (Gobar lepan). Following the 1966 drought, artists adapted to handmade paper (vasli), which is hand-primed with a strained aqueous wash of cow dung to preserve the ritual purity and texture of the mud wall.',
      visualDiagram: {
        badge: 'Substrate: Gobar-Primed Vasli Paper',
        caption: 'Pond Clay (Chikni Mitti) • Strained Bovine Dung Wash',
        keyMetric: 'Antiseptic Seal',
        metricLabel: 'Micro-Pore Bleed Protection',
      },
      specs: [
        'Habitat Raw Material: Pond clay (chikni mitti), fresh bovine cow dung (gobar), and handmade cotton rag paper.',
        'Preparation Method: Strained dung wash applied with cotton rags to seal paper macropores and impart a natural olive-ochre tint.',
        'Technical & Sacred Result: Prevents feathering of fine nib lines while providing an antiseptic, ritually sanctified surface.',
      ],
    },
    'lens-2': {
      headline: 'Cotton-Tipped Bamboo Slivers, Porcupine Quills & Metal Dip Nibs',
      narrative:
        'Mithila women traditionally constructed pens by wrapping tufts of raw cotton around the ends of split bamboo slivers or matchsticks. Delicate hatching was drawn with sharp porcupine quills (kanta) or bird feathers, while modern Katchni artists often incorporate fine steel dip nibs for microscopic double-line hatching.',
      visualDiagram: {
        badge: 'Tool: Porcupine Quill & Bamboo Splint',
        caption: 'Hystrix Porcupine Spine • Raw Cotton-Wrapped Bamboo Nib',
        keyMetric: 'Micro-Hatching',
        metricLabel: 'Dual-Line Dynamic Reservoir',
      },
      specs: [
        'Tool Material: Bamboo slivers, raw cotton wool, porcupine quills (kanta), and metal dip nibs.',
        'Crafting Technique: Hand-wrapping cotton fibers to act as a capillary wick; fingertips used directly for Aripan.',
        'Graphic Result: Produces characteristic variable-density ink distribution, from bold strokes to micro-hatching.',
      ],
    },
    'lens-3': {
      headline: 'Botanical Chromophores, Safflower Carthamin & Colloidal Neem Galactan',
      narrative:
        'Mithila artisans extract dyes from living plants: curcumin from turmeric, carthamin from safflower petals (Kusum), chlorophyll from wood-apple leaves (Bel), and soot from mustard-oil lamps (Kajal). These are stabilized using neem tree gum (Azadirachta indica) and goat milk whey, providing electrosteric protection against soot agglomeration.',
      visualDiagram: {
        badge: 'Chemistry: Botanical Polyphenols & Colloid',
        caption: 'Curcuma Longa • Carthamin Flavonoids • Neem Bark Galactan',
        keyMetric: 'Electrosteric Shield',
        metricLabel: 'Soot Nanoparticle Stabilization',
      },
      specs: [
        'Primary Pigments: Turmeric curcumin, safflower carthamin, leaf chlorophyll, and mustard lampblack soot.',
        'Fixative Vehicle: Neem bark gum (water-soluble galactan hetero-polysaccharide) and goat milk casein.',
        'Chemical Reaction: Neem glycoprotein domains adsorb onto soot nanoparticles, creating an electrosteric non-flocculating barrier.',
      ],
    },
    'lens-4': {
      headline: 'Matrilineal Rites of Passage, Bridal Kohbar Ghar & Maithili Folk Songs',
      narrative:
        'Passed down from mother to daughter through visual memory and inherited sketchbooks (kagaj), Madhubani murals sanctify life sacraments: weddings, sacred thread initiations (Upanayana), and festivals like Chhath. The focal point is the Kohbar Ghar nuptial chamber, accompanied by the collective singing of Maithili Sohar and Kajri folk songs.',
      visualDiagram: {
        badge: 'Sacred Space: Bridal Nuptial Kohbar Ghar',
        caption: 'Mother-to-Daughter Transmission • Maithili Sohar Chants',
        keyMetric: 'Matrilineal',
        metricLabel: 'Vedic Nuptial Fertility Chamber',
      },
      specs: [
        'Priesthood & Custodianship: Matrilineal transmission across Brahmin, Kayastha, and Dalit women’s lineages.',
        'Sacred Context: Nuptial bridal chamber (Kohbar Ghar) and courtyard festival floors (Aripan).',
        'Ritual Function: Protects the newlywed couple, promotes procreation and longevity, and repels inauspicious spirits.',
      ],
    },
    'lens-5': {
      headline: 'Horror Vacui Infill, Double-Line Contours & The Nuptial Kohbar Diagram',
      narrative:
        'Mithila painting is governed by Horror Vacui (the sacred dread of empty space): leaving blank canvas invites malevolent spirits, so every gap is filled with floral buds, birds, or cross-hatching. Contours are always drawn as parallel double lines with cross-ticking, and figures feature large profile eyes.',
      visualDiagram: {
        badge: 'Semiotic Structure: Horror Vacui & Dual Contour',
        caption: 'Continuous Double-Line Hatching • Sacred Nuptial Purain Lotus',
        keyMetric: '100% Infill',
        metricLabel: 'Auspicious Spatial Enclosure',
      },
      specs: [
        'The Kohbar Nuptial Ring: Circular lotus leaf (Purain / feminine principle) pierced through its center by a bamboo stalk (Bans / masculine virility).',
        'Paired Matsya (Twin Fish): Intertwined fish symbolizing abundance, fertility, and auspicious movement across life’s cosmic waters.',
        'Latpatia (Entwined Parrots): Courting birds with intertwined necks overseen by the anthropomorphic Sun and Moon witnessing the marriage bond.',
      ],
    },
  },
};

const PAIRWISE_CONFLUENCE: Record<string, string> = {
  'school-1_school-2':
    'While Warli achieves kinetic communal equilibrium through stark, single-pigment white geometric primitives on porous mud walls, Srikalahasti Kalamkari visualizes monumental Hindu epics through a 23-stage organic mordant chemistry of fermented iron and alizarin red lakes on flowing cotton.',
  'school-1_school-3':
    'Warli murals serve as an ephemeral domestic wedding liturgy executed by tribal women on mud walls, whereas Mewar Phad functions as a 30-foot consecrated portable temple scroll engineered with heavy mineral ores and cowrie burnishing to endure decades of nomadic desert balladry.',
  'school-1_school-4':
    'Both traditions celebrate tribal forest cosmologies, but Warli adheres to strict monochromatic linear geometry on village huts, while Gond art explodes into fluid trans-species metamorphosis and hypnotic signature infill textures born from the acoustic vibrations of the Bana fiddle.',
  'school-1_school-5':
    'Warli captures the animist agrarian rhythm of Sahyadri forests through stark geometric minimalism and zero facial features, whereas Madhubani expresses Maithili domestic sacraments through total Horror Vacui, vibrant polychromatic vegetable dyes, and intricate double-line contours.',
  'school-2_school-3':
    'Both are monumental cotton textile narrative traditions, yet Kalamkari employs cold organic dye-fermentation and freehand bamboo reed pens to create flowing temple tapestries, whereas Phad utilizes ground heavy-metal mineral crystals and squirrel-hair brushes to illustrate martial hero-epics.',
  'school-2_school-4':
    'Kalamkari translates classical Sanskrit and Telugu puranic epics into structured horizontal narrative registers, whereas Gond art rejects linear registers and perspective entirely, visualizing animist oral myths through floating silhouettes and vibrating dot-infill textures.',
  'school-2_school-5':
    'Kalamkari is executed on unbleached cotton through multi-week river baths and alum mordant boiling for monumental temple chariot hangings, while Madhubani translates domestic courtyard rituals onto mud-coated vasli paper using cotton-wrapped twigs and raw botanical juices.',
  'school-3_school-4':
    'Gond painting rejects narrative sequencing in favor of timeless metaphysical continuity between animals, trees, and spirits, whereas Phad rigorously maps geographical locations and hero lineages through strict profile eyelines and hierarchical scale.',
  'school-3_school-5':
    'Madhubani operates as an intimate bridal chamber blessing painted on paper and mud by rural women, while Phad operates as a massive performative scroll unrolled dusk-to-dawn in desert sands to the accompaniment of the Rawanhattha spike fiddle and brass oil lamps.',
  'school-4_school-5':
    'Madhubani embodies matrilineal courtyard rituals filled with symmetric fertility iconography and protective double-line hatching, while Gond art reflects the patrilineal bardic priesthood of the Pardhans, translating epic oral songs into kinetic, shape-shifting forest visions.',
};

export function getPairNote(schoolAId: string, schoolBId: string): string {
  if (schoolAId === schoolBId) {
    return 'Select two distinct traditions above to contrast their material chemistry, ritual philosophies, and structural semiotics side by side.';
  }
  const key1 = `${schoolAId}_${schoolBId}`;
  const key2 = `${schoolBId}_${schoolAId}`;
  return (
    PAIRWISE_CONFLUENCE[key1] ||
    PAIRWISE_CONFLUENCE[key2] ||
    'Contrasting these traditions reveals how local mineral geology, organic chemistry, and sacred cultural contexts dictate distinct visual languages across India.'
  );
}
