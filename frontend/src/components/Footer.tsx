import React from 'react';

interface FooterProps {
  isDark: boolean;
  onNavigate?: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ isDark, onNavigate }) => {
  return (
    <footer
      className={`w-full max-w-full overflow-x-hidden pt-12 pb-24 sm:pb-14 border-t transition-colors duration-300 ${
        isDark
          ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]'
          : 'bg-[#F4EFE5] border-[#E2DACD] text-[#181513]'
      }`}
    >
      <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 flex flex-col items-center text-center space-y-6">
        {/* Brand Lockup with Logo */}
        <button
          onClick={() => onNavigate && onNavigate('/')}
          className="flex flex-col sm:flex-row items-center gap-3.5 focus:outline-none group cursor-pointer"
          aria-label="Return to KalāKathā Home"
        >
          <div
            className={`w-12 h-12 rounded-xl overflow-hidden border p-0.5 shadow-sm shrink-0 flex items-center justify-center transition-transform group-hover:scale-105 ${
              isDark
                ? 'bg-[#FAF6EE] border-[#EBB146]/50 shadow-[0_0_12px_rgba(235,177,70,0.18)]'
                : 'bg-[#FAF6EE] border-[#E0D7C7]'
            }`}
          >
            <img
              src="/logo.png"
              alt="KalāKathā Logo"
              className="w-full h-full object-contain rounded-lg"
            />
          </div>
          <div className="text-center sm:text-left">
            <div className="flex items-baseline justify-center sm:justify-start gap-1.5">
              <span className="font-serif text-2xl font-normal tracking-tight">
                KalāKathā
              </span>
              <span
                className={`inline-block w-2 h-2 rounded-full mb-1 ${
                  isDark ? 'bg-[#EBB146]' : 'bg-[#B33925]'
                }`}
              />
            </div>
            <span className="text-xs text-current/70 tracking-wide block">
              Indigenous Indian Art as Living Identity
            </span>
          </div>
        </button>

        {/* Archival Ethos */}
        <p className="text-xs max-w-xl text-current/70 leading-relaxed font-sans">
          An interactive living archival atlas exploring five unbroken indigenous Indian art lineages: Phad, Warli, Madhubani, Gond, and Srikalahasti Kalamkari. Centering ancestral community custody, empirical pigment science, ritual geometries, and living oral traditions.
        </p>

        {/* Lineage Tags */}
        <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono text-current/60">
          <button
            onClick={() => onNavigate && onNavigate('/tradition/phad')}
            className="hover:underline cursor-pointer"
          >
            Phad (North)
          </button>
          <span>•</span>
          <button
            onClick={() => onNavigate && onNavigate('/tradition/warli')}
            className="hover:underline cursor-pointer"
          >
            Warli (West)
          </button>
          <span>•</span>
          <button
            onClick={() => onNavigate && onNavigate('/tradition/madhubani')}
            className="hover:underline cursor-pointer"
          >
            Madhubani (East)
          </button>
          <span>•</span>
          <button
            onClick={() => onNavigate && onNavigate('/tradition/gond')}
            className="hover:underline cursor-pointer"
          >
            Gond (Central)
          </button>
          <span>•</span>
          <button
            onClick={() => onNavigate && onNavigate('/tradition/kalamkari')}
            className="hover:underline cursor-pointer"
          >
            Kalamkari (South)
          </button>
        </div>

        {/* Copyright */}
        <div className="pt-4 border-t border-current/10 w-full text-center">
          <p className="text-xs tracking-wider text-current/60">
            &copy; {new Date().getFullYear()} KalāKathā. All rights reserved. Living Cultural Archive.
          </p>
        </div>
      </div>
    </footer>
  );
};
