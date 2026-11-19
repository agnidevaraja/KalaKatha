import React from 'react';
import { Info } from './ArchivalIcons';
import { MOCK_TRIBUTES } from '../data/mockTributes';
import { MOCK_PERSPECTIVES } from '../data/mockPerspectives';

const EXAMPLE_ENTRY_IDS = new Set<string>([
  ...MOCK_TRIBUTES.map((t) => t.id),
  ...MOCK_PERSPECTIVES.map((p) => p.id),
]);

/** True for the built-in sample entries that ship with the portal (not community submissions). */
export const isExampleEntry = (id: string): boolean => EXAMPLE_ENTRY_IDS.has(id);

interface ExampleEntryNoticeProps {
  isDark: boolean;
  /** "strip" sits flush at the top of a card; "banner" is a fuller notice for modals. */
  variant?: 'strip' | 'banner';
  kind: 'artwork' | 'story';
}

export const ExampleEntryNotice: React.FC<ExampleEntryNoticeProps> = ({
  isDark,
  variant = 'strip',
  kind,
}) => {
  const tone = isDark
    ? 'bg-[#EBB146]/10 text-[#EBB146] border-[#EBB146]/30'
    : 'bg-[#B33925]/8 text-[#B33925] border-[#B33925]/25';

  if (variant === 'banner') {
    return (
      <div
        role="note"
        className={`flex items-start gap-2.5 rounded-lg border border-dashed px-3.5 py-2.5 text-xs leading-relaxed ${tone}`}
      >
        <Info size={14} className="shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <span className="font-semibold uppercase tracking-wider">Example</span>
          {' — '}
          This {kind} is an illustrative example provided by KalāKathā. It is not a community submission.
        </p>
      </div>
    );
  }

  return (
    <div
      role="note"
      className={`flex items-center gap-1.5 rounded-lg border border-dashed px-2.5 py-1.5 text-[10px] font-mono font-semibold uppercase tracking-wider ${tone}`}
    >
      <Info size={12} className="shrink-0" aria-hidden="true" />
      <span>Example {kind === 'artwork' ? 'artwork' : 'story'}</span>
      <span className="opacity-60 normal-case font-sans font-normal tracking-normal">
        · Not a community submission
      </span>
    </div>
  );
};

