import { TraditionKey } from '../types';

export interface ComparisonTopic {
  /** Kept stable: saved explorer progress uses these ids. */
  id: string;
  title: string;
}

export interface ComparisonEntry {
  headline: string;
  text: string;
}

export interface ComparisonSchool {
  /** Kept stable: saved explorer progress uses these ids. */
  id: string;
  art: TraditionKey;
  /** One picture for each topic, in the order of COMPARISON_TOPICS. */
  pictures: [string, string, string, string, string];
}

export const COMPARISON_TOPICS: ComparisonTopic[] = [
  { id: 'lens-1', title: 'What it is painted on' },
  { id: 'lens-2', title: 'What it is painted with' },
  { id: 'lens-3', title: 'Where the colours come from' },
  { id: 'lens-4', title: 'What it is for' },
  { id: 'lens-5', title: 'How it is drawn' },
];

export const COMPARISON_SCHOOLS: ComparisonSchool[] = [
  {
    id: 'school-1',
    art: 'warli',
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
    pictures: [
      '/art/madhubani-stack.jpg',
      '/art/madhubani-exhibition.jpg',
      '/art/madhubani-stall.jpg',
      '/art/madhubani-krishna.jpg',
      '/art/madhubani-decoder.jpg',
    ],
  },
];

export const COMPARISON_ENTRIES: Record<TraditionKey, Record<string, ComparisonEntry>> = {
  warli: {
    'lens-1': {
      headline: 'The mud wall of a house',
      text: 'The wall is made of woven reeds covered with mud and cow dung. Then it is washed with geru, a red earth. That red-brown is the background of every Warli painting.',
    },
    'lens-2': {
      headline: 'A chewed bamboo stick',
      text: 'The painter chews one end of a thin bamboo stick until it is soft like a brush. It gives lines that are all about the same thickness.',
    },
    'lens-3': {
      headline: 'Rice, and almost nothing else',
      text: 'White is rice soaked overnight and ground to a paste, with gum from the babool tree so that it does not flake off. The red behind it is earth.',
    },
    'lens-4': {
      headline: 'Weddings',
      text: 'Married women paint a square called the chauk for a wedding, while a priestess sings and guides them. The mother goddess Palghat is painted inside it. Other paintings show the harvest and the tarpa dance.',
    },
    'lens-5': {
      headline: 'Circles, triangles and lines',
      text: 'A person is two triangles and a circle. Faces have no eyes or mouths. Nobody is important on their own, and what you notice is the whole village moving together.',
    },
  },
  kalamkari: {
    'lens-1': {
      headline: 'Cotton cloth',
      text: 'Plain cotton is soaked in myrobalan, a sour nut, and buffalo milk. The fat in the milk stops the ink from spreading. The cloth is washed in the river many times before it is finished.',
    },
    'lens-2': {
      headline: 'A bamboo pen called the kalam',
      text: 'The pen has a ball of wool tied around it that soaks up ink. When the artist squeezes the wool, the ink runs down to the tip. In Machilipatnam the patterns are printed with carved wooden blocks.',
    },
    'lens-3': {
      headline: 'Plants and rusty iron',
      text: 'Black is rusted iron left with jaggery for 21 days. Red comes from chay root or madder with alum, blue from indigo and yellow from pomegranate rind.',
    },
    'lens-4': {
      headline: 'Temples',
      text: 'Long painted cloths were hung in temples and on temple chariots. People who could not read could follow the Ramayana and the Mahabharata from the pictures.',
    },
    'lens-5': {
      headline: 'Curving outlines and rows of scenes',
      text: 'The outline is drawn first in black and the colour comes after. Story cloths are divided into strips and boxes, like a comic, often around one large picture in the middle.',
    },
  },
  phad: {
    'lens-1': {
      headline: 'A cloth as long as a room',
      text: 'Rough cotton is stiffened with boiled flour paste and rubbed smooth with a stone. It has to be strong, because it is rolled up, carried and opened again for years.',
    },
    'lens-2': {
      headline: 'Fine hair brushes',
      text: 'The painter fills in one colour over the whole cloth before starting the next. Yellow comes first and the black outline comes last.',
    },
    'lens-3': {
      headline: 'Stones and earth',
      text: 'Red comes from cinnabar, yellow from orpiment, and there is green earth, red ochre and lamp black too. They are crushed and mixed with babool gum. Cinnabar and orpiment are poisonous, so they need care.',
    },
    'lens-4': {
      headline: 'A temple you can carry',
      text: 'A priest who is also a singer, the Bhopa, takes the cloth from village to village. After dark he and his wife sing the story of Pabuji in front of it until morning.',
    },
    'lens-5': {
      headline: 'The more important, the bigger',
      text: 'Size shows who matters, not who is close. Faces are drawn from the side with one large eye. Scenes are placed by where they happen, not in the order they are sung.',
    },
  },
  gond: {
    'lens-1': {
      headline: 'Walls first, paper now',
      text: 'Families paint patterns on the mud walls and floors of their homes. In the early 1980s Jangarh Singh Shyam began painting on paper and canvas in Bhopal, and many artists followed him.',
    },
    'lens-2': {
      headline: 'Brushes, sticks and pens',
      text: 'The shape is painted flat first. Then a fine brush, a sharpened stick or a pen fills it with thousands of small lines and dots.',
    },
    'lens-3': {
      headline: 'Clay before, acrylic today',
      text: 'On walls the colours are white clay, yellow clay, red soil and charcoal. Most Gond artists now use acrylic paint, which is why the colours can be so bright.',
    },
    'lens-4': {
      headline: 'Luck, and stories to keep',
      text: 'Patterns on the house welcome good luck. The Pardhans were the singers of the Gond people, and their songs about the god Bara Dev and the first forest are what many paintings show.',
    },
    'lens-5': {
      headline: 'Shapes filled with small marks',
      text: 'A deer’s antlers can turn into a tree. Inside every shape there are rows of dots and dashes, and each artist has a pattern of their own, almost like a signature.',
    },
  },
  madhubani: {
    'lens-1': {
      headline: 'Bedroom walls, then paper',
      text: 'Women painted on the mud walls of their homes. When a drought came in the 1960s they were encouraged to paint on paper and sell it. The paper is often washed with cow dung first.',
    },
    'lens-2': {
      headline: 'Bamboo, matchsticks and cotton',
      text: 'A split bamboo stick draws the lines and a matchstick draws the finest ones. Cotton wrapped on a stick fills in the colour.',
    },
    'lens-3': {
      headline: 'The kitchen and the garden',
      text: 'Black is soot from a lamp, yellow is turmeric, green is bilva leaves, blue is indigo, orange is palash flowers and red is sindoor.',
    },
    'lens-4': {
      headline: 'The room of a newly married couple',
      text: 'The kohbar is the room where the couple first sit together. Lotus, bamboo and fish are painted there as wishes for a happy marriage and children. Mothers teach it to their daughters.',
    },
    'lens-5': {
      headline: 'Two outlines and no empty space',
      text: 'Every shape has a double outline with small lines between. Any gap left over is filled with flowers, leaves or birds. Faces have very large eyes.',
    },
  },
};

