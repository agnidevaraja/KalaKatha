import React from 'react';
import { ArrowRight } from 'lucide-react';

interface LandingCoverViewProps {
  onOpen: () => void;
}

export const LandingCoverView: React.FC<LandingCoverViewProps> = ({ onOpen }) => {
  return (
    <div className="h-screen w-full overflow-hidden relative flex items-center justify-center select-none bg-[#0D0C0B]">
      {/* Background: Continuous slow horizontal looping pan marquee */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="flex w-[200%] h-full animate-panorama-loop will-change-transform">
          <div
            className="w-1/2 h-full bg-cover bg-center shrink-0"
            style={{ backgroundImage: `url('/panorama.jpg')` }}
          />
          <div
            className="w-1/2 h-full bg-cover bg-center shrink-0"
            style={{ backgroundImage: `url('/panorama.jpg')` }}
          />
        </div>

        {/* Subtle dim scrim / overlay for high text contrast */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(13,12,11,0.3)_0%,rgba(13,12,11,0.75)_70%,rgba(13,12,11,0.95)_100%)]" />
      </div>

      {/* Centered Content Card */}
      <div className="relative z-10 max-w-2xl mx-auto px-6 text-center flex flex-col items-center animate-fade-in">
        {/* Kalpavriksha logo mark */}
        <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border p-1 shadow-2xl mb-6 bg-[#FAF6EE] border-[#EBB146]/60 shadow-[0_0_35px_rgba(235,177,70,0.3)] flex items-center justify-center transition-transform hover:scale-105 duration-300">
          <img
            src="/logo.png"
            alt="KalāKathā Kalpavriksha Logo Mark"
            className="w-full h-full object-contain rounded-xl"
          />
        </div>

        {/* Title */}
        <div className="flex items-baseline justify-center gap-2 mb-1.5">
          <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl font-normal tracking-tight text-[#FAF6EE] drop-shadow-lg">
            KalāKathā
          </h1>
          <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#EBB146] shadow-[0_0_12px_#EBB146] mb-2 sm:mb-3" />
        </div>

        {/* Subtitle */}
        <p className="text-xs sm:text-sm uppercase tracking-[0.25em] font-semibold text-[#EBB146] mb-5">
          Indigenous Indian Art as Living Identity
        </p>

        {/* Description */}
        <p className="text-sm sm:text-base leading-relaxed text-[#EDE5D8]/95 max-w-xl font-sans mb-8 sm:mb-10 text-center drop-shadow">
          An interactive living archive of KalāKathā exploring five unbroken indigenous Indian art lineages: Phad, Warli, Madhubani, Gond, and Srikalahasti Kalamkari. Centering ancestral community custody, empirical pigment science, ritual geometries, and living oral traditions.
        </p>

        {/* Button: "Open KalāKathā" */}
        <button
          onClick={onOpen}
          type="button"
          className="group relative px-8 py-3.5 sm:px-10 sm:py-4 rounded-xl text-xs sm:text-sm uppercase tracking-widest font-bold transition-all duration-300 bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D] shadow-[0_4px_24px_rgba(179,57,37,0.5)] hover:shadow-[0_8px_32px_rgba(179,57,37,0.7)] hover:scale-105 cursor-pointer flex items-center gap-3 border border-[#EBB146]/40"
        >
          <span>Open KalāKathā</span>
          <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  );
};
