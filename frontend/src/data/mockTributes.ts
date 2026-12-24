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
      'A Warli village composition featuring a concentric spiral of Tarpa dancers at the center, flanked by a branching sacred tree and triangular-roofed thatched homesteads.',
    statement:
      'A study of the Warli village circle: the Tarpa musician stands at the heart of the spiral, the branching sacred tree shelters the forest edge, and thatched homesteads anchor daily life to the earth. Every figure is built from the tradition’s strict vocabulary of circles, triangles and straight lines.',
    mediumUsed: 'Stone-ground rice paste bound with babool gum on a geru ochre ground',
    imageUrl: '/images/warli/decoder.jpg',
    motifs: [
      { id: 1, title: 'Central Tarpa Musician', x: 50.5, y: 51.5 },
      { id: 2, title: 'Branching Sacred Tree', x: 83.5, y: 31 },
      { id: 3, title: 'Thatched Village Hut', x: 70.5, y: 93 },
    ],
    swatches: [
      { hex: '#8B4513', label: 'Geru Ochre' },
      { hex: '#FFFFFF', label: 'Rice Paste White' },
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
      'A Srikalahasti-style Tree of Life composition showing a central Kalpavriksha trunk emerging from a crescent lotus pond, with paired peacocks and pomegranate boughs in the canopy.',
    statement:
      'An interpretation of the Srikalahasti Tree of Life: the sinuous Kalpavriksha trunk rises from the Pushkarini lotus pond at its roots, while a perched celestial peacock keeps watch in the canopy. Outlines follow the freehand kalam line, filled with mordant-fixed reds and fermented kasimi black.',
    mediumUsed: 'Kasimi black and chay root madder red on myrobalan-treated cotton',
    imageUrl: '/images/kalamkari/decoder.jpg',
    motifs: [
      { id: 1, title: 'Kalpavriksha Central Trunk', x: 50, y: 58 },
      { id: 2, title: 'Perched Celestial Peacock', x: 61, y: 20 },
      { id: 3, title: 'Pushkarini (Lotus Pond at Base)', x: 50, y: 88 },
    ],
    swatches: [
      { hex: '#8B0000', label: 'Chay Root Madder Red' },
      { hex: '#000000', label: 'Kasimi Black' },
    ],
    status: 'approved',
    createdAt: '2026-10-18',
  },
];

const EXAMPLE_IDS = new Set(MOCK_TRIBUTES.map((tribute) => tribute.id));

/** True for the built-in example artworks, which nobody posted. */
export const isExampleTribute = (id: string): boolean => EXAMPLE_IDS.has(id);
