import React from 'react';
import { ArrowLeft } from './ArchivalIcons';

interface PageHeaderProps {
  isDark: boolean;
  title: string;
  intro?: React.ReactNode;
  onBack: () => void;
  backLabel?: string;
  /** Wall colour in light mode. Dark mode always uses the night colours. */
  wall?: 'marigold' | 'leaf' | 'sun' | 'ink' | 'madder';
  children?: React.ReactNode;
}

const WALLS = {
  marigold: 'bg-marigold text-ink',
  leaf: 'bg-leaf text-paper',
  sun: 'bg-sun text-ink',
  ink: 'bg-ink text-paper',
  madder: 'bg-madder text-paper',
};

/** The coloured band at the top of a page: way back, title, one short introduction. */
export const PageHeader: React.FC<PageHeaderProps> = ({
  isDark,
  title,
  intro,
  onBack,
  backLabel = 'Home',
  wall = 'marigold',
  children,
}) => (
  <div className={isDark ? 'bg-night-card text-moon' : WALLS[wall]}>
    <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-12 pt-5 pb-10 md:pb-14">
      <button
        type="button"
        onClick={onBack}
        className="min-h-11 inline-flex items-center gap-2 text-[17px] font-medium cursor-pointer underline-offset-[6px] decoration-2 hover:underline"
      >
        <ArrowLeft size={18} monochrome />
        <span>{backLabel}</span>
      </button>
      <h1 className="mt-5 text-5xl sm:text-6xl lg:text-7xl leading-none!">{title}</h1>
      {intro && <p className="mt-5 text-lg sm:text-xl max-w-[38em] leading-normal">{intro}</p>}
      {children}
    </div>
  </div>
);
