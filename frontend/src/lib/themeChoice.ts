export type ThemeChoice = 'light' | 'dark' | 'device';

const STORAGE_KEY = 'kalakatha_theme';

export const readThemeChoice = (): ThemeChoice => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'device') return saved;
  } catch {
    // Storage can be blocked; fall back to light
  }
  return 'light';
};

export const saveThemeChoice = (choice: ThemeChoice): void => {
  try {
    localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // The choice still applies until the page is closed
  }
};

export const deviceDarkQuery = (): MediaQueryList =>
  window.matchMedia('(prefers-color-scheme: dark)');
