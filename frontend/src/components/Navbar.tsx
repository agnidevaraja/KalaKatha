import React, { useEffect, useRef, useState } from 'react';
import { Sun, Moon, ChevronDown, User, Menu, CloseX } from './ArchivalIcons';
import { TraditionKey } from '../types';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAccount?: () => void;
  onOpenAbout?: () => void;
  isAboutOpen?: boolean;
  onTapLogo?: () => boolean | void;
  onTapName?: () => boolean | void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  onNavigate,
  isDark,
  onToggleTheme,
  onOpenAccount,
  onOpenAbout,
  isAboutOpen,
  onTapLogo,
  onTapName,
}) => {
  const [isTraditionsOpen, setIsTraditionsOpen] = useState(false);
  const [isPrayogaOpen, setIsPrayogaOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileTraditionsOpen, setIsMobileTraditionsOpen] = useState(false);
  const [isMobilePrayogaOpen, setIsMobilePrayogaOpen] = useState(false);
  const menuCloseTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      menuCloseTimersRef.current.forEach((timer) => window.clearTimeout(timer));
      menuCloseTimersRef.current = [];
    };
  }, []);

  const scheduleMenuClose = (closeMenu: () => void) => {
    const timer = window.setTimeout(() => {
      menuCloseTimersRef.current = menuCloseTimersRef.current.filter(
        (pendingTimer) => pendingTimer !== timer
      );
      closeMenu();
    }, 200);
    menuCloseTimersRef.current.push(timer);
  };

  const traditionLinks: { key: TraditionKey; name: string; zone: string; path: string }[] = [
    { key: 'kalamkari', name: 'Srikalahasti Kalamkari', zone: 'South', path: '/tradition/kalamkari' },
    { key: 'warli', name: 'Warli Tribal Painting', zone: 'West', path: '/tradition/warli' },
    { key: 'madhubani', name: 'Madhubani (Mithila)', zone: 'East', path: '/tradition/madhubani' },
    { key: 'gond', name: 'Gond Pardhan Art', zone: 'Central', path: '/tradition/gond' },
    { key: 'phad', name: 'Phad Scroll Painting', zone: 'North', path: '/tradition/phad' }
  ];

  return (
    <header
      className={`sticky top-0 z-50 w-full relative transition-colors duration-300 backdrop-blur-xl border-b ${
        isDark
          ? 'bg-[#0D0C0B]/90 border-[#2C2621] shadow-[0_4px_24px_rgba(0,0,0,0.7)]'
          : 'bg-[#FAF6EE]/90 border-[#E2DACD] shadow-[0_1px_8px_rgba(24,21,19,0.04)]'
      }`}
    >
      <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 h-20 flex items-center justify-between gap-4">
        {/* Left: Brand with official logo emblem and typography lockup */}
        <button
          onClick={() => onNavigate('/')}
          className="flex items-center gap-2.5 sm:gap-3.5 text-left focus:outline-none group cursor-pointer shrink-0"
          aria-label="Return to KalāKathā Home"
        >
          <div
            onClick={(e) => {
              if (onTapLogo?.() === true) {
                e.stopPropagation();
              }
            }}
            className={`relative w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden border transition-all duration-300 group-hover:scale-105 shrink-0 flex items-center justify-center p-0.5 shadow-sm ${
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
          <div
            onClick={(e) => {
              if (onTapName?.() === true) {
                e.stopPropagation();
              }
            }}
            className="flex flex-col"
          >
            <div className="flex items-baseline gap-1.5">
              <span
                className={`font-serif text-2xl sm:text-3xl font-normal tracking-tight transition-colors ${
                  isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
                }`}
              >
                KalāKathā
              </span>
              <span
                className={`inline-block w-2 h-2 rounded-full mb-1 transition-transform group-hover:scale-125 shrink-0 ${
                  isDark ? 'bg-[#EBB146] shadow-[0_0_8px_#EBB146]' : 'bg-[#B33925]'
                }`}
              />
            </div>
            <span
              className={`hidden sm:block text-[11px] tracking-wide -mt-0.5 ${
                isDark ? 'text-[#EDE5D8]/70' : 'text-[#181513]/70'
              }`}
            >
              Indigenous Indian Art as Living Identity
            </span>
          </div>
        </button>

        {/* Right: Sequence: 1. HOME, 2. TRADITIONS ▾, 3. PRAYOGA ▾, 4. PARALLEL CANVASES, 5. VERIFIED ARCHIVES + Theme/Account */}
        <div className="flex items-center gap-3 sm:gap-6 lg:gap-8">
          <nav className="hidden lg:flex items-center gap-4 sm:gap-6 lg:gap-8 shrink-0 relative z-50">
            {/* 1. HOME */}
            <button
              onClick={() => onNavigate('/')}
              className={`text-xs uppercase tracking-widest font-semibold transition-colors pb-1 border-b-2 text-stone-800 dark:text-stone-100 hover:text-[#B33925] dark:hover:text-[#EBB146] cursor-pointer ${
                currentPath === '/'
                  ? isDark
                    ? 'border-[#EBB146] text-[#FAF6EE]'
                    : 'border-[#B33925] text-[#181513]'
                  : 'border-transparent opacity-85 hover:opacity-100'
              }`}
            >
              Home
            </button>

            {/* 2. TRADITIONS ▾ */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsTraditionsOpen(!isTraditionsOpen);
                  setIsPrayogaOpen(false);
                }}
                onBlur={() => scheduleMenuClose(() => setIsTraditionsOpen(false))}
                className={`text-xs uppercase tracking-widest font-semibold transition-colors pb-1 flex items-center gap-1 border-b-2 text-stone-800 dark:text-stone-100 hover:text-[#B33925] dark:hover:text-[#EBB146] cursor-pointer ${
                  currentPath.startsWith('/tradition')
                    ? isDark
                      ? 'border-[#EBB146] text-[#FAF6EE]'
                      : 'border-[#B33925] text-[#181513]'
                    : 'border-transparent opacity-85 hover:opacity-100'
                }`}
                aria-expanded={isTraditionsOpen}
              >
                <span>Traditions</span>
                <ChevronDown size={14} className={`transition-transform duration-200 ${isTraditionsOpen ? 'rotate-180' : ''}`} />
              </button>

              {isTraditionsOpen && (
                <div
                  className={`absolute top-full left-0 mt-2 w-64 h-auto rounded-xl border p-2 shadow-xl backdrop-blur-xl z-50 animate-fade-in ${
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
                          : 'text-stone-800 dark:text-stone-100 hover:text-[#B33925] dark:hover:text-[#EBB146] hover:bg-current/10'
                      }`}
                    >
                      <span>{t.name}</span>
                      <span className="text-[10px] uppercase opacity-60">{t.zone}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 3. PRAYOGA ▾ */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsPrayogaOpen(!isPrayogaOpen);
                  setIsTraditionsOpen(false);
                }}
                onBlur={() => scheduleMenuClose(() => setIsPrayogaOpen(false))}
                className={`text-xs uppercase tracking-widest font-semibold transition-colors pb-1 flex items-center gap-1 border-b-2 text-stone-800 dark:text-stone-100 hover:text-[#B33925] dark:hover:text-[#EBB146] cursor-pointer ${
                  currentPath.startsWith('/lineage') ||
                  currentPath.startsWith('/prayoga') ||
                  currentPath === '/hall-of-perspectives' ||
                  currentPath === '/magazines'
                    ? isDark
                      ? 'border-[#EBB146] text-[#FAF6EE]'
                      : 'border-[#B33925] text-[#181513]'
                    : 'border-transparent opacity-85 hover:opacity-100'
                }`}
                aria-expanded={isPrayogaOpen}
              >
                <span>Prayoga</span>
                <ChevronDown size={14} className={`transition-transform duration-200 ${isPrayogaOpen ? 'rotate-180' : ''}`} />
              </button>

              {isPrayogaOpen && (
                <div
                  className={`absolute top-full left-0 mt-2 w-64 h-auto rounded-xl border p-2 shadow-xl backdrop-blur-xl z-50 animate-fade-in ${
                    isDark
                      ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]'
                      : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
                  }`}
                >
                  <div className="px-3 py-1.5 text-[10px] uppercase font-bold tracking-wider text-current/50 border-b border-current/10 mb-1">
                    Praxis &amp; Creative Studios
                  </div>
                  <button
                    onClick={() => {
                      onNavigate('/lineage');
                      setIsPrayogaOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                      currentPath === '/lineage' || currentPath.startsWith('/lineage')
                        ? isDark
                          ? 'bg-[#EBB146]/15 text-[#EBB146] font-semibold'
                          : 'bg-[#B33925]/10 text-[#B33925] font-semibold'
                        : 'text-stone-800 dark:text-stone-100 hover:text-[#B33925] dark:hover:text-[#EBB146] hover:bg-current/10'
                    }`}
                  >
                    <span>Hall of Living Lineage</span>
                  </button>

                  <button
                    onClick={() => {
                      onNavigate('/prayoga/perspectives');
                      setIsPrayogaOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                      currentPath === '/prayoga/perspectives' || currentPath === '/hall-of-perspectives'
                        ? isDark
                          ? 'bg-[#EBB146]/15 text-[#EBB146] font-semibold'
                          : 'bg-[#B33925]/10 text-[#B33925] font-semibold'
                        : 'text-stone-800 dark:text-stone-100 hover:text-[#B33925] dark:hover:text-[#EBB146] hover:bg-current/10'
                    }`}
                  >
                    <span>Hall of Living Perspectives</span>
                  </button>

                  <button
                    onClick={() => {
                      onNavigate('/prayoga/rasayana');
                      setIsPrayogaOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                      currentPath === '/prayoga/rasayana'
                        ? isDark
                          ? 'bg-[#EBB146]/15 text-[#EBB146] font-semibold'
                          : 'bg-[#B33925]/10 text-[#B33925] font-semibold'
                        : 'text-stone-800 dark:text-stone-100 hover:text-[#B33925] dark:hover:text-[#EBB146] hover:bg-current/10'
                    }`}
                  >
                    <span>Rasāyana Studio</span>
                  </button>

                  <button
                    onClick={() => {
                      onNavigate('/magazines');
                      setIsPrayogaOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                      currentPath === '/magazines'
                        ? isDark
                          ? 'bg-[#EBB146]/15 text-[#EBB146] font-semibold'
                          : 'bg-[#B33925]/10 text-[#B33925] font-semibold'
                        : 'text-stone-800 dark:text-stone-100 hover:text-[#B33925] dark:hover:text-[#EBB146] hover:bg-current/10'
                    }`}
                  >
                    <span>Magazines</span>
                  </button>
                </div>
              )}
            </div>

            {/* 4. PARALLEL CANVASES */}
            <button
              onClick={() => onNavigate('/parallel-canvases')}
              className={`text-xs uppercase tracking-widest font-semibold transition-colors pb-1 border-b-2 text-stone-800 dark:text-stone-100 hover:text-[#B33925] dark:hover:text-[#EBB146] cursor-pointer flex items-center gap-1.5 ${
                currentPath === '/parallel-canvases'
                  ? isDark
                    ? 'border-[#EBB146] text-[#FAF6EE]'
                    : 'border-[#B33925] text-[#181513]'
                  : 'border-transparent opacity-85 hover:opacity-100'
              }`}
              title="Parallel Canvases (Comparative Studies)"
            >
              <span>Parallel Canvases</span>
            </button>

            {/* 5. VERIFIED ARCHIVES */}
            <button
              onClick={() => onNavigate('/archives')}
              className={`text-xs uppercase tracking-widest font-semibold transition-colors pb-1 border-b-2 text-stone-800 dark:text-stone-100 hover:text-[#B33925] dark:hover:text-[#EBB146] cursor-pointer ${
                currentPath === '/archives'
                  ? isDark
                    ? 'border-[#EBB146] text-[#FAF6EE]'
                    : 'border-[#B33925] text-[#181513]'
                  : 'border-transparent opacity-85 hover:opacity-100'
              }`}
            >
              Verified Archives
            </button>

            {/* 6. ABOUT */}
            <button
              onClick={onOpenAbout}
              className={`text-xs uppercase tracking-widest font-semibold transition-colors pb-1 border-b-2 text-stone-800 dark:text-stone-100 hover:text-[#B33925] dark:hover:text-[#EBB146] cursor-pointer ${
                isAboutOpen
                  ? isDark
                    ? 'border-[#EBB146] text-[#FAF6EE]'
                    : 'border-[#B33925] text-[#181513]'
                  : 'border-transparent opacity-85 hover:opacity-100'
              }`}
            >
              About
            </button>
          </nav>

          {/* Theme Toggle Icon Button */}
          <button
            onClick={onToggleTheme}
            type="button"
            className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-200 shrink-0 ${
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
              className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-200 cursor-pointer shrink-0 ${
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

          {/* Mobile & Tablet Hamburger Menu Button (under 1024px) */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            type="button"
            className={`lg:hidden w-10 h-10 rounded-full flex items-center justify-center border transition-all duration-200 cursor-pointer shrink-0 ${
              isDark
                ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8] hover:bg-[#221F1C] hover:border-[#EBB146]/50'
                : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#181513] hover:bg-[#EAE2D4]'
            }`}
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
            title={isMobileMenuOpen ? 'Close menu' : 'Open navigation menu'}
          >
            {isMobileMenuOpen ? <CloseX size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Slide-Down Menu (screens < 1024px) */}
      {isMobileMenuOpen && (
        <div
          className={`lg:hidden border-t px-4 sm:px-6 md:px-8 py-4 max-h-[calc(100vh-5rem)] overflow-y-auto animate-fade-in ${
            isDark
              ? 'bg-[#0D0C0B]/98 border-[#2C2621] text-[#EDE5D8]'
              : 'bg-[#FAF6EE]/98 border-[#E2DACD] text-[#181513]'
          }`}
        >
          <div className="flex flex-col space-y-2">
            {/* 1. HOME */}
            <button
              onClick={() => {
                onNavigate('/');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                currentPath === '/'
                  ? isDark
                    ? 'bg-[#EBB146]/15 text-[#EBB146]'
                    : 'bg-[#B33925]/10 text-[#B33925]'
                  : 'hover:bg-current/10'
              }`}
            >
              Home
            </button>

            {/* 2. TRADITIONS */}
            <div>
              <button
                onClick={() => setIsMobileTraditionsOpen(!isMobileTraditionsOpen)}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold uppercase tracking-wider transition-colors flex items-center justify-between cursor-pointer ${
                  currentPath.startsWith('/tradition')
                    ? isDark
                      ? 'bg-[#EBB146]/15 text-[#EBB146]'
                      : 'bg-[#B33925]/10 text-[#B33925]'
                    : 'hover:bg-current/10'
                }`}
              >
                <span>Traditions</span>
                <ChevronDown
                  size={16}
                  className={`transition-transform duration-200 ${
                    isMobileTraditionsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isMobileTraditionsOpen && (
                <div className="pl-4 pr-1 py-1 space-y-1 mt-1 border-l-2 border-current/15 ml-3">
                  {traditionLinks.map((t) => (
                    <button
                      key={`mob-${t.key}`}
                      onClick={() => {
                        onNavigate(t.path);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                        currentPath === t.path
                          ? isDark
                            ? 'bg-[#EBB146]/20 text-[#EBB146] font-semibold'
                            : 'bg-[#B33925]/15 text-[#B33925] font-semibold'
                          : 'hover:bg-current/10 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <span>{t.name}</span>
                      <span className="text-[10px] uppercase opacity-60 font-mono">{t.zone}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 3. PRAYOGA */}
            <div>
              <button
                onClick={() => setIsMobilePrayogaOpen(!isMobilePrayogaOpen)}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold uppercase tracking-wider transition-colors flex items-center justify-between cursor-pointer ${
                  currentPath.startsWith('/lineage') ||
                  currentPath.startsWith('/prayoga') ||
                  currentPath === '/hall-of-perspectives' ||
                  currentPath === '/magazines'
                    ? isDark
                      ? 'bg-[#EBB146]/15 text-[#EBB146]'
                      : 'bg-[#B33925]/10 text-[#B33925]'
                    : 'hover:bg-current/10'
                }`}
              >
                <span>Prayoga</span>
                <ChevronDown
                  size={16}
                  className={`transition-transform duration-200 ${
                    isMobilePrayogaOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isMobilePrayogaOpen && (
                <div className="pl-4 pr-1 py-1 space-y-1 mt-1 border-l-2 border-current/15 ml-3">
                  <button
                    onClick={() => {
                      onNavigate('/lineage');
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      currentPath === '/lineage' || currentPath.startsWith('/lineage')
                        ? isDark
                          ? 'bg-[#EBB146]/20 text-[#EBB146] font-semibold'
                          : 'bg-[#B33925]/15 text-[#B33925] font-semibold'
                        : 'hover:bg-current/10 opacity-80 hover:opacity-100'
                    }`}
                  >
                    Hall of Living Lineage
                  </button>
                  <button
                    onClick={() => {
                      onNavigate('/prayoga/perspectives');
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      currentPath === '/prayoga/perspectives' || currentPath === '/hall-of-perspectives'
                        ? isDark
                          ? 'bg-[#EBB146]/20 text-[#EBB146] font-semibold'
                          : 'bg-[#B33925]/15 text-[#B33925] font-semibold'
                        : 'hover:bg-current/10 opacity-80 hover:opacity-100'
                    }`}
                  >
                    Hall of Living Perspectives
                  </button>
                  <button
                    onClick={() => {
                      onNavigate('/prayoga/rasayana');
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      currentPath === '/prayoga/rasayana'
                        ? isDark
                          ? 'bg-[#EBB146]/20 text-[#EBB146] font-semibold'
                          : 'bg-[#B33925]/15 text-[#B33925] font-semibold'
                        : 'hover:bg-current/10 opacity-80 hover:opacity-100'
                    }`}
                  >
                    Rasāyana Studio
                  </button>
                  <button
                    onClick={() => {
                      onNavigate('/magazines');
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      currentPath === '/magazines'
                        ? isDark
                          ? 'bg-[#EBB146]/20 text-[#EBB146] font-semibold'
                          : 'bg-[#B33925]/15 text-[#B33925] font-semibold'
                        : 'hover:bg-current/10 opacity-80 hover:opacity-100'
                    }`}
                  >
                    Magazines
                  </button>
                </div>
              )}
            </div>

            {/* 4. PARALLEL CANVASES */}
            <button
              onClick={() => {
                onNavigate('/parallel-canvases');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                currentPath === '/parallel-canvases'
                  ? isDark
                    ? 'bg-[#EBB146]/15 text-[#EBB146]'
                    : 'bg-[#B33925]/10 text-[#B33925]'
                  : 'hover:bg-current/10'
              }`}
            >
              Parallel Canvases
            </button>

            {/* 5. VERIFIED ARCHIVES */}
            <button
              onClick={() => {
                onNavigate('/archives');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                currentPath === '/archives'
                  ? isDark
                    ? 'bg-[#EBB146]/15 text-[#EBB146]'
                    : 'bg-[#B33925]/10 text-[#B33925]'
                  : 'hover:bg-current/10'
              }`}
            >
              Verified Archives
            </button>

            {/* 6. ABOUT */}
            <button
              onClick={() => {
                onOpenAbout?.();
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                isAboutOpen
                  ? isDark
                    ? 'bg-[#EBB146]/15 text-[#EBB146]'
                    : 'bg-[#B33925]/10 text-[#B33925]'
                  : 'hover:bg-current/10'
              }`}
            >
              About
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
