import React from 'react';

interface FooterProps {
  isDark: boolean;
}

export const Footer: React.FC<FooterProps> = ({ isDark }) => {
  return (
    <footer
      className={`w-full py-8 border-t transition-colors duration-300 text-center ${
        isDark
          ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]/70'
          : 'bg-[#F4EFE5] border-[#E2DACD] text-[#181513]/70'
      }`}
    >
      <p className="text-xs tracking-wider">
        &copy; KalāKathā. All rights reserved.
      </p>
    </footer>
  );
};
