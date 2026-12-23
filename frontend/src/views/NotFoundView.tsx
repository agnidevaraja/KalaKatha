import React from 'react';
import { primaryButton } from '../lib/ui';

interface NotFoundViewProps {
  isDark: boolean;
  onNavigate: (path: string) => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ isDark, onNavigate }) => (
  <div className={`grid md:grid-cols-2 min-h-[70vh] ${isDark ? 'bg-night-card' : 'bg-sun'}`}>
    <div className="px-4 sm:px-6 lg:px-12 py-14 flex flex-col items-start justify-center gap-5">
      <h1 className="text-5xl md:text-6xl">There is nothing painted here</h1>
      <p className="text-lg sm:text-xl max-w-[30em]">
        This page doesn’t exist. The link may be old, or there is a typing mistake in it.
      </p>
      <button type="button" onClick={() => onNavigate('/')} className={primaryButton(isDark)}>
        Go to the home page
      </button>
    </div>
    <img
      src="/art/gond-bird.jpg"
      alt="Gond painting of a large bird with four small ones"
      className="w-full h-72 md:h-full object-cover"
    />
  </div>
);
