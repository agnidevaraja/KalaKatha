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
  authorId?: string; // Explorer ID / username of the author for ownership verification
  status?: 'published' | 'pending' | 'archived' | string; // Submission / approval status
  title: string;
  description?: string;
  statement: string;
  mediumUsed: string;
  imageUrl: string;
  motifs: TributeMotif[];
  swatches: TributeSwatch[];
  createdAt: string;
}
