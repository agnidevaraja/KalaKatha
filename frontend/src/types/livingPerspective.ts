export type LivingPerspectiveCategory =
  | 'Perspective Shifts'
  | 'Living Traditions'
  | 'Global Parallels'
  | 'Hands-on Memories'
  | 'Other Reflections';

export type LivingPerspectiveStatus = 'published' | 'draft' | 'pending' | 'archived';

export interface LivingPerspective {
  id: string;
  userId: string;
  contributorName: string;
  location: string;
  category: LivingPerspectiveCategory;
  tradition: string;
  story: string;
  status: LivingPerspectiveStatus;
  /** The public record carries no account ID (guest or anonymous post). */
  privateOwner?: boolean;
  /** Set on load: this private-owner post belongs to the active person. */
  isMine?: boolean;
  featured?: boolean;
  /** True only when a draft fell back to device-only storage after a sync failure. */
  savedLocalOnly?: boolean;
  createdAt: string;
  updatedAt: string;
}

