import React, { useState } from 'react';
import IndiaMapData from '@svg-maps/india';
import { TraditionKey } from '../types';
import { ART_THEME } from '../data/artTheme';
import { useSettings } from '../context/SettingsContext';

interface IndiaMapProps {
  onSelectTradition: (key: TraditionKey) => void;
  isDark: boolean;
}

/** The state each art comes from. These are the states painted in full colour. */
const HOME_STATE_ID: Record<TraditionKey, string> = {
  phad: 'rj',
  warli: 'mh',
  gond: 'mp',
  madhubani: 'br',
  kalamkari: 'ap',
};

/** Every state and union territory opens the art of its part of India. */
const STATE_ZONE_MAP: Record<string, TraditionKey> = {
  rj: 'phad',
  pb: 'phad',
  hr: 'phad',
  dl: 'phad',
  ch: 'phad',
  hp: 'phad',
  ut: 'phad',
  jk: 'phad',
  up: 'phad',

  mh: 'warli',
  gj: 'warli',
  ga: 'warli',
  dn: 'warli',
  dd: 'warli',

  mp: 'gond',
  ct: 'gond',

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

  ap: 'kalamkari',
  tg: 'kalamkari',
  ka: 'kalamkari',
  tn: 'kalamkari',
  kl: 'kalamkari',
  py: 'kalamkari',
  ld: 'kalamkari',
  an: 'kalamkari',
};

const MAP_ORDER: TraditionKey[] = ['phad', 'warli', 'gond', 'madhubani', 'kalamkari'];

/** Kalamkari's indigo disappears on the dark page, so the map lifts it there. */
const mapColour = (key: TraditionKey, isDark: boolean): string =>
  key === 'kalamkari' && isDark ? '#5B54B8' : ART_THEME[key].wall;

export const IndiaMap: React.FC<IndiaMapProps> = ({ onSelectTradition, isDark }) => {
  const { spotlightTradition, featuredTradition } = useSettings();
  const activeSpotlight = (spotlightTradition || featuredTradition || 'NONE').toUpperCase();
  const [hoveredZone, setHoveredZone] = useState<TraditionKey | null>(null);

  const land = isDark ? '#2C2857' : '#E4E0F2';
  const border = isDark ? '#14122B' : '#FFFFFF';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
      <div>
        <h2 className="text-4xl md:text-5xl">Where they come from</h2>
        <p className="mt-4 mb-7 text-lg max-w-[34em]">
          Each art belongs to a place. Tap a state to open its story.
        </p>
        <ul className="grid gap-1 list-none p-0 m-0">
          {MAP_ORDER.map((key) => {
            const theme = ART_THEME[key];
            const isFeatured =
              activeSpotlight !== 'NONE' &&
              (key.toUpperCase() === activeSpotlight ||
                theme.shortName.toUpperCase().includes(activeSpotlight));
            return (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => onSelectTradition(key)}
                  onMouseEnter={() => setHoveredZone(key)}
                  onMouseLeave={() => setHoveredZone(null)}
                  onFocus={() => setHoveredZone(key)}
                  onBlur={() => setHoveredZone(null)}
                  style={{ backgroundColor: mapColour(key, isDark), color: theme.text }}
                  className={`w-full text-left px-4 sm:px-5 py-3 text-xl sm:text-2xl font-bold cursor-pointer transition-[padding] duration-200 ${
                    hoveredZone === key ? 'sm:pl-8' : ''
                  }`}
                >
                  {theme.homeState}: {theme.shortName}
                  {isFeatured && (
                    <span className="ml-3 text-base font-medium whitespace-nowrap">Featured now</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <svg
        viewBox={IndiaMapData.viewBox}
        className="w-full max-w-[560px] justify-self-center select-none"
        xmlns="http://www.w3.org/2000/svg"
        role="group"
        aria-label="Map of India with the home state of each art coloured in"
      >
        {MAP_ORDER.map((key) => {
          const isHovered = hoveredZone === key;
          return (
            <g
              key={key}
              id={`zone-${key}`}
              className="cursor-pointer"
              onClick={() => onSelectTradition(key)}
              onMouseEnter={() => setHoveredZone(key)}
              onMouseLeave={() => setHoveredZone((prev) => (prev === key ? null : prev))}
            >
              <title>{`${ART_THEME[key].shortName}, ${ART_THEME[key].homeState}`}</title>
              {IndiaMapData.locations
                .filter((loc) => STATE_ZONE_MAP[loc.id] === key)
                .map((loc) => {
                  const isHome = loc.id === HOME_STATE_ID[key];
                  return (
                    <path
                      key={loc.id}
                      id={loc.id}
                      d={loc.path}
                      fill={isHome || isHovered ? mapColour(key, isDark) : land}
                      fillOpacity={isHome ? 1 : isHovered ? 0.35 : 1}
                      stroke={border}
                      strokeWidth={1.2}
                      strokeLinejoin="round"
                      className="transition-[fill,fill-opacity] duration-200"
                    />
                  );
                })}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
