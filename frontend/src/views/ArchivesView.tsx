import React, { useEffect, useState } from 'react';
import { VERIFIED_COLLECTIONS } from '../data/traditionsData';
import { CloseX } from '../components/ArchivalIcons';
import { PageHeader } from '../components/PageHeader';
import { accentText, backLink, card, headingText, iconButton, primaryButton } from '../lib/ui';

interface ArchivesViewProps {
  onNavigate: (path: string) => void;
  isDark: boolean;
}

export const ArchivesView: React.FC<ArchivesViewProps> = ({ onNavigate, isDark }) => {
  const [preview, setPreview] = useState<{ url: string; title: string } | null>(null);

  useEffect(() => {
    if (!preview) return;
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreview(null);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [preview]);

  return (
    <div className="w-full">
      <PageHeader
        isDark={isDark}
        title="Verified Archives"
        intro="These are groups run by craftspeople, schools and national associations. They keep the arts alive, pass them on, stand for fair pay, and protect names that are registered with a Geographical Indication (GI), a mark that ties a craft to its home."
        onBack={() => onNavigate('/')}
      />

      <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 pt-10 pb-16 md:pb-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {VERIFIED_COLLECTIONS.map((col) => (
          <article key={col.id} className={`${card(isDark)} p-4 flex flex-col`}>
            <button
              type="button"
              onClick={() => setPreview({ url: col.bannerImage, title: col.name })}
              aria-label={`See the picture for ${col.name} larger`}
              className="h-52 w-full rounded-xl bg-white p-4 flex items-center justify-center cursor-zoom-in"
            >
              <img
                src={col.bannerImage}
                alt=""
                loading="lazy"
                className="max-w-full max-h-full object-contain"
              />
            </button>

            <div className="px-1.5 pt-5 pb-1.5 flex flex-col grow">
              <h2 className={`text-2xl leading-snug ${headingText(isDark)}`}>{col.name}</h2>
              <p className={`mt-1 text-[15px] font-semibold ${accentText(isDark)}`}>
                {col.subtext}
              </p>
              {col.location && <p className="mt-1 text-[15px]">{col.location}</p>}
              {col.focus && <p className="mt-1 text-[15px]">{col.focus}</p>}
              {col.giReg && <p className="mt-1 text-[15px]">{col.giReg}</p>}
              <p className="mt-3 text-[15px] leading-relaxed">{col.description}</p>
              {col.contact && (
                <a
                  href={`mailto:${col.contact}`}
                  className={`mt-3 text-[15px] font-semibold break-all hover:underline underline-offset-4 ${accentText(isDark)}`}
                >
                  {col.contact}
                </a>
              )}

              <div className="mt-auto pt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                {col.portalUrl && (
                  <a
                    href={col.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={primaryButton(isDark)}
                  >
                    Visit their website
                  </a>
                )}
                {col.secondaryUrl && (
                  <a
                    href={col.secondaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={backLink(isDark)}
                  >
                    TRIFED
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate(col.traditionKey ? `/tradition/${col.traditionKey}` : '/')}
                  className={backLink(isDark)}
                >
                  {col.traditionKey ? 'About this art' : 'See the five arts'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {preview && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-ink/85"
          onClick={() => setPreview(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={preview.title}
            onClick={(e) => e.stopPropagation()}
            className={`max-w-4xl max-h-[92vh] rounded-2xl overflow-hidden flex flex-col ${
              isDark ? 'bg-night-card text-moon border border-night-line' : 'bg-paper-card text-ink'
            }`}
          >
            <div className="flex items-center justify-between gap-4 pl-5 pr-2 py-2">
              <h2 className="text-xl">{preview.title}</h2>
              <button
                type="button"
                autoFocus
                onClick={() => setPreview(null)}
                aria-label="Close"
                className={iconButton(isDark)}
              >
                <CloseX size={22} monochrome />
              </button>
            </div>
            <div className="bg-white p-4 min-h-0 flex items-center justify-center">
              <img
                src={preview.url}
                alt={`Picture for ${preview.title}`}
                className="max-w-full max-h-[76vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
