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
  'Has a story or a technique you learnt here changed how you see a pattern or an object you use every day?',
  'How do people make, celebrate or remember traditional art and craft in your home, your community or your culture?',
  'Does one of these arts remind you of a folk art from your own region or country?',
  'Have you ever worked with natural colours, traditional tools or a folk craft yourself?',
  'Tell us about a moment or a thought that shows how art lives in your world.',
];

/** Built-in example posts. Empty on purpose: the Halls only show what visitors have shared. */
export const MOCK_PERSPECTIVES: LivingPerspective[] = [];

