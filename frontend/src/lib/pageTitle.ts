const SITE = 'KalāKathā';
const HOME_TITLE = 'KalāKathā: five living folk arts of India';

const PAGE_NAMES: Record<string, string> = {
  '/login': 'Log in',
  '/archives': 'Verified Archives',
  '/archive': 'Verified Archives',
  '/parallel-canvases': 'Parallel Canvases',
  '/parallel': 'Parallel Canvases',
  '/prayoga/rasayana': 'Rasāyana Studio',
  '/rasayana': 'Rasāyana Studio',
  '/prayoga/perspectives': 'Hall of Living Perspectives',
  '/hall-of-perspectives': 'Hall of Living Perspectives',
  '/perspectives': 'Hall of Living Perspectives',
  '/prayoga/perspectives/submit': 'Share Your Story',
  '/hall-of-perspectives/submit': 'Share Your Story',
  '/perspectives/submit': 'Share Your Story',
  '/lineage': 'Hall of Living Lineage',
  '/lineage/submit': 'Share Your Artwork',
  '/magazines': 'Magazine',
  '/magazine-complete-parchment-terracotta': 'Magazine, Complete Edition',
  '/magazine-complete-kohl-mustard': 'Magazine, Complete Edition',
  '/magazine-compact-parchment-terracotta': 'Magazine, Compact Edition',
  '/magazine-compact-kohl-mustard': 'Magazine, Compact Edition',
  '/magazine-print-complete': 'Print the Magazine, 20 Pages, Low Cost',
  '/magazine-print-better-cover': 'Print the Magazine, 20 Pages, Better Cover',
  '/magazine-print-compact': 'Print the Magazine, 8 Pages, Low Cost',
  '/magazine-print-compact-better-cover': 'Print the Magazine, 8 Pages, Better Cover',
  '/admin': 'Admin',
};

/** The text shown in the browser tab for a page. */
export function getPageTitle(path: string, artName?: string): string {
  if (path === '/' || path === '' || path === '/cover') return HOME_TITLE;
  const name = artName ?? PAGE_NAMES[path] ?? 'Page not found';
  return `${name} | ${SITE}`;
}
