import React from 'react';

interface FooterProps {
  isDark: boolean;
  onNavigate?: (path: string) => void;
  onOpenAbout?: () => void;
  onOpenFeedback?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  isDark,
  onNavigate,
  onOpenAbout,
  onOpenFeedback,
}) => {
  const link =
    'min-h-11 text-left text-[17px] font-medium cursor-pointer underline-offset-[6px] decoration-2 hover:underline';

  return (
    <footer
      className={`w-full ${
        isDark ? 'bg-night-well text-moon border-t border-night-line' : 'bg-mist text-ink'
      }`}
    >
      <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-12 pt-8 pb-24 sm:pb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-x-10 gap-y-4">
        <p className="text-[17px]">KalāKathā, an MYP Personal Project</p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-7">
          <button type="button" onClick={onOpenAbout} className={link}>
            About
          </button>
          <button type="button" onClick={() => onNavigate?.('/credits')} className={link}>
            Picture credits
          </button>
          <button type="button" onClick={() => onNavigate?.('/archives')} className={link}>
            Verified Archives
          </button>
          <button type="button" onClick={onOpenFeedback} className={link}>
            Give feedback
          </button>
        </nav>
      </div>
    </footer>
  );
};
