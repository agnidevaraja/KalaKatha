import React from 'react';

export interface ArchivalIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  /**
   * When true, intentional terracotta (#B33925) accents render in currentColor so
   * icons remain crisp inside solid terracotta or colored buttons and badges.
   */
  monochrome?: boolean;
}

const ACCENT = '#B33925';

// ============================================================================
// SHEET 01 / CULTURAL LINEAGE, CRAFT & AI EMBLEMS (16 ICONS)
// ============================================================================

export const DeepamAI: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.35,
  strokeLinecap = 'square',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      className={className}
      {...props}
    >
      <path d="M4 14C4 18 7.5 20 12 20C16.5 20 20 18 20 14C20 12 18 10 12 10C6 10 4 12 4 14Z" />
      <path d="M7 20L6 22H18L17 20" />
      <path
        d="M12 3C12 3 10 6 10 7.5C10 8.6 10.9 9.5 12 9.5C13.1 9.5 14 8.6 14 7.5C14 6 12 3 12 3Z"
        stroke={accent}
        fill={accent}
        fillOpacity={0.15}
      />
      <circle cx="12" cy="7.5" r="0.75" fill={accent} stroke="none" />
    </svg>
  );
};

export const SpotlightRosette: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.35,
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      className={className}
      {...props}
    >
      <rect x="5" y="5" width="14" height="14" transform="rotate(0 12 12)" strokeWidth="1.2" />
      <rect
        x="5"
        y="5"
        width="14"
        height="14"
        transform="rotate(45 12 12)"
        strokeWidth="1.2"
        stroke={accent}
      />
      <circle cx="12" cy="12" r="2.5" fill={accent} stroke="none" />
    </svg>
  );
};

export const KalamNib: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.35,
  strokeLinecap = 'square',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      className={className}
      {...props}
    >
      <path d="M19 5L14 3L5 17L4 21L8 20L19 5Z" />
      <line x1="5" y1="17" x2="8" y2="20" stroke={accent} />
      <circle cx="14" cy="8" r="1.5" stroke={accent} fill={accent} fillOpacity={0.2} />
      <line x1="6.5" y1="18.5" x2="4" y2="21" />
    </svg>
  );
};

export const ArtisanBrush: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.35,
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      className={className}
      {...props}
    >
      <path d="M19 4L15 8L16.5 9.5L20.5 5.5L19 4Z" />
      <path d="M15 8L8 15L9 16L16 9" />
      <path
        d="M8 15C6 16.5 4 19 3 21C5 20.5 7.5 19 9 17L8 15Z"
        stroke={accent}
        fill={accent}
        fillOpacity={0.15}
      />
    </svg>
  );
};

export const KharalMortar: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.35,
  strokeLinecap = 'square',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      className={className}
      {...props}
    >
      <path d="M3 12C3 17 6.5 20 12 20C17.5 20 21 17 21 12H3Z" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M10 12L15 4L17 5L12 12" stroke={accent} />
      <circle cx="12" cy="16" r="1" fill={accent} stroke="none" />
    </svg>
  );
};

export const TalapatraScroll: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.35,
  strokeLinecap = 'square',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      className={className}
      {...props}
    >
      <rect x="3" y="6" width="18" height="4" rx="0.5" />
      <rect x="3" y="11" width="18" height="4" rx="0.5" />
      <rect x="3" y="16" width="18" height="4" rx="0.5" />
      <line x1="8" y1="4" x2="8" y2="22" stroke={accent} strokeDasharray="1.5 1.5" />
      <line x1="16" y1="4" x2="16" y2="22" stroke={accent} strokeDasharray="1.5 1.5" />
    </svg>
  );
};

export const ParchmentFolio: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.35,
  strokeLinecap = 'square',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      className={className}
      {...props}
    >
      <path d="M5 3H15L19 7V21H5V3Z" />
      <path d="M15 3V7H19" />
      <line x1="8" y1="11" x2="14" y2="11" stroke={accent} />
      <line x1="8" y1="14" x2="16" y2="14" />
      <line x1="8" y1="17" x2="13" y2="17" />
    </svg>
  );
};

export const CopperSeal: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.35,
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      className={className}
      {...props}
    >
      <circle cx="12" cy="10" r="7" />
      <circle cx="12" cy="10" r="4.5" stroke={accent} strokeDasharray="1 1" />
      <path d="M9 16L7 22L12 20L17 22L15 16" />
    </svg>
  );
};

