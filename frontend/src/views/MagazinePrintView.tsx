import React from 'react';
import { ArrowLeft, Download, Moon, Sun } from '../components/ArchivalIcons';
import { accentText, backLink, card, headingText, iconButton, primaryButton, quietButton } from '../lib/ui';
import { triggerNativeDownloadIfAvailable } from '../lib/androidBridge';
import { EDITIONS, EditionId } from './MagazinesReaderView';

interface MagazinePrintViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
  edition: EditionId;
  onChooseEdition: (edition: EditionId) => void;
  onBack: () => void;
}

/** Lets a visitor choose how to print a magazine, and gives the copy and the settings for it. */
export const MagazinePrintView: React.FC<MagazinePrintViewProps> = ({
  isDark,
  onToggleTheme,
  edition,
  onChooseEdition,
  onBack,
}) => {
  const active = EDITIONS.find((ed) => ed.id === edition) ?? EDITIONS[0];
  const sheets = active.pageCount / 4;

  const ways = [
    {
      title: 'At a Print Shop',
      text: 'This gives the best result. The pictures go right to the edge of the paper, like in a real magazine.',
      settings: [
        ['Page size', 'A4 upright, after cutting'],
        ['Extra edge', '3 mm on every side. It is already in the file, and the shop cuts it off'],
        ['Scale', '100%. Please do not fit it to the page'],
        ['Sides', 'Both sides of the paper, in full colour'],
        ['Binding', `Folded and stapled in the middle, ${sheets} sheets of A3`],
        ['Paper', active.id === 'Complete_Edition' ? 'Matte paper, so that you can draw and write on it' : 'Matte or glossy, as you like'],
      ],
      url: active.printUrl,
      fileName: active.printFileName,
      button: 'Download the print copy',
      note: 'The colours of the file are RGB. Most shops change them for their printer. Ask them for a test page first.',
      isMain: true,
    },
    {
      title: 'On Your Own Printer',
      text: 'Use the normal copy for this. Most home printers leave a thin white edge around the page.',
      settings: [
        ['Page size', 'A4 upright'],
        ['Scale', 'Fit to page'],
        ['Sides', 'Both sides, turn on the long edge'],
        ['Quality', 'Best or high, in colour'],
        ['Only the drawings?', active.id === 'Complete_Edition' ? 'Print pages 5, 7, 9, 11, 13 and 18' : 'They are in the Complete Edition'],
      ],
      url: active.pdfUrl,
      fileName: active.pdfFileName,
      button: 'Open the A4 copy',
      note: 'The PDF opens in a new tab. Choose Print there. The dark pages need a lot of ink.',
      isMain: false,
    },
  ];

  return (
    <div className={`min-h-dvh w-full text-base ${isDark ? 'bg-night text-moon' : 'bg-paper text-ink'}`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-12 pt-3 pb-16">
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={onBack} className={backLink(isDark)}>
            <ArrowLeft size={18} monochrome />
            <span>Back to the magazine</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className={iconButton(isDark)}
          >
            {isDark ? <Sun size={22} monochrome /> : <Moon size={22} monochrome />}
          </button>
        </div>

        <h1 className={`mt-2 text-4xl sm:text-5xl tracking-tight ${headingText(isDark)}`}>Print the Magazine</h1>
        <p className="mt-3 max-w-2xl leading-relaxed">
          Choose a magazine, and then how you want to print it. Each way has its own file and its own settings.
        </p>

        <div role="group" aria-label="Which magazine" className="mt-6 grid sm:grid-cols-2 gap-3 max-w-2xl">
          {EDITIONS.map((ed) => {
            const isActive = ed.id === active.id;
            return (
              <button
                key={ed.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onChooseEdition(ed.id)}
                className={`p-3 rounded-2xl border flex items-center gap-4 text-left transition-colors cursor-pointer ${
                  isActive
                    ? isDark
                      ? 'bg-marigold border-marigold text-night'
                      : 'bg-madder border-madder text-paper'
                    : isDark
                      ? 'bg-night-card border-night-line hover:bg-night-raised'
                      : 'bg-paper-card border-line hover:bg-white'
                }`}
              >
                <img
                  src={ed.pages[0].imageUrl}
                  alt=""
                  className="w-14 aspect-[210/297] rounded-md object-cover shrink-0"
                />
                <span>
                  <span className="block font-serif text-xl leading-snug">{ed.title}</span>
                  <span className="block mt-0.5">{ed.pageCount} pages</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid lg:grid-cols-2 gap-6">
          {ways.map((way) => (
            <section key={way.title} className={`${card(isDark)} p-6 sm:p-8 flex flex-col`}>
              <h2 className={`text-2xl sm:text-3xl ${headingText(isDark)}`}>{way.title}</h2>
              <p className="mt-2 leading-relaxed sm:min-h-13">{way.text}</p>
              <a
                href={way.url}
                {...(way.isMain ? { download: way.fileName } : { target: '_blank', rel: 'noopener' })}
                onClick={(e) => {
                  if (triggerNativeDownloadIfAvailable(way.url, way.fileName, 'application/pdf')) e.preventDefault();
                }}
                className={`${way.isMain ? primaryButton(isDark) : quietButton(isDark)} mt-5 self-start max-sm:w-full`}
              >
                {way.isMain && <Download size={18} monochrome />}
                <span>{way.button}</span>
              </a>
              <h3 className={`mt-6 text-xl ${accentText(isDark)}`}>Print in these settings</h3>
              <dl className="mt-2">
                {way.settings.map(([name, value]) => (
                  <div
                    key={name}
                    className={`py-2.5 grid sm:grid-cols-[9.5rem_1fr] gap-x-4 border-b ${isDark ? 'border-night-line' : 'border-line'}`}
                  >
                    <dt className="font-semibold">{name}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-[15px] leading-relaxed">{way.note}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
