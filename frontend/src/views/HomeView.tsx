import React from 'react';
import { IndiaMap } from '../components/IndiaMap';
import { TRADITIONS } from '../data/traditionsData';
import { ART_ORDER, ART_THEME } from '../data/artTheme';
import { ArrowRight, KharalMortar, Layers, ParchmentFolio } from '../components/ArchivalIcons';
import { useSettings } from '../context/SettingsContext';
import { CommunityTribute } from '../types/communityTribute';
import { LivingPerspective } from '../types/livingPerspective';
import { CommunityShowcaseSection } from '../components/home/CommunityShowcaseSection';
import { accentText, card, headingText, iconCircle } from '../lib/ui';
import { smallArt } from '../lib/smallArt';
import { PictureCreditLine } from '../components/PictureCreditLine';

interface HomeViewProps {
  onNavigate: (path: string) => void;
  isDark: boolean;
  tributes?: CommunityTribute[];
  perspectives?: LivingPerspective[];
}

const PLACES_TO_GO = [
  {
    title: 'Rasāyana Studio',
    text: 'Pick a plant or a stone, add a binder and see if the colour holds.',
    path: '/prayoga/rasayana',
    Icon: KharalMortar,
  },
  {
    title: 'Parallel Canvases',
    text: 'Put two arts next to each other and look at what changes.',
    path: '/parallel-canvases',
    Icon: Layers,
  },
  {
    title: 'KalāKathā magazine',
    text: 'All five arts in one issue. Read it here or print it.',
    path: '/magazines',
    Icon: ParchmentFolio,
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  isDark,
  tributes = [],
  perspectives = [],
}) => {
  const { spotlightTradition, featuredTradition } = useSettings();
  const activeSpotlight = (spotlightTradition || featuredTradition || 'NONE').toUpperCase();
  const gutter = 'max-w-340 mx-auto px-4 sm:px-6 lg:px-12';
  const rowHover = isDark ? 'hover:bg-[#EDE5D8]/6' : 'hover:bg-[#B33925]/6';

  return (
    <div className="w-full overflow-x-clip">
      <section className={`${gutter} pt-8 md:pt-12`}>
        <h1
          className={`text-4xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-tight max-w-[15em] ${headingText(
            isDark
          )}`}
        >
          Five Indian arts that tell stories without a book
        </h1>

        <nav
          aria-label="The five arts"
          className="mt-7 md:mt-10 flex flex-col lg:flex-row gap-3"
        >
          {ART_ORDER.map((key) => {
            const art = ART_THEME[key];
            const isFeatured =
              activeSpotlight !== 'NONE' &&
              (TRADITIONS[key].name.toUpperCase().includes(activeSpotlight) ||
                key.toUpperCase() === activeSpotlight);
            return (
              <button
                key={key}
                type="button"
                onClick={() => onNavigate(`/tradition/${key}`)}
                style={{ backgroundColor: art.wall, color: art.text }}
                className="art-door min-w-0 rounded-2xl overflow-hidden text-left cursor-pointer shadow-sm grid grid-cols-[42%_58%] lg:flex lg:flex-col"
              >
                <span
                  aria-hidden="true"
                  className="block h-full min-h-36 sm:min-h-44 lg:min-h-0 lg:h-[340px] w-full bg-cover"
                  style={{
                    backgroundImage: `url(${smallArt(art.doorImage)})`,
                    backgroundPosition: art.doorPosition,
                  }}
                />
                <span className="block px-5 lg:px-4 xl:px-5 py-5 self-center lg:self-auto lg:min-h-[170px] lg:w-[160px] xl:w-[206px]">
                  <span lang={art.lang} className="block font-serif text-lg leading-snug">
                    {art.nativeName}
                  </span>
                  <span className="block font-serif text-3xl lg:text-2xl xl:text-3xl leading-tight">{art.shortName}</span>
                  <span className="block mt-2 text-[15px] leading-snug">{art.line}</span>
                  {isFeatured && (
                    <span className="block mt-2 text-[15px] font-semibold">Featured now</span>
                  )}
                </span>
              </button>
            );
          })}
        </nav>
      </section>

      <section className={`${gutter} pt-14 md:pt-20`}>
        <h2 className={`text-3xl sm:text-4xl tracking-tight ${headingText(isDark)}`}>
          Where they come from
        </h2>
        <p className="mt-2 text-base max-w-[38em] leading-relaxed">
          Each pin marks the home of one art. Point at a part of the map to see its pattern, or
          click to open the art.
        </p>

        <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <div
            className={`lg:col-span-7 rounded-2xl p-4 sm:p-7 flex items-center ${
              isDark ? 'bg-[#141210]' : 'bg-[#F4EFE5]'
            }`}
          >
            <IndiaMap
              onSelectTradition={(key) => onNavigate(`/tradition/${key}`)}
              isDark={isDark}
            />
          </div>

          <div
            className={`lg:col-span-5 p-3 sm:p-4 flex flex-col justify-between gap-1 ${card(isDark)}`}
          >
            {ART_ORDER.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => onNavigate(`/tradition/${key}`)}
                className={`w-full p-3 rounded-xl text-left transition-colors flex items-center gap-4 group cursor-pointer ${rowHover}`}
              >
                <span
                  aria-hidden="true"
                  className="w-20 h-20 shrink-0 rounded-xl bg-cover"
                  style={{
                    backgroundImage: `url(${smallArt(TRADITIONS[key].gallery[0].imageUrl)})`,
                    backgroundPosition: 'center',
                  }}
                />
                <span className="min-w-0 flex-1">
                  <span
                    className={`block font-serif text-xl leading-tight ${headingText(isDark)}`}
                  >
                    {ART_THEME[key].shortName}
                  </span>
                  <span className="block mt-1 text-[15px] leading-snug">{TRADITIONS[key].state}</span>
                </span>
                <ArrowRight
                  size={18}
                  className={`shrink-0 transition-transform group-hover:translate-x-1 ${accentText(
                    isDark
                  )}`}
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className={`${gutter} pt-14 md:pt-20`}>
        <div className={`overflow-hidden grid lg:grid-cols-2 ${card(isDark)}`}>
          <figure className="flex flex-col">
            <img
              src="/art/gond-artist.jpg"
              alt="A Gond artist painting birds on a wall"
              loading="lazy"
              className="w-full h-64 sm:h-80 lg:h-0 lg:grow object-cover object-[60%_50%]"
            />
            <figcaption>
              <PictureCreditLine image="/art/gond-artist.jpg" className="px-4 sm:px-6 py-3" />
            </figcaption>
          </figure>
          <div className="p-4 sm:p-8 lg:p-10">
            <h2 className={`px-3 text-3xl sm:text-4xl tracking-tight ${headingText(isDark)}`}>
              Try it, compare it, read it
            </h2>
            <div className="mt-4 space-y-1">
              {PLACES_TO_GO.map(({ title, text, path, Icon }) => (
                <button
                  key={path}
                  type="button"
                  onClick={() => onNavigate(path)}
                  className={`w-full p-3 rounded-xl text-left transition-colors flex items-center gap-4 group cursor-pointer ${rowHover}`}
                >
                  <span className={iconCircle(isDark)}>
                    <Icon size={24} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block font-serif text-xl leading-tight ${headingText(isDark)}`}>
                      {title}
                    </span>
                    <span className="block mt-1 text-[15px] leading-snug">{text}</span>
                  </span>
                  <ArrowRight
                    size={18}
                    className={`shrink-0 transition-transform group-hover:translate-x-1 ${accentText(
                      isDark
                    )}`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CommunityShowcaseSection
        tributes={tributes}
        perspectives={perspectives}
        isDark={isDark}
        onNavigate={onNavigate}
      />
    </div>
  );
};
