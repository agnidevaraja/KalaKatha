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
      title="Rasāyana Studio"
      intro="Choose a colour from earth, stone or a plant, and a natural gum, paste or salt to hold it. See how the paint behaves on a mud wall, on woven cloth and on paper, and what changes when you add more or less."
      onBack={onNavigateHome}
    />
    <RasayanaLabModule isDark={isDark} />
  </div>
);