const PAIR_NOTES: Record<string, string> = {
  'warli_kalamkari':
    'Warli needs one colour and a stick. Kalamkari needs weeks of soaking, dyeing and washing. Both come alive when someone sings.',
  'warli_phad':
    'A Warli painting stays on the wall where it was made. A phad was made to travel.',
  'warli_gond':
    'Both began on the mud walls of forest villages. Warli keeps the shapes bare, and Gond fills every one of them.',
  'warli_madhubani':
    'In both, women paint the house for a wedding. Warli leaves the wall open around the figures, and Madhubani leaves nothing open at all.',
  'kalamkari_phad':
    'Both are cloths that tell a long story to people who listen while they look. One hung in a temple. The other was the temple.',
  'kalamkari_gond':
    'Kalamkari puts a story in order, box after box. Gond lets everything grow into everything else.',
  'kalamkari_madhubani':
    'Both draw the outline first and take their colours from plants. Kalamkari was made for temples and Madhubani for the home.',
  'phad_gond':
    'Both belong to singers. The Bhopa sings in front of the phad, and Gond painting grew out of the songs of the Pardhans.',
  'phad_madhubani':
    'A phad is for a whole village, out in the open at night. A kohbar painting is for two people in one room.',
  'gond_madhubani':
    'From far away they look alike, because both fill the whole picture. Look at the lines: Madhubani draws two outlines, and Gond draws dots and dashes inside the shape.',
};

export const getPairNote = (a: TraditionKey, b: TraditionKey): string | null =>
  PAIR_NOTES[`${a}_${b}`] ?? PAIR_NOTES[`${b}_${a}`] ?? null;
