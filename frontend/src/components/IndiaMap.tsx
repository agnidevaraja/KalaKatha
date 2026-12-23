import React, { useState } from 'react';
import IndiaMapData from '@svg-maps/india';
import { SpotlightRosette } from './ArchivalIcons';
import { TraditionKey } from '../types';
import { useSettings } from '../context/SettingsContext';

interface IndiaMapProps {
  onSelectTradition: (key: TraditionKey) => void;
  isDark: boolean;
}

interface ZoneMeta {
  key: TraditionKey;
  label: string;
  tradition: string;
  state: string;
  epicenter: string;
  pin: { x: number; y: number };
  description: string;
}

const ZONE_METAS: Record<TraditionKey, ZoneMeta> = {
  phad: {
    key: 'phad',
    label: 'North Zone',
    tradition: 'Phad Scroll Painting',
    state: 'Rajasthan & Northern Plains',
    epicenter: 'Bhilwara / Shahpura',
    pin: { x: 135, y: 245 },
    description: 'All-night scroll recitations on handwoven khadi using mineral cinnabar and raw gum.'
  },
  warli: {
    key: 'warli',
    label: 'West Zone',
    tradition: 'Warli Tribal Painting',
    state: 'Maharashtra & Western Coast',
    epicenter: 'Dahanu / Sahyadri',
    pin: { x: 165, y: 430 },
    description: 'Ancestral ritual murals painted with soaked rice emulsion and bamboo chewing sticks.'
  },
  gond: {
    key: 'gond',
    label: 'Central Zone',
    tradition: 'Gond Pardhan Art',
    state: 'Madhya Pradesh & Chhattisgarh',
    epicenter: 'Patangarh / Dindori',
    pin: { x: 220, y: 330 },
    description: 'Sacred Bana bardic songs translated into intricate stippled dot-and-line cosmologies.'
  },
  madhubani: {
    key: 'madhubani',
    label: 'East Zone',
    tradition: 'Madhubani (Mithila) Painting',
    state: 'Bihar, Bengal & Eastern Realm',
    epicenter: 'Jitwarpur / Madhubani',
    pin: { x: 370, y: 275 },
    description: 'Kachni fine-line double hatching and Bharni ochres on handmade paper and kohbar walls.'
  },
  kalamkari: {
    key: 'kalamkari',
    label: 'South Zone',
    tradition: 'Srikalahasti Kalamkari',
    state: 'Andhra Pradesh & Peninsular South',
    epicenter: 'Srikalahasti / Swarnamukhi',
    pin: { x: 260, y: 510 },
    description: 'Sacred temple hangings drawn freehand with bamboo kalam and myrobalan iron mordant.'
  }
};

// Map all 36 Indian states and union territories into the 5 cultural zones
// ensuring 100% geographic coverage with zero gaps
const STATE_ZONE_MAP: Record<string, TraditionKey> = {
  // North Zone (Phad / Rajasthan Lineage)
  rj: 'phad',
  pb: 'phad',
  hr: 'phad',
  dl: 'phad',
  ch: 'phad',
  hp: 'phad',
  ut: 'phad',
  jk: 'phad',
  up: 'phad',

  // West Zone (Warli / Maharashtra Lineage)
  mh: 'warli',
  gj: 'warli',
  ga: 'warli',
  dn: 'warli',
  dd: 'warli',

  // Central Zone (Gond / Madhya Pradesh Lineage)
  mp: 'gond',
  ct: 'gond',

  // East Zone (Madhubani / Bihar Lineage)
  br: 'madhubani',
  jh: 'madhubani',
  wb: 'madhubani',
  or: 'madhubani',
  sk: 'madhubani',
  as: 'madhubani',
  ar: 'madhubani',
  ml: 'madhubani',
  mn: 'madhubani',
  mz: 'madhubani',
  nl: 'madhubani',
  tr: 'madhubani',

  // South Zone (Kalamkari / Andhra Pradesh Lineage)
  ap: 'kalamkari',
  tg: 'kalamkari',
  ka: 'kalamkari',
  tn: 'kalamkari',
  kl: 'kalamkari',
  py: 'kalamkari',
  ld: 'kalamkari',
  an: 'kalamkari'
};

