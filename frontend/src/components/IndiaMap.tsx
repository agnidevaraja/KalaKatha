import React, { useState } from 'react';
import IndiaMapData from '@svg-maps/india';
import { ART_THEME } from '../data/artTheme';
import { TraditionKey } from '../types';
import { smallArt } from '../lib/smallArt';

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
    state: 'Rajasthan and the northern plains',
    epicenter: 'Bhilwara and Shahpura',
    pin: { x: 135, y: 245 },
    description: 'Scrolls on handwoven khadi, painted with red cinnabar and natural gum. Their stories are sung all night long.'
  },
  warli: {
    key: 'warli',
    label: 'West Zone',
    tradition: 'Warli Tribal Painting',
    state: 'Maharashtra and the western coast',
    epicenter: 'Dahanu and the Sahyadri hills',
    pin: { x: 165, y: 430 },
    description: 'Ritual wall paintings handed down by the ancestors, made with rice paste and chewed bamboo sticks.'
  },
  gond: {
    key: 'gond',
    label: 'Central Zone',
    tradition: 'Gond Pardhan Art',
    state: 'Madhya Pradesh and Chhattisgarh',
    epicenter: 'Patangarh and Dindori',
    pin: { x: 220, y: 330 },
    description: 'The songs of the sacred Bana fiddle, turned into worlds of fine dots and lines.'
  },
  madhubani: {
    key: 'madhubani',
    label: 'East Zone',
    tradition: 'Madhubani (Mithila) Painting',
    state: 'Bihar, Bengal and the east',
    epicenter: 'Jitwarpur and Madhubani',
    pin: { x: 370, y: 275 },
    description: 'Fine double lines (Kachni) and filled earth colours (Bharni), on handmade paper and on the walls of the kohbar, the wedding room.'
  },
  kalamkari: {
    key: 'kalamkari',
    label: 'South Zone',
    tradition: 'Srikalahasti Kalamkari',
    state: 'Andhra Pradesh and the south',
    epicenter: 'Srikalahasti, on the Swarnamukhi River',
    pin: { x: 260, y: 510 },
    description: 'Sacred cloths for temples, drawn by hand with a bamboo kalam. Iron and myrobalan make the black.'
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
  const [hoveredZone, setHoveredZone] = useState<TraditionKey | null>(null);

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

  const activeArt = hoveredZone ? ART_THEME[hoveredZone] : null;
  const activeZone = hoveredZone ? ZONE_METAS[hoveredZone] : null;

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
    <div className="relative w-full max-w-full overflow-x-hidden flex flex-col sm:flex-row sm:items-end justify-center select-none">
      {/* SVG Vector Canvas */}
      <div className="relative w-full sm:flex-1 sm:min-w-0 aspect-[612/696] max-h-[660px]">
        <svg
          viewBox={IndiaMapData.viewBox}
          className="w-full h-full filter drop-shadow-sm select-none transition-all duration-300"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Map of India with the home of each of the five arts"
          onMouseLeave={() => {
            setHoveredZone(null);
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

                <text
                  x="12"
                  y="6"
                  className="text-[26px] sm:text-[19px] font-serif select-none pointer-events-none"
                  fill={isDark ? '#FAF6EE' : '#181513'}
                  stroke={isDark ? '#141210' : '#FAF6EE'}
                  strokeWidth="4"
                  strokeLinejoin="round"
                  paintOrder="stroke"
                >
                  {ART_THEME[key].shortName}
                </text>
              </g>
            );
          })}
        </svg>

        {activeZone && activeArt && (
          <div
            className={`mt-4 sm:mt-0 sm:ml-4 sm:w-56 md:w-64 shrink-0 self-end rounded-xl overflow-hidden shadow-lg ${
              isDark ? 'bg-[#181614] text-[#EDE5D8]' : 'bg-[#FDFAF4] text-[#181513]'
            }`}
          >
            <span
              aria-hidden="true"
              className="block h-24 bg-cover"
              style={{
                backgroundImage: `url(${smallArt(activeArt.doorImage)})`,
                backgroundPosition: activeArt.doorPosition,
              }}
            />
            <div className="px-3.5 py-2.5">
              <p className="font-serif text-lg leading-tight">{activeZone.tradition}</p>
              <p className="mt-1 text-sm leading-snug font-semibold">
                {activeZone.label}: {activeZone.state}
              </p>
              <p className="text-sm leading-snug">{activeZone.epicenter}</p>
              <p className="mt-1 text-sm leading-snug">{activeZone.description}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
