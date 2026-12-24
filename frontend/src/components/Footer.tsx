import React from 'react';

interface FooterProps {
  isDark: boolean;
  onNavigate?: (path: string) => void;
  onOpenAbout?: () => void;
  onOpenFeedback?: () => void;
}

const ART_LINKS = [
  { key: 'phad', label: 'Phad (North)' },
  { key: 'warli', label: 'Warli (West)' },
  { key: 'madhubani', label: 'Madhubani (East)' },
  { key: 'gond', label: 'Gond (Central)' },
  { key: 'kalamkari', label: 'Kalamkari (South)' },
];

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
        <div className="max-w-xl">
          <p className="font-serif text-2xl">KalāKathā</p>
          <p className="mt-1 text-[15px] font-semibold">Indigenous Indian Art as Living Identity</p>
          <p className="mt-2 text-[15px] leading-relaxed">
            An interactive living archival atlas exploring five unbroken indigenous Indian art lineages: Phad, Warli, Madhubani, Gond, and Srikalahasti Kalamkari. Centering ancestral community custody, empirical pigment science, ritual geometries, and living oral traditions.
          </p>
        </div>
        <nav aria-label="Footer" className="md:max-w-md">
          <div className="flex flex-wrap gap-x-7">
            {ART_LINKS.map(({ key, label }) => (
              <button key={key} type="button" onClick={() => onNavigate?.(`/tradition/${key}`)} className={link}>
                {label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-x-7">
          <button type="button" onClick={onOpenAbout} className={link}>
            About
          </button>
          <button type="button" onClick={() => onNavigate?.('/archives')} className={link}>
            Verified Archives
          </button>
          <button type="button" onClick={onOpenFeedback} className={link}>
            Give feedback
          </button>
          </div>
        </nav>
      </div>
      <p className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 pb-8 text-sm">
        &copy; {new Date().getFullYear()} KalāKathā. All rights reserved. Living Cultural Archive.
      </p>
    </footer>
  );
};
