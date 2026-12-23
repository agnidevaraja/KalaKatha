import React, { useEffect, useState } from 'react';
import { VERIFIED_COLLECTIONS } from '../data/traditionsData';
import { CloseX } from '../components/ArchivalIcons';
import { PageHeader } from '../components/PageHeader';
import { iconButton, primaryButton, quietButton } from '../lib/ui';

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
        wall="marigold"
        title="Verified Archives"
        intro="Six real schools, groups and shops that keep these arts going. Visit their websites to learn more, take a class or buy from the people who make the work."
        onBack={() => onNavigate('/')}
      />

      <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-12 py-12 md:py-16 space-y-14 md:space-y-20 text-[17px]">
        {VERIFIED_COLLECTIONS.map((col) => (
          <article key={col.id} className="grid md:grid-cols-12 gap-6 md:gap-12 items-start">
            <button
              type="button"
              onClick={() => setPreview({ url: col.bannerImage, title: col.name })}
              aria-label={`See the picture for ${col.name} larger`}
              className="md:col-span-5 h-64 md:h-80 w-full bg-white p-5 flex items-center justify-center cursor-zoom-in outline outline-1 -outline-offset-1 outline-line"
            >
              <img
                src={col.bannerImage}
                alt=""
                loading="lazy"
                className="max-w-full max-h-full object-contain"
              />
            </button>

            <div className="md:col-span-7">
              <h2 className="text-3xl md:text-4xl">{col.name}</h2>
              <p className="mt-2 font-semibold">{col.subtext}</p>
              <p className="mt-4 max-w-[60ch] leading-relaxed">{col.description}</p>

              <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5">
                {col.location && (
                  <>
                    <dt className="font-bold">Where</dt>
                    <dd className="m-0">{col.location}</dd>
                  </>
                )}
                {col.focus && (
                  <>
                    <dt className="font-bold">Art</dt>
                    <dd className="m-0">{col.focus}</dd>
                  </>
                )}
                {col.contact && (
                  <>
                    <dt className="font-bold">Email</dt>
                    <dd className="m-0 break-all">
                      <a
                        href={`mailto:${col.contact}`}
                        className="underline underline-offset-4 decoration-2"
                      >
                        {col.contact}
                      </a>
                    </dd>
                  </>
                )}
              </dl>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={col.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={primaryButton(isDark)}
                >
                  Visit their website
                </a>
                {col.secondaryUrl && (
                  <a
                    href={col.secondaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={quietButton(isDark)}
                  >
                    TRIFED website
                  </a>
                )}
                {col.traditionKey && (
                  <button
                    type="button"
                    onClick={() => onNavigate(`/tradition/${col.traditionKey}`)}
                    className={quietButton(isDark)}
                  >
                    Read about the art
                  </button>
                )}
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
            className={`max-w-4xl max-h-[92vh] flex flex-col ${
              isDark ? 'bg-night-card text-moon' : 'bg-paper text-ink'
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
