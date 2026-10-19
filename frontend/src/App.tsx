import React, { useState, useEffect, useRef } from 'react';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './lib/firebase';
import { logMotifExplored, logQuizAttempt } from './lib/telemetry';
import { Navbar } from './components/Navbar';
import { AnnouncementRibbon } from './components/AnnouncementRibbon';
import { Footer } from './components/Footer';
import { HomeView } from './views/HomeView';
import { ArchivesView } from './views/ArchivesView';
import { TraditionDetailView } from './views/TraditionDetailView';
import { LandingCoverView } from './views/LandingCoverView';
import { LoginView } from './views/LoginView';
import { AdminDashboardView } from './views/AdminDashboardView';
import { AccountDrawer } from './components/AccountDrawer';
import { FeedbackModal } from './components/FeedbackModal';
import { AdminPasscodeModal } from './components/AdminPasscodeModal';
import { HallOfLineageView } from './views/HallOfLineageView';
import { SubmitTributeView } from './views/SubmitTributeView';
import { TRADITIONS } from './data/traditionsData';
import { MOCK_TRIBUTES } from './data/mockTributes';
import { fetchCommunityTributes } from './services/tributeService';
import { TraditionKey, UserProfile } from './types';
import { CommunityTribute } from './types/communityTribute';
import { Analytics } from '@vercel/analytics/react';

