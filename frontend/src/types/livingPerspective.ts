export type LivingPerspectiveCategory =
  | 'Perspective Shifts'
  | 'Living Traditions'
  | 'Global Parallels'
  | 'Hands-on Memories'
  | 'Other Reflections';

export type LivingPerspectiveStatus = 'published' | 'draft';

export interface LivingPerspective {
  id: string;
  userId: string;
  contributorName: string;
  location: string;
  category: LivingPerspectiveCategory;
  tradition: string;
  story: string;
  status: LivingPerspectiveStatus;
  featured?: boolean;
  createdAt: string;
  updatedAt: string;
}

