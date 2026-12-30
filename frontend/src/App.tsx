import React, { Component, ErrorInfo, ReactNode, Suspense, lazy, useState, useEffect, useRef } from 'react';
import { auth, peekPendingOAuthRedirect } from './lib/firebase';
import { Navbar } from './components/Navbar';
import { AnnouncementRibbon } from './components/AnnouncementRibbon';
import { Footer } from './components/Footer';
import { HomeView } from './views/HomeView';
import { ArchivesView } from './views/ArchivesView';
import { TraditionDetailView } from './views/TraditionDetailView';
import { LandingCoverView } from './views/LandingCoverView';
import { LoginView } from './views/LoginView';
import { AccountDrawer } from './components/AccountDrawer';
import { DeleteAccountModal } from './components/DeleteAccountModal';
import { FeedbackModal, FeedbackDraft } from './components/FeedbackModal';
import { AdminAccessModal } from './components/AdminAccessModal';
import { AppUpdateModal } from './components/AppUpdateModal';
import { AboutModal } from './components/AboutModal';
import { KalaKathaAiWidget } from './components/KalaKathaAiWidget';
import { HallOfLineageView } from './views/HallOfLineageView';
import { HallOfPerspectivesView } from './views/HallOfPerspectivesView';
import { SubmitTributeView } from './views/SubmitTributeView';
import { SubmitPerspectiveView } from './views/SubmitPerspectiveView';
import { ParallelCanvasesView } from './views/ParallelCanvasesView';
import { RasayanaStudioView } from './views/RasayanaStudioView';
import { EditionId, MagazinesReaderView } from './views/MagazinesReaderView';
import { MagazinePrintView } from './views/MagazinePrintView';
import { NotFoundView } from './views/NotFoundView';
import { readDarkMode, saveDarkMode } from './lib/themeChoice';
import { syncAndroidSystemBarsAppearance } from './lib/androidBridge';
import { getPageTitle } from './lib/pageTitle';
import { countPageView, countVisit, reportProblem, sendWaitingInsights } from './lib/insights';
import { PRINT_SETTINGS, PrintSetting, printSettingForPath } from './data/printSettings';
import { TRADITIONS } from './data/traditionsData';
import { MOCK_TRIBUTES } from './data/mockTributes';
import { MOCK_PERSPECTIVES } from './data/mockPerspectives';
import { fetchCommunityTributes, fetchUserLineageDrafts, deleteCommunityTribute } from './services/tributeService';
import { fetchLivingPerspectives, deleteLivingPerspective } from './services/perspectiveService';
import { fetchUserFeedbackDrafts, saveUserFeedbackDraft, deleteUserFeedbackDraft } from './services/feedbackService';
import { useUser } from './context/UserContext';
import { TraditionKey, UserProfile } from './types';
import { CommunityTribute } from './types/communityTribute';
import { LivingPerspective } from './types/livingPerspective';

// Visitors never download the admin portal
const AdminDashboardView = lazy(() =>
  import('./views/AdminDashboardView').then((module) => ({ default: module.AdminDashboardView }))
);

const HOME_TRIBUTES = 12;
const GALLERY_STEP = 36;

interface PortalErrorBoundaryState {
  hasError: boolean;
}

/**
 * Prevents unhandled runtime rendering errors from leaving a blank white viewport.
 */
