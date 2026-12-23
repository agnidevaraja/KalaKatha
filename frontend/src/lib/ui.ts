/** Shared class names, so that cards, buttons and fields look the same on every page. */

const button =
  'inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 rounded-lg text-[15px] leading-tight font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

export const primaryButton = (isDark: boolean): string =>
  `${button} ${
    isDark
      ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#F2BE5E]'
      : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#8F2C1B]'
  }`;

export const quietButton = (isDark: boolean): string =>
  `${button} border ${
    isDark
      ? 'border-[#EBB146]/50 text-[#EBB146] hover:bg-[#EBB146]/10'
      : 'border-[#B33925]/50 text-[#B33925] hover:bg-[#B33925]/10'
  }`;

export const card = (isDark: boolean): string =>
  `rounded-2xl border shadow-sm ${
    isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#FDFAF4] border-[#E0D7C7]'
  }`;

/** Added to a card that opens something. */
export const cardHover = (isDark: boolean): string =>
  `transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${
    isDark ? 'hover:border-[#EBB146]/50 hover:bg-[#1E1B18]' : 'hover:border-[#B33925]/40 hover:bg-white'
  }`;

export const iconCircle = (isDark: boolean): string =>
  `w-12 h-12 shrink-0 rounded-full flex items-center justify-center ${
    isDark ? 'bg-[#EBB146]/15 text-[#EBB146]' : 'bg-[#B33925]/10 text-[#B33925]'
  }`;

export const accentText = (isDark: boolean): string => (isDark ? 'text-[#EBB146]' : 'text-[#B33925]');

export const headingText = (isDark: boolean): string => (isDark ? 'text-[#FAF6EE]' : 'text-[#181513]');

export const backLink = (isDark: boolean): string =>
  `inline-flex items-center gap-2 min-h-11 text-[15px] font-semibold transition-colors group cursor-pointer ${
    isDark ? 'text-[#EBB146] hover:text-[#FAF6EE]' : 'text-[#B33925] hover:text-[#181513]'
  }`;

export const field = (isDark: boolean): string =>
  `w-full min-h-11 px-3.5 py-2.5 rounded-lg border text-base transition-colors ${
    isDark
      ? 'bg-[#141210] border-[#3E352F] text-[#EDE5D8] placeholder:text-[#EDE5D8]/60 focus:border-[#EBB146]'
      : 'bg-white border-[#CFC3B0] text-[#181513] placeholder:text-[#181513]/60 focus:border-[#B33925]'
  }`;

export const iconButton = (isDark: boolean): string =>
  `w-11 h-11 shrink-0 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
    isDark ? 'hover:bg-[#EDE5D8]/10' : 'hover:bg-[#181513]/8'
  }`;

export const dangerButton = `${button} bg-[#B33925] text-[#FAF6EE] hover:bg-[#8F2C1B]`;

/** A choice in a row of choices, such as a filter. The active one is filled. */
export const choice = (isDark: boolean, isActive: boolean): string =>
  `min-h-11 px-4 py-2 rounded-lg inline-flex items-center gap-2 text-[15px] leading-tight font-semibold transition-colors cursor-pointer ${
    isActive
      ? isDark
        ? 'bg-[#EBB146] text-[#0D0C0B]'
        : 'bg-[#B33925] text-[#FAF6EE]'
      : isDark
        ? 'text-[#EDE5D8] hover:bg-[#EDE5D8]/8'
        : 'text-[#181513] hover:bg-[#B33925]/8'
  }`;

/** A small label such as "Draft" on a card. */
export const tag = (isDark: boolean): string =>
  `px-2.5 py-0.5 rounded-md text-sm font-semibold ${
    isDark ? 'bg-[#2C2621] text-[#EBB146]' : 'bg-[#F2ECE1] text-[#8F2C1B]'
  }`;
