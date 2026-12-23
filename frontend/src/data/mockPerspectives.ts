import { LivingPerspective, LivingPerspectiveCategory } from '../types/livingPerspective';

export const PERSPECTIVE_CATEGORIES: {
  key: LivingPerspectiveCategory;
  pillLabel: string;
}[] = [
  { key: 'Perspective Shifts', pillLabel: 'Changed how I see things' },
  { key: 'Living Traditions', pillLabel: 'At home, in my family' },
  { key: 'Global Parallels', pillLabel: 'Similar art elsewhere' },
  { key: 'Hands-on Memories', pillLabel: 'Something I made' },
  { key: 'Other Reflections', pillLabel: 'Something else' },
];

/** Categories and arts are saved under their old names. These are the words visitors see. */
export const perspectiveCategoryLabel = (category: string): string =>
  PERSPECTIVE_CATEGORIES.find((item) => item.key === category)?.pillLabel ?? category;

export const perspectiveTraditionLabel = (tradition: string): string => {
  if (tradition === 'All Traditions') return 'All arts';
  if (tradition === 'Other Tradition') return 'Another art';
  return tradition;
};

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
  'Did something on this site change how you look at a pattern or an object at home?',
  'Which art or craft do people in your family or town still do?',
  'Is there an art where you live that looks a bit like one of these five?',
  'Have you ever tried natural colours, or learnt a craft from someone?',
];

/** Built-in example posts. Empty on purpose: the Halls only show what visitors have shared. */
export const MOCK_PERSPECTIVES: LivingPerspective[] = [];

