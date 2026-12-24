import { CommunityTribute } from '../types/communityTribute';

export type TributeTraditionId = CommunityTribute['traditionId'];

/** Short display labels for the five traditions, used by filters, badges and the submit form. */
export const TRIBUTE_TRADITION_LABELS: Record<TributeTraditionId, string> = {
  warli: 'Warli',
  kalamkari: 'Kalamkari',
  phad: 'Phad',
  gond: 'Gond',
  madhubani: 'Madhubani',
};

export const TRIBUTE_TRADITION_ORDER: TributeTraditionId[] = [
  'warli',
  'kalamkari',
  'phad',
  'gond',
  'madhubani',
];

/** Maximum number of motif pins a single tribute can carry. */
export const MAX_TRIBUTE_MOTIFS = 10;

/**
 * Seed tributes for the Hall of Living Lineage.
 * Images, motif names, pin coordinates, pigments and palette hexes are drawn
 * from the existing tradition records in traditionsData.ts.
 */
export const MOCK_TRIBUTES: CommunityTribute[] = [
  {
    id: 'tribute-warli-1',
    traditionId: 'warli',
    // The picture is a painting by this artist, so it carries his name
    artistName: 'Jivya Soma Mashe',
    title: 'Tarpa Dance Beneath the Sacred Tree',
    description:
      'A Warli village. In the middle, the Tarpa dancers move in a spiral. A sacred tree with many branches and thatched huts with triangular roofs stand around them.',
    statement:
      'This painting shows the circle of a Warli village. The Tarpa player stands at the heart of the spiral. The sacred tree gives shelter at the edge of the forest, and the thatched homes show where daily life takes place. Every figure is made only from circles, triangles and straight lines, as the tradition asks.',
    mediumUsed: 'Acrylic paint and cow dung on canvas',
    imageUrl: '/images/warli/decoder.jpg',
    motifs: [
      { id: 1, title: 'Central Tarpa Musician', x: 50.5, y: 51.5 },
      { id: 2, title: 'Branching Sacred Tree', x: 83.5, y: 31 },
      { id: 3, title: 'Thatched Village Hut', x: 70.5, y: 93 },
    ],
    swatches: [
      { hex: '#4F382F', label: 'Cow Dung Brown' },
      { hex: '#F0EFEF', label: 'White' },
    ],
    status: 'approved',
    createdAt: '2026-10-18',
  },
  {
    id: 'tribute-kalamkari-1',
    traditionId: 'kalamkari',
    artistName: 'KalaKatha Studio Artist',
    title: 'Kalpavriksha Rising from the Lotus Pond',
    description:
      'A Tree of Life in the style of Srikalahasti. The trunk of the Kalpavriksha rises from a crescent-shaped lotus pond. Two peacocks sit among its leaves, and pomegranates hang from its branches.',
    statement:
      'This picture follows the Tree of Life of Srikalahasti. The winding trunk of the Kalpavriksha grows from the Pushkarini lotus pond at its roots, and a peacock keeps watch among the leaves. The outlines are drawn freely, as with a kalam, and filled with red fixed by alum and with black Kasimi.',
    mediumUsed: 'Black Kasimi and red from chay root and madder, on cotton treated with myrobalan',
    imageUrl: '/images/kalamkari/decoder.jpg',
    motifs: [
      { id: 1, title: 'Kalpavriksha Central Trunk', x: 50, y: 58 },
      { id: 2, title: 'Perched Celestial Peacock', x: 61, y: 20 },
      { id: 3, title: 'Pushkarini (Lotus Pond at Base)', x: 50, y: 88 },
    ],
    swatches: [
      { hex: '#E8D4BC', label: 'Cotton' },
      { hex: '#934139', label: 'Chay Root Madder Red' },
      { hex: '#4A5C65', label: 'Indigo Blue' },
      { hex: '#696B54', label: 'Leaf Green' },
      { hex: '#1B140E', label: 'Kasimi Black' },
    ],
    status: 'approved',
    createdAt: '2026-10-18',
  },
];

const EXAMPLE_IDS = new Set(MOCK_TRIBUTES.map((tribute) => tribute.id));

/** True for the built-in example artworks, which nobody posted. */
export const isExampleTribute = (id: string): boolean => EXAMPLE_IDS.has(id);
