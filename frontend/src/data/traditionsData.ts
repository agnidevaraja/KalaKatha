import { TraditionData, VerifiedCollection, TraditionKey } from '../types';

export const TRADITIONS: Record<TraditionKey, TraditionData> = {
  kalamkari: {
    key: 'kalamkari',
    route: '/tradition/kalamkari',
    name: 'Srikalahasti & Machilipatnam Kalamkari',
    zone: 'South Zone • Andhra Pradesh',
    state: 'Andhra Pradesh (Srikalahasti & Coromandel Coast)',
    summary: 'Centuries-old narrative textile art drawn with split bamboo pens (Kalam) and printed with carved teak blocks, bathed 21 times in flowing river currents with natural chay root and fermented iron chemistry.',
    heroImage: '/images/kalamkari/kalpavriksha.jpg',
    giStatus: 'GI Registered (Craft No. 28)',
    cooperativeName: 'DWARAKA (Development of Weavers and Rural Artisans)',
    cooperativeUrl: 'https://dwarakaart.com',

    sacredPurpose: {
      title: 'Temple Hangings, Processional Chariots & Toranas',
      description: 'Originated during the Vijayanagara Empire as large-scale narrative cloth draperies (Vrukshas and Toranas) suspended in temple sanctums and processional chariots (rathas) for pilgrims who could not read Sanskrit scriptures.',
      details: 'Consecrated through river ablutions, treated with buffalo milk and myrobalan nut astringent, depicting episodes from the Ramayana, Mahabharata, and Puranas in sequential visual registers.'
    },
    oralHeritage: {
      title: 'Harikatha Recitations & Temple Percussion',
      instrument: 'Mridangam, Tambura & Talam',
      description: 'Artisans painted narrative scrolls while bards sang Harikatha and Purana epics in temple mandapams, rhythmically chanting episodes matching each painted panel.',
      recitationTradition: 'Oral recitation of Puranic and Ramayana slokas synchronised with the sequential narrative registers unfolding across the cotton bolt.'
    },
    materialCraft: {
      title: 'Split Bamboo Kalam, Buffalo Milk & Fermented Kasimi',
      canvasSubstrate: 'Handspun organic kora cotton steeped in myrobalan nut (kadukkai) and raw buffalo milk solution, whose natural fat prevents capillary ink bleeding.',
      tools: 'Pointed bamboo or date-palm reed (Kalam) bound with a reservoir ball of felted sheep wool; carved teak wood blocks for Machilipatnam borders.',
      pigmentsAndBinders: '21-day fermented iron rust with palm jaggery (Kasimi black), alum mordant with chay root (Oldenlandia umbellata) and madder for reds, natural indigo vat dye, and boiled pomegranate rind yellow.'
    },

    hotspotArtworkImage: '/images/kalamkari/decoder.jpg',
    hotspots: [
      {
        id: 'kalamkari-1',
        name: 'Kalpavriksha Central Trunk',
        pinX: 50,
        pinY: 58,
        title: 'Kalpavriksha (The Sinuous Tree of Life Trunk)',
        symbolism: 'Sinuous undulating trunk rendered with crosshatched scale patterning, emerging from a rocky subterranean mound.',
        cosmology: 'Serves as the axis mundi uniting the subterranean waters, mortal earth, and the divine celestial canopy of wish-fulfillment.'
      },
      {
        id: 'kalamkari-2',
        name: 'Perched Celestial Peacock',
        pinX: 61,
        pinY: 20,
        title: 'Mayur (The Perched Celestial Guardian)',
        symbolism: 'Paired crested peacocks perched high in the canopy with ornate scrolling tail feathers, sipping amrita nectar.',
        cosmology: 'The peacock embodies royal majesty, spiritual vigilance, and immortality, guarding the sacred blossoms of the wish-fulfilling tree.'
      },
      {
        id: 'kalamkari-3',
        name: 'Pushkarini (Lotus Pond at Base)',
        pinX: 50,
        pinY: 88,
        title: 'Pushkarini (The Sacred Lotus Pond of Creation)',
        symbolism: 'Crescent-shaped subterranean pool at the roots filled with blooming pink lotus blossoms, lily pads, and swimming fish.',
        cosmology: 'Represents the primordial cosmic ocean (Kshira Sagara) and spiritual womb from which all life and the sacred tree originate.'
      },
      {
        id: 'kalamkari-4',
        name: 'Ripening Pomegranate Fruit',
        pinX: 69.5,
        pinY: 37,
        title: 'Pomegranate Blossoms (Fruit of Abundance)',
        symbolism: 'Ripening pomegranate fruits with notched calyxes and exposed seed chambers hanging from serpentine floral boughs.',
        cosmology: 'Symbolizes boundless fertility, prosperity, and the fruitful synthesis of Persian palampore aesthetics with Coromandel temple art.'
      },
      {
        id: 'kalamkari-5',
        name: 'Torana Floral Border',
        pinX: 6.7,
        pinY: 49,
        title: 'Torana Seema (Protective Floral Perimeter)',
        symbolism: 'Continuous running vine border (Bel) filled with acanthus palmettes and stylized rosettes outlined in fermented kasimi black.',
        cosmology: 'Acts as a consecrated boundary holding sacred temple vibrations within the narrative scroll while repelling negative external energies.'
      }
    ],

    gallery: [
      {
        id: 'k1',
        title: 'Tree of Life with Kalpavriksha Vines',
        periodOrStyle: 'Coromandel Antique Palampore (18th–19th c.)',
        medium: 'Alum mordant, iron acetate, and natural madder dyes on myrobalan-treated cotton',
        description: 'Masterwork Palampore portraying the sacred Kalpavriksha (wish-fulfilling tree) with sprawling branches bearing multi-species blossoms, pomegranate fruits, and lotus rosettes, sheltering paired celestial birds.',
        imageUrl: '/images/kalamkari/kalpavriksha.jpg',
        palette: ['#8B0000', '#000080', '#B8860B', '#000000'],
        motifs: ['Kalpavriksha', 'Paired Celestial Birds', 'Pomegranate', 'Lotus Rosettes', 'Floral Scrollwork']
      },
      {
        id: 'k2',
        title: 'Ramayana Sabha & Celestial Procession',
        periodOrStyle: 'Srikalahasti Pen-Kalamkari (Epic Purana Narrative Style)',
        medium: 'Hand-drawn organic pigments on unbleached kora cotton, using bamboo kalam and kasimi ink',
        description: 'Expansive ceremonial banner depicting royal assemblies, courtly charioteers, and divine guardians enclosed within floral borders. Sequential narrative panels render episodes from the Ramayana in classical Srikalahasti style.',
        imageUrl: '/images/kalamkari/ramayana.jpg',
        palette: ['#8B0000', '#000080', '#B8860B', '#F5DEB3'],
        motifs: ['Ramayana Narrative Panels', 'Chariot Procession', 'Deities', 'Bel Border Friezes']
      },
      {
        id: 'k3',
        title: 'Srikalahasti Temple Devotional Hanging',
        periodOrStyle: 'Srikalahasti Pen-Kalamkari (Andhra Pradesh Living Tradition)',
        medium: 'Fermented kasimi black ink, harda astringent, and natural indigo on cotton',
        description: 'Living artisan composition painted in the traditional Srikalahasti workshop tradition, washed in the flowing waters of the Swarnamukhi River during the natural dyeing cycle.',
        imageUrl: '/images/kalamkari/srikalahasti.jpg',
        palette: ['#8B0000', '#000080', '#DAA520', '#000000'],
        motifs: ['Sacred Birds (Hamsa, Peacock)', 'Temple Deities', 'Floral Canopy', 'Running Vine Borders']
      },
      {
        id: 'k4',
        title: 'Manga Paisley & Pomegranate Scroll',
        periodOrStyle: 'Machilipatnam Block-Print (Coromandel Export Tradition)',
        medium: 'Carved teak blocks, natural dyes (chay root red, indigo blue, pomegranate yellow)',
        description: 'Repeating pattern panel featuring the iconic paisley (manga/ambi) motif intertwined with pomegranate flowers, carnations, and lotus chains, exhibiting Persian-Indian hybrid aesthetics.',
        imageUrl: '/images/kalamkari/floral.jpg',
        palette: ['#8B0000', '#000080', '#228B22', '#F5DEB3'],
        motifs: ['Paisley (Manga/Ambi)', 'Pomegranate Blossom', 'Carnation', 'Lotus Chains']
      },
      {
        id: 'k5',
        title: 'Hamsa & Peacock: The Celestial Guardians',
        periodOrStyle: 'Srikalahasti Pen-Kalamkari Masterwork',
        medium: 'Bamboo kalam with kasimi ink, alum-mordanted chay root red on organic cotton',
        description: 'Paired sacred birds, the hamsa (divine goose) and mayura (peacock), depicted on flowering branches within an ornate floral canopy, symbolizing discernment and celestial majesty.',
        imageUrl: '/images/kalamkari/birds.jpg',
        palette: ['#8B0000', '#DAA520', '#000080', '#000000'],
        motifs: ['Hamsa', 'Peacock (Mayur)', 'Parrot', 'Flowering Branches', 'Vine Borders']
      },
      {
        id: 'k6',
        title: 'Ratha Yatra: The Divine Chariot Procession',
        periodOrStyle: 'Srikalahasti Temple Narrative Border',
        medium: 'Hand-drawn on cotton using natural dyes with kasimi black contours',
        description: 'Elaborate processional frieze depicting the ceremonial chariot (ratha) with horses, elephants, musicians, and deities marching in sacred order along temple borders.',
        imageUrl: '/images/kalamkari/chariot.jpg',
        palette: ['#8B0000', '#B8860B', '#000080', '#000000'],
        motifs: ['Temple Chariots (Ratha)', 'Processional Elephants', 'War Horses', 'Musicians', 'Deities']
      }
    ],

    quiz: [
      {
        id: 1,
        question: 'Why must organic cotton in Srikalahasti Kalamkari be treated with raw buffalo milk prior to painting?',
        options: [
          'To impart a glossy white industrial sheen to the fabric that lasts through repeated washing and long use',
          'To repel desert insects and humidity while the painted cloth is stored for months between temple festivals',
          'The milk fat and natural proteins coat the fibers, preventing organic dyes from bleeding and feathering',
          'To make the cloth waterproof for temple courtyards, so that monsoon rain cannot wash the painted scenes away'
        ],
        correctIndex: 2,
        explanation: 'Buffalo milk is rich in natural fats and casein proteins that bond with the cellulose fibers, creating a smooth barrier that stops the bamboo reed ink from spreading uncontrollably.'
      },
      {
        id: 2,
        question: 'How is the traditional black outline pigment (Kasimi) formulated in Srikalahasti?',
        options: [
          'Rusted iron pieces fermented anaerobically with palm jaggery in earthenware jars for 21 days',
          'Crushed charcoal soot mixed with synthetic chemical binders and strained through fine cotton cloth',
          'Boiled pomegranate rinds blended with mustard oil and simmered in copper vessels until they thicken',
          'Imported black stone powder ground with distilled water and left to settle overnight in brass bowls'
        ],
        correctIndex: 0,
        explanation: 'Kasimi is formulated through an ancient anaerobic fermentation of iron scrap and palm jaggery (cane sugar), producing ferric acetate that turns indelible jet-black when reacting with myrobalan tannins.'
      },
      {
        id: 3,
        question: 'Which sacred motif is highlighted in this cropped view of the Srikalahasti Kalamkari textile, and what does it embody?',
        options: [
          'A court pheasant adapted from Mughal miniature painting conventions, symbolizing the wealth, leisure, and refinement of the imperial hunt',
          'Mayur (the celestial peacock guardian) perched in the Kalpavriksha branches, symbolizing divine vigilance, royal majesty, and immortality',
          'A migratory waterbird representing the monsoon flooding of the sacred Swarnamukhi river, symbolizing renewal, harvest, and abundance',
          'A mythical raptor depicted carrying offerings to Shaivite temple shrines, symbolizing devotion, sacrifice, and the journey of the soul'
        ],
        correctIndex: 1,
        explanation: 'In Srikalahasti temple hangings, paired Mayur (peacocks) with flowing tail feathers are hand-drawn in the canopy of the wish-fulfilling tree to embody spiritual vigilance and sacred immortality.',
        motifCrop: {
          imageSrc: '/images/kalamkari/decoder.jpg',
          x: 61,
          y: 20,
          zoom: 2.8
        }
      },
      {
        id: 4,
        question: 'Which natural plant root produces the deep ceremonial crimson and red hues in Kalamkari?',
        options: [
          'Beetroot extracts preserved in alcohol and brushed onto cotton that has first been soaked in cold rice water',
          'Dried red hibiscus flower powder stirred into warm buttermilk and pressed through a clean muslin cloth',
          'Red sandalwood dust dissolved in hot oil and rubbed into the cloth with a smooth river pebble',
          'Surugudu or Chay root (Oldenlandia umbellata) and Rubia cordifolia (Madder) boiled with alum mordant'
        ],
        correctIndex: 3,
        explanation: 'Natural madder root (Rubia cordifolia) and Surugudu contain alizarin that binds chemically to areas pre-treated with alum mordant during boiling water baths.'
      },
      {
        id: 5,
        question: 'Why are authentic Kalamkari textiles repeatedly washed in flowing river currents like the Swarnamukhi?',
        options: [
          'The cold water shrinks the cloth to its final garment size, so that the painted borders do not pucker or pull out of shape once it has been stitched',
          'The natural minerals, dissolved oxygen, and gentle agitation clear loose dye particles without transferring stains to non-mordanted white cloth',
          'Municipal tap water was strictly prohibited by colonial edict, and the river remained the only source that the dyers were permitted to use',
          'The river sand bleaches the cotton by abrasion, so that the finished cloth becomes bright white and the outlines fade to a softer tone'
        ],
        correctIndex: 1,
        explanation: 'Flowing river water provides natural alkalinity and continuous current, safely clearing excess unbonded dye without staining non-mordanted white areas.'
      }
    ]
  },

  warli: {
    key: 'warli',
    route: '/tradition/warli',
    name: 'Warli (Varli) Tribal Art',
    zone: 'West Zone • Maharashtra',
    state: 'Maharashtra (North Sahyadri Hills, Palghar & Thane)',
    summary: 'Prehistoric-lineage ritual mural art executed by married tribal women (Savasinis) using white rice paste on cow dung and red geru-ochre walls, expressing an animist communion with Mother Earth.',
    heroImage: '/images/warli/tarpa.jpg',
    giStatus: 'GI Reg. No. 239 (2014)',
    cooperativeName: 'AYSS (Adivasi Yuva Seva Sangh) & Warli Art Foundation',

    sacredPurpose: {
      title: 'Lagna Chawk Nuptial Sanctuaries & Fertility Murals',
      description: 'Painted directly onto the inner mud walls of the bridal hut during matrimonial ceremonies (Lagna Chawk) to enshrine the mother goddess Palghat and ensure agrarian abundance and ancestral protection.',
      details: 'Strictly the domain of married women (Savasinis) guided by the priestess (Dhavaleri). Without the completed sacred mural, a Warli wedding is ritually incomplete.'
    },
    oralHeritage: {
      title: 'Tarpa Harvest Dance & Dhavaleri Chants',
      instrument: 'The Tarpa (Sacred dried gourd & bamboo wind trumpet)',
      description: 'The hypnotic drone of the Tarpa horn guides the Archimedean spiral steps of dozens of villagers holding hands, dancing in synchrony without turning their backs to the musician.',
      recitationTradition: 'Oral matrimonial ballads detailing the creation of the universe, the vegetation spirit Hirva, and the guardian tiger spirit Waghya.'
    },
    materialCraft: {
      title: 'Geru Ochre, Cow Dung & Stone-Ground Rice Slurry',
      canvasSubstrate: 'Woven karvi reed walls plastered with alluvial clay and cow dung (shend), finished with a ferric oxide red earth (geru) wash.',
      tools: 'Masticated bamboo twigs (kamthi) or dry grass stalks chewed into fibrous capillary brush nibs; strictly geometric vocabulary of circles, triangles, and straight lines.',
      pigmentsAndBinders: 'Freshly harvested winter rice soaked overnight, crushed to a silky slurry on a stone mill (tandulache peeth), bound with water-soluble babool (Acacia nilotica) gum.'
    },

    hotspotArtworkImage: '/images/warli/decoder.jpg',
    hotspots: [
      {
        id: 'warli-1',
        name: 'Central Tarpa Musician',
        pinX: 50.5,
        pinY: 51.5,
        title: 'Tarpa Player (The Sacred Gourd Trumpet)',
        symbolism: 'The solo musician standing in the spiral vortex, blowing into a large curved reed-and-gourd horn (Tarpa).',
        cosmology: 'The voice of the Tarpa embodies the breath of life; dancers never turn their backs to the musician, honoring the source of vital rhythm.'
      },
      {
        id: 'warli-2',
        name: 'Spiral Chain of Dancers',
        pinX: 62.5,
        pinY: 52,
        title: 'The Eternal Spiral Chain of Life',
        symbolism: 'Concentric interlocking chains of men and women clasping hands, moving together in a counter-clockwise spiral without beginning or end.',
        cosmology: 'Embodies non-linear cyclical time: the eternal loop of life, death, harvest, and regeneration mirroring celestial orbits.'
      },
      {
        id: 'warli-3',
        name: 'Dual-Triangle Human Form',
        pinX: 37.5,
        pinY: 49.5,
        title: 'Purusha & Prakriti (The Cosmic Balance)',
        symbolism: 'Human figures constructed from two inverted equilateral triangles touching at the apex.',
        cosmology: 'Upper triangle represents heavenly fire and breath (Purusha); lower triangle represents earth and stability (Prakriti); their intersection is universal equilibrium.'
      },
      {
        id: 'warli-4',
        name: 'Branching Sacred Tree',
        pinX: 83.5,
        pinY: 31,
        title: 'Tree of Life (The Forest Axis Mundi)',
        symbolism: 'Sprawling sacred tree with stylized triangular foliage sheltering nesting birds, squirrels, and forest spirits.',
        cosmology: 'Connects earth to sky; sacred abode of the vegetation spirit Hirva, providing shade, shelter, and wild sustenance to tribal life.'
      },
      {
        id: 'warli-5',
        name: 'Thatched Village Hut',
        pinX: 70.5,
        pinY: 93,
        title: 'Thatched Homestead & Domestic Sanctum',
        symbolism: 'Triangular-roofed wattle mud huts flanked by winnowing baskets, grain mortars, and resting cattle.',
        cosmology: 'The consecrated human shelter carved out of the wild Sahyadri forest, where daily domestic chores are performed as sacred communion.'
      }
    ],

    gallery: [
      {
        id: 'w1',
        title: 'Lagna Chawk: The Sacred Nuptial Square',
        periodOrStyle: 'Traditional Ritual Suvasini Wedding Fresco',
        medium: 'Ground white rice paste with acacia tree resin on mud-ochre background',
        description: 'The sacred wedding square painted inside the bridal hut, enclosing the mother goddess Palghat at its center, bordered by protective saw-tooth motifs (harni) and celestial bodies.',
        imageUrl: '/images/warli/lagnachawk.jpg',
        palette: ['#8B4513', '#FFFFFF'],
        motifs: ['Lagna Chawk', 'Palghat (Mother Goddess)', 'Harni Saw-Tooth Borders', 'Celestial Markers']
      },
      {
        id: 'w2',
        title: 'Tarpa Dance: The Community Spiral of Life',
        periodOrStyle: 'Traditional Warli Mural Tradition',
        medium: 'White rice paste on red earth (geru) wall',
        description: 'Dozens of dancers hold hands in an interlocking chain encircling the central Tarpa musician in an Archimedean spiral mimicking growth spirals of nature, embodying cyclical time.',
        imageUrl: '/images/warli/tarpa.jpg',
        palette: ['#8B4513', '#FFFFFF'],
        motifs: ['Tarpa Dance Spiral', 'Tarpa Musician', 'Interlocking Human Chain', 'Dual-Triangle Figures']
      },
      {
        id: 'w3',
        title: 'Forest Life of the Sahyadri Hills',
        periodOrStyle: 'Contemporary Canvas Adaptation',
        medium: 'Natural white earth pigments and plant resin on rust-red ground',
        description: 'Expansive panorama celebrating the biodiversity of the Western Ghats, featuring hunting parties, fishing in river streams, and festive processions among sacred flora.',
        imageUrl: '/images/warli/forest.jpg',
        palette: ['#8B4513', '#FFFFFF'],
        motifs: ['Trees', 'Deer', 'Birds', 'Hunters & Fishers', 'Festive Processions']
      },
      {
        id: 'w4',
        title: 'The Harvest Cycle: Sowing to Winnowing',
        periodOrStyle: 'Traditional Warli Narrative',
        medium: 'Rice flour suspension on clay-washed wall',
        description: 'Complete agricultural narrative showing farmers harvesting golden paddy sheaves, women winnowing grains on bamboo platters, and bullock carts transporting the bountiful harvest.',
        imageUrl: '/images/warli/harvest.jpg',
        palette: ['#8B4513', '#FFFFFF'],
        motifs: ['Farming Cycle', 'Sowing & Reaping', 'Winnowing Platters', 'Bullock Carts', 'Paddy Sheaves']
      },
      {
        id: 'w5',
        title: 'Sacred Homestead: Village Life & Domestic Sanctum',
        periodOrStyle: 'Traditional Warli Domestic Narrative',
        medium: 'Rice flour paste on cow-dung and red ochre (geru) ground',
        description: 'Intricate composition depicting traditional Warli homestead life: thatched huts, women pounding grain in wooden mortars, cooking over clay chulhas, poultry, and a sprawling sacred banyan tree.',
        imageUrl: '/images/warli/homestead.jpg',
        palette: ['#8B4513', '#FFFFFF'],
        motifs: ['Thatched Huts', 'Grain Mortar & Pestle', 'Clay Chulha', 'Cattle Pen', 'Sacred Banyan Tree']
      },
      {
        id: 'w6',
        title: 'Celestial Calendar: Sun & Moon Above the Village',
        periodOrStyle: 'Traditional Warli Mural',
        medium: 'White rice paste on mud-ochre wall',
        description: 'Sun and moon depicted as celestial markers governing the ritual calendar, seasons, and agricultural timing, presiding over daily village life below in geometric stick figures.',
        imageUrl: '/images/warli/celestial.jpg',
        palette: ['#8B4513', '#FFFFFF'],
        motifs: ['Surya (Sun)', 'Chandra (Moon)', 'Stars', 'Seasonal Indicators', 'Village Encampment']
      }
    ],

    quiz: [
      {
        id: 1,
        question: 'What do the two inverted triangles forming a Warli figure represent cosmologically?',
        options: [
          'Royal thrones of Maratha rulers: the upper triangle represents the seat of the king and the lower triangle represents the council that served him',
          'Navigational compass coordinates used by coastal sailors: the upper triangle represents the open sea and the lower triangle represents the safe harbour',
          'The harmonious balance of cosmic elements: the upper triangle represents fire/sky (Purusha) and the lower triangle represents earth/water (Prakriti)',
          'Two sacred hills of the Western Ghats: the upper triangle represents the summit shrine and the lower triangle represents the valley settlement'
        ],
        correctIndex: 2,
        explanation: 'In Warli cosmology, human life is synthesized by joining two triangles: one pointing skyward (celestial energy) and one inverted toward earth (terrestrial balance).'
      },
      {
        id: 2,
        question: 'What is the "Tarpa", and why is it central to Warli life?',
        options: [
          'A ceremonial battle shield carved from teak wood, whose painted face guards the entrance of the village during harvest',
          'A clay oven used exclusively for ceremonial breads, around which families gather to cook for a wedding feast',
          'A pestle used for crushing natural dyes, whose steady beat sets the pace of work in every household',
          'A sacred wind instrument crafted from a dried bottle gourd and bamboo, whose drone guides community spiral dances'
        ],
        correctIndex: 3,
        explanation: 'The Tarpa is a trumpet fashioned from a dried gourd and bamboo reeds, played by village elders to direct collective harvest dances under open starlight.'
      },
      {
        id: 3,
        question: 'Which central motif is highlighted in this cropped detail of the Warli painting, and what role does it perform?',
        options: [
          'The Central Tarpa Musician whose wind instrument breathes the rhythm of life and guides the continuous spiral dance of the community',
          'A village headman presiding over an ancestral land settlement council, whose raised staff gives each family of the community its turn to speak',
          'A hunter blowing an animal horn to signal the start of the forest deer expedition, while the other villagers form a circle around him',
          'A warrior sounding a battle horn to rally clan defense forces, while the men and women of the village gather to protect their homes'
        ],
        correctIndex: 0,
        explanation: 'The Tarpa player stands at the vortex of the spiral dance, blowing the sacred gourd-and-bamboo trumpet; dancers never turn their backs to him, honoring the vital breath of life and community harmony.',
        motifCrop: {
          imageSrc: '/images/warli/decoder.jpg',
          x: 50.5,
          y: 51.5,
          zoom: 2.8
        }
      },
      {
        id: 4,
        question: 'Who are the "Savasini" and "Dhavaleri" in Warli ritual culture?',
        options: [
          'Professional merchant dealers who sell canvas art in urban markets and who alone hold the right to decide which paintings leave the village',
          'Venerated married women and tribal priestesses who alone hold the customary authority to execute the sacred Lagna Chawk marriage murals',
          'Musicians who play the Dholak drum during monsoon festivals and who alone know the songs that call the first rain to the rice fields',
          'Weavers who craft cotton clothing for village elders and who alone prepare the ceremonial garments worn by the couple at a marriage'
        ],
        correctIndex: 1,
        explanation: 'Only Savasini (married women with living spouses) and elderly Dhavaleri priestesses are permitted to draw the sacred marriage square (Chauk) that blesses nuptials.'
      },
      {
        id: 5,
        question: 'What natural ingredient serves as the white pigment in authentic Warli wall paintings?',
        options: [
          'Industrial titanium dioxide paste thinned with linseed oil and stored in sealed tins through the winter months',
          'Crushed chalk rocks soaked in milk and then strained through a basket of freshly cut bamboo leaves',
          'Finely soaked and stone-ground rice flour paste (Tandulache peeth) blended with water and acacia gum',
          'Bleached limestone mixed with animal fat and warmed over an open fire until it is smooth enough to paint'
        ],
        correctIndex: 2,
        explanation: 'Authentic Warli white is purely organic: soaked winter rice ground into a smooth slurry on a stone pestle and bound with babool tree resin.'
      }
    ]
  },

  madhubani: {
    key: 'madhubani',
    route: '/tradition/madhubani',
    name: 'Madhubani (Mithila) Painting',
    zone: 'East Zone • Bihar',
    state: 'Bihar (Mithilanchal: Madhubani, Darbhanga, Jitwarpur)',
    summary: 'Ancient matrilineal ritual art of northern Bihar, painted with bamboo nibs, cotton swabs, and natural pigments across distinct Bharni, Kachni, Tantrik, and Godna styles.',
    heroImage: '/images/madhubani/kohbar.jpg',
    giStatus: 'GI Reg. No. 37 (2007)',
    cooperativeName: 'Mithila Art Institute / SEWA Mithila',

    sacredPurpose: {
      title: 'Kohbar Bridal Sanctums & Aripana Floor Mandalas',
      description: 'Executed inside the bridal nuptial bedroom (Kohbar Ghar) to invoke fertility, marital harmony, and protection through the sacred lotus-bamboo axis and auspicious paired fish.',
      details: 'Originated in antiquity; rediscovered by William G. Archer after the 1934 Bihar earthquake; ritual aripan diagrams are drawn with rice paste during Madhushravani and Chhath.'
    },
    oralHeritage: {
      title: 'Maithili Nuptial Songs & Sita Geet',
      instrument: 'Dholak, Harmonium & Ektara',
      description: 'Women sing collective Maithili folk songs recounting Sita’s marriage to Lord Rama and domestic blessings while simultaneously tracing fine double-ruled outlines.',
      recitationTradition: 'Oral verses passing down botanical formulas, astrological alignments, and nuptial blessings across generations.'
    },
    materialCraft: {
      title: 'Bamboo Nibs, Kajal Soot & Bilva Leaves',
      canvasSubstrate: 'Handmade sun-cured paper treated with cow dung and multani mitti, or plastered mud walls washed with rice paste (pithar).',
      tools: 'Split bamboo twigs for line-drawing, fine matchsticks for Kachni hatching, and cotton wrapped around bamboo stalks for pigment flooding.',
      pigmentsAndBinders: 'Lampblack soot (kajal) from mustard oil flames, sindoor vermillion, turmeric rhizome yellow (haldi), bilva leaf green, Aparajita/indigo blue, and palash flower orange.'
    },

    hotspotArtworkImage: '/images/madhubani/decoder.jpg',
    hotspots: [
      {
        id: 'madhubani-1',
        name: 'Kamal (Sacred Lotus Bloom)',
        pinX: 50,
        pinY: 57,
        title: 'Kamal (The Sacred Lotus of Purity & Cosmic Womb)',
        symbolism: 'Multi-petaled radiating pink lotus blossoming in the sacred pond waters at the center of the nuptial shrine.',
        cosmology: 'The primordial womb (Garbha) and spiritual seat of divine energy; symbolizes purity, auspicious fertility, and transcendent consciousness untainted by worldly mire.'
      },
      {
        id: 'madhubani-2',
        name: 'Matsya (Paired Fish of Fertility)',
        pinX: 39,
        pinY: 51,
        title: 'Matsya (Twin Fish of Marital Prosperity & Life Flow)',
        symbolism: 'Paired swimming fish rendered with double-ruled black ink outlines, intricate crosshatched scales, and round watchful eyes.',
        cosmology: 'Matsya symbolizes fertility, abundance, auspicious procreation, and the perpetual flow of Prana (vital life force) within the domestic sanctum.'
      },
      {
        id: 'madhubani-3',
        name: 'Bans (Sacred Bamboo Stalks)',
        pinX: 78,
        pinY: 42,
        title: 'Bans (The Sacred Bamboo Pillar of Lineage)',
        symbolism: 'Tall vertical bamboo stalks segmented by dark ring-nodes, crowned with spreading linear foliage reaching to the heavens.',
        cosmology: 'Represents the male ancestral principle (Vamsha/lineage), unbending moral strength, and the continuous prosperity of future generations.'
      },
      {
        id: 'madhubani-4',
        name: 'Mayur (Peacock Guardian)',
        pinX: 22,
        pinY: 76,
        title: 'Mayur (The Guardian Peacock of Monsoon & Love)',
        symbolism: 'Proud crested peacock standing with an elaborate fanned tail and fine crosshatched feather filigree.',
        cosmology: 'Rain herald and romantic sentinel; symbolizes courtship, marital affection, and divine vigilance guarding the nuptial chamber.'
      },
      {
        id: 'madhubani-5',
        name: 'Kachni Framing Borders',
        pinX: 6.7,
        pinY: 50,
        title: 'Kachni Linework & Sacred Perimeter Borders',
        symbolism: 'Concentric geometric bands of sawtooth triangles, fine hatched grid checks, and undulating floral creepers outlined in double-ruling.',
        cosmology: 'Embodies horror vacui: sealing every void in sacred geometric weave to ward off negative omens and preserve spiritual harmony.'
      }
    ],

    gallery: [
      {
        id: 'm1',
        title: 'Kohbar: The Sacred Nuptial Chamber',
        periodOrStyle: 'Bharni (filled-colour) Ritual Tradition',
        medium: 'Lampblack, vermillion, turmeric, indigo, and rice powder on mud-plastered wall',
        description: 'Sacred wedding sanctum diagram featuring the sacred lotus stalk (Kamaldah), paired fish (Matsya), bamboo grove (Bans), seven auspicious signs, swimming fish, and divine protectors.',
        imageUrl: '/images/madhubani/kohbar.jpg',
        palette: ['#CC3333', '#223366', '#FFD700', '#111111'],
        motifs: ['Kamal (Lotus)', 'Bans (Bamboo)', 'Matsya (Paired Fish)', 'Surya (Sun)', 'Divine Protectors']
      },
      {
        id: 'm2',
        title: 'Matsya: Twin Fish of Marital Prosperity',
        periodOrStyle: 'Kachni (line-work) Style',
        medium: 'Bamboo stylus and iron gall ink on aged sun-dried handmade paper',
        description: 'Intricate monochrome or duo-tone composition depicting dual swimming fish representing fertility, prosperity, and cosmic life waters, rendered in fine Kachni crosshatching.',
        imageUrl: '/images/madhubani/matsya.jpg',
        palette: ['#111111', '#DD3333', '#F5F5DC'],
        motifs: ['Matsya (Paired Fish)', 'Lotus Borders', 'Geometric Kachni Hatching', 'Prana Waters']
      },
      {
        id: 'm3',
        title: 'Surya Devta: The Radiant Sun God of Chhath',
        periodOrStyle: 'Bharni (filled-colour) Iconography',
        medium: 'Lampblack, bilva leaf extract, natural madder, and vermillion on handmade paper',
        description: 'The blazing solar deity worshipped during the Chhath festival, depicted as a radiant circular disk with flame petals, moustache, and vermillion mark, flanked by sacred peacocks.',
        imageUrl: '/images/madhubani/surya.jpg',
        palette: ['#D94A38', '#F2A900', '#FFD700', '#111111'],
        motifs: ['Surya Devta', 'Flame Petals', 'Peacocks', 'Lotus Blossoms']
      },
      {
        id: 'm4',
        title: 'Tree of Life & Birds of Mithilanchal',
        periodOrStyle: 'Bharni (filled-colour) Style',
        medium: 'Mineral pigments and vegetable gum on hand-pressed paper',
        description: 'Magnificent sacred tree sheltering parakeets, songbirds, and floral garlands, rendered with bold mineral contours and warm earthen tones, symbolizing cosmic unity.',
        imageUrl: '/images/madhubani/kalpavriksha.jpg',
        palette: ['#2E8B57', '#B22222', '#FFD700', '#111111'],
        motifs: ['Kalpavriksha (Tree of Life)', 'Parakeets', 'Songbirds', 'Floral Garlands', 'Leafy Borders']
      },
      {
        id: 'm5',
        title: 'Mayur: The Dancing Peacock Sentinel',
        periodOrStyle: 'Bharni / Kachni Hybrid Style',
        medium: 'Organic indigo, soot, and marigold dye on coarse tussar fabric',
        description: 'Twin dancing peacocks intertwined with flowering creepers, showcasing double-contour linework and stippled feather textures as rain heralds and romantic sentinels.',
        imageUrl: '/images/madhubani/mayur.jpg',
        palette: ['#191970', '#228B22', '#FFD700', '#111111'],
        motifs: ['Mayur (Peacock Pair)', 'Flowering Creepers', 'Rain Clouds', 'Border Friezes']
      },
      {
        id: 'm6',
        title: 'Radha Krishna Rasleela in Kadamba Grove',
        periodOrStyle: 'Bharni (filled-colour) Masterwork',
        medium: 'Nib-drawn soot lines with filled natural pigment fields',
        description: 'The divine couple surrounded by singing gopis under blooming kadamba branches, framed by geometric and leafy border ribbons, depicting eternal divine romance.',
        imageUrl: '/images/madhubani/krishna.jpg',
        palette: ['#223366', '#CC3333', '#FFD700', '#111111'],
        motifs: ['Radha & Krishna', 'Gopis', 'Kadamba Tree', 'Lotus Grove', 'Floral Ribbons']
      }
    ],

    quiz: [
      {
        id: 1,
        question: 'What is the stylistic distinction between "Kachni" and "Bharni" styles in Madhubani art?',
        options: [
          'Kachni uses synthetic acrylics brought from the city, whereas Bharni uses clay minerals gathered from the nearby riverbanks',
          'Kachni is painted by men during the harvest months, whereas Bharni is painted by children as they learn to hold a brush',
          'Kachni is painted on wood for temple doors and shrines, whereas Bharni is painted on silk for garments',
          'Kachni relies exclusively on delicate parallel cross-hatching linework, whereas Bharni utilizes bold, solid color fills'
        ],
        correctIndex: 3,
        explanation: 'Kachni (meaning line) relies on fine monochromatic hatching with bamboo nibs, while Bharni (meaning filling) employs vibrant solid washes of natural pigments.'
      },
      {
        id: 2,
        question: 'In the sacred "Kohbar" marriage painting, what do the central lotus and bamboo stalk signify?',
        options: [
          'The lotus represents feminine fertility and purity, while the bamboo stalk represents masculine vitality and unbroken lineage continuity',
          'The lotus represents victory in royal territorial warfare, while the bamboo stalk represents the tall spears carried by the defending army',
          'The lotus represents the pond on a simple map of the village, while the bamboo stalk represents the edge of the agricultural fields',
          'The lotus represents the full moon on a painted calendar, while the bamboo stalk is used to track the dates of coming lunar eclipses'
        ],
        correctIndex: 0,
        explanation: 'The lotus and bamboo are the twin generative pillars of Mithila matrimonial art, invoking marital prosperity and flourishing generations.'
      },
      {
        id: 3,
        question: 'Which auspicious motif is displayed in this cropped section of the Mithila Kohbar painting, and what does it symbolize?',
        options: [
          'Garuda birds depicted with double outlines to shield the nuptial room from aerial demons, symbolizing courage, protection, and the power of the open sky',
          'River serpents painted to invoke seasonal rainfall across the northern plains of Bihar, symbolizing fertile soil, good harvests, and the turning of the year',
          'Matsya (paired swimming fish) rendered with double lines and fine Kachni hatching, symbolizing fertility, abundance, and the flow of life force (Prana)',
          'Decorative river carp introduced during colonial-era aquatic documentation, symbolizing scientific study, river trade, and the wealth of landowners'
        ],
        correctIndex: 2,
        explanation: 'In Mithila matrimonial art, Matsya (twin fish) swimming in the sacred waters signify fertility, marital harmony, and the uninterrupted flow of Prana (vital life energy).',
        motifCrop: {
          imageSrc: '/images/madhubani/decoder.jpg',
          x: 39,
          y: 51,
          zoom: 2.8
        }
      },
      {
        id: 4,
        question: 'How is the traditional yellow pigment ("Peori" or "Haldi") prepared in Mithila villages?',
        options: [
          'Imported synthetic sulfur powder mixed with gasoline and left to settle for several days',
          'Freshly ground Curcuma longa (turmeric) rhizomes blended with milk or acacia resin',
          'Crushed yellow butterfly wings blended with honey and dried slowly in the summer shade',
          'Ground sandstone mixed with kerosene and warmed over a lamp until it darkens'
        ],
        correctIndex: 1,
        explanation: 'Turmeric root is peeled, stone-ground, and steeped in water or milk with acacia gum, producing an auspicious warm yellow.'
      },
      {
        id: 5,
        question: 'What is "Aripana" in the cultural landscape of Mithilanchal?',
        options: [
          'A ceremonial clay cooking vessel shaped by hand and decorated with coloured thread, used to prepare offerings for the new moon',
          'A handwoven cotton sari worn exclusively by brides, dyed with turmeric and folded with flowers on the evening before the wedding',
          'A musical instrument played during harvest dances, made from a hollow gourd and decorated with rows of small flowers',
          'Sacred geometric floor paintings drawn with ground rice paste (Pithar) using fingertips during festive vows and solar pujas'
        ],
        correctIndex: 3,
        explanation: 'Aripana are sacred threshold floor diagrams made with soaked rice paste applied directly with fingertips to purify courtyards.'
      }
    ]
  },

  gond: {
    key: 'gond',
    route: '/tradition/gond',
    name: 'Gond (Pardhan Gond) Tribal Art',
    zone: 'Central Zone • Madhya Pradesh',
    state: 'Madhya Pradesh (Dindori, Mandla, Patangarh)',
    summary: 'Vibrant animist paintings composed of vibrating micro-dots, dashes, and seed-stippling by hereditary Pardhan Gond bards, transforming folklore into luminous sacred trees of life.',
    heroImage: '/images/gond/mahua.jpg',
    giStatus: 'GI Reg. No. 701 (2023)',
    cooperativeName: 'TRIFED Central Gondwana Guild / Bharat Bhavan',
    cooperativeUrl: 'https://tribesindia.com',

    sacredPurpose: {
      title: 'Digna Wall Reliefs & Animist Cosmograms',
      description: 'Evolved from ancient Digna geometric patterns painted on earthen mud walls and hearths to invite protective forest deities (Bara Dev) and ancestral spirits into the homestead.',
      details: 'Transformed into contemporary canvas masterworks in 1981 by pioneer Jangarh Singh Shyam at Bharat Bhavan Bhopal, originating the internationally celebrated Jangarh Kalam.'
    },
    oralHeritage: {
      title: 'Bana Ballads & Pardhan Clan Genealogies',
      instrument: 'The Bana (3-string bowed horsehair fiddle)',
      description: 'Pardhan bards wander between clan households singing sacred genealogies of their patrons (Mukhia), accompanying stories with rhythmic bowed notes of the Bana.',
      recitationTradition: 'Oral epics recounting the creation of the sacred Mahua tree, the flight of the winged elephant, and the divine music of Lord Lingo.'
    },
    materialCraft: {
      title: 'Chui Clay, Laterite Soil & Seed-Stippling',
      canvasSubstrate: 'Traditionally mud and cow dung walls; translated to textured khadi canvas and acid-free archival sheets.',
      tools: 'Fine squirrel hair brushes, sharpened neem sticks, and micro-nib quills for rhythmic infill work.',
      pigmentsAndBinders: 'White Chui Mitti (local kaolin clay), yellow Pili Mitti (Ramraj ochre), iron-rich laterite red soil, charcoal soot, and plant sap bound with Mahua tree gum.'
    },

    hotspotArtworkImage: '/images/gond/decoder.jpg',
    hotspots: [
      {
        id: 'gond-1',
        name: 'Bara Dev Tiger Head',
        pinX: 15,
        pinY: 65,
        title: 'Bara Dev (Supreme Forest Deity in Feline Form)',
        symbolism: 'Open-jawed tiger head with watchful almond eye, erect ears, and assertive profile gazing westward.',
        cosmology: 'Bara Dev is the supreme guardian-deity of the Gond cosmos, manifesting as the apex predator who maintains balance across the Satpura forests.'
      },
      {
        id: 'gond-2',
        name: 'Striped Flanks & Line-Hatching',
        pinX: 47,
        pinY: 72,
        title: 'Bana Dhwani (Visual Rhythm & Digna Line-Hatching)',
        symbolism: 'Repetitive black curving stripes filled with micro-linear hatching across the warm terracotta-orange coat.',
        cosmology: 'Translates the acoustic drone and rhythmic bowing of the Pardhan bard’s Bana fiddle into visual texture, preserving clan identity.'
      },
      {
        id: 'gond-3',
        name: 'Sacred Tree Trunk',
        pinX: 47,
        pinY: 42,
        title: 'Sacred Forest Tree (The Cosmic Axis Mundi)',
        symbolism: 'Towering segmented trunk rooted in the earth, its branches spreading upward to support the celestial canopy.',
        cosmology: 'The axis mundi linking Patal (underworld), Dharti (mortal earth), and Akash (heavens); provides cosmic shelter for all creatures.'
      },
      {
        id: 'gond-4',
        name: 'Perched Songbird (Chirindi)',
        pinX: 62,
        pinY: 28,
        title: 'Chirindi (The Ancestral Messenger Bird)',
        symbolism: 'Bright yellow songbird with indigo wing and hatched feathers resting quietly upon the flowering tree bough.',
        cosmology: 'Birds are sacred totems and messengers in Gond belief, carrying prayers from mortals to ancestral spirits (Purvaja) and announcing dawn.'
      },
      {
        id: 'gond-5',
        name: 'Grounded Paws & Roots',
        pinX: 22,
        pinY: 87,
        title: 'Grounded Claws & Deep Roots (Sacred Earth Harmony)',
        symbolism: 'Sharp hooked claws and flared root anchors grasping the primordial earth without artificial pedestals.',
        cosmology: 'Signifies deep ecological rootedness: the Gond animist bond between the creature, the soil of the forest floor, and the spirit world.'
      }
    ],

    gallery: [
      {
        id: 'g1',
        title: 'The Mahua: Sacred Tree of Life & Forest Spirits',
        periodOrStyle: 'Pardhan Gond Sacred Forest Series / Jangarh Kalam',
        medium: 'Acrylic and natural earth colors on canvas with fine seed-stippling',
        description: 'Vibrant Pardhan Gond composition depicting the sacred Mahua tree sheltering forest spirits, mythical birds, and ancestral totems, with intricate seed-stippling.',
        imageUrl: '/images/gond/mahua.jpg',
        palette: ['#228B22', '#FF4500', '#000000', '#FFFFFF'],
        motifs: ['Mahua Tree', 'Birds (Parrot, Hornbill)', 'Forest Spirits', 'Seed-Stipple Hatching']
      },
      {
        id: 'g2',
        title: 'Bara Dev: The Tiger Guardian of the Satpura Range',
        periodOrStyle: 'Jangarh Kalam / Jangarh Singh Shyam School of Art',
        medium: 'Natural mineral clays, soot, and gum on textured handmade sheet',
        description: 'The forest deity (Bara Dev) in feline form, surrounded by deer and protective forest spirits, rendered with signature Gond wavy hatching patterns filling the body.',
        imageUrl: '/images/gond/baradev.jpg',
        palette: ['#FF8C00', '#000000', '#FFFFFF', '#8B0000'],
        motifs: ['Tiger (Bara Dev)', 'Deer', 'Forest Spirits', 'Seed-Stipple Hatching', 'Trees']
      },
      {
        id: 'g3',
        title: 'Mayur: The Monsoon Peacock in Full Display',
        periodOrStyle: 'Pardhan Gond / Jangarh Kalam',
        medium: 'Fine squirrel-hair brushwork with organic earth pigments on primed khadi sheet',
        description: 'Masterwork portraying the peacock in full rain-dance display, its elaborate tail feathers filled with intricate dot-dash patterns heralding the monsoon.',
        imageUrl: '/images/gond/mayur.jpg',
        palette: ['#4169E1', '#32CD32', '#000000', '#FFFFFF'],
        motifs: ['Peacock (Mayur)', 'Tail Feathers with Seed-Stipple', 'Rain Clouds', 'Flowering Branches']
      },
      {
        id: 'g4',
        title: 'The Banyan: Cosmic Shelter of Ancestral Birds',
        periodOrStyle: 'Pardhan Gond Sacred Forest Series',
        medium: 'Acrylic and natural earth colors on canvas',
        description: 'Ancient banyan tree sheltering roosters, hornbills, and parrots, messengers of dawn and totemic ancestors, each bird filled with distinct species-specific stipple patterns.',
        imageUrl: '/images/gond/banyan.jpg',
        palette: ['#8B4513', '#228B22', '#000000', '#FFFFFF'],
        motifs: ['Banyan Tree', 'Rooster', 'Hornbill', 'Parrot', 'Seed-Stipple Hatching']
      },
      {
        id: 'g5',
        title: 'Sacred Tree & Songbirds: Masterwork by Durgabai Vyam',
        periodOrStyle: 'Contemporary Pardhan Gond / Durgabai Vyam School',
        medium: 'Acrylic and organic mineral pigments on paper with fine line-dot hatching',
        description: 'Celebrated authentic composition by Padma Shri Durgabai Vyam depicting a vibrant sacred tree with emerald trunk, orange floral rosettes, and six black songbirds perched on branches.',
        imageUrl: '/images/gond/songbirds.jpg',
        palette: ['#806020', '#206020', '#E08020', '#111111'],
        motifs: ['Sacred Flowering Tree', 'Six Songbirds', 'Floral Rosettes', 'Line-and-Dot Hatching']
      },
      {
        id: 'g6',
        title: 'The Night Life of Trees: Forest After Dark',
        periodOrStyle: 'Contemporary Pardhan Gond / Book Illustration Tradition',
        medium: 'Silk-screened or hand-painted ink on handmade paper',
        description: 'Inspired by the celebrated book by Bhajju Shyam and Durga Bai Vyam. Trees come alive after nightfall: owls emerge, serpents coil, and fireflies illuminate the seed-stippled canopy.',
        imageUrl: '/images/gond/night.jpg',
        palette: ['#191970', '#FFFFFF', '#FFFF00'],
        motifs: ['Night Trees', 'Owls', 'Serpents', 'Fireflies', 'Cosmic Stippling']
      }
    ],

    quiz: [
      {
        id: 1,
        question: 'Who was Jangarh Singh Shyam, and what was his monumental contribution to Gond art?',
        options: [
          'A visionary Pardhan artist who translated sacred Digna mud murals to paper and canvas, founding the globally recognized Jangarh Kalam school',
          'A royal courtier who cataloged paintings for British collectors, assembling the first printed register of village murals from across central India',
          'A ceramic sculptor who invented electric pottery kilns, allowing Gond potters to fire large painted vessels for museums and distant city galleries',
          'A poet who translated the Rigveda into the Gondi language, inspiring painters to illustrate its hymns on the walls of village schools'
        ],
        correctIndex: 0,
        explanation: 'Jangarh Singh Shyam (1962–2001) pioneered modern Gond art at Bharat Bhavan Bhopal, creating the distinctive school known as Jangarh Kalam.'
      },
      {
        id: 2,
        question: 'What is the "Bana", and how is it related to the visual patterns in Gond art?',
        options: [
          'A type of woven bamboo hat worn by farmers; the criss-cross weave of its brim is copied by the artists as the grid that fills every animal (bands, squares, knots)',
          'A natural red berry used for coloring lips; its juice is pressed onto the paper by the artists to make the round stamps in each picture (rings, spots, seeds)',
          'A stone mortar used for grinding spices; the circular marks left by its pestle are repeated by the artists as background patterns (spirals, wheels, ripples)',
          'A 3-string bowed fiddle played by Pardhan bards; the rhythmic cadences of its songs directly inspire the artists signature infill patterns (dots, dashes, curves)'
        ],
        correctIndex: 3,
        explanation: 'The Bana is the sacred sacred instrument of Pardhan bards; artists describe their stippling and dotting as visually playing the music of the Bana onto paper.'
      },
      {
        id: 3,
        question: 'Which sacred forest entity is depicted in this cropped view of the Gond painting, and what does it represent in tribal belief?',
        options: [
          'A predatory beast painted as a cautionary warning for village travelers who cross the Satpura woodland alone after the last evening meal',
          'A royal hunting emblem commissioned by regional Gondwana chieftains to record the number of animals taken in each winter season',
          'Bara Dev manifested in feline form as the supreme forest guardian who maintains the ecological equilibrium of the Satpura woodland',
          'A decorative village guardian figure devoid of animist spiritual meaning, added by painters only to balance the shape of the tree'
        ],
        correctIndex: 2,
        explanation: 'In Gond animist cosmology, Bara Dev is the supreme forest deity who manifests as the tiger, the apex guardian who preserves ecological equilibrium across the wilderness.',
        motifCrop: {
          imageSrc: '/images/gond/decoder.jpg',
          x: 23,
          y: 64,
          zoom: 2.8
        }
      },
      {
        id: 4,
        question: 'What concept does the Barasingha deer transforming into a tree symbolize in Gond philosophy?',
        options: [
          'Animist continuity: the understanding that all life forms (trees, animals, humans, water) share a single unified soul (Jeeva)',
          'A camouflage tactic used during tiger hunts: the understanding that hunters could hide behind branches tied to the antlers of a deer',
          'An ancient military crest of Gondwana kings: the belief that an army marching under the deer and the tree could never be defeated',
          'A lunar calendar tracking deer migration: the practice of adding one new branch to the antlers for every full moon'
        ],
        correctIndex: 0,
        explanation: 'Gond art reflects animism, where species boundaries dissolve; an animal’s antlers naturally bloom into tree branches because both are manifestations of sacred nature.'
      },
      {
        id: 5,
        question: 'What was the ancestral domestic precursor to modern Gond canvas painting?',
        options: [
          'Embroidery: floral patterns stitched with coloured thread on wool blankets to keep families warm in desert winters',
          'Wood carving: narrative panels cut into temple doorways to welcome pilgrims who arrived for the festivals',
          'Metal casting: decorated hunting spears poured in clay moulds to honour the elders who led the forest expeditions',
          'Digna: geometric patterns rendered with red clay and white chui on mud walls and hearths to ward off negativity'
        ],
        correctIndex: 3,
        explanation: 'Long before painting on paper, Gond women painted geometric Digna patterns on the earthen walls and cooking stoves of their village homes.'
      }
    ]
  },

  phad: {
    key: 'phad',
    route: '/tradition/phad',
    name: 'Phad (Scroll Painting) of Rajasthan',
    zone: 'North Zone • Rajasthan',
    state: 'Rajasthan (Bhilwara district, Shahpura)',
    summary: 'Consecrated 15-to-30-foot portable khadi scroll shrines painted by the Joshi family of Shahpura, unfurled at night by itinerant Bhopa priest-singers to perform epic ballads with the Rawanhattha fiddle.',
    heroImage: '/images/phad/bhopa.jpg',
    giStatus: 'GI Reg. No. 132 (2010)',
    cooperativeName: 'Chitrashala / Joshi Kala Kunj (Kalyan Joshi Studio)',
    cooperativeUrl: 'https://kalyanjoshi.com',

    sacredPurpose: {
      title: 'Consecrated Traveling Shrines (Chal-Mandir)',
      description: 'Functions as a consecrated portable temple carried by Bhopa-Bhopi pastoral minstrels across the Thar Desert to cure cattle epidemics and fulfill village vows.',
      details: 'Consecrated through the ritual of Aankh Kholna (Opening of the Deity’s Eyes); when faded with age, the scroll is ritually cooled (Thandi Karna) in holy lake Pushkar.'
    },
    oralHeritage: {
      title: 'Phad Vachan Liturgy & Rawanhattha Fiddle',
      instrument: 'Rawanhattha (Bowed spiked coconut fiddle with jingle bells)',
      description: 'The Bhopa sings and plays the Rawanhattha while his wife, the Bhopi, illuminates each narrative episode on the scroll with a brass oil lamp (diya) through the desert night.',
      recitationTradition: 'Nocturnal pastoral liturgy reciting the 52 battles of folk-hero Pabuji and the life-cycle of deity Devnarayan from dusk till dawn.'
    },
    materialCraft: {
      title: 'Handspun Khaddar, Wheat Starch & Stone Minerals',
      canvasSubstrate: 'Coarse handspun khadi cotton soaked in boiled wheat starch (kalp) and burnished smooth with an agate or cowrie shell Mohra stone.',
      tools: 'Fine squirrel tail and camel hair brushes set in bamboo handles; multi-stage "panna" outline sequence from yellow to red-brown to black.',
      pigmentsAndBinders: 'Natural stone minerals: cinnabar (hinglu red), orpiment (hartal yellow), terre verte (ramraj green), red ochre (geru), and lampblack (kajal) bound with babool tree gum.'
    },

    hotspotArtworkImage: '/images/phad/decoder.jpg',
    hotspots: [
      {
        id: 'phad-1',
        name: 'Pabuji Rathore Charging',
        pinX: 61,
        pinY: 42,
        title: 'Pabuji Rathore (The Folk-Hero Deity)',
        symbolism: 'Central hero-deity depicted larger than all surrounding figures in royal armor and Rajput turban, thrusting his sacred lance forward.',
        cosmology: 'Reified 14th-century folk deity of the Thar Desert, worshipped by Rebari pastoralists as the protector of cattle herds, oath-keeper, and defender of dharma.'
      },
      {
        id: 'phad-2',
        name: 'Kesar Kalmi Black Mare',
        pinX: 58,
        pinY: 56,
        title: 'Kesar Kalmi (The Legendary Black Mare)',
        symbolism: 'Pabuji’s mythic jet-black steed with flaring mane, curved ears, ceremonial tassels, and galloping hooves, gifted by the holy woman Deval Charani.',
        cosmology: 'Symbol of divine loyalty, unearthly speed, and self-sacrifice; her neighing announced battle to protect the pastoralists\' sacred cattle.'
      },
      {
        id: 'phad-3',
        name: 'Jindrav Khinchi on Brown Steed',
        pinX: 35,
        pinY: 44,
        title: 'The Clash of Dharma (Pabuji vs. Jindrav Khinchi)',
        symbolism: 'Fully armored antagonist on his brown warhorse with raised curved talwar sword clashing against Pabuji\'s lance.',
        cosmology: 'Embodies the historic and karmic conflict over the stolen cattle of the Charani community; the pivotal battle recorded in the Phad scroll.'
      },
      {
        id: 'phad-4',
        name: 'Rebari Camel Cavalry',
        pinX: 83,
        pinY: 68,
        title: 'Rebari Camel Cavalry & Desert Retinue',
        symbolism: 'Desert camels with ornamental bridles and saddles bearing Rajput scouts and warriors equipped with dhal shields.',
        cosmology: 'Represents the desert ecology of the Thar and the nomadic Rebari pastoralists who commissioned the Bhopa bards to recite Pabuji\'s glory.'
      },
      {
        id: 'phad-5',
        name: 'Celestial Deities in Clouds',
        pinX: 50,
        pinY: 15,
        title: 'Sacred Standards & Celestial Observers',
        symbolism: 'Four-armed blue deity accompanied by celestial apsaras and sacred kettle drums (nagada) looking down from cloud chariots.',
        cosmology: 'Signifies heavenly sanction and cosmic witness of the hero\'s ultimate sacrifice (Veer Gati) on the consecrated battlefield.'
      }
    ],

    gallery: [
      {
        id: 'p1',
        title: 'The Epic Saga of Pabuji: Narrative Registers & Royal Durbar',
        periodOrStyle: 'Traditional Phad Scroll Narrative (Bhilwara Joshi School)',
        medium: 'Natural stone mineral pigments (kesariya, peori, geru, ramraj, kajal) on starch-treated cotton cloth',
        description: 'Multi-tiered Phad narrative composition depicting the heroic saga of Pabuji: arched palace pavilions, Pabuji under royal chhatri, Deval Charani on camel, swings, and floral vine borders.',
        imageUrl: '/images/phad/durbar.jpg',
        palette: ['#E02000', '#A08020', '#606040', '#111111'],
        motifs: ['Pabuji under Royal Chhatri', 'Jharokha Pavilions', 'Deval Charani on Camel', 'Shehnai Musicians', 'Floral Vine Border']
      },
      {
        id: 'p2',
        title: 'The Great Battle: Pabuji vs. Jindrav Khinchi',
        periodOrStyle: 'Traditional Phad Scroll Narrative',
        medium: 'Natural mineral stone pigments on hand-woven khaddar cloth',
        description: 'Dynamic battle scene depicting Pabuji mounted on his black steed charging with a raised lance against Jindrav Khinchi, surrounded by camel cavalry, clashing warriors, and celestial deities.',
        imageUrl: '/images/phad/battle.jpg',
        palette: ['#404020', '#604020', '#804020', '#111111'],
        motifs: ['Pabuji with Lance', 'Jindrav Khinchi with Shield', 'Camel Cavalry', 'Battle Standards', 'Celestial Deities']
      },
      {
        id: 'p3',
        title: 'Kesar Kalmi: The Legendary Black Mare in Royal Retinue',
        periodOrStyle: 'Traditional Phad Scroll Detail',
        medium: 'Mineral pigments on khaddar cloth',
        description: 'The iconic black mare Kesar Kalmi galloping with flaring mane, bearing folk-hero Pabuji holding twin pennants and lance, surrounded by his loyal equestrian retinue and musicians.',
        imageUrl: '/images/phad/mare.jpg',
        palette: ['#804020', '#A02020', '#806020', '#111111'],
        motifs: ['Kesar Kalmi (Black Mare)', 'Pabuji with Lance', 'Royal Pennants', 'Dhol Musicians', 'Scalloped Arches']
      },
      {
        id: 'p4',
        title: 'Royal Procession: The Ceremonial Elephant & Red Stallion (Sawari)',
        periodOrStyle: 'Traditional Phad Scroll Detail (Bhilwara Joshi School)',
        medium: 'Natural stone mineral pigments with gum arabic on starch-treated cotton',
        description: 'Vibrant ceremonial composition depicting a grand sawari: a caparisoned ceremonial elephant carrying noble dignitaries in a gold howdah, escorted by an equestrian warrior on a red stallion.',
        imageUrl: '/images/phad/elephant_sawari.jpg',
        palette: ['#800000', '#600000', '#E0E0E0', '#C0C0C0', '#111111'],
        motifs: ['Royal Elephant with Howdah', 'Equestrian Warrior on Red Stallion', 'Flywhisk Attendant', 'Floral Border']
      },
      {
        id: 'p5',
        title: 'Devnarayan Ki Phad: Enthroned on Cosmic Lotus',
        periodOrStyle: 'Devnarayan Phad Tradition (Sacred Gurjar Lineage)',
        medium: 'Mineral pigments on hand-woven khaddar',
        description: 'Devnarayan, revered incarnation of Lord Vishnu and guardian deity of the Gurjar community, seated upon a blooming cosmic lotus under the multi-headed serpent canopy, flanked by his five warrior brothers.',
        imageUrl: '/images/phad/devnarayan.jpg',
        palette: ['#804020', '#806020', '#604020', '#111111'],
        motifs: ['Devnarayan', 'Cosmic Lotus Throne', 'Five-Headed Serpent Canopy', 'Five Bagrawat Brothers', 'Kamadhenu Cows']
      },
      {
        id: 'p6',
        title: 'The Living Portable Temple: Unfurled Pabuji Scroll',
        periodOrStyle: 'Traditional Phad Scroll Masterwork',
        medium: 'Stone-ground mineral pigments (kesariya, ramraj, geru, peori) with gum arabic on starch-treated hand-woven khaddar cloth',
        description: 'Complete panoramic view of the 15-foot sacred painted cloth scroll (phad), unfurled in its ritual entirety, mapping the complete cosmic and martial journey of folk-hero deity Pabuji.',
        imageUrl: '/images/phad/bhopa.jpg',
        palette: ['#A0A080', '#A08060', '#808060', '#C0A080'],
        motifs: ['Full Narrative Panorama', 'Cosmic Registers', 'Royal Durbar', 'Equestrian Retinues', 'Battlefields']
      }
    ],

    quiz: [
      {
        id: 1,
        question: 'What is the sacred ritual of "Aankh Kholna" (Opening of the Eyes) in Phad scroll making?',
        options: [
          'The opening ceremonial act where the master painter sprinkles the canvas with blessed holy water, preparing the bare cloth to receive its first coat of colour',
          'The final ceremonial act where the master painter paints the pupils of the deity’s eyes, consecrating the cloth from an illustration into a living shrine',
          'The night prayer where the master painter sits beside the grinding stone, asking for steady hands before the cinnabar mineral pigments are mixed',
          'The first public viewing where the master painter unrolls the scroll in front of royal patrons, receiving payment and a new turban once they approve'
        ],
        correctIndex: 1,
        explanation: 'Before the eyes are painted, the scroll is merely cloth and paint; painting the pupils breathes divine life into the deity, after which it must be treated with religious sanctity.'
      },
      {
        id: 2,
        question: 'Who performs the nocturnal liturgical storytelling ("Phad Vachan") of Pabuji?',
        options: [
          'Court dancers in royal palaces, who perform each episode with masks and bells, accompanied by drummers and a line of torch-bearers in the courtyard',
          'Temple priests during morning aarti, who recite the verses in Sanskrit from a raised platform, accompanied by conch shells and a row of bronze bells',
          'Itinerant Bhopa (priest-singer) and Bhopi (priestess) from the Rebari and pastoral communities, accompanied by the Rawanhattha fiddle and oil lamp',
          'Academic folklorists at state universities, who read the epic from printed editions, accompanied by recorded music and a projector'
        ],
        correctIndex: 2,
        explanation: 'The Bhopa sings and plays the Rawanhattha while his wife, the Bhopi, illuminates each narrative episode with a brass oil lamp before village devotees.'
      },
      {
        id: 3,
        question: 'Which revered narrative motif is shown in this cropped view of the Phad scroll, and what is its significance in the epic?',
        options: [
          'Kesar Kalmi, Pabuji’s mythic black mare whose unearthly neigh alerted him to defend the pastoralists’ sacred cattle herds',
          'A royal warhorse seized from rival rulers during a cavalry battle, kept afterwards as proof of the victory in the palace stables',
          'A desert pack-mare carrying supplies for the Rebari nomadic migration, honoured for finding water on the long summer route',
          'A sacrificial horse consecrated during a Vedic royal coronation rite, released to wander freely before the king was crowned'
        ],
        correctIndex: 0,
        explanation: 'Kesar Kalmi is Pabuji’s legendary jet-black mare gifted by the holy priestess Deval Charani; her neighing announced the raid on community cattle and summoned Pabuji to fulfill his sacred vow of protection.',
        motifCrop: {
          imageSrc: '/images/phad/decoder.jpg',
          x: 58,
          y: 56,
          zoom: 2.8
        }
      },
      {
        id: 4,
        question: 'What traditional musical instrument is played during the recitation of Pabuji Ki Phad?',
        options: [
          'Sitar: a long-necked plucked lute made of a seasoned gourd, wooden neck, and metal strings with movable frets along its whole length',
          'Shehnai: a wooden wind instrument made of a conical tube, double reed, and flared metal bell with finger holes along its front',
          'Tabla pair: two small hand drums made of a wooden shell, metal bowl, and stretched skins with a round black patch',
          'Rawanhattha: an ancient bowed fiddle made of half a coconut shell, bamboo shaft, and resonant horsehair strings with jingle bells'
        ],
        correctIndex: 3,
        explanation: 'The Rawanhattha is the sacred spiked fiddle of the Bhopas; its melancholic drone and percussive bells accompany the ballad of Pabuji through the desert night.'
      },
      {
        id: 5,
        question: 'What happens to an authentic Phad scroll when it becomes aged, damaged, or ritually worn out?',
        options: [
          'It is sold to antique dealers, who repair the damaged sections and frame them for collectors in distant cities',
          'It is immersed with sacred Vedic rites in the holy waters of the Ganges or Pushkar Lake (Thanda Karna)',
          'It is burned in the village hearth, and the ashes are mixed into the mineral colours of the next scroll',
          'It is cut into souvenir pieces, which are shared among the families who listened to it'
        ],
        correctIndex: 1,
        explanation: 'A worn-out Phad is never discarded or sold; it is ritually "cooled" (Thanda Karna) by immersing it in sacred river or lake waters with ceremonial prayers.'
      }
    ]
  }
};