export const MudraVerified: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.35,
  strokeLinecap = 'square',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5L10.5 15L16 9.5" stroke={accent} strokeWidth="1.5" />
    </svg>
  );
};

export const MudraOutline: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.35,
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      className={className}
      {...props}
    >
      <path d="M12 2L19 5V11C19 16 16 19.5 12 22C8 19.5 5 11 5 11V5L12 2Z" />
      <circle cx="12" cy="11" r="2.5" stroke={accent} />
    </svg>
  );
};

export const MudraAlert: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.35,
  strokeLinecap = 'square',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      className={className}
      {...props}
    >
      <path d="M12 2L19 5V11C19 16 16 19.5 12 22C8 19.5 5 11 5 11V5L12 2Z" />
      <line x1="12" y1="8" x2="12" y2="13" stroke={accent} strokeWidth="1.5" />
      <circle cx="12" cy="16" r="0.75" fill={accent} stroke="none" />
    </svg>
  );
};

export const AstrolabeCompass: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.35,
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3L14 10L21 12L14 14L12 21L10 14L3 12L10 10L12 3Z" stroke={accent} />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
};

export const TerritorialPin: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.35,
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      className={className}
      {...props}
    >
      <path d="M12 2C8 2 5 5.5 5 9.5C5 15 12 22 12 22C12 22 19 15 19 9.5C19 5.5 16 2 12 2Z" />
      <circle cx="12" cy="9.5" r="2.5" stroke={accent} fill={accent} fillOpacity={0.15} />
      <line x1="12" y1="2" x2="12" y2="4" stroke={accent} />
    </svg>
  );
};

export const RitualFlame: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.35,
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      className={className}
      {...props}
    >
      <path
        d="M12 2C12 5.5 8 7.5 8 11.5C8 14.5 10 16 10 16C10 16 9 13.5 11 11C12 14.5 16 15 16 11.5C16 7.5 12 2 12 2Z"
        stroke={accent}
      />
      <path d="M12 14C11 16 10.5 18 12 21C13.5 18 13 16 12 14Z" fill={accent} stroke="none" />
    </svg>
  );
};

export const OralChant: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.35,
  strokeLinecap = 'square',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      className={className}
      {...props}
    >
      <path d="M3 12C5 12 6 8 8 8C10 8 11 16 13 16C15 16 16 10 18 10C19 10 20 12 21 12" />
      <circle cx="8" cy="8" r="1" fill={accent} stroke="none" />
      <circle cx="13" cy="16" r="1" fill={accent} stroke="none" />
      <circle cx="18" cy="10" r="1" fill={accent} stroke="none" />
    </svg>
  );
};

export const SacredGeometry: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.35,
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      className={className}
      {...props}
    >
      <polygon points="12,3 4,17 20,17" />
      <circle cx="12" cy="13.5" r="4.5" stroke={accent} />
      <polygon points="12,7 16,13.5 12,20 8,13.5" stroke="currentColor" strokeDasharray="1 1" />
    </svg>
  );
};

// ============================================================================
// SHEET 02 / NAVIGATION & STRUCTURAL CONTROLS (16 ICONS)
// ============================================================================

export const ArrowLeft: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <line x1="19" x2="5" y1="12" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

export const ArrowRight: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <line x1="5" x2="19" y1="12" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

export const ArrowUpRight: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <line x1="7" x2="17" y1="17" y2="7" />
    <polyline points="7 7 17 7 17 17" />
  </svg>
);

export const ArrowLeftRight: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <path d="M20 7H4m0 0l3.5-3.5M4 7l3.5 3.5M4 17h16m0 0l-3.5-3.5m3.5 3.5l-3.5 3.5" />
  </svg>
);

export const ExternalLink: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" x2="21" y1="14" y2="3" />
  </svg>
);

export const ChevronDown: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

export const ChevronUp: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <polyline points="18 15 12 9 6 15" />
  </svg>
);

export const ChevronLeft: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

export const ChevronRight: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

export const CloseX: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <line x1="18" x2="6" y1="6" y2="18" />
      <line x1="6" x2="18" y1="6" y2="18" />
      <circle cx="12" cy="12" fill={accent} r="1" stroke="none" />
    </svg>
  );
};

export const Plus: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <line x1="12" x2="12" y1="5" y2="19" />
    <line x1="5" x2="19" y1="12" y2="12" />
  </svg>
);

export const Minus: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <line x1="5" x2="19" y1="12" y2="12" />
  </svg>
);

