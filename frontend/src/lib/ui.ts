/** Shared class names, so that buttons, fields and labels look the same on every page. */

const base =
  'min-h-12 px-5 py-2.5 inline-flex items-center justify-center gap-2 text-[17px] leading-tight font-semibold cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed';

export const primaryButton = (isDark: boolean): string =>
  `${base} ${isDark ? 'bg-marigold text-night hover:bg-sun' : 'bg-ink text-paper hover:bg-ink-soft'}`;

export const quietButton = (isDark: boolean): string =>
  `${base} border-2 ${
    isDark ? 'border-night-line hover:bg-night-raised' : 'border-ink hover:bg-mist-deep'
  }`;

export const dangerButton = `${base} bg-madder text-paper hover:bg-geru`;

export const field = (isDark: boolean): string =>
  `w-full min-h-12 px-4 py-2.5 border-2 text-[17px] ${
    isDark
      ? 'bg-night border-night-line text-moon placeholder:text-moon/65'
      : 'bg-paper border-line-strong text-ink placeholder:text-ink/65 focus:border-ink'
  }`;

/** A choice in a row of choices, such as a filter. */
export const choice = (isDark: boolean, isActive: boolean): string =>
  `min-h-11 px-4 py-2 inline-flex items-center gap-2 text-[17px] leading-tight font-semibold cursor-pointer ${
    isActive
      ? isDark
        ? 'bg-marigold text-night'
        : 'bg-ink text-paper'
      : isDark
        ? 'bg-night-card hover:bg-night-raised'
        : 'bg-mist hover:bg-mist-deep'
  }`;

export const iconButton = (isDark: boolean): string =>
  `w-11 h-11 inline-flex items-center justify-center cursor-pointer ${
    isDark ? 'hover:bg-night-line' : 'hover:bg-mist-deep'
  }`;

/** A small label such as "Draft" on a card. */
export const tag = (isDark: boolean): string =>
  `px-2 py-0.5 text-[15px] font-semibold ${isDark ? 'bg-night-line text-moon' : 'bg-sun text-ink'}`;