export const VERIFIED_COLLECTIONS: VerifiedCollection[] = [
  {
    id: 'paramparik-karigar',
    name: 'Paramparik Karigar',
    subtext: 'Artisan Collective (Est. 1996)',
    giReg: 'Craft Preservation Guild',
    portalUrl: 'https://paramparikkarigar.com/',
    contact: 'paramparik@gmail.com',
    focus: 'Kalamkari, Gond, Pottery & Traditional Crafts',
    location: 'Pan-India',
    bannerImage: '/images/archives/paramparik_karigar.jpg',
    description: "An artistic collective founded in 1996 to preserve and promote India's traditional arts and crafts. They support artisans directly, helping them sell their work, conducting workshops, and organizing exhibitions across India. They cover a wide array of authentic crafts including Kalamkari, Gond, and pottery."
  },
  {
    id: 'dwaraka-kalamkari',
    traditionKey: 'kalamkari',
    name: 'Dwaraka',
    subtext: 'Development of Weavers and Rural Artisans in Kalamkari Art',
    giReg: 'GI Reg. Srikalahasti Kalamkari',
    portalUrl: 'https://dwarakacommunity.org/',
    contact: 'anita.drrt@gmail.com',
    focus: 'Hand-Painted Srikalahasti Kalamkari',
    location: 'Srikalahasti, Andhra Pradesh',
    bannerImage: '/images/archives/dwaraka_kalamkari.jpg',
    description: 'A non-profit social enterprise focused on reviving the traditional art of hand-painted Kalamkari. Originating in the Srikalahasti region of Andhra Pradesh, they empower women artisans and ensure the lineage of natural-dye, hand-drawn Kalamkari is protected from cheap screen-printed imitations.'
  },
  {
    id: 'chitrashala-phad',
    traditionKey: 'phad',
    name: 'Chitrashala by Kalyan Joshi',
    subtext: 'Joshi Kala Kendra (Founded 1960 by Padma Shri Shree Lal Joshi)',
    giReg: 'GI Reg. Rajasthan Phad',
    portalUrl: 'https://www.phadchitra.com/',
    focus: 'Phad Painting & Scroll Storytelling',
    location: 'Bhilwara, Rajasthan',
    bannerImage: '/images/archives/chitrashala_phad.jpg',
    description: 'Originally founded as Joshi Kala Kunj in 1960 by Padma Shri Shree Lal Joshi, it was later rebranded as Chitrashala. Located in Bhilwara, Rajasthan, it is the premier institution dedicated to preserving Phad painting. Today, master artist Kalyan Joshi leads the effort to teach and preserve this ancient storytelling scroll art.'
  },
  {
    id: 'nima-mithila',
    traditionKey: 'madhubani',
    name: 'National Institute of Mithila Art (NIMA)',
    subtext: 'Mithila / Madhubani Academic Institution',
    giReg: 'GI Reg. Madhubani Art',
    portalUrl: 'https://mithila-art.com/',
    focus: 'Mithila / Madhubani Art',
    location: 'Madhubani, Bihar',
    bannerImage: '/images/archives/mithila_art.jpg',
    description: 'An organization dedicated to teaching and preserving the authentic styles of Madhubani (Mithila) art. They offer structured certificate courses to ensure the stylistic integrity, motifs, and traditional methods of Mithila painting are passed down to new generations without dilution.'
  },
  {
    id: 'tribes-india',
    traditionKey: 'gond',
    name: 'Tribes India (TRIFED)',
    subtext: 'Ministry of Tribal Affairs, Government of India',
    giReg: 'Tribal Sovereign Registry',
    portalUrl: 'https://tribesindia.com/',
    secondaryUrl: 'https://trifed.tribal.gov.in/',
    focus: 'All Tribal Arts (Gond, Warli, Saura, Pithora, etc.)',
    location: 'New Delhi & Pan-India',
    bannerImage: '/images/archives/tribes_india.jpg',
    description: 'The Tribal Cooperative Marketing Development Federation of India (TRIFED) is a government agency under the Ministry of Tribal Affairs. Tribes India is their flagship initiative that markets authentic tribal products, ensuring fair prices and sovereign protection for tribal artisans, including Gond and Warli painters.'
  },
  {
    id: 'dastkari-haat-samiti',
    name: 'Dastkari Haat Samiti',
    subtext: 'National Crafts Association (Founded by Jaya Jaitly, 1986)',
    giReg: '1500+ Artisan Collective',
    portalUrl: 'https://dastkarihaat.com/',
    focus: 'Pan-Indian Handicrafts and Handlooms',
    location: 'New Delhi & Pan-India',
    bannerImage: '/images/archives/dastkari_haat.jpg',
    description: 'A national association of Indian crafts-people founded by Jaya Jaitly in 1986. The Samiti has over 1500 artisan members and focuses on providing them dignity, fair wages, and direct access to markets through haats (bazaars) and exhibitions without the interference of middlemen.'
  }
];
