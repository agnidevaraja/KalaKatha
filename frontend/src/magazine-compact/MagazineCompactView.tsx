import React, { useMemo, useState } from 'react';
import { ArrowLeft, Download, Layers, ParchmentFolio } from '../components/ArchivalIcons';
import { MagazineTheme } from '../magazine-complete/StudioCanvasesSvg';
import { buildAllCompactMagazinePages } from './MagazineCompactPages';
import { triggerPrintOrPdfExport } from '../lib/androidBridge';
import './magazineCompactPrint.css';

interface MagazineCompactViewProps {
  theme: MagazineTheme;
  onNavigateHome: () => void;
}

type ViewMode = 'single' | 'spread';

export const MagazineCompactView: React.FC<MagazineCompactViewProps> = ({
  theme,
  onNavigateHome,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('single');
  const pages = useMemo(() => buildAllCompactMagazinePages(theme), [theme]);

  const editionLabel =
    theme === 'kohl-mustard'
      ? 'KalaKatha Compact Version (Kohl & Mustard)'
      : 'KalaKatha Compact Version (Parchment & Terracotta)';

  // Group pages for Facing Spread view: [0], [1,2], [3,4], [5,6], [7]
  const spreadRows = useMemo(() => {
    const rows: React.ReactNode[][] = [[pages[0]]];
    for (let i = 1; i < pages.length - 1; i += 2) {
      rows.push([pages[i], pages[i + 1]]);
    }
    rows.push([pages[pages.length - 1]]);
    return rows;
  }, [pages]);

  return (
    <div
      className={`mag8-root ${
        theme === 'kohl-mustard' ? 'mag8-theme-kohl-mustard' : 'mag8-theme-parchment-terracotta'
      }`}
    >
      {/* Floating Print & Preview Control Toolbar (Hidden automatically in @media print) */}
      <div className="mag8-toolbar" role="region" aria-label="Booklet preview controls">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onNavigateHome}
            className="mag8-toolbar-btn mag8-toolbar-btn-secondary"
          >
            <ArrowLeft size={14} />
            <span>Return to KalāKathā</span>
          </button>

          <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-[#3A332C]">
            <img
              src="/logo.png"
              alt="KalāKathā"
              className="w-6 h-6 rounded object-contain bg-[#FAF6EE] p-0.5"
            />
            <div>
              <span className="font-serif text-base text-[#FAF6EE] leading-none block">
                KalāKathā
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#EBB146]">
                {editionLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="inline-flex rounded-lg overflow-hidden border border-[#3E3730]">
            <button
              type="button"
              onClick={() => setViewMode('single')}
              className={`mag8-toolbar-btn rounded-none border-0 ${
                viewMode === 'single' ? 'mag8-toolbar-btn-active' : 'mag8-toolbar-btn-secondary'
              }`}
            >
              <ParchmentFolio size={14} monochrome />
              <span>Single Page</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('spread')}
              className={`mag8-toolbar-btn rounded-none border-0 ${
                viewMode === 'spread' ? 'mag8-toolbar-btn-active' : 'mag8-toolbar-btn-secondary'
              }`}
            >
              <Layers size={14} monochrome />
              <span>Facing Spread</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => triggerPrintOrPdfExport(editionLabel)}
            className="mag8-toolbar-btn mag8-toolbar-btn-primary"
          >
            <Download size={14} monochrome />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* Booklet Pages Canvas */}
      <div className="mag8-screen-canvas">
        {viewMode === 'single' ? (
          <div className="mag8-single-stack">{pages}</div>
        ) : (
          spreadRows.map((row, idx) => (
            <div key={idx} className="mag8-spread-row">
              {row}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
