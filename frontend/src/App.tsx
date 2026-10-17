import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomeView } from './views/HomeView';
import { ArchivesView } from './views/ArchivesView';
import { TraditionDetailView } from './views/TraditionDetailView';
import { LandingCoverView } from './views/LandingCoverView';
import { TRADITIONS } from './data/traditionsData';
import { TraditionKey } from './types';

export default function App() {
  // Theme state: Parchment Light Mode (#FAF6EE) vs Sanctum Dark Mode (#0D0C0B)
  const [isDark, setIsDark] = useState<boolean>(false);

  // Standalone entry cover state
  const [hasEntered, setHasEntered] = useState<boolean>(() => {
    const hash = window.location.hash.replace(/^#/, '');
    if (hash && hash !== '/' && hash !== '/cover') {
      return true;
    }
    return false;
  });

  // Client-side route path: '/' | '/tradition/kalamkari' | '/tradition/warli' | etc.
  const [currentPath, setCurrentPath] = useState<string>(() => {
    // Check hash first (e.g. #/tradition/kalamkari or #kalamkari), then pathname
    const hash = window.location.hash.replace(/^#/, '');
    if (hash && hash !== '/') {
      return hash.startsWith('/') ? hash : `/${hash}`;
    }
    const path = window.location.pathname;
    return path || '/';
  });

  // Sync theme to root class
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Handle browser back / forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (hash) {
        setCurrentPath(hash.startsWith('/') ? hash : `/${hash}`);
      } else {
        setCurrentPath(window.location.pathname || '/');
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  // Custom navigation handler
  const handleNavigate = (path: string) => {
    setCurrentPath(path);
    window.location.hash = path;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Determine current view from route
  const getTraditionKeyFromPath = (path: string): TraditionKey | null => {
    if (path.includes('kalamkari')) return 'kalamkari';
    if (path.includes('warli')) return 'warli';
    if (path.includes('madhubani')) return 'madhubani';
    if (path.includes('gond')) return 'gond';
    if (path.includes('phad')) return 'phad';
    return null;
  };

  const activeTraditionKey = getTraditionKeyFromPath(currentPath);
  const activeTradition = activeTraditionKey ? TRADITIONS[activeTraditionKey] : null;
  const isArchives = currentPath === '/archives' || currentPath.includes('archive');

  // View 1: New Standalone Landing Cover Page (100vh, no scroll)
  if ((!hasEntered && currentPath === '/') || currentPath === '/cover') {
    return (
      <LandingCoverView
        onOpen={() => {
          setHasEntered(true);
          handleNavigate('/');
        }}
      />
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 font-sans flex flex-col justify-between selection:bg-[#B33925] selection:text-[#FAF6EE] ${
        isDark
          ? 'bg-[#0D0C0B] text-[#EDE5D8] sanctum-grain'
          : 'bg-[#FAF6EE] text-[#181513] parchment-grain'
      }`}
    >
      {/* Stitch-styled Navigation Header */}
      <Navbar
        currentPath={currentPath}
        onNavigate={handleNavigate}
        isDark={isDark}
        onToggleTheme={() => setIsDark(!isDark)}
      />

      {/* Main Content Area: Routes to Tradition View, Dedicated Archives View, or Homepage */}
      <main className="w-full flex-grow">
        {activeTradition ? (
          <TraditionDetailView
            key={activeTradition.key}
            tradition={activeTradition}
            onNavigateHome={() => handleNavigate('/')}
            isDark={isDark}
          />
        ) : isArchives ? (
          <ArchivesView
            onNavigate={handleNavigate}
            isDark={isDark}
          />
        ) : (
          <HomeView
            onNavigate={handleNavigate}
            isDark={isDark}
          />
        )}
      </main>

      {/* Footer with official logo lockup and archival links */}
      <Footer isDark={isDark} onNavigate={handleNavigate} />
    </div>
  );
}
