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
      intro="Select an earth, mineral, or plant color alongside a traditional natural binder. Test how the paint behaves across earthen walls, woven cloth, and paper, and adjust the binder amount to see how the paint holds."
      onBack={onNavigateHome}
    />
    <RasayanaLabModule isDark={isDark} />
  </div>
);
