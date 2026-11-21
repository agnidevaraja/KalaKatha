import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import {
  ArrowLeft,
  ArrowLeftRight,
  SpotlightRosette,
  ChevronDown,
  Layers,
  KalamNib,
  KharalMortar,
  Sun,
  SacredGeometry,
} from '../components/ArchivalIcons';

interface ParallelCanvasesViewProps {
  isDark: boolean;
  onNavigateHome: () => void;
}

interface SchoolOption {
  id: string;
  name: string;
  zone: string;
}

interface LensSpecData {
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

const COMPARISON_SCHOOLS: SchoolOption[] = [
  {
    id: 'school-1',
    name: 'Warli Tribal Mural Tradition',
    zone: 'West India • North Sahyadri, Maharashtra',
  },
  {
    id: 'school-2',
    name: 'Srikalahasti & Machilipatnam Kalamkari',
    zone: 'South India • Coromandel Coast, Andhra Pradesh',
  },
  {
    id: 'school-3',
    name: 'Mewar Phad Scroll Painting',
    zone: 'North India • Shahpura & Bhilwara, Rajasthan',
  },
  {
    id: 'school-4',
    name: 'Pardhan Gond Visual Cosmology',
    zone: 'Central India • Narmada Basin, Madhya Pradesh',
  },
  {
    id: 'school-5',
    name: 'Mithila Madhubani Painting',
    zone: 'East India • Mithila Region, Bihar',
  },
];

const THEMATIC_LENSES = [
  { id: 'lens-1', title: 'The Ground & Substrate', icon: Layers },
  { id: 'lens-2', title: 'Inscription Instruments', icon: KalamNib },
  { id: 'lens-3', title: 'Natural Chemistry & Binders', icon: KharalMortar },
  { id: 'lens-4', title: 'Ritual & Sacred Purpose', icon: Sun },
  { id: 'lens-5', title: 'Linework Geometry & Semiotics', icon: SacredGeometry },
];

const LENS_COMPARISON_DATA: Record<string, Record<string, LensSpecData>> = {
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

function getPairwiseTakeaway(schoolAId: string, schoolBId: string): string {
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

export const ParallelCanvasesView: React.FC<ParallelCanvasesViewProps> = ({
  isDark,
  onNavigateHome,
}) => {
  // Dropdown states for Tradition A and Tradition B
  const [selectedSchoolA, setSelectedSchoolA] = useState<string>('school-1');
  const [selectedSchoolB, setSelectedSchoolB] = useState<string>('school-2');
  const [activeLensIdx, setActiveLensIdx] = useState<number>(0);
  const { recordParallelComparison } = useUser();

  useEffect(() => {
    if (selectedSchoolA && selectedSchoolB && THEMATIC_LENSES[activeLensIdx]) {
      recordParallelComparison(selectedSchoolA, selectedSchoolB, THEMATIC_LENSES[activeLensIdx].id);
    }
  }, [selectedSchoolA, selectedSchoolB, activeLensIdx, recordParallelComparison]);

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
  const LensIcon = activeLens.icon;

  const dataA: LensSpecData =
    LENS_COMPARISON_DATA[selectedSchoolA]?.[activeLens.id] ||
    LENS_COMPARISON_DATA['school-1']['lens-1'];
  const dataB: LensSpecData =
    LENS_COMPARISON_DATA[selectedSchoolB]?.[activeLens.id] ||
    LENS_COMPARISON_DATA['school-2']['lens-1'];

  const pairwiseTakeaway = getPairwiseTakeaway(selectedSchoolA, selectedSchoolB);

  return (
    <div className="w-full max-w-full overflow-x-hidden pt-6 sm:pt-8 pb-16 md:pb-20">
      <div className="max-w-340 mx-auto px-4 sm:px-6 md:px-8 lg:px-12 space-y-10 sm:space-y-12">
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
            <span>Back to Home</span>
          </button>

          <div className="pt-2 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span
                className={`text-xs uppercase tracking-widest font-bold block mb-1 ${
                  isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
                }`}
              >
                COMPARATIVE STUDY
              </span>
              <h1
                className={`font-serif text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight ${
                  isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
                }`}
              >
                Parallel Canvases
              </h1>
            </div>
            <p
              className={`text-base sm:text-lg max-w-3xl font-serif italic leading-relaxed ${
                isDark ? 'text-[#EDE5D8]/90' : 'text-[#181513]/90'
              }`}
            >
              Select any two indigenous Indian art traditions to compare their material substrates,
              organic instruments, natural chemistry, sacred liturgies, and geometric visual
              semiotics side by side.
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
                      {school.name} ({school.zone})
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
                      {school.name} ({school.zone})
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
        <section className="w-full max-w-full overflow-hidden space-y-3">
          <div className="border-b border-current/10 pb-2">
            <span
              className={`text-xs uppercase tracking-widest font-bold block ${
                isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
              }`}
            >
              Thematic Comparative Lenses
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {THEMATIC_LENSES.map((lens, idx) => {
              const isActive = idx === activeLensIdx;
              const TabIcon = lens.icon;
              return (
                <button
                  key={lens.id}
                  type="button"
                  onClick={() => setActiveLensIdx(idx)}
                  className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 whitespace-nowrap cursor-pointer shrink-0 border flex items-center gap-2 ${
                    isActive
                      ? isDark
                        ? 'bg-[#EBB146] text-[#0D0C0B] border-[#EBB146] font-semibold shadow-md'
                        : 'bg-[#B33925] text-white border-[#B33925] font-semibold shadow-md'
                      : isDark
                      ? 'bg-[#181614] border-[#2C2621] text-stone-200 hover:border-[#EBB146]/40 hover:text-white'
                      : 'bg-[#FAF6EE] border-[#E0D7C7] text-stone-800 hover:border-[#B33925]/40 hover:text-black'
                  }`}
                >
                  <TabIcon size={14} monochrome={isActive} className="opacity-80" />
                  <span className="opacity-70 font-mono">{idx + 1}.</span>
                  <span>{lens.title}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ============================================================ */}
        {/* 4. SPLIT-COLUMN COMPARISON STAGE                              */}
        {/* ============================================================ */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
          {/* Card A: Selected Tradition A */}
          <div
            className={`w-full min-w-0 p-5 sm:p-7 rounded-2xl border shadow-sm flex flex-col justify-between transition-all ${
              isDark
                ? 'bg-[#181614] border-[#2C2621] text-[#FAF6EE]'
                : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
            }`}
          >
            {/* Tradition Header */}
            <div className="pb-4 border-b border-current/10">
              <span className="text-[11px] uppercase tracking-wider font-semibold opacity-60 block mb-1">
                Tradition A &bull; {schoolA.zone}
              </span>
              <h2 className="font-serif text-2xl font-normal mt-0.5">
                {schoolA.name}
              </h2>
            </div>

            {/* Curatorial Inspection Panel (Material / Semiotic Macro Visual) */}
            <div
              className={`rounded-xl border p-4 my-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors ${
                isDark
                  ? 'bg-[#141210] border-[#2C2621]'
                  : 'bg-[#F4EFE5] border-[#E0D7C7]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    isDark
                      ? 'bg-[#EBB146]/15 text-[#EBB146]'
                      : 'bg-[#B33925]/10 text-[#B33925]'
                  }`}
                >
                  <LensIcon size={20} />
                </div>
                <div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider block ${
                      isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                    }`}
                  >
                    {dataA.visualDiagram.badge}
                  </span>
                  <p className="text-xs font-medium text-current/80 mt-0.5">
                    {dataA.visualDiagram.caption}
                  </p>
                </div>
              </div>
              <div
                className={`px-3 py-1.5 rounded-lg border text-right shrink-0 self-end sm:self-auto ${
                  isDark
                    ? 'bg-[#0D0C0B] border-[#2C2621]'
                    : 'bg-[#FAF6EE] border-[#E0D7C7]'
                }`}
              >
                <span className="block text-[10px] font-sans uppercase tracking-wider opacity-60">
                  {dataA.visualDiagram.metricLabel}
                </span>
                <span
                  className={`text-xs font-bold font-mono ${
                    isDark ? 'text-amber-400' : 'text-amber-800'
                  }`}
                >
                  {dataA.visualDiagram.keyMetric}
                </span>
              </div>
            </div>

            {/* Lens Headline */}
            <div className="mb-3">
              <h3 className="font-serif text-xl sm:text-2xl font-normal leading-snug">
                {dataA.headline}
              </h3>
            </div>

            {/* Primary Detailed Analysis */}
            <p className="text-sm text-current/80 leading-relaxed mb-6">
              {dataA.narrative}
            </p>

            {/* Key Specifications (3 Itemized Points) */}
            <div
              className={`p-4 rounded-xl border ${
                isDark
                  ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]/80'
                  : 'bg-[#F4EFE5] border-[#E0D7C7] text-[#181513]/80'
              }`}
            >
              <strong className="block font-sans uppercase text-[10px] tracking-wider mb-2.5 opacity-70">
                Key Material &amp; Ritual Specifications:
              </strong>
              <ul className="space-y-2 text-xs leading-relaxed">
                {dataA.specs.map((spec, sIdx) => (
                  <li key={`spec-a-${sIdx}`} className="flex items-start gap-2">
                    <span
                      className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                        isDark ? 'bg-[#EBB146]' : 'bg-[#B33925]'
                      }`}
                    />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Card B: Selected Tradition B */}
          <div
            className={`w-full min-w-0 p-5 sm:p-7 rounded-2xl border shadow-sm flex flex-col justify-between transition-all ${
              isDark
                ? 'bg-[#181614] border-[#2C2621] text-[#FAF6EE]'
                : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
            }`}
          >
            {/* Tradition Header */}
            <div className="pb-4 border-b border-current/10">
              <span className="text-[11px] uppercase tracking-wider font-semibold opacity-60 block mb-1">
                Tradition B &bull; {schoolB.zone}
              </span>
              <h2 className="font-serif text-2xl font-normal mt-0.5">
                {schoolB.name}
              </h2>
            </div>

            {/* Curatorial Inspection Panel (Material / Semiotic Macro Visual) */}
            <div
              className={`rounded-xl border p-4 my-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors ${
                isDark
                  ? 'bg-[#141210] border-[#2C2621]'
                  : 'bg-[#F4EFE5] border-[#E0D7C7]'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    isDark
                      ? 'bg-[#EBB146]/15 text-[#EBB146]'
                      : 'bg-[#B33925]/10 text-[#B33925]'
                  }`}
                >
                  <LensIcon size={20} />
                </div>
                <div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider block ${
                      isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                    }`}
                  >
                    {dataB.visualDiagram.badge}
                  </span>
                  <p className="text-xs font-medium text-current/80 mt-0.5">
                    {dataB.visualDiagram.caption}
                  </p>
                </div>
              </div>
              <div
                className={`px-3 py-1.5 rounded-lg border text-right shrink-0 self-end sm:self-auto ${
                  isDark
                    ? 'bg-[#0D0C0B] border-[#2C2621]'
                    : 'bg-[#FAF6EE] border-[#E0D7C7]'
                }`}
              >
                <span className="block text-[10px] font-sans uppercase tracking-wider opacity-60">
                  {dataB.visualDiagram.metricLabel}
                </span>
                <span
                  className={`text-xs font-bold font-mono ${
                    isDark ? 'text-amber-400' : 'text-amber-800'
                  }`}
                >
                  {dataB.visualDiagram.keyMetric}
                </span>
              </div>
            </div>

            {/* Lens Headline */}
            <div className="mb-3">
              <h3 className="font-serif text-xl sm:text-2xl font-normal leading-snug">
                {dataB.headline}
              </h3>
            </div>

            {/* Primary Detailed Analysis */}
            <p className="text-sm text-current/80 leading-relaxed mb-6">
              {dataB.narrative}
            </p>

            {/* Key Specifications (3 Itemized Points) */}
            <div
              className={`p-4 rounded-xl border ${
                isDark
                  ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]/80'
                  : 'bg-[#F4EFE5] border-[#E0D7C7] text-[#181513]/80'
              }`}
            >
              <strong className="block font-sans uppercase text-[10px] tracking-wider mb-2.5 opacity-70">
                Key Material &amp; Ritual Specifications:
              </strong>
              <ul className="space-y-2 text-xs leading-relaxed">
                {dataB.specs.map((spec, sIdx) => (
                  <li key={`spec-b-${sIdx}`} className="flex items-start gap-2">
                    <span
                      className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                        isDark ? 'bg-[#EBB146]' : 'bg-[#B33925]'
                      }`}
                    />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 5. CONFLUENCE TAKEAWAY BANNER (FULL WIDTH AT BOTTOM)         */}
        {/* ============================================================ */}
        <section
          className={`rounded-2xl border p-5 md:p-6 mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-4 transition-colors ${
            isDark
              ? 'bg-[#181614] border-[#2C2621] text-[#FAF6EE]'
              : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
          }`}
        >
          <div
            className={`w-12 h-12 rounded-full shrink-0 flex items-center justify-center ${
              isDark
                ? 'bg-[#EBB146]/15 text-[#EBB146]'
                : 'bg-[#B33925]/10 text-[#B33925]'
            }`}
          >
            <SpotlightRosette size={22} />
          </div>
          <div className="space-y-1">
            <span className="text-[11px] uppercase tracking-wider font-semibold opacity-60 block">
              CURATORIAL CONFLUENCE &amp; DIVERGENCE
            </span>
            <p className="text-sm sm:text-base font-serif italic leading-relaxed text-current/90">
              {pairwiseTakeaway}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