export const IndiaMap: React.FC<IndiaMapProps> = ({ onSelectTradition, isDark }) => {
  const { spotlightTradition, featuredTradition } = useSettings();
  const activeSpotlight = (spotlightTradition || featuredTradition || 'NONE').toUpperCase();
  const [hoveredZone, setHoveredZone] = useState<TraditionKey | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);

  // Group geographic state paths by their assigned cultural zone
  const zoneLocations: Record<TraditionKey, typeof IndiaMapData.locations> = {
    phad: [],
    warli: [],
    gond: [],
    madhubani: [],
    kalamkari: []
  };

  IndiaMapData.locations.forEach((loc) => {
    const zoneKey = STATE_ZONE_MAP[loc.id];
    if (zoneKey && zoneLocations[zoneKey]) {
      zoneLocations[zoneKey].push(loc);
    }
  });

  const activeZoneMeta = hoveredZone ? ZONE_METAS[hoveredZone] : null;

  // Zone specific base styles (Stitch Parchment Light and Sanctum Dark palettes)
  const getZoneStyle = (key: TraditionKey, isHovered: boolean) => {
    if (isDark) {
      // Sanctum Dark Mode
      switch (key) {
        case 'phad':
          return {
            fill: isHovered ? 'url(#pattern-phad)' : '#261D19',
            stroke: isHovered ? '#E05A47' : '#3D2F28',
            strokeWidth: isHovered ? 1.5 : 0.8,
            accent: '#E05A47'
          };
        case 'warli':
          return {
            fill: isHovered ? 'url(#pattern-warli)' : '#221F1B',
            stroke: isHovered ? '#EDE5D8' : '#38332C',
            strokeWidth: isHovered ? 1.5 : 0.8,
            accent: '#EDE5D8'
          };
        case 'gond':
          return {
            fill: isHovered ? 'url(#pattern-gond)' : '#272017',
            stroke: isHovered ? '#EBB146' : '#423625',
            strokeWidth: isHovered ? 1.5 : 0.8,
            accent: '#EBB146'
          };
        case 'madhubani':
          return {
            fill: isHovered ? 'url(#pattern-madhubani)' : '#291C1B',
            stroke: isHovered ? '#F97316' : '#452F2D',
            strokeWidth: isHovered ? 1.5 : 0.8,
            accent: '#F97316'
          };
        case 'kalamkari':
          return {
            fill: isHovered ? 'url(#pattern-kalamkari)' : '#231B16',
            stroke: isHovered ? '#EBB146' : '#3E2E24',
            strokeWidth: isHovered ? 1.5 : 0.8,
            accent: '#EBB146'
          };
      }
    } else {
      // Parchment Light Mode
      switch (key) {
        case 'phad':
          return {
            fill: isHovered ? 'url(#pattern-phad)' : '#EFE4D6',
            stroke: isHovered ? '#B33925' : '#DBCBB9',
            strokeWidth: isHovered ? 1.5 : 0.8,
            accent: '#B33925'
          };
        case 'warli':
          return {
            fill: isHovered ? 'url(#pattern-warli)' : '#E9E2D7',
            stroke: isHovered ? '#8B5E3C' : '#D5CBBC',
            strokeWidth: isHovered ? 1.5 : 0.8,
            accent: '#8B5E3C'
          };
        case 'gond':
          return {
            fill: isHovered ? 'url(#pattern-gond)' : '#ECE2D1',
            stroke: isHovered ? '#B86B27' : '#D9CBBB',
            strokeWidth: isHovered ? 1.5 : 0.8,
            accent: '#B86B27'
          };
        case 'madhubani':
          return {
            fill: isHovered ? 'url(#pattern-madhubani)' : '#F2E6DA',
            stroke: isHovered ? '#C2410C' : '#DFCEBF',
            strokeWidth: isHovered ? 1.5 : 0.8,
            accent: '#C2410C'
          };
        case 'kalamkari':
          return {
            fill: isHovered ? 'url(#pattern-kalamkari)' : '#EFE1D2',
            stroke: isHovered ? '#9A3412' : '#DECABA',
            strokeWidth: isHovered ? 1.5 : 0.8,
            accent: '#9A3412'
          };
      }
    }
  };

  const zonesList: TraditionKey[] = ['phad', 'warli', 'gond', 'madhubani', 'kalamkari'];

  return (
    <div className="relative w-full max-w-full overflow-x-hidden flex flex-col items-center select-none">
      {/* SVG Vector Canvas */}
      <div className="relative w-full aspect-[612/696] max-h-[660px]">
        <svg
          viewBox={IndiaMapData.viewBox}
          className="w-full h-full filter drop-shadow-sm select-none transition-all duration-300"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Accurate Geographic Vector Map of India Partitioned into Five Living Art Lineages"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setCursorPos({
              x: e.clientX - rect.left,
              y: e.clientY - rect.top
            });
          }}
          onMouseLeave={() => {
            setHoveredZone(null);
            setCursorPos(null);
          }}
        >
          <defs>
            {/* North / Phad: Cinnabar & Ochre Ornamental Narrative Cartouche */}
            <pattern id="pattern-phad" width="16" height="16" patternUnits="userSpaceOnUse">
              <rect
                width="16"
                height="16"
                fill={isDark ? '#2E221C' : '#F5EBE0'}
              />
              <rect
                x="2"
                y="2"
                width="12"
                height="12"
                fill="none"
                stroke={isDark ? '#E05A47' : '#B33925'}
                strokeWidth="0.8"
                opacity={isDark ? 0.75 : 0.55}
              />
              <circle
                cx="8"
                cy="8"
                r="1.8"
                fill={isDark ? '#EBB146' : '#8C5310'}
                opacity={isDark ? 0.9 : 0.8}
              />
            </pattern>

            {/* West / Warli: White Rice-Paste Dual-Triangle Dancers */}
            <pattern id="pattern-warli" width="18" height="18" patternUnits="userSpaceOnUse">
              <rect
                width="18"
                height="18"
                fill={isDark ? '#26221D' : '#EDE4D8'}
              />
              <polygon
                points="9,4 5.5,9.5 12.5,9.5"
                fill={isDark ? '#EDE5D8' : '#FAF6EE'}
                stroke={isDark ? '#EBB146' : '#9E3D2B'}
                strokeWidth="0.6"
                opacity={0.85}
              />
              <polygon
                points="9,15 5.5,9.5 12.5,9.5"
                fill={isDark ? '#EDE5D8' : '#FAF6EE'}
                stroke={isDark ? '#EBB146' : '#9E3D2B'}
                strokeWidth="0.6"
                opacity={0.85}
              />
              <circle
                cx="9"
                cy="2.8"
                r="1.3"
                fill={isDark ? '#EDE5D8' : '#181513'}
                opacity={0.8}
              />
            </pattern>

            {/* Central / Gond: Sacred Bana Song Seed Stipples & Dots */}
            <pattern id="pattern-gond" width="14" height="14" patternUnits="userSpaceOnUse">
              <rect
                width="14"
                height="14"
                fill={isDark ? '#2D2419' : '#F0E5D4'}
              />
              <circle
                cx="7"
                cy="7"
                r="2"
                fill={isDark ? '#EBB146' : '#B86B27'}
                opacity={0.9}
              />
              <circle
                cx="1.5"
                cy="1.5"
                r="1"
                fill={isDark ? '#E05A47' : '#9A3412'}
                opacity={0.65}
              />
              <circle
                cx="12.5"
                cy="1.5"
                r="1"
                fill={isDark ? '#E05A47' : '#9A3412'}
                opacity={0.65}
              />
              <circle
                cx="1.5"
                cy="12.5"
                r="1"
                fill={isDark ? '#E05A47' : '#9A3412'}
                opacity={0.65}
              />
              <circle
                cx="12.5"
                cy="12.5"
                r="1"
                fill={isDark ? '#E05A47' : '#9A3412'}
                opacity={0.65}
              />
            </pattern>

            {/* East / Madhubani: Kachni Double-Line Fine Cross-Hatching */}
            <pattern id="pattern-madhubani" width="14" height="14" patternUnits="userSpaceOnUse">
              <rect
                width="14"
                height="14"
                fill={isDark ? '#2E201E' : '#F4E8DC'}
              />
              <path
                d="M0 14 L14 0 M-3 3 L3 -3 M11 17 L17 11 M0 0 L14 14"
                stroke={isDark ? '#FAF6EE' : '#C2410C'}
                strokeWidth="0.8"
                opacity={isDark ? 0.7 : 0.55}
              />
              <circle
                cx="7"
                cy="7"
                r="1.2"
                fill={isDark ? '#EBB146' : '#7F5700'}
                opacity={0.8}
              />
            </pattern>

            {/* South / Kalamkari: Kalpavriksha Sacred Vine Tendril */}
            <pattern id="pattern-kalamkari" width="20" height="20" patternUnits="userSpaceOnUse">
              <rect
                width="20"
                height="20"
                fill={isDark ? '#2A1F18' : '#F2E4D4'}
              />
              <path
                d="M0 10 Q5 3, 10 10 T20 10 M10 0 Q17 5, 10 10 T10 20"
                fill="none"
                stroke={isDark ? '#EBB146' : '#9A3412'}
                strokeWidth="0.9"
                opacity={isDark ? 0.75 : 0.55}
              />
              <circle
                cx="10"
                cy="10"
                r="1.8"
                fill={isDark ? '#E05A47' : '#7F5700'}
                opacity={0.85}
              />
            </pattern>

            {/* Subtle glow filter for hovered zone */}
            <filter id="zone-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="4"
                floodColor={isDark ? '#EBB146' : '#B33925'}
                floodOpacity={isDark ? 0.45 : 0.25}
              />
            </filter>
          </defs>

          {/* ================================================================= */}
          {/* THE 5 SEAMLESS CULTURAL ART ZONES (100% COVERAGE, ZERO GAPS)      */}
          {/* ================================================================= */}
          {zonesList.map((key) => {
            const isHovered = hoveredZone === key;
            const style = getZoneStyle(key, isHovered);
            const locations = zoneLocations[key];

            return (
              <g
                key={key}
                id={`zone-${key}`}
                className="cursor-pointer transition-all duration-300 group"
                onClick={() => onSelectTradition(key)}
                onMouseEnter={() => setHoveredZone(key)}
                onMouseLeave={() => setHoveredZone((prev) => (prev === key ? null : prev))}
                filter={isHovered ? 'url(#zone-glow)' : undefined}
                role="button"
                tabIndex={0}
                aria-label={`${ZONE_METAS[key].label}: ${ZONE_METAS[key].tradition}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectTradition(key);
                  }
                }}
              >
                {/* Render every contiguous state path belonging to this zone */}
                {locations.map((loc) => (
                  <path
                    key={loc.id}
                    id={loc.id}
                    name={loc.name}
                    d={loc.path}
                    fill={style.fill}
                    stroke={style.stroke}
                    strokeWidth={style.strokeWidth}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    className="transition-colors duration-200"
                    opacity={hoveredZone && !isHovered ? (isDark ? 0.45 : 0.6) : 1}
                  />
                ))}
              </g>
            );
          })}

          {/* ================================================================= */}
          {/* INTERACTIVE TRADITION EPICENTER PINS & BEACONS                    */}
          {/* ================================================================= */}
          {zonesList.map((key) => {
            const meta = ZONE_METAS[key];
            const isHovered = hoveredZone === key;
            const style = getZoneStyle(key, isHovered);

            return (
              <g
                key={`pin-${key}`}
                transform={`translate(${meta.pin.x}, ${meta.pin.y})`}
                className="cursor-pointer pointer-events-auto"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectTradition(key);
                }}
                onMouseEnter={() => setHoveredZone(key)}
              >
                {/* Touch-Friendly Tap Area (min-w-[44px] min-h-[44px], radius 22px) */}
                <circle
                  cx="0"
                  cy="0"
                  r="22"
                  fill="transparent"
                  className="cursor-pointer"
                />

                {/* Pulsing Beacon Radar Ring */}
                <circle
                  cx="0"
                  cy="0"
                  r={isHovered ? 14 : 9}
                  fill="none"
                  stroke={style.accent}
                  strokeWidth="1.2"
                  className={isHovered ? 'animate-ping opacity-60' : 'opacity-40'}
                />

                {/* Outer Pin Body */}
                <circle
                  cx="0"
                  cy="0"
                  r={isHovered ? 7.5 : 5.5}
                  fill={isDark ? '#0D0C0B' : '#FAF6EE'}
                  stroke={style.accent}
                  strokeWidth="2"
                  className="transition-all duration-200 drop-shadow"
                />

                {/* Core Epicenter Dot */}
                <circle
                  cx="0"
                  cy="0"
                  r={isHovered ? 3.5 : 2.5}
                  fill={style.accent}
                  className="transition-all duration-200"
                />

                {/* Floating Zone Label Pill */}
                <g
                  transform="translate(10, -8)"
                  className={`pointer-events-none transition-opacity duration-200 ${
                    isHovered ? 'opacity-100' : 'opacity-85'
                  }`}
                >
                  <rect
                    x="-2"
                    y="-8"
                    width={meta.tradition.length * 5.6 + 14}
                    height="17"
                    rx="4"
                    fill={isDark ? 'rgba(13, 12, 11, 0.88)' : 'rgba(250, 246, 238, 0.92)'}
                    stroke={isHovered ? style.accent : isDark ? '#3D362E' : '#D1C4B2'}
                    strokeWidth="0.8"
                  />
                  <text
                    x="5"
                    y="3.5"
                    className="text-[9px] font-sans font-semibold tracking-wide select-none"
                    fill={isDark ? '#EDE5D8' : '#181513'}
                  >
                    {meta.tradition}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>

        {/* Dynamic Cursor Tooltip */}
        {activeZoneMeta && cursorPos && (() => {
          const isFeatured =
            activeSpotlight !== 'NONE' &&
            (activeZoneMeta.tradition.toUpperCase().includes(activeSpotlight) ||
              activeZoneMeta.key.toUpperCase() === activeSpotlight);

          return (
            <div
              className={`pointer-events-none absolute z-30 transform -translate-x-1/2 -translate-y-full mb-3 px-3.5 py-2.5 rounded-xl border shadow-xl backdrop-blur-md transition-all duration-150 max-w-xs ${
                isDark
                  ? 'bg-[#181614]/95 border-[#EBB146]/50 text-[#EDE5D8]'
                  : 'bg-[#FAF6EE]/95 border-[#B33925]/40 text-[#181513]'
              }`}
              style={{
                left: `${cursorPos.x}px`,
                top: `${cursorPos.y}px`
              }}
            >
              {isFeatured && (
                <div className="mb-1.5">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider border shadow-sm ${
                      isDark
                        ? 'bg-[#EBB146] text-[#0D0C0B] border-[#EBB146]'
                        : 'bg-[#B33925] text-[#FAF6EE] border-[#B33925]'
                    }`}
                  >
                    <SpotlightRosette size={9} monochrome={!isDark} />
                    <span>Featured Tradition</span>
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between gap-3 mb-1">
                <span
                  className={`text-[10px] font-mono uppercase tracking-widest font-bold ${
                    isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                  }`}
                >
                  {activeZoneMeta.label}
                </span>
                <span className="text-[10px] opacity-60 font-sans">
                  {activeZoneMeta.epicenter}
                </span>
              </div>
              <p className="text-xs font-serif font-normal leading-tight mb-1">
                {activeZoneMeta.tradition}
              </p>
              <p className="text-[11px] opacity-80 font-sans leading-snug mb-1.5">
                {activeZoneMeta.state}
              </p>
              <div
                className={`text-[10px] font-sans font-medium flex items-center gap-1 ${
                  isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                }`}
              >
                Click zone to enter archive &rarr;
              </div>
            </div>
          );
        })()}
      </div>

      {/* Accessible Quick Zone Selector Strip */}
      <div className="w-full mt-4 pt-3 border-t border-current/10 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
        {zonesList.map((key) => {
          const meta = ZONE_METAS[key];
          const isHovered = hoveredZone === key;
          const isFeatured =
            activeSpotlight !== 'NONE' &&
            (meta.tradition.toUpperCase().includes(activeSpotlight) ||
              key.toUpperCase() === activeSpotlight);

          return (
            <button
              key={`btn-${key}`}
              type="button"
              onClick={() => onSelectTradition(key)}
              onMouseEnter={() => setHoveredZone(key)}
              onMouseLeave={() => setHoveredZone(null)}
              className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-sans font-medium transition-all duration-200 border flex items-center justify-center gap-1 sm:gap-1.5 shrink-0 whitespace-normal sm:whitespace-nowrap break-words cursor-pointer ${
                isHovered
                  ? isDark
                    ? 'bg-[#EBB146]/20 border-[#EBB146] text-[#EDE5D8] scale-105'
                    : 'bg-[#B33925]/10 border-[#B33925] text-[#181513] scale-105'
                  : isFeatured
                  ? isDark
                    ? 'bg-[#1C1A17] border-[#EBB146] text-[#EBB146] shadow-[0_0_8px_rgba(235,177,70,0.2)]'
                    : 'bg-[#FAF6EE] border-[#B33925] text-[#B33925] shadow-[0_0_8px_rgba(179,57,37,0.15)]'
                  : isDark
                  ? 'bg-[#1C1A17] border-[#2C2621] text-[#EDE5D8]/70 hover:border-[#EDE5D8]/30'
                  : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#181513]/70 hover:border-[#181513]/30'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  key === 'phad'
                    ? 'bg-[#B33925]'
                    : key === 'warli'
                    ? 'bg-[#8B5E3C]'
                    : key === 'gond'
                    ? 'bg-[#EBB146]'
                    : key === 'madhubani'
                    ? 'bg-[#C2410C]'
                    : 'bg-[#9A3412]'
                }`}
              />
              <span className="font-semibold">{meta.label.replace(' Zone', '')}:</span>
              <span>{meta.tradition.split(' ')[0]}</span>
              {isFeatured && <SpotlightRosette size={11} className="shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
};
