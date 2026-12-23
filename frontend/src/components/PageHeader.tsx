import React from 'react';
import { ArrowLeft } from './ArchivalIcons';
import { backLink, headingText } from '../lib/ui';

interface PageHeaderProps {
  isDark: boolean;
  title: string;
  intro?: React.ReactNode;
  onBack: () => void;
  backLabel?: string;
  /** The same narrower column as the forms. */
  narrow?: boolean;
  children?: React.ReactNode;
}

/** The top of a page: the way back, the title and one short introduction. */
export const PageHeader: React.FC<PageHeaderProps> = ({
  isDark,
  title,
  intro,
  onBack,
  backLabel = 'Back to Home',
  narrow = false,
  children,
}) => (
  <header
    className={`mx-auto px-4 sm:px-6 pt-6 md:pt-8 ${narrow ? 'max-w-5xl' : 'max-w-340 lg:px-12'}`}
  >
    <button type="button" onClick={onBack} className={backLink(isDark)}>
      <ArrowLeft size={16} monochrome className="transition-transform group-hover:-translate-x-1" />
      <span>{backLabel}</span>
    </button>
    <h1
      className={`mt-4 text-4xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-tight ${headingText(isDark)}`}
    >
      {title}
    </h1>
    {intro && <p className="mt-4 text-base sm:text-lg max-w-[42em] leading-relaxed">{intro}</p>}
    {children}
  </header>
);
