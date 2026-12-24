import React from 'react';
import { card, primaryButton } from '../lib/ui';
import { pageArt } from '../lib/smallArt';

interface NotFoundViewProps {
  isDark: boolean;
  onNavigate: (path: string) => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ isDark, onNavigate }) => (
  <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 py-10 md:py-16">
    <div className={`grid md:grid-cols-2 md:min-h-[60vh] overflow-hidden ${card(isDark)}`}>
    <div className="p-6 sm:p-10 lg:p-14 flex flex-col items-start justify-center gap-5">
      <h1 className="text-4xl sm:text-5xl">There is nothing painted here</h1>
      <p className="text-base sm:text-lg max-w-[30em]">
        This page doesn’t exist. The link may be old, or there is a typing mistake in it.
      </p>
      <button type="button" onClick={() => onNavigate('/')} className={primaryButton(isDark)}>
        Go to the home page
      </button>
    </div>
    <img
      src={pageArt('/images/madhubani/matsya.jpg')}
      alt="Madhubani painting of two fish in a circle"
      className="w-full h-72 md:h-full object-cover"
    />
    </div>
  </div>
);
