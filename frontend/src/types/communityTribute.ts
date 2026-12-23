export interface TributeMotif {
  id: number;
  title: string;
  x: number; // percentage (0 - 100)
  y: number; // percentage (0 - 100)
}

export interface TributeSwatch {
  hex: string;
  label: string;
}

export interface CommunityTribute {
  id: string;
  traditionId: 'warli' | 'kalamkari' | 'phad' | 'gond' | 'madhubani';
  artistName: string;
  artistRole?: string;
  authorId?: string; // Firebase Auth UID of the author for ownership verification
  explorerId?: string;
  userId?: string;
  /** The public record carries no account ID (guest or anonymous post). */
  privateOwner?: boolean;
  /** Set on load: this private-owner post belongs to the active person. */
  isMine?: boolean;
  status?: 'published' | 'pending' | 'approved' | 'draft' | 'archived' | string; // Submission / approval status
  featured?: boolean;
  title: string;
  description?: string;
  statement: string;
  mediumUsed: string;
  imageUrl: string;
  motifs: TributeMotif[];
  swatches: TributeSwatch[];
  createdAt: string;
  updatedAt?: unknown;
}
