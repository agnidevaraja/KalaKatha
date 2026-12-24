import React, { useEffect, useRef, useState } from 'react';
import { Sun, Moon, ChevronDown, User, Menu, CloseX, DeepamAI } from './ArchivalIcons';
import { ART_ORDER } from '../data/artTheme';
import { TraditionKey } from '../types';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenAccount?: () => void;
  onOpenAbout?: () => void;
  isAboutOpen?: boolean;
  onToggleAskAi: () => void;
  isAskAiOpen: boolean;
  onTapLogo?: () => boolean | void;
  onTapName?: () => boolean | void;
}

interface MenuLink {
  label: string;
  hint: string;
  path: string;
  isActive: (currentPath: string) => boolean;
}

interface MenuGroup {
  id: string;
  label: string;
  links: MenuLink[];
}

const ART_NAMES: Record<TraditionKey, { name: string; zone: string }> = {
  warli: { name: 'Warli Tribal Painting', zone: 'West' },
  madhubani: { name: 'Madhubani (Mithila)', zone: 'East' },
  gond: { name: 'Gond Pardhan Art', zone: 'Central' },
  kalamkari: { name: 'Srikalahasti Kalamkari', zone: 'South' },
  phad: { name: 'Phad Scroll Painting', zone: 'North' },
};

