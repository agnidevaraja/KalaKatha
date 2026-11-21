import React from 'react';
import { IndiaMap } from '../components/IndiaMap';
import { TRADITIONS } from '../data/traditionsData';
import { TraditionKey } from '../types';
import {
  ArrowRight,
  SpotlightRosette,
  KalamNib,
  KharalMortar,
  Layers,
  AstrolabeCompass,
  ParchmentFolio,
  TalapatraScroll,
} from '../components/ArchivalIcons';
import { useSettings } from '../context/SettingsContext';
import { CommunityTribute } from '../types/communityTribute';
import { LivingPerspective } from '../types/livingPerspective';
import { CommunityShowcaseSection } from '../components/home/CommunityShowcaseSection';

interface HomeViewProps {
  onNavigate: (path: string) => void;
  isDark: boolean;
  tributes?: CommunityTribute[];
  perspectives?: LivingPerspective[];
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  isDark,
  tributes = [],
  perspectives = [],
}) => {
  const { spotlightTradition, featuredTradition } = useSettings();
  const activeSpotlight = (spotlightTradition || featuredTradition || 'NONE').toUpperCase();
  const traditionsList: TraditionKey[] = ['phad', 'warli', 'madhubani', 'gond', 'kalamkari'];

  return (
    <div className="w-full max-w-full overflow-x-hidden">
      {/* ============================================================== */}
      {/* CARTOGRAPHY SECTION: INTERACTIVE INDIA MAP & DIRECT DOSSIERS   */}
      {/* ============================================================== */}
      <section className="w-full pt-6 md:pt-8 pb-12 md:pb-16">
        <div className="max-w-340 mx-auto px-4 sm:px-6 md:px-8 lg:px-12">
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
                className={`font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight scroll-mt-24 ${
                  isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
                }`}
              >
                Geographic Map of Living Traditions
              </h1>
            </div>
            <p
              className={`text-xs sm:text-sm max-w-md leading-relaxed ${
                isDark ? 'text-[#e0d8d0]' : 'text-[#4a3b32]'
              }`}
            >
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
              <div
                className={`flex flex-wrap items-center justify-between gap-2 text-xs uppercase tracking-wider font-sans mb-3 pb-3 border-b ${
                  isDark ? 'border-[#2C2621] text-[#EDE5D8]/70' : 'border-[#E0D7C7] text-[#181513]/70'
                }`}
              >
                <span className="flex items-center gap-1.5 font-semibold">
                  <AstrolabeCompass size={15} className={isDark ? 'text-[#E05A47]' : 'text-[#B33925]'} />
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
                isDark
                  ? 'bg-[#181614] border-[#2C2621] text-[#f5f0eb]'
                  : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#2c221e]'
              }`}
            >
<div className="flex flex-col h-full justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-current/10">
                    <span
                      className={`text-xs uppercase tracking-widest font-bold ${
                        isDark ? 'text-[#e0d8d0]' : 'text-[#4a3b32]'
                      }`}
                    >
                      Direct Tradition Access
                    </span>
                  </div>

                  <p
                    className={`text-xs sm:text-sm mb-5 leading-relaxed ${
                      isDark ? 'text-[#f5f0eb]' : 'text-[#2c221e]'
                    }`}
                  >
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
                              ? 'bg-[#181614] border-[#EBB146] text-[#f5f0eb] shadow-[0_0_15px_rgba(235,177,70,0.15)]'
                              : 'bg-[#FAF6EE] border-[#B33925] text-[#2c221e] shadow-[0_0_15px_rgba(179,57,37,0.12)]'
                            : isDark
                            ? 'bg-[#141210] border-[#2C2621] text-[#f5f0eb] hover:border-[#EBB146]/50 hover:bg-[#1C1916]'
                            : 'bg-[#F7F2E7] border-[#E0D7C7] text-[#2c221e] hover:border-[#B33925]/40 hover:bg-[#FDFBF7]'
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
                              <SpotlightRosette size={10} monochrome={!isDark} />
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
                          <span
                            className={`text-[11px] block line-clamp-1 ${
                              isDark ? 'text-[#f5f0eb]' : 'text-[#2c221e]'
                            }`}
                          >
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

          {/* ============================================================== */}
          {/* DISCOVERY PORTALS CONTAINER: 5 STACKED DISCOVERY BANNERS       */}
          {/* ============================================================== */}
          <div className="mt-12 md:mt-16 space-y-4">
            <div className="border-b border-current/10 pb-3 mb-6">
              <span className="text-xs uppercase tracking-widest font-bold text-[#B33925] dark:text-[#E05A47] block">
                Discovery Portals
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-normal mt-0.5 text-[#181513] dark:text-[#FAF6EE]">
                Explore Creative Studios &amp; Lineages
              </h2>
            </div>

            {/* Banner 0: KalāKathā Magazines */}
            <div className="rounded-2xl bg-[#FAF6EE] dark:bg-[#181614] border border-[#E0D7C7] dark:border-[#2C2621] p-4 sm:p-5 md:p-6 mb-4 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-4 transition-all duration-300 hover:border-[#B33925]/40 dark:hover:border-[#EBB146]/40 shadow-xs">
              <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0 sm:min-w-[240px] flex-1">
                <div className="bg-[#B33925]/10 dark:bg-[#EBB146]/10 text-[#B33925] dark:text-[#EBB146] p-3 rounded-full shrink-0">
                  <ParchmentFolio size={24} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold text-[#B33925] dark:text-[#E05A47] uppercase tracking-widest">
                    Printed &amp; Digital Editions
                  </span>
                  <h3 className="font-serif text-lg md:text-xl font-normal text-[#181513] dark:text-[#FAF6EE]">
                    KalāKathā Magazines
                  </h3>
                  <p className="text-xs sm:text-sm text-[#2c221e] dark:text-[#f5f0eb] mt-1 leading-relaxed">
                    Read, print, or download our Complete and Compact editions in Parchment &amp; Terracotta or Kohl &amp; Mustard.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/magazines')}
                className="w-full sm:w-auto text-center bg-[#B33925] hover:bg-[#8F2C1B] text-[#FAF6EE] dark:bg-[#EBB146] dark:hover:bg-[#D9A136] dark:text-[#181513] px-5 py-2.5 rounded-lg font-medium text-sm transition-colors whitespace-normal sm:whitespace-nowrap break-words cursor-pointer shrink-0"
              >
                VIEW MAGAZINES &rarr;
              </button>
            </div>

            {/* Banner 1: Hall of Living Lineage */}
            <div className="rounded-2xl bg-[#FAF6EE] dark:bg-[#181614] border border-[#E0D7C7] dark:border-[#2C2621] p-4 sm:p-5 md:p-6 mb-4 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-4 transition-all duration-300 hover:border-[#B33925]/40 dark:hover:border-[#EBB146]/40 shadow-xs">
              <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0 sm:min-w-[240px] flex-1">
                <div className="bg-[#B33925]/10 dark:bg-[#EBB146]/10 text-[#B33925] dark:text-[#EBB146] p-3 rounded-full shrink-0">
                  <KalamNib size={24} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold text-[#B33925] dark:text-[#E05A47] uppercase tracking-widest">
                    Community Artworks &amp; Student Tributes
                  </span>
                  <h3 className="font-serif text-lg md:text-xl font-normal text-[#181513] dark:text-[#FAF6EE]">
                    Hall of Living Lineage
                  </h3>
                  <p className="text-xs sm:text-sm text-[#2c221e] dark:text-[#f5f0eb] mt-1 leading-relaxed">
                    Community tributes, student creations, and living interpretations across our five sacred traditions.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/lineage')}
                className="w-full sm:w-auto text-center bg-[#B33925] hover:bg-[#8F2C1B] text-[#FAF6EE] dark:bg-[#EBB146] dark:hover:bg-[#D9A136] dark:text-[#181513] px-5 py-2.5 rounded-lg font-medium text-sm transition-colors whitespace-normal sm:whitespace-nowrap break-words cursor-pointer shrink-0"
              >
                EXPLORE LINEAGE &rarr;
              </button>
            </div>

            {/* Banner 2: Hall of Living Perspectives */}
            <div className="rounded-2xl bg-[#FAF6EE] dark:bg-[#181614] border border-[#E0D7C7] dark:border-[#2C2621] p-4 sm:p-5 md:p-6 mb-4 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-4 transition-all duration-300 hover:border-[#B33925]/40 dark:hover:border-[#EBB146]/40 shadow-xs">
              <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0 sm:min-w-[240px] flex-1">
                <div className="bg-[#B33925]/10 dark:bg-[#EBB146]/10 text-[#B33925] dark:text-[#EBB146] p-3 rounded-full shrink-0">
                  <TalapatraScroll size={24} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold text-[#B33925] dark:text-[#E05A47] uppercase tracking-widest">
                    Community Cultural Exchange &amp; Perspectives
                  </span>
                  <h3 className="font-serif text-lg md:text-xl font-normal text-[#181513] dark:text-[#FAF6EE]">
                    Hall of Living Perspectives
                  </h3>
                  <p className="text-xs sm:text-sm text-[#2c221e] dark:text-[#f5f0eb] mt-1 leading-relaxed">
                    Personal encounters, living practices, and evolving perspectives on indigenous traditions from around the world.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/prayoga/perspectives')}
                className="w-full sm:w-auto text-center bg-[#B33925] hover:bg-[#8F2C1B] text-[#FAF6EE] dark:bg-[#EBB146] dark:hover:bg-[#D9A136] dark:text-[#181513] px-5 py-2.5 rounded-lg font-medium text-sm transition-colors whitespace-normal sm:whitespace-nowrap break-words cursor-pointer shrink-0"
              >
                VISIT STORIES &rarr;
              </button>
            </div>

            {/* Banner 3: Rasāyana Studio */}
            <div className="rounded-2xl bg-[#FAF6EE] dark:bg-[#181614] border border-[#E0D7C7] dark:border-[#2C2621] p-4 sm:p-5 md:p-6 mb-4 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-4 transition-all duration-300 hover:border-[#B33925]/40 dark:hover:border-[#EBB146]/40 shadow-xs">
              <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0 sm:min-w-[240px] flex-1">
                <div className="bg-[#B33925]/10 dark:bg-[#EBB146]/10 text-[#B33925] dark:text-[#EBB146] p-3 rounded-full shrink-0">
                  <KharalMortar size={24} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold text-[#B33925] dark:text-[#E05A47] uppercase tracking-widest">
                    Material Chemistry &amp; Natural Binders
                  </span>
                  <h3 className="font-serif text-lg md:text-xl font-normal text-[#181513] dark:text-[#FAF6EE]">
                    Rasāyana Studio
                  </h3>
                  <p className="text-xs sm:text-sm text-[#2c221e] dark:text-[#f5f0eb] mt-1 leading-relaxed">
                    Formulate traditional paints by pairing raw botanical extracts, weathered mineral ores, and forest biopolymer binders to test substrate adhesion.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/prayoga/rasayana')}
                className="w-full sm:w-auto text-center bg-[#B33925] hover:bg-[#8F2C1B] text-[#FAF6EE] dark:bg-[#EBB146] dark:hover:bg-[#D9A136] dark:text-[#181513] px-5 py-2.5 rounded-lg font-medium text-sm transition-colors whitespace-normal sm:whitespace-nowrap break-words cursor-pointer shrink-0"
              >
                ENTER STUDIO &rarr;
              </button>
            </div>

            {/* Banner 4: Parallel Canvases */}
            <div className="rounded-2xl bg-[#FAF6EE] dark:bg-[#181614] border border-[#E0D7C7] dark:border-[#2C2621] p-4 sm:p-5 md:p-6 mb-4 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-4 transition-all duration-300 hover:border-[#B33925]/40 dark:hover:border-[#EBB146]/40 shadow-xs">
              <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0 sm:min-w-[240px] flex-1">
                <div className="bg-[#B33925]/10 dark:bg-[#EBB146]/10 text-[#B33925] dark:text-[#EBB146] p-3 rounded-full shrink-0">
                  <Layers size={24} />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs font-semibold text-[#B33925] dark:text-[#E05A47] uppercase tracking-widest">
                    Cross-Tradition Comparative Study
                  </span>
                  <h3 className="font-serif text-lg md:text-xl font-normal text-[#181513] dark:text-[#FAF6EE]">
                    Parallel Canvases
                  </h3>
                  <p className="text-xs sm:text-sm text-[#2c221e] dark:text-[#f5f0eb] mt-1 leading-relaxed">
                    Inspect two indigenous traditions side-by-side across substrates, organic implements, natural chemistry, sacred liturgies, and geometric visual semiotics.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/parallel-canvases')}
                className="w-full sm:w-auto text-center bg-[#B33925] hover:bg-[#8F2C1B] text-[#FAF6EE] dark:bg-[#EBB146] dark:hover:bg-[#D9A136] dark:text-[#181513] px-5 py-2.5 rounded-lg font-medium text-sm transition-colors whitespace-normal sm:whitespace-nowrap break-words cursor-pointer shrink-0 inline-block"
              >
                COMPARE CANVASES &rarr;
              </button>
            </div>
          </div>

          {/* ============================================================== */}
          {/* APPLE-STYLE COMMUNITY SHOWCASE SHELVES (LINEAGE & PERSPECTIVES) */}
          {/* ============================================================== */}
          <CommunityShowcaseSection
            tributes={tributes}
            perspectives={perspectives}
            isDark={isDark}
            onNavigate={onNavigate}
          />
        </div>
      </section>
    </div>
  );
};
