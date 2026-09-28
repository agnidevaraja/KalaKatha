import React from 'react';
import { IndiaMap } from '../components/IndiaMap';
import { VERIFIED_COLLECTIONS, TRADITIONS } from '../data/traditionsData';
import { TraditionKey } from '../types';
import { ExternalLink, ArrowRight, Compass, ShieldCheck } from 'lucide-react';

interface HomeViewProps {
  onNavigate: (path: string) => void;
  isDark: boolean;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate, isDark }) => {
  const traditionsList: TraditionKey[] = ['phad', 'warli', 'madhubani', 'gond', 'kalamkari'];

  return (
    <div className="w-full">
      {/* ============================================================== */}
      {/* 1. HERO SECTION — INTERACTIVE INDIA MAP                        */}
      {/* ============================================================== */}
      <section className="w-full py-12 md:py-16">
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
              <h1
                className={`font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight ${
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
                        className={`w-full p-3.5 rounded-xl border text-left transition-all duration-200 flex items-center justify-between group ${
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

      {/* ============================================================== */}
      {/* 2. LOWER SECTION — EXPLORE VERIFIED LIVING ARCHIVES            */}
      {/* ============================================================== */}
      <section
        id="verified-archives"
        className={`w-full py-16 border-t transition-colors duration-300 ${
          isDark
            ? 'bg-[#141210] border-[#2C2621]'
            : 'bg-[#F7F2E7] border-[#E2DACD]'
        }`}
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12">
          {/* Section Header */}
          <div className="max-w-3xl mb-10">
            <div
              className={`flex items-center gap-2 text-xs uppercase tracking-widest font-bold mb-1 ${
                isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
              }`}
            >
              <ShieldCheck size={16} />
              <span>Artisan Governance & GI Protection Registry</span>
            </div>
            <h2
              className={`font-serif text-3xl sm:text-4xl font-normal ${
                isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
              }`}
            >
              Explore Verified Living Archives
            </h2>
            <p className="text-sm sm:text-base text-current/80 mt-2 leading-relaxed">
              Direct artisan-governed cooperatives safeguarding authenticated Geographical Indication (GI)
              registries, lineage transmission, and fair-yield sovereign protections.
            </p>
          </div>

          {/* 3-Column Card Grid using Stitch Styling */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {VERIFIED_COLLECTIONS.map((col) => (
              <article
                key={col.id}
                className={`rounded-2xl border shadow-sm p-6 flex flex-col justify-between group transition-all duration-300 hover:-translate-y-1 ${
                  isDark
                    ? 'bg-[#181614] border-[#2C2621] hover:border-[#EBB146]/50 shadow-[0_4px_24px_rgba(0,0,0,0.5)]'
                    : 'bg-[#FAF6EE] border-[#E0D7C7] hover:border-[#B33925]/40 shadow-sm'
                }`}
              >
                <div>
                  {/* Banner Image Mat */}
                  <div
                    className={`w-full h-48 rounded-xl overflow-hidden mb-5 relative border ${
                      isDark ? 'border-[#2C2621] bg-[#141210]' : 'border-[#E0D7C7] bg-[#F2ECE1]'
                    }`}
                  >
                    <img
                      src={col.bannerImage}
                      alt={col.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <span
                      className={`absolute top-3 left-3 px-2.5 py-1 rounded text-xs font-mono font-semibold tracking-wider shadow-md backdrop-blur-md border ${
                        isDark
                          ? 'bg-[#0D0C0B]/90 text-[#EBB146] border-[#EBB146]/40'
                          : 'bg-[#FAF6EE]/95 text-[#B33925] border-[#B33925]/30'
                      }`}
                    >
                      {col.giReg}
                    </span>
                  </div>

                  {/* Text details */}
                  <div className="flex items-center justify-between text-xs text-current/70 uppercase tracking-wider mb-1">
                    <span>{col.location}</span>
                  </div>

                  <h3
                    className={`font-serif text-2xl font-normal mt-1 ${
                      isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
                    }`}
                  >
                    {col.name}
                  </h3>
                  <p
                    className={`text-xs uppercase tracking-wider font-semibold mb-3 ${
                      isDark ? 'text-[#E05A47]' : 'text-[#B33925]'
                    }`}
                  >
                    {col.subtext}
                  </p>

                  <p className="text-sm text-current/80 leading-relaxed mb-4">
                    {col.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-current/10 flex flex-col sm:flex-row items-center justify-between gap-3 mt-2">
                  <button
                    onClick={() => onNavigate(`/tradition/${col.traditionKey}`)}
                    type="button"
                    className={`w-full sm:w-auto text-xs uppercase tracking-wider font-semibold hover:underline flex items-center justify-center sm:justify-start gap-1 ${
                      isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                    }`}
                  >
                    <span>View Tradition Page</span>
                    <ArrowRight size={13} />
                  </button>

                  <a
                    href={col.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full sm:w-auto px-4 py-2 rounded-lg text-xs uppercase tracking-wider font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-sm ${
                      isDark
                        ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90'
                        : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90'
                    }`}
                  >
                    <span>Visit Official Collection</span>
                    <ExternalLink size={13} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