const MENU_GROUPS: MenuGroup[] = [
  {
    id: 'arts',
    label: 'The five arts',
    links: ART_ORDER.map((key) => ({
      label: ART_NAMES[key].name,
      hint: ART_NAMES[key].zone,
      path: `/tradition/${key}`,
      isActive: (p) => p.toLowerCase() === `/tradition/${key}`,
    })),
  },
  {
    id: 'try',
    label: 'Things to try',
    links: [
      {
        label: 'Rasāyana Studio',
        hint: 'Mix a paint',
        path: '/prayoga/rasayana',
        isActive: (p) => p === '/prayoga/rasayana' || p === '/rasayana',
      },
      {
        label: 'Parallel Canvases',
        hint: 'Compare two arts',
        path: '/parallel-canvases',
        isActive: (p) => p === '/parallel-canvases' || p === '/parallel',
      },
    ],
  },
  {
    id: 'community',
    label: 'Community',
    links: [
      {
        label: 'Hall of Living Lineage',
        hint: 'Artworks people made',
        path: '/lineage',
        isActive: (p) => p.startsWith('/lineage'),
      },
      {
        label: 'Hall of Living Perspectives',
        hint: 'Stories people told',
        path: '/prayoga/perspectives',
        isActive: (p) => p.startsWith('/prayoga/perspectives') || p === '/hall-of-perspectives',
      },
      {
        label: 'Verified Archives',
        hint: 'Artists and organisations',
        path: '/archives',
        isActive: (p) => p === '/archives' || p === '/archive',
      },
    ],
  },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  onNavigate,
  isDark,
  onToggleTheme,
  onOpenAccount,
  onOpenAbout,
  isAboutOpen,
  onToggleAskAi,
  isAskAiOpen,
  onTapLogo,
  onTapName,
}) => {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  // Close menus when the person clicks elsewhere or presses Escape
  useEffect(() => {
    if (!openMenu && !isMobileMenuOpen) return;
    const closeAll = () => {
      setOpenMenu(null);
      setIsMobileMenuOpen(false);
    };
    const handlePointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) closeAll();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAll();
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu, isMobileMenuOpen]);

  const closeMenus = () => {
    setOpenMenu(null);
    setIsMobileMenuOpen(false);
  };
  const goTo = (path: string) => {
    closeMenus();
    onNavigate(path);
  };

  const topLink = (active: boolean) =>
    `min-h-11 text-[15px] font-semibold whitespace-nowrap transition-colors flex items-center gap-1 border-b-2 cursor-pointer ${
      isDark ? 'text-[#EDE5D8] hover:text-[#EBB146]' : 'text-[#181513] hover:text-[#B33925]'
    } ${active ? (isDark ? 'border-[#EBB146]' : 'border-[#B33925]') : 'border-transparent'}`;
  const itemTone = (active: boolean) =>
    active
      ? isDark
        ? 'bg-[#EBB146]/15 text-[#EBB146]'
        : 'bg-[#B33925]/10 text-[#B33925]'
      : isDark
      ? 'hover:bg-[#EDE5D8]/8 hover:text-[#EBB146]'
      : 'hover:bg-[#181513]/5 hover:text-[#B33925]';
  const roundButton = `w-11 h-11 rounded-full flex items-center justify-center border transition-colors shrink-0 cursor-pointer ${
    isDark
      ? 'bg-[#181614] border-[#2C2621] text-[#EBB146] hover:bg-[#221F1C] hover:border-[#EBB146]/50'
      : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#B33925] hover:bg-[#EAE2D4]'
  }`;
  const panel = isDark
    ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]'
    : 'bg-[#FDFAF4] border-[#E0D7C7] text-[#181513]';
  const themeLabel = isDark ? 'Change to light mode' : 'Change to dark mode';

  const menuItem = (link: MenuLink) => (
    <button
      key={link.path}
      type="button"
      onClick={() => goTo(link.path)}
      aria-current={link.isActive(currentPath) ? 'page' : undefined}
      className={`w-full min-h-11 text-left px-3 py-2 rounded-lg transition-colors cursor-pointer ${itemTone(
        link.isActive(currentPath)
      )}`}
    >
      <span className="block text-[15px] font-semibold leading-snug">{link.label}</span>
      <span className="block text-sm leading-snug opacity-75">{link.hint}</span>
    </button>
  );

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-50 w-full transition-colors duration-300 border-b ${
        isDark
          ? 'bg-[#0D0C0B] border-[#2C2621]'
          : 'bg-[#FAF6EE] border-[#E2DACD] shadow-[0_1px_8px_rgba(24,21,19,0.04)]'
      }`}
    >
      <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 h-20 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => goTo('/')}
          className="flex items-center gap-2.5 sm:gap-3.5 text-left group cursor-pointer shrink-0"
          aria-label="KalāKathā, go to the home page"
        >
          <span
            onClick={(e) => {
              if (onTapLogo?.() === true) {
                e.stopPropagation();
              }
            }}
            className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden border bg-[#FAF6EE] p-0.5 shrink-0 flex items-center justify-center ${
              isDark ? 'border-[#EBB146]/50' : 'border-[#E0D7C7]'
            }`}
          >
            <img src="/logo.png" alt="" className="w-full h-full object-contain rounded-lg" />
          </span>
          <span
            onClick={(e) => {
              if (onTapName?.() === true) {
                e.stopPropagation();
              }
            }}
            className={`font-serif text-2xl sm:text-3xl ${
              isDark ? 'text-[#FAF6EE]' : 'text-[#181513]'
            }`}
          >
            KalāKathā
          </span>
        </button>

        <nav aria-label="Main" className="hidden lg:flex items-center gap-4 xl:gap-8">
          {MENU_GROUPS.map((group) => (
            <div key={group.id} className="relative">
              <button
                type="button"
                aria-expanded={openMenu === group.id}
                onClick={() => setOpenMenu(openMenu === group.id ? null : group.id)}
                className={topLink(group.links.some((link) => link.isActive(currentPath)))}
              >
                <span>{group.label}</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${
                    openMenu === group.id ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openMenu === group.id && (
                <div
                  className={`absolute top-full left-0 mt-2 w-64 rounded-xl border p-2 shadow-xl animate-fade-in ${panel}`}
                >
                  {group.links.map(menuItem)}
                </div>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => goTo('/magazines')}
            className={topLink(currentPath === '/magazines')}
          >
            Magazine
          </button>
          <button
            type="button"
            onClick={() => {
              closeMenus();
              onOpenAbout?.();
            }}
            className={topLink(Boolean(isAboutOpen))}
          >
            About
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              closeMenus();
              onToggleAskAi();
            }}
            aria-expanded={isAskAiOpen}
            className={`min-h-11 px-3 sm:px-4 rounded-full inline-flex items-center gap-2 text-[15px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              isDark
                ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#F2BE5E]'
                : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#8F2C1B]'
            }`}
          >
            <DeepamAI size={17} monochrome className="hidden sm:block" />
            <span>Ask AI</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={themeLabel}
            title={themeLabel}
            className={`${roundButton} hidden sm:flex`}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {onOpenAccount && (
            <button
              type="button"
              onClick={() => {
                closeMenus();
                onOpenAccount();
              }}
              aria-label="Open your account"
              title="Your account"
              className={`${roundButton} hidden sm:flex`}
            >
              <User size={18} />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              setIsMobileMenuOpen(!isMobileMenuOpen);
            }}
            aria-expanded={isMobileMenuOpen}
            aria-label={isMobileMenuOpen ? 'Close the menu' : 'Open the menu'}
            className={`lg:hidden ${roundButton}`}
          >
            {isMobileMenuOpen ? <CloseX size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div
          className={`lg:hidden absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto border-b shadow-xl px-3 sm:px-5 pt-3 pb-6 space-y-4 ${panel}`}
        >
          {MENU_GROUPS.map((group) => (
            <section key={group.id}>
              <h2 className="px-3 pb-1 text-xl">{group.label}</h2>
              <div className="grid grid-cols-2 gap-x-2">{group.links.map(menuItem)}</div>
            </section>
          ))}
          <section>
            <h2 className="px-3 pb-1 text-xl">More</h2>
            <div className="grid grid-cols-2 gap-x-2 text-[15px] font-semibold">
              <button
                type="button"
                onClick={() => goTo('/magazines')}
                className={`min-h-11 px-3 text-left rounded-lg cursor-pointer ${itemTone(
                  currentPath === '/magazines'
                )}`}
              >
                Magazine
              </button>
              <button
                type="button"
                onClick={() => {
                  closeMenus();
                  onOpenAbout?.();
                }}
                className={`min-h-11 px-3 text-left rounded-lg cursor-pointer ${itemTone(false)}`}
              >
                About
              </button>
              {onOpenAccount && (
                <button
                  type="button"
                  onClick={() => {
                    closeMenus();
                    onOpenAccount();
                  }}
                  className={`sm:hidden min-h-11 px-3 text-left rounded-lg cursor-pointer ${itemTone(false)}`}
                >
                  Your account
                </button>
              )}
              <button
                type="button"
                onClick={onToggleTheme}
                className={`sm:hidden min-h-11 px-3 text-left rounded-lg cursor-pointer ${itemTone(false)}`}
              >
                {isDark ? 'Light mode' : 'Dark mode'}
              </button>
            </div>
          </section>
        </div>
      )}
    </header>
  );
};
