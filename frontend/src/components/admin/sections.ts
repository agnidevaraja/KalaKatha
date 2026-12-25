/** The parts of the admin portal, in the order they are shown. */
export type SectionId =
  | 'today'
  | 'people'
  | 'learning'
  | 'posts'
  | 'feedback'
  | 'ai'
  | 'log'
  | 'settings'
  | 'danger';

export const SECTIONS: { id: SectionId; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'people', label: 'People' },
  { id: 'learning', label: 'Learning' },
  { id: 'posts', label: 'Artworks and stories' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'ai', label: 'AI questions' },
  { id: 'log', label: 'Activity log' },
  { id: 'settings', label: 'Settings' },
  { id: 'danger', label: 'Danger zone' },
];
