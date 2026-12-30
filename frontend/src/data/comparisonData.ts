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
  { id: 'lens-1', title: 'What It Is Painted On' },
  { id: 'lens-2', title: 'The Tools' },
  { id: 'lens-3', title: 'Colours and What Holds Them' },
  { id: 'lens-4', title: 'Rituals and Sacred Meaning' },
  { id: 'lens-5', title: 'Lines, Shapes and Their Meaning' },
];

/** The words for each art and topic, by school id and topic id. */
export const COMPARISON_ENTRIES: Record<string, Record<string, ComparisonEntry>> = {
  'school-1': {
    'lens-1': {
      headline: 'Karvi Reeds Covered With Cow Dung and Red Earth',
      narrative:
        'Warli paintings are made straight on the inner walls of the family’s home. Stems of the karvi plant (Strobilanthes callosa) are woven together and covered with river mud and fresh cow dung (shend). The dung keeps mould away. Then the wall is washed with geru, a red earth that is rich in iron, so it becomes a warm, red-brown surface that takes in paint.',
      visualDiagram: {
        badge: 'Surface: a mud wall over woven reeds',
        caption: 'Woven karvi reeds • Cow dung layer (lepan) • Red geru wash',
        metricLabel: 'How well it takes in paint',
        keyMetric: 'High',
      },
      specs: [
        'What it is made from: woven karvi stems, fine river mud, fresh cow dung and red ochre (geru).',
        'How it is made: layers of plaster, then a wet wash of red ochre, left to dry until it is matte and slightly rough.',
        'What it gives: a wall that takes in paint and can breathe. It stands for the womb of Mother Earth (Dhartari Mata).',
      ],
    },
    'lens-2': {
      headline: 'Bamboo Twigs (Kamthi) Chewed Into a Brush',
      narrative:
        'Warli painters do not use hair brushes from a shop. They use kamthi, thin green bamboo twigs from nearby thickets. The painter gently chews the tip until the fibres come apart and work like a soft brush, which can hold the thick rice paste.',
      visualDiagram: {
        badge: 'Tool: a chewed kamthi twig',
        caption: 'Fibres pulled apart • Green bamboo softened with the teeth',
        metricLabel: 'How the paste flows',
        keyMetric: 'Through many tiny fibres',
      },
      specs: [
        'What it is made from: fresh green bamboo twigs (kamthi or kathi), or stalks of wild grass from the Sahyadri foothills.',
        'How it is made: the end is chewed until the fibres open up, but do not break.',
        'What it gives: clear, even lines and sharp corners, without splashes of paint.',
      ],
    },
    'lens-3': {
      headline: 'White From Rice, Held by Babool Gum',
      narrative:
        'Warli uses only two colours, and white rice paste (Tandulache peeth) is the most important. Dried rice paste can turn hard and flake off. To stop this, the painters add tree gum, such as the gum of the babool tree (Acacia nilotica). The gum keeps the paste flexible and helps it stick to the wall.',
      visualDiagram: {
        badge: 'Colour and gum: rice with babool gum',
        caption: 'Rice starch (Oryza sativa) • Gum of Acacia nilotica in water',
        metricLabel: 'Size of the gum molecule',
        keyMetric: 'About 2,300 kDa',
      },
      specs: [
        'Main colours: white from wet-ground rice, red ochre (geru) for the background, and orange from palash flowers for small accents.',
        'What holds it: babool gum, also called Dink, a natural mix of sugars with a little protein. Its molecules are very large, about 2,300 kDa, though measurements differ.',
        'What happens: the long, branched chains of the gum stop the starch from hardening and flaking off.',
      ],
    },
    'lens-4': {
      headline: 'Wedding Paintings (Lagnache Chitra) and the Tarpa Dance',
      narrative:
        'In Warli life, ritual painting belonged to women. A wedding could not go ahead without the Lagnachauk, the sacred wedding square. Married women (Savasinis) painted it inside the wedding hut, guided by the Dhavaleri, a priestess who was a widow. Outside, the harvest was celebrated with a dance to the music of the Tarpa.',
      visualDiagram: {
        badge: 'Sacred place: the wedding house (Lagnache Ghor) and the Tarpa ground',
        caption: 'Songs of the Dhavaleri • The square of Mother Palghat',
        metricLabel: 'Who leads it',
        keyMetric: 'Women, with songs about how the world began',
      },
      specs: [
        'Who guides it: older women priests, the Dhavaleris, who sing the Warli stories of creation.',
        'Where it happens: in the wedding room (Lagnache Ghor), and on the threshing ground after the harvest.',
        'What it is for: it calls on Mother Goddess Palghat to make the plants grow and to keep the world in harmony.',
      ],
    },
    'lens-5': {
      headline: 'Simple Shapes, Balance and the Spiral',
      narrative:
        'Warli painting uses three shapes that come from nature and from people. The circle is the sun and the moon. The triangle is the mountain and the pointed tree. The square is the sacred space that people make. Bodies of people and animals are two triangles that touch at their points. The Tarpa dance is a spiral, often described as moving anti-clockwise (though another source says the player can lead it both ways), showing time coming round again.',
      visualDiagram: {
        badge: 'Idea behind it: balance in movement',
        caption: 'Two triangles that touch • A spiral dance',
        metricLabel: 'Basic shapes',
        keyMetric: '3: circle, triangle and sacred square',
      },
      specs: [
        'Two triangles: the upper one is the chest and the lower one is the hips. They balance on a single point, which stands for the balance of the universe, and of the couple.',
        'The spiral of the Tarpa dance: the dancers hold hands and face inwards (often described as moving anti-clockwise, though another source says the player can lead them both ways). It says that people must never turn their backs on nature.',
        'The Lagnachauk: a sacred square with borders like bamboo lattice around the goddess Palghat. A guardian god, shown with five heads or with none, often stands near her.',
      ],
    },
  },
  'school-2': {
    'lens-1': {
      headline: 'Handwoven Cotton With Myrobalan and Buffalo Milk',
      narrative:
        'Kalamkari is made on handspun cotton that has not been bleached (gada or kada). The cloth is washed in the river again and again and laid in the sun with cow dung to lighten it. Then it is soaked in crushed myrobalan nut (Terminalia chebula), which is sour and sharp, and rich, raw buffalo milk.',
      visualDiagram: {
        badge: 'Surface: handwoven cotton (gada)',
        caption: 'Washed in the Swarnamukhi River • Soaked in buffalo milk',
        metricLabel: 'Tannin that fixes the colours',
        keyMetric: '30 to 55% of the myrobalan nut',
      },
      specs: [
        'What it is made from: rough unbleached cotton, water from the Swarnamukhi, myrobalan fruit (Karakkaya) and raw buffalo milk.',
        'How it is made: starch is washed out in flowing water, the cloth is lightened with dung and sun, and then it is soaked in milk and myrobalan.',
        'What it gives: the fat in the milk closes the gaps between the threads, so the dye does not spread. The myrobalan holds on to iron and alum, which fix the colours.',
      ],
    },
    'lens-2': {
      headline: 'The Kalam, a Bamboo Pen With a Ball of Wool',
      narrative:
        'The kalam is the special tool of Srikalahasti: a hollow bamboo pen cut to a sharp, split tip. About an inch above the tip, a ball of raw sheep wool is tied on tightly with cotton thread. When the artist squeezes the wool, the fermented iron ink runs down on to the cloth.',
      visualDiagram: {
        badge: 'Tool: the bamboo kalam',
        caption: 'Ball of wool for the ink • Cotton thread • Split tip',
        metricLabel: 'How the ink is controlled',
        keyMetric: 'By squeezing the wool with the fingers',
      },
      specs: [
        'What it is made from: dried bamboo, raw sheep wool or cotton felt, and cotton string.',
        'How it is made: the tip is carved by hand, and the pressure of the fingers controls the ink.',
        'What it gives: long, flowing outlines and very small Telugu writing across a wide cloth.',
      ],
    },
    'lens-3': {
      headline: 'Black From Iron, Left for 21 Days, and Red From Madder',
      narrative:
        'The lasting black, called Kasimi, is made by leaving rusted iron, cane jaggery and water in a sealed pot for 21 days. On cotton treated with myrobalan it turns into a black that does not wash out. For the bright red, alum is painted on the cloth, which is then boiled with madder root (Rubia cordifolia). The alum holds the red dye in the cotton.',
      visualDiagram: {
        badge: 'Colour and cloth: metal, plant dye and cotton join together',
        caption: 'Iron and myrobalan make the black (Kasim) • Alum and madder make the red',
        metricLabel: 'What this gives',
        keyMetric: 'A strong bond between the colour and the cotton',
      },
      specs: [
        'Main colours: iron solution (black), madder root (red), pomegranate peel (yellow) and indigo (blue).',
        'What holds them: tannins, the sour part of the myrobalan nut (30 to 55%), and potash alum.',
        'What happens: iron and alum join with the plant dye and with the cotton itself, so the colour stays.',
      ],
    },
    'lens-4': {
      headline: 'Hangings for Temples and Chariots (Ther Seelai), and Harikatha',
      narrative:
        'Kalamkari grew in Srikalahasti as an art for the temples, with the support of the Vijayanagara rulers. Families of the Balija community first practised it. Their cloths hung behind the gods, over temple halls and on temple chariots (Ther Seelai). One Ramayana cloth from Srikalahasti is four metres long. The pictures belong with Harikatha, the telling of the epics in song.',
      visualDiagram: {
        badge: 'Sacred place: the temple and its chariot',
        caption: 'Chariot hangings (Ther Seelai) • Stories of the Harikatha singers',
        metricLabel: 'Who supported it',
        keyMetric: 'The Vijayanagara rulers and the temple',
      },
      specs: [
        'Who makes it: families of the Balija community at first. Today small family workshops, and many women.',
        'Where it is used: behind the images of the gods, on procession chariots, and as canopies.',
        'What it is for: telling stories from the Ramayana, the Mahabharata and the Shiva Purana in pictures.',
      ],
    },
    'lens-5': {
      headline: 'Rows of Pictures (Pattis) and the Tree of Life',
      narrative:
        'A large Kalamkari cloth is divided into rows of pictures, called pattis, with Telugu writing along the borders. The picture shows three worlds, one above the other: Patala below the earth, Bhuloka where people live, and Svarga, the heavens. In the middle stands the Tree of Life (Kalpavriksha).',
      visualDiagram: {
        badge: 'Idea behind it: three worlds in one cloth',
        caption: 'Rows of pictures (pattis) • The Kalpavriksha in the middle',
        metricLabel: 'How it is arranged',
        keyMetric: 'In 3 levels, with Telugu writing on the borders',
      },
      specs: [
        'Kalpavriksha (Tree of Life): the same on both sides, it joins the roots below, the animals on the earth and the flowering heavens above.',
        'Hamsa (sacred swan): S-shaped birds that link together along the borders. They stand for Viveka, the wisdom to tell truth from illusion.',
        'Prabhavali and Ratham: stepped temple arches guarded by the Yali, part lion and part elephant. They show royal and divine power.',
      ],
    },
  },
  'school-3': {
    'lens-1': {
      headline: 'Rough Khadi, Made Stiff With Kalp and Smooth With a Stone',
      narrative:
        'A Phad has to last for decades of rolling and unrolling in the desert. Rough handwoven cotton (reza or khadi) is soaked in Kalp, a boiled paste of wheat flour and rice starch with babool gum. It dries in the sun and is then rubbed hard with a heavy polishing stone (Mohra) until it is smooth.',
      visualDiagram: {
        badge: 'Surface: heavy reza khadi',
        caption: 'Paste of wheat and rice (Kalp) • Rubbed smooth with a stone (Ghutai)',
        metricLabel: 'The finished surface',
        keyMetric: 'Smooth like ivory, and it does not crack in the desert',
      },
      specs: [
        'What it is made from: handspun, handwoven khadi, wheat or barley flour, babool gum and a heavy polishing stone.',
        'How it is made: the paste is boiled until it is thick, spread on the cloth, and rubbed in hard (Ghutai).',
        'What it gives: a firm, smooth surface that keeps the stone colours from cracking when the scroll, up to 30 feet long, is rolled up.',
      ],
    },
    'lens-2': {
      headline: 'Fine Brushes of Squirrel Hair (Gilhari)',
      narrative:
        'Phad painters traditionally use fine brushes made of soft, springy squirrel hair (Gilhari ki baal). With them they put one colour after another on the whole cloth, and draw the black outline at the very end.',
      visualDiagram: {
        badge: 'Tool: a brush of squirrel hair',
        caption: 'Soft hair from the tail of a squirrel • Stone mortar for the colours',
        metricLabel: 'What it does well',
        keyMetric: 'It springs back and carries heavy stone colours',
      },
      specs: [
        'What it is made from: squirrel hair, tied into a brush, and a stone mortar (kharal) for the colours.',
        'How it is used: each colour goes on the whole cloth before the next one starts, from light to dark.',
        'What it gives: it carries thick stone colours, and still draws a very fine black outline (Syahi) at the end.',
      ],
    },
    'lens-3': {
      headline: 'Colours From Crushed Stones and Babool Gum',
      narrative:
        'The colours of a Phad come from crushed stones and minerals. Cinnabar (Hinglu) gives red, orpiment (Hartal) gives yellow, verdigris (Jangal) gives green, and soot gives the black outline. Each one is ground in a stone mortar and mixed with babool gum.',
      visualDiagram: {
        badge: 'Colour and gum: stone colours in gum',
        caption: 'Cinnabar (mercury sulphide) • Orpiment (arsenic sulphide) • Kheriya gond',
        metricLabel: 'How long it lasts',
        keyMetric: 'The colours are strong, but orpiment slowly fades in bright light and cinnabar can darken',
      },
      specs: [
        'Main colours: cinnabar (HgS), orpiment (As₂S₃), verdigris (a copper salt) and indigo. Cinnabar and orpiment are poisonous and need care.',
        'What holds them: Kheriya gond or babool gum, ground with water on a heavy granite slab.',
        'What happens: the gum surrounds the heavy grains of stone, so they do not sink to the bottom.',
      ],
    },
    'lens-4': {
      headline: 'A Temple You Can Carry (Chalit Mandir) and the Night Songs of the Bhopa',
      narrative:
        'A Phad is not a picture for decoration. It is a living temple (Chalit Mandir). The Joshi family paints it for the Bhopas, who serve the Rebari and Gujjar herders. It becomes holy when the eyes of the god are painted (Prana Pratishtha). At night the priest-singers, Bhopa and Bhopi, open the scroll and sing the long hero songs with the Rawanhattha fiddle.',
      visualDiagram: {
        badge: 'Sacred place: the travelling temple (Chalit Mandir)',
        caption: 'The Bhopa sings from dusk to dawn • The Rawanhattha fiddle',
        metricLabel: 'The moment it becomes holy',
        keyMetric: 'Prana Pratishtha, when the eyes of the god are opened',
      },
      specs: [
        'Who keeps it alive: the Joshi painters of Shahpura and Bhilwara, and the Bhopa and Bhopi, priest-singers of the herders.',
        'Where it happens: in desert camps and village squares, by the light of brass oil lamps (diya).',
        'What it is for: it protects the camel herds from illness and honours the folk gods Pabuji and Devnarayan. At the end of its life it is laid in sacred water (Thandi Karna).',
      ],
    },
    'lens-5': {
      headline: 'Size Shows Importance, and Figures Face Each Other',
      narrative:
        'In a Phad, size does not show who is near or far. It shows who is important: the greater the person, the bigger the figure. Faces are drawn from the side, with one large almond-shaped eye. The figures face each other and do not look at the people who watch. Scenes are placed by where they happen, not by when.',
      visualDiagram: {
        badge: 'Idea behind it: a map of the story',
        caption: 'Size by importance • Faces turned to each other',
        metricLabel: 'What decides the size',
        keyMetric: 'The rank of the person',
      },
      specs: [
        'Pabuji on his black mare Kesar Kalami: the main figure, in vermilion robes, with a spear in his hand.',
        'The colours: orange for skin, yellow for ornaments, red for royal clothes, green for plants, brown for buildings and blue for water.',
        'The Bhopa and Bhopi in the picture: the scroll also shows the priest playing the Rawanhattha and his wife holding up the lamp.',
      ],
    },
  },
  'school-4': {
    'lens-1': {
      headline: 'From Digna on Mud Walls to Canvas',
      narrative:
        'Gond art began as patterns on the floor (Digna) and raised pictures on the walls (Bhittichitra) of village mud houses. The walls were covered with cow dung and white river clay (Chui Mitti). Today, in the style called Jangarh Kalam, artists work on strong cotton canvas with a white ground of chalk (gesso), to get a surface like the wall.',
      visualDiagram: {
        badge: 'Surface: from mud wall to canvas',
        caption: 'White clay layer (Chui Mitti) • Cotton with a matte white ground',
        metricLabel: 'How it feels',
        keyMetric: 'Slightly raised and matte, so fine marks hold on to it',
      },
      specs: [
        'What it is made from: river mud, cow dung and white clay from forest streams (Chui Mitti), and canvas with a white ground today.',
        'How it is made: the wall is smoothed with the palm of the hand. Canvas gets several coats of acrylic gesso, brushed in both directions.',
        'What it gives: a calm surface that does not shine, so thousands of small dots seem to move.',
      ],
    },
    'lens-2': {
      headline: 'From Bark Brushes (Koochi) to Very Fine Brushes',
      narrative:
        'On mud walls, Gond painters used the koochi, a brush made of fibre from tree bark. The thinnest lines were drawn with sharpened twigs. In Jangarh Kalam today, artists use very thin synthetic brushes (sizes 000 to 1) and technical pens to draw thousands of small, even marks.',
      visualDiagram: {
        badge: 'Tool: a fine brush and the Koochi',
        caption: 'Size 000 brush • Dots in the rhythm of the Bana',
        metricLabel: 'How fine the marks are',
        keyMetric: 'Very fine, and very even',
      },
      specs: [
        'What it is made from: fibre of tree bark, sharpened twigs, and thin synthetic brushes today.',
        'How it is used: the hand makes dot after dot in a steady rhythm, like the music of the Bana fiddle.',
        'What it gives: thousands of small dots, dashes and scales that seem to tremble when you look at them.',
      ],
    },
    'lens-3': {
      headline: 'River Clay, Ochre and Tree Gum',
      narrative:
        'Before there were factory paints, Gond artists used the earth around them: white clay (Chui Mitti), yellow ochre (Ramraj) and red ochre (Geru). They mixed the powders with water and tree gum. In other folk paintings of India, such as the Cheriyal scrolls of Telangana, a boiled paste of tamarind seeds (Tamarindus indica) does the same work.',
      visualDiagram: {
        badge: 'Colour and what holds it: clay, gum and seeds',
        caption: 'White clay • Tree gum • Tamarind seed paste to compare',
        metricLabel: 'Size of the tamarind gum molecule',
        keyMetric: '1,735 kDa',
      },
      specs: [
        'Main colours: white clay, yellow and red ochre, and charcoal.',
        'What holds them: tree gum and water. Tamarind seed paste, which you can try in the Rasāyana Studio, has a swelling index of 87% and molecules of 1,735 kDa.',
        'What happens: the long chains in the gum or paste tie the grains of clay together, so the colour does not rub off.',
      ],
    },
    'lens-4': {
      headline: 'The Pardhan Singers, the Sacred Saja Tree and the Bana',
      narrative:
        'The Pardhan Gonds are the singers, history keepers and priests of the Gond people. They travel to the homes of their patrons (jajmans) and play the Bana, a fiddle with three strings, to call Bara Dev, the highest god and creator. He lives in the sacred Saja tree. People believe that the sound of the Bana also calls the spirits of the ancestors into the patterns of a painting.',
      visualDiagram: {
        badge: 'Sacred place: the family shrine at the Saja tree (Devkot)',
        caption: 'The three strings of the Bana • Calling Bara Dev, the creator',
        metricLabel: 'What is passed on',
        keyMetric: 'The Gondvani, long songs kept by families of singers',
      },
      specs: [
        'Who keeps it alive: families of Pardhan Gond singers who recite the Gondvani and the Pandwani.',
        'Where it happens: in mud houses, at family shrines (Devkot), and at village festivals through the year.',
        'What it is for: it turns the songs into pictures that honour Bara Dev, the forest and the ancestors.',
      ],
    },
    'lens-5': {
      headline: 'Shapes That Turn Into Each Other, and a Pattern Like a Signature',
      narrative:
        'Gond paintings have no horizon. They show that everything is connected: a deer’s antlers grow into a leafy Mahua tree, and tree roots become snakes or flowing water. Each artist fills the shapes with a pattern of their own, like a signature: dots (Bindiya), grains of rice (Chawal), crescent moons (Chanda) or fish scales.',
      visualDiagram: {
        badge: 'Idea behind it: one thing becomes another',
        caption: 'Antlers that turn into a tree • Small dots (Bindiya) as a signature',
        metricLabel: 'How the picture is built',
        keyMetric: 'Freely, with no horizon and no straight order',
      },
      specs: [
        'The Barasingha: a swamp deer whose antlers become a forest. It says that animals and plants share one soul.',
        'The signature pattern (Jangarh Kalam): tiny marks that stand for raindrops, seeds or the trembling strings of the Bana.',
        'The sacred Mahua tree: a Tree of Life with long, winding branches that shelter animals and spirits, because it gives people so much.',
      ],
    },
  },
  'school-5': {
    'lens-1': {
      headline: 'Mud Walls With Cow Dung, and Paper With a Cow Dung Wash',
      narrative:
        'These paintings were made on the walls of the wedding room (Bhittichitra) and on courtyard floors (Aripan), covered with pond mud and cow dung (Gobar lepan). After the drought of 1966, artists also began to paint on handmade paper (vasli). A thin wash of cow dung is brushed on the paper first, so it stays pure for rituals and feels like the mud wall.',
      visualDiagram: {
        badge: 'Surface: vasli paper with a cow dung wash',
        caption: 'Pond clay (Chikni Mitti) • A thin, strained cow dung wash',
        metricLabel: 'What the wash does',
        keyMetric: 'It keeps the surface clean and stops the ink from spreading',
      },
      specs: [
        'What it is made from: pond clay (chikni mitti), fresh cow dung (gobar) and handmade paper from cotton rags.',
        'How it is made: the strained wash is spread with a cotton cloth. It closes the pores of the paper and gives it a soft, yellow-green tint.',
        'What it gives: fine lines stay sharp, and the surface is clean and blessed for rituals.',
      ],
    },
    'lens-2': {
      headline: 'Bamboo With Cotton, Matchsticks and Metal Pens',
      narrative:
        'The women of Mithila made their pens by wrapping raw cotton around split bamboo or matchsticks. Matchsticks and thin twigs drew the fine lines. Today many Katchni artists also use thin steel pens for the tiny lines between the double outlines.',
      visualDiagram: {
        badge: 'Tool: matchstick and split bamboo',
        caption: 'Matchstick • Bamboo tip wrapped in raw cotton',
        metricLabel: 'What it is best for',
        keyMetric: 'Very fine lines and the double outline',
      },
      specs: [
        'What it is made from: split bamboo, raw cotton, matchsticks and metal pens.',
        'How it is used: the cotton soaks up the ink and lets it out slowly. For Aripan, the fingertips are enough.',
        'What it gives: lines that can be thick or thin, from bold strokes to the finest shading.',
      ],
    },
    'lens-3': {
      headline: 'Colours From Plants and Flowers, With Tree Gum',
      narrative:
        'The artists of Mithila take their colours from living plants: yellow from turmeric, red from safflower petals (Kusum), green from the leaves of the Bel tree, and black from the soot of oil lamps (Kajal). They mix them with goat milk and the gum of babool trees, so that the colours stick and last. Neem (Azadirachta indica) is used as a binder in folk painting too.',
      visualDiagram: {
        badge: 'Colour and gum: plant colours with tree gum',
        caption: 'Turmeric (Curcuma longa) • Safflower • Babool and neem gum',
        metricLabel: 'What the gum does',
        keyMetric: 'It makes the colours stick and last',
      },
      specs: [
        'Main colours: turmeric, safflower, green from leaves, and soot from oil lamps.',
        'What holds them: gum from trees such as babool and neem, which melts in water, and goat milk.',
        'What happens: the soot is mixed with gum and water, so it can be painted and stays on the wall or the paper.',
      ],
    },
    'lens-4': {
      headline: 'From Mother to Daughter: the Kohbar Ghar and Maithili Songs',
      narrative:
        'Mothers teach this art to their daughters, from memory and from old family sketchbooks (kagaj). The paintings bless the great moments of life: weddings, the sacred thread ceremony (Upanayana) and festivals such as Chhath. The most important place is the Kohbar Ghar, the wedding room. There, women sing Maithili Sohar and Kajri songs together.',
      visualDiagram: {
        badge: 'Sacred place: the wedding room (Kohbar Ghar)',
        caption: 'Passed from mother to daughter • Maithili Sohar songs',
        metricLabel: 'Who carries it on',
        keyMetric: 'Women. The room asks for children, in the Vedic tradition',
      },
      specs: [
        'Who keeps it alive: Brahmin, Kayastha and Dalit women, each in their own family line.',
        'Where it happens: in the wedding room (Kohbar Ghar), and on courtyard floors at festivals (Aripan).',
        'What it is for: it blesses the newly married couple and asks for children and a long life.',
      ],
    },
    'lens-5': {
      headline: 'No Empty Space, Double Outlines and the Kohbar Picture',
      narrative:
        'Mithila artists do not like empty spaces. They fill every gap with flowers, birds, fish, the sun or the moon, as signs of love, plenty and well-being. In art history a picture without empty space is called Horror Vacui. Outlines are always two lines side by side, with small strokes between them, and faces seen from the side have large eyes.',
      visualDiagram: {
        badge: 'Idea behind it: full pictures and double outlines',
        caption: 'Double lines with small strokes • The sacred lotus (Purain) of the wedding',
        metricLabel: 'How much is filled',
        keyMetric: 'Everything. No gap stays empty',
      },
      specs: [
        'The Kohbar ring: a round lotus leaf (Purain), which stands for the bride, with a bamboo stem (Bans), which stands for the groom, through its middle.',
        'Matsya (two fish): they swim around each other and stand for plenty, children and a lucky journey through life.',
        'Latpatia (two parrots): a pair in love with their necks entwined. The Sun and the Moon, with human faces, are witnesses of the marriage.',
      ],
    },
  },
};

