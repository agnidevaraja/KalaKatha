import React, { lazy, Suspense, useState, useEffect, useRef } from 'react';
import { auth } from './lib/firebase';
import { Navbar } from './components/Navbar';
import { AnnouncementRibbon } from './components/AnnouncementRibbon';
import { Footer } from './components/Footer';
import { AccountDrawer } from './components/AccountDrawer';
import { FeedbackModal, FeedbackDraft } from './components/FeedbackModal';
import { AboutModal } from './components/AboutModal';
import { KalaKathaAiWidget } from './components/KalaKathaAiWidget';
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

const HomeView = lazy(() => import('./views/HomeView').then(({ HomeView }) => ({ default: HomeView })));
const ArchivesView = lazy(() => import('./views/ArchivesView').then(({ ArchivesView }) => ({ default: ArchivesView })));
const TraditionDetailView = lazy(() =>
  import('./views/TraditionDetailView').then(({ TraditionDetailView }) => ({ default: TraditionDetailView }))
);
const LandingCoverView = lazy(() =>
  import('./views/LandingCoverView').then(({ LandingCoverView }) => ({ default: LandingCoverView }))
);
const LoginView = lazy(() => import('./views/LoginView').then(({ LoginView }) => ({ default: LoginView })));
const AdminDashboardView = lazy(() =>
  import('./views/AdminDashboardView').then(({ AdminDashboardView }) => ({ default: AdminDashboardView }))
);
const HallOfLineageView = lazy(() =>
  import('./views/HallOfLineageView').then(({ HallOfLineageView }) => ({ default: HallOfLineageView }))
);
const HallOfPerspectivesView = lazy(() =>
  import('./views/HallOfPerspectivesView').then(({ HallOfPerspectivesView }) => ({ default: HallOfPerspectivesView }))
);
const SubmitTributeView = lazy(() =>
  import('./views/SubmitTributeView').then(({ SubmitTributeView }) => ({ default: SubmitTributeView }))
);
const SubmitPerspectiveView = lazy(() =>
  import('./views/SubmitPerspectiveView').then(({ SubmitPerspectiveView }) => ({ default: SubmitPerspectiveView }))
);
const ParallelCanvasesView = lazy(() =>
  import('./views/ParallelCanvasesView').then(({ ParallelCanvasesView }) => ({ default: ParallelCanvasesView }))
);
const RasayanaStudioView = lazy(() =>
  import('./views/RasayanaStudioView').then(({ RasayanaStudioView }) => ({ default: RasayanaStudioView }))
);
const NotFoundView = lazy(() =>
  import('./views/NotFoundView').then(({ NotFoundView }) => ({ default: NotFoundView }))
);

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
  const [isDark, setIsDark] = useState<boolean>(false);

  // Active authenticated user state from UserContext (real-time onSnapshot)
  const {
    currentUser,
    needsProfileCompletion,
    setCurrentUser,
    loginUser,
    logoutUser,
    toastMessage: userToastMessage,
  } = useUser();

  // Local login screen / account drawer / feedback modal state
  const [isLoginView, setIsLoginView] = useState<boolean>(false);
  const [isAccountOpen, setIsAccountOpen] = useState<boolean>(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState<boolean>(false);
  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);

  // Hall of Living Lineage: community tributes synced from Firestore + baseline exhibits
  const [tributes, setTributes] = useState<CommunityTribute[]>(MOCK_TRIBUTES);
  const [isTributesLoading, setIsTributesLoading] = useState<boolean>(true);
  const [editingDraftTribute, setEditingDraftTribute] = useState<CommunityTribute | null>(null);

  // Hall of Living Perspectives: community stories & drafts synced from Firestore + baseline reflections
  const [perspectives, setPerspectives] = useState<LivingPerspective[]>(MOCK_PERSPECTIVES);
  const [isPerspectivesLoading, setIsPerspectivesLoading] = useState<boolean>(true);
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

  // Sync user lineage drafts from Firestore and merge into tributes list for "My Submissions"
  useEffect(() => {
    if (!currentUser?.explorerId) return;
    let active = true;
    fetchUserLineageDrafts(currentUser.explorerId).then((userDrafts) => {
      if (active && userDrafts.length > 0) {
        setTributes((prev) => {
          const draftIds = new Set(userDrafts.map((d) => d.id));
          const filtered = prev.filter((t) => !draftIds.has(t.id));
          return [...userDrafts, ...filtered];
        });
      }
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

  // Load community tributes from Firestore on mount & when active user changes
  useEffect(() => {
    let active = true;
    setIsTributesLoading(true);
    fetchCommunityTributes(undefined, currentUser?.explorerId)
      .then((loaded) => {
        if (active) setTributes(loaded);
      })
      .finally(() => {
        if (active) setIsTributesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser?.explorerId]);

  // Load living perspectives (published stories + active user's drafts) from Firestore
  useEffect(() => {
    let active = true;
    setIsPerspectivesLoading(true);
    const activeId =
      currentUser?.explorerId ||
      (typeof localStorage !== 'undefined' ? localStorage.getItem('kalakatha_explorer_id') || undefined : undefined);
    fetchLivingPerspectives(activeId)
      .then((loaded) => {
        if (active) setPerspectives(loaded);
      })
      .finally(() => {
        if (active) setIsPerspectivesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentUser?.explorerId]);

  // User session & live Firestore onSnapshot listener managed by UserContext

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
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  };

  // Admin Exit
  const handleAdminExit = () => {
    handleNavigate('/');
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
  const isHome = currentPath === '/' || currentPath === '' || currentPath === '/cover';
  const isAdminView = currentUser?.role === 'admin' && currentPath === '/admin';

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
    if (isPortalTransitioningRef.current) return;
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

  const handleOpenFromCover = () => {
    executePortalTransition(() => {
      const isValidGuest =
        Boolean(currentUser?.isGuest) ||
        (localStorage.getItem('kalakatha_is_guest') === 'true' &&
          localStorage.getItem('kalakatha_explorer_id') === 'guest_explorer');
      const hasValidAuthSession = Boolean(
        auth.currentUser && currentUser && !currentUser.isGuest && !needsProfileCompletion
      );

      if (hasValidAuthSession || isValidGuest) {
        setHasEntered(true);
        handleNavigate('/');
      } else {
        setIsLoginView(true);
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      }
    });
  };

  const handleEnterFromLogin = (user: UserProfile) => {
    executePortalTransition(() => {
      loginUser(user);
      setIsLoginView(false);
      setHasEntered(true);
      handleNavigate('/');
    });
  };

  return (
    <>
      <Suspense fallback={null}>
      {isAdminView ? (
        <AdminDashboardView
          isDark={isDark}
          onExit={handleAdminExit}
        />
      ) : isLoginView ? (
        <LoginView
          isDark={isDark}
          onEnter={handleEnterFromLogin}
          onBack={() => setIsLoginView(false)}
        />
      ) : (!hasEntered && currentPath === '/') || currentPath === '/cover' ? (
        <LandingCoverView
          onOpen={handleOpenFromCover}
          isOpening={portalTransitionStage !== 'idle'}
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
          className="fixed top-20 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-2xl border animate-fade-in bg-[#181614] text-[#EDE5D8] border-[#EBB146] max-w-md"
        >
          <span className="text-xs font-medium leading-snug">{userToastMessage}</span>
        </div>
      )}

      {/* Stitch-styled Navigation Header */}
      <Navbar
        currentPath={currentPath}
        onNavigate={handleNavigate}
        isDark={isDark}
        onToggleTheme={() => setIsDark(!isDark)}
        onOpenAccount={() => setIsAccountOpen(true)}
        onOpenAbout={() => setIsAboutOpen(true)}
        isAboutOpen={isAboutOpen}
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
            saveUserFeedbackDraft(currentUser?.explorerId || 'anonymous', draft);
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
            isLoading={isTributesLoading}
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
        ) : (
          <NotFoundView
            onNavigate={handleNavigate}
            isDark={isDark}
          />
        )}
      </main>

      {/* KalāKathā AI Curatorial Assistant Widget */}
      <KalaKathaAiWidget isDark={isDark} onNavigate={handleNavigate} userId={currentUser?.explorerId || null} />

      {/* Footer with official logo lockup and archival links */}
      <Footer isDark={isDark} onNavigate={handleNavigate} />
        </div>
      )}
      </Suspense>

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
    </>
  );
}
