import React from 'react';
import { PageHeader } from '../components/PageHeader';
import { RasayanaLabModule } from '../components/RasayanaLabModule';

interface RasayanaStudioViewProps {
  isDark: boolean;
  onNavigateHome: () => void;
}

export const RasayanaStudioView: React.FC<RasayanaStudioViewProps> = ({
  isDark,
  onNavigateHome,
}) => (
  <div className="w-full">
    <PageHeader
      isDark={isDark}
      wall="leaf"
      title="Rasāyana Studio"
      intro="Mix a paint the old way. Pick a colour from the earth or a plant, pick something sticky to hold it, and see what happens on a mud wall, on cloth or on paper."
      onBack={onNavigateHome}
    />
    <RasayanaLabModule isDark={isDark} />
  </div>
);
