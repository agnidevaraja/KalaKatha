import React from 'react';
import { TraditionKey } from '../types';

export type MagazineTheme = 'parchment-terracotta' | 'kohl-mustard';

/**
 * Full-bleed decorative border bridging the five living traditions for Front & Back covers.
 */
export const CoverHeritageBorderSvg: React.FC<{
  variant?: 'front' | 'back';
  theme?: MagazineTheme;
}> = ({ variant = 'front', theme = 'parchment-terracotta' }) => {
  const isKohl = theme === 'kohl-mustard';
  const primary = isKohl ? '#EBB146' : '#B33925';
  const secondary = isKohl ? '#B33925' : '#8B5E3C';
  const watermarkStroke = isKohl ? '#EBB146' : '#8B5E3C';

  return (
    <svg
      viewBox="0 0 210 297"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* Outer archival frame */}
      <rect
        x="8"
        y="8"
        width="194"
        height="281"
        fill="none"
        stroke={primary}
        strokeWidth="0.6"
        opacity="0.7"
      />
      <rect
        x="11.5"
        y="11.5"
        width="187"
        height="274"
        fill="none"
        stroke={secondary}
        strokeWidth="0.35"
        opacity="0.65"
      />

      {/* Saw-tooth Warli harni corner accents */}
      <g stroke={primary} strokeWidth="0.45" fill="none" opacity="0.75">
        <path d="M 11.5 17.5 L 15 17.5 L 17.5 15 L 17.5 11.5" />
        <circle cx="13.8" cy="13.8" r="1.1" fill={primary} />
        <path d="M 198.5 17.5 L 195 17.5 L 192.5 15 L 192.5 11.5" />
        <circle cx="196.2" cy="13.8" r="1.1" fill={primary} />
        <path d="M 11.5 279.5 L 15 279.5 L 17.5 282 L 17.5 285.5" />
        <circle cx="13.8" cy="283.2" r="1.1" fill={primary} />
        <path d="M 198.5 279.5 L 195 279.5 L 192.5 282 L 192.5 285.5" />
        <circle cx="196.2" cy="283.2" r="1.1" fill={primary} />
      </g>

      {/* Subtle top & bottom repeating Creeper / Saw-tooth border band */}
      {variant === 'front' && (
        <g opacity={isKohl ? '0.4' : '0.32'} stroke={secondary} strokeWidth="0.35" fill="none">
          {Array.from({ length: 24 }).map((_, i) => {
            const x = 28 + i * 6.5;
            return (
              <g key={`top-${i}`}>
                <polygon points={`${x},11.5 ${x + 3.25},8.8 ${x + 6.5},11.5`} />
                <circle cx={x + 3.25} cy={287.2} r="0.7" fill={primary} stroke="none" />
              </g>
            );
          })}
        </g>
      )}

      {/* Faint background watermark geometry behind masthead (front cover only) */}
      {variant === 'front' && (
        <g opacity={isKohl ? '0.12' : '0.08'} stroke={watermarkStroke} fill="none" strokeWidth="0.45">
          <circle cx="105" cy="148" r="68" strokeDasharray="1.8 1.8" />
          <circle cx="105" cy="148" r="56" />
          <circle cx="105" cy="148" r="44" strokeDasharray="0.9 1.6" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <path
              key={deg}
              d="M 105 92 Q 113 106 105 120 Q 97 106 105 92 Z"
              transform={`rotate(${deg} 105 148)`}
            />
          ))}
        </g>
      )}
    </svg>
  );
};

/**
 * Split Swatch Test Circle: clean circular test well divided vertically into two blank semicircles
 */
export const SplitTestCircleSvg: React.FC = () => (
  <svg viewBox="0 0 36 36" className="w-[10.5mm] h-[10.5mm] shrink-0" aria-hidden="true">
    <circle cx="18" cy="18" r="16" fill="#FFFFFF" stroke="#181513" strokeWidth="1.35" />
    <line x1="18" y1="2" x2="18" y2="34" stroke="#181513" strokeWidth="1.05" />
  </svg>
);

/**
 * 3-Step Motif Drill miniature step diagrams (15 crisp diagrams total, 3 per tradition)
 */