export default function App() {
  // Theme state: Parchment Light Mode (#FAF6EE) vs Sanctum Dark Mode (#0D0C0B)
  const [isDark, setIsDark] = useState<boolean>(false);

  // Active authenticated user state
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  // Local login screen / account drawer / feedback modal state
  const [isLoginView, setIsLoginView] = useState<boolean>(false);
  const [isAccountOpen, setIsAccountOpen] = useState<boolean>(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState<boolean>(false);

  // Hall of Living Lineage: community tributes synced from Firestore + baseline exhibits
  const [tributes, setTributes] = useState<CommunityTribute[]>(MOCK_TRIBUTES);
  const [isTributesLoading, setIsTributesLoading] = useState<boolean>(true);

  // Admin Telemetry Portal State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('kalakatha_admin_auth') === 'true';
    } catch {
      return false;
    }
  });
  const [isPasscodeModalOpen, setIsPasscodeModalOpen] = useState<boolean>(false);

  // Standalone entry cover state
  const [hasEntered, setHasEntered] = useState<boolean>(() => {
    const path = window.location.pathname;
    if (path && path !== '/' && path !== '/cover') {
      return true;
    }
    // Backward compatibility if someone enters with legacy #/path
    const hash = window.location.hash.replace(/^#/, '');
    if (hash && hash !== '/' && hash !== '/cover') {
      return true;
    }
    return false;
  });

  // Client-side route path: '/' | '/tradition/kalamkari' | '/tradition/warli' | etc.
  const [currentPath, setCurrentPath] = useState<string>(() => {
    // Migrate legacy hash route if present
    const hash = window.location.hash.replace(/^#/, '');
    if (hash && hash !== '/') {
      const normalized = hash.startsWith('/') ? hash : `/${hash}`;
      window.history.replaceState({}, '', normalized);
      return normalized;
    }
    const path = window.location.pathname;
    return path || '/';
  });

  // Load community tributes from Firestore on mount
  useEffect(() => {
    let active = true;
    setIsTributesLoading(true);
    fetchCommunityTributes()
      .then((loaded) => {
        if (active) setTributes(loaded);
      })
      .finally(() => {
        if (active) setIsTributesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Auto-load session from localStorage and Firestore on mount
  useEffect(() => {
    const storedId = localStorage.getItem('kalakatha_explorer_id');
    if (storedId) {
      const fetchUser = async () => {
        try {
          const userDocRef = doc(db, 'users', storedId);
          const docSnap = await getDoc(userDocRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            setCurrentUser({
              explorerId: storedId,
              name: data.name || storedId,
              grade: data.grade || 'Explorer',
              motifsExplored: data.motifsExplored || [],
              quizzes: data.quizzes || {},
              feedbackSubmitted: !!data.feedbackSubmitted,
            });
            // Update last active timestamp silently
            await updateDoc(userDocRef, {
              lastActive: serverTimestamp(),
            }).catch(() => { });
          } else {
            localStorage.removeItem('kalakatha_explorer_id');
            setCurrentUser(null);
          }
        } catch (err) {
          console.error('Failed to auto-load user session from Firestore:', err);
        }
      };
      fetchUser();
    }
  }, []);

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
        const normalized = hash.startsWith('/') ? hash : `/${hash}`;
        window.history.replaceState({}, '', normalized);
        setCurrentPath(normalized);
      } else {
        setCurrentPath(window.location.pathname || '/');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // Custom navigation handler (HTML5 BrowserRouter pushState)
  const handleNavigate = (path: string) => {
    setCurrentPath(path);
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // -------------------------------------------------------------
  // TRIGGER 1: Global Keyboard Shortcut (Ctrl + Shift + K / Cmd + Shift + K)
  // -------------------------------------------------------------
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'K' || e.key === 'k')) {
        e.preventDefault();
        setIsPasscodeModalOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // -------------------------------------------------------------
  // TRIGGER 2: Rhythmic Alternating Header Tap (Logo, Name x 3 = 6 clicks in 5s)
  // -------------------------------------------------------------
  const tapHistoryRef = useRef<{ target: 'logo' | 'name'; time: number }[]>([]);

  const handleRhythmicTap = (target: 'logo' | 'name') => {
    const now = Date.now();
    const history = tapHistoryRef.current.filter((t) => now - t.time <= 5000);

    const expectedSequence: ('logo' | 'name')[] = [
      'logo',
      'name',
      'logo',
      'name',
      'logo',
      'name',
    ];
    const nextIdx = history.length;

    if (expectedSequence[nextIdx] === target) {
      history.push({ target, time: now });
      tapHistoryRef.current = history;
      if (history.length === 6) {
        tapHistoryRef.current = [];
        setIsPasscodeModalOpen(true);
      }
    } else if (target === 'logo') {
      // Out of sequence logo click restarts sequence at 1
      tapHistoryRef.current = [{ target: 'logo', time: now }];
    } else {
      // Sequence broken
      tapHistoryRef.current = [];
    }
  };

  // -------------------------------------------------------------
  // TRIGGER 3: Direct Route / State (/admin)
  // -------------------------------------------------------------
  useEffect(() => {
    const isAdminRoute = currentPath === '/admin' || window.location.pathname === '/admin';

    if (isAdminRoute && !isAdminAuthenticated) {
      setIsPasscodeModalOpen(true);
    }
  }, [currentPath, isAdminAuthenticated]);

  // Admin Authentication Success
  const handleAdminSuccess = () => {
    setIsAdminAuthenticated(true);
    setIsPasscodeModalOpen(false);
    try {
      sessionStorage.setItem('kalakatha_admin_auth', 'true');
    } catch {
      // ignore
    }
    handleNavigate('/admin');
  };

  // Admin Exit
  const handleAdminExit = () => {
    setIsAdminAuthenticated(false);
    try {
      sessionStorage.removeItem('kalakatha_admin_auth');
    } catch {
      // ignore
    }
    handleNavigate('/');
  };

  // -------------------------------------------------------------
  // Live Telemetry Handlers
  // -------------------------------------------------------------
  const handleExploreMotif = (motifId: string) => {
    logMotifExplored(motifId);
    setCurrentUser((prev) => {
      if (!prev) return prev;
      if (prev.motifsExplored && prev.motifsExplored.includes(motifId)) return prev;
      return {
        ...prev,
        motifsExplored: [...(prev.motifsExplored || []), motifId],
      };
    });
  };

  const handleCompleteQuiz = (traditionKey: string, score: number, total: number) => {
    logQuizAttempt(traditionKey, score, total);
    setCurrentUser((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        quizzes: {
          ...(prev.quizzes || {}),
          [traditionKey]: {
            score,
            total,
            completedAt: new Date(),
          },
        },
      };
    });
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
  const isLineageSubmit = currentPath === '/lineage/submit';
  const isLineage = currentPath === '/lineage' || currentPath.startsWith('/lineage/');
  const isAdminView =
    isAdminAuthenticated &&
    (currentPath === '/admin' || window.location.pathname === '/admin');

  // View: Admin Telemetry Portal View (Full Screen)
  if (isAdminView) {
    return (
      <AdminDashboardView
        isDark={isDark}
        onExit={handleAdminExit}
      />
    );
  }

  // View 1a: Intermediary Login screen
  if (isLoginView) {
    return (
      <>
        <LoginView
          onEnter={(user: UserProfile) => {
            setCurrentUser(user);
            setIsLoginView(false);
            setHasEntered(true);
            handleNavigate('/');
          }}
          onBack={() => setIsLoginView(false)}
        />
        <AdminPasscodeModal
          isDark={isDark}
          isOpen={isPasscodeModalOpen}
          onClose={() => setIsPasscodeModalOpen(false)}
          onSuccess={handleAdminSuccess}
        />
      </>
    );
  }

  // View 1b: Standalone Landing Cover Page (100vh, no scroll)
  if ((!hasEntered && currentPath === '/') || currentPath === '/cover') {
    return (
      <>
        <LandingCoverView
          onOpen={() => {
            const storedId = localStorage.getItem('kalakatha_explorer_id');
            if (currentUser || storedId) {
              setHasEntered(true);
              handleNavigate('/');
            } else {
              setIsLoginView(true);
              window.scrollTo({ top: 0 });
            }
          }}
        />
        <AdminPasscodeModal
          isDark={isDark}
          isOpen={isPasscodeModalOpen}
          onClose={() => setIsPasscodeModalOpen(false)}
          onSuccess={handleAdminSuccess}
        />
      </>
    );
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 font-sans flex flex-col justify-between selection:bg-[#B33925] selection:text-[#FAF6EE] ${isDark
        ? 'bg-[#0D0C0B] text-[#EDE5D8] sanctum-grain'
        : 'bg-[#FAF6EE] text-[#181513] parchment-grain'
        }`}
    >
      {/* Sticky Top Announcement Ribbon */}
      <AnnouncementRibbon isDark={isDark} />

      {/* Stitch-styled Navigation Header */}
      <Navbar
        currentPath={currentPath}
        onNavigate={handleNavigate}
        isDark={isDark}
        onToggleTheme={() => setIsDark(!isDark)}
        onOpenAccount={() => setIsAccountOpen(true)}
        onTapLogo={() => handleRhythmicTap('logo')}
        onTapName={() => handleRhythmicTap('name')}
      />

      <AccountDrawer
        isOpen={isAccountOpen}
        isDark={isDark}
        user={currentUser}
        onClose={() => setIsAccountOpen(false)}
        onSignOut={() => {
          localStorage.removeItem('kalakatha_explorer_id');
          setCurrentUser(null);
          setIsAccountOpen(false);
          setHasEntered(false);
          setIsLoginView(false);
          handleNavigate('/');
        }}
        onOpenFeedback={() => {
          setIsAccountOpen(false);
          setIsFeedbackOpen(true);
        }}
      />

      {isFeedbackOpen && (
        <FeedbackModal
          isDark={isDark}
          currentUser={currentUser}
          onClose={() => setIsFeedbackOpen(false)}
          onSuccess={() => {
            setCurrentUser((prev) => (prev ? { ...prev, feedbackSubmitted: true } : prev));
          }}
        />
      )}

      {/* Admin Passcode Modal (accessible everywhere via shortcut, tap, or /admin) */}
      <AdminPasscodeModal
        isDark={isDark}
        isOpen={isPasscodeModalOpen}
        onClose={() => {
          setIsPasscodeModalOpen(false);
          if (currentPath === '/admin' || window.location.pathname === '/admin') {
            handleNavigate('/');
          }
        }}
        onSuccess={handleAdminSuccess}
      />

      {/* Main Content Area: Routes to Tradition View, Dedicated Archives View, or Homepage */}
      <main className="w-full flex-grow">
        {isLineageSubmit ? (
          <SubmitTributeView
            isDark={isDark}
            currentUser={currentUser}
            onCancel={() => handleNavigate('/lineage')}
            onPublish={(tribute) => {
              setTributes((prev) => [tribute, ...prev]);
              handleNavigate('/lineage');
            }}
          />
        ) : isLineage ? (
          <HallOfLineageView
            tributes={tributes}
            isLoading={isTributesLoading}
            isDark={isDark}
            currentUser={currentUser}
            onNavigateHome={() => handleNavigate('/')}
            onAddTribute={() => handleNavigate('/lineage/submit')}
            onUpdateTribute={(updated) => {
              setTributes((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
            }}
            onDeleteTribute={(id) => {
              setTributes((prev) => prev.filter((t) => t.id !== id));
            }}
          />
        ) : activeTradition ? (
          <TraditionDetailView
            key={activeTradition.key}
            tradition={activeTradition}
            onNavigateHome={() => handleNavigate('/')}
            onNavigateToLineage={() => handleNavigate('/lineage')}
            isDark={isDark}
            onExploreMotif={handleExploreMotif}
            onCompleteQuiz={handleCompleteQuiz}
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
      <Analytics />
    </div>
  );
}
