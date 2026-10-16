import React from 'react';
import { IndiaMap } from '../components/IndiaMap';
import { TRADITIONS } from '../data/traditionsData';
import { TraditionKey } from '../types';
import { ArrowRight, Compass } from 'lucide-react';

interface HomeViewProps {
  onNavigate: (path: string) => void;
  isDark: boolean;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate, isDark }) => {
  const traditionsList: TraditionKey[] = ['phad', 'warli', 'madhubani', 'gond', 'kalamkari'];

  return (
    <div className="w-full">
      {/* ============================================================== */}
      {/* SANCTUARY HERO BANNER WITH OFFICIAL KALĀKATHĀ LOGO             */}
      {/* ============================================================== */}
      <section className="w-full pt-8 pb-4 md:pt-12 md:pb-6">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12">
          <div
            className={`rounded-2xl p-6 sm:p-8 md:p-10 border transition-all duration-300 relative overflow-hidden flex flex-col md:flex-row items-center gap-6 sm:gap-8 md:gap-10 ${
              isDark
                ? 'bg-[#141210] border-[#2C2621] shadow-[0_8px_32px_rgba(0,0,0,0.5)]'
                : 'bg-[#F9F5EC] border-[#E5DDD0] shadow-[0_4px_20px_rgba(24,21,19,0.03)]'
            }`}
          >
            {/* Logo Display Emblem Card */}
            <div className="shrink-0 flex flex-col items-center">
              <div
                className={`relative w-32 h-32 sm:w-40 sm:h-40 rounded-2xl overflow-hidden border p-1 shadow-md transition-all duration-300 hover:scale-105 flex items-center justify-center ${
                  isDark
                    ? 'bg-[#FAF6EE] border-[#EBB146]/50 shadow-[0_0_24px_rgba(235,177,70,0.18)]'
                    : 'bg-[#FAF6EE] border-[#E0D7C7]'
                }`}
              >
                <img
                  src="/logo.png"
                  alt="KalāKathā Official Emblem"
                  className="w-full h-full object-contain rounded-xl"
                />
              </div>
            </div>

            {/* Narrative Stature */}
            <div className="flex-1 text-center md:text-left">
              <div
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider mb-2.5 border ${
                  isDark
                    ? 'bg-[#EBB146]/10 text-[#EBB146] border-[#EBB146]/30'
                    : 'bg-[#B33925]/10 text-[#B33925] border-[#B33925]/20'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isDark ? 'bg-[#EBB146]' : 'bg-[#B33925]'
                  }`}
                />
                Decolonial Living Cultural Sanctuary
              </div>

              <h1
                className={`font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight mb-2.5 ${
                  isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
                }`}
              >
                KalāKathā
              </h1>

              <p className="text-xs sm:text-sm md:text-base leading-relaxed text-current/80 max-w-2xl mb-4 font-sans">
                A living archival atlas exploring five unsevered indigenous Indian art lineages: Phad, Warli, Madhubani, Gond, and Srikalahasti Kalamkari. Centering sacred community custody, raw natural pigments, ritual geometries, and authenticated geographical indications.
              </p>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 sm:gap-4 text-[11px] font-mono uppercase tracking-wider text-current/60">
                <span className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${isDark ? 'bg-[#EBB146]' : 'bg-[#B33925]'}`} />
                  5 Regional Territories
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${isDark ? 'bg-[#EBB146]' : 'bg-[#B33925]'}`} />
                  Verified Living Archives
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${isDark ? 'bg-[#EBB146]' : 'bg-[#B33925]'}`} />
                  Interactive Motif Decoders
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* CARTOGRAPHY SECTION — INTERACTIVE INDIA MAP & DIRECT DOSSIERS   */}
      {/* ============================================================== */}
      <section className="w-full py-8 md:py-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12">
          {/* Header Bar */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isDark ? 'bg-[#EBB146] shadow-[0_0_8px_#EBB146]' : 'bg-[#B33925]'
                  }`}
                />
                <span
                  className={`text-xs uppercase tracking-widest font-bold ${
                    isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
                  }`}
                >
                  Indigenous Subcontinental Cartography
                </span>
              </div>
              <h2
                className={`font-serif text-2xl sm:text-3xl md:text-4xl font-normal tracking-tight ${
                  isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
                }`}
              >
                Geographic Map of Living Traditions
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-current/75 max-w-md leading-relaxed">
              Hover over any regional zone to inspect indigenous art lineages, or click directly to
              open that tradition’s dedicated full archival page.
            </p>
          </div>

          {/* Side-by-Side Map Canvas & Quick Navigation Rail */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Geographically recognizable Map (7 Cols) */}
            <div
              className={`lg:col-span-7 rounded-2xl p-5 sm:p-7 border shadow-sm relative flex flex-col justify-between ${
                isDark ? 'bg-[#141210] border-[#2C2621]' : 'bg-[#F6F1E8] border-[#E5DDD0]'
              }`}
            >
              <div
                className={`flex items-center justify-between text-xs uppercase tracking-wider font-sans mb-3 pb-3 border-b ${
                  isDark ? 'border-[#2C2621] text-[#EDE5D8]/70' : 'border-[#E0D7C7] text-[#181513]/70'
                }`}
              >
                <span className="flex items-center gap-1.5 font-semibold">
                  <Compass size={15} className={isDark ? 'text-[#E05A47]' : 'text-[#B33925]'} />
                  Subcontinental Projection (WGS-84)
                </span>
                <span className="text-[11px] font-mono opacity-80">5 REGIONAL ZONES</span>
              </div>

              {/* The Interactive India Map */}
              <IndiaMap
                onSelectTradition={(key) => onNavigate(`/tradition/${key}`)}
                isDark={isDark}
              />
            </div>

            {/* Right: Quick Direct Access Dossiers (5 Cols) */}
            <div
              className={`lg:col-span-5 rounded-2xl p-6 sm:p-7 border shadow-md flex flex-col justify-between ${
                isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#FAF6EE] border-[#E0D7C7]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-current/10">
                  <span className="text-xs uppercase tracking-widest font-bold text-current/60">
                    Direct Tradition Access
                  </span>
                  <span className="text-xs uppercase tracking-wider font-mono opacity-70">
                    5 Distinct Pages
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-current/80 mb-5 leading-relaxed">
                  Each territorial tradition features a dedicated full-page monograph including visual
                  galleries, material substrates, clickable motif decoders, and a cultural mastery quiz.
                </p>

                {/* 5 Tradition Fast Links */}
                <div className="space-y-3">
                  {traditionsList.map((key) => {
                    const tradition = TRADITIONS[key];
                    return (
                      <button
                        key={key}
                        onClick={() => onNavigate(`/tradition/${key}`)}
                        type="button"
                        className={`w-full p-3.5 rounded-xl border text-left transition-all duration-200 flex items-center justify-between group cursor-pointer ${
                          isDark
                            ? 'bg-[#141210] border-[#2C2621] hover:border-[#EBB146]/50 hover:bg-[#1C1916]'
                            : 'bg-[#F7F2E7] border-[#E0D7C7] hover:border-[#B33925]/40 hover:bg-[#FDFBF7]'
                        }`}
                      >
                        <div className="pr-2">
                          <span
                            className={`text-[10px] uppercase tracking-wider font-semibold block ${
                              isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
                            }`}
                          >
                            {tradition.zone}
                          </span>
                          <span
                            className={`font-serif text-lg font-normal ${
                              isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
                            }`}
                          >
                            {tradition.name}
                          </span>
                          <span className="text-[11px] text-current/60 block line-clamp-1">
                            {tradition.summary}
                          </span>
                        </div>
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-transform group-hover:translate-x-1 ${
                            isDark
                              ? 'bg-[#1F1C19] border-[#2C2621] text-[#EBB146]'
                              : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#B33925]'
                          }`}
                        >
                          <ArrowRight size={14} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
