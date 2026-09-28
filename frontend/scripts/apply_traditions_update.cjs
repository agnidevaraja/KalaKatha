const fs = require('fs');

const DATA_FILE = 'src/data/traditionsData.ts';

const updatedContent = `import { TraditionData, VerifiedCollection, TraditionKey } from '../types';

export const TRADITIONS: Record<TraditionKey, TraditionData> = {
  kalamkari: {
    key: 'kalamkari',
    route: '/tradition/kalamkari',
    name: 'Srikalahasti Kalamkari',
    zone: 'South Zone • Andhra Pradesh',
    state: 'Andhra Pradesh (Swarnamukhi River Delta)',
    summary: 'Sacred temple hangings hand-drawn with sharp bamboo reed pens (Kalam) and bathed twenty-one times in running river waters with natural madder and iron chemistry.',
    heroImage: '/images/kalamkari/kalamkari_art_4.jpg',
    giStatus: 'GI Reg. No. 28',
    cooperativeName: 'DWARAKA (Development of Weavers and Rural Artisans)',
    cooperativeUrl: 'https://dwarakaart.com',

    sacredPurpose: {
      title: 'Temple Hangings & Sacred Sanctuaries',
      description: 'Historically created as narrative cloth draperies (Kalamkari Toranas & Vrukshas) suspended in temple sanctums and chariots for pilgrims who could not read Sanskrit scriptures.',
      details: 'Visual depictions served as visual epics during Brahmotsavam festivals, consecrated through sacred water ablutions and myrobalan infusions.'
    },
    oralHeritage: {
      title: 'Harikatha Recitations & Temple Percussion',
      instrument: 'Mridangam, Tambura & Talam',
      description: 'Artisans painted while bards sang Harikatha narratives in temple mandapams, rhythmically chanting episodes from the Ramayana, Mahabharata, and Shiva Purana.',
      recitationTradition: 'Oral chanting of sacred verses matching the sequential panels drawn on cotton bolts.'
    },
    materialCraft: {
      title: 'Bamboo Reeds, Buffalo Milk & Fermented Iron',
      canvasSubstrate: 'Unbleached handspun organic cotton soaked in raw buffalo milk and Myrobalan nut (Karakkai) solution to prevent ink bleeding.',
      tools: 'Hand-carved pointed bamboo reed (Kalam) bound with sheep wool yarn reservoir that releases ink via capillary pressure.',
      pigmentsAndBinders: '21-day anaerobic fermented iron rust and palm jaggery (Kasimi black), natural alum mordant for madder red (Surugudu), and fermented Indigofera tinctoria.'
    },

    hotspotArtworkImage: '/images/kalamkari/kalamkari_art_1.jpg',
    hotspots: [
      {
        id: 'kalamkari-1',
        name: 'Kalpavriksha Canopy',
        pinX: 50,
        pinY: 42,
        title: 'Kalpavriksha (The Wish-Fulfilling Tree of Life)',
        symbolism: 'Sinuous sprawling branches bearing multi-species blossoms, stylized pomegranates, and lotus rosettes, sheltering paired celestial birds.',
        cosmology: 'Represents the cosmic axis mundi rooted in the sacred riverbed and blossoming into the infinite celestial realm of divine bounty.'
      },
      {
        id: 'kalamkari-2',
        name: 'Mayil & Hamsa Avian Plumage',
        pinX: 74,
        pinY: 26,
        title: 'Mayil & Hamsa (Plumage of Discernment)',
        symbolism: 'Mythic peacocks with scrolling tail-feather filigree sipping amrita nectar among blossoming branches.',
        cosmology: 'Embodies spiritual discernment (Neera-Ksheera Viveka)—the transcendent capacity to separate truth from illusion, milk from water.'
      },
      {
        id: 'kalamkari-3',
        name: 'Karakkai Floral Creeper',
        pinX: 25,
        pinY: 34,
        title: 'Vruksha Valli (Sacred Creeper & Tendrils)',
        symbolism: 'Intricate undulating leafy vines drawn in double-contour Kasimi black line, filled with alum-mordanted madder red.',
        cosmology: 'Signifies the continuous generative cycle of nature (Prakriti), intertwining all living souls in the cosmic web.'
      },
      {
        id: 'kalamkari-4',
        name: 'Swarnamukhi Riverbed Roots',
        pinX: 50,
        pinY: 88,
        title: 'Mula & Jala (Sacred Earth Mound & River Roots)',
        symbolism: 'Stylized subterranean earth mound and root base emerging from the sacred river margins.',
        cosmology: 'Grounds divine devotion in the living ecology of the Swarnamukhi river, whose flowing current washes away unbonded dyes.'
      },
      {
        id: 'kalamkari-5',
        name: 'Torana Border Register',
        pinX: 6,
        pinY: 50,
        title: 'Torana Seema (Protective Floral Threshold)',
        symbolism: 'Geometric outer frame containing repeating rosettes and scrolling foliage dyed in natural indigo and fermented iron.',
        cosmology: 'Acts as a consecrated boundary containing sacred temple vibrations within the narrative scroll.'
      }
    ],

    gallery: [
      {
        id: "k1",
        title: "Tree of Life with Kalpavriksha Vines",
        periodOrStyle: "Srikalahasti Classical Sacred Scroll",
        medium: "Alum mordant, iron acetate and fermented jaggery on buffalo-milk handloom cotton",
        description: "Srikalahasti temple cloth portraying the Kalpavriksha wishing-tree with sprawling branches, natural madder-root dye registers, and mythic peacocks.",
        imageUrl: "/images/kalamkari/kalamkari_art_1.jpg",
        palette: ["#94291A", "#CBA035", "#1B3B6F", "#FAF6EE"]
      },
      {
        id: "k2",
        title: "Dashavatara Iconographic Register",
        periodOrStyle: "British Museum Archival Folio (19th c.)",
        medium: "Natural mineral and vegetable dyes painted with split bamboo reed kalam",
        description: "The ten incarnations of Lord Vishnu documented in chronological registers, rendered with fine bamboo linework and indigo-alizarin washes.",
        imageUrl: "/images/kalamkari/kalamkari_art_2.jpg",
        palette: ["#1B3B6F", "#CBA035", "#94291A", "#FAF6EE"]
      },
      {
        id: "k3",
        title: "Srikalahasti Temple Wall Hanging",
        periodOrStyle: "Andhra Pradesh Living Tradition",
        medium: "Fermented kasimi black ink, harda astringent and natural vegetable colors",
        description: "Living artisan composition painted inside a traditional workshop courtyard in Srikalahasti, washed in the flowing waters of the Swarnamukhi River.",
        imageUrl: "/images/kalamkari/kalamkari_art_3.jpg",
        palette: ["#94291A", "#181513", "#EBB146", "#FAF6EE"]
      },
      {
        id: "k4",
        title: "Ramayana Sabha & Celestial Procession",
        periodOrStyle: "Epic Purana Narrative Style",
        medium: "Hand-drawn organic pigments on unbleached kora cotton",
        description: "Expansive ceremonial banner depicting royal assemblies, courtly charioteers, and divine guardians enclosed within floral borders.",
        imageUrl: "/images/kalamkari/kalamkari_art_4.jpg",
        palette: ["#CBA035", "#94291A", "#2E4057", "#FAF6EE"]
      },
      {
        id: "k5",
        title: "Bhagavad Gita Discourse at Kurukshetra",
        periodOrStyle: "Mahabharata Epic Register",
        medium: "Vegetable dyes, bamboo penwork and madder red baths",
        description: "Sri Krishna delivering the Gita sermon to warrior Arjuna upon the royal chariot, complete with war trumpets and celestial gandharvas.",
        imageUrl: "/images/kalamkari/kalamkari_art_5.jpg",
        palette: ["#94291A", "#181513", "#CBA035", "#1B3B6F"]
      },
      {
        id: "k6",
        title: "Classical Floral Mihrab & Palampore Hanging",
        periodOrStyle: "Coromandel Coastal Archival Textile",
        medium: "Resist-dyed and hand-penciled mordant cloth with wild chay-root alizarin",
        description: "Historical Coromandel coastal hanging featuring central blossoming arbor, arching mihrab niche, and fine undulating botanical borders.",
        imageUrl: "/images/kalamkari/kalamkari_art_6.jpg",
        palette: ["#7F5700", "#181513", "#94291A", "#FAF6EE"]
      }
    ],

    quiz: [
      {
        id: 1,
        question: 'Why must organic cotton in Srikalahasti Kalamkari be treated with raw buffalo milk prior to painting?',
        options: [
          'To impart a glossy white industrial sheen to the fabric',
          'The milk fat and natural proteins coat the fibers, preventing organic dyes from bleeding and feathering',
          'To repel desert insects and humidity',
          'To make the cloth waterproof for temple courtyards'
        ],
        correctIndex: 1,
        explanation: 'Buffalo milk is rich in natural fats and casein proteins that bond with the cellulose fibers, creating a smooth barrier that stops the bamboo reed ink from spreading uncontrollably.'
      },
      {
        id: 2,
        question: 'How is the traditional black outline pigment (Kasimi) formulated in Srikalahasti?',
        options: [
          'Crushed charcoal soot mixed with synthetic chemical binders',
          'Rusted iron pieces fermented anaerobically with palm jaggery in underground earthenware jars for 21 days',
          'Boiled pomegranate rinds blended with mustard oil',
          'Imported black stone powder ground with distilled water'
        ],
        correctIndex: 1,
        explanation: 'Kasimi is formulated through an ancient anaerobic fermentation of iron scrap and palm jaggery (cane sugar), producing ferric acetate that turns indelible jet-black when reacting with myrobalan tannins.'
      },
      {
        id: 3,
        question: 'What is the role of the woolen reservoir wound around the bamboo reed (Kalam)?',
        options: [
          'To provide a comfortable ergonomic grip for the painter',
          'To absorb and store liquid dye, feeding the hollow reed slit via gentle capillary pressure when squeezed',
          'To erase erroneous lines drawn on the cotton cloth',
          'To dry the painted surface with heated wool friction'
        ],
        correctIndex: 1,
        explanation: 'The felted sheep wool ball holds a reservoir of liquid dye; as the artisan presses their fingers, the dye is released by capillary action down to the split bamboo nib.'
      },
      {
        id: 4,
        question: 'Which natural plant root produces the deep ceremonial crimson and red hues in Kalamkari?',
        options: [
          'Beetroot extracts preserved in alcohol',
          'Surugudu or Chay root (Oldenlandia umbellata) and Rubia cordifolia (Madder) boiled with alum mordant',
          'Dried red hibiscus flower powder',
          'Red sandalwood dust dissolved in hot oil'
        ],
        correctIndex: 1,
        explanation: 'Natural madder root (Rubia cordifolia) and Surugudu contain alizarin that binds chemically to areas pre-treated with alum mordant during boiling water baths.'
      },
      {
        id: 5,
        question: 'Why are authentic Kalamkari textiles repeatedly washed in flowing river currents like the Swarnamukhi?',
        options: [
          'The natural minerals, dissolved oxygen, and gentle agitation clear loose dye particles without transferring stains to non-mordanted white cloth',
          'To shrink the cloth to its final garment size',
          'Because municipal tap water was strictly prohibited by colonial edict',
          'To bleach the cotton using river sand abrasion'
        ],
        correctIndex: 0,
        explanation: 'Flowing river water provides natural alkalinity and continuous current, safely clearing excess unbonded dye without staining non-mordanted white areas.'
      }
    ]
  },

  warli: {
    key: 'warli',
    route: '/tradition/warli',
    name: 'Warli Tribal Painting',
    zone: 'West Zone • Maharashtra',
    state: 'Maharashtra (Sahyadri Foothills & Palghar)',
    summary: 'Indigenous ritual murals rendered directly on cow dung-smeared bamboo wattle using soaked rice slurry and babool resin, celebrating non-linear time and Mother Goddess Palghat.',
    heroImage: '/images/warli/warli_art_1.jpg',
    giStatus: 'GI Reg. No. 239',
    cooperativeName: 'AYSS (Adarsh Yuvak Sanstha)',

    sacredPurpose: {
      title: 'Chauk Nuptial Canopies & Fertility Murals',
      description: 'Rendered on the inner mud walls of tribal huts during marriage rites (Lagna Chauk) and post-harvest sowing festivals to invoke fertility and ancestral protection.',
      details: 'Presided over by Savasini (married women) and Dhavaleri priestesses who invoke the goddess Palghat without formal sketches or mathematical grids.'
    },
    oralHeritage: {
      title: 'Tarpa Harvest Dance & Dhavaleri Ballads',
      instrument: 'The Tarpa (Sacred dried gourd wind trumpet)',
      description: 'The hypnotic drone of the Tarpa horn dictates the spiraling steps of hundreds of men and women holding hands under the night sky.',
      recitationTradition: 'Oral wedding epics detailing the creation of earth, wild seeds, and human lineage.'
    },
    materialCraft: {
      title: 'Cow Dung, Geru Ochre & Winter Rice Flour',
      canvasSubstrate: 'Bamboo wattle walls plastered with a mixture of earth, desi cow dung (Gobar), and natural red ochre (Geru) wash.',
      tools: 'Chewed bamboo slivers (Bambuche kadi) or tender twigs dipped into fresh liquid rice paste.',
      pigmentsAndBinders: 'Finely ground soaked rice paste (Pithi or Tandulache peeth) blended with water and natural Babool (Acacia) gum resin for durability.'
    },

    hotspotArtworkImage: '/images/warli/warli_art_2.jpg',
    hotspots: [
      {
        id: 'warli-1',
        name: 'Palghat Devi Sanctum',
        pinX: 50,
        pinY: 50,
        title: 'Palghat Devi (Mother Goddess of Fertility)',
        symbolism: 'Enshrined in the inner rectangular sanctum (Devchauk) surrounded by pointed solar crenellations and auspicious motifs.',
        cosmology: 'The supreme deity of crop fecundity and matrimonial blessings, invoked by Savasini priestesses without preliminary outlines.'
      },
      {
        id: 'warli-2',
        name: 'Purusha & Prakriti Triangles',
        pinX: 25,
        pinY: 62,
        title: 'Purusha & Prakriti (Dual Inverted Triangles)',
        symbolism: 'Two inverted equilateral triangles joined at the apex representing the human torso, pelvis, and limbs in animated harmony.',
        cosmology: 'The upright triangle represents cosmic fire and masculine energy (Purusha); the inverted triangle represents water, earth, and feminine vitality (Prakriti).'
      },
      {
        id: 'warli-3',
        name: 'Surya & Chandra Orbs',
        pinX: 22,
        pinY: 20,
        title: 'Surya & Chandra (Cosmic Celestial Witnesses)',
        symbolism: 'Radiant sun disc and crescent moon placed at the upper corners of the sacred marriage precinct.',
        cosmology: 'The eternal cosmic guardians of day and night, presiding over seasonal sowing and matrimonial rites.'
      },
      {
        id: 'warli-4',
        name: 'Tarpa Concentric Spiral',
        pinX: 76,
        pinY: 76,
        title: 'Tarpa Spiral Dance (Cosmic Rotation)',
        symbolism: 'Villagers clasping hands in an unending spiral around the central player of the sacred gourd trumpet.',
        cosmology: 'Reflects the non-linear cyclical flow of time—monsoons, life, death, and regeneration—with neither beginning nor conclusion.'
      },
      {
        id: 'warli-5',
        name: 'Kankhi Comb & Peacocks',
        pinX: 78,
        pinY: 25,
        title: 'Kankhi & Mor (Auspicious Grooming & Avian Guardians)',
        symbolism: 'Stylized bamboo hair-combs and auspicious peacocks framing the threshold of the Lagna Chawk.',
        cosmology: 'Talismanic symbols invoked to ward off evil eyes and bless the bride and groom with harmony and joyful abundance.'
      }
    ],

    gallery: [
      {
        id: "w1",
        title: "Cosmic Cycle of Life & Village Harmony",
        periodOrStyle: "Jivya Soma Mashe Masterwork (Thane District)",
        medium: "Rice-flour paste and natural plant gum on geru-treated cowdung canvas",
        description: "Legendary masterwork by Padma Shri Jivya Soma Mashe celebrating agricultural abundance, ancestral memories, and the sacred rhythm of tribal life.",
        imageUrl: "/images/warli/warli_art_1.jpg",
        palette: ["#FAF6EE", "#7F3E22", "#3D2014", "#D4A373"]
      },
      {
        id: "w2",
        title: "Sacred Lagna Chawk (Nuptial Square)",
        periodOrStyle: "Ritual Suvasini Wedding Fresco",
        medium: "Ground white rice paste with acacia tree resin on mud-ochre background",
        description: "The mother goddess Palghat enshrined at the center of the geometric bridal square, surrounded by auspicious combs, celestial orbs, and wedding musicians.",
        imageUrl: "/images/warli/warli_art_2.jpg",
        palette: ["#FAF6EE", "#5E2B15", "#C07D53", "#2B140B"]
      },
      {
        id: "w3",
        title: "Tarpa Dance & Cosmic Spiral Movement",
        periodOrStyle: "Sahyadri Tribal Community Celebration",
        medium: "Chewed bamboo twig brush and natural mineral washes",
        description: "Dozens of dancers forming an unending concentric spiral around the Tarpa player, mirroring the celestial rotation of the seasons.",
        imageUrl: "/images/warli/warli_art_3.jpg",
        palette: ["#FAF6EE", "#69361E", "#3D1C06", "#EAD7C5"]
      },
      {
        id: "w4",
        title: "Forest Homestead Karvi Mud Mural",
        periodOrStyle: "Traditional Karvi Wall Architecture",
        medium: "Cowdung plaster, red soil ochre and powdered rice slurry",
        description: "Authentic tribal home exterior painted with village chores, deer grazing at forest edge, and birds nesting in the sacred banyan tree.",
        imageUrl: "/images/warli/warli_art_4.jpg",
        palette: ["#FAF6EE", "#5A2A18", "#A25939", "#1F0F08"]
      },
      {
        id: "w5",
        title: "The Great Grain Harvest & Winnowing",
        periodOrStyle: "Mysore Archival Exhibition Collection",
        medium: "Rice flour suspension on terra-cotta coated jute canvas",
        description: "Farmers harvesting golden paddy sheaves, women winnowing grains on bamboo platters, and bullock carts transporting the bountiful harvest.",
        imageUrl: "/images/warli/warli_art_5.jpg",
        palette: ["#FAF6EE", "#854224", "#2C1307", "#D19A66"]
      },
      {
        id: "w6",
        title: "Sahyadri Forest Fauna & Village Life",
        periodOrStyle: "Contemporary Tribal Canvas Collection",
        medium: "Natural white earth pigments and plant resin on rust red ground",
        description: "Expansive panorama celebrating the biodiversity of the Western Ghats, hunting parties, fishing in river streams, and festive celebration.",
        imageUrl: "/images/warli/warli_art_6.jpg",
        palette: ["#FAF6EE", "#662D1B", "#3A180E", "#E6C2A0"]
      }
    ],

    quiz: [
      {
        id: 1,
        question: 'What do the two inverted triangles forming a Warli figure represent cosmologically?',
        options: [
          'Royal thrones of Maratha rulers',
          'The harmonious balance of cosmic elements—the upper triangle represents fire/sky (Purusha) and the lower triangle represents earth/water (Prakriti)',
          'Navigational compass coordinates used by coastal sailors',
          'Two sacred hills of the Western Ghats'
        ],
        correctIndex: 1,
        explanation: 'In Warli cosmology, human life is synthesized by joining two triangles: one pointing skyward (celestial energy) and one inverted toward earth (terrestrial balance).'
      },
      {
        id: 2,
        question: 'What is the "Tarpa", and why is it central to Warli life?',
        options: [
          'A ceremonial battle shield carved from teak wood',
          'A sacred wind instrument crafted from a dried bottle gourd and bamboo, whose drone guides community spiral dances',
          'A clay oven used exclusively for ceremonial breads',
          'A pestle used for crushing natural dyes'
        ],
        correctIndex: 1,
        explanation: 'The Tarpa is a trumpet fashioned from a dried gourd and bamboo reeds, played by village elders to direct collective harvest dances under open starlight.'
      },
      {
        id: 3,
        question: 'Why are traditional Warli murals drawn without preliminary sketches or pencil outlines?',
        options: [
          'Because charcoal was forbidden in the settlements',
          'The painting is performed as an intuitive ritual ceremony (not commercial illustration) guided by ancestral memory and spontaneous chanting',
          'Because rulers enforced rapid speed trials',
          'To conserve bamboo paper sheets'
        ],
        correctIndex: 1,
        explanation: 'Warli art is born from spontaneous ritual enactment where women paint directly on the wall using chewed bamboo twigs, translating mental song cadences into visual forms.'
      },
      {
        id: 4,
        question: 'Who are the "Savasini" and "Dhavaleri" in Warli ritual culture?',
        options: [
          'Professional merchant dealers who sell canvas art in urban markets',
          'Venerated married women and tribal priestesses who alone hold the customary authority to execute the sacred Lagna Chauk marriage murals',
          'Musicians who play the Dholak drum during monsoon festivals',
          'Weavers who craft cotton clothing for village elders'
        ],
        correctIndex: 1,
        explanation: 'Only Savasini (married women with living spouses) and elderly Dhavaleri priestesses are permitted to draw the sacred marriage square (Chauk) that blesses nuptials.'
      },
      {
        id: 5,
        question: 'What natural ingredient serves as the white pigment in authentic Warli wall paintings?',
        options: [
          'Industrial titanium dioxide paste',
          'Finely soaked and stone-ground rice flour paste (Tandulache peeth) blended with water and acacia gum',
          'Crushed chalk rocks soaked in milk',
          'Bleached limestone mixed with animal fat'
        ],
        correctIndex: 1,
        explanation: 'Authentic Warli white is purely organic: soaked winter rice ground into a smooth slurry on a stone pestle and bound with babool tree resin.'
      }
    ]
  },

  madhubani: {
    key: 'madhubani',
    route: '/tradition/madhubani',
    name: 'Madhubani (Mithila) Painting',
    zone: 'East Zone • Bihar',
    state: 'Bihar (Mithilanchal Basin)',
    summary: 'Centuries-old matrilineal folk painting executed with nibs, matchsticks, and natural dyes on cow dung-treated handmade paper and bridal Kohbar walls.',
    heroImage: '/images/madhubani/madhubani_art_4.jpg',
    giStatus: 'GI Reg. No. 37',
    cooperativeName: 'Mithila Art Institute / SEWA Mithila',

    sacredPurpose: {
      title: 'Kohbar Nuptial Canopies & Aripana Floor Mandalas',
      description: 'Originated as wall murals painted inside the bridal bedroom (Kohbar Ghar) to bless newlyweds with marital harmony, fertile longevity, and protection from evil eyes.',
      details: 'Complementary floor paintings (Aripana) are drawn with rice paste using nimble fingers for festive rites and solar Chhath Puja ceremonies.'
    },
    oralHeritage: {
      title: 'Maithili Nuptial Songs & Sita Geet',
      instrument: 'Dholak, Harmonium & Ektara',
      description: 'Generations of Mithila women sing collective folk songs celebrating Princess Sita’s wedding to Lord Rama while simultaneously detailing floral outlines.',
      recitationTradition: 'Oral verses transmitting botanical wisdom, lineage genealogies, and domestic blessing rituals.'
    },
    materialCraft: {
      title: 'Bamboo Nibs, Cotton Swabs & Earthenware Soot',
      canvasSubstrate: 'Hand-pressed sun-cured paper or mud walls washed in Multani Mitti (fuller’s earth) and cow dung solution.',
      tools: 'Hand-cut bamboo slivers, sharpened reed nibs, and cotton-wrapped matchsticks for flat color flooding.',
      pigmentsAndBinders: 'Lampblack soot (Kajal) scraped from mustard oil flames, fresh ground turmeric (Haldi), Aparajita flower blue, and Kusum safflower petals.'
    },

    hotspotArtworkImage: '/images/madhubani/madhubani_art_1.jpg',
    hotspots: [
      {
        id: 'madhubani-1',
        name: 'Kamal & Bans Central Axis',
        pinX: 50,
        pinY: 46,
        title: 'Kamaldah & Bans (Lotus Bloom & Bamboo Shaft)',
        symbolism: 'Central radiating lotus flower pierced by a sturdy vertical bamboo stalk, enclosed by ritual geomancy.',
        cosmology: 'The lotus symbolizes feminine fertility, divine purity, and the primordial cosmic womb; the bamboo shaft denotes unbroken masculine lineage and ancestral fortitude.'
      },
      {
        id: 'madhubani-2',
        name: 'Matsya Paired Fish',
        pinX: 30,
        pinY: 68,
        title: 'Matsya (Auspicious Paired Fish)',
        symbolism: 'Dual swimming fish rendered with double-ruled outlines and delicate crosshatching.',
        cosmology: 'Venerated as emblems of fertility, prosperity, and the life-giving sacred waters of the Mithila river basin.'
      },
      {
        id: 'madhubani-3',
        name: 'Kachni Geometric Hatching',
        pinX: 75,
        pinY: 34,
        title: 'Kachni Linework (Horror Vacui Infill)',
        symbolism: 'Double parallel contour lines filled with minute parallel hatches and angled cross-strokes without solid color fields.',
        cosmology: 'Rooted in the ancient belief that empty space invites discord; sealing every millimeter in sacred geometry preserves domestic harmony.'
      },
      {
        id: 'madhubani-4',
        name: 'Surya Devta Solar Eye',
        pinX: 18,
        pinY: 24,
        title: 'Surya Devta (The Blazing Solar Guardian)',
        symbolism: 'Radiant circular solar disk with flame petals, moustache, and vermilion mark worshiped in Chhath festivals.',
        cosmology: 'The supreme celestial witness granting health, vitality, and clearing all darkness from the household.'
      },
      {
        id: 'madhubani-5',
        name: 'Mayur Romance Sentinel',
        pinX: 84,
        pinY: 66,
        title: 'Mayur (Peacock of Joy & Love)',
        symbolism: 'Dancing peacock with fanned plume eyespots, pecking at tender flowering creepers.',
        cosmology: 'Represents marital romantic devotion, seasonal joy, and the monsoon rain ecstasy celebrated in Maithili nuptial ballads.'
      }
    ],

    gallery: [
      {
        id: "m1",
        title: "Kohbar Ghar Bridal Chamber Sanctum",
        periodOrStyle: "Mithila Ritual Nuptial Tradition",
        medium: "Natural vegetal colors (madder, turmeric, indigo, soot) on handmade paper",
        description: "Sacred wedding sanctum diagram featuring the sacred lotus stalk (Kamaldah), seven auspicious signs, swimming fish, and divine protectors.",
        imageUrl: "/images/madhubani/madhubani_art_1.jpg",
        palette: ["#A11D33", "#1F3A52", "#E09F3E", "#F9F4EB"]
      },
      {
        id: "m2",
        title: "Radha Krishna Rasleela in Kadamba Grove",
        periodOrStyle: "Bharni Style Mithila Fine Art",
        medium: "Nib-drawn soot lines with filled natural pigment fields",
        description: "The divine couple surrounded by singing gopis under blooming kadamba branches, framed by geometric and leafy border ribbons.",
        imageUrl: "/images/madhubani/madhubani_art_2.jpg",
        palette: ["#D64045", "#1D3557", "#E9C46A", "#FAF0CA"]
      },
      {
        id: "m3",
        title: "Matsya Avatar & Sacred Pond Life",
        periodOrStyle: "Kachni Fine-Line Hatching Style",
        medium: "Bamboo stylus and iron gall ink on aged sun-dried paper",
        description: "Intricate monochrome and duo-tone crosshatching delineating dual swimming fish representing fertility, prosperity, and cosmic life waters.",
        imageUrl: "/images/madhubani/madhubani_art_3.jpg",
        palette: ["#1A1A1D", "#950740", "#C3073F", "#F8F1E5"]
      },
      {
        id: "m4",
        title: "Surya Devta (The Radiant Sun God of Chhath)",
        periodOrStyle: "Godna & Bharni Sacred Iconography",
        medium: "Lampblack, bilva leaf extract and natural madder",
        description: "The blazing solar deity worshipped during Chhath festival, radiating geometric solar flares and flanked by sacred peacocks.",
        imageUrl: "/images/madhubani/madhubani_art_4.jpg",
        palette: ["#C84B31", "#2D4263", "#ECDBBA", "#191919"]
      },
      {
        id: "m5",
        title: "Mayur Dance & Sacred Floral Canopy",
        periodOrStyle: "Khajuraho Heritage Carnival Showcase",
        medium: "Organic indigo, soot, and marigold dye on coarse tussar fabric",
        description: "Twin dancing peacocks intertwined with flowering creepers, showcasing double-contour linework and stippled feather textures.",
        imageUrl: "/images/madhubani/madhubani_art_5.jpg",
        palette: ["#1B4965", "#BEE9E8", "#62B6CB", "#5FA8D3"]
      },
      {
        id: "m6",
        title: "Tree of Life & Birds of Mithilanchal",
        periodOrStyle: "Traditional Bharni Natural Dyes on Khadi Paper",
        medium: "Mineral pigments and vegetable gum on hand-pressed paper",
        description: "Magnificent sacred tree sheltering parakeets, songbirds, and floral garlands rendered with bold mineral contours and warm earthen tones.",
        imageUrl: "/images/madhubani/madhubani_art_6.jpg",
        palette: ["#8B2635", "#2E4057", "#E0A96D", "#EBF2FA"]
      }
    ],

    quiz: [
      {
        id: 1,
        question: 'What is the stylistic distinction between "Kachni" and "Bharni" styles in Madhubani art?',
        options: [
          'Kachni uses synthetic acrylics, while Bharni uses clay minerals',
          'Kachni relies exclusively on delicate parallel cross-hatching linework, whereas Bharni utilizes bold, solid color fills',
          'Kachni is painted by men and Bharni by children',
          'Kachni is painted on wood and Bharni on silk'
        ],
        correctIndex: 1,
        explanation: 'Kachni (meaning line) relies on fine monochromatic hatching with bamboo nibs, while Bharni (meaning filling) employs vibrant solid washes of natural pigments.'
      },
      {
        id: 2,
        question: 'In the sacred "Kohbar" marriage painting, what do the central lotus and bamboo stalk signify?',
        options: [
          'Victory in royal territorial warfare',
          'The lotus represents feminine fertility and purity, while the bamboo stalk represents masculine vitality and unbroken lineage continuity',
          'A simple map of the village agricultural fields',
          'A calendar tracking lunar eclipse dates'
        ],
        correctIndex: 1,
        explanation: 'The lotus and bamboo are the twin generative pillars of Mithila matrimonial art, invoking marital prosperity and flourishing generations.'
      },
      {
        id: 3,
        question: 'Why do Mithila artists always render double contour lines before filling in motifs?',
        options: [
          'To correct initial drawing mistakes',
          'To enclose the motif in a protective sacred boundary, followed by fine cross-hatching between the lines',
          'To follow a British colonial drafting standard',
          'To create a three-dimensional optical illusion'
        ],
        correctIndex: 1,
        explanation: 'The characteristic double line is a sacred boundary marker; the gap is often textured with minute cross-strokes to seal the figure with spiritual potency.'
      },
      {
        id: 4,
        question: 'How is the traditional yellow pigment ("Peori" or "Haldi") prepared in Mithila villages?',
        options: [
          'Imported synthetic sulfur powder mixed with gasoline',
          'Freshly ground Curcuma longa (turmeric) rhizomes blended with milk or acacia resin',
          'Crushed yellow butterfly wings',
          'Ground sandstone mixed with kerosene'
        ],
        correctIndex: 1,
        explanation: 'Turmeric root is peeled, stone-ground, and steeped in water or milk with acacia gum, producing an auspicious warm yellow.'
      },
      {
        id: 5,
        question: 'What is "Aripana" in the cultural landscape of Mithilanchal?',
        options: [
          'A ceremonial clay cooking vessel',
          'Sacred geometric floor paintings drawn with ground rice paste (Pithar) using fingertips during festive vows and solar pujas',
          'A handwoven cotton sari worn exclusively by brides',
          'A musical instrument played during harvest dances'
        ],
        correctIndex: 1,
        explanation: 'Aripana are sacred threshold floor diagrams made with soaked rice paste applied directly with fingertips to purify courtyards.'
      }
    ]
  },

  gond: {
    key: 'gond',
    route: '/tradition/gond',
    name: 'Gond Pardhan Art',
    zone: 'Central Zone • Madhya Pradesh',
    state: 'Madhya Pradesh (Narmada River Basin & Patangarh)',
    summary: 'Spiritual animist paintings composed of vibrating micro-dots and rhythmic stippling by Pardhan Gond bards, transforming clan genealogies into sacred trees of life.',
    heroImage: '/images/gond/gond_art_3.jpg',
    giStatus: 'GI Reg. No. 701',
    cooperativeName: 'TRIFED / Bharat Bhavan',
    cooperativeUrl: 'https://tribesindia.com',

    sacredPurpose: {
      title: 'Digna Wall Reliefs & Animist Cosmograms',
      description: 'Evolved from ancient Digna geometric patterns painted on mud hearths to invite protective forest deities (Badadev) and ancestral spirits into the household.',
      details: 'Transformed into vibrant paper and canvas expressions in the 1980s by visionary master Jangarh Singh Shyam at Bharat Bhavan Bhopal.'
    },
    oralHeritage: {
      title: 'Bana Ballads & Pardhan Clan Genealogies',
      instrument: 'The Bana (3-string bowed horsehair fiddle)',
      description: 'Pardhan musicians wander between clan households singing epic genealogies of their patrons (Mukhia), accompanying stories with rhythmic bowed notes.',
      recitationTradition: 'Oral epics recounting the creation of the Mahua tree, the flight of the winged elephant, and the music of Lord Lingo.'
    },
    materialCraft: {
      title: 'Chui Clay, Charred Mahua & Semal Charcoal',
      canvasSubstrate: 'Traditionally mud and cow dung walls; translated to textured khadi canvas and acid-free archival paper.',
      tools: 'Fine squirrel hair brushes, sharpened bamboo quills, and micro-fiber pens for rhythmic infill work.',
      pigmentsAndBinders: 'White Chui Mitti (local kaolin clay), yellow Pili Mitti (Ramraj ochre), red Geru (iron ore), and charcoal from charred Semal wood bound with Mahua tree gum.'
    },

    hotspotArtworkImage: '/images/gond/gond_art_2.jpg',
    hotspots: [
      {
        id: 'gond-1',
        name: 'Bara Dev in Feline Form',
        pinX: 50,
        pinY: 52,
        title: 'Bara Dev (Supreme Forest Deity)',
        symbolism: 'Royal tiger prowling with open jaws, striped flanks, and protective gaze commanding the forest realm.',
        cosmology: 'Embodied belief that the tiger is the living vehicle of Bara Dev, policing ecological balance and hunting only when the forest equilibrium demands.'
      },
      {
        id: 'gond-2',
        name: 'Signature Infill Stippling',
        pinX: 70,
        pinY: 42,
        title: 'Bana Dhwani (Visual Musical Stippling)',
        symbolism: 'Dense geometric repetition of micro-dots, dashes, seed droplets, and wave curves texturing the animal body.',
        cosmology: 'Represents the musical vibration of the Pardhan bard’s 3-string Bana fiddle translated into optical rhythm; each clan lineage passes down its distinct infill fingerprint.'
      },
      {
        id: 'gond-3',
        name: 'Mahua Tree Canopy',
        pinX: 48,
        pinY: 18,
        title: 'Mahua & Banyan Sacred Arbor',
        symbolism: 'The sprawling umbrella of the sacred Mahua tree providing life-sustaining nectar blossoms and shade.',
        cosmology: 'The cosmic axis connecting the underworld of earth spirits (Patal) with mortal earth (Dharti) and the celestial realm.'
      },
      {
        id: 'gond-4',
        name: 'Chirindi Avian Messengers',
        pinX: 25,
        pinY: 28,
        title: 'Chirindi (Avian Ancestral Messengers)',
        symbolism: 'Stylized birds nesting along the upper branches, holding berries in their beaks.',
        cosmology: 'Messengers between living clan members and departed ancestral souls (Purvaja), singing songs of ancient lore.'
      },
      {
        id: 'gond-5',
        name: 'Animist Jeeva Continuity',
        pinX: 32,
        pinY: 78,
        title: 'Jeeva Continuity (Dissolution of Species Boundaries)',
        symbolism: 'The tiger’s paws and tail merging effortlessly into waves of leaves, fish scales, and earth waves.',
        cosmology: 'The animist conviction that trees, beasts, birds, and humans share one continuous soul-breath; nature contains no inanimate matter.'
      }
    ],

    gallery: [
      {
        id: "g1",
        title: "Sacred Banyan & Bird of Song",
        periodOrStyle: "Pardhan Gond Sacred Forest Series",
        medium: "Acrylic and natural earth colors on canvas with fine seed-stippling",
        description: "Vibrant Pardhan Gond composition depicting mythical birds roosting on the Mahua tree, textured with rhythmic micro-dots and lines.",
        imageUrl: "/images/gond/gond_art_1.jpg",
        palette: ["#E63946", "#F1FAEE", "#A8DADC", "#457B9D"]
      },
      {
        id: "g2",
        title: "Royal Tiger of the Satpura Range",
        periodOrStyle: "Jangarh Singh Shyam School of Art",
        medium: "Natural mineral clays, soot and gum on textured handmade sheet",
        description: "The forest deity (Bara Dev) in feline form, surrounded by deer and protective forest spirits, with signature wavy Gond hatching.",
        imageUrl: "/images/gond/gond_art_2.jpg",
        palette: ["#F4A261", "#E76F51", "#2A9D8F", "#264653"]
      },
      {
        id: "g3",
        title: "Mayur & The Flowering Mahua Canopy",
        periodOrStyle: "Pardhan Animist Tree Series",
        medium: "Fine squirrel-hair brushwork with organic earth pigments on primed khadi sheet",
        description: "Masterwork portraying mythic peacocks perched upon flowering Mahua branches, detailed with signature wave and seed stipples.",
        imageUrl: "/images/gond/gond_art_3.jpg",
        palette: ["#BC6C25", "#DDA15E", "#283618", "#FEFAE0"]
      },
      {
        id: "g4",
        title: "The Forest Lord (Bara Dev in Feline Form)",
        periodOrStyle: "Madhya Pradesh Tribal Reserve Series",
        medium: "Mineral pigments and chui mitti clay on canvas",
        description: "Striking depiction of the sovereign tiger patrolling the Satpura woodlands, vibrating with rhythmic multi-colored dashes.",
        imageUrl: "/images/gond/gond_art_4.jpg",
        palette: ["#6B705C", "#A5A58D", "#B7B7A4", "#FFE8D6"]
      },
      {
        id: "g5",
        title: "Elephant & Tree of Life Metamorphosis",
        periodOrStyle: "Animist Metamorphosis Series",
        medium: "Kaolin clay, geru red and lamp soot on handmade acid-free paper",
        description: "A gentle forest elephant whose trunk metamorphoses into flowering tree branches and fluttering birds, exemplifying animist oneness.",
        imageUrl: "/images/gond/gond_art_5.jpg",
        palette: ["#B8860B", "#4A3B32", "#8B0000", "#F5F5DC"]
      },
      {
        id: "g6",
        title: "Song of the Pardhan Bard (Bana Ballad)",
        periodOrStyle: "Cornell University Archival Folio",
        medium: "Gouache on paper with delicate micro-linear stipples",
        description: "Visual ballad celebrating the Gond bard playing the Bana fiddle to awaken the protective clan ancestors.",
        imageUrl: "/images/gond/gond_art_6.jpg",
        palette: ["#3A5A40", "#588157", "#A3B18A", "#DAD7CD"]
      }
    ],

    quiz: [
      {
        id: 1,
        question: 'Who was Jangarh Singh Shyam, and what was his monumental contribution to Gond art?',
        options: [
          'A royal courtier who cataloged paintings for British collectors',
          'A visionary Pardhan artist who translated sacred Digna mud murals to paper and canvas, founding the globally recognized Jangarh Kalam school',
          'A ceramic sculptor who invented electric pottery kilns',
          'A poet who translated the Rigveda into the Gondi language'
        ],
        correctIndex: 1,
        explanation: 'Jangarh Singh Shyam (1962–2001) pioneered modern Gond art at Bharat Bhavan Bhopal, creating the distinctive school known as Jangarh Kalam.'
      },
      {
        id: 2,
        question: 'What is the "Bana", and how is it related to the visual patterns in Gond art?',
        options: [
          'A type of woven bamboo hat worn by farmers',
          'A 3-string bowed fiddle played by Pardhan bards; the rhythmic cadences of its songs directly inspire the artists signature infill patterns (dots, dashes, curves)',
          'A natural red berry used for coloring lips',
          'A stone mortar used for grinding spices'
        ],
        correctIndex: 1,
        explanation: 'The Bana is the sacred sacred instrument of Pardhan bards; artists describe their stippling and dotting as visually playing the music of the Bana onto paper.'
      },
      {
        id: 3,
        question: 'What is the traditional indigenous source of white pigment in Gond villages?',
        options: [
          'Crushed sea shells from the Arabian Sea',
          'Chui Mitti, a natural white kaolin clay found in local river ravines',
          'Commercial whitewash powder',
          'Bleached cotton ashes'
        ],
        correctIndex: 1,
        explanation: 'Chui Mitti is a clean, natural kaolin clay dug from local embankments and mixed with water to produce a silky, opaque white.'
      },
      {
        id: 4,
        question: 'What concept does the Barasingha deer transforming into a tree symbolize in Gond philosophy?',
        options: [
          'A camouflage tactic used during tiger hunts',
          'Animist continuity—the understanding that all life forms (trees, animals, humans, water) share a single unified soul (Jeeva)',
          'An ancient military crest of Gondwana kings',
          'A lunar calendar tracking deer migration'
        ],
        correctIndex: 1,
        explanation: 'Gond art reflects animism, where species boundaries dissolve; an animal’s antlers naturally bloom into tree branches because both are manifestations of sacred nature.'
      },
      {
        id: 5,
        question: 'What was the ancestral domestic precursor to modern Gond canvas painting?',
        options: [
          'Digna—geometric patterns rendered with red clay and white chui on mud walls and hearths to ward off negativity',
          'Embroidery on wool blankets for desert winters',
          'Wood carving on temple doorways',
          'Metal casting of hunting spears'
        ],
        correctIndex: 0,
        explanation: 'Long before painting on paper, Gond women painted geometric Digna patterns on the earthen walls and cooking stoves of their village homes.'
      }
    ]
  },

  phad: {
    key: 'phad',
    route: '/tradition/phad',
    name: 'Phad Scroll Painting',
    zone: 'North Zone • Rajasthan',
    state: 'Rajasthan (Bhilwara & Shahpura)',
    summary: 'Monumental 30-foot portable khadi scroll temples honoring folk deities Pabuji and Devnarayan, opened exclusively at dusk to all-night ballad chanting and Rawanhattha music.',
    heroImage: '/images/phad/phad_art_3.jpg',
    giStatus: 'GI Reg. Rajasthan Phad',
    cooperativeName: 'Chitrashala / Joshi Kala Kunj',
    cooperativeUrl: 'https://kalyanjoshi.com',

    sacredPurpose: {
      title: 'Mobile Traveling Shrines (Chal-Mandir)',
      description: 'Phad scrolls function as consecrated traveling temples carried by itinerant Bhopa-Bhopi pastoral priests across the Thar Desert to heal cattle epidemics and fulfill village vows.',
      details: 'Concurred consecrated life during the midnight ritual of Aankh Kholna (opening of the deity’s eyes), after which the scroll must be treated with religious sanctity.'
    },
    oralHeritage: {
      title: 'Phad Vachan Liturgy & Rawanhattha Fiddle',
      instrument: 'Rawanhattha (Bowed spiked coconut fiddle with resonant bells)',
      description: 'The Bhopa plays the Rawanhattha and sings epic stanzas while his wife, the Bhopi, holds an oil lamp illuminating the exact narrative episode painted on the scroll.',
      recitationTradition: 'All-night pastoral balladeer liturgy lasting from twilight until the sunrise.'
    },
    materialCraft: {
      title: 'Wheat Starch (Kalp), Mohra Stone & Cinnabar',
      canvasSubstrate: 'Heavy handspun khadi cotton soaked in boiled wheat and tamarind starch (Kalp) and burnished with a cowrie shell or agate Mohra stone.',
      tools: 'Fine goat and camel hair brushes bound with thread into bamboo handles.',
      pigmentsAndBinders: 'Crushed cinnabar (Hinglu red), orpiment mineral (Hartal yellow), lapis lazuli / indigo (Neel), lampblack (Kajal), and peori ochre bound with Babool tree gum.'
    },

    hotspotArtworkImage: '/images/phad/phad_art_2.jpg',
    hotspots: [
      {
        id: 'phad-1',
        name: 'Pabuji on Royal Gaddi',
        pinX: 50,
        pinY: 42,
        title: 'Pabuji Rathore on the Royal Gaddi',
        symbolism: 'Folk hero Pabuji seated with angled saffron turban, royal scimitar, and peacock fly-whisks waved by attendant chieftains.',
        cosmology: 'Venerated by the Rebari pastoral camel-herders as the divine protector of livestock, oaths of chivalry, and desert peace.'
      },
      {
        id: 'phad-2',
        name: 'Kesar Kalmi Black Mare',
        pinX: 26,
        pinY: 58,
        title: 'Kesar Kalmi (The Divine Steed)',
        symbolism: 'Legendary black mare with tasseled bridle and raised hooves, gifted by priestess Deval Charani in exchange for a sacred warrior vow.',
        cosmology: 'A supernatural companion who forewarned Pabuji of cattle rustlers and bore him fearlessly into battle.'
      },
      {
        id: 'phad-3',
        name: 'Hierarchy of Divine Scale',
        pinX: 74,
        pinY: 42,
        title: 'Social Cartouche (Hierarchy of Scale)',
        symbolism: 'Primary divine heroes are rendered three to four times larger than attendant soldiers, ministers, and domestic animals.',
        cosmology: 'Spatial importance corresponds directly to spiritual and moral authority rather than optical realism or linear horizon perspective.'
      },
      {
        id: 'phad-4',
        name: 'Cinnabar Hinglu Ground',
        pinX: 86,
        pinY: 24,
        title: 'Hinglu (Sacred Cinnabar Red Field)',
        symbolism: 'Vibrant vermilion mineral wash dominating the royal battleground and heroic pavilions.',
        cosmology: 'Denotes royal valor, martial courage, and the supreme sacrifice made to honor a solemn warrior promise.'
      },
      {
        id: 'phad-5',
        name: 'The Four Loyal Chieftains',
        pinX: 70,
        pinY: 68,
        title: 'The Loyal Chieftains (Santho, Dhebo, Salji, Harmal)',
        symbolism: 'Trusted brothers-in-arms with drawn swords and shields arrayed in protective council.',
        cosmology: 'Embodies unwavering pastoral solidarity, inter-caste brotherhood, and selfless defense of the community.'
      }
    ],

    gallery: [
      {
        id: "p1",
        title: "Pabuji-Verteldoek (Narrative Epic Scroll)",
        periodOrStyle: "Tropenmuseum Collection (19th c. Rajasthan)",
        medium: "Handmade khadi cloth treated with wheat starch, gum and mineral colors",
        description: "The legendary scroll of hero-deity Pabuji Rathore, measuring over 30 feet in length, used by Bhopa-Bhopi minstrels during nocturnal performances.",
        imageUrl: "/images/phad/phad_art_1.jpg",
        palette: ["#D62828", "#F77F00", "#FCBF49", "#003049"]
      },
      {
        id: "p2",
        title: "Court of Pabuji & The Royal Assembly",
        periodOrStyle: "Bhilwara Traditional Joshi Gharana",
        medium: "Cinnabar red, orpiment yellow, indigo, and lampblack on starch-stiffened cotton",
        description: "Central register showing Pabuji seated upon his throne surrounded by four trusted chieftains (Santho, Dhebo, Salji, Harmal) and his black mare Kesar Kalmi.",
        imageUrl: "/images/phad/phad_art_2.jpg",
        palette: ["#E63946", "#F4A261", "#2A9D8F", "#264653"]
      },
      {
        id: "p3",
        title: "Panorama of the 52 Battles of Pabuji",
        periodOrStyle: "Tropenmuseum Panoramic Archive",
        medium: "Natural stone ground pigments and gum arabic on hand-spun coarse cotton",
        description: "Complete panoramic overview of the heroic odyssey, depicting desert encampments, caravan raids, and battles fought to defend the cattle of Charan lady Deval.",
        imageUrl: "/images/phad/phad_art_3.jpg",
        palette: ["#9B2226", "#AE2012", "#BB3E03", "#CA6702"]
      },
      {
        id: "p4",
        title: "The Black Mare Kesar Kalmi in Battle",
        periodOrStyle: "National Museum New Delhi Collection",
        medium: "Organic lake red, indigo, raw sienna, and kajal outlines",
        description: "Pabuji riding his mystical mare Kesar Kalmi into the battlefield against Jindrav Khichi, with heraldic banners fluttering in the desert gale.",
        imageUrl: "/images/phad/phad_art_4.jpg",
        palette: ["#D62828", "#003049", "#FDF0D5", "#669BBC"]
      },
      {
        id: "p5",
        title: "Deval Charani & The Vow of Protection",
        periodOrStyle: "National Museum New Delhi Collection",
        medium: "Stone minerals ground on granite with acacia nilotica gum",
        description: "Deval presenting the divine mare to Pabuji in exchange for his solemn warrior vow to protect her cows at any cost, even on his wedding night.",
        imageUrl: "/images/phad/phad_art_5.jpg",
        palette: ["#780000", "#C1121F", "#FDF0D5", "#003049"]
      },
      {
        id: "p6",
        title: "The Story of Pabuji (circa 1700–1750)",
        periodOrStyle: "Los Angeles County Museum of Art (LACMA)",
        medium: "Opaque watercolor on starch-sized cotton scroll",
        description: "Historic early 18th-century continuous narrative cloth from western Rajasthan, depicting royal processions, camel caravans, and celestial pavilions.",
        imageUrl: "/images/phad/phad_art_6.jpg",
        palette: ["#B7094C", "#892B64", "#5C4D7D", "#455E89"]
      }
    ],

    quiz: [
      {
        id: 1,
        question: 'What is the sacred ritual of "Aankh Kholna" (Opening of the Eyes) in Phad scroll making?',
        options: [
          'Sprinkling the canvas with blessed holy water',
          'The final ceremonial act where the master painter paints the pupils of the deity’s eyes, consecrating the cloth from an illustration into a living shrine',
          'A night prayer before mixing cinnabar mineral pigments',
          'Unrolling the scroll for the first time in front of royal patrons'
        ],
        correctIndex: 1,
        explanation: 'Before the eyes are painted, the scroll is merely cloth and paint; painting the pupils breathes divine life into the deity, after which it must be treated with religious sanctity.'
      },
      {
        id: 2,
        question: 'Who performs the nocturnal liturgical storytelling ("Phad Vachan") of Pabuji?',
        options: [
          'Court dancers in royal palaces',
          'Itinerant Bhopa (priest-singer) and Bhopi (priestess) from the Rebari and pastoral communities, accompanied by the Rawanhattha fiddle and oil lamp',
          'Temple priests during morning aarti',
          'Academic folklorists at state universities'
        ],
        correctIndex: 1,
        explanation: 'The Bhopa sings and plays the Rawanhattha while his wife, the Bhopi, illuminates each narrative episode with a brass oil lamp before village devotees.'
      },
      {
        id: 3,
        question: 'Why do Phad paintings employ a "Hierarchy of Scale"?',
        options: [
          'Because the artists did not understand perspective drawing',
          'Figure dimensions reflect spiritual and social importance: supreme folk deities like Pabuji are largest, while attendants and soldiers are smaller',
          'To fit more figures onto the khadi cloth',
          'Because British commissioners demanded larger central portraits'
        ],
        correctIndex: 1,
        explanation: 'In Phad visual cosmology, size signifies moral and spiritual authority; scale is theological rather than optical.'
      },
      {
        id: 4,
        question: 'What traditional musical instrument is played during the recitation of Pabuji Ki Phad?',
        options: [
          'Sitar',
          'Rawanhattha—an ancient bowed fiddle made of half a coconut shell, bamboo shaft, and resonant horsehair strings with jingle bells',
          'Shehnai',
          'Tabla pair'
        ],
        correctIndex: 1,
        explanation: 'The Rawanhattha is the sacred spiked fiddle of the Bhopas; its melancholic drone and percussive bells accompany the ballad of Pabuji through the desert night.'
      },
      {
        id: 5,
        question: 'What happens to an authentic Phad scroll when it becomes aged, damaged, or ritually worn out?',
        options: [
          'It is sold to antique dealers',
          'It is immersed with sacred Vedic rites in the holy waters of the Ganges or Pushkar Lake (Thanda Karna)',
          'It is burned in the village hearth',
          'It is cut into souvenir pieces'
        ],
        correctIndex: 1,
        explanation: 'A worn-out Phad is never discarded or sold; it is ritually "cooled" (Thanda Karna) by immersing it in sacred river or lake waters with ceremonial prayers.'
      }
    ]
  }
};

export const VERIFIED_COLLECTIONS: VerifiedCollection[] = [
  {
    id: 'dwaraka-kalamkari',
    traditionKey: 'kalamkari',
    title: 'DWARAKA Srikalahasti Masterpieces',
    artisanOrCooperative: 'DWARAKA Rural Women Artisans Society',
    location: 'Srikalahasti, Tirupati District, Andhra Pradesh',
    giRegistry: 'GI Reg. No. 28 (Srikalahasti Kalamkari)',
    bannerImage: '/images/kalamkari/kalamkari_art_3.jpg',
    description: 'Authentic freehand bamboo reedwork on buffalo-milk handspun cotton, washed 21 times in the flowing Swarnamukhi River.'
  },
  {
    id: 'ayss-warli',
    traditionKey: 'warli',
    title: 'AYSS Sahyadri Tribal Guild',
    artisanOrCooperative: 'Adarsh Yuvak Sanstha (AYSS) Warli Collective',
    location: 'Dahanu & Jawhar, Palghar District, Maharashtra',
    giRegistry: 'GI Reg. No. 239 (Warli Painting)',
    bannerImage: '/images/warli/warli_art_3.jpg',
    description: 'Ancestral ritual murals and canvases crafted with soaked winter rice slurry on cow dung and geru-plastered wattle surfaces.'
  },
  {
    id: 'sewa-mithila',
    traditionKey: 'madhubani',
    title: 'SEWA Mithila Matrilineal Archives',
    artisanOrCooperative: 'SEWA Mithila Women Artisans Cooperative',
    location: 'Madhubani & Jitwarpur, Mithilanchal, Bihar',
    giRegistry: 'GI Reg. No. 37 (Madhubani / Mithila Painting)',
    bannerImage: '/images/madhubani/madhubani_art_5.jpg',
    description: 'Master women painters continuing the sacred Kohbar and Aripana traditions using soot, turmeric, and bamboo dip pens.'
  },
  {
    id: 'trifed-gond',
    traditionKey: 'gond',
    title: 'TRIFED Central Gondwana Guild',
    artisanOrCooperative: 'TRIFED Indigenous Pardhan Gond Collective',
    location: 'Patangarh & Dindori, Narmada Basin, Madhya Pradesh',
    giRegistry: 'GI Reg. No. 701 (Gond Painting of Madhya Pradesh)',
    bannerImage: '/images/gond/gond_art_1.jpg',
    description: 'Spiritual animist canvases vibrating with rhythmic micro-stippling and dots inspired by the 3-string Bana fiddle ballads.'
  },
  {
    id: 'chitrashala-phad',
    traditionKey: 'phad',
    title: 'Chitrashala Joshi Gharana Scrolls',
    artisanOrCooperative: 'Joshi Kala Kunj / Kalyan Joshi Phad Studio',
    location: 'Bhilwara & Shahpura, Mewar Region, Rajasthan',
    giRegistry: 'GI Reg. Rajasthan Phad (Handicrafts)',
    bannerImage: '/images/phad/phad_art_4.jpg',
    description: 'Consecrated 30-foot portable khadi scroll shrines painted with stone cinnabar, orpiment, and lapis lazuli for Bhopa liturgies.'
  }
];
`;

fs.writeFileSync(DATA_FILE, updatedContent, 'utf8');
console.log('Successfully updated', DATA_FILE);
