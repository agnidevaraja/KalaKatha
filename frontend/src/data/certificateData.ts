import { TraditionKey } from '../types';

export const CERTIFICATE_TEMPLATE_SRC = '/assets/certificates/certificate-template.png';

export interface ScoreTier {
  id: 'paramparacharya' | 'kalarakshaka' | 'anveshaka';
  sanskrit: string;
  english: string;
  badgeSrc: string;
}

const TIERS: Record<ScoreTier['id'], ScoreTier> = {
  paramparacharya: {
    id: 'paramparacharya',
    sanskrit: 'Paramparācārya',
    english: 'Lineage Master',
    badgeSrc: '/assets/badges/tier-paramparacharya.png',
  },
  kalarakshaka: {
    id: 'kalarakshaka',
    sanskrit: 'Kalārakṣaka',
    english: 'Custodian of Tradition',
    badgeSrc: '/assets/badges/tier-kalarakshaka.png',
  },
  anveshaka: {
    id: 'anveshaka',
    sanskrit: 'Anveṣaka',
    english: 'Apprentice Seeker',
    badgeSrc: '/assets/badges/tier-anveshaka.png',
  },
};

/** 5/5 → Paramparācārya, 4/5 → Kalārakṣaka, 1–3/5 → Anveṣaka, 0 → no tier. */
export const getScoreTier = (correct: number, total: number): ScoreTier | null => {
  if (correct <= 0 || total <= 0) return null;
  if (correct >= total) return TIERS.paramparacharya;
  if (correct === total - 1) return TIERS.kalarakshaka;
  return TIERS.anveshaka;
};

export interface TraditionSeal {
  key: TraditionKey;
  sanskrit: string;
  traditionName: string;
  badgeSrc: string;
}

export const TRADITION_SEALS: TraditionSeal[] = [
  { key: 'warli', sanskrit: 'Sahyādrī Maṇḍal', traditionName: 'Warli Tradition', badgeSrc: '/assets/badges/warli.png' },
  { key: 'phad', sanskrit: 'Mewār Kathā-Chitraka', traditionName: 'Phad Tradition', badgeSrc: '/assets/badges/phad.png' },
  { key: 'kalamkari', sanskrit: 'Swarnamukhi Lekhaka', traditionName: 'Kalamkari Tradition', badgeSrc: '/assets/badges/kalamkari.png' },
  { key: 'madhubani', sanskrit: 'Mithilā Padmavālī', traditionName: 'Madhubani Tradition', badgeSrc: '/assets/badges/madhubani.png' },
  { key: 'gond', sanskrit: 'Patangarh Kathākāra', traditionName: 'Gond Tradition', badgeSrc: '/assets/badges/gond.png' },
];

