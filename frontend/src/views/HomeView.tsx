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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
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
              <div>
                <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-current/10">
                  <span className="text-xs uppercase tracking-widest font-bold text-stone-700 dark:text-stone-300">
                    Direct Tradition Access
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 mb-5 leading-relaxed">
                  Each territorial tradition features a dedicated full-page monograph including visual
                  galleries, material substrates, clickable motif decoders, and a cultural mastery quiz.
                </p>

                {/* 5 Tradition Fast Links */}
                <div className="space-y-3">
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
                        className={`w-full p-3.5 rounded-xl border text-left transition-all duration-200 flex items-center justify-between group cursor-pointer bg-white dark:bg-stone-900 shadow-sm ${
                          isFeatured
                            ? isDark
                              ? 'border-[#EBB146] shadow-[0_0_15px_rgba(235,177,70,0.15)]'
                              : 'border-[#B33925] shadow-[0_0_15px_rgba(179,57,37,0.12)]'
                            : 'border-stone-200 dark:border-stone-800 hover:border-[#B33925]/40 dark:hover:border-[#EBB146]/50 hover:bg-[#FDFBF7] dark:hover:bg-stone-850'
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
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider mb-1 ${
                              isDark
                                ? 'bg-[#EBB146]/15 text-[#EBB146] border border-[#EBB146]/30'
                                : 'bg-[#B33925]/10 text-[#B33925] border border-[#B33925]/25'
                            }`}
                          >
                            {tradition.zone}
                          </span>
                          <span className="block text-stone-900 dark:text-stone-100 font-serif font-bold text-lg">
                            {tradition.name}
                          </span>
                          <span className="text-[11px] sm:text-xs text-stone-700 dark:text-stone-300 block line-clamp-1 mt-0.5">
                            {tradition.summary}
                          </span>
                        </div>
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border transition-transform group-hover:translate-x-1 shadow-xs ${
                            isDark
                              ? 'bg-stone-800 border-stone-700 text-[#EBB146] group-hover:bg-stone-700'
                              : 'bg-stone-100 border-stone-200 text-[#B33925] group-hover:bg-[#B33925] group-hover:text-white group-hover:border-[#B33925]'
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