export const Menu: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <line x1="4" x2="20" y1="7" y2="7" />
    <line x1="4" x2="15" y1="12" y2="12" />
    <line x1="4" x2="20" y1="17" y2="17" />
  </svg>
);

export const Search: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <circle cx="11" cy="11" r="7" />
    <line x1="21" x2="16.1" y1="21" y2="16.1" />
  </svg>
);

export const ZoomIn: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <circle cx="11" cy="11" r="7" />
    <line x1="21" x2="16.1" y1="21" y2="16.1" />
    <line x1="11" x2="11" y1="8.5" y2="13.5" />
    <line x1="8.5" x2="13.5" y1="11" y2="11" />
  </svg>
);

export const RefreshSync: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <path d="M21 3v5h-5" />
    <path d="M3 21v-5h5" />
    <path d="M20.49 15a9 9 0 0 1-14.85 3.36L3 16" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L21 8" />
  </svg>
);

export const ResetBatch: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <polyline points="3 3 3 8 8 8" />
  </svg>
);

// ============================================================================
// SHEET 03 / STATUS, VERIFICATION, SECURITY & THEME (16 ICONS)
// ============================================================================

export const Check: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <path d="M4.5 12.5L9.5 17.5L19.5 6.5" />
  </svg>
);

export const CheckCircle: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12L10.75 14.75L16 9.25" />
  </svg>
);

export const XCircle: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9L15 15M15 9L9 15" stroke={accent} />
    </svg>
  );
};

export const AlertTriangle: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <polygon points="12 3 21.5 20 2.5 20" />
      <line x1="12" y1="9" x2="12" y2="13.5" stroke={accent} />
      <circle cx="12" cy="16.5" r="0.6" fill={accent} stroke={accent} strokeWidth="0.5" />
    </svg>
  );
};

export const AlertCircle: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="8" x2="12" y2="12.5" stroke={accent} />
      <circle cx="12" cy="15.5" r="0.6" fill={accent} stroke={accent} strokeWidth="0.5" />
    </svg>
  );
};

export const Info: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="8.2" r="0.75" fill="currentColor" stroke="currentColor" strokeWidth="0.5" />
    <path d="M11 11.5H12V16M11 16H13" />
  </svg>
);

export const Star: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <polygon points="12 2.75 14.9 8.6 21.3 9.5 16.7 14 17.8 20.4 12 17.3 6.2 20.4 7.3 14 2.7 9.5 9.1 8.6 12 2.75" />
      <circle cx="12" cy="11.8" r="0.8" fill={accent} stroke={accent} strokeWidth="0.3" />
    </svg>
  );
};

export const Lock: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <rect x="5.5" y="10.5" width="13" height="10" />
    <path d="M8 10.5V7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7V10.5" />
    <circle cx="12" cy="15" r="1" fill="currentColor" stroke="currentColor" strokeWidth="0.3" />
    <line x1="12" y1="16" x2="12" y2="17.5" />
  </svg>
);

export const Unlock: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <rect x="5.5" y="10.5" width="13" height="10" />
      <path d="M8 10.5V7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7V8.5" />
      <circle cx="12" cy="15" r="1" fill={accent} stroke={accent} strokeWidth="0.3" />
      <line x1="12" y1="16" x2="12" y2="17.5" stroke={accent} />
    </svg>
  );
};

export const Eye: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <path d="M2.5 12C4.5 7.5 7.5 5 12 5C16.5 5 19.5 7.5 21.5 12C19.5 16.5 16.5 19 12 19C7.5 19 4.5 16.5 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
      <circle cx="12" cy="12" r="1" fill={accent} stroke={accent} strokeWidth="0.3" />
    </svg>
  );
};

export const EyeOff: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <path d="M9.88 9.88C9.33 10.43 9 11.18 9 12C9 13.66 10.34 15 12 15C12.82 15 13.57 14.67 14.12 14.12" />
      <path d="M2.5 12C4.5 7.5 7.5 5 12 5C14.05 5 15.86 5.64 17.44 6.72M21.5 12C20.35 14.61 18.23 16.74 15.22 17.9" />
      <line x1="3" y1="3" x2="21" y2="21" stroke={accent} />
    </svg>
  );
};

export const Clock: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome: _monochrome,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap={strokeLinecap}
    strokeLinejoin={strokeLinejoin}
    className={className}
    {...props}
  >
    <circle cx="12" cy="12" r="9" />
    <polyline points="12 7 12 12 15.5 14" />
    <circle cx="12" cy="12" r="0.75" fill="currentColor" stroke="currentColor" strokeWidth="0.2" />
  </svg>
);

