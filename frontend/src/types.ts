export type TraditionKey = 'kalamkari' | 'warli' | 'madhubani' | 'gond' | 'phad';

export type UserRole = 'explorer' | 'admin';

export interface QuizProgress {
  /** The best result so far. */
  score: number;
  total: number;
  tier?: string;
  completedAt?: unknown;
  attempts?: number;
  firstScore?: number;
  lastScore?: number;
}

export interface CertificateRecord {
  score: number;
  tier: string;
  downloadedAt: string;
}

export type AuthProviderType = 'google' | 'email' | 'guest';

export interface UserProfile {
  uid?: string;
  explorerId: string;
  firstName?: string;
  lastName?: string;
  name: string;
  email?: string;
  photoURL?: string | null;
  authProvider?: AuthProviderType;
  grade: string;
  role?: UserRole;
  isGuest?: boolean;
  createdAt?: unknown;
  lastActive?: unknown;
  motifsExplored?: string[];
  quizzes?: Record<string, QuizProgress>;
  sealsEarned?: string[];
  certificatesGenerated?: Record<string, CertificateRecord>;
  rasayanaExperiments?: string[];
  parallelComparisons?: string[];
  feedbackSubmitted?: boolean | number;
}

export interface GalleryItem {
  id: string;
  title: string;
  periodOrStyle: string;
  medium: string;
  description: string;
  imageUrl: string;
  palette: string[];
  motifs?: string[];
}

export interface MotifHotspot {
  id: string;
  name: string;
  pinX: number; // percentage 0-100
  pinY: number; // percentage 0-100
  title: string;
  symbolism: string;
  cosmology: string;
}

export interface MotifCrop {
  imageSrc: string;
  x: number;
  y: number;
  zoom?: number;
}

export interface TraditionQuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  motifCrop?: MotifCrop;
}

export interface TraditionData {
  key: TraditionKey;
  route: string;
  name: string;
  zone: string;
  state: string;
  summary: string;
  heroImage: string;
  giStatus: string;
  cooperativeName: string;
  cooperativeUrl?: string;

  // Context & Substrates
  sacredPurpose: {
    title: string;
    description: string;
    details: string;
  };
  oralHeritage: {
    title: string;
    instrument: string;
    description: string;
    recitationTradition: string;
  };
  materialCraft: {
    title: string;
    canvasSubstrate: string;
    tools: string;
    pigmentsAndBinders: string;
  };

  // Hotspots for Motif Explorer
  hotspotArtworkImage: string;
  hotspots: MotifHotspot[];

  // Gallery Artworks (6-8 items)
  gallery: GalleryItem[];

  // 5-Question Quiz
  quiz: TraditionQuizQuestion[];
}

export interface VerifiedCollection {
  id: string;
  traditionKey?: TraditionKey;
  name: string;
  subtext: string;
  giReg?: string;
  /** Left out when a group has no safe website. */
  portalUrl?: string;
  secondaryUrl?: string;
  location?: string;
  contact?: string;
  focus?: string;
  bannerImage: string;
  description: string;
}
