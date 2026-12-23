const STORAGE_KEY = 'kalakatha_theme';

/** True when the person chose dark mode on an earlier visit. Light is the starting point. */
export const readDarkMode = (): boolean => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'dark';
  } catch {
    return false;
  }
};

export const saveDarkMode = (isDark: boolean): void => {
  try {
    localStorage.setItem(STORAGE_KEY, isDark ? 'dark' : 'light');
  } catch {
    // The choice still applies until the page is closed
  }
};
