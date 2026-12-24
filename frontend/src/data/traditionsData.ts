import { TraditionData, VerifiedCollection, TraditionKey } from '../types';

export const TRADITIONS: Record<TraditionKey, TraditionData> = {
  kalamkari: {
    key: 'kalamkari',
    route: '/tradition/kalamkari',
    name: 'Srikalahasti & Machilipatnam Kalamkari',
    zone: 'South Zone • Andhra Pradesh',
    state: 'Andhra Pradesh (Srikalahasti & Coromandel Coast)',
    summary: 'Stories drawn on cotton with a split bamboo pen, the kalam, or printed with carved teak blocks. This art is centuries old. The cloth is washed up to twenty times, and its colours come from chay root and fermented iron.',
    heroImage: '/images/kalamkari/kalpavriksha.jpg',
    giStatus: 'GI No. 28 for Srikalahasti (2006) and GI No. 90 for Machilipatnam (2008)',
    cooperativeName: 'DWARAKA (Development of Women and Rural Artisans for Knowledge and Action)',
    cooperativeUrl: 'https://dwarakacommunity.org/',

    sacredPurpose: {
      title: 'Cloths for Temples and Chariots',
      description: 'This art began in the time of the Vijayanagara Empire. Large painted cloths, called Vrukshas and Toranas, were hung in temples and on the chariots (rathas) of processions. Pilgrims who could not read the Sanskrit scriptures could follow the stories in the pictures. The cloths also hung behind the gods and above them as canopies, so they were part of worship. The Vijayanagara rulers supported this art from the 14th to the 17th century.',
      details: 'The cloth is made sacred by washing it in the river, and it is treated with buffalo milk and the sour myrobalan nut. Scenes from the Ramayana, the Mahabharata and the Puranas follow one another in rows. Another well-loved picture is the Kalpavriksha, the tree that grants wishes.'
    },
    oralHeritage: {
      title: 'Harikatha Singing and Temple Drums',
      instrument: 'Mridangam, Tambura & Talam',
      description: 'While artists painted the story cloths, singers performed Harikatha and the epics of the Puranas in the temple halls (mandapams). They chanted each part of the story in rhythm, to match each painted panel. A listener could hear an episode in the song and then find it in the pictures.',
      recitationTradition: 'Verses (slokas) from the Puranas and the Ramayana are recited in step with the rows of pictures, as the story moves along the cloth. The Ramayana tells of Rama and Sita, the Mahabharata tells of the Pandava and Kaurava cousins, and the Puranas are old books of stories about the gods. Scene follows scene like the pages of a large open book.'
    },
    materialCraft: {
      title: 'Bamboo Pen, Buffalo Milk and Fermented Kasimi',
      canvasSubstrate: 'Handspun, undyed kora cotton, soaked in myrobalan nut (kadukkai) and raw buffalo milk. The fat in the milk stops the ink from spreading. Myrobalan also helps the natural colours hold on to the cloth.',
      tools: 'A pointed pen of bamboo or date palm, the kalam, with a ball of sheep wool tied around it to hold the ink. In Machilipatnam, carved teak blocks print the borders.',
      pigmentsAndBinders: 'Black (Kasimi) is rusted iron fermented with palm jaggery for 21 days. Red comes from chay root (Oldenlandia umbellata) and madder, with alum to fix it. Blue is natural indigo, and yellow is boiled pomegranate rind. The cloth is washed up to twenty times. From start to finish, the craft has 23 steps.'
    },

    hotspotArtworkImage: '/images/kalamkari/decoder.jpg',
    hotspots: [
      {
        id: 'kalamkari-1',
        name: 'Kalpavriksha Central Trunk',
        pinX: 50,
        pinY: 58,
        title: 'Kalpavriksha (The Sinuous Tree of Life Trunk)',
        symbolism: 'A winding trunk with a pattern of crossed lines, like scales. It grows out of a rocky mound.',
        cosmology: 'The tree joins three worlds: the waters under the earth, the earth where people live, and the heavens above, where wishes are granted.'
      },
      {
        id: 'kalamkari-2',
        name: 'Perched Celestial Peacock',
        pinX: 61,
        pinY: 20,
        title: 'Mayur (The Perched Celestial Guardian)',
        symbolism: 'A pair of crested peacocks sits high in the tree, with long curling tails. They are drinking amrita, the nectar of the gods.',
        cosmology: 'The peacock stands for royalty, watchfulness and life without end. It guards the sacred flowers of the wishing tree.'
      },
      {
        id: 'kalamkari-3',
        name: 'Pushkarini (Lotus Pond at Base)',
        pinX: 50,
        pinY: 88,
        title: 'Pushkarini (The Sacred Lotus Pond of Creation)',
        symbolism: 'A crescent-shaped pool at the roots, full of pink lotus flowers, lily pads and swimming fish.',
        cosmology: 'It stands for the first ocean of creation, the Kshira Sagara. All life, and the sacred tree itself, comes from this water.'
      },
      {
        id: 'kalamkari-4',
        name: 'Ripening Pomegranate Fruit',
        pinX: 69.5,
        pinY: 37,
        title: 'Pomegranate Blossoms (Fruit of Abundance)',
        symbolism: 'Ripe pomegranates with crowned tips and open seeds hang from the curving branches.',
        cosmology: 'The pomegranate stands for children, plenty and good fortune. It also shows how the palampore cloths of Persia met the temple art of the Coromandel coast.'
      },
      {
        id: 'kalamkari-5',
        name: 'Torana Floral Border',
        pinX: 6.7,
        pinY: 49,
        title: 'Torana Seema (Protective Floral Perimeter)',
        symbolism: 'A running vine border (Bel), filled with leaves and round flowers and outlined in black Kasimi.',
        cosmology: 'The border is a blessed line. It keeps the holy feeling of the temple inside the cloth and keeps harm outside.'
      }
    ],

    gallery: [
      {
        id: 'k1',
        title: 'Tree of Life with Kalpavriksha Vines',
        periodOrStyle: 'In the style of the palampores of the Coromandel coast',
        medium: 'Alum, iron and natural madder dyes on cotton treated with myrobalan',
        description: 'A palampore, or painted bed and wall cloth, that shows the Kalpavriksha, the tree that grants wishes. Its wide branches carry many kinds of flowers, pomegranates and lotuses, and pairs of heavenly birds shelter in them.',
        imageUrl: '/images/kalamkari/kalpavriksha.jpg',
        palette: ['#E9D5BA', '#A03B31', '#495F6C', '#6B6B51', '#9C745B', '#1B140E'],
        motifs: ['Kalpavriksha', 'Paired Celestial Birds', 'Pomegranate', 'Lotus Rosettes', 'Floral Scrollwork']
      },
      {
        id: 'k2',
        title: 'Ramayana Sabha & Celestial Procession',
        periodOrStyle: 'Srikalahasti pen Kalamkari (stories from the epics)',
        medium: 'Drawn by hand with a bamboo kalam and Kasimi ink, in natural colours on undyed kora cotton',
        description: 'A wide ceremonial cloth with royal gatherings, chariot drivers and divine guardians inside flower borders. The panels follow one another and tell parts of the Ramayana in the classic Srikalahasti style.',
        imageUrl: '/images/kalamkari/ramayana.jpg',
        palette: ['#DDB88C', '#8D3C29', '#D98F24', '#586F75', '#53583A', '#221D17'],
        motifs: ['Ramayana Narrative Panels', 'Chariot Procession', 'Deities', 'Bel Border Friezes']
      },
      {
        id: 'k3',
        title: 'Srikalahasti Temple Devotional Hanging',
        periodOrStyle: 'Srikalahasti pen Kalamkari (a living art of Andhra Pradesh)',
        medium: 'Fermented black Kasimi ink, harda (myrobalan) and natural indigo on cotton',
        description: 'A devotional cloth painted in the way the workshops of Srikalahasti still use today. During the dyeing it is washed in the flowing Swarnamukhi River.',
        imageUrl: '/images/kalamkari/srikalahasti.jpg',
        palette: ['#E6C497', '#9A4026', '#69888D', '#434831', '#D58A2D', '#221B13'],
        motifs: ['Sacred Birds (Hamsa, Peacock)', 'Temple Deities', 'Floral Canopy', 'Running Vine Borders']
      },
      {
        id: 'k4',
        title: 'Manga Paisley & Pomegranate Scroll',
        periodOrStyle: 'Machilipatnam block print (made for trade from the Coromandel coast)',
        medium: 'Carved teak blocks and natural dyes: chay root red, indigo blue and pomegranate yellow',
        description: 'A repeating pattern of the well-known paisley, called manga or ambi, woven together with pomegranate flowers, carnations and chains of lotus. Persian and Indian styles meet in it.',
        imageUrl: '/images/kalamkari/floral.jpg',
        palette: ['#EBDCBD', '#6B2523', '#272A2F', '#36404A', '#7A6145'],
        motifs: ['Paisley (Manga/Ambi)', 'Pomegranate Blossom', 'Carnation', 'Lotus Chains']
      },
      {
        id: 'k5',
        title: 'Hamsa & Peacock: The Celestial Guardians',
        periodOrStyle: 'Srikalahasti pen Kalamkari',
        medium: 'Bamboo kalam with Kasimi ink, and chay root red fixed with alum, on organic cotton',
        description: 'Two pairs of sacred birds, the hamsa (divine goose) and the mayura (peacock), sit among flowering branches. The hamsa stands for telling right from wrong, and the peacock for the majesty of the heavens.',
        imageUrl: '/images/kalamkari/birds.jpg',
        palette: ['#DEB887', '#752420', '#232D37', '#9C7238', '#91372C'],
        motifs: ['Hamsa', 'Peacock (Mayur)', 'Parrot', 'Flowering Branches', 'Vine Borders']
      },
      {
        id: 'k6',
        title: 'Ratha Yatra: The Divine Chariot Procession',
        periodOrStyle: 'Border of a Srikalahasti temple story cloth',
        medium: 'Drawn by hand on cotton with natural dyes and black Kasimi outlines',
        description: 'A long procession around a temple chariot (ratha), with horses, elephants, musicians and gods moving in their sacred order.',
        imageUrl: '/images/kalamkari/chariot.jpg',
        palette: ['#DEC29D', '#924227', '#C98B5A', '#4C5037', '#4E6266', '#251E16'],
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
    summary: 'A wall art of the Warli people, painted for rituals by married women, the Savasinis. White rice paste goes on walls of cow dung and red geru earth. It is a very old art. Some think its roots go back to prehistoric times, but nobody knows its exact age. It shows people living close to Mother Earth, with a spirit in every living thing.',
    heroImage: '/images/warli/tarpa.jpg',
    giStatus: 'GI Reg. No. 239 (2014)',
    cooperativeName: 'AYSS (Adivasi Yuva Seva Sangh) & Warli Art Foundation',

    sacredPurpose: {
      title: 'The Lagna Chawk, Painted for a Wedding',
      description: 'For a wedding, the Lagna Chawk is painted straight onto the inner mud walls of the wedding hut. It gives the mother goddess Palghat a place there, and asks for good harvests and the protection of the ancestors. The Warli are an Adivasi, or tribal, community of Maharashtra. Inside the square, Palghat stands as the goddess of fertility, and her guardian Panch Sirya has five shoots of corn.',
      details: 'Only married women, the Savasinis, paint it, guided by a priestess called the Dhavaleri. Until the painting is finished, a Warli wedding is not complete. The Dhavaleri is a widow, and she sings while the women work.'
    },
    oralHeritage: {
      title: 'The Tarpa Harvest Dance and the Dhavaleri’s Songs',
      instrument: 'The Tarpa, a sacred wind instrument made from a dried gourd and bamboo',
      description: 'The long, steady sound of the Tarpa leads the dance. Dozens of villagers hold hands and move together in a spiral, and they never turn their backs on the musician. The player stands in the middle while the chain turns around them, like the seasons that come round again and again.',
      recitationTradition: 'Wedding songs tell how the world was created. They also tell of Hirva, the spirit of plants, and Waghya, the tiger spirit who guards the people. Many Warli pictures show farming, dancing, animals and trees, a life lived close to Mother Earth. In the dance, the whole village moves together.'
    },
    materialCraft: {
      title: 'Red Geru, Cow Dung and Ground Rice',
      canvasSubstrate: 'Walls of woven karvi reeds, plastered with river clay and cow dung (shend) and washed with geru, a red earth that is rich in iron. This red-brown wall becomes the background of the whole picture.',
      tools: 'Bamboo twigs (kamthi) or dry grass stalks, chewed at one end until they work like a brush. The figures are made only from circles, triangles and straight lines. Two triangles that touch at their points make a body, and a circle makes the head.',
      pigmentsAndBinders: 'Rice is soaked in water, ground to a smooth paste on a stone (tandulache peeth), and mixed with babool gum (Acacia nilotica), which melts in water. The white shines clearly against the dark wall.'
    },

    hotspotArtworkImage: '/images/warli/decoder.jpg',
    hotspots: [
      {
        id: 'warli-1',
        name: 'Central Tarpa Musician',
        pinX: 50.5,
        pinY: 51.5,
        title: 'Tarpa Player (The Sacred Gourd Trumpet)',
        symbolism: 'One musician stands in the middle of the spiral and blows into the Tarpa, a large curved horn made from a gourd and reeds.',
        cosmology: 'The sound of the Tarpa is the breath of life. The dancers never turn their backs on the musician, to honour where the rhythm comes from.'
      },
      {
        id: 'warli-2',
        name: 'Spiral Chain of Dancers',
        pinX: 62.5,
        pinY: 52,
        title: 'The Eternal Spiral Chain of Life',
        symbolism: 'Men and women hold hands in long chains, one inside the other, and move anti-clockwise in a spiral with no beginning and no end.',
        cosmology: 'It shows time as a circle: life, death, harvest and new growth come round again and again, like the sun, the moon and the stars.'
      },
      {
        id: 'warli-3',
        name: 'Dual-Triangle Human Form',
        pinX: 37.5,
        pinY: 49.5,
        title: 'Purusha & Prakriti (The Cosmic Balance)',
        symbolism: 'Each person is made of two triangles that touch at their points. The upper one is the chest, and the lower one is the hips.',
        cosmology: 'The body balances on one small point, like the world, and like a couple. The title borrows two words from Indian philosophy: Purusha, the spirit, and Prakriti, nature. Books about Warli speak only of the balance.'
      },
      {
        id: 'warli-4',
        name: 'Branching Sacred Tree',
        pinX: 83.5,
        pinY: 31,
        title: 'Tree of Life (The Forest Axis Mundi)',
        symbolism: 'A wide, branching tree with simple triangular leaves. Birds, squirrels and forest spirits live in it.',
        cosmology: 'The tree joins the earth and the sky. It is the home of Hirva, the spirit of plants, and gives the people shade, shelter and food from the forest.'
      },
      {
        id: 'warli-5',
        name: 'Thatched Village Hut',
        pinX: 70.5,
        pinY: 93,
        title: 'Thatched Homestead & Domestic Sanctum',
        symbolism: 'Mud huts with triangular roofs, with winnowing baskets, grain mortars and resting cattle beside them.',
        cosmology: 'The home is a blessed shelter in the wild Sahyadri forest. Even daily work there is done with a sense of the sacred.'
      }
    ],

    gallery: [
      {
        id: 'w1',
        title: 'Lagna Chawk: The Sacred Nuptial Square',
        periodOrStyle: 'Traditional wedding painting by Suvasinis (married women)',
        medium: 'Ground white rice paste with acacia gum on a red mud background',
        description: 'The sacred wedding square, painted inside the wedding hut. The mother goddess Palghat sits in the middle. Around her are saw-tooth borders (harni) that protect her, with the sun and the moon.',
        imageUrl: '/images/warli/lagnachawk.jpg',
        palette: ['#7D4125', '#EEEDE9'],
        motifs: ['Lagna Chawk', 'Palghat (Mother Goddess)', 'Harni Saw-Tooth Borders', 'Celestial Markers']
      },
      {
        id: 'w2',
        title: 'Tarpa Dance: The Community Spiral of Life',
        periodOrStyle: 'Painting by Jivya Soma Mashe, 2003',
        medium: 'Acrylic paint and cow dung on canvas',
        description: 'Dozens of dancers hold hands in one long chain around the Tarpa player. The chain winds in a spiral, like a shell or a growing plant, and shows time coming round again and again.',
        imageUrl: '/images/warli/tarpa.jpg',
        palette: ['#593F32', '#3E2B25', '#F9F9F9'],
        motifs: ['Tarpa Dance Spiral', 'Tarpa Musician', 'Interlocking Human Chain', 'Dual-Triangle Figures']
      },
      {
        id: 'w3',
        title: 'Forest Life of the Sahyadri Hills',
        periodOrStyle: 'Warli painting on paper by an artist whose name is not known',
        medium: 'White on red-brown paper, 64 x 86 cm',
        description: 'A square with borders, the chauk, stands in the middle with people inside it. Around it are rows of people holding hands, a tall tree, plants, birds and animals of the forest.',
        imageUrl: '/images/warli/forest.jpg',
        palette: ['#9B2D1C', '#DBE8EE'],
        motifs: ['Chauk (Square)', 'Trees and Plants', 'People Holding Hands', 'Birds and Animals']
      },
      {
        id: 'w4',
        title: 'The Harvest Cycle: Sowing to Winnowing',
        periodOrStyle: 'Traditional Warli story',
        medium: 'Rice flour and water on a wall washed with clay',
        description: 'The whole farming year in one picture. Farmers cut the golden paddy, women winnow the grain on bamboo trays, and bullock carts carry the good harvest home.',
        imageUrl: '/images/warli/harvest.jpg',
        palette: ['#8D3004', '#FCFBF9', '#ECB260'],
        motifs: ['Farming Cycle', 'Sowing & Reaping', 'Winnowing Platters', 'Bullock Carts', 'Paddy Sheaves']
      },
      {
        id: 'w5',
        title: 'Sacred Homestead: Village Life & Domestic Sanctum',
        periodOrStyle: 'Traditional Warli picture of home life',
        medium: 'Rice flour paste on cow dung and red ochre (geru)',
        description: 'Daily life in a Warli home: thatched huts, women pounding grain in wooden mortars, cooking on clay stoves (chulhas), chickens, and a wide sacred banyan tree.',
        imageUrl: '/images/warli/homestead.jpg',
        palette: ['#893511', '#F9F8F6'],
        motifs: ['Thatched Huts', 'Grain Mortar & Pestle', 'Clay Chulha', 'Cattle Pen', 'Sacred Banyan Tree']
      },
      {
        id: 'w6',
        title: 'Celestial Calendar: Sun & Moon Above the Village',
        periodOrStyle: 'Traditional Warli wall painting',
        medium: 'White rice paste on a red mud wall',
        description: 'A round picture with a ring of dancers holding hands around the Tarpa player, closed in by circular borders. The circle recalls the sun and the moon, which mark the seasons, the farming year and the time for each ritual in the village.',
        imageUrl: '/images/warli/celestial.jpg',
        palette: ['#665845', '#E5EDF0'],
        motifs: ['Ring of Dancers', 'Tarpa Musician', 'Circular Borders']
      }
    ],

    quiz: [
      {
        id: 1,
        question: 'What do the two inverted triangles forming a Warli figure represent cosmologically?',
        options: [
          'Royal thrones of Maratha rulers: the upper triangle represents the seat of the king and the lower triangle represents the council that served him',
          'Navigational compass coordinates used by coastal sailors: the upper triangle represents the open sea and the lower triangle represents the safe harbour',
          'The balance of the universe and of a couple: the upper triangle represents the chest of a person and the lower triangle represents the hips that carry it',
          'Two sacred hills of the Western Ghats: the upper triangle represents the summit shrine and the lower triangle represents the valley settlement'
        ],
        correctIndex: 2,
        explanation: 'Two triangles meet at one point and make a body. This careful balance stands for the balance of the universe, and of the couple.'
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
    summary: 'An old ritual art of northern Bihar, passed from mother to daughter. It is painted with bamboo pens, cotton and natural colours, in different styles: Bharni, Kachni, Tantrik and Godna.',
    heroImage: '/images/madhubani/kohbar.jpg',
    giStatus: 'GI Reg. No. 37 (2007)',
    cooperativeName: 'Mithila Art Institute / SEWA Mithila',

    sacredPurpose: {
      title: 'The Kohbar Wedding Room and Aripana Floor Patterns',
      description: 'It is painted in the Kohbar Ghar, the room of the newly married couple. The lotus with the bamboo and the pairs of fish ask for children, a happy marriage and protection. Many people see the lotus as the bride and the bamboo as the groom. Parrots stand for love, and the sun and the moon are often painted too.',
      details: 'The art is very old. The wider world came to know it when William G. Archer saw it after the Bihar earthquake of 1934. Ritual floor patterns, called aripan, are drawn with rice paste at Madhushravani and Chhath. People also believe that the art began at the wedding of Sita and Rama. Mithila artists fill empty spaces with flowers, birds and fish.'
    },
    oralHeritage: {
      title: 'Maithili Wedding Songs and Sita Geet',
      instrument: 'Dholak, Harmonium & Ektara',
      description: 'Women sing Maithili folk songs together about the marriage of Sita and Lord Rama and about blessings for the home. While they sing, they draw the fine double outlines. The art passes from mother to daughter, so girls learn by watching and helping.',
      recitationTradition: 'The songs and verses carry knowledge from one generation to the next: how to make colours from plants, which stars are lucky, and the blessings for a wedding. The story of Sita is close to the heart of Mithila. The wedding songs and the wedding room paintings share the same wishes: a happy marriage, children and protection for the home.'
    },
    materialCraft: {
      title: 'Bamboo Pens, Kajal Soot and Bilva Leaves',
      canvasSubstrate: 'Handmade paper dried in the sun and treated with cow dung and multani mitti, or mud walls washed with rice paste (pithar). Painting on paper began to grow in the drought of the mid-1960s.',
      tools: 'Split bamboo twigs for the lines, thin matchsticks for the fine Kachni lines, and cotton wrapped on bamboo to fill in the colours. Bharni paintings are filled with bright, flat colours, while Kachni paintings are built from fine lines, often in only one or two colours.',
      pigmentsAndBinders: 'Black is soot (kajal) from an oil lamp. Red is sindoor or kusum flower, yellow is turmeric (haldi), green is bilva leaf, blue is Aparajita flower or indigo, and orange is palash flower. Gum from trees such as babool and neem, and goat milk, hold the colours.'
    },

    hotspotArtworkImage: '/images/madhubani/decoder.jpg',
    hotspots: [
      {
        id: 'madhubani-1',
        name: 'Kamal (Sacred Lotus Bloom)',
        pinX: 50,
        pinY: 57,
        title: 'Kamal (The Sacred Lotus of Purity & Cosmic Womb)',
        symbolism: 'A pink lotus with many petals opens in the sacred pond, in the middle of the wedding picture.',
        cosmology: 'The lotus is the womb (Garbha) from which life comes, and the seat of the divine. It rises clean from the mud, so it stands for purity, children and a mind that worldly troubles do not touch.'
      },
      {
        id: 'madhubani-2',
        name: 'Matsya (Paired Fish of Fertility)',
        pinX: 39,
        pinY: 51,
        title: 'Matsya (Twin Fish of Marital Prosperity & Life Flow)',
        symbolism: 'Two fish swim together, drawn with double black outlines, fine crossed lines for scales, and round, watchful eyes.',
        cosmology: 'Fish stand for children, plenty and good fortune. They also stand for Prana, the life force that flows through the home.'
      },
      {
        id: 'madhubani-3',
        name: 'Bans (Sacred Bamboo Stalks)',
        pinX: 78,
        pinY: 42,
        title: 'Bans (The Sacred Bamboo Pillar of Lineage)',
        symbolism: 'Tall bamboo stems with dark rings, and leaves that reach towards the sky.',
        cosmology: 'Bamboo stands for the husband’s family line (Vamsha), for strength that does not bend, and for the good fortune of the children to come.'
      },
      {
        id: 'madhubani-4',
        name: 'Mayur (Peacock Guardian)',
        pinX: 22,
        pinY: 76,
        title: 'Mayur (The Guardian Peacock of Monsoon & Love)',
        symbolism: 'A proud peacock with a crest and an open tail, its feathers filled with fine crossed lines.',
        cosmology: 'The peacock announces the rain and is a sign of love. It stands for courtship and affection, and it keeps watch over the wedding room.'
      },
      {
        id: 'madhubani-5',
        name: 'Kachni Framing Borders',
        pinX: 6.7,
        pinY: 50,
        title: 'Kachni Linework & Sacred Perimeter Borders',
        symbolism: 'Rows of saw-tooth triangles, fine checks and curling flower vines, one inside the other, all with double outlines.',
        cosmology: 'Mithila artists do not like empty spaces. They fill every gap with flowers, birds, fish, the sun and the moon, as signs of love, plenty and well-being.'
      }
    ],

    gallery: [
      {
        id: 'm1',
        title: 'Kohbar: The Sacred Nuptial Chamber',
        periodOrStyle: 'Bharni (filled colour), made for rituals',
        medium: 'Lamp soot, vermilion, turmeric, indigo and rice powder on a mud-plastered wall',
        description: 'The sacred picture of the wedding room. It has the lotus stem (Kamaldah), pairs of fish (Matsya), a bamboo grove (Bans), seven lucky signs and gods who protect the couple.',
        imageUrl: '/images/madhubani/kohbar.jpg',
        palette: ['#E6CBA0', '#B44228', '#C58426', '#323D5B', '#767549', '#D16C60', '#231C12'],
        motifs: ['Kamal (Lotus)', 'Bans (Bamboo)', 'Matsya (Paired Fish)', 'Surya (Sun)', 'Divine Protectors']
      },
      {
        id: 'm2',
        title: 'Matsya: Twin Fish of Marital Prosperity',
        periodOrStyle: 'Kachni (line work)',
        medium: 'Bamboo pen and lamp soot ink on handmade paper',
        description: 'Two swimming fish, drawn in only one or two colours with fine Kachni lines. They stand for children, good fortune and the waters of life.',
        imageUrl: '/images/madhubani/matsya.jpg',
        palette: ['#E7E1C9', '#211C18', '#582126'],
        motifs: ['Matsya (Paired Fish)', 'Lotus Borders', 'Geometric Kachni Hatching', 'Prana Waters']
      },
      {
        id: 'm3',
        title: 'Surya Devta: The Radiant Sun God of Chhath',
        periodOrStyle: 'Bharni (filled colour) picture of a god',
        medium: 'Lamp soot, bilva leaf, natural madder and vermilion on handmade paper',
        description: 'The sun god, who is worshipped at the Chhath festival. He is a shining round face with petals of flame, a moustache and a vermilion mark, and sacred peacocks stand beside him.',
        imageUrl: '/images/madhubani/surya.jpg',
        palette: ['#EFE3CB', '#B42F30', '#CE6B34', '#F2BC38', '#405777', '#181510'],
        motifs: ['Surya Devta', 'Flame Petals', 'Peacocks', 'Lotus Blossoms']
      },
      {
        id: 'm4',
        title: 'Tree of Life & Birds of Mithilanchal',
        periodOrStyle: 'Bharni (filled colour)',
        medium: 'Mineral colours and plant gum on hand-pressed paper',
        description: 'A great sacred tree that shelters parakeets, songbirds and garlands of flowers. The bold outlines and warm earth colours show that all living things belong together.',
        imageUrl: '/images/madhubani/kalpavriksha.jpg',
        palette: ['#DCBC93', '#85221D', '#515B40', '#C4741F', '#130F0E'],
        motifs: ['Kalpavriksha (Tree of Life)', 'Parakeets', 'Songbirds', 'Floral Garlands', 'Leafy Borders']
      },
      {
        id: 'm5',
        title: 'Mayur: The Dancing Peacock Sentinel',
        periodOrStyle: 'A mix of Bharni and Kachni',
        medium: 'Natural indigo, soot and marigold dye on coarse tussar cloth',
        description: 'A large peacock with its tail open stands among flowering vines, and smaller peacocks sit in the tree beside it. The double outlines and dotted feathers welcome the rain, and the peacock is also a sign of love.',
        imageUrl: '/images/madhubani/mayur.jpg',
        palette: ['#E6CEA8', '#1B3663', '#4E755A', '#E3A840', '#6B3334', '#1F1A14'],
        motifs: ['Mayur (Peacock)', 'Flowering Creepers', 'Sun and Moon', 'Border Friezes']
      },
      {
        id: 'm6',
        title: 'Radha Krishna Rasleela in Kadamba Grove',
        periodOrStyle: 'Bharni (filled colour)',
        medium: 'Soot lines drawn with a pen and filled with natural colours',
        description: 'Radha and Krishna stand under a flowering kadamba tree, and singing gopis surround them. A border of shapes and leaves frames their love, which never ends.',
        imageUrl: '/images/madhubani/krishna.jpg',
        palette: ['#EEDEC4', '#C4372D', '#ED7818', '#EDB740', '#4C7249', '#4D90BD', '#161513'],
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
    summary: 'Bright paintings filled with tiny dots, dashes and seed-like marks, made by the Pardhan Gonds, a family line of singers. In their art every living thing has a spirit, and old folk tales become glowing, sacred trees of life.',
    heroImage: '/images/gond/mahua.jpg',
    giStatus: 'GI Reg. No. 701 (2023)',
    cooperativeName: 'Tribes India (TRIFED), Ministry of Tribal Affairs',
    cooperativeUrl: 'https://tribesindia.com',

    sacredPurpose: {
      title: 'Digna Wall Patterns and the Spirits of the Forest',
      description: 'Gond painting grew out of Digna, old patterns painted on mud walls and around the hearth. They invite Bara Dev, the forest gods and the ancestors to protect the home. Trees, animals and birds are often at the heart of these pictures. In their art, all living things belong together. Bara Dev, their highest god, can take the form of a tiger.',
      details: 'In 1981 Jangarh Singh Shyam began to bring this art to paper and canvas at Bharat Bhavan in Bhopal. His style, Jangarh Kalam, is now known around the world. Later artists such as Durgabai Vyam and Bhajju Shyam received the Padma Shri.'
    },
    oralHeritage: {
      title: 'Songs of the Bana and Pardhan Family Histories',
      instrument: 'The Bana, a fiddle with three strings, played with a horsehair bow',
      description: 'Pardhan singers go from house to house and sing the sacred family histories of their patrons (Mukhia). The bowed notes of the Bana keep the rhythm of the story. The Pardhans are the singers of the Gond people, and they visit these families every year. Each visit keeps the family’s memory alive.',
      recitationTradition: 'Their long songs tell how the sacred Mahua tree was created, how the winged elephant flew, and how Lord Lingo made divine music. In Gond belief, the high god Bara Dev lives in the saja tree and is called with the music of the Bana. Painters often turn these old songs into pictures.'
    },
    materialCraft: {
      title: 'Chui Clay, Red Soil and Seed-Like Dots',
      canvasSubstrate: 'First, walls of mud and cow dung. Today, textured khadi canvas and acid-free paper. On paper and canvas, a painting can travel far from its village.',
      tools: 'On walls, the koochi, a brush of tree-bark fibre, and sharpened twigs. Today, fine brushes and pens, used in a steady rhythm to fill each shape. Animals, birds and trees are filled with dots, dashes, short lines and seed-like marks, which make the figures look as if they are moving.',
      pigmentsAndBinders: 'White Chui Mitti (a local clay), yellow Pili Mitti (Ramraj ochre), red geru soil and charcoal, with green from leaves or cow dung, mixed with water and tree gum. Many painters today also use bright acrylic and poster colours on paper.'
    },

    hotspotArtworkImage: '/images/gond/decoder.jpg',
    hotspots: [
      {
        id: 'gond-1',
        name: 'Bara Dev Tiger Head',
        pinX: 15,
        pinY: 65,
        title: 'Bara Dev (Supreme Forest Deity in Feline Form)',
        symbolism: 'The head of a tiger with an open mouth, a watchful almond-shaped eye and raised ears. It looks to the west.',
        cosmology: 'Bara Dev is the highest god and guardian of the Gond people. Here he takes the form of the tiger, who keeps the Satpura forests in balance.'
      },
      {
        id: 'gond-2',
        name: 'Striped Flanks & Line-Hatching',
        pinX: 47,
        pinY: 72,
        title: 'Bana Dhwani (Visual Rhythm & Digna Line-Hatching)',
        symbolism: 'Curved black stripes, again and again, with fine lines inside them on a warm orange coat.',
        cosmology: 'The marks turn the sound of the Pardhan singer’s Bana into something you can see. They also carry the identity of the family.'
      },
      {
        id: 'gond-3',
        name: 'Sacred Tree Trunk',
        pinX: 47,
        pinY: 42,
        title: 'Sacred Forest Tree (The Cosmic Axis Mundi)',
        symbolism: 'A tall trunk with its roots in the earth. The branches spread upwards and hold up the sky.',
        cosmology: 'The tree joins three worlds: Patal under the earth, Dharti, the earth itself, and Akash, the sky. It gives shelter to every creature.'
      },
      {
        id: 'gond-4',
        name: 'Perched Songbird (Chirindi)',
        pinX: 62,
        pinY: 28,
        title: 'Chirindi (The Ancestral Messenger Bird)',
        symbolism: 'A bright yellow songbird with a blue wing and fine lined feathers rests on a branch.',
        cosmology: 'For the Gond people birds are sacred messengers. They carry prayers to the spirits of the ancestors (Purvaja) and announce the dawn.'
      },
      {
        id: 'gond-5',
        name: 'Grounded Paws & Roots',
        pinX: 22,
        pinY: 87,
        title: 'Grounded Claws & Deep Roots (Sacred Earth Harmony)',
        symbolism: 'Sharp, curved claws and spreading roots hold on to the bare earth.',
        cosmology: 'They show how deeply life is rooted in the land. The animal, the soil of the forest and the world of spirits belong together.'
      }
    ],

    gallery: [
      {
        id: 'g1',
        title: 'The Mahua: Sacred Tree of Life & Forest Spirits',
        periodOrStyle: 'Pardhan Gond, sacred forest series / Jangarh Kalam',
        medium: 'Acrylic and natural earth colours on canvas, with fine seed-like marks',
        description: 'An elephant stands under the sacred Mahua tree and reaches up to it with its trunk. Its blue and red body and the tree are filled with fine lines and seed-like marks. For the Gond people the Mahua is a tree of life that shelters forest spirits, birds and the ancestors.',
        imageUrl: '/images/gond/mahua.jpg',
        palette: ['#D0D0D0', '#147C3F', '#C2452F', '#3B7DD1', '#23294D', '#A22B3E'],
        motifs: ['Mahua Tree', 'Elephant', 'Seed-Stipple Hatching']
      },
      {
        id: 'g2',
        title: 'Bara Dev: The Tiger Guardian of the Satpura Range',
        periodOrStyle: 'Jangarh Kalam / school of Jangarh Singh Shyam',
        medium: 'Natural clays, soot and gum on textured handmade paper',
        description: 'Bara Dev, the god of the forest, in the form of a tiger. He stands under a green tree where a small bird is resting. Fine, wavy Gond lines fill his whole body.',
        imageUrl: '/images/gond/baradev.jpg',
        palette: ['#D1CFD0', '#107F3D', '#CE4D38', '#D56D38', '#2C222A', '#5B8DD4', '#E1D255'],
        motifs: ['Tiger (Bara Dev)', 'Songbird', 'Trees', 'Seed-Stipple Hatching']
      },
      {
        id: 'g3',
        title: 'Mayur: The Monsoon Peacock in Full Display',
        periodOrStyle: 'Pardhan Gond / Jangarh Kalam',
        medium: 'Squirrel-hair brush and natural earth colours on prepared khadi',
        description: 'Peacocks stand under a tree with fruit on its branches. Dots, dashes and lines fill their long tails and bodies. In Gond stories the dance of the peacock announces the monsoon.',
        imageUrl: '/images/gond/mayur.jpg',
        palette: ['#D0CECF', '#1F7649', '#D24E3F', '#354233', '#4B84C7', '#D5A20B', '#CA4CA6'],
        motifs: ['Peacock (Mayur)', 'Tail Feathers with Seed-Stipple', 'Tree With Fruit']
      },
      {
        id: 'g4',
        title: 'The Banyan: Cosmic Shelter of Ancestral Birds',
        periodOrStyle: 'Pardhan Gond, sacred forest series',
        medium: 'Acrylic and natural earth colours on canvas',
        description: 'One large, bright bird stands below an old tree, and four small birds sit among its leaves and orange flowers. Each bird has its own pattern. For the Gond people birds are messengers of the dawn and stand for the ancestors.',
        imageUrl: '/images/gond/banyan.jpg',
        palette: ['#CDCED0', '#CA684D', '#6F4A3A', '#599938', '#CCB54D', '#1F71C5', '#892E42'],
        motifs: ['Banyan Tree', 'Large Bird', 'Four Small Birds', 'Seed-Stipple Hatching']
      },
      {
        id: 'g5',
        title: 'Sacred Tree & Songbirds: Masterwork by Durgabai Vyam',
        periodOrStyle: 'Pardhan Gond today / school of Durgabai Vyam',
        medium: 'Acrylic and natural mineral colours on paper, with fine lines and dots',
        description: 'A well-known work by Durgabai Vyam, who received the Padma Shri. A sacred tree with a green trunk and small orange flowers spreads its branches, and six black songbirds sit on them. Below, two people gather red berries into baskets.',
        imageUrl: '/images/gond/songbirds.jpg',
        palette: ['#DAD8CC', '#E59C2D', '#4B8B7B', '#59725D', '#7C6C4B', '#E45334', '#2E2F2A'],
        motifs: ['Sacred Flowering Tree', 'Six Songbirds', 'Two People Gathering Berries', 'Line-and-Dot Hatching']
      },
      {
        id: 'g6',
        title: 'The Night Life of Trees: Forest After Dark',
        periodOrStyle: 'Pardhan Gond today',
        medium: 'Bright colours with black outlines and fine lines',
        description: 'A green bird rises beside blue water, and leafy branches grow around it. The title comes from a well-loved book by Bhajju Shyam, Durga Bai Vyam and Ram Singh Urveti. In its stories the trees come alive after dark: owls come out, snakes curl up and fireflies light the leaves.',
        imageUrl: '/images/gond/night.jpg',
        palette: ['#E1E1E1', '#52B9DA', '#1A4114', '#336F07', '#B20811', '#CDB910', '#0B0D0A'],
        motifs: ['Green Bird', 'Leafy Branches', 'Blue Water', 'Line-and-Dot Hatching']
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
    summary: 'Painted scrolls that work as temples you can carry. They are about 15 to 30 feet long, on khadi cloth, painted by the Joshi family of Shahpura. At night travelling Bhopa priests open them and sing long hero songs to the sound of the Rawanhattha, a kind of fiddle.',
    heroImage: '/images/phad/bhopa.jpg',
    giStatus: 'GI application No. 1265 (filed in 2024, still being examined)',
    cooperativeName: 'Chitrashala / Joshi Kala Kunj (Kalyan Joshi Studio)',
    cooperativeUrl: 'https://www.phadchitra.com/',

    sacredPurpose: {
      title: 'A Temple You Can Carry (Chal-Mandir)',
      description: 'A Phad is a blessed temple that can be rolled up. The Bhopa and the Bhopi, priest-singers who serve the herding people, carry it across the Thar Desert to heal sick cattle and to fulfil the vows of a village. The long scroll shows the life of a folk god, such as Pabuji or Devnarayan, in many scenes, and the most important figures are drawn the largest.',
      details: 'It becomes holy in a ritual called Aankh Kholna, the opening of the god’s eyes. When it is old and faded, it is laid to rest in the holy lake of Pushkar. This is called Thandi Karna, the cooling. The painter leaves those eyes to the very end and adds them when the scroll is handed to the Bhopa.'
    },
    oralHeritage: {
      title: 'Phad Vachan and the Rawanhattha',
      instrument: 'Rawanhattha, a bowed fiddle made from a coconut shell, with small bells',
      description: 'The Bhopa sings and plays the Rawanhattha. His wife, the Bhopi, holds a brass oil lamp (diya) to each scene on the scroll, through the desert night. The Bhopas come from the Nayak community and serve the Rebari and other herding families.',
      recitationTradition: 'From nightfall until dawn they sing the parvaros, the episodes from the life of the folk hero Pabuji, or the story of the god Devnarayan. In the story, Pabuji receives the black mare Kesar Kalmi from Deval and dies after the fight to protect Deval’s cattle. Devnarayan’s story begins with the twenty-four Bagrawat brothers and goes on to the life of Devnarayan, whom people honour as a form of Vishnu.'
    },
    materialCraft: {
      title: 'Handspun Khaddar, Wheat Paste and Stone Colours',
      canvasSubstrate: 'Rough handspun khadi cotton, soaked in boiled wheat paste (kalp) and rubbed smooth with a Mohra, a heavy polishing stone. This makes the cloth stiff, so that it is ready to take the paint.',
      tools: 'Fine brushes of squirrel hair. The first sketch is light yellow and is called kacha. Then one colour after another goes on the whole cloth, from orange to blue. The black outline comes last. This skill belongs to the Joshi family of painters from Shahpura and Bhilwara.',
      pigmentsAndBinders: 'Colours from stones and earth: red cinnabar (hinglu), yellow orpiment (hartal), green earth (ramraj green), red ochre (geru) and lamp soot (kajal), mixed with babool gum. Orange is used for skin, red for clothes and blue for water.'
    },

    hotspotArtworkImage: '/images/phad/decoder.jpg',
    hotspots: [
      {
        id: 'phad-1',
        name: 'Pabuji Rathore Charging',
        pinX: 61,
        pinY: 42,
        title: 'Pabuji Rathore (The Folk-Hero Deity)',
        symbolism: 'The hero stands in the middle, larger than everyone around him. He wears royal armour and a Rajput turban and holds his sacred lance forward.',
        cosmology: 'Pabuji was a hero of the 14th century who became a folk god of the Thar Desert. The Rebari herders worship him as the one who protects cattle, keeps his word and defends dharma.'
      },
      {
        id: 'phad-2',
        name: 'Kesar Kalmi Black Mare',
        pinX: 58,
        pinY: 56,
        title: 'Kesar Kalmi (The Legendary Black Mare)',
        symbolism: 'Pabuji’s black mare, with a flying mane, curved ears, festive tassels and galloping hooves. The holy woman Deval Charani gave her to him.',
        cosmology: 'She stands for loyalty, great speed and sacrifice. When she neighed, it meant that the sacred cattle of the herders were in danger and a battle was near.'
      },
      {
        id: 'phad-3',
        name: 'Jindrav Khinchi on Brown Steed',
        pinX: 35,
        pinY: 44,
        title: 'The Clash of Dharma (Pabuji vs. Jindrav Khinchi)',
        symbolism: 'The enemy in full armour, on a brown horse. His curved sword (talwar) meets Pabuji’s lance.',
        cosmology: 'It shows the fight over the stolen cattle of the Charani people. This is the great battle of the Phad.'
      },
      {
        id: 'phad-4',
        name: 'Rebari Camel Cavalry',
        pinX: 83,
        pinY: 68,
        title: 'Rebari Camel Cavalry & Desert Retinue',
        symbolism: 'Desert camels with decorated bridles and saddles carry Rajput scouts and warriors with shields (dhal).',
        cosmology: 'They show life in the Thar Desert, and the travelling Rebari herders who asked the Bhopas to sing of Pabuji’s glory.'
      },
      {
        id: 'phad-5',
        name: 'Celestial Deities in Clouds',
        pinX: 50,
        pinY: 15,
        title: 'Sacred Standards & Celestial Observers',
        symbolism: 'A blue god with four arms, heavenly apsaras and sacred drums (nagada) look down from chariots of cloud.',
        cosmology: 'The heavens watch and bless the hero as he gives his life on the battlefield (Veer Gati).'
      }
    ],

    gallery: [
      {
        id: 'p1',
        title: 'The Epic Saga of Pabuji: Narrative Registers & Royal Durbar',
        periodOrStyle: 'Detail from an old Pabuji scroll, National Museum, New Delhi',
        medium: 'Natural stone colours (kesariya, peori, geru, ramraj, kajal) on starched cotton',
        description: 'Pabuji sits in the middle of his court, larger than everyone else. He holds a flower, with his sword, his bow and his round shield beside him and a tall spear in front of him. Peacocks and winged women look down from the arch above.',
        imageUrl: '/images/phad/pabuji-court.jpg',
        palette: ['#E4764D', '#F2D19E', '#C78F42', '#84503A', '#63684F'],
        motifs: ['Pabuji at His Court', 'Shield, Sword and Bow', 'Spear', 'Flower in the Hand', 'Paired Peacocks', 'Arch with Winged Women']
      },
      {
        id: 'p2',
        title: 'The Great Battle: Pabuji vs. Jindrav Khinchi',
        periodOrStyle: 'Traditional Phad story scroll',
        medium: 'Natural stone colours on handwoven khaddar',
        description: 'Pabuji charges on his black mare with his lance raised against Jindrav Khinchi. Camel riders and fighting warriors are all around them, and the gods look on from above.',
        imageUrl: '/images/phad/battle.jpg',
        palette: ['#E4C597', '#79201A', '#AE3922', '#DD9123', '#6B6936', '#4D6B73', '#13120E'],
        motifs: ['Pabuji with Lance', 'Jindrav Khinchi with Shield', 'Camel Cavalry', 'Battle Standards', 'Celestial Deities']
      },
      {
        id: 'p3',
        title: 'Kesar Kalmi: The Legendary Black Mare in Royal Retinue',
        periodOrStyle: 'Detail from a traditional Phad scroll',
        medium: 'Mineral colours on khaddar',
        description: 'The famous black mare Kesar Kalmi gallops with a flying mane. Pabuji rides her with two flags and a lance, and his loyal riders and musicians surround him.',
        imageUrl: '/images/phad/mare.jpg',
        palette: ['#B23C22', '#E9CA9C', '#0C0C0C', '#DD9A2F', '#656235', '#595951'],
        motifs: ['Kesar Kalmi (Black Mare)', 'Pabuji with Lance', 'Royal Pennants', 'Dhol Musicians', 'Scalloped Arches']
      },
      {
        id: 'p4',
        title: 'Royal Procession: The Ceremonial Elephant & Red Stallion (Sawari)',
        periodOrStyle: 'Detail from a Pabuji scroll of 1938, painted by Jaravcand Josi of Bhilwara',
        medium: 'Natural stone colours with gum arabic on starched cotton',
        description: 'A procession (sawari). A black elephant with a richly patterned cloth carries two riders. One holds the goad, and the other holds a flower and a spear. A red horse stands before them.',
        imageUrl: '/images/phad/elephant-horse.jpg',
        palette: ['#130C02', '#B3410F', '#E8D299', '#3A1F02', '#68680B', '#C0880D'],
        motifs: ['Decorated Elephant', 'Red Horse', 'Rider with a Goad', 'Rider with Flower and Spear', 'Border of Coloured Squares']
      },
      {
        id: 'p5',
        title: 'Devnarayan Ki Phad: Enthroned on Cosmic Lotus',
        periodOrStyle: 'Devnarayan Phad (sacred to the Gurjar people)',
        medium: 'Mineral colours on handwoven khaddar',
        description: 'Devnarayan is honoured as a form of Lord Vishnu and as the guardian god of the Gurjar people. He sits on a large lotus under a snake with many heads, and his warrior brothers stand on both sides of him.',
        imageUrl: '/images/phad/devnarayan.jpg',
        palette: ['#7C1E1C', '#A13022', '#E29D1B', '#6A6B2F', '#ECD5B5', '#E6AE97', '#221411'],
        motifs: ['Devnarayan', 'Lotus Throne', 'Serpent Canopy', 'Warrior Brothers', 'Kamadhenu Cows']
      },
      {
        id: 'p6',
        title: 'The Living Portable Temple: Unfurled Pabuji Scroll',
        periodOrStyle: 'A Pabuji scroll of today, photographed in India in 2023',
        medium: 'Stone-ground colours (kesariya, ramraj, geru, peori) with gum arabic on starched, handwoven khaddar',
        description: 'A Pabuji scroll, opened out after dark and hung up for a performance. Such a scroll is usually about 15 feet long. It tells the whole journey of the folk god Pabuji, in heaven and in battle.',
        imageUrl: '/images/phad/bhopa.jpg',
        palette: ['#F4F4EC', '#ED4A45', '#FAB365', '#F0D04D', '#84914B', '#1854C1'],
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
    subtext: 'A group of craftspeople, started in 1996',
    giReg: 'A group that works to keep crafts alive',
    contact: 'paramparik@gmail.com',
    focus: 'Kalamkari, Gond, pottery and other traditional crafts',
    location: 'All over India',
    bannerImage: '/images/archives/paramparik_karigar.jpg',
    description: 'This group was started in 1996 to keep the traditional arts and crafts of India alive and to make them known. It helps craftspeople directly: it sells their work, holds workshops and organises exhibitions across India. You can find many crafts there, such as Kalamkari, Gond and pottery.'
  },
  {
    id: 'dwaraka-kalamkari',
    traditionKey: 'kalamkari',
    name: 'Dwaraka',
    subtext: 'Development of Women and Rural Artisans for Knowledge and Action',
    giReg: 'Srikalahasti Kalamkari has a GI registration (No. 28)',
    portalUrl: 'https://dwarakacommunity.org/',
    contact: 'anita.drrt@gmail.com',
    focus: 'Hand-painted Srikalahasti Kalamkari',
    location: 'Srikalahasti, Andhra Pradesh',
    bannerImage: '/images/archives/dwaraka_kalamkari.jpg',
    description: 'A non-profit group that has brought new life to hand-painted Kalamkari from the Srikalahasti area of Andhra Pradesh since 1998. It supports women who draw by hand with natural dyes, so that this old art is not pushed aside by cheap screen-printed copies.'
  },
  {
    id: 'chitrashala-phad',
    traditionKey: 'phad',
    name: 'Chitrashala by Kalyan Joshi',
    subtext: 'Started in 1960 as Joshi Kala Kunj by Shree Lal Joshi, who received the Padma Shri',
    giReg: 'A GI application for Phad painting was filed in 2024',
    portalUrl: 'https://www.phadchitra.com/',
    focus: 'Phad painting and storytelling with scrolls',
    location: 'Bhilwara, Rajasthan',
    bannerImage: '/images/archives/chitrashala_phad.jpg',
    description: 'Shree Lal Joshi, who received the Padma Shri, opened this school in Bhilwara, Rajasthan, in 1960. Its first name was Joshi Kala Kunj, and later it was called Chitrashala. It is one of the best-known places for keeping Phad painting alive. Today the master artist Kalyan Joshi leads it and teaches this old art of telling stories on a scroll.'
  },
  {
    id: 'nima-mithila',
    traditionKey: 'madhubani',
    name: 'National Institute of Mithila Art (NIMA)',
    subtext: 'A school for Mithila (Madhubani) painting',
    giReg: 'Madhubani painting has a GI registration (No. 37)',
    portalUrl: 'https://mithila-art.com/',
    focus: 'Mithila, or Madhubani, painting',
    location: 'Madhubani, Bihar',
    bannerImage: '/images/archives/mithila_art.jpg',
    description: 'A school, opened in 2019, that teaches the true styles of Madhubani (Mithila) painting and helps to keep them alive. In its certificate courses, students learn the style, the motifs and the traditional methods, so that the next generation can carry them on unchanged.'
  },
  {
    id: 'tribes-india',
    traditionKey: 'gond',
    name: 'Tribes India (TRIFED)',
    subtext: 'Part of the Ministry of Tribal Affairs, Government of India',
    giReg: 'A government body for tribal crafts',
    portalUrl: 'https://tribesindia.com/',
    secondaryUrl: 'https://trifed.tribal.gov.in/',
    focus: 'Tribal arts, such as Gond, Warli, Saura and Pithora',
    location: 'New Delhi and all over India',
    bannerImage: '/images/archives/tribes_india.jpg',
    description: 'TRIFED, the Tribal Cooperative Marketing Development Federation of India, is a government agency under the Ministry of Tribal Affairs. Tribes India is its best-known project. It sells genuine tribal products, so that artists, among them Gond and Warli painters, get a fair price and are protected.'
  },
  {
    id: 'dastkari-haat-samiti',
    name: 'Dastkari Haat Samiti',
    subtext: 'A national crafts association, started by Jaya Jaitly in 1986',
    giReg: 'About 1,500 members',
    portalUrl: 'https://dastkarihaat.com/',
    focus: 'Handicrafts and handlooms from all over India',
    location: 'New Delhi and all over India',
    bannerImage: '/images/archives/dastkari_haat.jpg',
    description: 'A national association of Indian craftspeople, started by Jaya Jaitly in 1986. It has about 1,500 members, craftspeople and groups. It wants them to be respected and paid fairly, and to sell straight to buyers at bazaars (haats) and exhibitions, with no middlemen in between.'
  }
];
