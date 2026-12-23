import { TraditionData, VerifiedCollection, TraditionKey } from '../types';

export const TRADITIONS: Record<TraditionKey, TraditionData> = {
  kalamkari: {
    key: 'kalamkari',
    route: '/tradition/kalamkari',
    name: 'Srikalahasti & Machilipatnam Kalamkari',
    zone: 'South India',
    state: 'Andhra Pradesh (Srikalahasti and the Coromandel coast)',
    summary: 'Cotton cloth drawn with a bamboo pen or printed with carved wooden blocks, then coloured with dyes made from plants and iron.',
    heroImage: '/art/kalamkari-gita.jpg',
    giStatus: 'GI Registered (Craft No. 28)',
    cooperativeName: 'DWARAKA (Development of Weavers and Rural Artisans)',
    cooperativeUrl: 'https://dwarakaart.com',

    sacredPurpose: {
      title: 'Stories for the temple',
      description: 'Long painted cloths hung in temples and on temple chariots. People who could not read Sanskrit could follow the Ramayana, the Mahabharata and the Puranas from the pictures.',
      details: 'The cloth is prepared with buffalo milk and myrobalan, a sour nut, and washed in the river many times before it is finished.'
    },
    oralHeritage: {
      title: 'Sung while it is shown',
      instrument: 'Mridangam, tambura and talam',
      description: 'Singers performed the epics in temple halls while listeners looked at the painted panels.',
      recitationTradition: 'Each part of the song matches a panel on the cloth, so the pictures and the singing move along together.'
    },
    materialCraft: {
      title: 'Milk, iron and a bamboo pen',
      canvasSubstrate: 'Plain cotton soaked in myrobalan and raw buffalo milk. The fat in the milk stops the ink from spreading.',
      tools: 'A pointed bamboo or date-palm pen, the kalam, with a ball of wool tied on to hold the ink. In Machilipatnam, carved teak blocks.',
      pigmentsAndBinders: 'Black comes from rusted iron left for 21 days with palm jaggery. Red comes from chay root or madder with alum, blue from indigo and yellow from pomegranate rind.'
    },

    hotspotArtworkImage: '/art/kalamkari-peacock.jpg',
    hotspotArtworkAspect: '1700 / 1275',
    hotspots: [
      {
        id: 'kalamkari-1',
        name: 'The vine',
        pinX: 63,
        pinY: 30,
        title: 'One vine, the whole cloth',
        symbolism: 'A pale stem curls across the cloth and carries every flower and leaf.',
        cosmology: 'Flowering trees and vines are among the oldest Kalamkari patterns. A tree that never stops growing stands for plenty.'
      },
      {
        id: 'kalamkari-2',
        name: 'The peacock',
        pinX: 47,
        pinY: 45,
        title: 'The peacock',
        symbolism: 'A red head, a green scaled neck and a long blue and yellow tail, all outlined with the pen first.',
        cosmology: 'The peacock dances when the rains come, so in Indian art it is a sign of rain, beauty and joy.'
      },
      {
        id: 'kalamkari-3',
        name: 'A lotus',
        pinX: 83,
        pinY: 60,
        title: 'The lotus',
        symbolism: 'Lotuses in red, green and yellow, each petal outlined and then filled with one flat colour.',
        cosmology: 'The lotus grows clean out of muddy water. It stands for purity and is the seat of many gods.'
      },
      {
        id: 'kalamkari-4',
        name: 'White leaves',
        pinX: 12,
        pinY: 26,
        title: 'Leaves left white',
        symbolism: 'Hundreds of small round leaves in the colour of the bare cloth, with a few red veins.',
        cosmology: 'The dark colour is painted around the leaves, not over them. The white you see is the cotton itself.'
      },
      {
        id: 'kalamkari-5',
        name: 'The border',
        pinX: 31,
        pinY: 84,
        title: 'The border',
        symbolism: 'Half lotuses under pointed arches run along the bottom edge.',
        cosmology: 'A border closes the picture the way a frame does. On temple cloths it separates the story from the world outside it.'
      }
    ],

    gallery: [
      {
        id: 'k1',
        title: 'Flowering vine chintz',
        periodOrStyle: 'Old palampore from the Coromandel coast',
        medium: 'Dyed cotton',
        description: 'Red flowers and blue-green leaves around a medallion. Cloths like this were made in India and sold across Asia and Europe.',
        imageUrl: '/art/kalamkari-chintz.jpg',
        palette: ['#585956', '#AA584F', '#B28E75', '#768481', '#D7BB99'],
        motifs: ['Flowers', 'Vine', 'Medallion']
      },
      {
        id: 'k2',
        title: 'Vishnu on the serpent Ananta',
        periodOrStyle: 'Narrative cloth',
        medium: 'Hand-drawn and dyed cotton',
        description: 'Vishnu rests in the middle. Around him are rows of small panels, one scene after another, like the pages of a comic.',
        imageUrl: '/art/kalamkari-vishnu.jpg',
        palette: ['#694832', '#907046', '#817C7F', '#AF935F', '#F8F7F6'],
        motifs: ['Vishnu', 'Ananta', 'Story panels']
      },
      {
        id: 'k3',
        title: 'Peacock among lotuses',
        periodOrStyle: 'Hand-painted, Srikalahasti',
        medium: 'Hand-painted cotton',
        description: 'A peacock on a dark cloth full of lotuses. Look at how the outline is drawn first and the colour filled in after.',
        imageUrl: '/art/kalamkari-peacock.jpg',
        palette: ['#434244', '#916552', '#A28E61', '#286B83', '#B0A38C'],
        motifs: ['Peacock', 'Lotus', 'Vine']
      },
      {
        id: 'k4',
        title: 'The avatars of Vishnu',
        periodOrStyle: 'Block-printed and painted cloth, British Museum',
        medium: 'Dyed cotton',
        description: 'The ten forms Vishnu takes, each in a separate box around a large lotus.',
        imageUrl: '/art/kalamkari-avatars.jpg',
        palette: ['#563940', '#8A6A6D', '#90807F', '#A79C9D', '#D3CECD'],
        motifs: ['Dashavatara', 'Lotus', 'Chevron border']
      },
      {
        id: 'k5',
        title: 'A large story cloth',
        periodOrStyle: 'Museum display',
        medium: 'Dyed cotton',
        description: 'One circle in the middle and dozens of scenes around it. The lights in the photo are reflections on the museum glass.',
        imageUrl: '/art/kalamkari-hanging.jpg',
        palette: ['#331A0B', '#592D10', '#75461B', '#925822', '#C5AA7D'],
        motifs: ['Story panels', 'Central circle']
      },
      {
        id: 'k6',
        title: 'Krishna speaks to Arjuna',
        periodOrStyle: 'Scene from the Mahabharata',
        medium: 'Pen-drawn and dyed cotton',
        description: 'Arjuna folds his hands and listens while Krishna gives him the teaching of the Gita. Their chariot waits with its white horses.',
        imageUrl: '/art/kalamkari-gita.jpg',
        palette: ['#522519', '#A4542F', '#C69553', '#A87D86', '#D0C2A2'],
        motifs: ['Krishna', 'Arjuna', 'Chariot and horses']
      }
    ],

    quiz: [
      {
        id: 1,
        question: 'Why is cotton treated with raw buffalo milk before a Kalamkari is painted?',
        options: [
          'It gives the finished cloth a glossy white shine',
          'It keeps insects away while the cloth dries outdoors',
          'It makes the cloth waterproof for use in temples',
          'It coats the fibres so the dye does not spread'
        ],
        correctIndex: 3,
        explanation: 'Buffalo milk is full of fat and protein. They settle on the cotton and stop the ink from running along the threads.'
      },
      {
        id: 2,
        question: 'How is kasimi, the black outline ink, made in Srikalahasti?',
        options: [
          'By fermenting rusted iron with palm jaggery for 21 days',
          'By mixing lamp soot with tamarind paste and river water',
          'By boiling pomegranate rind with mustard oil for a day',
          'By grinding black river stone into rice starch and water'
        ],
        correctIndex: 0,
        explanation: 'Iron and palm jaggery ferment in a clay pot for about 21 days. The liquid turns a deep black when it touches cloth treated with myrobalan.'
      },
      {
        id: 3,
        question: 'Which motif is shown in this close-up of a Srikalahasti Kalamkari, and what does it stand for?',
        options: [
          'A pheasant, a sign of the royal hunt and the court',
          'A peacock, a sign of watchfulness and immortality',
          'A waterbird, a sign of the monsoon floods and rain',
          'An eagle, a sign of offerings carried to the temple'
        ],
        correctIndex: 1,
        explanation: 'Peacocks appear again and again in Srikalahasti cloths. They stand for watchfulness and for a life that does not end.',
        motifCrop: {
          imageSrc: '/art/kalamkari-peacock.jpg',
          x: 47,
          y: 45,
          zoom: 2.2
        }
      },
      {
        id: 4,
        question: 'Which plant gives Kalamkari its deep red?',
        options: [
          'Beetroot, crushed and soaked in water',
          'Hibiscus flowers, dried and powdered',
          'Chay root or madder, boiled with alum',
          'Red sandalwood, ground and mixed with oil'
        ],
        correctIndex: 2,
        explanation: 'Chay root and madder both contain a red dye. Alum fixes that dye to the cloth.'
      },
      {
        id: 5,
        question: 'Why is Kalamkari cloth washed again and again in a flowing river?',
        options: [
          'To shrink the cloth to its final size before it is sold',
          'To wash out loose dye without staining the white areas',
          'To soften the cotton so the bamboo pen can glide over it',
          'To bleach the outlines so that new colours can be added'
        ],
        correctIndex: 1,
        explanation: 'The moving water carries loose dye away before it can settle on the parts that should stay white.'
      }
    ]
  },

  warli: {
    key: 'warli',
    route: '/tradition/warli',
    name: 'Warli (Varli) Tribal Art',
    zone: 'West India',
    state: 'Maharashtra (the north Sahyadri hills, Palghar and Thane)',
    summary: 'White rice paste on red earth walls. Circles, triangles and lines are enough to draw a whole village.',
    heroImage: '/art/warli-spiral.jpg',
    giStatus: 'GI Reg. No. 239 (2014)',
    cooperativeName: 'AYSS (Adivasi Yuva Seva Sangh) & Warli Art Foundation',

    sacredPurpose: {
      title: 'Painted for a wedding',
      description: 'Before a Warli wedding, women paint a square called the chauk on the wall of the house. The mother goddess Palghat sits inside it and blesses the couple.',
      details: 'Married women, the Savasinis, paint it. A priestess, the Dhavaleri, sings and guides them. The wedding is not complete without it.'
    },
    oralHeritage: {
      title: 'The tarpa and the spiral',
      instrument: 'The tarpa, a wind instrument made from a dried gourd and bamboo',
      description: 'At harvest time one person plays the tarpa and everyone else joins hands and dances around them in a spiral. The dancers never turn their backs to the player.',
      recitationTradition: 'Wedding songs tell how the world began. They name Hirva, the spirit of plants, and Waghya, the tiger spirit.'
    },
    materialCraft: {
      title: 'Rice, red earth and a chewed stick',
      canvasSubstrate: 'A wall of woven reeds covered with mud and cow dung, then washed with geru, a red earth.',
      tools: 'A bamboo stick chewed at one end until it works like a brush.',
      pigmentsAndBinders: 'Rice soaked overnight and ground to a paste, mixed with water and gum from the babool tree.'
    },

    hotspotArtworkImage: '/art/warli-spiral.jpg',
    hotspotArtworkAspect: '1600 / 1200',
    hotspots: [
      {
        id: 'warli-1',
        name: 'The tarpa player',
        pinX: 50.5,
        pinY: 51.5,
        title: 'The musician in the middle',
        symbolism: 'One person stands at the centre and blows into a long curved horn. That is the tarpa.',
        cosmology: 'The dancers follow the sound and never turn their backs to the player.'
      },
      {
        id: 'warli-2',
        name: 'The dancers',
        pinX: 62.5,
        pinY: 52,
        title: 'The spiral of dancers',
        symbolism: 'Men and women hold hands in one long line that winds round and round.',
        cosmology: 'The line has no clear start or end, like the seasons and the farming year.'
      },
      {
        id: 'warli-3',
        name: 'Two triangles',
        pinX: 37.5,
        pinY: 49.5,
        title: 'Two triangles make a person',
        symbolism: 'Every body is two triangles that touch at the waist, with a circle for the head.',
        cosmology: 'The two triangles are often explained as a balance between sky and earth.'
      },
      {
        id: 'warli-4',
        name: 'The tree',
        pinX: 83.5,
        pinY: 31,
        title: 'The tree',
        symbolism: 'A tall tree with thin, even branches, standing outside the dance.',
        cosmology: 'Warli life depends on the forest for food, wood and shade, so trees are in almost every painting.'
      },
      {
        id: 'warli-5',
        name: 'The hut',
        pinX: 70.5,
        pinY: 93,
        title: 'The village hut',
        symbolism: 'A small house with a thatched roof, with people busy around it.',
        cosmology: 'The dance belongs to the whole village, so the homes are in the picture too.'
      }
    ],

    gallery: [
      {
        id: 'w1',
        title: 'The wedding square',
        periodOrStyle: 'Sabarmati Ashram, Ahmedabad',
        medium: 'White paint on a red wall',
        description: 'A couple holds hands inside a square with many borders. This is the chauk that is painted for weddings.',
        imageUrl: '/art/warli-chauk.jpg',
        palette: ['#3D211B', '#5D2820', '#8E564A', '#A28679', '#C9BAB6'],
        motifs: ['Chauk', 'Couple', 'Borders']
      },
      {
        id: 'w2',
        title: 'The tarpa dance',
        periodOrStyle: 'By Jivya Soma Mashe, Thane district',
        medium: 'Acrylic and cow dung on canvas, 2003',
        description: 'Hundreds of dancers wind around one musician. Look at the edges for the rest of the village at work.',
        imageUrl: '/art/warli-spiral.jpg',
        palette: ['#453127', '#4E3329', '#6B5A55', '#8A7871', '#BDB7B7'],
        motifs: ['Tarpa dance', 'Spiral', 'Village life']
      },
      {
        id: 'w3',
        title: 'Carrying things home',
        periodOrStyle: 'Mural at Borivali station, Mumbai',
        medium: 'Dark blue paint on a yellow wall',
        description: 'People carry wood and baskets on their heads past a huge tree. Today Warli figures are painted on stations and streets too.',
        imageUrl: '/art/warli-station.jpg',
        palette: ['#534F43', '#8B784B', '#A9955D', '#C8B06F', '#CABA8A'],
        motifs: ['Tree', 'People carrying loads']
      },
      {
        id: 'w4',
        title: 'The rice year',
        periodOrStyle: 'Four scenes in one painting',
        medium: 'White paint on red ground',
        description: 'Cutting the field, carrying the rice, pounding it and cooking it. Each box is one part of the work.',
        imageUrl: '/art/warli-farming.jpg',
        palette: ['#7A2E14', '#97472C', '#A86B56', '#B68875', '#C9B7B1'],
        motifs: ['Rice field', 'Harvest', 'Pounding grain', 'Hut']
      },
      {
        id: 'w5',
        title: 'A painted house',
        periodOrStyle: 'Sanjay Gandhi National Park, Mumbai',
        medium: 'Painted house wall',
        description: 'This is where the art began, on the wall of a home. The white figures cover the whole front.',
        imageUrl: '/art/warli-house.jpg',
        palette: ['#1C1A1B', '#585148', '#7F8669', '#9DA09A', '#FAFBFB'],
        motifs: ['House wall', 'Forest']
      },
      {
        id: 'w6',
        title: 'Dancers in a circle',
        periodOrStyle: 'Wall painting',
        medium: 'White paint on a mud wall',
        description: 'Twelve dancers with joined hands, seen from above, with the tarpa player in the middle.',
        imageUrl: '/art/warli-circle.jpg',
        palette: ['#53432F', '#71644F', '#87755B', '#918775', '#ADB5B8'],
        motifs: ['Tarpa dance', 'Circle']
      }
    ],

    quiz: [
      {
        id: 1,
        question: 'What do the two joined triangles in a Warli figure stand for?',
        options: [
          'The two hills beside the village',
          'The bride and groom at a wedding',
          'The balance between sky and earth',
          'The sowing and harvest seasons'
        ],
        correctIndex: 2,
        explanation: 'The upper triangle points to the sky and the lower one to the earth. A person is where the two meet.'
      },
      {
        id: 2,
        question: 'What is a tarpa, and why does it matter in Warli life?',
        options: [
          'A wind instrument whose sound leads the spiral dance',
          'A clay oven where bread is baked for village weddings',
          'A carved wooden shield carried in the harvest festival',
          'A stone pestle used to grind rice for the wall paintings'
        ],
        correctIndex: 0,
        explanation: 'The tarpa is made from a dried gourd and bamboo. Its sound leads the harvest dance.'
      },
      {
        id: 3,
        question: 'Who is shown at the centre in this close-up of a Warli painting, and what are they doing?',
        options: [
          'The village headman, settling a dispute over land',
          'A hunter, blowing a horn to begin the deer hunt',
          'A guard, sounding a warning to protect the village',
          'The tarpa player, leading the dancers in a spiral'
        ],
        correctIndex: 3,
        explanation: 'The tarpa player stands in the middle and the dancers never turn their backs to them.',
        motifCrop: {
          imageSrc: '/art/warli-spiral.jpg',
          x: 50.5,
          y: 51.5,
          zoom: 2.8
        }
      },
      {
        id: 4,
        question: 'Who are the Savasini and Dhavaleri in Warli culture?',
        options: [
          'The musicians who play at the harvest dance each year',
          'The women who paint and bless the marriage square',
          'The weavers who make clothes for the village elders',
          'The traders who carry Warli paintings to city markets'
        ],
        correctIndex: 1,
        explanation: 'Savasinis are married women and the Dhavaleri is the priestess who sings. Together they make the wedding square.'
      },
      {
        id: 5,
        question: 'What is the white paint in a traditional Warli wall painting made from?',
        options: [
          'Chalk rock crushed and soaked in milk',
          'River clay washed and strained through cloth',
          'Burnt limestone mixed with vegetable oil',
          'Rice ground to a paste with water and gum'
        ],
        correctIndex: 3,
        explanation: 'The rice is soaked overnight, ground on a stone and mixed with water and babool gum.'
      }
    ]
  },

  madhubani: {
    key: 'madhubani',
    route: '/tradition/madhubani',
    name: 'Madhubani (Mithila) Painting',
    zone: 'East India',
    state: 'Bihar (Madhubani, Darbhanga and Jitwarpur, in the Mithila region)',
    summary: 'Bright, crowded pictures first painted by women on the walls of their homes, with a double outline and no empty space.',
    heroImage: '/art/madhubani-stall.jpg',
    giStatus: 'GI Reg. No. 37 (2007)',
    cooperativeName: 'Mithila Art Institute / SEWA Mithila',

    sacredPurpose: {
      title: 'For the wedding room',
      description: 'Women paint the kohbar, the room where a newly married couple first sits together. Lotus, bamboo and fish are painted there as wishes for a happy marriage and children.',
      details: 'The outside world noticed these paintings in 1934, when W. G. Archer saw them on walls broken open by an earthquake. For festivals, women also draw aripana on the floor with rice paste.'
    },
    oralHeritage: {
      title: 'Songs of Sita',
      instrument: 'Dholak, harmonium and ektara',
      description: 'Women sing in Maithili while they paint. Many of the songs are about the wedding of Sita and Rama, because Sita is said to come from Mithila.',
      recitationTradition: 'The songs carry blessings, and they also carry the know-how of plants and colours from mothers to daughters.'
    },
    materialCraft: {
      title: 'Lamp soot and turmeric',
      canvasSubstrate: 'Mud walls washed with rice paste, or handmade paper treated with cow dung.',
      tools: 'A split bamboo stick for lines, a matchstick for the finest ones and cotton on a stick to fill in colour.',
      pigmentsAndBinders: 'Black from lamp soot, yellow from turmeric, green from bilva leaves, blue from indigo, orange from palash flowers and red from sindoor.'
    },

    hotspotArtworkImage: '/art/madhubani-decoder.jpg',
    hotspotArtworkAspect: '1300 / 1575',
    hotspots: [
      {
        id: 'madhubani-1',
        name: 'Lotus petals',
        pinX: 80,
        pinY: 57,
        title: 'The lotus ring',
        symbolism: 'Pink petals all the way round the circle turn it into one large lotus.',
        cosmology: 'The lotus is a sign of purity. In wedding paintings it stands for the bride.'
      },
      {
        id: 'madhubani-2',
        name: 'The fish',
        pinX: 54,
        pinY: 51,
        title: 'The fish',
        symbolism: 'A red and white fish with a round eye and a net of scales, lying across the peacock.',
        cosmology: 'Fish stand for plenty and for children. They are painted for weddings and good luck.'
      },
      {
        id: 'madhubani-3',
        name: 'The tree',
        pinX: 47,
        pinY: 83,
        title: 'The tree',
        symbolism: 'A trunk with black and white bands. Its branches fill every corner with leaves and yellow fruit.',
        cosmology: 'A tree with birds and fruit is a wish for a family that keeps growing.'
      },
      {
        id: 'madhubani-4',
        name: 'The peacock',
        pinX: 33,
        pinY: 42,
        title: 'The peacock',
        symbolism: 'A blue peacock curls round to fit the circle, with its feathers opened behind it.',
        cosmology: 'The peacock is a bird of the rains and a sign of love.'
      },
      {
        id: 'madhubani-5',
        name: 'The border',
        pinX: 92,
        pinY: 47,
        title: 'The border',
        symbolism: 'Rows of triangles filled with fine lines, and small white squares inside them.',
        cosmology: 'Madhubani painters leave no empty space. The border holds the picture together.'
      }
    ],

    gallery: [
      {
        id: 'm1',
        title: 'An exhibition wall',
        periodOrStyle: 'Exhibition in Navi Mumbai',
        medium: 'Paintings on paper',
        description: 'Framed paintings along a wall. The same subjects keep coming back: gods, weddings, trees and birds.',
        imageUrl: '/art/madhubani-exhibition.jpg',
        palette: ['#181815', '#5A5239', '#75837C', '#A39A5C', '#B1B7B3'],
        motifs: ['Exhibition', 'Framed paintings']
      },
      {
        id: 'm2',
        title: 'Peacock and fish',
        periodOrStyle: 'By Bhuvana Meenakshi',
        medium: 'Paint on paper, with small mirrors',
        description: 'A peacock and a fish share one circle inside a lotus. A tree grows around them and triangles make the frame.',
        imageUrl: '/art/madhubani-peacock.jpg',
        palette: ['#151C1A', '#535549', '#896166', '#D9B52C', '#C8CDCB'],
        motifs: ['Peacock', 'Fish', 'Lotus', 'Tree']
      },
      {
        id: 'm3',
        title: 'At the painter’s stall',
        periodOrStyle: 'Photo of a stall',
        medium: 'Paintings on paper',
        description: 'Hundreds of paintings around one seller, in colour and in plain black lines.',
        imageUrl: '/art/madhubani-stall.jpg',
        palette: ['#2E2C2D', '#635F60', '#9C675D', '#868883', '#ACABAB'],
        motifs: ['Line work', 'Filled colour', 'Stall']
      },
      {
        id: 'm4',
        title: 'A stack of paintings',
        periodOrStyle: 'Detail of the same stall',
        medium: 'Paintings on paper',
        description: 'Look at the pink border, the fish swimming around the edge and the people resting under a tree.',
        imageUrl: '/art/madhubani-stack.jpg',
        palette: ['#4A474D', '#A17A7E', '#617296', '#9EA0A3', '#C9BDC2'],
        motifs: ['Fish', 'Tree', 'Flower border']
      },
      {
        id: 'm5',
        title: 'Choosing a painting',
        periodOrStyle: 'Photo of a shop',
        medium: 'Paintings on paper',
        description: 'A buyer and a seller talk over a pile of paintings. Selling work like this is how many families now live.',
        imageUrl: '/art/madhubani-shop.jpg',
        palette: ['#382929', '#605659', '#9A645E', '#908A83', '#B5B1AE'],
        motifs: ['Shop', 'Framed paintings']
      },
      {
        id: 'm6',
        title: 'Krishna and Radha',
        periodOrStyle: 'Little World museum, Aichi, Japan',
        medium: 'Large painting with fine lines',
        description: 'Krishna plays the flute and Radha stands close to him. The painting is taller than a person.',
        imageUrl: '/art/madhubani-krishna.jpg',
        palette: ['#4E392B', '#64655E', '#8C765C', '#9E8E70', '#878C8A'],
        motifs: ['Krishna', 'Radha', 'Flute']
      }
    ],

    quiz: [
      {
        id: 1,
        question: 'What is the difference between the Kachni and Bharni styles?',
        options: [
          'Kachni uses fine lines, while Bharni fills shapes with colour',
          'Kachni is painted on cloth, while Bharni is painted on walls',
          'Kachni shows only animals, while Bharni shows gods and people',
          'Kachni is made for weddings, while Bharni is made for harvests'
        ],
        correctIndex: 0,
        explanation: 'Kachni comes from the word for line and Bharni from the word for filling. Many painters use both in one picture.'
      },
      {
        id: 2,
        question: 'In a Kohbar marriage painting, what do the lotus and the bamboo stand for?',
        options: [
          'The sun and the moon',
          'The river and the forest',
          'The bride and the groom',
          'The home and the temple'
        ],
        correctIndex: 2,
        explanation: 'The lotus stands for the bride and the bamboo for the groom and his family line.'
      },
      {
        id: 3,
        question: 'Which animal shares the circle with the peacock in this Madhubani painting, and what does it stand for?',
        options: [
          'A turtle, for a long life and patience',
          'A snake, for good rain in the fields',
          'A small bird, for safety from bad luck',
          'A fish, for plenty and for children'
        ],
        correctIndex: 3,
        explanation: 'The fish is a sign of plenty and of children, so it is painted for weddings.',
        motifCrop: {
          imageSrc: '/art/madhubani-decoder.jpg',
          x: 48,
          y: 49,
          zoom: 2.0
        }
      },
      {
        id: 4,
        question: 'How is yellow paint traditionally made in Mithila villages?',
        options: [
          'By boiling marigold petals in mustard oil',
          'By grinding turmeric with milk or tree gum',
          'By crushing yellow sandstone with rice water',
          'By soaking mango bark in lime water overnight'
        ],
        correctIndex: 1,
        explanation: 'Turmeric root is ground and mixed with milk or gum. It gives a warm yellow.'
      },
      {
        id: 5,
        question: 'What is Aripana?',
        options: [
          'A floor drawing made with rice paste',
          'A clay pot used in wedding ceremonies',
          'A cotton sari worn only by the bride',
          'A song that women sing while painting'
        ],
        correctIndex: 0,
        explanation: 'Aripana is drawn on the floor with the fingers, using rice paste, for festivals and weddings.'
      }
    ]
  },

  gond: {
    key: 'gond',
    route: '/tradition/gond',
    name: 'Gond (Pardhan Gond) Tribal Art',
    zone: 'Central India',
    state: 'Madhya Pradesh (Dindori, Mandla and Patangarh)',
    summary: 'Animals, birds and trees filled from edge to edge with fine lines and dots. Every artist has a pattern of their own.',
    heroImage: '/art/gond-tiger.jpg',
    giStatus: 'GI Reg. No. 701 (2023)',
    cooperativeName: 'TRIFED Central Gondwana Guild / Bharat Bhavan',
    cooperativeUrl: 'https://tribesindia.com',

    sacredPurpose: {
      title: 'From the wall to paper',
      description: 'Gond families paint patterns called digna on the mud walls and floors of their homes, to welcome good luck and the gods of the forest.',
      details: 'In the early 1980s Jangarh Singh Shyam began painting on paper and canvas at Bharat Bhavan in Bhopal. Many Pardhan Gond artists followed, and the style is now called Jangarh Kalam.'
    },
    oralHeritage: {
      title: 'The bana and its singers',
      instrument: 'The bana, a three-string fiddle played with a bow',
      description: 'The Pardhans were the singers of the Gond people. They went from house to house, played the bana and sang the histories of each family.',
      recitationTradition: 'The songs tell of the god Bara Dev, the mahua tree and how the world was made. Many paintings show the same stories.'
    },
    materialCraft: {
      title: 'Clay, soot and tiny dots',
      canvasSubstrate: 'Mud walls first. Today, paper and canvas.',
      tools: 'Fine brushes, sharpened sticks and pens for the lines and dots that fill each shape.',
      pigmentsAndBinders: 'White clay (chui mitti), yellow clay, red soil and charcoal. Most painters today use acrylic colours.'
    },

    hotspotArtworkImage: '/art/gond-tiger.jpg',
    hotspotArtworkAspect: '1125 / 1500',
    hotspots: [
      {
        id: 'gond-1',
        name: 'The tiger’s head',
        pinX: 15,
        pinY: 65,
        title: 'The tiger',
        symbolism: 'An open mouth, a round eye and small ears, seen from the side.',
        cosmology: 'In Gond stories the tiger guards the forest and is linked with the great god Bara Dev.'
      },
      {
        id: 'gond-2',
        name: 'The stripes',
        pinX: 47,
        pinY: 72,
        title: 'Lines inside lines',
        symbolism: 'Black stripes, and between them rows of thin lines that follow the shape of the body.',
        cosmology: 'Each Gond artist fills shapes with their own pattern, almost like a signature.'
      },
      {
        id: 'gond-3',
        name: 'The trunk',
        pinX: 47,
        pinY: 42,
        title: 'The tree',
        symbolism: 'A straight trunk rises from the tiger’s back and opens into branches.',
        cosmology: 'Animals and trees grow into each other in Gond painting. The idea is that everything alive is connected.'
      },
      {
        id: 'gond-4',
        name: 'The bird',
        pinX: 62,
        pinY: 28,
        title: 'The small bird',
        symbolism: 'One yellow bird with a blue wing sits alone in all that green.',
        cosmology: 'Birds carry messages in many Gond stories.'
      },
      {
        id: 'gond-5',
        name: 'The paws and roots',
        pinX: 22,
        pinY: 87,
        title: 'Feet and roots',
        symbolism: 'The tiger’s paws and the roots of the tree reach the ground in the same place.',
        cosmology: 'The tiger and the forest stand on the same earth. One does not live without the other.'
      }
    ],

    gallery: [
      {
        id: 'g1',
        title: 'Elephant with a tree',
        periodOrStyle: 'Pardhan Gond painting',
        medium: 'Paint on paper',
        description: 'The elephant’s trunk turns into a branch and the branch turns into a whole tree.',
        imageUrl: '/art/gond-elephant.jpg',
        palette: ['#236240', '#895946', '#3165B3', '#AEAFAE', '#D2D0D2'],
        motifs: ['Elephant', 'Tree', 'Berries']
      },
      {
        id: 'g2',
        title: 'Tiger under a tree',
        periodOrStyle: 'Pardhan Gond painting',
        medium: 'Paint on paper',
        description: 'A tiger with a tree growing from its back and one small bird above it.',
        imageUrl: '/art/gond-tiger.jpg',
        palette: ['#2E5A3B', '#B04B35', '#378B53', '#B1AEB1', '#D1CFD1'],
        motifs: ['Tiger', 'Tree', 'Bird']
      },
      {
        id: 'g3',
        title: 'A peacock family',
        periodOrStyle: 'Pardhan Gond painting',
        medium: 'Paint on paper',
        description: 'Peacocks and a small bird under a berry tree. Every part of the feathers has a different pattern.',
        imageUrl: '/art/gond-peacocks.jpg',
        palette: ['#34543E', '#AA433B', '#697689', '#B1B0B0', '#D1CFD1'],
        motifs: ['Peacock', 'Tree', 'Berries']
      },
      {
        id: 'g4',
        title: 'The big bird',
        periodOrStyle: 'Pardhan Gond painting',
        medium: 'Paint on paper',
        description: 'A large bird stands on a rock while four small ones feed on red flowers.',
        imageUrl: '/art/gond-bird.jpg',
        palette: ['#59503B', '#A85948', '#748459', '#ACA8A6', '#CCCECF'],
        motifs: ['Bird', 'Flowers', 'Tree']
      },
      {
        id: 'g5',
        title: 'Collecting fruit',
        periodOrStyle: 'By Durga Bai Vyam',
        medium: 'Paint on paper',
        description: 'Two women fill their baskets under a tree while black birds watch from the branches.',
        imageUrl: '/art/gond-durgabai.jpg',
        palette: ['#5B624A', '#B3693D', '#548F77', '#DE9B30', '#D4D2C3'],
        motifs: ['Tree', 'Baskets', 'Birds']
      },
      {
        id: 'g6',
        title: 'Painting birds on a wall',
        periodOrStyle: 'Photo from Madhya Pradesh',
        medium: 'Wall painting in progress',
        description: 'The birds are drawn in white first, then painted, then filled with small marks one by one.',
        imageUrl: '/art/gond-artist.jpg',
        palette: ['#1C211D', '#515145', '#848777', '#A7AAA2', '#C0C7C2'],
        motifs: ['Artist at work', 'Birds']
      }
    ],

    quiz: [
      {
        id: 1,
        question: 'What is Jangarh Singh Shyam known for?',
        options: [
          'Collecting old Gond paintings for a museum in Bhopal',
          'Taking Gond wall painting onto paper and canvas',
          'Translating Gond songs and stories into Hindi books',
          'Teaching wood carving in the villages of his region'
        ],
        correctIndex: 1,
        explanation: 'Jangarh Singh Shyam (1962 to 2001) painted at Bharat Bhavan in Bhopal. The style that grew from his work is called Jangarh Kalam.'
      },
      {
        id: 2,
        question: 'What is the bana, and how is it linked to Gond patterns?',
        options: [
          'A woven hat whose weave is copied in the patterns',
          'A red berry whose juice colours the dots and lines',
          'A fiddle whose music inspires the dots and dashes',
          'A grinding stone whose marks are copied in the art'
        ],
        correctIndex: 2,
        explanation: 'The bana is the fiddle of the Pardhan singers. Artists compare their dots and dashes to its music.'
      },
      {
        id: 3,
        question: 'What does the animal in this close-up of a Gond painting stand for?',
        options: [
          'A warning to travellers who enter the forest at night',
          'A royal hunting badge used by the old Gondwana kings',
          'A pet kept by the village to guard its grain and cattle',
          'Bara Dev in the form of a tiger, guarding the forest'
        ],
        correctIndex: 3,
        explanation: 'Bara Dev is the great god of the Gond people. In the forest he can appear as a tiger.',
        motifCrop: {
          imageSrc: '/art/gond-tiger.jpg',
          x: 23,
          y: 66,
          zoom: 2.4
        }
      },
      {
        id: 4,
        question: 'In Gond art, what does a deer whose antlers grow into a tree tell us?',
        options: [
          'All living things share one spirit',
          'Deer hide from tigers among the trees',
          'The kings of Gondwana ruled the forest',
          'The deer return when the trees flower'
        ],
        correctIndex: 0,
        explanation: 'Animals and trees often grow into each other in Gond art, because people, animals and plants belong to one world.'
      },
      {
        id: 5,
        question: 'What did Gond painting on paper and canvas grow out of?',
        options: [
          'Patterns stitched onto woollen blankets for winter',
          'Figures carved into the wooden doors of the temples',
          'Digna patterns painted on the mud walls of homes',
          'Hunting scenes cast in metal on spears and shields'
        ],
        correctIndex: 2,
        explanation: 'Digna patterns were painted on walls, floors and stoves long before anyone painted on paper.'
      }
    ]
  },

  phad: {
    key: 'phad',
    route: '/tradition/phad',
    name: 'Phad (Scroll Painting) of Rajasthan',
    zone: 'North India',
    state: 'Rajasthan (Bhilwara and Shahpura)',
    summary: 'A painted cloth as long as a room. Singers unroll it after dark and sing the story of the hero Pabuji until morning.',
    heroImage: '/art/phad-pabuji.jpg',
    giStatus: 'GI Reg. No. 132 (2010)',
    cooperativeName: 'Chitrashala / Joshi Kala Kunj (Kalyan Joshi Studio)',
    cooperativeUrl: 'https://kalyanjoshi.com',

    sacredPurpose: {
      title: 'A temple you can carry',
      description: 'A phad is a temple made of cloth. The Bhopa, a priest who is also a singer, carries it from village to village and unrolls it when a family asks for a blessing.',
      details: 'The eyes of the hero are painted last. From then on the cloth is treated as sacred. When it is worn out it is lowered into a lake or river with prayers.'
    },
    oralHeritage: {
      title: 'Sung through the night',
      instrument: 'The rawanhattha, a bowed fiddle with a coconut shell and small bells',
      description: 'The Bhopa sings, dances and plays the rawanhattha. His wife, the Bhopi, sings with him and holds an oil lamp up to the part of the cloth they are singing about.',
      recitationTradition: 'The songs tell the life of Pabuji or of Devnarayan. They start at dusk and go on until dawn.'
    },
    materialCraft: {
      title: 'Starched cloth and stone colours',
      canvasSubstrate: 'Rough cotton stiffened with boiled flour paste and rubbed smooth with a stone.',
      tools: 'Fine hair brushes. The painter fills in one colour at a time, starting with yellow and ending with the black outline.',
      pigmentsAndBinders: 'Colours from stones and earth: cinnabar for red, orpiment for yellow, green earth, red ochre and lamp black, mixed with babool gum.'
    },

    hotspotArtworkImage: '/art/phad-decoder.jpg',
    hotspotArtworkAspect: '1800 / 1116',
    hotspots: [
      {
        id: 'phad-1',
        name: 'Pabuji',
        pinX: 37,
        pinY: 42,
        title: 'Pabuji on his throne',
        symbolism: 'The largest figure on the whole cloth, in red, under a striped canopy.',
        cosmology: 'Pabuji is a hero of the Rajasthan desert who promised to protect cattle. Herding families still pray to him as a god.'
      },
      {
        id: 'phad-2',
        name: 'The black mare',
        pinX: 65,
        pinY: 78,
        title: 'Kesar Kalmi, the black mare',
        symbolism: 'A huge black horse with a decorated saddle, held by an attendant.',
        cosmology: 'She was given to Pabuji by Deval in return for his promise to guard her cows. In the story she warns him when they are stolen.'
      },
      {
        id: 'phad-3',
        name: 'The tiger',
        pinX: 10,
        pinY: 36,
        title: 'A tiger in the crowd',
        symbolism: 'A yellow tiger, larger than the men around it.',
        cosmology: 'Size on a phad shows importance, not distance. The painter wants you to find this scene from far away.'
      },
      {
        id: 'phad-4',
        name: 'His companions',
        pinX: 60,
        pinY: 31,
        title: 'The men beside him',
        symbolism: 'Four men sit in a row, each under an arch, and face Pabuji.',
        cosmology: 'They are Pabuji’s closest companions. They ride with him all through the story.'
      },
      {
        id: 'phad-5',
        name: 'Sun and moon',
        pinX: 39,
        pinY: 8,
        title: 'Two round faces',
        symbolism: 'Two round faces between a pair of peacocks, above the canopy.',
        cosmology: 'The sun and the moon stand for a story that will be told as long as they last.'
      }
    ],

    gallery: [
      {
        id: 'p1',
        title: 'Pabuji’s court',
        periodOrStyle: 'Detail, Tropenmuseum, Amsterdam',
        medium: 'Paint on cloth',
        description: 'Pabuji sits under a striped canopy with a spear and a flower. Two of his men sit beside him.',
        imageUrl: '/art/phad-court.jpg',
        palette: ['#5E2A05', '#503E10', '#94490F', '#B09F60', '#CDC38B'],
        motifs: ['Pabuji', 'Companions', 'Canopy']
      },
      {
        id: 'p2',
        title: 'Riders and a tiger',
        periodOrStyle: 'Detail, Tropenmuseum, Amsterdam',
        medium: 'Paint on cloth',
        description: 'Riders charge in from every side. The space between them is filled with leaves so nothing is empty.',
        imageUrl: '/art/phad-tiger.jpg',
        palette: ['#5B2E0B', '#493B14', '#945117', '#AA9D63', '#C5BD89'],
        motifs: ['Riders', 'Tiger', 'Horses']
      },
      {
        id: 'p3',
        title: 'The black mare',
        periodOrStyle: 'Detail, Tropenmuseum, Amsterdam',
        medium: 'Paint on cloth',
        description: 'Kesar Kalmi, Pabuji’s horse, is painted almost as large as he is.',
        imageUrl: '/art/phad-mare.jpg',
        palette: ['#201403', '#5B2806', '#695220', '#8F521B', '#AA9A5F'],
        motifs: ['Kesar Kalmi', 'Attendants']
      },
      {
        id: 'p4',
        title: 'An older scroll',
        periodOrStyle: 'Shown at the National Museum, New Delhi',
        medium: 'Paint on cloth',
        description: 'The colours have faded, but the plan is the same. Pabuji sits in the middle and everything else happens around him.',
        imageUrl: '/art/phad-old.jpg',
        palette: ['#A1682E', '#BC7137', '#BF8B45', '#BE9B67', '#D2A058'],
        motifs: ['Pabuji', 'Story scenes']
      },
      {
        id: 'p5',
        title: 'In the museum',
        periodOrStyle: 'Tropenmuseum, Amsterdam',
        medium: 'Painted cloth in a glass case',
        description: 'The same cloth behind glass. In Rajasthan it would be tied between two poles, with a singer in front of it.',
        imageUrl: '/art/phad-museum.jpg',
        palette: ['#42231E', '#AB5E3E', '#CB926A', '#8D768F', '#CCACA3'],
        motifs: ['Museum display']
      },
      {
        id: 'p6',
        title: 'The whole story',
        periodOrStyle: 'Pabuji phad, Tropenmuseum, Amsterdam',
        medium: 'Paint on cloth',
        description: 'The full cloth. Scenes are placed by where they happen, not in the order they are sung.',
        imageUrl: '/art/phad-pabuji.jpg',
        palette: ['#5A2E0C', '#41392E', '#695021', '#8F5D28', '#A49764'],
        motifs: ['Full scroll', 'Pabuji', 'Horses']
      }
    ],

    quiz: [
      {
        id: 1,
        question: 'What happens in Aankh Kholna, the "opening of the eyes"?',
        options: [
          'The cloth is sprinkled with holy water before painting',
          'The scroll is unrolled for the village for the first time',
          'The painter says a night prayer before mixing the colours',
          'The deity’s eyes are painted last, making the scroll sacred'
        ],
        correctIndex: 3,
        explanation: 'Until the eyes are painted the scroll is only cloth and paint. After that it is treated as a temple.'
      },
      {
        id: 2,
        question: 'Who performs the story of Pabuji through the night?',
        options: [
          'A Bhopa and Bhopi, who sing and light up the scroll',
          'A group of court dancers, who act out each battle scene',
          'The temple priests, who recite it after evening prayers',
          'The scroll’s painter, who explains each scene to the crowd'
        ],
        correctIndex: 0,
        explanation: 'The Bhopa sings and plays the fiddle. The Bhopi sings with him and lights each scene with an oil lamp.'
      },
      {
        id: 3,
        question: 'Which animal is shown in this close-up of a Phad scroll, and why does it matter in the story?',
        options: [
          'A warhorse that Pabuji captured from a rival king',
          'Kesar Kalmi, the mare who warned Pabuji of the raid',
          'A pack horse that carried supplies across the desert',
          'A white horse given to the king when he was crowned'
        ],
        correctIndex: 1,
        explanation: 'Kesar Kalmi was given to Pabuji by Deval. In the story she warns him that the cows are being stolen.',
        motifCrop: {
          imageSrc: '/art/phad-decoder.jpg',
          x: 65,
          y: 78,
          zoom: 2.2
        }
      },
      {
        id: 4,
        question: 'Which instrument is played during Pabuji Ki Phad?',
        options: [
          'Sarangi',
          'Shehnai',
          'Rawanhattha',
          'Algoza'
        ],
        correctIndex: 2,
        explanation: 'The rawanhattha is a bowed fiddle with a coconut shell and small bells.'
      },
      {
        id: 5,
        question: 'What happens to a Phad scroll when it becomes too old or worn to use?',
        options: [
          'It is sold to a collector to pay for a new scroll',
          'It is lowered into a sacred river or lake with prayers',
          'It is cut up and shared among the families of the village',
          'It is folded away in the temple beside the older scrolls'
        ],
        correctIndex: 1,
        explanation: 'This is called thanda karna, which means cooling. A worn-out phad is not thrown away or sold.'
      }
    ]
  }
};

