import React from 'react';
import { triggerNativeDownloadIfAvailable } from '../lib/androidBridge';

interface LandingCoverViewProps {
  isDark?: boolean;
  onOpen: () => void;
  onOpenMagazines?: () => void;
  isOpening?: boolean;
  onTapLogo?: () => boolean | void;
  onTapName?: () => boolean | void;
}

export const LandingCoverView: React.FC<LandingCoverViewProps> = ({
  isDark = false,
  onOpen,
  onOpenMagazines,
  isOpening = false,
  onTapLogo,
  onTapName,
}) => {
  const quietLink =
    'min-h-11 inline-flex items-center text-[17px] font-bold cursor-pointer underline underline-offset-[6px] decoration-2 hover:decoration-4';

  return (
    <main className="min-h-dvh w-full flex flex-col lg:grid lg:grid-cols-[minmax(520px,43%)_1fr] bg-madder">
      <img
        src="/art/kalamkari-gita.jpg"
        alt="Kalamkari cloth painting of Krishna speaking to Arjuna in a chariot with white horses"
        className="w-full h-[42dvh] object-cover object-[32%_40%] lg:order-last lg:h-dvh lg:min-h-full lg:object-[24%_50%]"
      />

      <div
        className={`grow flex flex-col justify-center px-5 sm:px-10 lg:px-12 xl:px-16 py-8 ${
          isDark ? 'bg-night text-moon' : 'bg-marigold text-ink'
        }`}
      >
        <div className="flex items-center gap-4 select-none">
          <span onClick={() => onTapLogo?.()} className="w-14 h-14 bg-paper overflow-hidden shrink-0">
            <img src="/logo.png" alt="" className="w-full h-full object-contain scale-125" />
          </span>
          <h1 onClick={() => onTapName?.()} className="text-5xl sm:text-7xl leading-none! pt-2">
            KalāKathā
          </h1>
        </div>
        <p className="mt-5 text-xl sm:text-2xl leading-snug font-medium max-w-[26em]">
          Warli, Madhubani, Gond, Kalamkari and Phad: five Indian arts, and the stories people
          paint with them.
        </p>
        <button
          onClick={onOpen}
          disabled={isOpening}
          type="button"
          className={`mt-8 min-h-14 w-full sm:w-auto sm:self-start px-9 text-xl font-bold cursor-pointer disabled:cursor-default transition-colors ${
            isDark
              ? 'bg-marigold text-ink hover:bg-sun'
              : 'bg-ink text-paper hover:bg-ink-soft'
          }`}
        >
          {isOpening ? 'Opening…' : 'Open KalāKathā'}
        </button>
        <div className="mt-4 flex flex-wrap gap-x-7">
          {onOpenMagazines && (
            <button type="button" onClick={onOpenMagazines} className={quietLink}>
              Read the magazine
            </button>
          )}
          <a
            href="/kala-katha.apk"
            download
            onClick={(e) => {
              if (
                triggerNativeDownloadIfAvailable(
                  '/kala-katha.apk',
                  'kala-katha.apk',
                  'application/vnd.android.package-archive',
                )
              ) {
                e.preventDefault();
              }
            }}
            className={quietLink}
          >
            Get the Android app
          </a>
        </div>
      </div>
    </main>
  );
};
