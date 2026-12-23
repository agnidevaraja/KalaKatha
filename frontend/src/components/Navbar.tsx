import React, { useEffect, useRef, useState } from 'react';
import { Sun, Moon, ChevronDown, User, Menu, CloseX, Check } from './ArchivalIcons';
import { ART_ORDER, ART_THEME } from '../data/artTheme';
import { TraditionKey } from '../types';
import { ThemeChoice } from '../lib/themeChoice';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  isDark: boolean;
  themeChoice: ThemeChoice;
  onChooseTheme: (choice: ThemeChoice) => void;
  onOpenAccount?: () => void;
  onOpenAbout?: () => void;
  isAboutOpen?: boolean;
  onTapLogo?: () => boolean | void;
  onTapName?: () => boolean | void;
}

interface MenuLink {
  label: string;
  hint?: string;
  path: string;
  isActive: (currentPath: string) => boolean;
}

interface MenuGroup {
  id: string;
  label: string;
  links: MenuLink[];
}

const MENU_GROUPS: MenuGroup[] = [
  {
    id: 'arts',
    label: 'The five arts',
    links: ART_ORDER.map((key) => ({
      label: ART_THEME[key].shortName,
      hint: ART_THEME[key].homeState,
      path: `/tradition/${key}`,
      isActive: (p) => p === `/tradition/${key}`,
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

const THEME_OPTIONS: { value: ThemeChoice; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'device', label: 'Same as my device' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  onNavigate,
  isDark,
  themeChoice,
  onChooseTheme,
  onOpenAccount,
  onOpenAbout,
  isAboutOpen,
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

  const goTo = (path: string) => {
    setOpenMenu(null);
    setIsMobileMenuOpen(false);
    onNavigate(path);
  };

  // The bar takes the wall colour of the art you are looking at
  const artMatch = currentPath.match(/^\/tradition\/(kalamkari|warli|madhubani|gond|phad)/i);
  const art = artMatch ? ART_THEME[artMatch[1].toLowerCase() as TraditionKey] : null;
  const barStyle = art
    ? { backgroundColor: art.wall, color: art.text }
    : isDark
    ? { backgroundColor: 'var(--color-night)', color: 'var(--color-moon)' }
    : { backgroundColor: 'var(--color-marigold)', color: 'var(--color-ink)' };

  const panelTone = isDark ? 'bg-night-raised text-moon' : 'bg-paper text-ink';
  const itemTone = (active: boolean) =>
    active
      ? isDark
        ? 'bg-marigold text-ink'
        : 'bg-ink text-paper'
      : isDark
      ? 'hover:bg-night-line'
      : 'hover:bg-mist-deep';
  const topLink = 'min-h-11 px-3 text-[17px] font-medium cursor-pointer underline-offset-[6px] decoration-2 hover:underline';
  const iconButton =
    'w-11 h-11 flex items-center justify-center cursor-pointer hover:bg-current/15 transition-colors shrink-0';

  const themeList = (
    <div role="group" aria-label="Colours">
      {THEME_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={themeChoice === option.value}
          onClick={() => {
            onChooseTheme(option.value);
            setOpenMenu(null);
          }}
          className={`w-full min-h-11 px-4 py-2 text-left text-base font-medium flex items-center justify-between gap-4 cursor-pointer ${
            isDark ? 'hover:bg-night-line' : 'hover:bg-mist-deep'
          }`}
        >
          <span>{option.label}</span>
          {themeChoice === option.value && <Check size={18} />}
        </button>
      ))}
    </div>
  );

  return (
    <header
      ref={headerRef}
      style={barStyle}
      className={`sticky top-0 z-50 w-full ${isDark && !art ? 'border-b border-night-line' : ''}`}
    >
      <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-12 h-18 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => goTo('/')}
          className="flex items-center gap-3 text-left cursor-pointer shrink-0"
          aria-label="KalāKathā, go to the home page"
        >
          <span
            onClick={(e) => {
              if (onTapLogo?.() === true) {
                e.stopPropagation();
              }
            }}
            className="w-11 h-11 bg-paper overflow-hidden shrink-0"
          >
            <img src="/logo.png" alt="" className="w-full h-full object-contain scale-125" />
          </span>
          <span
            onClick={(e) => {
              if (onTapName?.() === true) {
                e.stopPropagation();
              }
            }}
            className="text-[26px] sm:text-3xl font-extrabold tracking-tight leading-none pt-1"
          >
            KalāKathā
          </span>
        </button>

        <div className="flex items-center gap-1">
          <nav aria-label="Main" className="hidden lg:flex items-center">
            {MENU_GROUPS.map((group) => (
              <div key={group.id} className="relative">
                <button
                  type="button"
                  aria-expanded={openMenu === group.id}
                  onClick={() => setOpenMenu(openMenu === group.id ? null : group.id)}
                  className={`${topLink} flex items-center gap-1.5`}
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    size={15}
                    className={`transition-transform duration-200 ${
                      openMenu === group.id ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openMenu === group.id && (
                  <div className={`absolute top-full left-0 w-72 ${panelTone}`}>
                    {group.links.map((link) => (
                      <button
                        key={link.path}
                        type="button"
                        onClick={() => goTo(link.path)}
                        aria-current={link.isActive(currentPath) ? 'page' : undefined}
                        className={`w-full px-4 py-2.5 text-left cursor-pointer ${itemTone(
                          link.isActive(currentPath)
                        )}`}
                      >
                        <span className="block text-lg font-bold leading-snug">{link.label}</span>
                        {link.hint && <span className="block text-[15px]">{link.hint}</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <button type="button" onClick={() => goTo('/magazines')} className={topLink}>
              Magazine
            </button>
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onOpenAbout?.();
              }}
              aria-expanded={isAboutOpen}
              className={topLink}
            >
              About
            </button>
          </nav>

          <div className="relative hidden lg:block">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'theme' ? null : 'theme')}
              aria-expanded={openMenu === 'theme'}
              aria-label="Choose light or dark colours"
              title="Light or dark"
              className={iconButton}
            >
              {isDark ? <Moon size={21} /> : <Sun size={21} />}
            </button>
            {openMenu === 'theme' && (
              <div className={`absolute top-full right-0 w-60 ${panelTone}`}>{themeList}</div>
            )}
          </div>

          {onOpenAccount && (
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                setIsMobileMenuOpen(false);
                onOpenAccount();
              }}
              aria-label="Open your account"
              title="Your account"
              className={iconButton}
            >
              <User size={21} />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-label={isMobileMenuOpen ? 'Close the menu' : 'Open the menu'}
            className={`lg:hidden ${iconButton}`}
          >
            {isMobileMenuOpen ? <CloseX size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div
          className={`lg:hidden absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto pb-6 ${panelTone}`}
        >
          {MENU_GROUPS.map((group) => (
            <section key={group.id} className="pt-5">
              <h2 className="px-4 sm:px-6 pb-1 text-2xl">{group.label}</h2>
              {group.links.map((link) => (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => goTo(link.path)}
                  aria-current={link.isActive(currentPath) ? 'page' : undefined}
                  className={`w-full min-h-11 px-4 sm:px-6 py-2.5 text-left cursor-pointer flex flex-wrap items-baseline justify-between gap-x-4 ${itemTone(
                    link.isActive(currentPath)
                  )}`}
                >
                  <span className="text-lg font-medium">{link.label}</span>
                  {link.hint && <span className="text-[15px]">{link.hint}</span>}
                </button>
              ))}
            </section>
          ))}
          <section className="pt-5">
            <h2 className="px-4 sm:px-6 pb-1 text-2xl">More</h2>
            <button
              type="button"
              onClick={() => goTo('/magazines')}
              className={`w-full min-h-11 px-4 sm:px-6 py-2.5 text-left text-lg font-medium cursor-pointer ${itemTone(false)}`}
            >
              Magazine
            </button>
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenAbout?.();
              }}
              className={`w-full min-h-11 px-4 sm:px-6 py-2.5 text-left text-lg font-medium cursor-pointer ${itemTone(false)}`}
            >
              About
            </button>
          </section>
          <section className="pt-5">
            <h2 className="px-4 sm:px-6 pb-1 text-2xl">Colours</h2>
            <div className="sm:px-2">{themeList}</div>
          </section>
        </div>
      )}
    </header>
  );
};
