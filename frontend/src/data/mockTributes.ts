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

/** Built-in example posts. Empty on purpose: the Halls only show what visitors have shared. */
export const MOCK_TRIBUTES: CommunityTribute[] = [];

