import React from 'react';
import { ART_SOURCES } from '../data/sources';
import { TraditionKey } from '../types';
import { headingText } from '../lib/ui';

/** The books, museums and papers behind the facts on the page of one art. */
export const SourceList: React.FC<{ art: TraditionKey; isDark: boolean }> = ({ art, isDark }) => (
  <section>
    <h2 className={`font-serif text-3xl sm:text-4xl md:text-5xl scroll-mt-24 ${headingText(isDark)}`}>
      Where this information comes from
    </h2>
    <p className="mt-2 text-base leading-relaxed max-w-2xl">
      The facts on this page rest on these sources. They are not partners of KalāKathā.
    </p>
    <ul className="mt-7 grid md:grid-cols-2 gap-x-10 gap-y-5 list-none p-0">
      {ART_SOURCES[art].map((source) => (
        <li key={source.url} className="border-t border-current/15 pt-4 min-w-0 text-[15px] leading-relaxed">
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline underline-offset-4 break-words"
          >
            {source.title}
          </a>
          <p>{source.by}</p>
          <p>
            <strong className="font-semibold">Used for:</strong> {source.supports}
          </p>
        </li>
      ))}
    </ul>
  </section>
);