export const Calendar: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <rect x="3.5" y="5" width="17" height="15.5" />
      <line x1="3.5" y1="9.5" x2="20.5" y2="9.5" />
      <line x1="8" y1="3" x2="8" y2="6.5" stroke={accent} />
      <line x1="16" y1="3" x2="16" y2="6.5" stroke={accent} />
      <line x1="8" y1="13" x2="8.01" y2="13" strokeWidth="1.8" />
      <line x1="12" y1="13" x2="12.01" y2="13" strokeWidth="1.8" />
      <line x1="16" y1="13" x2="16.01" y2="13" strokeWidth="1.8" />
      <line x1="8" y1="16.5" x2="8.01" y2="16.5" strokeWidth="1.8" />
      <line x1="12" y1="16.5" x2="12.01" y2="16.5" strokeWidth="1.8" />
    </svg>
  );
};

export const Sun: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1.5" fill={accent} stroke={accent} strokeWidth="0.3" />
      <line x1="12" y1="2" x2="12" y2="4.5" />
      <line x1="12" y1="19.5" x2="12" y2="22" />
      <line x1="2" y1="12" x2="4.5" y2="12" />
      <line x1="19.5" y1="12" x2="22" y2="12" />
      <line x1="4.93" y1="4.93" x2="6.7" y2="6.7" />
      <line x1="17.3" y1="17.3" x2="19.07" y2="19.07" />
      <line x1="4.93" y1="19.07" x2="6.7" y2="17.3" />
      <line x1="17.3" y1="6.7" x2="19.07" y2="4.93" />
    </svg>
  );
};

export const Moon: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <path d="M20.5 13.8C19.3 14.5 17.8 15 16.2 15C11.7 15 8.1 11.4 8.1 6.9C8.1 5.3 8.6 3.8 9.3 2.6C5.1 3.7 2 7.5 2 12C2 17.5 6.5 22 12 22C16.5 22 20.3 18.9 20.5 13.8Z" />
      <circle cx="16" cy="6" r="0.9" fill={accent} stroke={accent} strokeWidth="0.3" />
    </svg>
  );
};

export const Sprout: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <path d="M12 21V10" />
      <path d="M12 10C12 5.5 16.5 5 19 5C19 9.5 15.5 11 12 11" />
      <path d="M12 14C12 10.5 8 10 6 10C6 13.5 9 15 12 15" stroke={accent} />
      <circle cx="12" cy="21" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
};

// ============================================================================
// SHEET 04 / MEDIA, COMMUNITY, EXPORTS & ADMIN LEDGER (17 ICONS)
// ============================================================================

export const User: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <circle cx="12" cy="7" r="4" stroke="currentColor" />
      <path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2" stroke="currentColor" />
      <circle cx="12" cy="7" fill={accent} r="1.5" stroke="none" />
    </svg>
  );
};

export const Users: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <path d="M17 21v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 5 19.5V21" stroke="currentColor" />
      <circle cx="11" cy="7.5" r="3.5" stroke="currentColor" />
      <path d="M16 11a3 3 0 0 0 3-3 3 3 0 0 0-3-3" stroke={accent} />
      <path d="M19 16.5a3.5 3.5 0 0 1 2.5 3.5V21" stroke={accent} />
    </svg>
  );
};

export const Mail: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <rect height="14" stroke="currentColor" width="18" x="3" y="5" />
      <polyline points="3 6.5 12 13 21 6.5" stroke="currentColor" />
      <circle cx="12" cy="13" fill={accent} r="1.2" stroke="none" />
    </svg>
  );
};

export const MessageNote: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <path d="M20 3H4v13h4v4l4-4h8V3z" stroke="currentColor" />
      <line stroke="currentColor" x1="7.5" x2="16.5" y1="8" y2="8" />
      <line stroke={accent} x1="7.5" x2="13.5" y1="11.5" y2="11.5" />
    </svg>
  );
};

export const Send: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <polygon points="21 3 10 14 6 10" stroke="currentColor" />
      <path d="M21 3L3 9l8 3.5L14.5 21 21 3z" stroke="currentColor" />
      <line stroke={accent} x1="10" x2="14.5" y1="14" y2="21" />
    </svg>
  );
};

export const Trash: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <path d="M4 6h16" stroke="currentColor" />
      <path d="M9 6V3.5h6V6" stroke="currentColor" />
      <path d="M6 6l1 14.5h10L18 6" stroke="currentColor" />
      <line stroke={accent} x1="10" x2="10" y1="10" y2="16.5" />
      <line stroke="currentColor" x1="14" x2="14" y1="10" y2="16.5" />
    </svg>
  );
};

