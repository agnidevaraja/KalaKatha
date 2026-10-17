import React, { useState } from 'react';
import { Sun, Moon, ChevronDown, User } from 'lucide-react';
import { TraditionKey } from '../types';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAccount?: () => void;
  onTapLogo?: () => void;
  onTapName?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  onNavigate,
  isDark,
  onToggleTheme,
  onOpenAccount,
  onTapLogo,
  onTapName,
}) => {
  const [isTraditionsOpen, setIsTraditionsOpen] = useState(false);

  const traditionLinks: { key: TraditionKey; name: string; zone: string; path: string }[] = [
    { key: 'kalamkari', name: 'Srikalahasti Kalamkari', zone: 'South', path: '/tradition/kalamkari' },
    { key: 'warli', name: 'Warli Tribal Painting', zone: 'West', path: '/tradition/warli' },
    { key: 'madhubani', name: 'Madhubani (Mithila)', zone: 'East', path: '/tradition/madhubani' },
    { key: 'gond', name: 'Gond Pardhan Art', zone: 'Central', path: '/tradition/gond' },
    { key: 'phad', name: 'Phad Scroll Painting', zone: 'North', path: '/tradition/phad' }
  ];

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-colors duration-300 backdrop-blur-xl border-b ${
        isDark
          ? 'bg-[#0D0C0B]/90 border-[#2C2621] shadow-[0_4px_24px_rgba(0,0,0,0.7)]'
          : 'bg-[#FAF6EE]/90 border-[#E2DACD] shadow-[0_1px_8px_rgba(24,21,19,0.04)]'
      }`}
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 h-20 flex items-center justify-between">
        {/* Left: Brand with official logo emblem and typography lockup */}
        <button
          onClick={() => onNavigate('/')}
          className="flex items-center gap-3.5 text-left focus:outline-none group cursor-pointer"
          aria-label="Return to KalāKathā Home"
        >
          <div
            onClick={(e) => {
              if (onTapLogo) {
                onTapLogo();
              }
            }}
            className={`relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl overflow-hidden border transition-all duration-300 group-hover:scale-105 shrink-0 flex items-center justify-center p-0.5 shadow-sm ${
              isDark
                ? 'bg-[#FAF6EE] border-[#EBB146]/50 shadow-[0_0_12px_rgba(235,177,70,0.18)]'
                : 'bg-[#FAF6EE] border-[#E0D7C7] hover:border-[#B33925]/40'
            }`}
          >
            <img
              src="/logo.png"
              alt="KalāKathā Logo"
              className="w-full h-full object-contain rounded-lg"
            />
          </div>
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1.5">
              <span
                onClick={(e) => {
                  if (onTapName) {
                    onTapName();
                  }
                }}
                className={`font-serif text-2xl sm:text-3xl font-normal tracking-tight transition-colors ${
                  isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
                }`}
              >
                KalāKathā
              </span>
              <span
                className={`inline-block w-2 h-2 rounded-full mb-1 transition-transform group-hover:scale-125 ${
                  isDark ? 'bg-[#EBB146] shadow-[0_0_8px_#EBB146]' : 'bg-[#B33925]'
                }`}
              />
            </div>
            <span
              className={`text-[11px] tracking-wide -mt-0.5 ${
                isDark ? 'text-[#EDE5D8]/70' : 'text-[#181513]/70'
              }`}
            >
              Indigenous Indian Art as Living Identity
            </span>
          </div>
        </button>

        {/* Right: Home, Traditions dropdown, and ☀️ / 🌙 theme toggle */}
        <div className="flex items-center gap-6 sm:gap-8">
          <nav className="flex items-center gap-6 sm:gap-8">
            <button
              onClick={() => onNavigate('/')}
              className={`text-xs uppercase tracking-widest font-semibold transition-colors pb-1 border-b-2 ${
                currentPath === '/'
                  ? isDark
                    ? 'border-[#EBB146] text-[#FAF6EE]'
                    : 'border-[#B33925] text-[#181513]'
                  : 'border-transparent text-current/75 hover:text-current'
              }`}
            >
              Home
            </button>

            {/* Traditions Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsTraditionsOpen(!isTraditionsOpen)}
                onBlur={() => setTimeout(() => setIsTraditionsOpen(false), 200)}
                className={`text-xs uppercase tracking-widest font-semibold transition-colors pb-1 flex items-center gap-1 border-b-2 cursor-pointer ${
                  currentPath.startsWith('/tradition')
                    ? isDark
                      ? 'border-[#EBB146] text-[#FAF6EE]'
                      : 'border-[#B33925] text-[#181513]'
                    : 'border-transparent text-current/75 hover:text-current'
                }`}
                aria-expanded={isTraditionsOpen}
              >
                <span>Traditions</span>
                <ChevronDown size={14} className={`transition-transform duration-200 ${isTraditionsOpen ? 'rotate-180' : ''}`} />
              </button>

              {isTraditionsOpen && (
                <div
                  className={`absolute right-0 mt-3 w-64 rounded-xl border p-2 shadow-2xl backdrop-blur-xl z-50 animate-fade-in ${
                    isDark
                      ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]'
                      : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
                  }`}
                >
                  <div className="px-3 py-1.5 text-[10px] uppercase font-bold tracking-wider text-current/50 border-b border-current/10 mb-1">
                    5 Regional Lineages
                  </div>
                  {traditionLinks.map((t) => (
                    <button
                      key={t.key}
                      onClick={() => {
                        onNavigate(t.path);
                        setIsTraditionsOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                        currentPath === t.path
                          ? isDark
                            ? 'bg-[#EBB146]/15 text-[#EBB146] font-semibold'
                            : 'bg-[#B33925]/10 text-[#B33925] font-semibold'
                          : 'hover:bg-current/10'
                      }`}
                    >
                      <span>{t.name}</span>
                      <span className="text-[10px] uppercase opacity-60">{t.zone}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Verified Archives Link */}
            <button
              onClick={() => onNavigate('/archives')}
              className={`text-xs uppercase tracking-widest font-semibold transition-colors pb-1 border-b-2 cursor-pointer ${
                currentPath === '/archives'
                  ? isDark
                    ? 'border-[#EBB146] text-[#FAF6EE]'
                    : 'border-[#B33925] text-[#181513]'
                  : 'border-transparent text-current/75 hover:text-current'
              }`}
            >
              Verified Archives
            </button>
          </nav>

          {/* Theme Toggle Icon Button */}
          <button
            onClick={onToggleTheme}
            type="button"
            className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-200 ${
              isDark
                ? 'bg-[#181614] border-[#2C2621] text-[#EBB146] hover:bg-[#221F1C] hover:border-[#EBB146]/50 shadow-[0_0_12px_rgba(235,177,70,0.2)]'
                : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#B33925] hover:bg-[#EAE2D4]'
            }`}
            aria-label={isDark ? 'Switch to Parchment Light Mode' : 'Switch to Sanctum Dark Mode'}
            title={isDark ? 'Switch to Parchment Light Mode' : 'Switch to Sanctum Dark Mode'}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Account Icon Button */}
          {onOpenAccount && (
            <button
              onClick={onOpenAccount}
              type="button"
              className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-200 cursor-pointer ${
                isDark
                  ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8] hover:bg-[#221F1C] hover:border-[#EBB146]/50'
                  : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#181513] hover:bg-[#EAE2D4]'
              }`}
              aria-label="Open account profile"
              title="Account"
            >
              <User size={18} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