class PortalErrorBoundary extends Component<{ children: ReactNode }, PortalErrorBoundaryState> {
  state: PortalErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): PortalErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[PortalErrorBoundary] Captured UI error:', error, info);
    reportProblem('page', error);
  }

  render() {
    if (this.state.hasError) {
      const dark =
        typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
      return (
        <div
          className={`min-h-screen flex items-center justify-center p-6 ${
            dark ? 'bg-[#0D0C0B] text-[#EDE5D8]' : 'bg-[#FAF6EE] text-[#181513]'
          }`}
        >
          <div
            className={`max-w-md w-full rounded-2xl border p-8 text-center shadow-lg space-y-4 ${
              dark
                ? 'border-[#2C2621] bg-[#181614]'
                : 'border-[#E0D7C7] bg-[#F4EFE5]'
            }`}
          >
            <span className={`text-[13px] font-bold block ${dark ? 'text-[#EBB146]' : 'text-[#B33925]'}`}>
              KalāKathā
            </span>
            <h1 className="font-serif text-2xl font-normal">This page did not open</h1>
            <p className={`text-sm leading-relaxed ${dark ? 'text-[#EDE5D8]/75' : 'text-[#181513]/75'}`}>
              Something went wrong while loading it. Try again, or go back to the home page.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  window.history.replaceState({}, '', '/');
                  window.location.reload();
                }}
                className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                  dark
                    ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#F2BE5E]'
                    : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#8F2C1B]'
                }`}
              >
                Go home
              </button>
              <button
                type="button"
                onClick={() => this.setState({ hasError: false })}
                className={`px-5 py-2.5 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                  dark
                    ? 'border-[#EDE5D8]/25 hover:bg-white/10'
                    : 'border-[#181513]/20 hover:bg-black/5'
                }`}
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

/**
 * Configures browser history scroll restoration for back/forward navigation
 * so scroll position is preserved when traversing history.
 */
function ScrollRestorationHandler() {
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'auto';
    }
  }, []);

  return null;
}

export default function App() {
  // Theme state: Parchment Light Mode (#FAF6EE) vs Sanctum Dark Mode (#0D0C0B)
  // Light or dark. The choice is remembered on this browser.
  const [isDark, setIsDark] = useState<boolean>(readDarkMode);
  const toggleTheme = () => {
    saveDarkMode(!isDark);
    setIsDark(!isDark);
  };

  // Active authenticated user state from UserContext (real-time onSnapshot)
  const {
    currentUser,
    needsProfileCompletion,
    isLoading: isAuthLoading,
    authError,
    clearAuthError,
    resolvedRedirectSource,
    consumeResolvedRedirectSource,
    setCurrentUser,
    loginUser,
    logoutUser,
    toastMessage: userToastMessage,
  } = useUser();

  // Was somebody in the middle of a Google login when this page opened?
  const [wasLoginPending] = useState<boolean>(
    () => peekPendingOAuthRedirect() !== null || Boolean(window.__pendingKalaKathaOAuthCallbackUri)
  );

  // Local login screen / account drawer / feedback / admin modal state
  const [isLoginView, setIsLoginView] = useState<boolean>(
    () => typeof window !== 'undefined' && window.location.pathname === '/login'
  );
  const [isAccountOpen, setIsAccountOpen] = useState<boolean>(false);
  const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState<boolean>(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState<boolean>(false);
  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);
  const [isAskAiOpen, setIsAskAiOpen] = useState<boolean>(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);

  // Hall of Living Lineage: community tributes synced from Firestore + baseline exhibits
  const [tributes, setTributes] = useState<CommunityTribute[]>(MOCK_TRIBUTES);
  const [isTributesLoading, setIsTributesLoading] = useState<boolean>(true);
  const [tributesError, setTributesError] = useState<string>('');
  const [tributesRetryTick, setTributesRetryTick] = useState<number>(0);
  const [tributeLimit, setTributeLimit] = useState<number>(HOME_TRIBUTES);
  const [hasMoreTributes, setHasMoreTributes] = useState<boolean>(false);
  const [editingDraftTribute, setEditingDraftTribute] = useState<CommunityTribute | null>(null);

  // Hall of Living Perspectives: community stories & drafts synced from Firestore + baseline reflections
  const [perspectives, setPerspectives] = useState<LivingPerspective[]>(MOCK_PERSPECTIVES);
  const [isPerspectivesLoading, setIsPerspectivesLoading] = useState<boolean>(true);
  const [perspectivesError, setPerspectivesError] = useState<string>('');
  const [perspectivesRetryTick, setPerspectivesRetryTick] = useState<number>(0);
  const [editingDraftPerspective, setEditingDraftPerspective] = useState<LivingPerspective | null>(null);

  // User Feedback Drafts State (synced with Firestore and cached locally)
  const [feedbackDrafts, setFeedbackDrafts] = useState<FeedbackDraft[]>(() => {
    try {
      const raw = localStorage.getItem('kalakatha_feedback_drafts');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [activeFeedbackDraft, setActiveFeedbackDraft] = useState<FeedbackDraft | null>(null);

  // Sync feedback drafts from Firestore for the current user session
  useEffect(() => {
    let active = true;
    fetchUserFeedbackDrafts(currentUser?.explorerId).then((drafts) => {
      if (active) setFeedbackDrafts(drafts);
    });
    return () => {
      active = false;
    };
  }, [currentUser?.explorerId]);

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

  // Load community tributes and the user's lineage drafts on mount & when active user changes
  useEffect(() => {
    let active = true;
    setIsTributesLoading(true);
    setTributesError('');
    // Loaded together so the gallery cannot overwrite the user's own drafts
    Promise.all([
      fetchCommunityTributes(tributeLimit, currentUser?.explorerId),
      currentUser?.explorerId ? fetchUserLineageDrafts(currentUser.explorerId) : Promise.resolve([]),
    ])
      .then(([page, drafts]) => {
        if (!active) return;
        const draftIds = new Set(drafts.map((d) => d.id));
        setTributes([...drafts, ...page.tributes.filter((t) => !draftIds.has(t.id))]);
        setHasMoreTributes(page.hasMore);
        setTributesError(page.error || '');
      })
      .catch((err) => {
        console.warn('[App] Could not load community tributes:', err);
        if (active) setTributesError('Live community artworks could not be loaded right now. Check your connection and try again.');
      })
      .finally(() => {
        if (active) setIsTributesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser?.explorerId, tributeLimit, tributesRetryTick]);

  // Load living perspectives (published stories + active user's drafts) from Firestore
  useEffect(() => {
    let active = true;
    setIsPerspectivesLoading(true);
    setPerspectivesError('');
    const activeId =
      currentUser?.explorerId ||
      (typeof localStorage !== 'undefined' ? localStorage.getItem('kalakatha_explorer_id') || undefined : undefined);
    fetchLivingPerspectives(activeId, (msg) => {
      if (active) setPerspectivesError(msg);
    })
      .then((loaded) => {
        if (active) setPerspectives(loaded);
      })
      .catch((err) => {
        console.warn('[App] Could not load living perspectives:', err);
        if (active) setPerspectivesError('Stories could not be loaded right now. Check your connection and try again.');
      })
      .finally(() => {
        if (active) setIsPerspectivesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser?.explorerId, perspectivesRetryTick]);

  // User session & live Firestore onSnapshot listener managed by UserContext

  // Sync theme to root class
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', isDark ? '#0D0C0B' : '#FAF6EE');
    syncAndroidSystemBarsAppearance(isDark);
  }, [isDark]);

  // Handle browser back / forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const hash = window.location.hash.replace(/^#/, '');
      if (hash) {
        const normalized = hash.startsWith('/') ? hash : `/${hash}`;
        window.history.replaceState({}, '', normalized);
        setCurrentPath(normalized);
        setIsLoginView(normalized === '/login');
      } else {
        const nextPath = window.location.pathname || '/';
        setCurrentPath(nextPath);
        setIsLoginView(nextPath === '/login');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // Custom navigation handler (HTML5 BrowserRouter pushState)
  const handleNavigate = (path: string) => {
    setIsLoginView(false);
    setCurrentPath(path);
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  };

  // Admin Exit
  const handleAdminExit = () => {
    setHasEntered(true);
    handleNavigate('/');
  };

  // Only decides what is shown. The data itself is protected by firestore.rules.
  const hasVerifiedAdminSession = Boolean(
    auth.currentUser?.emailVerified && currentUser && !currentUser.isGuest && currentUser.role === 'admin'
  );

  const handleOpenAdminPortal = () => {
    if (hasVerifiedAdminSession) {
      setIsAdminModalOpen(false);
      setIsLoginView(false);
      setHasEntered(true);
      handleNavigate('/admin');
    } else {
      setIsAdminModalOpen(true);
    }
  };

  const openAdminPortalRef = useRef(handleOpenAdminPortal);
  openAdminPortalRef.current = handleOpenAdminPortal;

  // -------------------------------------------------------------
  // TRIGGER 1: Global Keyboard Shortcut (Ctrl+Shift+K / Cmd+Shift+K)
  // -------------------------------------------------------------
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key.toLowerCase() === 'k' || e.code === 'KeyK')) {
        e.preventDefault();
        openAdminPortalRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // -------------------------------------------------------------
  // TRIGGER 2: Rhythmic Alternating Header Tap (Logo, Name x 3 = 6 clicks in 8s)
  // -------------------------------------------------------------
  const tapHistoryRef = useRef<{ target: 'logo' | 'name'; time: number }[]>([]);

  const handleRhythmicTap = (target: 'logo' | 'name'): boolean => {
    const now = Date.now();
    const history = tapHistoryRef.current.filter((t) => now - t.time <= 8000);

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
        openAdminPortalRef.current();
        return true;
      }
    } else if (target === 'logo') {
      tapHistoryRef.current = [{ target: 'logo', time: now }];
    } else {
      tapHistoryRef.current = [];
    }
    return false;
  };

  // -------------------------------------------------------------
  // TRIGGER 3: Direct Route (/admin)
  // -------------------------------------------------------------
  useEffect(() => {
    if (isAuthLoading) return;
    if (currentPath === '/admin' && !hasVerifiedAdminSession) {
      setIsAdminModalOpen(true);
    }
  }, [currentPath, hasVerifiedAdminSession, isAuthLoading]);

  // Determine current view from route
  const getTraditionKeyFromPath = (path: string): TraditionKey | null => {
    const match = path.match(/^\/tradition\/(kalamkari|warli|madhubani|gond|phad)(?:\/|$)/i);
    if (!match) return null;
    return match[1].toLowerCase() as TraditionKey;
  };

  const activeTraditionKey = getTraditionKeyFromPath(currentPath);
  const activeTradition = activeTraditionKey ? TRADITIONS[activeTraditionKey] : null;
  const isArchives = currentPath === '/archives' || currentPath === '/archive';
  const isParallelCanvases = currentPath === '/parallel-canvases' || currentPath === '/parallel';
  const isRasayanaStudio = currentPath === '/prayoga/rasayana' || currentPath === '/rasayana';
  const isPerspectives =
    currentPath === '/prayoga/perspectives' ||
    currentPath === '/hall-of-perspectives' ||
    currentPath === '/perspectives';
  const isPerspectivesSubmit =
    currentPath === '/prayoga/perspectives/submit' ||
    currentPath === '/hall-of-perspectives/submit' ||
    currentPath === '/perspectives/submit';
  const isLineageSubmit = currentPath === '/lineage/submit';
  const isLineage = currentPath === '/lineage';
  // The home page shows a few artworks. The gallery loads more of them.
  useEffect(() => {
    if (isLineage) setTributeLimit((current) => Math.max(current, GALLERY_STEP));
  }, [isLineage]);
  const isMagazinesHub = currentPath === '/magazines';
  const isMagazineCompleteParchment =
    currentPath === '/magazine-complete-parchment-terracotta';
  const isMagazineCompleteKohl = currentPath === '/magazine-complete-kohl-mustard';
  const isMagazineCompactParchment =
    currentPath === '/magazine-compact-parchment-terracotta';
  const isMagazineCompactKohl = currentPath === '/magazine-compact-kohl-mustard';
  const printSetting = printSettingForPath(currentPath);
  const isHome = currentPath === '/' || currentPath === '' || currentPath === '/cover';
  const isAdminRoute = currentPath === '/admin';
  const isAdminPending = isAdminRoute && isAuthLoading;
  const isAdminView = hasVerifiedAdminSession && isAdminRoute;
  const isKnownRoute = Boolean(
    isHome ||
      isLoginView ||
      isAdminRoute ||
      activeTradition ||
      isArchives ||
      isParallelCanvases ||
      isRasayanaStudio ||
      isPerspectives ||
      isPerspectivesSubmit ||
      isLineage ||
      isLineageSubmit ||
      isMagazinesHub ||
      isMagazineCompleteParchment ||
      isMagazineCompleteKohl ||
      isMagazineCompactParchment ||
      isMagazineCompactKohl ||
      printSetting
  );

  // The name in the browser tab follows the page
  useEffect(() => {
    document.title = getPageTitle(isLoginView ? '/login' : currentPath, activeTradition?.name);
  }, [isLoginView, currentPath, activeTradition]);

  // -------------------------------------------------------------
  // Curatorial Time-Dilated Portal Transition
  // 1. 'dimming': Slowly fades current view into sanctum black (#0D0C0B) over 500ms
  // 2. 'holding': Swaps the underlying view seamlessly behind the opaque sanctum curtain
  // 3. 'brightening': Gently dissolves the darkness over 700ms, slowly brightening the new view
  // -------------------------------------------------------------
  const [portalTransitionStage, setPortalTransitionStage] = useState<'idle' | 'dimming' | 'holding' | 'brightening'>('idle');
  const portalTransitionTimersRef = useRef<number[]>([]);
  const isPortalTransitioningRef = useRef(false);

  useEffect(() => {
    return () => {
      portalTransitionTimersRef.current.forEach((timer) => window.clearTimeout(timer));
      portalTransitionTimersRef.current = [];
      isPortalTransitioningRef.current = false;
    };
  }, []);

  const schedulePortalTransition = (callback: () => void, delay: number) => {
    const timer = window.setTimeout(() => {
      portalTransitionTimersRef.current = portalTransitionTimersRef.current.filter(
        (pendingTimer) => pendingTimer !== timer
      );
      callback();
    }, delay);
    portalTransitionTimersRef.current.push(timer);
  };

  const executePortalTransition = (onSwap: () => void) => {
    if (isPortalTransitioningRef.current) {
      portalTransitionTimersRef.current.forEach((timer) => window.clearTimeout(timer));
      portalTransitionTimersRef.current = [];
    }
    isPortalTransitioningRef.current = true;
    setPortalTransitionStage('dimming');

    schedulePortalTransition(() => {
      setPortalTransitionStage('holding');
      onSwap();

      schedulePortalTransition(() => {
        setPortalTransitionStage('brightening');

        schedulePortalTransition(() => {
          setPortalTransitionStage('idle');
          isPortalTransitioningRef.current = false;
        }, 720);
      }, 60);
    }, 500);
  };

  // Recover seamlessly after an Android WebView Google OAuth redirect or unresolved redirect error
  useEffect(() => {
    if (isAuthLoading) return;

    if (authError) {
      if (resolvedRedirectSource) {
        consumeResolvedRedirectSource();
      }
      if (wasLoginPending) {
        setIsLoginView(true);
      } else {
        // Nobody was logging in, so the visitor still goes on to the page from the link
        clearAuthError();
      }
      return;
    }

    if (needsProfileCompletion) {
      if (resolvedRedirectSource) {
        consumeResolvedRedirectSource();
      }
      setIsLoginView(true);
      return;
    }

    if (resolvedRedirectSource) {
      const source = consumeResolvedRedirectSource();
      if (auth.currentUser && currentUser && !currentUser.isGuest) {
        if (source === 'admin' && hasVerifiedAdminSession) {
          setIsAdminModalOpen(false);
          setIsLoginView(false);
          setHasEntered(true);
          handleNavigate('/admin');
        } else {
          setIsLoginView(false);
          setHasEntered(true);
          handleNavigate('/');
        }
      } else {
        setIsLoginView(true);
      }
    }
  }, [
    isAuthLoading,
    authError,
    clearAuthError,
    wasLoginPending,
    needsProfileCompletion,
    resolvedRedirectSource,
    consumeResolvedRedirectSource,
    currentUser,
    hasVerifiedAdminSession,
  ]);

  const isPersistedGuestSession = (() => {
    if (currentUser?.isGuest) return true;
    try {
      return (
        localStorage.getItem('kalakatha_is_guest') === 'true' &&
        localStorage.getItem('kalakatha_explorer_id') === 'guest_explorer'
      );
    } catch {
      return false;
    }
  })();

  const hasValidAuthSession = Boolean(
    auth.currentUser && currentUser && !currentUser.isGuest && !needsProfileCompletion
  );
  const hasActiveExplorerAccess = hasValidAuthSession || isPersistedGuestSession;

  // Daily totals: how many visits, and which pages people open. No names and no IDs.
  useEffect(() => {
    countVisit();
    sendWaitingInsights();
    window.addEventListener('online', sendWaitingInsights);
    return () => window.removeEventListener('online', sendWaitingInsights);
  }, []);

  const isPageOpen =
    !isLoginView && !isAdminRoute && (currentPath.startsWith('/magazine') || (hasEntered && hasActiveExplorerAccess));
  useEffect(() => {
    if (isPageOpen) countPageView(currentPath);
  }, [isPageOpen, currentPath]);

  const handleOpenFromCover = () => {
    executePortalTransition(() => {
      if (hasActiveExplorerAccess) {
        setHasEntered(true);
        handleNavigate('/');
      } else {
        setIsLoginView(true);
        setCurrentPath('/login');
        if (window.location.pathname !== '/login') {
          window.history.pushState({}, '', '/login');
        }
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      }
    });
  };

  const handleEnterFromLogin = (user: UserProfile, destinationPath: string = '/') => {
    executePortalTransition(() => {
      void loginUser(user);
      setIsLoginView(false);
      setHasEntered(true);
      handleNavigate(destinationPath);
    });
  };

  const handleBackToCover = () => {
    setIsLoginView(false);
    setHasEntered(false);
    handleNavigate('/');
  };

  const openMagazinePrint = (edition: EditionId) => {
    const setting = PRINT_SETTINGS.find((option) => option.edition === edition);
    if (setting) handleNavigate(setting.path);
  };

  // Another setting on the same page, so the page does not jump to the top
  const choosePrintSetting = (setting: PrintSetting) => {
    window.history.replaceState({}, '', setting.path);
    setCurrentPath(setting.path);
  };

  const handleBackFromMagazines = () => {
    if (hasActiveExplorerAccess) {
      setHasEntered(true);
      handleNavigate('/');
    } else {
      setHasEntered(false);
      handleNavigate('/');
    }
  };

  return (
    <PortalErrorBoundary>
      {isAdminPending ? (
        <div
          className={`min-h-screen flex items-center justify-center p-6 ${
            isDark ? 'bg-[#0D0C0B] text-[#EDE5D8]' : 'bg-[#FAF6EE] text-[#181513]'
          }`}
        >
          <div className="text-center space-y-2">
            <span className="text-[13px] font-bold opacity-60 block">
              Admin
            </span>
            <p className="font-serif text-xl font-normal">Signing you back in…</p>
          </div>
        </div>
      ) : isAdminView ? (
        <Suspense
          fallback={
            <p role="status" className={`min-h-screen p-10 text-center ${isDark ? 'bg-night text-moon' : 'bg-paper text-ink'}`}>
              Loading the admin portal…
            </p>
          }
        >
          <AdminDashboardView isDark={isDark} onExit={handleAdminExit} />
        </Suspense>
      ) : isLoginView ? (
        <LoginView
          isDark={isDark}
          onEnter={(user) => handleEnterFromLogin(user, '/')}
          onBack={handleBackToCover}
        />
      ) : printSetting ? (
        <MagazinePrintView
          isDark={isDark}
          onToggleTheme={toggleTheme}
          setting={printSetting}
          onChooseSetting={choosePrintSetting}
          onBack={() =>
            handleNavigate(
              printSetting.edition === 'Complete_Edition'
                ? '/magazine-complete-parchment-terracotta'
                : '/magazine-compact-parchment-terracotta'
            )
          }
        />
      ) : isMagazinesHub ? (
        <MagazinesReaderView
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onBack={handleBackFromMagazines}
          onPrint={openMagazinePrint}
        />
      ) : isMagazineCompleteParchment || isMagazineCompleteKohl ? (
        <MagazinesReaderView
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onBack={handleBackFromMagazines}
          onPrint={openMagazinePrint}
          initialEdition="Complete_Edition"
        />
      ) : isMagazineCompactParchment || isMagazineCompactKohl ? (
        <MagazinesReaderView
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onBack={handleBackFromMagazines}
          onPrint={openMagazinePrint}
          initialEdition="Compact_Version"
        />
      ) : (!hasEntered && currentPath === '/') || currentPath === '/cover' ? (
        <LandingCoverView
          onOpen={handleOpenFromCover}
          onOpenMagazines={() => handleNavigate('/magazines')}
          isOpening={portalTransitionStage !== 'idle'}
          onTapLogo={() => handleRhythmicTap('logo')}
          onTapName={() => handleRhythmicTap('name')}
        />
      ) : !isKnownRoute ? (
        <div
          className={`min-h-screen transition-colors duration-300 font-sans flex flex-col justify-between ${
            isDark ? 'bg-[#0D0C0B] text-[#EDE5D8] sanctum-grain' : 'bg-[#FAF6EE] text-[#181513] parchment-grain'
          }`}
        >
          <main className="grow flex items-center justify-center">
            <NotFoundView isDark={isDark} onNavigate={handleNavigate} />
          </main>
        </div>
      ) : !isAdminRoute && isAuthLoading ? (
        <div
          className={`min-h-screen flex items-center justify-center p-6 ${
            isDark ? 'bg-[#0D0C0B] text-[#EDE5D8]' : 'bg-[#FAF6EE] text-[#181513]'
          }`}
        >
          <div className="text-center space-y-2">
            <span className="text-[13px] font-bold opacity-60 block">
              KalāKathā
            </span>
            <p className="font-serif text-xl font-normal">Loading…</p>
          </div>
        </div>
      ) : !isAdminRoute && !hasActiveExplorerAccess ? (
        <LoginView
          isDark={isDark}
          onEnter={(user) =>
            handleEnterFromLogin(
              user,
              currentPath && currentPath !== '/cover' ? currentPath : '/'
            )
          }
          onBack={handleBackToCover}
        />
      ) : (
        <div
      className={`min-h-screen transition-colors duration-300 font-sans flex flex-col justify-between selection:bg-[#B33925] selection:text-[#FAF6EE] ${isDark
        ? 'bg-[#0D0C0B] text-[#EDE5D8] sanctum-grain'
        : 'bg-[#FAF6EE] text-[#181513] parchment-grain'
        }`}
    >
      {/* History Scroll Restoration */}
      <ScrollRestorationHandler />

      {/* Sticky Top Announcement Ribbon */}
      <AnnouncementRibbon isDark={isDark} />

      {/* Explorer Live Toast Notification */}
      {userToastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 left-4 sm:left-auto sm:right-6 sm:max-w-sm z-[90] flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-2xl border animate-fade-in bg-[#181614] text-[#EDE5D8] border-[#EBB146]"
        >
          <span className="text-sm font-medium leading-snug">{userToastMessage}</span>
        </div>
      )}

      {/* Stitch-styled Navigation Header */}
      <Navbar
        currentPath={currentPath}
        onNavigate={handleNavigate}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onOpenAccount={() => setIsAccountOpen(true)}
        onOpenAbout={() => setIsAboutOpen(true)}
        isAboutOpen={isAboutOpen}
        onToggleAskAi={() => setIsAskAiOpen(!isAskAiOpen)}
        isAskAiOpen={isAskAiOpen}
        onTapLogo={() => handleRhythmicTap('logo')}
        onTapName={() => handleRhythmicTap('name')}
      />

      <AccountDrawer
        isOpen={isAccountOpen}
        isDark={isDark}
        user={currentUser}
        onClose={() => setIsAccountOpen(false)}
        onSignOut={async () => {
          await logoutUser();
          setIsAccountOpen(false);
          setHasEntered(false);
          setIsLoginView(false);
          handleNavigate('/');
        }}
        onDeleteAccount={() => {
          setIsAccountOpen(false);
          setIsDeleteAccountOpen(true);
        }}
        onOpenFeedback={() => {
          setActiveFeedbackDraft(null);
          setIsAccountOpen(false);
          setIsFeedbackOpen(true);
        }}
        feedbackDrafts={feedbackDrafts}
        onResumeFeedbackDraft={(draft) => {
          setActiveFeedbackDraft(draft);
          setIsAccountOpen(false);
          setIsFeedbackOpen(true);
        }}
        onDiscardFeedbackDraft={(id) => {
          setFeedbackDrafts((prev) => prev.filter((d) => d.id !== id));
          if (activeFeedbackDraft?.id === id) {
            setActiveFeedbackDraft(null);
          }
          deleteUserFeedbackDraft(currentUser?.explorerId, id);
        }}
      />

      {isDeleteAccountOpen && (
        <DeleteAccountModal
          isDark={isDark}
          onClose={() => setIsDeleteAccountOpen(false)}
          onDeleted={() => {
            setIsDeleteAccountOpen(false);
            setHasEntered(false);
            handleNavigate('/');
          }}
        />
      )}

      {isFeedbackOpen && (
        <FeedbackModal
          isDark={isDark}
          currentUser={currentUser}
          initialDraft={activeFeedbackDraft}
          onClose={() => {
            setIsFeedbackOpen(false);
            setActiveFeedbackDraft(null);
          }}
          onSaveDraft={(draft) => {
            setFeedbackDrafts((prev) => {
              const exists = prev.some((d) => d.id === draft.id);
              if (exists) {
                return prev.map((d) => (d.id === draft.id ? draft : d));
              }
              return [draft, ...prev];
            });
            setActiveFeedbackDraft(draft);
            return saveUserFeedbackDraft(currentUser?.explorerId || 'anonymous', draft);
          }}
          onSuccess={() => {
            if (activeFeedbackDraft) {
              const discardId = activeFeedbackDraft.id;
              setFeedbackDrafts((prev) => prev.filter((d) => d.id !== discardId));
              setActiveFeedbackDraft(null);
              deleteUserFeedbackDraft(currentUser?.explorerId, discardId);
            }
            setCurrentUser((prev) => (prev ? { ...prev, feedbackSubmitted: true } : prev));
          }}
        />
      )}

      {/* About KalāKathā: Curator's Note Modal */}
      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
        isDark={isDark}
      />

      {/* Main Content Area: Routes to Tradition View, Dedicated Archives View, or Homepage */}
      <main className="w-full max-w-full overflow-x-hidden grow">
        {isLineageSubmit ? (
          <SubmitTributeView
            isDark={isDark}
            currentUser={currentUser}
            initialDraft={editingDraftTribute}
            onCancel={() => {
              setEditingDraftTribute(null);
              handleNavigate('/lineage');
            }}
            onSaveDraft={(draftTribute) => {
              setTributes((prev) => {
                const exists = prev.some((t) => t.id === draftTribute.id);
                if (exists) {
                  return prev.map((t) => (t.id === draftTribute.id ? draftTribute : t));
                }
                return [draftTribute, ...prev];
              });
              setEditingDraftTribute(draftTribute);
            }}
            onPublish={(tribute) => {
              setTributes((prev) => {
                const exists = prev.some((t) => t.id === tribute.id);
                if (exists) {
                  return prev.map((t) => (t.id === tribute.id ? tribute : t));
                }
                return [tribute, ...prev];
              });
              setEditingDraftTribute(null);
              handleNavigate('/lineage');
            }}
          />
        ) : isLineage ? (
          <HallOfLineageView
            tributes={tributes}
            isLoading={isTributesLoading && tributes.length <= MOCK_TRIBUTES.length}
            hasMore={hasMoreTributes}
            isLoadingMore={isTributesLoading}
            onLoadMore={() => setTributeLimit((current) => current + GALLERY_STEP)}
            error={tributesError}
            onRetry={() => setTributesRetryTick((n) => n + 1)}
            isDark={isDark}
            currentUser={currentUser}
            onNavigateHome={() => handleNavigate('/')}
            onAddTribute={() => {
              setEditingDraftTribute(null);
              handleNavigate('/lineage/submit');
            }}
            onEditDraft={(draftTribute) => {
              setEditingDraftTribute(draftTribute);
              handleNavigate('/lineage/submit');
            }}
            onUpdateTribute={(updated) => {
              setTributes((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
            }}
            onDeleteTribute={(id) => {
              setTributes((prev) => prev.filter((t) => t.id !== id));
              if (editingDraftTribute?.id === id) {
                setEditingDraftTribute(null);
              }
              deleteCommunityTribute(id, currentUser?.explorerId);
            }}
          />
        ) : isPerspectivesSubmit ? (
          <SubmitPerspectiveView
            isDark={isDark}
            currentUser={currentUser}
            initialDraft={editingDraftPerspective}
            onCancel={() => {
              setEditingDraftPerspective(null);
              handleNavigate('/prayoga/perspectives');
            }}
            onSaveDraft={(draftPerspective) => {
              setPerspectives((prev) => {
                const exists = prev.some((p) => p.id === draftPerspective.id);
                if (exists) {
                  return prev.map((p) => (p.id === draftPerspective.id ? draftPerspective : p));
                }
                return [draftPerspective, ...prev];
              });
              setEditingDraftPerspective(draftPerspective);
            }}
            onPublish={(savedPerspective) => {
              setPerspectives((prev) => {
                const exists = prev.some((p) => p.id === savedPerspective.id);
                if (exists) {
                  return prev.map((p) => (p.id === savedPerspective.id ? savedPerspective : p));
                }
                return [savedPerspective, ...prev];
              });
              setEditingDraftPerspective(null);
              handleNavigate('/prayoga/perspectives');
            }}
          />
        ) : isPerspectives ? (
          <HallOfPerspectivesView
            perspectives={perspectives}
            isLoading={isPerspectivesLoading}
            error={perspectivesError}
            onRetry={() => setPerspectivesRetryTick((n) => n + 1)}
            isDark={isDark}
            currentUser={currentUser}
            onNavigateHome={() => handleNavigate('/')}
            onShareStory={() => {
              setEditingDraftPerspective(null);
              handleNavigate('/prayoga/perspectives/submit');
            }}
            onEditStory={(draft) => {
              setEditingDraftPerspective(draft);
              handleNavigate('/prayoga/perspectives/submit');
            }}
            onUpsertPerspective={(saved) => {
              setPerspectives((prev) => {
                const exists = prev.some((p) => p.id === saved.id);
                if (exists) {
                  return prev.map((p) => (p.id === saved.id ? saved : p));
                }
                return [saved, ...prev];
              });
            }}
            onDeletePerspective={(id) => {
              setPerspectives((prev) => prev.filter((p) => p.id !== id));
              if (editingDraftPerspective?.id === id) {
                setEditingDraftPerspective(null);
              }
              deleteLivingPerspective(id, currentUser?.explorerId);
            }}
          />
        ) : isParallelCanvases ? (
          <ParallelCanvasesView
            isDark={isDark}
            onNavigateHome={() => handleNavigate('/')}
          />
        ) : isRasayanaStudio ? (
          <RasayanaStudioView
            isDark={isDark}
            onNavigateHome={() => handleNavigate('/')}
          />
        ) : activeTradition ? (
          <TraditionDetailView
            key={activeTradition.key}
            tradition={activeTradition}
            onNavigateHome={() => handleNavigate('/')}
            onNavigateToLineage={() => handleNavigate('/lineage')}
            onNavigateToPaintLab={() => handleNavigate('/prayoga/rasayana')}
            isDark={isDark}
            userName={currentUser?.name}
          />
        ) : isArchives ? (
          <ArchivesView
            onNavigate={handleNavigate}
            isDark={isDark}
          />
        ) : isHome ? (
          <HomeView
            onNavigate={handleNavigate}
            isDark={isDark}
            tributes={tributes}
            perspectives={perspectives}
          />
        ) : isAdminRoute ? (
          <div className="min-h-[65vh] flex items-center justify-center p-6">
            <div
              className={`max-w-md w-full rounded-2xl border p-8 text-center shadow-lg space-y-4 ${
                isDark ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]' : 'bg-[#F4EFE5] border-[#E0D7C7] text-[#181513]'
              }`}
            >
              <span className="text-[13px] font-bold opacity-60 block">
                Admin
              </span>
              <h1 className="font-serif text-2xl font-normal">Admins only</h1>
              <p className="text-sm opacity-75 leading-relaxed">
                Sign in with an admin account to open this page.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdminModalOpen(true)}
                  className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                    isDark
                      ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#F2BE5E]'
                      : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#8F2C1B]'
                  }`}
                >
                  Sign in as admin
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigate('/')}
                  className="px-5 py-2.5 rounded-lg border border-current/20 text-sm font-semibold hover:bg-current/5 transition-colors cursor-pointer"
                >
                  Go home
                </button>
              </div>
            </div>
          </div>
        ) : (
          <NotFoundView
            onNavigate={handleNavigate}
            isDark={isDark}
          />
        )}
      </main>

      {/* KalāKathā AI Curatorial Assistant Widget */}
      <KalaKathaAiWidget
        isOpen={isAskAiOpen}
        onClose={() => setIsAskAiOpen(false)}
        isDark={isDark}
        onNavigate={handleNavigate}
        userId={currentUser?.explorerId || null}
        currentPath={currentPath}
      />

      <Footer
        isDark={isDark}
        onNavigate={handleNavigate}
        onOpenAbout={() => setIsAboutOpen(true)}
        onOpenFeedback={() => {
          setActiveFeedbackDraft(null);
          setIsFeedbackOpen(true);
        }}
      />
        </div>
      )}

      {/* Curatorial Governance Portal Sign-In Modal (Ctrl+Shift+K, 6-tap Logo/Name, or /admin) */}
      <AdminAccessModal
        isDark={isDark}
        isOpen={isAdminModalOpen}
        onClose={() => {
          setIsAdminModalOpen(false);
          if (currentPath === '/admin' || window.location.pathname === '/admin') {
            handleNavigate('/');
          }
        }}
        onSuccess={() => {
          setIsAdminModalOpen(false);
          setIsLoginView(false);
          setHasEntered(true);
          handleNavigate('/admin');
        }}
      />

      {/* In-app Android APK update prompt (never shown on regular web browsers) */}
      <AppUpdateModal isDark={isDark} />

      {/* Curatorial Time-Dilated Portal Transition Veil */}
      <div
        className={`fixed inset-0 z-100 pointer-events-none bg-[#0D0C0B] transition-opacity ${
          portalTransitionStage === 'dimming' || portalTransitionStage === 'holding'
            ? 'duration-500 ease-in-out opacity-100'
            : portalTransitionStage === 'brightening'
            ? 'duration-700 ease-out opacity-0'
            : 'opacity-0 duration-300'
        }`}
        aria-hidden="true"
      />
    </PortalErrorBoundary>
  );
}
