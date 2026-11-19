import React from 'react';
import { AstrolabeCompass, ArrowLeft } from '../components/ArchivalIcons';

interface NotFoundViewProps {
  isDark: boolean;
  onNavigate: (path: string) => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ isDark, onNavigate }) => {
  const primaryBtn = isDark
    ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#EBB146]/90 shadow-[#EBB146]/20'
    : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#B33925]/90 shadow-[#B33925]/20';

  const labelColor = isDark ? 'text-[#E05A47]' : 'text-[#B33925]';

  return (
    <div className="w-full max-w-full overflow-x-hidden min-h-[70vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8">
      <div
        className={`w-full max-w-lg mx-auto text-center p-8 sm:p-12 rounded-3xl border shadow-sm space-y-6 transition-colors ${
          isDark
            ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]'
            : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
        }`}
      >
        {/* Heritage icon seal */}
        <div className="flex justify-center">
          <div
            className={`w-20 h-20 rounded-2xl border flex items-center justify-center transition-transform hover:rotate-6 ${
              isDark
                ? 'bg-[#EBB146]/10 border-[#EBB146]/30 text-[#EBB146]'
                : 'bg-[#B33925]/10 border-[#B33925]/25 text-[#B33925]'
            }`}
          >
            <AstrolabeCompass size={40} strokeWidth={1.5} />
          </div>
        </div>

        <div className="space-y-3">
          <span className={`text-xs uppercase tracking-widest font-mono font-bold block ${labelColor}`}>
            Uninscribed Coordinate
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight">
            404 — Thread Not Found
          </h1>
          <p className="font-serif italic text-base sm:text-lg text-current/75 max-w-md mx-auto leading-relaxed">
            The path you are seeking has not been inscribed in the lineage archive.
          </p>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer ${primaryBtn}`}
          >
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </button>
        </div>
      </div>
    </div>
  );
};

