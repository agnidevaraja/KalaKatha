import React from 'react';
import { ArrowLeft, Download, Moon, Sun } from '../components/ArchivalIcons';
import { PRICES_CHECKED, PRINT_SETTINGS, PrintSetting, SHARED_SETTINGS } from '../data/printSettings';
import { triggerNativeDownloadIfAvailable } from '../lib/androidBridge';
import { accentText, backLink, card, headingText, iconButton, primaryButton, quietButton } from '../lib/ui';
import { EDITIONS } from './MagazinesReaderView';

interface MagazinePrintViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
  setting: PrintSetting;
  onChooseSetting: (setting: PrintSetting) => void;
  onBack: () => void;
}

const HOME_SETTINGS: [string, string][] = [
  ['Size', 'A4 upright'],
  ['Scale', 'Fit to page'],
  ['Sides', 'Both sides, turn on the long edge'],
  ['Quality', 'Best or high, in colour'],
];

const rupees = (amount: number): string => `₹${amount.toLocaleString('en-IN')}`;

/** Switches between the ways to print, and gives the file, the settings and the cost of each. */
export const MagazinePrintView: React.FC<MagazinePrintViewProps> = ({
  isDark,
  onToggleTheme,
  setting,
  onChooseSetting,
  onBack,
}) => {
  const edition = EDITIONS.find((ed) => ed.id === setting.edition) ?? EDITIONS[0];
  const line = isDark ? 'border-night-line' : 'border-line';

  const download = (e: React.MouseEvent, url: string, fileName: string) => {
    if (triggerNativeDownloadIfAvailable(url, fileName, 'application/pdf')) e.preventDefault();
  };

  const settingsList = (rows: [string, string][]) => (
    <dl className="mt-2">
      {rows.map(([name, value]) => (
        <div key={name} className={`py-2.5 grid sm:grid-cols-[9rem_1fr] gap-x-4 border-b ${line}`}>
          <dt className="font-semibold">{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );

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
          Choose a setting. The file, the paper and the cost below change with it. Then give the file and the settings
          to your print shop.
        </p>

        <div role="group" aria-label="Print setting" className="mt-6 grid sm:grid-cols-2 gap-3 max-w-4xl">
          {PRINT_SETTINGS.map((option) => {
            const isActive = option.id === setting.id;
            const cover = EDITIONS.find((ed) => ed.id === option.edition)?.pages[0].imageUrl;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onChooseSetting(option)}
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
                <img src={cover} alt="" className="w-14 aspect-[210/297] rounded-md object-cover shrink-0" />
                <span>
                  <span className="block font-serif text-xl leading-snug">{option.name}</span>
                  <span className="block mt-0.5 leading-snug">{option.note}</span>
                  <span className="block mt-0.5 font-semibold">
                    About {rupees(option.costs[option.costs.length - 1].perCopy)} to {rupees(option.costs[0].perCopy)} each
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <section aria-live="polite" className={`${card(isDark)} mt-6 p-6 sm:p-8`}>
          <h2 className={`text-2xl sm:text-3xl ${headingText(isDark)}`}>{setting.name}</h2>
          <p className="mt-2 max-w-3xl leading-relaxed">{setting.text}</p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-4">
            {setting.files.map((file) => {
              const url = `/magazines/${file.name}`;
              return (
                <div key={file.name} className="max-sm:w-full">
                  <a
                    href={url}
                    download={file.name}
                    onClick={(e) => download(e, url, file.name)}
                    className={`${primaryButton(isDark)} max-sm:w-full`}
                  >
                    <Download size={18} monochrome />
                    <span>{file.label}</span>
                  </a>
                  <p className="mt-1.5 text-sm break-all">{file.name}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-7 grid lg:grid-cols-[1.25fr_1fr] gap-x-12 gap-y-8">
            <div>
              <h3 className={`text-xl ${accentText(isDark)}`}>Print in these settings</h3>
              {settingsList([...setting.settings, ...SHARED_SETTINGS])}
            </div>
            <div>
              <h3 className={`text-xl ${accentText(isDark)}`}>What it costs</h3>
              <table className="mt-2 w-full text-left tabular-nums">
                <thead>
                  <tr className={`border-b ${line}`}>
                    <th scope="col" className="py-2.5 font-semibold">Copies</th>
                    <th scope="col" className="py-2.5 font-semibold">One copy</th>
                    <th scope="col" className="py-2.5 font-semibold">All together</th>
                  </tr>
                </thead>
                <tbody>
                  {setting.costs.map(({ copies, perCopy }) => (
                    <tr key={copies} className={`border-b ${line}`}>
                      <td className="py-2.5">{copies}</td>
                      <td className="py-2.5">{rupees(perCopy)}</td>
                      <td className="py-2.5">{rupees(copies * perCopy)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-[15px] leading-relaxed">
                These are estimates with GST and without delivery, from the prices of{' '}
                <a
                  href={setting.costSource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-semibold underline underline-offset-4 ${accentText(isDark)}`}
                >
                  {setting.costSource.name}
                </a>{' '}
                in {PRICES_CHECKED}. Your shop may ask for more or less.
              </p>
              <h3 className={`mt-6 text-xl ${accentText(isDark)}`}>Ask the shop</h3>
              <ul className="mt-2 pl-5 list-disc space-y-1.5 leading-relaxed">
                <li>Do you print to the edge and cut the paper?</li>
                <li>What is the total with GST and delivery?</li>
                <li>Can I see one test copy first? Printed colours are often a little darker than on a screen.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className={`${card(isDark)} mt-6 p-6 sm:p-8`}>
          <h2 className={`text-2xl sm:text-3xl ${headingText(isDark)}`}>On Your Own Printer</h2>
          <p className="mt-2 max-w-3xl leading-relaxed">
            Use the normal A4 copy for this. Most home printers leave a thin white edge around the page, and the dark
            pages need a lot of ink.
            {setting.edition === 'Complete_Edition'
              ? ' For the drawings only, print pages 5, 7, 9, 11, 13 and 18.'
              : ' For the drawing and the story only, print page 4.'}
          </p>
          <a
            href={edition.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => download(e, edition.pdfUrl, edition.pdfFileName)}
            className={`${quietButton(isDark)} mt-5 max-sm:w-full`}
          >
            Open the A4 copy, {edition.pageCount} pages
          </a>
          <div className="mt-4 max-w-3xl">{settingsList(HOME_SETTINGS)}</div>
        </section>
      </div>
    </div>
  );
};