export const MotifDrillSvg: React.FC<{ traditionKey: TraditionKey; step: 1 | 2 | 3 }> = ({
  traditionKey,
  step,
}) => {
  const stroke = '#181513';
  const accent = '#B33925';

  if (traditionKey === 'warli') {
    return (
      <svg viewBox="0 0 80 58" className="w-full h-full" aria-hidden="true">
        <polygon points="32,18 48,18 40,30" fill="none" stroke={stroke} strokeWidth="1.4" />
        <polygon points="40,30 32,42 48,42" fill="none" stroke={stroke} strokeWidth="1.4" />
        {step >= 2 && (
          <>
            <circle cx="40" cy="10" r="4" fill={stroke} />
            <circle cx="44.5" cy="9.5" r="1.8" fill="none" stroke={accent} strokeWidth="1.1" />
            <line x1="40" y1="14" x2="40" y2="18" stroke={stroke} strokeWidth="1.3" />
          </>
        )}
        {step === 3 && (
          <>
            <polyline points="32,19 23,23 19,17" fill="none" stroke={accent} strokeWidth="1.3" />
            <polyline points="48,19 57,23 61,17" fill="none" stroke={accent} strokeWidth="1.3" />
            <polyline points="36,42 33,51 29,52" fill="none" stroke={accent} strokeWidth="1.3" />
            <polyline points="44,42 47,51 51,52" fill="none" stroke={accent} strokeWidth="1.3" />
          </>
        )}
      </svg>
    );
  }

  if (traditionKey === 'kalamkari') {
    return (
      <svg viewBox="0 0 80 58" className="w-full h-full" aria-hidden="true">
        <path d="M 40 16 C 24 20, 22 40, 40 46 C 58 40, 56 20, 40 16 Z" fill="none" stroke={stroke} strokeWidth="1.3" />
        <polyline points="35,45 33,51 39,47 40,52 41,47 47,51 45,45" fill="none" stroke={stroke} strokeWidth="1.1" />
        <path d="M 40 16 Q 43 8 54 6" fill="none" stroke={stroke} strokeWidth="1.1" />
        {step >= 2 && (
          <>
            <path d="M 40 21 C 32 24, 32 36, 40 40 C 48 36, 48 24, 40 21 Z" fill="none" stroke={accent} strokeWidth="1" />
            <circle cx="38" cy="29" r="1.4" fill={accent} />
            <circle cx="42" cy="29" r="1.4" fill={accent} />
            <circle cx="40" cy="34" r="1.4" fill={accent} />
          </>
        )}
        {step === 3 && (
          <>
            <path d="M 28 18 C 20 14, 16 18, 22 24" fill="none" stroke={accent} strokeWidth="1.1" />
            <circle cx="58" cy="18" r="5" fill="none" stroke={accent} strokeWidth="1.1" />
            <circle cx="58" cy="18" r="1.5" fill={accent} />
          </>
        )}
      </svg>
    );
  }

  if (traditionKey === 'madhubani') {
    return (
      <svg viewBox="0 0 80 58" className="w-full h-full" aria-hidden="true">
        <path d="M 14 29 C 24 14, 46 14, 58 29 L 70 20 L 67 29 L 70 38 L 58 29 C 46 44, 24 44, 14 29 Z" fill="none" stroke={stroke} strokeWidth="1.4" />
        <path d="M 18 29 C 26 18, 44 18, 54 29 C 44 40, 26 40, 18 29 Z" fill="none" stroke={stroke} strokeWidth="0.9" />
        {step >= 2 && (
          <>
            <circle cx="25" cy="27" r="2.2" fill="none" stroke={accent} strokeWidth="1.1" />
            <path d="M 31 20 Q 35 29 31 38" fill="none" stroke={accent} strokeWidth="1.1" />
            <path d="M 43 20 Q 46 29 43 38" fill="none" stroke={accent} strokeWidth="1.1" />
          </>
        )}
        {step === 3 && (
          <g stroke={accent} strokeWidth="0.8">
            <line x1="34" y1="21" x2="32" y2="37" />
            <line x1="37" y1="20" x2="35" y2="38" />
            <line x1="40" y1="21" x2="38" y2="37" />
            <path d="M 47 24 Q 51 29 47 34" fill="none" />
          </g>
        )}
      </svg>
    );
  }

  if (traditionKey === 'gond') {
    return (
      <svg viewBox="0 0 80 58" className="w-full h-full" aria-hidden="true">
        <path d="M 14 44 C 20 20, 40 10, 66 14 C 58 36, 40 48, 14 44 Z" fill="none" stroke={stroke} strokeWidth="1.3" />
        <path d="M 14 44 Q 38 30 66 14" fill="none" stroke={stroke} strokeWidth="1.1" />
        {step >= 2 && (
          <g stroke={stroke} strokeWidth="0.9">
            <line x1="28" y1="36" x2="26" y2="23" />
            <line x1="42" y1="28" x2="40" y2="16" />
            <line x1="34" y1="33" x2="48" y2="38" />
            <line x1="48" y1="25" x2="56" y2="28" />
          </g>
        )}
        {step === 3 && (
          <g fill={accent} stroke={accent}>
            <circle cx="22" cy="31" r="1.1" stroke="none" />
            <circle cx="24" cy="35" r="1.1" stroke="none" />
            <circle cx="34" cy="24" r="1.1" stroke="none" />
            <circle cx="37" cy="21" r="1.1" stroke="none" />
            <line x1="34" y1="38" x2="40" y2="36" strokeWidth="1" />
            <line x1="42" y1="33" x2="48" y2="31" strokeWidth="1" />
          </g>
        )}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 80 58" className="w-full h-full" aria-hidden="true">
      {step === 1 && (
        <g stroke={stroke} strokeWidth="1.3" fill="none">
          <line x1="20" y1="26" x2="20" y2="50" />
          <line x1="60" y1="26" x2="60" y2="50" />
          <path d="M 20 26 Q 27 18 33 24 Q 40 14 47 24 Q 53 18 60 26" />
          <circle cx="40" cy="11" r="2" fill={accent} stroke="none" />
        </g>
      )}
      {step === 2 && (
        <g stroke={stroke} strokeWidth="1.2" fill="none">
          <line x1="10" y1="16" x2="70" y2="16" />
          <line x1="10" y1="42" x2="70" y2="42" />
          <path d="M 10 29 Q 25 20 40 29 T 70 29" stroke={accent} />
        </g>
      )}
      {step === 3 && (
        <g stroke={stroke} strokeWidth="1.15" fill="none">
          <line x1="10" y1="15" x2="70" y2="15" strokeWidth="1.5" />
          <line x1="10" y1="43" x2="70" y2="43" strokeWidth="1.5" />
          <path d="M 10 29 Q 25 20 40 29 T 70 29" />
          <circle cx="25" cy="24" r="3" stroke={accent} />
          <circle cx="55" cy="34" r="3" stroke={accent} />
          <path d="M 38 24 C 35 19, 41 17, 43 22" stroke={accent} />
        </g>
      )}
    </svg>
  );
};