export const Copy: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <rect height="14" stroke="currentColor" width="13" x="7" y="7" />
      <path d="M17 7V3.5H4v13.5h3" stroke={accent} />
      <line stroke="currentColor" x1="10" x2="17" y1="11" y2="11" />
      <line stroke="currentColor" x1="10" x2="15" y1="14.5" y2="14.5" />
    </svg>
  );
};

export const Download: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <line stroke={accent} x1="12" x2="12" y1="3.5" y2="15.5" />
      <polyline points="7.5 11 12 15.5 16.5 11" stroke={accent} />
      <path d="M4 16v4.5h16V16" stroke="currentColor" />
    </svg>
  );
};

export const ImagePlus: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <rect height="18" stroke="currentColor" width="18" x="3" y="3" />
      <polyline points="3 17 9 11 14 16 17 13 21 17" stroke="currentColor" />
      <circle cx="8" cy="7.5" r="1.5" stroke="currentColor" />
      <path d="M19 3v6M16 6h6" stroke={accent} />
    </svg>
  );
};

export const ImageOff: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <path d="M21 16.5V3.5H8.5" stroke="currentColor" />
      <path d="M3.5 7.5V20.5H16.5" stroke="currentColor" />
      <polyline points="3.5 17 8 12.5 11 15.5" stroke="currentColor" />
      <line stroke={accent} x1="2" x2="22" y1="2" y2="22" />
    </svg>
  );
};

export const Link: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <path d="M10 13a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 0 0-7.07-7.07l-1.41 1.41" stroke="currentColor" />
      <path d="M14 11a5 5 0 0 0-7.07 0l-2.83 2.83a5 5 0 0 0 7.07 7.07l1.41-1.41" stroke={accent} />
    </svg>
  );
};

export const Layers: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <polygon points="12 2 21 7 12 12 3 7 12 2" stroke="currentColor" />
      <polyline points="3 12 12 17 21 12" stroke={accent} />
      <polyline points="3 17 12 22 21 17" stroke="currentColor" />
    </svg>
  );
};

export const Database: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <ellipse cx="12" cy="5" rx="8" ry="3" stroke="currentColor" />
      <path d="M4 5v6c0 1.66 3.58 3 8 3s8-1.34 8-3V5" stroke="currentColor" />
      <path d="M4 11v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6" stroke={accent} />
    </svg>
  );
};

export const Settings: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="3.5" stroke={accent} />
      <path
        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
        stroke="currentColor"
      />
    </svg>
  );
};

export const FileSpreadsheet: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <path d="M14 2H5a1 1 0 0 0-1 1v18a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V8l-6-6z" stroke="currentColor" />
      <polyline points="14 2 14 8 20 8" stroke="currentColor" />
      <rect height="8" stroke={accent} width="10" x="7" y="11" />
      <line stroke={accent} x1="12" x2="12" y1="11" y2="19" />
      <line stroke={accent} x1="7" x2="17" y1="15" y2="15" />
    </svg>
  );
};

export const FileJson: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <path d="M14 2H5a1 1 0 0 0-1 1v18a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V8l-6-6z" stroke="currentColor" />
      <polyline points="14 2 14 8 20 8" stroke="currentColor" />
      <path d="M10 12c-1 0-1.5.5-1.5 1.5v.5c0 .5-.5 1-1 1 .5 0 1 .5 1 1v.5c0 1 .5 1.5 1.5 1.5" stroke={accent} />
      <path d="M14 12c1 0 1.5.5 1.5 1.5v.5c0 .5.5 1 1 1-.5 0-1 .5-1 1v.5c0 1-.5 1.5-1.5 1.5" stroke={accent} />
    </svg>
  );
};

export const LogOut: React.FC<ArchivalIconProps> = ({
  size = 20,
  monochrome = false,
  className = '',
  strokeWidth = 1.25,
  strokeLinecap = 'square',
  strokeLinejoin = 'miter',
  fill = 'none',
  ...props
}) => {
  const accent = monochrome ? 'currentColor' : ACCENT;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      className={className}
      {...props}
    >
      <path d="M9 21H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5" stroke="currentColor" />
      <polyline points="16 17 21 12 16 7" stroke={accent} />
      <line stroke={accent} x1="21" x2="9" y1="12" y2="12" />
    </svg>
  );
};
