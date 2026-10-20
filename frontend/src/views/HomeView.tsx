import React from 'react';
import { IndiaMap } from '../components/IndiaMap';
import { TRADITIONS } from '../data/traditionsData';
import { TraditionKey } from '../types';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

interface HomeViewProps {
  onNavigate: (path: string) => void;
  isDark: boolean;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate, isDark }) => {
  const { spotlightTradition, featuredTradition } = useSettings();
  const activeSpotlight = (spotlightTradition || featuredTradition || 'NONE').toUpperCase();
  const traditionsList: TraditionKey[] = ['phad', 'warli', 'madhubani', 'gond', 'kalamkari'];

  return (
    <div className="w-full">
      {/* ============================================================== */}
      {/* CARTOGRAPHY SECTION — INTERACTIVE INDIA MAP & DIRECT DOSSIERS   */}
      {/* ============================================================== */}
      <section className="w-full py-12 md:py-16">
        <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12">
          {/* Header Bar */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
            <div>
              <h1
                className={`font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight scroll-mt-24 ${
                  isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
                }`}
              >
                Geographic Map of Living Traditions
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-current/75 max-w-md leading-relaxed">
              Hover over any regional zone to inspect indigenous art lineages, or click directly to
              open that tradition’s dedicated full archival page.
            </p>
          </div>

          {/* Side-by-Side Map Canvas & Quick Navigation Rail */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left: Geographically recognizable Map (7 Cols) */}
            <div
              className={`lg:col-span-7 rounded-2xl p-5 sm:p-7 border shadow-sm relative flex flex-col justify-between ${
                isDark ? 'bg-[#141210] border-[#2C2621]' : 'bg-[#F6F1E8] border-[#E5DDD0]'
              }`}
            >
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
              <div className="flex flex-col h-full justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-current/10">
                    <span className="text-xs uppercase tracking-widest font-bold text-current/60">
                      Direct Tradition Access
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-current/80 mb-5 leading-relaxed">
                    Each territorial tradition features a dedicated full-page monograph including visual
                    galleries, material substrates, clickable motif decoders, and a cultural mastery quiz.
                  </p>
                </div>

                {/* 5 Tradition Fast Links */}
                <div className="space-y-2.5">
                  {traditionsList.map((key) => {
                    const tradition = TRADITIONS[key];
                    const isFeatured =
                      activeSpotlight !== 'NONE' &&
                      (tradition.name.toUpperCase().includes(activeSpotlight) ||
                        key.toUpperCase() === activeSpotlight);

                    return (
                      <button
                        key={key}
                        onClick={() => onNavigate(`/tradition/${key}`)}
                        type="button"
                        className={`w-full p-3 rounded-xl border text-left transition-all duration-200 flex items-center justify-between group cursor-pointer ${
                          isFeatured
                            ? isDark
                              ? 'bg-[#181614] border-[#EBB146] shadow-[0_0_15px_rgba(235,177,70,0.15)]'
                              : 'bg-[#FAF6EE] border-[#B33925] shadow-[0_0_15px_rgba(179,57,37,0.12)]'
                            : isDark
                            ? 'bg-[#141210] border-[#2C2621] hover:border-[#EBB146]/50 hover:bg-[#1C1916]'
                            : 'bg-[#F7F2E7] border-[#E0D7C7] hover:border-[#B33925]/40 hover:bg-[#FDFBF7]'
                        }`}
                      >
                        <div className="pr-2">
                          {isFeatured && (
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider mb-1.5 border shadow-sm ${
                                isDark
                                  ? 'bg-[#EBB146] text-[#0D0C0B] border-[#EBB146]'
                                  : 'bg-[#B33925] text-[#FAF6EE] border-[#B33925]'
                              }`}
                            >
                              <Sparkles size={10} />
                              <span>Featured Tradition</span>
                            </span>
                          )}
                          <span
                            className={`text-[10px] uppercase tracking-wider font-semibold block ${
                              isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
                            }`}
                          >
                            {tradition.zone}
                          </span>
                          <span
                            className={`font-serif text-base sm:text-lg font-normal ${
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
