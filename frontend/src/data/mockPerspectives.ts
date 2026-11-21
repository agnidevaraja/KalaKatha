import { LivingPerspective, LivingPerspectiveCategory } from '../types/livingPerspective';

export const PERSPECTIVE_CATEGORIES: {
  key: LivingPerspectiveCategory;
  pillLabel: string;
}[] = [
  { key: 'Perspective Shifts', pillLabel: 'PERSPECTIVE SHIFTS' },
  { key: 'Living Traditions', pillLabel: 'LIVING TRADITIONS' },
  { key: 'Global Parallels', pillLabel: 'GLOBAL PARALLELS' },
  { key: 'Hands-on Memories', pillLabel: 'HANDS-ON MEMORIES' },
  { key: 'Other Reflections', pillLabel: 'OTHER REFLECTIONS' },
];

export const PERSPECTIVE_TRADITION_FILTERS = [
  'All Traditions',
  'Warli',
  'Kalamkari',
  'Madhubani',
  'Gond',
  'Phad',
  'Other Tradition',
] as const;

export type PerspectiveTraditionFilter = (typeof PERSPECTIVE_TRADITION_FILTERS)[number];

export const PERSPECTIVE_FORM_TRADITIONS = [
  'Warli',
  'Kalamkari',
  'Madhubani',
  'Gond',
  'Phad',
  'Other Tradition',
] as const;

export const SPARK_PROMPTS: string[] = [
  'Did learning about a technique or story change how you see an everyday pattern or object?',
  'How is traditional art or craft practiced, celebrated, or remembered in your home, community, or culture?',
  'Does a tradition here remind you of an indigenous art form from your own region or country?',
  'Have you ever worked with natural colors, traditional tools, or folk techniques yourself?',
  'Share an encounter, reflection, or observation about how art lives in your world.',
];

/**
 * Curated initial reflections for the Hall of Living Perspectives.
 * Kept in a single seed data file per project rules.
 */
export const MOCK_PERSPECTIVES: LivingPerspective[] = [
  {
    id: 'perspective-seed-1',
    userId: 'seed_curator_1',
    contributorName: 'KalaKatha Studio Artist',
    location: 'KalāKathā Studio Archive',
    category: 'Perspective Shifts',
    tradition: 'Warli',
    story:
      'Growing up in Maharashtra, I saw Warli figures on terracotta pots, café walls, and notebook covers almost every day without pausing to read their structure. After exploring how the Tarpa spiral works, where no dancer turns their back to the center and the circle has neither hierarchy nor end, I began noticing how my grandmother arranges rangoli rice flour thresholds at dawn. What I once treated as decorative stick figures suddenly revealed itself as an architectural philosophy of ecological balance. Even the two inverted triangles joined at a single point feel different to me now: a quiet reminder that human posture is always suspended between sky and earth, held upright only through shared rhythm.',
    status: 'published',
    createdAt: '2026-10-19T10:30:00.000Z',
    updatedAt: '2026-10-19T10:30:00.000Z',
  },
  {
    id: 'perspective-seed-2',
    userId: 'seed_curator_2',
    contributorName: 'KalaKatha Studio Artist',
    location: 'KalāKathā Studio Archive',
    category: 'Global Parallels',
    tradition: 'Phad',
    story:
      'Studying the mobile temple scrolls of Rajasthan’s Bhopa and Bhopi singer-priests immediately brought to mind the seanchaithe, the traditional Gaelic oral storytellers of western Ireland. While our Irish bardic tradition relied on spoken verse and harp accompaniment rather than a painted cloth backdrop, the underlying social contract is strikingly parallel: history is not locked inside silent books, but performed aloud under the night sky for the entire village. Seeing how the Bhopa points his oil lamp toward specific episodes on the khaddar scroll made me realize how visual memory and musical cadence work together across continents to keep ancestral ethics alive through centuries of upheaval.',
    status: 'published',
    createdAt: '2026-10-20T14:15:00.000Z',
    updatedAt: '2026-10-20T14:15:00.000Z',
  },
  {
    id: 'perspective-seed-3',
    userId: 'seed_curator_3',
    contributorName: 'KalaKatha Studio Artist',
    location: 'KalāKathā Studio Archive',
    category: 'Hands-on Memories',
    tradition: 'Kalamkari',
    story:
      'During a college textile workshop near Tirupati, an artisan let us prepare the myrobalan (kadukkai) bath mixed with raw buffalo milk before touching a single kalam pen. My fingers were stained a pale astringent yellow for three days, and the sour, earthy smell of fermented jaggery and rusted iron (kasimi) filled the courtyard. When my bamboo reed finally touched the dried cotton, the black line bloomed and locked into place instantly, with no bleeding and no feathering. That afternoon taught me that in Srikalahasti Kalamkari, half the artistry happens before the first line is ever drawn; the chemistry of tannin and iron mordant is a living dialogue with river water, sunlight, and patience.',
    status: 'published',
    createdAt: '2026-10-21T09:45:00.000Z',
    updatedAt: '2026-10-21T09:45:00.000Z',
  },
  {
    id: 'perspective-seed-4',
    userId: 'seed_curator_4',
    contributorName: 'KalaKatha Studio Artist',
    location: 'KalāKathā Studio Archive',
    category: 'Living Traditions',
    tradition: 'Madhubani',
    story:
      'In our family courtyard in Mithila, Kohbar painting was never framed behind glass; it was reborn on freshly plastered walls whenever a wedding or sacred threshold ceremony approached. My aunts would sit together grinding turmeric, sindoor, and lampblack mixed with bel tree gum while singing Maithili wedding songs that teased the groom and blessed the bride. Nobody used rulers or pencil grids; the lotus pond and paired fishes emerged naturally from memory and conversation. Even though many of us now live in apartments in different cities, we still gather to paint a paper Kohbar together before every family marriage so the younger cousins learn the meaning of every bamboo shoot and parrot.',
    status: 'published',
    createdAt: '2026-10-22T16:20:00.000Z',
    updatedAt: '2026-10-22T16:20:00.000Z',
  },
  {
    id: 'perspective-seed-5',
    userId: 'seed_curator_5',
    contributorName: 'KalaKatha Studio Artist',
    location: 'KalāKathā Studio Archive',
    category: 'Other Reflections',
    tradition: 'Gond',
    story:
      'What moves me most about Pardhan Gond art is the concept of "bana", the infill patterns of seeds, fish scales, water ripples, and grain husks that give each animal or tree its inner vibration. When you look closely at a Gond painting of a mahua tree, the trunk is not solid bark; it is alive with bird feathers, ant trails, and monsoon droplets. In modern urban life we tend to separate species into neat boxes, but the Gond visual language insists that every creature carries traces of the forest inside its own body. Walking through the hills outside Bhopal after studying these motifs, I started seeing the bark of sal trees and the ripples of the lake as interconnected patterns.',
    status: 'published',
    createdAt: '2026-10-24T11:10:00.000Z',
    updatedAt: '2026-10-24T11:10:00.000Z',
  },
];

