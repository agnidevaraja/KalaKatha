import text from './magazineText.json';
import { TraditionKey } from '../types';

/**
 * The texts of the printed magazine, for Ask AI. The JSON file is written by
 * scripts/editorial-magazine/render.py, so change the texts there and not here.
 */
interface MagazineArt {
  key: TraditionKey;
  title: string;
  /** Left page of the art in the Complete Edition. The drawing is on the next page. */
  page: number;
  compactPage: number;
  intro: string;
  text: string[];
  motifs: { name: string; text: string }[];
  /** Colours, what holds or prepares them, how it works, surface and tools. */
  colours: { title: string; text: string }[];
  swatches: { label: string; colour: string; hex: string }[];
  canvasTitle: string;
  canvasText: string;
  stepsTitle: string;
  steps: string[];
}

export const MAGAZINE = text as {
  arts: MagazineArt[];
  howTo: { title: string; pages: string; text: string }[];
  compare: { title: string; texts: Record<TraditionKey, string> }[];
  riddles: { title: string; question: string; answer: string }[];
  quizAnswers: { art: string; letter: string; why: string }[];
  sources: string;
  thanks: string;
};

/** What is on each page of the Complete Edition. */
export const COMPLETE_PAGES: string[] = [
  'Cover',
  'Welcome',
  'In This Magazine',
  ...MAGAZINE.arts.flatMap((art) => [art.title, `Draw: ${art.canvasTitle}`]),
  'Parallel Canvases: Warli, Kalamkari and Madhubani',
  'Parallel Canvases: Gond and Phad',
  'Quiz and Four Riddles',
  'Hall of Living Perspectives: Write Your Story',
  'Hall of Living Lineage: Draw Your Own Artwork',
  'Verified Archives, Credits and Answers',
  'Back Cover',
];

/** What is on each page of the Compact Version. */
export const COMPACT_PAGES: string[] = [
  'Cover',
  'Welcome and Five Arts at a Glance',
  'Warli Tribal Art',
  'Your Turn: Draw the Tarpa Dance and Tell Your Story',
  'Madhubani (Mithila) Painting',
  'Pardhan Gond Tribal Art',
  'Stories on Cloth: Kalamkari and Phad',
  'Verified Archives and Credits',
];