const PAIRWISE_CONFLUENCE: Record<string, string> = {
  'school-1_school-2':
    'Warli shows a whole village in balance, with simple white shapes on a mud wall. Srikalahasti Kalamkari tells the great Hindu epics on flowing cotton, in 23 steps, with black from fermented iron and red from madder.',
  'school-1_school-3':
    'Warli women paint for a wedding, on a mud wall, and the painting is not meant to last. A Phad is a blessed temple that can be carried, up to 30 feet long. Its stone colours and stone-polished cloth are made to survive decades of songs in the desert.',
  'school-1_school-4':
    'Both arts honour the forest and its spirits. Warli keeps to simple lines in one colour on the walls of village huts. In Gond art, animals and plants flow into each other, and every shape is filled with patterns that come from the music of the Bana.',
  'school-1_school-5':
    'Warli shows the farming life of the Sahyadri forests with very few shapes, and its faces have no features. Madhubani blesses family life in Mithila with many plant colours, double outlines and no empty space at all.',
  'school-2_school-3':
    'Both tell long stories on large cotton cloths. Kalamkari uses fermented plant dyes and a bamboo pen to make flowing cloths for the temple. Phad uses ground stones and squirrel-hair brushes to tell of heroes and their battles.',
  'school-2_school-4':
    'Kalamkari puts the Sanskrit and Telugu epics into neat rows, one scene after another. Gond art has no rows and no perspective. Its figures float freely and are filled with small dots that tell the old spoken stories of the forest.',
  'school-2_school-5':
    'Kalamkari needs weeks of river washing and boiling with alum, and was made for great temple chariots. Madhubani brings the rituals of the home on to paper washed with cow dung, using cotton-wrapped twigs and the juice of plants.',
  'school-3_school-4':
    'Gond painting does not tell a story step by step. Animals, trees and spirits belong together, outside of time. A Phad is like a map: it shows real places and families of heroes, and uses size and the direction of the eyes to say who is who.',
  'school-3_school-5':
    'Madhubani is a quiet blessing for a couple, painted by village women on walls and paper. A Phad is a great performance: a huge scroll, opened from dusk until dawn in the desert, with the Rawanhattha and brass oil lamps.',
  'school-4_school-5':
    'Madhubani comes from mothers and daughters. It is full of wedding signs, evenly placed, with double outlines that protect. Gond art comes from the Pardhan singers, where the songs passed from father to son, and turns them into forests that move and change shape.',
};

export function getPairNote(schoolAId: string, schoolBId: string): string {
  if (schoolAId === schoolBId) {
    return 'Choose two different arts above to compare their materials, their beliefs and their signs side by side.';
  }
  const key1 = `${schoolAId}_${schoolBId}`;
  const key2 = `${schoolBId}_${schoolAId}`;
  return (
    PAIRWISE_CONFLUENCE[key1] ||
    PAIRWISE_CONFLUENCE[key2] ||
    'Compare them and you will see how the local earth, the plants and the rituals of a place give each art its own way of speaking.'
  );
}
