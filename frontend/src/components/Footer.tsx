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
  const link = `min-h-11 text-[15px] font-medium cursor-pointer transition-colors underline-offset-4 hover:underline ${
    isDark ? 'hover:text-[#EBB146]' : 'hover:text-[#B33925]'
  }`;

  return (
    <footer
      className={`w-full border-t transition-colors duration-300 ${
        isDark
          ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]'
          : 'bg-[#F4EFE5] border-[#E2DACD] text-[#181513]'
      }`}
    >
      <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 py-8 flex flex-col md:flex-row md:items-center justify-between gap-x-10 gap-y-3">
        <p className="font-serif text-2xl">KalāKathā</p>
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
