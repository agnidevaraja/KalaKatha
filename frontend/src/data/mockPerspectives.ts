import { LivingPerspective, LivingPerspectiveCategory } from '../types/livingPerspective';

export const PERSPECTIVE_CATEGORIES: { key: LivingPerspectiveCategory }[] = [
  { key: 'Perspective Shifts' },
  { key: 'Living Traditions' },
  { key: 'Global Parallels' },
  { key: 'Hands-on Memories' },
  { key: 'Other Reflections' },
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

/** Built-in example posts. Empty on purpose: the Halls only show what visitors have shared. */
export const MOCK_PERSPECTIVES: LivingPerspective[] = [];

