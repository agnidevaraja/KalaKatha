import type { EditionId } from '../views/MagazinesReaderView';

export type PrintSettingId = '20-low-cost' | '20-better-cover' | '8-low-cost' | '8-better-cover';

export interface PrintSetting {
  id: PrintSettingId;
  /** Address of the print page with this setting chosen. */
  path: string;
  edition: EditionId;
  name: string;
  note: string;
  text: string;
  files: { label: string; name: string }[];
  settings: [string, string][];
  /** Estimated price of one copy in rupees, with GST and without delivery. */
  costs: { copies: number; perCopy: number }[];
  costSource: { name: string; url: string };
}

/**
 * The ways to print the magazines at a print shop. The files are made by
 * scripts/editorial-magazine/render.py, which uses the same names.
 */
export const PRINT_SETTINGS: PrintSetting[] = [
  {
    id: '20-low-cost',
    path: '/magazine-print-complete',
    edition: 'Complete_Edition',
    name: '20 Pages, Low Cost',
    note: 'One plain paper for everything',
    text: 'The cheapest way to print the big magazine. The paper is plain and matte, so you can draw and write on it.',
    files: [{ label: 'Download the print file', name: 'KalaKatha_20_Pages_Low_Cost_PRINT.pdf' }],
    settings: [
      ['Cover and inside', '100 gsm uncoated white paper (maplitho or bond) for all 20 pages'],
      ['Lamination', 'None'],
    ],
    costs: [
      { copies: 10, perCopy: 125 },
      { copies: 50, perCopy: 116 },
      { copies: 100, perCopy: 106 },
    ],
    costSource: { name: 'Printster', url: 'https://printster.in/print/pricing' },
  },
  {
    id: '20-better-cover',
    path: '/magazine-print-better-cover',
    edition: 'Complete_Edition',
    name: '20 Pages, Better Cover',
    note: 'Strong card outside, plain paper inside',
    text: 'The same pages inside, with a strong cover that lasts longer. The cover is a file of its own, because it uses other paper.',
    files: [
      { label: 'Download the cover', name: 'KalaKatha_20_Pages_Better_Cover_COVER_PRINT.pdf' },
      { label: 'Download the inside pages', name: 'KalaKatha_20_Pages_Better_Cover_INSIDE_PRINT.pdf' },
    ],
    settings: [
      ['Cover', '250 to 270 gsm card. The cover file has pages 1, 2, 19 and 20'],
      ['Inside', '100 gsm uncoated white paper (maplitho or bond). The inside file has pages 3 to 18'],
      ['Lamination', 'Matte, on the outside of the cover only'],
    ],
    costs: [
      { copies: 10, perCopy: 160 },
      { copies: 50, perCopy: 152 },
      { copies: 100, perCopy: 146 },
    ],
    costSource: { name: 'Printster', url: 'https://printster.in/print/pricing' },
  },
  {
    id: '8-low-cost',
    path: '/magazine-print-compact',
    edition: 'Compact_Version',
    name: '8 Pages, Low Cost',
    note: 'One plain paper, best to hand out',
    text: 'The cheapest way to print the small magazine. The paper is plain and matte, so people can finish the drawing, test the colours and write their story.',
    files: [{ label: 'Download the print file', name: 'KalaKatha_8_Pages_Low_Cost_PRINT.pdf' }],
    settings: [
      ['Cover and inside', '100 gsm uncoated white paper (maplitho or bond) for all 8 pages'],
      ['Lamination', 'None'],
    ],
    costs: [
      { copies: 10, perCopy: 65 },
      { copies: 50, perCopy: 63 },
      { copies: 100, perCopy: 56 },
    ],
    costSource: { name: 'Printster', url: 'https://printster.in/print/pricing' },
  },
  {
    id: '8-better-cover',
    path: '/magazine-print-compact-better-cover',
    edition: 'Compact_Version',
    name: '8 Pages, Better Cover',
    note: 'Strong card outside, plain paper inside',
    text: 'The same pages, with a strong cover that lasts longer. All pages to draw and write on are inside, on plain paper. The cover is a file of its own, because it uses other paper.',
    files: [
      { label: 'Download the cover', name: 'KalaKatha_8_Pages_Better_Cover_COVER_PRINT.pdf' },
      { label: 'Download the inside pages', name: 'KalaKatha_8_Pages_Better_Cover_INSIDE_PRINT.pdf' },
    ],
    settings: [
      ['Cover', '250 to 270 gsm card. The cover file has pages 1, 2, 7 and 8'],
      ['Inside', '100 gsm uncoated white paper (maplitho or bond). The inside file has pages 3 to 6'],
      ['Lamination', 'Matte or glossy, on the outside of the cover only'],
    ],
    costs: [
      { copies: 10, perCopy: 101 },
      { copies: 50, perCopy: 98 },
      { copies: 100, perCopy: 96 },
    ],
    costSource: { name: 'Printster', url: 'https://printster.in/print/pricing' },
  },
];

/** The same for every setting. */
export const SHARED_SETTINGS: [string, string][] = [
  ['Binding', 'Folded and stapled twice in the middle'],
  ['Size', 'A4 upright, after cutting'],
  ['Extra edge', '3 mm on every side. It is already in the file, and the shop cuts it off'],
  ['Scale', '100%. Please do not fit it to the page'],
  ['Colour', 'Full colour on both sides'],
];

export const PRICES_CHECKED = 'December 2026';

export const printSettingForPath = (path: string): PrintSetting | undefined =>
  PRINT_SETTINGS.find((setting) => setting.path === path);