export const VERIFIED_COLLECTIONS: VerifiedCollection[] = [
  {
    id: 'paramparik-karigar',
    name: 'Paramparik Karigar',
    subtext: 'A group of craftspeople, started in 1996',
    portalUrl: 'https://paramparikkarigar.com/',
    contact: 'paramparik@gmail.com',
    focus: 'Kalamkari, Gond, pottery and other crafts',
    location: 'All over India',
    bannerImage: '/images/archives/paramparik_karigar.jpg',
    description:
      'They help craftspeople sell their own work, and they run workshops and exhibitions across India. Kalamkari, Gond and pottery are some of the crafts you can find there.',
  },
  {
    id: 'dwaraka-kalamkari',
    traditionKey: 'kalamkari',
    name: 'Dwaraka',
    subtext: 'Development of Weavers and Rural Artisans in Kalamkari Art',
    portalUrl: 'https://dwarakacommunity.org/',
    contact: 'anita.drrt@gmail.com',
    focus: 'Hand-painted Srikalahasti Kalamkari',
    location: 'Srikalahasti, Andhra Pradesh',
    bannerImage: '/images/archives/dwaraka_kalamkari.jpg',
    description:
      'A non-profit that works with women in and around Srikalahasti who draw and paint Kalamkari by hand with natural dyes. Cheap screen prints copy the look, so work like this needs support.',
  },
  {
    id: 'chitrashala-phad',
    traditionKey: 'phad',
    name: 'Chitrashala by Kalyan Joshi',
    subtext: 'A Phad painting school, started in 1960 by Shree Lal Joshi',
    portalUrl: 'https://www.phadchitra.com/',
    focus: 'Phad painting and scroll stories',
    location: 'Bhilwara, Rajasthan',
    bannerImage: '/images/archives/chitrashala_phad.jpg',
    description:
      'Shree Lal Joshi, who received the Padma Shri, opened this school in Bhilwara as Joshi Kala Kunj. The painter Kalyan Joshi runs it today and teaches people how to paint a Phad.',
  },
  {
    id: 'nima-mithila',
    traditionKey: 'madhubani',
    name: 'National Institute of Mithila Art (NIMA)',
    subtext: 'A school for Madhubani painting',
    portalUrl: 'https://mithila-art.com/',
    focus: 'Madhubani, also called Mithila painting',
    location: 'Madhubani, Bihar',
    bannerImage: '/images/archives/mithila_art.jpg',
    description:
      'Students learn the styles, motifs and methods of Mithila painting here, in courses that end with a certificate.',
  },
  {
    id: 'tribes-india',
    traditionKey: 'gond',
    name: 'Tribes India (TRIFED)',
    subtext: 'Run by the Ministry of Tribal Affairs, Government of India',
    portalUrl: 'https://tribesindia.com/',
    secondaryUrl: 'https://trifed.tribal.gov.in/',
    focus: 'Tribal arts, including Gond, Warli, Saura and Pithora',
    location: 'New Delhi and all over India',
    bannerImage: '/images/archives/tribes_india.jpg',
    description:
      'TRIFED is the government body that helps tribal makers sell what they make at a fair price. Tribes India is the name of its shops, and Gond and Warli painters sell there too.',
  },
  {
    id: 'dastkari-haat-samiti',
    name: 'Dastkari Haat Samiti',
    subtext: 'A national crafts association, started in 1986 by Jaya Jaitly',
    portalUrl: 'https://dastkarihaat.com/',
    focus: 'Handicrafts and handlooms from all over India',
    location: 'New Delhi and all over India',
    bannerImage: '/images/archives/dastkari_haat.jpg',
    description:
      'More than 1,500 craftspeople are members. The Samiti holds bazaars, called haats, where they sell straight to visitors with nobody in between.',
  },
];
