import React from 'react';
import { ART_ORDER, ART_THEME } from '../data/artTheme';
import { PICTURE_CREDITS, commonsUrl } from '../data/pictureCredits';
import { PageHeader } from '../components/PageHeader';
import { accentText, headingText } from '../lib/ui';
import { smallArt } from '../lib/smallArt';

interface PictureCreditsViewProps {
  isDark: boolean;
  onNavigateHome: () => void;
}

export const PictureCreditsView: React.FC<PictureCreditsViewProps> = ({
  isDark,
  onNavigateHome,
}) => (
  <>
    <PageHeader
      isDark={isDark}
      onBack={onNavigateHome}
      title="Picture credits"
      intro="The artwork photos on this site come from Wikimedia Commons, where people share pictures for others to use. Some are cropped or made smaller here. Each picture stays under the licence shown next to it."
    />
    <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 pt-12 pb-16 md:pb-20 space-y-14">
      {ART_ORDER.map((key) => (
        <section key={key}>
          <h2 className={`text-3xl tracking-tight mb-5 ${headingText(isDark)}`}>{ART_THEME[key].shortName}</h2>
          <ul className="list-none p-0 m-0 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
            {PICTURE_CREDITS[key].map((credit) => (
              <li key={credit.image} className="flex gap-4">
                <img
                  src={smallArt(credit.image)}
                  alt=""
                  loading="lazy"
                  className="w-24 h-24 rounded-xl object-cover shrink-0"
                />
                <p className="text-[15px] leading-snug min-w-0">
                  <a
                    href={commonsUrl(credit)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`text-base font-semibold hover:underline underline-offset-4 ${accentText(isDark)}`}
                  >
                    {credit.title}
                  </a>
                  <span className="block mt-1">Photo or upload: {credit.photographer}</span>
                  <span className="block">
                    {credit.licence ?? 'See the file page for the licence'}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  </>
);
