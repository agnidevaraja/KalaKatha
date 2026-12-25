import { ART_THEME } from '../data/artTheme';
import { COMPARISON_SCHOOLS, COMPARISON_TOPICS } from '../data/comparisonData';
import { TRADITIONS } from '../data/traditionsData';
import type { TraditionKey } from '../types';

/** Turns saved keys, such as "raw-geru_binder-babool_sub-mud_high", into words for the admin portal. */

export const artName = (key: string): string => ART_THEME[key as TraditionKey]?.shortName ?? key;

const MOTIFS = new Map(
  Object.values(TRADITIONS).flatMap((art) => art.hotspots.map((h) => [h.id, h.name] as const))
);

export const motifTitle = (id: string): string => MOTIFS.get(id) ?? id;

const words = (id = ''): string => id.replace(/^(raw|binder|sub)-/, '').replace(/-/g, ' ');

export function mixInWords(key: string): string {
  const [colour, binder, surface] = key.split('_');
  return `${words(colour)} with ${words(binder)} on ${words(surface)}`;
}

const schoolName = (id: string): string => {
  const school = COMPARISON_SCHOOLS.find((s) => s.id === id);
  return school ? artName(school.art) : id;
};

export const comparisonInWords = (a: string, b: string, topicId: string): string =>
  `${schoolName(a)} and ${schoolName(b)}, ${COMPARISON_TOPICS.find((t) => t.id === topicId)?.title ?? topicId}`;
