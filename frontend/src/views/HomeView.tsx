import React from 'react';
import { IndiaMap } from '../components/IndiaMap';
import { TRADITIONS } from '../data/traditionsData';
import { ART_ORDER, ART_THEME } from '../data/artTheme';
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

const THINGS_TO_TRY = [
  {
    title: 'Mix a paint',
    text: 'Pick a plant or a stone, add a binder and see if the colour holds.',
    path: '/prayoga/rasayana',
  },
  {
    title: 'Compare two arts',
    text: 'Put Warli next to Phad and look at what changes.',
    path: '/parallel-canvases',
  },
  {
    title: 'Take a picture quiz',
    text: 'Every art has five questions. Begin with Gond.',
    path: '/tradition/gond',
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
  const gutter = 'max-w-360 mx-auto px-4 sm:px-6 lg:px-12';

  return (
    <div className={isDark ? 'bg-night text-moon' : 'bg-paper text-ink'}>
      <div className={isDark ? 'bg-night' : 'bg-marigold'}>
        <div className={`${gutter} pt-7 pb-8 md:pt-9 md:pb-10`}>
          <h1
            className={`text-[2.75rem] sm:text-6xl lg:text-[4.75rem] leading-[0.98]! max-w-[13em] ${
              isDark ? 'text-marigold' : ''
            }`}
          >
            Five Indian arts that tell stories without a book
          </h1>
        </div>
      </div>

      <nav aria-label="The five arts" className="flex flex-col md:flex-row">
        {ART_ORDER.map((key) => {
          const theme = ART_THEME[key];
          const isFeatured =
            activeSpotlight !== 'NONE' &&
            (TRADITIONS[key].name.toUpperCase().includes(activeSpotlight) ||
              key.toUpperCase() === activeSpotlight);
          return (
            <button
              key={key}
              type="button"
              onClick={() => onNavigate(`/tradition/${key}`)}
              style={{ backgroundColor: theme.wall, color: theme.text }}
              className="art-door min-w-0 text-left cursor-pointer grid grid-cols-[42%_58%] md:flex md:flex-col"
            >
              <span
                aria-hidden="true"
                className="block h-full min-h-44 md:min-h-0 md:h-[430px] w-full bg-no-repeat"
                style={{
                  backgroundImage: `url(${theme.doorImage})`,
                  backgroundPosition: theme.doorPosition,
                  backgroundSize: 'cover',
                }}
              />
              <span className="block px-5 py-5 md:min-h-[190px] md:min-w-[210px]">
                <span lang={theme.lang} className="block text-xl font-bold leading-snug">
                  {theme.nativeName}
                </span>
                <span className="block text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
                  {theme.shortName}
                </span>
                <span className="block mt-2 text-[17px] leading-snug max-w-[16em]">{theme.line}</span>
                {isFeatured && (
                  <span className="block mt-2 text-[17px] font-bold">Featured now</span>
                )}
              </span>
            </button>
          );
        })}
      </nav>

      <section className={`${gutter} py-16 md:py-24`}>
        <IndiaMap onSelectTradition={(key) => onNavigate(`/tradition/${key}`)} isDark={isDark} />
      </section>

      <section className="bg-leaf text-paper grid lg:grid-cols-2">
        <img
          src="/art/gond-artist.jpg"
          alt="A Gond artist painting birds on a wall"
          loading="lazy"
          className="w-full h-80 lg:h-full lg:min-h-[520px] object-cover object-[60%_50%]"
        />
        <div className="px-4 sm:px-6 lg:px-12 py-12 lg:py-16 flex flex-col justify-center gap-2 max-w-3xl">
          <h2 className="text-4xl md:text-5xl mb-4">Get your hands dirty</h2>
          {THINGS_TO_TRY.map((item) => (
            <button
              key={item.path}
              type="button"
              onClick={() => onNavigate(item.path)}
              className="group text-left cursor-pointer py-3"
            >
              <span className="block text-2xl md:text-3xl font-bold underline-offset-[6px] decoration-2 group-hover:underline">
                {item.title}
              </span>
              <span className="block text-lg">{item.text}</span>
            </button>
          ))}
        </div>
      </section>

      <CommunityShowcaseSection
        tributes={tributes}
        perspectives={perspectives}
        isDark={isDark}
        onNavigate={onNavigate}
      />

      <section className={isDark ? 'bg-night-raised text-moon' : 'bg-ink text-paper'}>
        <div
          className={`${gutter} py-14 md:py-18 flex flex-col md:flex-row md:items-end justify-between gap-7`}
        >
          <div>
            <h2 className="text-4xl md:text-5xl">The KalāKathā magazine</h2>
            <p className="mt-3 text-lg max-w-[34em]">
              All five arts in one issue. Read it here or print it.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/magazines')}
            className="shrink-0 min-h-13 px-7 bg-marigold text-ink text-lg font-bold cursor-pointer hover:bg-sun transition-colors"
          >
            Open the magazine
          </button>
        </div>
      </section>
    </div>
  );
};
