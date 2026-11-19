import React from 'react';
import { ArrowLeft } from '../components/ArchivalIcons';
import { RasayanaLabModule } from '../components/RasayanaLabModule';

interface RasayanaStudioViewProps {
  isDark: boolean;
  onNavigateHome: () => void;
}

export const RasayanaStudioView: React.FC<RasayanaStudioViewProps> = ({
  isDark,
  onNavigateHome,
}) => {
  return (
    <div className="w-full max-w-full overflow-x-hidden pt-6 sm:pt-8 pb-16 md:pb-20">
      <div className="max-w-340 mx-auto px-4 sm:px-6 md:px-8 lg:px-12 space-y-6">
        {/* Top Breadcrumb Navigation */}
        <div>
          <button
            onClick={onNavigateHome}
            type="button"
            className={`inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold transition-colors group cursor-pointer ${
              isDark ? 'text-[#EBB146] hover:text-[#FAF6EE]' : 'text-[#B33925] hover:text-[#181513]'
            }`}
          >
            <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
            <span>Back to Home</span>
          </button>
        </div>

        {/* Reusable Rasāyana Lab Module */}
        <RasayanaLabModule isDark={isDark} />
      </div>
    </div>
  );
};

