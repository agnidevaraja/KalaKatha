import React, { useRef } from 'react';
import { ArrowRight, Download, ParchmentFolio } from '../components/ArchivalIcons';
import { triggerNativeDownloadIfAvailable } from '../lib/androidBridge';

interface LandingCoverViewProps {
  onOpen: () => void;
  onOpenMagazines?: () => void;
  isOpening?: boolean;
  onTapLogo?: () => boolean | void;
  onTapName?: () => boolean | void;
}

export const LandingCoverView: React.FC<LandingCoverViewProps> = ({
  onOpen,
  onOpenMagazines,
  isOpening = false,
  onTapLogo,
  onTapName,
}) => {
  const spotlightScrimRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const isHoveringRef = useRef(false);

  // High-performance pointer tracking without triggering React re-renders
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (!isHoveringRef.current) {
      isHoveringRef.current = true;
      if (glowRef.current) glowRef.current.style.opacity = '1';
    }

    // Soft aperture mask that gently lifts the dark scrim and vignette around the cursor
    if (spotlightScrimRef.current) {
      const mask = `radial-gradient(circle 280px at ${x}px ${y}px, rgba(0,0,0,0.30) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,1) 85%, black 100%)`;
      spotlightScrimRef.current.style.maskImage = mask;
      spotlightScrimRef.current.style.webkitMaskImage = mask;
    }

    // Ambient warm golden spotlight halo around cursor
    if (glowRef.current) {
      glowRef.current.style.background = `radial-gradient(circle 280px at ${x}px ${y}px, rgba(235, 177, 70, 0.18) 0%, rgba(235, 177, 70, 0.06) 50%, transparent 80%)`;
    }
  };

  const handlePointerLeave = () => {
    isHoveringRef.current = false;
    if (spotlightScrimRef.current) {
      spotlightScrimRef.current.style.maskImage = 'none';
      spotlightScrimRef.current.style.webkitMaskImage = 'none';
    }
    if (glowRef.current) {
      glowRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="min-h-screen w-full overflow-x-hidden overflow-y-auto relative flex flex-col items-center justify-center select-none bg-[#0D0C0B] pt-8 sm:pt-0"
    >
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

        {/* Darkening & vignette overlay wrapper with dynamic spotlight aperture mask */}
        <div
          ref={spotlightScrimRef}
          className="absolute inset-0 pointer-events-none"
        >
          {/* Base dim scrim ensuring baseline high text readability */}
          <div className="absolute inset-0 bg-black/55 backdrop-blur-[1.5px]" />
          {/* Vignette edge gradient */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(13,12,11,0.2)_0%,rgba(13,12,11,0.70)_70%,rgba(13,12,11,0.95)_100%)]" />
        </div>

        {/* Interactive warm golden lantern halo following mouse */}
        <div
          ref={glowRef}
          className="absolute inset-0 pointer-events-none opacity-0 transition-opacity duration-300 will-change-[background]"
        />
      </div>

      {/* Centered Content Card */}
      <div
        className={`relative z-10 max-w-2xl mx-auto px-5 sm:px-6 text-center flex flex-col items-center pointer-events-auto transition-all duration-500 ease-in-out ${
          isOpening ? 'opacity-40 scale-[0.98] blur-[1px]' : 'animate-fade-in'
        }`}
      >
        {/* Kalpavriksha logo mark */}
        <div
          onClick={() => {
            onTapLogo?.();
          }}
          className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border p-1 shadow-2xl mb-5 sm:mb-6 bg-[#FAF6EE] border-[#EBB146]/60 shadow-[0_0_35px_rgba(235,177,70,0.3)] flex items-center justify-center transition-transform hover:scale-105 duration-300"
        >
          <img
            src="/logo.png"
            alt="KalāKathā Kalpavriksha Logo Mark"
            className="w-full h-full object-contain rounded-xl"
          />
        </div>

        {/* Title */}
        <div
          onClick={() => {
            onTapName?.();
          }}
          className="flex items-baseline justify-center gap-2 mb-1.5"
        >
          <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight text-[#FAF6EE] drop-shadow-lg">
            KalāKathā
          </h1>
          <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#EBB146] shadow-[0_0_12px_#EBB146] mb-2 sm:mb-3" />
        </div>

        {/* Subtitle */}
        <p className="text-xs sm:text-sm uppercase tracking-[0.22em] sm:tracking-[0.25em] font-semibold text-[#EBB146] mb-4 sm:mb-5">
          Indigenous Indian Art as Living Identity
        </p>

        {/* Description */}
        <p className="text-xs sm:text-base leading-relaxed text-[#EDE5D8]/95 max-w-xl font-sans mb-7 sm:mb-10 text-center drop-shadow">
          An interactive living archival atlas exploring five unbroken indigenous Indian art lineages: Phad, Warli, Madhubani, Gond, and Srikalahasti Kalamkari. Centering ancestral community custody, empirical pigment science, ritual geometries, and living oral traditions.
        </p>

        {/* Button: "Open KalāKathā" */}
        <button
          onClick={onOpen}
          disabled={isOpening}
          type="button"
          className={`group relative px-8 py-3.5 sm:px-10 sm:py-4 rounded-xl text-xs sm:text-sm uppercase tracking-widest font-bold transition-all duration-500 bg-[#B33925] text-[#FAF6EE] border border-[#EBB146]/40 flex items-center gap-3 ${
            isOpening
              ? 'opacity-85 scale-95 pointer-events-none shadow-[0_0_30px_rgba(235,177,70,0.45)]'
              : 'hover:bg-[#C9422D] shadow-[0_4px_24px_rgba(179,57,37,0.5)] hover:shadow-[0_8px_32px_rgba(179,57,37,0.7)] hover:scale-105 cursor-pointer'
          }`}
        >
          <span>{isOpening ? 'Entering KalāKathā...' : 'Open KalāKathā'}</span>
          <ArrowRight
            size={16}
            className={`transition-transform duration-500 ${
              isOpening ? 'translate-x-2' : 'group-hover:translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Shared Responsive Bottom Action Container:
          - Mobile (< 640px): stacked vertically (flex-col, full width up to max-w-xs, centered with gap-3 and pb-6) below Open KalāKathā
          - Tablet/Desktop (>= 640px): anchored in bottom-left (View Magazines) and bottom-right (Download Android App) corners */}
      <div className="relative z-20 mt-6 w-full max-w-xs mx-auto px-4 pb-6 flex flex-col items-stretch justify-center gap-3 sm:mt-0 sm:max-w-none sm:px-0 sm:pb-0 sm:absolute sm:inset-x-6 sm:bottom-6 sm:w-auto sm:flex-row sm:items-center sm:justify-between pointer-events-auto">
        {onOpenMagazines ? (
          <button
            type="button"
            onClick={onOpenMagazines}
            aria-label="View KalāKathā Magazines"
            className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-[#EBB146]/50 bg-[#0D0C0B]/85 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#EBB146] shadow-lg backdrop-blur-sm transition-colors hover:bg-[#1E1B18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EBB146] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0C0B] cursor-pointer"
          >
            <ParchmentFolio size={16} aria-hidden="true" monochrome />
            <span>View Magazines</span>
          </button>
        ) : (
          <span className="hidden sm:block" />
        )}

        <a
          href="/kala-katha.apk"
          download
          onClick={(e) => {
            if (
              triggerNativeDownloadIfAvailable(
                '/kala-katha.apk',
                'kala-katha.apk',
                'application/vnd.android.package-archive',
              )
            ) {
              e.preventDefault();
            }
          }}
          aria-label="Download the KalāKathā Android app"
          className="inline-flex min-h-11 w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-[#EBB146]/50 bg-[#0D0C0B]/85 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#EBB146] shadow-lg backdrop-blur-sm transition-colors hover:bg-[#1E1B18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EBB146] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D0C0B]"
        >
          <Download size={16} aria-hidden="true" monochrome />
          <span>Download Android App</span>
        </a>
      </div>
    </div>
  );
};
