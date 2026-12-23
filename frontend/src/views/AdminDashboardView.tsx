import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  collection,
  getDocs,
  doc,
  writeBatch,
  Timestamp,
  onSnapshot,
  query,
  orderBy,
  limit,
  deleteDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  type DocumentReference,
} from 'firebase/firestore';
import {
  logRoleUpdated,
  logExplorerDeleted,
  clearTelemetryLogs,
  logTelemetryEvent,
  TelemetryEventRecord,
} from '../lib/telemetry';
import { TRADITION_SEALS } from '../data/certificateData';
import { auth, db } from '../lib/firebase';
import { TRADITIONS } from '../data/traditionsData';
import { GRADE_ROLE_OPTIONS } from '../data/formOptions';
import { CustomSelect } from '../components/CustomSelect';
import { CommunityTribute } from '../types/communityTribute';
import { LivingPerspective, LivingPerspectiveCategory } from '../types/livingPerspective';
import { TRIBUTE_TRADITION_LABELS } from '../data/mockTributes';
import {
  TributeDossierModal,
  formatTributeDate,
} from '../components/lineage/TributeDossierModal';
import { PerspectiveReaderModal } from '../components/perspectives/PerspectiveReaderModal';
import { normalizeTimestampToIso, toPerspectiveStatus } from '../services/perspectiveService';
import { deletePostAsAdmin, type PostKind } from '../services/privatePostService';
import {
  AdminDoubleConfirmModal,
  AdminDestructiveAction,
} from '../components/admin/AdminDoubleConfirmModal';
import { useModalBackdropLock } from '../utils/adminSettings';
import { useSettings } from '../context/SettingsContext';
import { useUser } from '../context/UserContext';
import {
  exportTabularCSV,
  exportTabularJSON,
  exportTabularGoogleSheets,
  exportWrittenWordDoc,
  exportWrittenMarkdown,
  exportWrittenGoogleDocs,
  WrittenExportSection,
} from '../utils/adminExporters';
import {
  Users,
  CopperSeal,
  AstrolabeCompass,
  Search,
  Download,
  ParchmentFolio,
  FileSpreadsheet,
  FileJson,
  LogOut,
  RefreshSync,
  CloseX,
  Star,
  CheckCircle,
  Calendar,
  ChevronDown,
  KalamNib,
  Eye,
  Settings,
  Database,
  Lock,
  Unlock,
  Trash,
  Check,
  MudraOutline,
  MudraVerified,
  Clock,
  AlertTriangle,
  Layers,
  KharalMortar,
  EyeOff,
} from '../components/ArchivalIcons';

interface AdminDashboardViewProps {
  isDark: boolean;
  onExit: () => void;
}

interface UserRecord {
  uid?: string;
  explorerId: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  photoURL?: string | null;
  authProvider?: string;
  grade?: string;
  role?: 'explorer' | 'admin';
  createdAt?: unknown;
  lastActive?: unknown;
  motifsExplored?: string[];
  quizzes?: Record<
    string,
    {
      score: number;
      total?: number;
      tier?: string;
      completedAt?: unknown;
    }
  >;
  sealsEarned?: string[];
  certificatesGenerated?: Record<string, { score: number; tier: string; downloadedAt: unknown }>;
  rasayanaExperiments?: string[];
  parallelComparisons?: string[];
  feedbackSubmitted?: boolean;
}

interface FeedbackRecord {
  id: string;
  explorerId: string;
  name: string;
  grade: string;
  category: string;
  categoryOther?: string | null;
  rating: number;
  culturalAestheticRating?: number;
  navigationUsabilityRating?: number;
  interactiveLearningRating?: number;
  traditionFocus?: string;
  primaryObservations?: string;
  additionalNotes?: string;
  submittedAt?: unknown;
}

/** The three separate ratings. Feedback saved before these were recorded has none. */
const feedbackRatingParts = (f: FeedbackRecord): { label: string; value: string }[] =>
  [
    { label: 'Aesthetic', rating: f.culturalAestheticRating },
    { label: 'Navigation', rating: f.navigationUsabilityRating },
    { label: 'Learning', rating: f.interactiveLearningRating },
  ]
    .filter((part) => typeof part.rating === 'number')
    .map((part) => ({ label: part.label, value: `${part.rating} / 5` }));

// Build motif dictionary for human-readable labels
const MOTIF_MAP: Record<string, { title: string; tradition: string }> = {};
Object.values(TRADITIONS).forEach((tradition) => {
  tradition.hotspots.forEach((h) => {
    MOTIF_MAP[h.id] = {
      title: h.title || h.name,
      tradition: tradition.name,
    };
  });
});

const DESTRUCTIVE_ACTIONS: AdminDestructiveAction[] = [
  {
    id: 'purge_all_firestore_data',
    title: 'Confirm Complete Firestore Data Purge',
    badge: 'TOTAL ARCHIVAL RESET · DESTRUCTIVE',
    description: 'Purge All Accumulated Firestore Data',
    warningDetail:
      'Permanently deletes all accumulated accounts (users & draft subcollections), community tributes, written feedback reflections, telemetry event logs, and chatbot message histories stored in Cloud Firestore. Administrative app settings will be preserved/reset to pristine defaults.',
    confirmButtonLabel: 'Purge All Data…',
  },
  {
    id: 'purge_test_tributes',
    title: 'Confirm Test Tribute Purge',
    badge: 'COMMUNITY TRIBUTES · DESTRUCTIVE',
    description: 'Purge Test Tributes',
    warningDetail:
      'All community tributes currently stored in Firestore will be permanently deleted. This action cannot be undone.',
    confirmButtonLabel: 'Purge Records…',
  },
  {
    id: 'purge_living_perspectives',
    title: 'Confirm Living Perspectives Purge',
    badge: 'LIVING PERSPECTIVES · DESTRUCTIVE',
    description: 'Purge Living Perspectives',
    warningDetail:
      'All community stories and drafts currently stored in the living_perspectives Firestore collection will be permanently deleted. This action cannot be undone.',
    confirmButtonLabel: 'Purge Perspectives…',
  },
  {
    id: 'reset_quiz_telemetry',
    title: 'Confirm Quiz Telemetry Reset',
    badge: 'QUIZ TELEMETRY · DESTRUCTIVE',
    description: 'Reset Quiz Telemetry',
    warningDetail:
      'All student quiz completion logs, scores, and learner progress metrics in Firestore will be reset.',
    confirmButtonLabel: 'Reset Counters…',
  },
  {
    id: 'invalidate_cache',
    title: 'Confirm Client Cache Invalidation',
    badge: 'CLIENT STORAGE · CAUTION',
    description: 'Invalidate Client Cache',
    warningDetail:
      'Clears all client-side cached UI keys, discovered canvas motifs, and temporary application tokens.',
    confirmButtonLabel: 'Increment Version…',
  },
];

const CLEAR_AUDIT_LOG_ACTION: AdminDestructiveAction = {
  id: 'clear_telemetry',
  title: 'Confirm Audit Log Clearance',
  badge: 'TELEMETRY · DESTRUCTIVE',
  description: 'Clear the live telemetry audit log',
  warningDetail:
    'Permanently deletes every telemetry event from Cloud Firestore. This action cannot be undone.',
  confirmButtonLabel: 'Clear Audit Log…',
};

const FEATURED_TRADITION_OPTIONS = [
  'None',
  'Warli',
  'Kalamkari',
  'Phad',
  'Gond',
  'Madhubani',
];

/** Removes the private owner records that belong to purged posts. */
async function deleteOwnerRecords(kind: PostKind): Promise<void> {
  const snap = await getDocs(collection(db, 'post_owners'));
  const refs = snap.docs.filter((d) => d.data().kind === kind).map((d) => d.ref);
  if (refs.length > 0) await commitChunkedDeletes(refs);
}

async function commitChunkedDeletes(refs: DocumentReference[]): Promise<number> {
  for (let i = 0; i < refs.length; i += 400) {
    const batch = writeBatch(db);
    refs.slice(i, i + 400).forEach((ref) => batch.delete(ref));
    await batch.commit();
  }
  return refs.length;
}

// Contextual Dropdown Component for "Export Data" and "Export Text"
interface ExportDropdownProps {
  mode: 'data' | 'text';
  label?: string;
  isDark: boolean;
  onSelect: (option: string) => void;
}

const ContextualExportDropdown: React.FC<ExportDropdownProps> = ({
  mode,
  label,
  isDark,
  onSelect,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const options =
    mode === 'data'
      ? [
          { id: 'csv', label: 'Download CSV', icon: <FileSpreadsheet size={14} /> },
          { id: 'json', label: 'Export JSON', icon: <FileJson size={14} /> },
          { id: 'sheets', label: 'Open / Export to Google Sheets', icon: <FileSpreadsheet size={14} /> },
        ]
      : [
          { id: 'docx', label: 'Download Word Document (.docx)', icon: <ParchmentFolio size={14} /> },
          { id: 'gdocs', label: 'Export to Google Docs', icon: <ParchmentFolio size={14} /> },
          { id: 'markdown', label: 'Export Plain Text / Markdown', icon: <Download size={14} /> },
        ];

  const buttonLabel = label || (mode === 'data' ? 'Export Data' : 'Export Text');

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
          isDark
            ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8] hover:border-[#EBB146]/60'
            : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513] hover:border-[#B33925]/50'
        }`}
      >
        {mode === 'data' ? <Download size={13} /> : <ParchmentFolio size={13} />}
        <span>{buttonLabel}</span>
        <ChevronDown
          size={13}
          className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute right-0 mt-2 w-64 rounded-xl border shadow-2xl py-1.5 z-50 ${
            isDark
              ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]'
              : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
          }`}
        >
          <div className="px-3 py-1.5 border-b border-current/10 text-[10px] font-mono uppercase tracking-widest opacity-55">
            {mode === 'data' ? 'Structured / Tabular Format' : 'Long-Form / Written Document'}
          </div>
          {options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onSelect(opt.id);
              }}
              className={`w-full px-3.5 py-2.5 text-left text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                isDark ? 'hover:bg-[#221F1C] hover:text-[#EBB146]' : 'hover:bg-[#F2ECE1] hover:text-[#B33925]'
              }`}
            >
              <span className="opacity-75">{opt.icon}</span>
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  isDark,
  onExit,
}) => {
  // Primary Split Navigation: Tab 1 ("telemetry") vs Tab 2 ("controls")
  const [primaryTab, setPrimaryTab] = useState<'telemetry' | 'controls'>('telemetry');

  // Sub-filter within Tab 1 ("User Data & Telemetry")
  const [telemetrySection, setTelemetrySection] = useState<'all' | 'tributes' | 'perspectives' | 'cohorts' | 'feedback' | 'stream'>('all');

  const [usersList, setUsersList] = useState<UserRecord[]>([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackRecord[]>([]);
  const [tributesList, setTributesList] = useState<CommunityTribute[]>([]);
  const [perspectivesList, setPerspectivesList] = useState<LivingPerspective[]>([]);
  // Posts whose public record hides its owner: `{kind}_{postId}` -> posted by a guest?
  const [privateOwners, setPrivateOwners] = useState<Map<string, boolean>>(new Map());
  const [telemetryLogs, setTelemetryLogs] = useState<TelemetryEventRecord[]>([]);
  const [telemetryFilter, setTelemetryFilter] = useState<'all' | 'auth' | 'quizzes' | 'lineage' | 'lab'>('all');
  const [tributesFilter, setTributesFilter] = useState<'all' | 'pending' | 'published' | 'featured'>('all');
  const [perspectivesFilter, setPerspectivesFilter] = useState<'all' | 'pending' | 'published' | 'draft'>('all');
  const [studentToDelete, setStudentToDelete] = useState<UserRecord | null>(null);
  const [tributeToDelete, setTributeToDelete] = useState<CommunityTribute | null>(null);
  const [perspectiveToDelete, setPerspectiveToDelete] = useState<LivingPerspective | null>(null);
  const [selectedPerspective, setSelectedPerspective] = useState<LivingPerspective | null>(null);
  const [isClearingTelemetry, setIsClearingTelemetry] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string>('');
  const toastTimerRef = useRef<number | null>(null);

  // Tab 2: Administrative Controls state backed by Cloud Firestore app_settings/global
  const {
    preventModalBackdropClose,
    submissionsEnabled,
    autoApprove,
    requireTributeApproval,
    requireGuestApproval,
    announcementBanner,
    spotlightTradition,
    appCacheVersion,
    updateSetting,
  } = useSettings();
  const [lockModalBackdrops, setLockModalBackdrops] = useModalBackdropLock();
  const [localAnnouncement, setLocalAnnouncement] = useState<string>(
    announcementBanner?.message || ''
  );
  const [pendingAction, setPendingAction] = useState<AdminDestructiveAction | null>(null);
  const [isExecutingAction, setIsExecutingAction] = useState<boolean>(false);

  const { currentUser } = useUser();

  const activeAdminId = useMemo(() => {
    if (auth.currentUser?.uid) return auth.currentUser.uid;
    if (currentUser?.uid) return currentUser.uid;
    if (currentUser?.explorerId && currentUser.explorerId !== 'guest_explorer') {
      return currentUser.explorerId;
    }
    const adminFromList = usersList.find((u) => u.role === 'admin');
    return adminFromList ? adminFromList.explorerId : '';
  }, [currentUser, usersList]);

  // Under real Firebase Auth, security rules verify request.auth.uid directly; no wipe window write needed
  const openAdminWipeWindow = async (_adminId: string) => Promise.resolve();
  const closeAdminWipeWindow = async (_adminId: string) => Promise.resolve();

  useEffect(() => {
    setLocalAnnouncement(announcementBanner?.message || '');
  }, [announcementBanner?.message]);

  // Filters for Explorer Quiz Telemetry
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('All Grades / Roles');

  // Selected student for Drill-down Dossier Drawer
  const [selectedStudent, setSelectedStudent] = useState<UserRecord | null>(null);

  // Selected community tribute for Dossier Modal inspection
  const [selectedTribute, setSelectedTribute] = useState<CommunityTribute | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage('');
      toastTimerRef.current = null;
    }, 4500);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const persistSetting = (write: () => Promise<void>, successMessage?: string) => {
    void write()
      .then(() => {
        if (successMessage) showToast(successMessage);
      })
      .catch(() => {
        showToast('Unable to save this administrative setting. Please try again.');
      });
  };

  // Escape key handler for Student Drill-Down Drawer (respects lockModalBackdrops)
  useEffect(() => {
    if (!selectedStudent) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !lockModalBackdrops) {
        setSelectedStudent(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedStudent, lockModalBackdrops]);

  // Toggle Lock Modal Backdrops
  const handleToggleLockBackdrops = () => {
    const next = !lockModalBackdrops;
    persistSetting(
      () => setLockModalBackdrops(next),
      next
        ? 'Modal backdrops locked: popups now require the explicit X or Cancel button to dismiss.'
        : 'Modal backdrops unlocked: click-outside-to-close restored.'
    );
  };

  // Normalize any Firestore timestamp or ISO string into comparable millis
  const toMillis = (ts: unknown): number => {
    if (!ts) return 0;
    if (ts instanceof Timestamp) return ts.toMillis();
    if (ts instanceof Date) return ts.getTime();
    if (typeof ts === 'object' && ts !== null) {
      const timestampLike = ts as { seconds?: unknown; toDate?: unknown };
      if (typeof timestampLike.seconds === 'number') return timestampLike.seconds * 1000;
      if (typeof timestampLike.toDate === 'function') {
        const date = (timestampLike.toDate as () => unknown)();
        if (date instanceof Date) return date.getTime();
      }
      return 0;
    }
    if (typeof ts !== 'string' && typeof ts !== 'number') return 0;
    const parsed = new Date(ts).getTime();
    return isNaN(parsed) ? 0 : parsed;
  };

  // Fetch Live Firestore Data from users, feedback, community_tributes, and telemetry collections
  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [usersSnap, feedbackSnap, tributesSnap, perspectivesSnap, telemetrySnap] = await Promise.all([
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'feedback')),
        getDocs(collection(db, 'community_tributes')),
        getDocs(collection(db, 'living_perspectives')).catch(() => null),
        getDocs(collection(db, 'telemetry')).catch(() => null),
      ]);

      const usersMap = new Map<string, UserRecord>();
      usersSnap.forEach((d) => {
        const raw = d.data() as UserRecord;
        usersMap.set(d.id, {
          ...raw,
          explorerId: d.id,
          motifsExplored: Array.isArray(raw.motifsExplored) ? raw.motifsExplored : [],
          quizzes: raw.quizzes && typeof raw.quizzes === 'object' ? { ...raw.quizzes } : {},
        });
      });

      // Reconcile any standalone quiz/motif activity logs from the telemetry collection
      if (telemetrySnap) {
        telemetrySnap.forEach((d) => {
          const log = d.data();
          const explorerId = log.actorId || log.explorerId || log.userId;
          if (!explorerId || explorerId === 'guest_explorer') return;

          const actorName = log.actorName || log.name || log.userName || explorerId;
          const existing: UserRecord = usersMap.get(explorerId) || {
            explorerId,
            name: actorName,
            grade: log.grade || log.userRole || 'Explorer',
            lastActive: log.timestamp || log.createdAt,
            motifsExplored: [],
            quizzes: {},
          };

          const eventName = log.event || log.type;
          const traditionSlug = log.traditionKey || log.traditionId;

          if (eventName === 'quiz_completed' && traditionSlug) {
            existing.quizzes = {
              ...(existing.quizzes || {}),
              [traditionSlug]: {
                score: Number(log.score) || 0,
                total: Number(log.total) || 5,
                completedAt: log.timestamp || log.createdAt,
              },
            };
          }
          if (eventName === 'motif_explored' && log.motifId) {
            const set = new Set(existing.motifsExplored || []);
            set.add(log.motifId);
            existing.motifsExplored = Array.from(set);
          }
          if (toMillis(log.timestamp || log.createdAt) > toMillis(existing.lastActive)) {
            existing.lastActive = log.timestamp || log.createdAt;
          }
          usersMap.set(explorerId, existing);
        });
      }

      const fetchedUsers = Array.from(usersMap.values()).sort(
        (a, b) => toMillis(b.lastActive || b.createdAt) - toMillis(a.lastActive || a.createdAt)
      );

      const fetchedFeedback: FeedbackRecord[] = [];
      feedbackSnap.forEach((d) => {
        fetchedFeedback.push({
          ...(d.data() as Omit<FeedbackRecord, 'id'>),
          id: d.id,
        });
      });
      fetchedFeedback.sort((a, b) => toMillis(b.submittedAt) - toMillis(a.submittedAt));

      const fetchedTributes: CommunityTribute[] = [];
      tributesSnap.forEach((d) => {
        const data = d.data();
        let createdAtStr = new Date().toISOString();
        if (data.createdAt) {
          if (typeof data.createdAt === 'string') {
            createdAtStr = data.createdAt;
          } else if (typeof data.createdAt.toDate === 'function') {
            createdAtStr = data.createdAt.toDate().toISOString();
          } else if (typeof data.createdAt.seconds === 'number') {
            createdAtStr = new Date(data.createdAt.seconds * 1000).toISOString();
          }
        }
        fetchedTributes.push({
          id: d.id,
          traditionId: data.traditionId || 'warli',
          artistName: data.artistName || 'Explorer',
          artistRole: data.artistRole,
          authorId: data.authorId,
          status: data.status || 'published',
          title: data.title || 'Untitled Tribute',
          description: data.description || '',
          statement: data.statement || '',
          mediumUsed: data.mediumUsed || '',
          imageUrl: data.imageUrl || '',
          motifs: Array.isArray(data.motifs) ? data.motifs : [],
          swatches: Array.isArray(data.swatches) ? data.swatches : [],
          createdAt: createdAtStr,
        });
      });
      fetchedTributes.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

      const fetchedPerspectives: LivingPerspective[] = [];
      if (perspectivesSnap) {
        perspectivesSnap.forEach((d) => {
          const data = d.data();
          const createdAtStr = normalizeTimestampToIso(data.createdAt);
          const updatedAtStr = data.updatedAt ? normalizeTimestampToIso(data.updatedAt) : createdAtStr;
          fetchedPerspectives.push({
            id: d.id,
            userId: data.userId || data.authorId || 'anonymous_explorer',
            privateOwner: Boolean(data.privateOwner),
            contributorName: data.contributorName || 'Explorer',
            location: data.location || '',
            category: (data.category as LivingPerspectiveCategory) || 'Other Reflections',
            tradition: data.tradition || 'Warli',
            story: data.story || '',
            status: toPerspectiveStatus(data.status),
            featured: !!data.featured,
            createdAt: createdAtStr,
            updatedAt: updatedAtStr,
          });
        });
        fetchedPerspectives.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      }

      const fetchedTelemetry: TelemetryEventRecord[] = [];
      if (telemetrySnap) {
        telemetrySnap.forEach((d) => {
          fetchedTelemetry.push({
            id: d.id,
            ...(d.data() as TelemetryEventRecord),
          });
        });
        fetchedTelemetry.sort(
          (a, b) => toMillis(b.timestamp || b.isoTimestamp) - toMillis(a.timestamp || a.isoTimestamp)
        );
      }

      setUsersList(fetchedUsers);
      setFeedbackList(fetchedFeedback);
      setTributesList(fetchedTributes);
      setPerspectivesList(fetchedPerspectives);
      setTelemetryLogs(fetchedTelemetry);
    } catch (err: unknown) {
      console.error('Error querying live Firestore telemetry collections:', err);
      setError('Unable to load live telemetry from Firestore. Please check your network connection and refresh.');
    } finally {
      setIsLoading(false);
    }
  };

  // Live Real-Time Firestore onSnapshot Listeners across devices
  useEffect(() => {
    setIsLoading(true);
    setError(null);

    // 1. Live Users Roster
    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        const list: UserRecord[] = [];
        snap.forEach((d) => {
          const raw = d.data() as UserRecord;
          list.push({
            ...raw,
            explorerId: d.id,
            role: raw.role || 'explorer',
            motifsExplored: Array.isArray(raw.motifsExplored) ? raw.motifsExplored : [],
            quizzes: raw.quizzes && typeof raw.quizzes === 'object' ? { ...raw.quizzes } : {},
            sealsEarned: Array.isArray(raw.sealsEarned) ? raw.sealsEarned : [],
            certificatesGenerated: raw.certificatesGenerated || {},
            rasayanaExperiments: Array.isArray(raw.rasayanaExperiments) ? raw.rasayanaExperiments : [],
            parallelComparisons: Array.isArray(raw.parallelComparisons) ? raw.parallelComparisons : [],
          });
        });
        list.sort((a, b) => toMillis(b.lastActive || b.createdAt) - toMillis(a.lastActive || a.createdAt));
        setUsersList(list);
        setError(null);
        setIsLoading(false);
      },
      (err: unknown) => {
        console.warn('[AdminDashboard] Users onSnapshot error:', err);
        const errorCode =
          typeof err === 'object' && err !== null && 'code' in err
            ? (err as { code?: unknown }).code
            : undefined;
        if (errorCode === 'permission-denied') {
          setError(
            'Admin authentication required: please sign in with an authorized Curator Admin account (Google or promoted Admin) to access live Firestore telemetry and administrative controls.'
          );
        }
        setIsLoading(false);
      }
    );

    // 2. Live Written Feedback
    const unsubFeedback = onSnapshot(
      collection(db, 'feedback'),
      (snap) => {
        const list: FeedbackRecord[] = [];
        snap.forEach((d) => {
          list.push({
            ...(d.data() as Omit<FeedbackRecord, 'id'>),
            id: d.id,
          });
        });
        list.sort((a, b) => toMillis(b.submittedAt) - toMillis(a.submittedAt));
        setFeedbackList(list);
      },
      (err) => console.warn('[AdminDashboard] Feedback onSnapshot error:', err)
    );

    // 3. Live Community Tributes
    const unsubTributes = onSnapshot(
      collection(db, 'community_tributes'),
      (snap) => {
        const list: CommunityTribute[] = [];
        snap.forEach((d) => {
          const data = d.data();
          let createdAtStr = new Date().toISOString();
          if (data.createdAt) {
            if (typeof data.createdAt === 'string') {
              createdAtStr = data.createdAt;
            } else if (typeof data.createdAt.toDate === 'function') {
              createdAtStr = data.createdAt.toDate().toISOString();
            } else if (typeof data.createdAt.seconds === 'number') {
              createdAtStr = new Date(data.createdAt.seconds * 1000).toISOString();
            }
          }
          list.push({
            id: d.id,
            traditionId: data.traditionId || 'warli',
            artistName: data.artistName || 'Explorer',
            artistRole: data.artistRole,
            authorId: data.authorId || data.userId || null,
            status: data.status || 'published',
            featured: !!data.featured,
            title: data.title || 'Untitled Tribute',
            description: data.description || '',
            statement: data.statement || '',
            mediumUsed: data.mediumUsed || '',
            imageUrl: data.imageUrl || '',
            motifs: Array.isArray(data.motifs) ? data.motifs : [],
            swatches: Array.isArray(data.swatches) ? data.swatches : [],
            createdAt: createdAtStr,
          });
        });
        list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setTributesList(list);
      },
      (err) => console.warn('[AdminDashboard] Tributes onSnapshot error:', err)
    );

    // 3B. Live Living Perspectives
    let unsubPerspectives: () => void = () => {};
    try {
      unsubPerspectives = onSnapshot(
        collection(db, 'living_perspectives'),
        (snap) => {
          const list: LivingPerspective[] = [];
          snap.forEach((d) => {
            const data = d.data();
            const createdAtStr = normalizeTimestampToIso(data.createdAt);
            const updatedAtStr = data.updatedAt ? normalizeTimestampToIso(data.updatedAt) : createdAtStr;
            list.push({
              id: d.id,
              userId: data.userId || data.authorId || 'anonymous_explorer',
            privateOwner: Boolean(data.privateOwner),
              contributorName: data.contributorName || 'Explorer',
              location: data.location || '',
              category: (data.category as LivingPerspectiveCategory) || 'Other Reflections',
              tradition: data.tradition || 'Warli',
              story: data.story || '',
              status: toPerspectiveStatus(data.status),
              featured: !!data.featured,
              createdAt: createdAtStr,
              updatedAt: updatedAtStr,
            });
          });
          list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          setPerspectivesList(list);
        },
        (err) => console.warn('[AdminDashboard] Perspectives onSnapshot error:', err)
      );
    } catch (err) {
      console.warn('[AdminDashboard] Perspectives listener setup error:', err);
    }

    // 3C. Owner records for guest and anonymous posts
    const unsubOwners = onSnapshot(
      collection(db, 'post_owners'),
      (snap) => {
        const owners = new Map<string, boolean>();
        snap.forEach((d) => owners.set(d.id, d.data().isGuest === true));
        setPrivateOwners(owners);
      },
      (err) => console.warn('[AdminDashboard] Post owners onSnapshot error:', err)
    );

    // 4. Live Telemetry Stream
    let unsubTelemetry: () => void = () => {};
    try {
      unsubTelemetry = onSnapshot(
        collection(db, 'telemetry'),
        (snap) => {
          const logs: TelemetryEventRecord[] = [];
          snap.forEach((d) => {
            logs.push({ id: d.id, ...(d.data() as TelemetryEventRecord) });
          });
          logs.sort((a, b) => toMillis(b.timestamp || b.isoTimestamp) - toMillis(a.timestamp || a.isoTimestamp));
          setTelemetryLogs(logs);
        },
        (err) => console.warn('[AdminDashboard] Telemetry onSnapshot error:', err)
      );
    } catch (err) {
      console.warn('[AdminDashboard] Telemetry listener setup error:', err);
    }

    return () => {
      unsubUsers();
      unsubFeedback();
      unsubTributes();
      unsubPerspectives();
      unsubOwners();
      unsubTelemetry();
    };
  }, []);

  // Format Timestamps
  const formatTime = (ts: unknown): string => {
    if (!ts) return '-';
    try {
      if (ts instanceof Timestamp) {
        return ts.toDate().toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
      }
      if (typeof ts === 'object' && ts !== null) {
        const timestampLike = ts as { seconds?: unknown };
        if (typeof timestampLike.seconds !== 'number') return '-';
        return new Date(timestampLike.seconds * 1000).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
      }
      if (typeof ts !== 'string' && typeof ts !== 'number') return '-';
      const d = new Date(ts);
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
      }
    } catch {
      return '-';
    }
    return '-';
  };

  // Top Metrics Calculations
  const metrics = useMemo(() => {
    const totalEnrolled = usersList.length;

    let totalScore = 0;
    let totalMaxScore = 0;
    let totalSealsEarned = 0;
    let totalRasayanaExperiments = 0;
    let totalParallelComparisons = 0;

    usersList.forEach((u) => {
      if (u.quizzes) {
        Object.values(u.quizzes).forEach((q) => {
          totalScore += q.score || 0;
          totalMaxScore += q.total || 5;
        });
      }
      totalSealsEarned += (u.sealsEarned || []).length;
      totalRasayanaExperiments += (u.rasayanaExperiments || []).length;
      totalParallelComparisons += (u.parallelComparisons || []).length;
    });

    const quizMastery =
      totalMaxScore > 0 ? Math.round((totalScore / totalMaxScore) * 100) : 0;

    const traditionCounts: Record<string, number> = {};
    usersList.forEach((u) => {
      (u.motifsExplored || []).forEach((mId) => {
        const info = MOTIF_MAP[mId];
        const trad = info ? info.tradition : mId.split('-')[0] || 'Unknown';
        traditionCounts[trad] = (traditionCounts[trad] || 0) + 1;
      });
    });

    let topTradition = 'None yet';
    let topCount = 0;
    Object.entries(traditionCounts).forEach(([trad, count]) => {
      if (count > topCount) {
        topTradition = trad;
        topCount = count;
      }
    });

    const totalFeedback = feedbackList.length;
    const avgRating =
      totalFeedback > 0
        ? (
            feedbackList.reduce((acc, f) => acc + (Number(f.rating) || 0), 0) /
            totalFeedback
          ).toFixed(1)
        : '0.0';

    const pendingTributesCount = tributesList.filter((t) => t.status === 'pending').length;
    const publishedTributesCount = tributesList.filter(
      (t) => t.status === 'published' || t.status === 'approved'
    ).length;
    const featuredTributesCount = tributesList.filter((t) => !!t.featured).length;

    return {
      totalEnrolled,
      quizMastery,
      topTradition,
      topCount,
      totalFeedback,
      avgRating,
      totalSealsEarned,
      totalRasayanaExperiments,
      totalParallelComparisons,
      pendingTributesCount,
      publishedTributesCount,
      featuredTributesCount,
    };
  }, [usersList, feedbackList, tributesList]);

  const postedByLabel = (kind: PostKind, id: string): string => {
    const isGuestPost = privateOwners.get(`${kind}_${id}`);
    if (isGuestPost === undefined) return '';
    return isGuestPost ? 'Guest' : 'Account hidden';
  };

  const deletePost = (kind: PostKind, id: string): Promise<void> =>
    privateOwners.has(`${kind}_${id}`)
      ? deletePostAsAdmin(kind, id)
      : deleteDoc(doc(db, kind === 'tribute' ? 'community_tributes' : 'living_perspectives', id));

  const handleModeratePost = async (
    kind: PostKind,
    id: string,
    label: string,
    decision: 'approve' | 'reject'
  ) => {
    const status = decision === 'approve' ? 'published' : 'archived';
    try {
      await updateDoc(doc(db, kind === 'tribute' ? 'community_tributes' : 'living_perspectives', id), {
        status,
        adminId: activeAdminId,
        updatedBy: activeAdminId,
        updatedAt: serverTimestamp(),
      });
      await logTelemetryEvent(`${kind}_${decision === 'approve' ? 'approved' : 'rejected'}`, {
        actorId: activeAdminId,
        actorName: currentUser?.name || 'Curator Admin',
        status,
        details: `Curator ${decision === 'approve' ? 'approved' : 'rejected'} ${label}.`,
      });
      showToast(decision === 'approve' ? `Approved ${label}.` : `Rejected ${label}. It stays hidden from visitors.`);
    } catch (err) {
      console.error('Error moderating post:', err);
      showToast(`Failed to ${decision} ${label}.`);
    }
  };

  // ACTION HANDLERS: Tributes Approval, Unpublish, Feature, Delete
  const handleApproveTribute = async (tribute: CommunityTribute) => {
    try {
      const docRef = doc(db, 'community_tributes', tribute.id);
      await updateDoc(docRef, {
        status: 'published',
        adminId: activeAdminId,
        updatedBy: activeAdminId,
        updatedAt: serverTimestamp(),
      });
      await logTelemetryEvent('tribute_approved', {
        tributeId: tribute.id,
        title: tribute.title,
        artistName: tribute.artistName,
        details: `Curator approved tribute "${tribute.title}" for public exhibition in Hall of Living Lineage.`,
      });
      showToast(`Approved "${tribute.title}" - now live in Hall of Living Lineage.`);
    } catch (err) {
      console.error('Error approving tribute:', err);
      showToast('Failed to approve tribute.');
    }
  };

  const handleUnpublishTribute = async (tribute: CommunityTribute) => {
    try {
      const docRef = doc(db, 'community_tributes', tribute.id);
      await updateDoc(docRef, {
        status: 'pending',
        adminId: activeAdminId,
        updatedBy: activeAdminId,
        updatedAt: serverTimestamp(),
      });
      await logTelemetryEvent('tribute_unpublished', {
        tributeId: tribute.id,
        title: tribute.title,
        artistName: tribute.artistName,
        details: `Curator moved tribute "${tribute.title}" back to pending moderation queue.`,
      });
      showToast(`Unpublished "${tribute.title}" - moved to moderation queue.`);
    } catch (err) {
      console.error('Error unpublishing tribute:', err);
      showToast('Failed to unpublish tribute.');
    }
  };

  const handleToggleFeaturedTribute = async (tribute: CommunityTribute) => {
    const next = !tribute.featured;
    try {
      const docRef = doc(db, 'community_tributes', tribute.id);
      await updateDoc(docRef, {
        featured: next,
        adminId: activeAdminId,
        updatedBy: activeAdminId,
        updatedAt: serverTimestamp(),
      });
      await logTelemetryEvent(next ? 'tribute_featured' : 'tribute_unfeatured', {
        tributeId: tribute.id,
        title: tribute.title,
        artistName: tribute.artistName,
        details: next
          ? `Curator pinned "${tribute.title}" to Featured Spotlight.`
          : `Curator unpinned "${tribute.title}" from Featured Spotlight.`,
      });
      showToast(next ? `Pinned "${tribute.title}" to Featured Spotlight.` : `Unpinned "${tribute.title}".`);
    } catch (err) {
      console.error('Error updating featured tribute:', err);
      showToast('Failed to update featured spotlight.');
    }
  };

  const handleDeleteTribute = async (tribute: CommunityTribute) => {
    try {
      await openAdminWipeWindow(activeAdminId);
      await deletePost('tribute', tribute.id);
      await closeAdminWipeWindow(activeAdminId);
      await logTelemetryEvent('tribute_deleted_by_curator', {
        tributeId: tribute.id,
        title: tribute.title,
        artistName: tribute.artistName,
        details: `Curator permanently deleted tribute "${tribute.title}" from archive.`,
      });
      setTributeToDelete(null);
      if (selectedTribute?.id === tribute.id) setSelectedTribute(null);
      showToast(`Tribute "${tribute.title}" permanently deleted.`);
    } catch (err) {
      console.error('Error deleting tribute:', err);
      showToast('Failed to delete tribute.');
    }
  };

  // ACTION HANDLERS: Living Perspectives Moderation & Deletion
  const handleTogglePerspectiveStatus = async (perspective: LivingPerspective) => {
    const nextStatus = perspective.status === 'published' ? 'draft' : 'published';
    try {
      const docRef = doc(db, 'living_perspectives', perspective.id);
      await updateDoc(docRef, {
        status: nextStatus,
        adminId: activeAdminId,
        updatedBy: activeAdminId,
        updatedAt: serverTimestamp(),
      });
      await logTelemetryEvent(
        nextStatus === 'published' ? 'perspective_published_by_curator' : 'perspective_unpublished_by_curator',
        {
          actorId: activeAdminId,
          actorName: currentUser?.name || 'Curator Admin',
          category: perspective.category,
          traditionKey: perspective.tradition,
          status: nextStatus,
          details:
            nextStatus === 'published'
              ? `Curator published perspective by ${perspective.contributorName} (${perspective.location}).`
              : `Curator moved perspective by ${perspective.contributorName} (${perspective.location}) to draft status.`,
        }
      );
      showToast(
        nextStatus === 'published'
          ? `Published story by ${perspective.contributorName}.`
          : `Moved story by ${perspective.contributorName} to draft.`
      );
    } catch (err) {
      console.error('Error moderating perspective status:', err);
      showToast('Failed to update perspective status.');
    }
  };

  const handleDeletePerspective = async (perspective: LivingPerspective) => {
    try {
      await openAdminWipeWindow(activeAdminId);
      await deletePost('perspective', perspective.id);
      if (perspective.userId && perspective.userId !== 'anonymous_explorer') {
        try {
          await deleteDoc(doc(db, 'users', perspective.userId, 'perspective_drafts', perspective.id));
        } catch {
          // ignore
        }
      }
      await closeAdminWipeWindow(activeAdminId);
      await logTelemetryEvent('perspective_deleted_by_curator', {
        actorId: activeAdminId,
        actorName: currentUser?.name || 'Curator Admin',
        category: perspective.category,
        traditionKey: perspective.tradition,
        details: `Curator permanently deleted perspective by ${perspective.contributorName} (${perspective.location}).`,
      });
      setPerspectiveToDelete(null);
      if (selectedPerspective?.id === perspective.id) setSelectedPerspective(null);
      showToast(`Perspective by ${perspective.contributorName} permanently deleted.`);
    } catch (err) {
      console.error('Error deleting perspective:', err);
      showToast('Failed to delete perspective.');
    }
  };

  // ACTION HANDLERS: Explorer Role Toggle & Account Deletion
  const handleToggleAdminRole = async (user: UserRecord) => {
    const newRole = user.role === 'admin' ? 'explorer' : 'admin';
    try {
      const docRef = doc(db, 'users', user.explorerId);
      await updateDoc(docRef, {
        role: newRole,
        adminId: activeAdminId,
        updatedBy: activeAdminId,
        lastActive: serverTimestamp(),
      });
      await logRoleUpdated(
        user.explorerId,
        user.name || user.explorerId,
        newRole,
        'Curator Admin'
      );
      showToast(
        newRole === 'admin'
          ? `Curator privileges granted to ${user.name || user.explorerId}.`
          : `Curator privileges revoked for ${user.name || user.explorerId}.`
      );
      if (selectedStudent?.explorerId === user.explorerId) {
        setSelectedStudent({ ...selectedStudent, role: newRole });
      }
    } catch (err) {
      console.error('Error toggling admin role:', err);
      showToast('Failed to update role.');
    }
  };

  const handleDeleteExplorerAccount = async (user: UserRecord) => {
    try {
      await openAdminWipeWindow(activeAdminId);
      const docRef = doc(db, 'users', user.explorerId);
      await deleteDoc(docRef);
      await closeAdminWipeWindow(activeAdminId);
      await logExplorerDeleted(
        user.explorerId,
        user.name || user.explorerId,
        'Curator Admin'
      );
      setStudentToDelete(null);
      if (selectedStudent?.explorerId === user.explorerId) {
        setSelectedStudent(null);
      }
      showToast(`Explorer account ${user.name || user.explorerId} permanently deleted.`);
    } catch (err) {
      console.error('Error deleting explorer account:', err);
      showToast('Failed to delete explorer account.');
    }
  };

  const handleClearAuditLog = () => {
    setPendingAction(CLEAR_AUDIT_LOG_ACTION);
  };

  // Filtered Community Tributes based on moderation filter
  const displayedTributes = useMemo(() => {
    return tributesList.filter((t) => {
      if (tributesFilter === 'pending') return t.status === 'pending';
      if (tributesFilter === 'published') return t.status === 'published' || t.status === 'approved';
      if (tributesFilter === 'featured') return !!t.featured;
      return true;
    });
  }, [tributesList, tributesFilter]);

  // Filtered Living Perspectives based on status filter
  const displayedPerspectives = useMemo(() => {
    return perspectivesList.filter((p) => {
      if (perspectivesFilter === 'pending') return p.status === 'pending';
      if (perspectivesFilter === 'published') return p.status === 'published';
      if (perspectivesFilter === 'draft') return p.status === 'draft';
      return true;
    });
  }, [perspectivesList, perspectivesFilter]);

  // Filtered Telemetry Stream
  const displayedTelemetry = useMemo(() => {
    return telemetryLogs.filter((log) => {
      const ev = (log.event || '').toLowerCase();
      if (telemetryFilter === 'auth') {
        return ev.includes('role') || ev.includes('explorer') || ev.includes('user');
      }
      if (telemetryFilter === 'quizzes') {
        return ev.includes('quiz') || ev.includes('seal') || ev.includes('certificate');
      }
      if (telemetryFilter === 'lineage') {
        return ev.includes('tribute') || ev.includes('perspective');
      }
      if (telemetryFilter === 'lab') {
        return ev.includes('motif') || ev.includes('rasayana') || ev.includes('parallel');
      }
      return true;
    });
  }, [telemetryLogs, telemetryFilter]);

  // Filtered Cohorts List
  const filteredUsers = useMemo(() => {
    return usersList.filter((u) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (u.name && u.name.toLowerCase().includes(q)) ||
        (u.email && u.email.toLowerCase().includes(q)) ||
        (u.explorerId && u.explorerId.toLowerCase().includes(q));

      const matchesGrade =
        selectedGrade === 'All Grades / Roles' ||
        (u.grade && u.grade.toLowerCase() === selectedGrade.toLowerCase());

      return matchesSearch && matchesGrade;
    });
  }, [usersList, searchQuery, selectedGrade]);

  // Student specific stats helper
  const getStudentStats = (student: UserRecord) => {
    const quizzes = student.quizzes || {};
    const quizEntries = Object.entries(quizzes);
    const completedCount = quizEntries.length;
    let earned = 0;
    let possible = 0;
    quizEntries.forEach(([, q]) => {
      earned += q.score || 0;
      possible += q.total || 5;
    });
    const avgScore = possible > 0 ? Math.round((earned / possible) * 100) : 0;
    const motifsCount = student.motifsExplored ? student.motifsExplored.length : 0;
    return { completedCount, avgScore, motifsCount };
  };

  // Context-Aware Tabular Export Handler (Tributes, Perspectives & Quiz Telemetry)
  const handleStructuredExport = async (source: 'tributes' | 'perspectives' | 'quizzes', format: string) => {
    if (source === 'perspectives') {
      const headers = [
        'ID',
        'Date',
        'Contributor Name',
        'Location / Region',
        'Category / Lens',
        'Tradition / Subject',
        'Status',
        'User ID',
        'Posted By',
      ];
      const rows = perspectivesList.map((p) => [
        p.id,
        formatTributeDate(p.createdAt),
        p.contributorName || '',
        p.location || '',
        p.category || '',
        p.tradition || '',
        p.status || 'published',
        p.userId || '',
        postedByLabel('perspective', p.id),
      ]);

      if (format === 'json') {
        exportTabularJSON('kalakatha_living_perspectives', perspectivesList);
        showToast('Exported Living Perspectives dataset as JSON.');
      } else if (format === 'sheets') {
        await exportTabularGoogleSheets('kalakatha_living_perspectives', headers, rows);
        showToast('CSV downloaded, TSV copied to clipboard, and Google Sheets opened (press Ctrl+V / Cmd+V).');
      } else {
        exportTabularCSV('kalakatha_living_perspectives', headers, rows);
        showToast('Downloaded Living Perspectives CSV.');
      }
      return;
    }

    if (source === 'tributes') {
      const headers = [
        'ID',
        'Date',
        'Tradition',
        'Artist Name',
        'Title',
        'Medium Used',
        'Motifs Count',
        'Swatches Count',
        'Status',
        'Posted By',
      ];
      const rows = tributesList.map((t) => [
        t.id,
        formatTributeDate(t.createdAt),
        TRIBUTE_TRADITION_LABELS[t.traditionId] || t.traditionId,
        t.artistName || '',
        t.title || '',
        t.mediumUsed || '',
        t.motifs.length,
        t.swatches.length,
        t.status || 'published',
        postedByLabel('tribute', t.id),
      ]);

      if (format === 'json') {
        exportTabularJSON('kalakatha_tributes', tributesList);
        showToast('Exported Community Tributes dataset as JSON.');
      } else if (format === 'sheets') {
        await exportTabularGoogleSheets('kalakatha_tributes', headers, rows);
        showToast('CSV downloaded, TSV copied to clipboard, and Google Sheets opened (press Ctrl+V / Cmd+V).');
      } else {
        exportTabularCSV('kalakatha_tributes', headers, rows);
        showToast('Downloaded Community Tributes CSV.');
      }
    } else {
      // Quiz Telemetry & Performance Logs
      const headers = [
        'Explorer ID',
        'Name',
        'Grade / Role',
        'Quizzes Completed',
        'Average Score %',
        'Motifs Explored',
        'Last Active',
      ];
      const rows = usersList.map((u) => {
        const s = getStudentStats(u);
        return [
          u.explorerId,
          u.name || '',
          u.grade || '',
          `${s.completedCount} / 5`,
          `${s.avgScore}%`,
          s.motifsCount,
          formatTime(u.lastActive),
        ];
      });

      if (format === 'json') {
        exportTabularJSON('kalakatha_quiz_telemetry', usersList);
        showToast('Exported Quiz Telemetry & Performance Logs as JSON.');
      } else if (format === 'sheets') {
        await exportTabularGoogleSheets('kalakatha_quiz_telemetry', headers, rows);
        showToast('Quiz telemetry CSV downloaded, TSV copied, and Google Sheets opened (press Ctrl+V / Cmd+V).');
      } else {
        exportTabularCSV('kalakatha_quiz_telemetry', headers, rows);
        showToast('Downloaded Quiz Telemetry CSV.');
      }
    }
  };

  // Context-Aware Written / Long-Form Export Handler (Feedback, Tributes & Living Perspectives)
  const handleWrittenExport = async (source: 'feedback' | 'tributes_text' | 'perspectives_text', format: string) => {
    if (source === 'perspectives_text') {
      const documentTitle = 'KalāKathā: Hall of Living Perspectives Storytelling Archive';
      const subtitle = 'Personal Encounters, Living Practices & Cultural Reflections';
      const baseFilename = 'kalakatha_living_perspectives_stories';
      const sections: WrittenExportSection[] = perspectivesList.map((p, i) => ({
        heading: `${i + 1}. ${p.contributorName} (${p.location})`,
        metadata: [
          { label: 'Category Lens', value: p.category },
          { label: 'Tradition / Subject', value: p.tradition },
          { label: 'Status', value: p.status },
          { label: 'Date', value: formatTributeDate(p.createdAt) || '-' },
        ],
        primaryTitle: 'Story & Cultural Reflection',
        primaryBody: p.story || 'No story text recorded.',
      }));

      if (format === 'markdown') {
        exportWrittenMarkdown(baseFilename, documentTitle, subtitle, sections);
        showToast('Exported Living Perspectives archive as Plain Text / Markdown (.md).');
      } else if (format === 'docx') {
        exportWrittenWordDoc(baseFilename, documentTitle, subtitle, sections);
        showToast('Downloaded formatted Word Document (.doc).');
      } else if (format === 'gdocs') {
        await exportWrittenGoogleDocs(baseFilename, documentTitle, subtitle, sections);
        showToast('Formatted document copied to clipboard & Google Docs opened (press Ctrl+V / Cmd+V).');
      }
      return;
    }

    const documentTitle =
      source === 'feedback'
        ? 'KalāKathā: Written User Reflections & Feedback Archive'
        : 'KalāKathā: Hall of Living Lineage Curatorial Write-Ups';
    const subtitle =
      source === 'feedback'
        ? 'Qualitative Learner Observations, Curatorial Impressions & Exhibition Ratings'
        : 'Artisan Artwork Descriptions, Medium Notes & Curatorial Reflections';
    const baseFilename =
      source === 'feedback' ? 'kalakatha_reflections' : 'kalakatha_curatorial_writeups';

    const sections: WrittenExportSection[] =
      source === 'feedback'
        ? feedbackList.map((f, i) => ({
            heading: `${i + 1}. ${f.name || 'Anonymous Explorer'} (${f.grade || 'Explorer'})`,
            metadata: [
              { label: 'Explorer ID', value: f.explorerId },
              { label: 'Rating', value: `${f.rating} / 10` },
              ...feedbackRatingParts(f).map((part) => ({ label: `${part.label} Rating`, value: part.value })),
              {
                label: 'Category',
                value: `${f.category}${f.categoryOther ? ` (${f.categoryOther})` : ''}`,
              },
              { label: 'Tradition Focus', value: f.traditionFocus || 'General' },
              { label: 'Submitted', value: formatTime(f.submittedAt) },
            ],
            primaryTitle: 'Primary Observations',
            primaryBody: f.primaryObservations || 'No primary observations recorded.',
            ...(f.additionalNotes
              ? {
                  secondaryTitle: 'Additional Reflections',
                  secondaryBody: f.additionalNotes,
                }
              : {}),
          }))
        : tributesList.map((t, i) => ({
            heading: `${i + 1}. ${t.title}`,
            metadata: [
              { label: 'Artist', value: t.artistName },
              {
                label: 'Tradition',
                value: TRIBUTE_TRADITION_LABELS[t.traditionId] || t.traditionId,
              },
              { label: 'Medium Used', value: t.mediumUsed || 'Mixed Media' },
              { label: 'Date', value: formatTributeDate(t.createdAt) || '-' },
            ],
            primaryTitle: 'Curatorial Reflection',
            primaryBody: t.statement || 'No curatorial reflection provided.',
            secondaryTitle: 'Artwork Description',
            secondaryBody: t.description || 'No description provided.',
          }));

    if (format === 'markdown') {
      exportWrittenMarkdown(baseFilename, documentTitle, subtitle, sections);
      showToast('Exported written archive as Plain Text / Markdown (.md).');
    } else if (format === 'docx') {
      exportWrittenWordDoc(baseFilename, documentTitle, subtitle, sections);
      showToast('Downloaded formatted Word Document (.doc).');
    } else if (format === 'gdocs') {
      await exportWrittenGoogleDocs(baseFilename, documentTitle, subtitle, sections);
      showToast('Formatted document copied to clipboard & Google Docs opened (press Ctrl+V / Cmd+V).');
    }
  };

  // Execute Double-Confirmed Administrative Destructive Action
  const handleExecuteDestructiveAction = async (action: AdminDestructiveAction) => {
    setIsExecutingAction(true);
    try {
      await openAdminWipeWindow(activeAdminId);
      if (action.id === 'clear_telemetry') {
        setIsClearingTelemetry(true);
        const purged = await clearTelemetryLogs();
        await fetchData();
        showToast(`Audit log cleared (${purged} telemetry events purged).`);
      } else if (action.id === 'purge_all_firestore_data') {
        let deletedCount = 0;

        // A. Delete community_tributes and living_perspectives first (while admin user document is intact)
        try {
          const tributesSnap = await getDocs(collection(db, 'community_tributes'));
          if (!tributesSnap.empty) {
            deletedCount += await commitChunkedDeletes(tributesSnap.docs.map((d) => d.ref));
          }
        } catch (err) {
          console.warn('[Admin] Error deleting tributes:', err);
        }

        try {
          const perspSnap = await getDocs(collection(db, 'living_perspectives'));
          if (!perspSnap.empty) {
            deletedCount += await commitChunkedDeletes(perspSnap.docs.map((d) => d.ref));
          }
        } catch (err) {
          console.warn('[Admin] Error deleting living_perspectives:', err);
        }

        try {
          const ownersSnap = await getDocs(collection(db, 'post_owners'));
          if (!ownersSnap.empty) {
            deletedCount += await commitChunkedDeletes(ownersSnap.docs.map((d) => d.ref));
          }
        } catch (err) {
          console.warn('[Admin] Error deleting post_owners:', err);
        }

        // B. Delete feedback
        try {
          const fbSnap = await getDocs(collection(db, 'feedback'));
          if (!fbSnap.empty) {
            deletedCount += await commitChunkedDeletes(fbSnap.docs.map((d) => d.ref));
          }
        } catch (err) {
          console.warn('[Admin] Error deleting feedback:', err);
        }

        // C. Delete telemetry
        try {
          const telemSnap = await getDocs(collection(db, 'telemetry'));
          if (!telemSnap.empty) {
            deletedCount += await commitChunkedDeletes(telemSnap.docs.map((d) => d.ref));
          }
        } catch (err) {
          console.warn('[Admin] Error deleting telemetry:', err);
        }

        // D. Delete chatbot_sessions and subcollection messages
        try {
          const chatSnap = await getDocs(collection(db, 'chatbot_sessions'));
          for (const sessionDoc of chatSnap.docs) {
            try {
              const msgSnap = await getDocs(collection(db, 'chatbot_sessions', sessionDoc.id, 'messages'));
              if (!msgSnap.empty) {
                deletedCount += await commitChunkedDeletes(msgSnap.docs.map((d) => d.ref));
              }
            } catch { /* ignore */ }
          }
          if (!chatSnap.empty) {
            deletedCount += await commitChunkedDeletes(chatSnap.docs.map((d) => d.ref));
          }
        } catch (err) {
          console.warn('[Admin] Error deleting chatbot sessions:', err);
        }

        // E. Delete user draft subcollections, delete all non-admin users, and reset active admin's progress to 0 (preserving role: 'admin')
        try {
          const usersSnap = await getDocs(collection(db, 'users'));
          let adminRecordData: Partial<UserRecord> | null = null;

          for (const userDoc of usersSnap.docs) {
            if (userDoc.id === activeAdminId) {
              adminRecordData = userDoc.data();
            }
            try {
              const fbDrafts = await getDocs(collection(db, 'users', userDoc.id, 'feedback_drafts'));
              if (!fbDrafts.empty) {
                deletedCount += await commitChunkedDeletes(fbDrafts.docs.map((d) => d.ref));
              }
            } catch { /* ignore */ }

            try {
              const linDrafts = await getDocs(collection(db, 'users', userDoc.id, 'lineage_drafts'));
              if (!linDrafts.empty) {
                deletedCount += await commitChunkedDeletes(linDrafts.docs.map((d) => d.ref));
              }
            } catch { /* ignore */ }

            try {
              const perspDrafts = await getDocs(collection(db, 'users', userDoc.id, 'perspective_drafts'));
              if (!perspDrafts.empty) {
                deletedCount += await commitChunkedDeletes(perspDrafts.docs.map((d) => d.ref));
              }
            } catch { /* ignore */ }
          }

          const otherUsers = usersSnap.docs.filter((d) => d.id !== activeAdminId);
          if (otherUsers.length > 0) {
            deletedCount += await commitChunkedDeletes(otherUsers.map((d) => d.ref));
          }

          // Reset the active Admin account's progress to clean 0 while keeping role: 'admin' and Firebase Auth fields
          if (activeAdminId) {
            const adminName =
              adminRecordData?.name ||
              currentUser?.name ||
              auth.currentUser?.displayName ||
              'Curator Admin';
            const adminFirstName =
              adminRecordData?.firstName ||
              currentUser?.firstName ||
              adminName.split(' ')[0] ||
              'Curator';
            const adminLastName =
              adminRecordData?.lastName ??
              currentUser?.lastName ??
              adminName.split(' ').slice(1).join(' ');
            const adminEmail =
              adminRecordData?.email ||
              currentUser?.email ||
              auth.currentUser?.email ||
              'admin@kalakatha.app';

            await setDoc(
              doc(db, 'users', activeAdminId),
              {
                uid: activeAdminId,
                explorerId: activeAdminId,
                firstName: adminFirstName,
                lastName: adminLastName,
                name: adminName,
                email: adminEmail,
                photoURL: adminRecordData?.photoURL ?? currentUser?.photoURL ?? auth.currentUser?.photoURL ?? null,
                authProvider: adminRecordData?.authProvider || currentUser?.authProvider || 'google',
                grade: adminRecordData?.grade || currentUser?.grade || 'Educator / Mentor',
                role: 'admin',
                motifsExplored: [],
                quizzes: {},
                sealsEarned: [],
                certificatesGenerated: {},
                rasayanaExperiments: [],
                parallelComparisons: [],
                feedbackSubmitted: false,
                adminId: activeAdminId,
                updatedBy: activeAdminId,
                createdAt: adminRecordData?.createdAt || serverTimestamp(),
                lastActive: serverTimestamp(),
              }
            );
          }
        } catch (err) {
          console.warn('[Admin] Error resetting/deleting users:', err);
        }

        // F. Reset app_settings/global to clean default configuration
        try {
          const globalRef = doc(db, 'app_settings', 'global');
          await setDoc(globalRef, {
            submissionsEnabled: true,
            preventModalBackdropClose: false,
            requireTributeApproval: false,
            requireGuestApproval: false,
            autoApprove: true,
            spotlightTradition: 'NONE',
            featuredTradition: 'NONE',
            announcementBanner: { enabled: false, message: '' },
            appCacheVersion: 1,
            activeAdminId: null,
            adminActionExpiresAt: null,
            adminId: activeAdminId,
            updatedBy: activeAdminId,
            updatedAt: serverTimestamp(),
          }, { merge: true });
        } catch (err) {
          console.warn('[Admin] Error resetting app_settings:', err);
        }

        // G. Clear local user progress tokens while preserving active admin login identity
        try {
          if (activeAdminId) {
            localStorage.setItem('kalakatha_explorer_id', activeAdminId);
            localStorage.setItem('kalakatha_active_admin_id', activeAdminId);
          }
          localStorage.removeItem('kalakatha_is_guest');
          localStorage.removeItem('kalakatha_discovered_motifs');
          localStorage.removeItem('kalakatha_lineage_drafts');
          localStorage.removeItem('kalakatha_perspective_drafts');
          localStorage.removeItem('kalakatha_guest_perspectives');
          localStorage.removeItem('kalakatha_feedback_drafts');
          localStorage.removeItem('kalakatha_rasayana_experiments');
          localStorage.removeItem('kalakatha_parallel_comparisons');
        } catch { /* ignore */ }

        await fetchData();
        showToast(`Complete Firestore purge successful (${deletedCount} records deleted, active Admin profile reset to 0).`);
      } else if (action.id === 'purge_test_tributes') {
        const snap = await getDocs(collection(db, 'community_tributes'));
        if (!snap.empty) {
          await commitChunkedDeletes(snap.docs.map((d) => doc(db, 'community_tributes', d.id)));
        }
        await deleteOwnerRecords('tribute');
        await fetchData();
        showToast('All community tributes purged successfully.');
      } else if (action.id === 'purge_living_perspectives') {
        const snap = await getDocs(collection(db, 'living_perspectives'));
        if (!snap.empty) {
          await commitChunkedDeletes(snap.docs.map((d) => doc(db, 'living_perspectives', d.id)));
        }
        await deleteOwnerRecords('perspective');
        try {
          localStorage.removeItem('kalakatha_perspective_drafts');
          localStorage.removeItem('kalakatha_guest_perspectives');
        } catch { /* ignore */ }
        await fetchData();
        showToast('All living perspectives purged successfully.');
      } else if (action.id === 'reset_quiz_telemetry') {
        await clearTelemetryLogs();
        const usersSnap = await getDocs(collection(db, 'users'));
        if (!usersSnap.empty) {
          for (let i = 0; i < usersSnap.docs.length; i += 400) {
            const uBatch = writeBatch(db);
            usersSnap.docs.slice(i, i + 400).forEach((uDoc) => {
              uBatch.update(doc(db, 'users', uDoc.id), {
                quizzes: {},
                sealsEarned: [],
                certificatesGenerated: {},
                adminId: activeAdminId,
                updatedBy: activeAdminId,
              });
            });
            await uBatch.commit();
          }
        }
        await fetchData();
        showToast('Quiz telemetry and performance counters reset.');
      } else if (action.id === 'invalidate_cache' || action.id === 'clear_cache') {
        const currentVersion = typeof appCacheVersion === 'number' ? appCacheVersion : 1;
        const nextVersion = currentVersion + 1;
        await updateSetting('appCacheVersion', nextVersion);
        localStorage.setItem('kalakatha_app_cache_version', String(nextVersion));
        const preservedKeys = new Set([
          'kalakatha_admin_settings',
          'kalakatha_lock_modal_backdrops',
          'kalakatha_app_cache_version',
        ]);
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && !preservedKeys.has(k)) {
            keysToRemove.push(k);
          }
        }
        keysToRemove.forEach((k) => localStorage.removeItem(k));
        sessionStorage.removeItem('kalakatha_explorer_banner_dismissed');
        sessionStorage.removeItem('kalakatha_announcement_dismissed');
        showToast(`Cache bumped to v${nextVersion}. Invalidation broadcast to all connected clients.`);
      } else if (action.id === 'purge_sessions') {
        localStorage.removeItem('kalakatha_explorer_id');
        localStorage.removeItem('kalakatha_discovered_motifs');
        sessionStorage.removeItem('kalakatha_explorer_banner_dismissed');
        showToast('Local test sessions and active explorer tokens purged.');
      } else if (action.id === 'reset_firestore') {
        const collectionsToReset = ['community_tributes', 'living_perspectives', 'post_owners', 'feedback', 'telemetry'];
        let deletedCount = 0;
        for (const colName of collectionsToReset) {
          try {
            const snap = await getDocs(collection(db, colName));
            if (!snap.empty) {
              deletedCount += await commitChunkedDeletes(
                snap.docs.map((d) => doc(db, colName, d.id))
              );
            }
          } catch (colErr) {
            console.warn(`Could not purge collection ${colName}:`, colErr);
          }
        }
        await fetchData();
        showToast(`Firestore community collections reset (${deletedCount} cloud records purged).`);
      }
      setPendingAction(null);
    } catch (err) {
      console.error('Administrative action failed:', err);
      showToast('Operation encountered an error. Check console for details.');
    } finally {
      await closeAdminWipeWindow(activeAdminId).catch(() => {});
      setIsClearingTelemetry(false);
      setIsExecutingAction(false);
    }
  };

  const gradeFilterOptions = ['All Grades / Roles', ...GRADE_ROLE_OPTIONS];

  const selectedStudentFeedback = useMemo(() => {
    if (!selectedStudent) return [];
    return feedbackList.filter((f) => f.explorerId === selectedStudent.explorerId);
  }, [selectedStudent, feedbackList]);

  const cardSurface = isDark
    ? 'bg-[#181614] border-[#2C2621]'
    : 'bg-[#FAF6EE] border-[#E0D7C7]';
  const accentText = isDark ? 'text-[#EBB146]' : 'text-[#B33925]';

  return (
    <div
      className={`min-h-screen w-full max-w-full overflow-x-hidden transition-colors duration-300 font-sans pb-24 ${
        isDark
          ? 'bg-[#0D0C0B] text-[#EDE5D8] sanctum-grain'
          : 'bg-[#FAF6EE] text-[#181513] parchment-grain'
      }`}
    >
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-24 right-6 z-75 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-2xl border animate-fade-in bg-emerald-700 text-white border-emerald-500 max-w-md"
        >
          <CheckCircle size={17} className="shrink-0" />
          <span className="text-xs font-medium leading-snug">{toastMessage}</span>
        </div>
      )}

      {/* ============================================================ */}
      {/* 1. ADMIN HEADER & PRIMARY SPLIT NAVIGATION                   */}
      {/* ============================================================ */}
      <header
        className={`sticky top-0 z-40 w-full border-b backdrop-blur-xl transition-colors duration-300 ${
          isDark
            ? 'bg-[#0D0C0B]/95 border-[#2C2621] shadow-[0_4px_24px_rgba(0,0,0,0.7)]'
            : 'bg-[#FAF6EE]/95 border-[#E2DACD] shadow-[0_1px_8px_rgba(24,21,19,0.04)]'
        }`}
      >
        <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12">
          <div className="h-20 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center border shadow-sm ${
                  isDark
                    ? 'bg-[#181614] border-[#EBB146]/50 text-[#EBB146]'
                    : 'bg-[#FAF6EE] border-[#B33925]/40 text-[#B33925]'
                }`}
              >
                <AstrolabeCompass size={22} />
              </div>
              <div>
                <span className={`text-[10px] font-mono uppercase tracking-widest font-bold block ${accentText}`}>
                  Curatorial Governance &amp; Analytics
                </span>
                <h1 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight">
                  KalāKathā Admin Portal
                </h1>
              </div>
            </div>
<div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={fetchData}
                title="Refresh Firestore Data"
                className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                  isDark
                    ? 'border-[#2C2621] hover:bg-[#1E1B18] text-[#EDE5D8]'
                    : 'border-[#E0D7C7] hover:bg-[#F2ECE1] text-[#181513]'
                }`}
              >
                <RefreshSync size={16} className={isLoading ? 'animate-spin' : ''} />
              </button>

              <button
                type="button"
                onClick={onExit}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  isDark
                    ? 'bg-[#EBB146] text-[#0D0C0B] hover:bg-[#F2BE5E]'
                    : 'bg-[#B33925] text-[#FAF6EE] hover:bg-[#C9422D]'
                }`}
              >
                <LogOut size={14} monochrome={!isDark} />
                <span>Exit Admin</span>
              </button>
            </div>
          </div>

          {/* Split Admin Portal Navigation Tabs */}
          <div
            role="tablist"
            aria-label="Admin Portal Primary Navigation"
            className="flex items-center gap-2 sm:gap-4 border-t border-current/10 pt-3 pb-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={primaryTab === 'telemetry'}
              onClick={() => setPrimaryTab('telemetry')}
              className={`px-4 sm:px-5 py-3 text-xs sm:text-sm uppercase tracking-widest font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2.5 ${
                primaryTab === 'telemetry'
                  ? isDark
                    ? 'border-[#EBB146] text-[#FAF6EE] bg-[#181614]/60 rounded-t-xl'
                    : 'border-[#B33925] text-[#181513] bg-[#F2ECE1]/60 rounded-t-xl'
                  : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <Database size={16} className={primaryTab === 'telemetry' ? accentText : ''} />
              <span>User Data &amp; Telemetry</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={primaryTab === 'controls'}
              onClick={() => setPrimaryTab('controls')}
              className={`px-4 sm:px-5 py-3 text-xs sm:text-sm uppercase tracking-widest font-bold border-b-2 transition-all cursor-pointer flex items-center gap-2.5 ${
                primaryTab === 'controls'
                  ? isDark
                    ? 'border-[#EBB146] text-[#FAF6EE] bg-[#181614]/60 rounded-t-xl'
                    : 'border-[#B33925] text-[#181513] bg-[#F2ECE1]/60 rounded-t-xl'
                  : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <Settings size={16} className={primaryTab === 'controls' ? accentText : ''} />
              <span>Administrative Controls</span>
            </button>
          </div>
        </div>
      </header>

      {/* ============================================================ */}
      {/* MAIN BODY                                                    */}
      {/* ============================================================ */}
      <main className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 pt-8 space-y-8">
        {error && (
          <div
            className={`p-4 rounded-xl border text-sm font-medium ${
              isDark
                ? 'bg-[#3A1814] border-[#E06A55] text-[#FAF6EE]'
                : 'bg-[#FDF2F0] border-[#B33925] text-[#B33925]'
            }`}
          >
            {error}
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 1: USER DATA & TELEMETRY                                 */}
        {/* ============================================================ */}
        {primaryTab === 'telemetry' && (
          <div className="space-y-10">
            {/* Top KPI Summary Cards (Full Feature Metrics & Live Queues) */}
            <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
              <div className={`rounded-2xl border p-4 shadow-sm ${cardSurface}`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] uppercase tracking-widest font-semibold opacity-65">
                    Explorers
                  </span>
                  <Users size={16} className={accentText} />
                </div>
                <div className="font-serif text-2xl sm:text-3xl tabular-nums mb-0.5">
                  {metrics.totalEnrolled}
                </div>
                <p className="text-[11px] opacity-60">Roster profiles</p>
              </div>

              <div className={`rounded-2xl border p-4 shadow-sm ${cardSurface}`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] uppercase tracking-widest font-semibold opacity-65">
                    Quiz Mastery
                  </span>
                  <CopperSeal size={16} className={accentText} />
                </div>
                <div className="font-serif text-2xl sm:text-3xl tabular-nums mb-0.5">
                  {metrics.quizMastery}%
                </div>
                <p className="text-[11px] opacity-60">Cohort avg</p>
              </div>

              <div className={`rounded-2xl border p-4 shadow-sm ${cardSurface}`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] uppercase tracking-widest font-semibold opacity-65">
                    Seals Earned
                  </span>
                  <MudraVerified size={16} className={accentText} />
                </div>
                <div className="font-serif text-2xl sm:text-3xl tabular-nums mb-0.5">
                  {metrics.totalSealsEarned}
                </div>
                <p className="text-[11px] opacity-60">Unlocked Lineage Seals</p>
              </div>

              <div className={`rounded-2xl border p-4 shadow-sm ${cardSurface}`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] uppercase tracking-widest font-semibold opacity-65">
                    Rasāyana Lab
                  </span>
                  <KharalMortar size={16} className={accentText} />
                </div>
                <div className="font-serif text-2xl sm:text-3xl tabular-nums mb-0.5">
                  {metrics.totalRasayanaExperiments}
                </div>
                <p className="text-[11px] opacity-60">Syntheses tested</p>
              </div>

              <div className={`rounded-2xl border p-4 shadow-sm ${cardSurface}`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] uppercase tracking-widest font-semibold opacity-65">
                    Parallel Canvases
                  </span>
                  <Layers size={16} className={accentText} />
                </div>
                <div className="font-serif text-2xl sm:text-3xl tabular-nums mb-0.5">
                  {metrics.totalParallelComparisons}
                </div>
                <p className="text-[11px] opacity-60">Lenses compared</p>
              </div>

              <div className={`rounded-2xl border p-4 shadow-sm ${
                metrics.pendingTributesCount > 0
                  ? isDark
                    ? 'bg-amber-950/30 border-amber-600/40 text-amber-300'
                    : 'bg-amber-50 border-amber-400 text-amber-900'
                  : cardSurface
              }`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] uppercase tracking-widest font-semibold opacity-65">
                    Moderation Queue
                  </span>
                  <KalamNib size={16} monochrome={metrics.pendingTributesCount > 0} className={metrics.pendingTributesCount > 0 ? 'text-amber-500 animate-pulse' : accentText} />
                </div>
                <div className="font-serif text-2xl sm:text-3xl tabular-nums mb-0.5">
                  {metrics.pendingTributesCount}
                </div>
                <p className="text-[11px] opacity-60">
                  {metrics.pendingTributesCount > 0 ? 'Awaiting Approval' : 'Queue Empty'}
                </p>
              </div>
            </section>

            {/* Section Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-current/10 pb-4">
              <div className="flex flex-wrap gap-2">
                {([
                  { id: 'all', label: 'All Datasets' },
                  {
                    id: 'tributes',
                    label: `Community Tributes (${tributesList.length})${
                      metrics.pendingTributesCount > 0 ? ` · ${metrics.pendingTributesCount} Pending` : ''
                    }`,
                  },
                  { id: 'perspectives', label: `Living Perspectives (${perspectivesList.length})` },
                  { id: 'cohorts', label: `Explorers & Quiz Logs (${usersList.length})` },
                  { id: 'feedback', label: `Written Reflections (${feedbackList.length})` },
                  { id: 'stream', label: `Live Audit Stream (${telemetryLogs.length})` },
                ] as const).map((pill) => {
                  const active = telemetrySection === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setTelemetrySection(pill.id)}
                      className={`px-4 py-1.5 rounded-full border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                        active
                          ? isDark
                            ? 'bg-[#EBB146] border-[#EBB146] text-[#0D0C0B]'
                            : 'bg-[#B33925] border-[#B33925] text-[#FAF6EE]'
                          : isDark
                          ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8] hover:border-[#EBB146]/50'
                          : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513] hover:border-[#B33925]/40'
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ------------------------------------------------------------ */}
            {/* DATA CARD 1: COMMUNITY TRIBUTES MODERATION & ARCHIVE         */}
            {/* ------------------------------------------------------------ */}
            {(telemetrySection === 'all' || telemetrySection === 'tributes') && (
              <section className={`rounded-2xl border p-6 shadow-sm space-y-5 ${cardSurface}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-current/10 pb-4">
                  <div>
                    <span className={`text-[10px] font-mono uppercase tracking-widest font-bold block ${accentText}`}>
                      Moderation Queue &amp; Exhibition Archive
                    </span>
                    <h2 className="font-serif text-2xl font-normal mt-0.5">
                      Community Tributes ({tributesList.length})
                    </h2>
                    <p className="text-xs opacity-65 mt-0.5">
                      Live moderation status, artwork spotlights, curator approvals, and archive management.
                    </p>
                  </div>

                  {/* Contextual Export Actions */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <ContextualExportDropdown
                      mode="data"
                      label="Export Data"
                      isDark={isDark}
                      onSelect={(fmt) => handleStructuredExport('tributes', fmt)}
                    />
                    <ContextualExportDropdown
                      mode="text"
                      label="Export Write-Ups"
                      isDark={isDark}
                      onSelect={(fmt) => handleWrittenExport('tributes_text', fmt)}
                    />
                  </div>
                </div>

                {/* Moderation Status Filter Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  {([
                    { id: 'all', label: `All Tributes (${tributesList.length})` },
                    {
                      id: 'pending',
                      label: `Pending Approval (${metrics.pendingTributesCount})`,
                      highlight: metrics.pendingTributesCount > 0,
                    },
                    { id: 'published', label: `Published (${metrics.publishedTributesCount})` },
                    { id: 'featured', label: `Featured Spotlight (${metrics.featuredTributesCount})` },
                  ] as const).map((f) => {
                    const active = tributesFilter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setTributesFilter(f.id)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                          active
                            ? isDark
                              ? 'bg-[#EBB146] border-[#EBB146] text-[#0D0C0B]'
                              : 'bg-[#B33925] border-[#B33925] text-white'
                            : ('highlight' in f && f.highlight)
                            ? isDark
                              ? 'bg-amber-950/40 border-amber-600/50 text-amber-300 hover:border-amber-500'
                              : 'bg-amber-100 border-amber-400 text-amber-900 hover:border-amber-500'
                            : isDark
                            ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8] hover:border-[#EBB146]/50'
                            : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513] hover:border-[#B33925]/40'
                        }`}
                      >
                        <span>{f.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr
                        className={`border-b text-[11px] uppercase tracking-wider font-bold ${
                          isDark
                            ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]/70'
                            : 'bg-[#F4EFE5] border-[#E0D7C7] text-[#181513]/70'
                        }`}
                      >
                        <th className="py-3.5 px-3">Date</th>
                        <th className="py-3.5 px-3">Tradition</th>
                        <th className="py-3.5 px-3">Status</th>
                        <th className="py-3.5 px-3">Spotlight</th>
                        <th className="py-3.5 px-3">Artist / Author</th>
                        <th className="py-3.5 px-3">Title</th>
                        <th className="py-3.5 px-3 text-center">Motifs</th>
                        <th className="py-3.5 px-3 text-right">Moderation Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-current/10">
                      {displayedTributes.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-10 text-center opacity-60">
                            {isLoading
                              ? 'Loading live community tributes from Firestore...'
                              : 'No tributes match the selected filter.'}
                          </td>
                        </tr>
                      ) : (
                        displayedTributes.map((tribute) => {
                          const isPending = tribute.status === 'pending';
                          const isPublished = tribute.status === 'published';
                          const isRejected = tribute.status === 'archived';
                          const postedBy = postedByLabel('tribute', tribute.id);
                          return (
                            <tr
                              key={tribute.id}
                              className={`transition-colors ${
                                isDark ? 'hover:bg-[#1E1B18]' : 'hover:bg-[#F5EFE4]/60'
                              }`}
                            >
                              <td className="py-3.5 px-3 whitespace-nowrap text-xs opacity-75">
                                {formatTributeDate(tribute.createdAt) || '-'}
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider ${
                                    isDark
                                      ? 'bg-[#EBB146]/15 text-[#EBB146] border border-[#EBB146]/30'
                                      : 'bg-[#B33925]/10 text-[#B33925] border border-[#B33925]/25'
                                  }`}
                                >
                                  {TRIBUTE_TRADITION_LABELS[tribute.traditionId] || tribute.traditionId}
                                </span>
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${
                                    isPending
                                      ? isDark
                                        ? 'bg-amber-950/40 text-amber-300 border-amber-600/40'
                                        : 'bg-amber-100 text-amber-800 border-amber-300'
                                      : isPublished
                                      ? isDark
                                        ? 'bg-emerald-950/40 text-emerald-300 border-emerald-600/40'
                                        : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                      : isDark
                                      ? 'bg-stone-900 text-stone-400 border-stone-700'
                                      : 'bg-stone-200 text-stone-600 border-stone-300'
                                  }`}
                                >
                                  {isPending && <Clock size={11} />}
                                  {isPublished && <CheckCircle size={11} />}
                                  <span>{tribute.status || 'published'}</span>
                                </span>
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => handleToggleFeaturedTribute(tribute)}
                                  title={tribute.featured ? 'Unpin from Featured Spotlight' : 'Pin to Featured Spotlight'}
                                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                                    tribute.featured
                                      ? 'text-amber-400 bg-amber-400/15 border border-amber-400/40'
                                      : 'opacity-40 hover:opacity-100 border border-transparent'
                                  }`}
                                >
                                  <Star size={13} monochrome={tribute.featured} className={tribute.featured ? 'fill-current' : ''} />
                                  <span>{tribute.featured ? 'Featured' : 'Feature'}</span>
                                </button>
                              </td>
                              <td className="py-3.5 px-3 font-medium">
                                <div>{tribute.artistName}</div>
                                {postedBy ? (
                                  <span className="text-[10px] font-mono opacity-60 block">{postedBy}</span>
                                ) : tribute.authorId && (
                                  <span className="text-[10px] font-mono opacity-50 block">{tribute.authorId}</span>
                                )}
                              </td>
                              <td className="py-3.5 px-3 font-serif text-base max-w-[200px] truncate" title={tribute.title}>
                                {tribute.title}
                              </td>
                              <td className="py-3.5 px-3 text-center font-mono">
                                {tribute.motifs.length}
                              </td>
                              <td className="py-3.5 px-3 text-right whitespace-nowrap space-x-1.5">
                                {isPending || isRejected ? (
                                  <button
                                    type="button"
                                    onClick={() => handleApproveTribute(tribute)}
                                    title="Approve for Living Lineage exhibition"
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer shadow-sm"
                                  >
                                    <Check size={12} />
                                    <span>Approve</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleUnpublishTribute(tribute)}
                                    title="Send back to moderation queue"
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-600/40 text-amber-600 hover:bg-amber-600/10 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
                                  >
                                    <EyeOff size={12} />
                                    <span>Unpublish</span>
                                  </button>
                                )}

                                {isPending && (
                                  <button
                                    type="button"
                                    onClick={() => handleModeratePost('tribute', tribute.id, `"${tribute.title}"`, 'reject')}
                                    title="Reject this tribute and keep it hidden"
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                                  >
                                    <CloseX size={12} />
                                    <span>Reject</span>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => setSelectedTribute(tribute)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                                    isDark
                                      ? 'border-[#EBB146]/50 text-[#EBB146] hover:bg-[#EBB146]/10'
                                      : 'border-[#B33925]/50 text-[#B33925] hover:bg-[#B33925]/10'
                                  }`}
                                >
                                  <Eye size={12} />
                                  <span>Inspect</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setTributeToDelete(tribute)}
                                  title="Permanently delete tribute"
                                  className="inline-flex items-center justify-center p-1.5 rounded-lg border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                >
                                  <Trash size={13} />
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* ------------------------------------------------------------ */}
            {/* DATA CARD 1B: LIVING PERSPECTIVES MODERATION & ARCHIVE       */}
            {/* ------------------------------------------------------------ */}
            {(telemetrySection === 'all' || telemetrySection === 'perspectives') && (
              <section className={`rounded-2xl border p-6 shadow-sm space-y-5 ${cardSurface}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-current/10 pb-4">
                  <div>
                    <span className={`text-[10px] font-mono uppercase tracking-widest font-bold block ${accentText}`}>
                      Community Cultural Exchange &amp; Reflections
                    </span>
                    <h2 className="font-serif text-2xl font-normal mt-0.5">
                      Hall of Living Perspectives ({perspectivesList.length})
                    </h2>
                    <p className="text-xs opacity-65 mt-0.5">
                      Text-based cultural encounters, perspective shifts, and living tradition reflections submitted by the community.
                    </p>
                  </div>

                  {/* Contextual Export Actions */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <ContextualExportDropdown
                      mode="data"
                      label="Export Data"
                      isDark={isDark}
                      onSelect={(fmt) => handleStructuredExport('perspectives', fmt)}
                    />
                    <ContextualExportDropdown
                      mode="text"
                      label="Export Reflections"
                      isDark={isDark}
                      onSelect={(fmt) => handleWrittenExport('perspectives_text', fmt)}
                    />
                  </div>
                </div>

                {/* Status Filter Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  {([
                    { id: 'all', label: `All Perspectives (${perspectivesList.length})` },
                    {
                      id: 'pending',
                      label: `Pending Approval (${perspectivesList.filter((p) => p.status === 'pending').length})`,
                    },
                    {
                      id: 'published',
                      label: `Published (${perspectivesList.filter((p) => p.status === 'published').length})`,
                    },
                    {
                      id: 'draft',
                      label: `Drafts (${perspectivesList.filter((p) => p.status === 'draft').length})`,
                    },
                  ] as const).map((f) => {
                    const active = perspectivesFilter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setPerspectivesFilter(f.id)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
                          active
                            ? isDark
                              ? 'bg-[#EBB146] border-[#EBB146] text-[#0D0C0B]'
                              : 'bg-[#B33925] border-[#B33925] text-white'
                            : isDark
                            ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8] hover:border-[#EBB146]/50'
                            : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513] hover:border-[#B33925]/40'
                        }`}
                      >
                        <span>{f.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr
                        className={`border-b text-[11px] uppercase tracking-wider font-bold ${
                          isDark
                            ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]/70'
                            : 'bg-[#F4EFE5] border-[#E0D7C7] text-[#181513]/70'
                        }`}
                      >
                        <th className="py-3.5 px-3">Date</th>
                        <th className="py-3.5 px-3">Category Lens</th>
                        <th className="py-3.5 px-3">Tradition / Subject</th>
                        <th className="py-3.5 px-3">Status</th>
                        <th className="py-3.5 px-3">Contributor &amp; Region</th>
                        <th className="py-3.5 px-3">Story Excerpt</th>
                        <th className="py-3.5 px-3 text-right">Moderation Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-current/10">
                      {displayedPerspectives.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-10 text-center opacity-60">
                            {isLoading
                              ? 'Loading live community perspectives from Firestore...'
                              : 'No perspectives match the selected filter.'}
                          </td>
                        </tr>
                      ) : (
                        displayedPerspectives.map((p) => {
                          const isDraft = p.status !== 'published';
                          const isPending = p.status === 'pending';
                          const postedBy = postedByLabel('perspective', p.id);
                          return (
                            <tr
                              key={p.id}
                              className={`transition-colors ${
                                isDark ? 'hover:bg-[#1E1B18]' : 'hover:bg-[#F5EFE4]/60'
                              }`}
                            >
                              <td className="py-3.5 px-3 whitespace-nowrap text-xs opacity-75">
                                {formatTributeDate(p.createdAt) || '-'}
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider ${
                                    isDark
                                      ? 'bg-[#EBB146]/15 text-[#EBB146] border border-[#EBB146]/30'
                                      : 'bg-[#B33925]/10 text-[#B33925] border border-[#B33925]/25'
                                  }`}
                                >
                                  {p.category}
                                </span>
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap text-xs font-mono opacity-85">
                                {p.tradition}
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${
                                    isDraft
                                      ? isDark
                                        ? 'bg-amber-950/40 text-amber-300 border-amber-600/40'
                                        : 'bg-amber-100 text-amber-800 border-amber-300'
                                      : isDark
                                      ? 'bg-emerald-950/40 text-emerald-300 border-emerald-600/40'
                                      : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                  }`}
                                >
                                  {isDraft ? <Clock size={11} /> : <CheckCircle size={11} />}
                                  <span>{p.status || 'published'}</span>
                                </span>
                              </td>
                              <td className="py-3.5 px-3 font-medium">
                                <div>{p.contributorName}</div>
                                <span className="text-[11px] opacity-65 block">{p.location}</span>
                                {postedBy ? (
                                  <span className="text-[10px] font-mono opacity-60 block">{postedBy}</span>
                                ) : p.userId && (
                                  <span className="text-[10px] font-mono opacity-45 block">{p.userId}</span>
                                )}
                              </td>
                              <td
                                className="py-3.5 px-3 text-xs opacity-80 max-w-[260px] truncate"
                                title={p.story}
                              >
                                {p.story}
                              </td>
                              <td className="py-3.5 px-3 text-right whitespace-nowrap space-x-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    isPending
                                      ? handleModeratePost('perspective', p.id, `story by ${p.contributorName}`, 'approve')
                                      : handleTogglePerspectiveStatus(p)
                                  }
                                  title={isPending ? 'Approve this story' : isDraft ? 'Publish story to public hall' : 'Unpublish to draft'}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                                    isDraft
                                      ? 'bg-emerald-600 hover:bg-emerald-700 border-emerald-600 text-white shadow-sm'
                                      : 'border-amber-600/40 text-amber-600 hover:bg-amber-600/10'
                                  }`}
                                >
                                  {isDraft ? <Check size={12} /> : <EyeOff size={12} />}
                                  <span>{isPending ? 'Approve' : isDraft ? 'Publish' : 'Unpublish'}</span>
                                </button>

                                {isPending && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleModeratePost('perspective', p.id, `story by ${p.contributorName}`, 'reject')
                                    }
                                    title="Reject this story and keep it hidden"
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                                  >
                                    <CloseX size={12} />
                                    <span>Reject</span>
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => setSelectedPerspective(p)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                                    isDark
                                      ? 'border-[#EBB146]/50 text-[#EBB146] hover:bg-[#EBB146]/10'
                                      : 'border-[#B33925]/50 text-[#B33925] hover:bg-[#B33925]/10'
                                  }`}
                                >
                                  <Eye size={12} />
                                  <span>Inspect</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setPerspectiveToDelete(p)}
                                  title="Permanently delete perspective"
                                  className="inline-flex items-center justify-center p-1.5 rounded-lg border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                >
                                  <Trash size={13} />
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* ------------------------------------------------------------ */}
            {/* DATA CARD 2: QUIZ TELEMETRY & PERFORMANCE LOGS               */}
            {/* ------------------------------------------------------------ */}
            {(telemetrySection === 'all' || telemetrySection === 'cohorts') && (
              <section className={`rounded-2xl border p-6 shadow-sm space-y-5 ${cardSurface}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-current/10 pb-4">
                  <div>
                    <span className={`text-[10px] font-mono uppercase tracking-widest font-bold block ${accentText}`}>
                      Tabular Performance Dataset
                    </span>
                    <h2 className="font-serif text-2xl font-normal mt-0.5">
                      Explorers Roster &amp; Learning Progress ({usersList.length})
                    </h2>
                    <p className="text-xs opacity-65 mt-0.5">
                      Curator permissions, lineage seals earned, quiz mastery, and Rasāyana syntheses across devices.
                    </p>
                  </div>

                  {/* Contextual Export Action for Structured Quiz Stats */}
                  <ContextualExportDropdown
                    mode="data"
                    label="Export Data"
                    isDark={isDark}
                    onSelect={(fmt) => handleStructuredExport('quizzes', fmt)}
                  />
                </div>

                {/* Search & Grade Filter */}
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div className="relative w-full sm:max-w-md">
                    <Search
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none"
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by student name or Explorer ID..."
                      className={`w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm transition-colors ${
                        isDark
                          ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8] focus:border-[#EBB146]'
                          : 'bg-[#FDFBF7] border-[#E0D7C7] text-[#181513] focus:border-[#B33925]'
                      } focus:outline-none`}
                    />
                  </div>

                  <div className="w-full sm:w-64">
                    <CustomSelect
                      value={selectedGrade}
                      onChange={setSelectedGrade}
                      options={gradeFilterOptions}
                      isDark={isDark}
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead
                      className={`text-[11px] uppercase tracking-wider font-semibold border-b ${
                        isDark
                          ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8]/70'
                          : 'bg-[#F5EFE4] border-[#E0D7C7] text-[#181513]/70'
                      }`}
                    >
                      <tr>
                        <th className="py-3.5 px-3">Explorer ID</th>
                        <th className="py-3.5 px-3">Name &amp; Role</th>
                        <th className="py-3.5 px-3">Lineage Privileges</th>
                        <th className="py-3.5 px-3">Quizzes</th>
                        <th className="py-3.5 px-3">Avg Score</th>
                        <th className="py-3.5 px-3">Motifs</th>
                        <th className="py-3.5 px-3">Seals</th>
                        <th className="py-3.5 px-3 text-center">Rasāyana</th>
                        <th className="py-3.5 px-3 text-center">Parallel</th>
                        <th className="py-3.5 px-3">Last Active</th>
                        <th className="py-3.5 px-3 text-right">Account Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-current/10">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan={11} className="py-10 text-center opacity-60">
                            No explorers found matching your filter criteria.
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((u) => {
                          const stats = getStudentStats(u);
                          const isAdmin = u.role === 'admin';
                          const sealsCount = (u.sealsEarned || []).length;
                          const rasayanaCount = (u.rasayanaExperiments || []).length;
                          const parallelCount = (u.parallelComparisons || []).length;

                          return (
                            <tr
                              key={u.explorerId}
                              className={`transition-colors ${
                                isDark ? 'hover:bg-[#221F1C]' : 'hover:bg-[#F2ECE1]'
                              }`}
                            >
                              <td className="py-3.5 px-3 font-mono text-xs font-semibold">
                                <span
                                  title={u.explorerId}
                                  className={`px-2 py-1 rounded inline-block max-w-[140px] truncate ${
                                    isDark
                                      ? 'bg-[#221F1C] text-[#EBB146]'
                                      : 'bg-[#F2ECE1] text-[#B33925]'
                                  }`}
                                >
                                  {u.explorerId}
                                </span>
                              </td>
                              <td className="py-3.5 px-3">
                                <div className="font-medium text-sm">{u.name || '-'}</div>
                                {u.email && (
                                  <div className="text-[11px] opacity-70 truncate max-w-[200px]">{u.email}</div>
                                )}
                                <div className="text-[11px] opacity-55">{u.grade || '-'}</div>
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap">
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${
                                    isAdmin
                                      ? isDark
                                        ? 'bg-amber-950/40 text-amber-300 border-amber-500/50'
                                        : 'bg-amber-100 text-amber-900 border-amber-300'
                                      : isDark
                                      ? 'bg-[#221F1C] text-stone-300 border-stone-700'
                                      : 'bg-stone-100 text-stone-700 border-stone-200'
                                  }`}
                                >
                                  {isAdmin ? <MudraVerified size={11} /> : <MudraOutline size={11} />}
                                  <span>{isAdmin ? 'Curator Admin' : 'Explorer'}</span>
                                </span>
                              </td>
                              <td className="py-3.5 px-3 tabular-nums whitespace-nowrap">
                                {stats.completedCount} / 5
                              </td>
                              <td className="py-3.5 px-3 tabular-nums font-semibold whitespace-nowrap">
                                <span className={stats.avgScore >= 80 ? accentText : 'opacity-70'}>
                                  {stats.completedCount > 0 ? `${stats.avgScore}%` : '-'}
                                </span>
                              </td>
                              <td className="py-3.5 px-3 tabular-nums whitespace-nowrap">
                                {stats.motifsCount} / 24
                              </td>
                              <td className="py-3.5 px-3 whitespace-nowrap">
                                <div className="flex items-center gap-1">
                                  <span className="font-mono text-xs font-semibold">{sealsCount} / 5</span>
                                  {u.sealsEarned && u.sealsEarned.length > 0 && (
                                    <div className="flex items-center gap-0.5 ml-1">
                                      {u.sealsEarned.map((s) => (
                                        <span
                                          key={s}
                                          title={`Unlocked: ${s.toUpperCase()}`}
                                          className="w-2 h-2 rounded-full bg-amber-500 inline-block"
                                        />
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </td>
                              <td className="py-3.5 px-3 text-center font-mono text-xs">
                                {rasayanaCount}
                              </td>
                              <td className="py-3.5 px-3 text-center font-mono text-xs">
                                {parallelCount}
                              </td>
                              <td className="py-3.5 px-3 text-xs opacity-65 whitespace-nowrap">
                                {formatTime(u.lastActive)}
                              </td>
                              <td className="py-3.5 px-3 text-right whitespace-nowrap space-x-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleToggleAdminRole(u)}
                                  title={isAdmin ? 'Revoke Curator Lineage Deletion Rights' : 'Grant Curator Lineage Deletion Rights'}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                                    isAdmin
                                      ? 'border-amber-500/50 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20'
                                      : isDark
                                      ? 'border-[#2C2621] hover:border-[#EBB146]/50 text-[#EDE5D8]'
                                      : 'border-[#E0D7C7] hover:border-[#B33925]/50 text-[#181513]'
                                  }`}
                                >
                                  {isAdmin ? <MudraVerified size={12} /> : <MudraOutline size={12} />}
                                  <span>{isAdmin ? 'Revoke Role' : 'Grant Admin'}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setSelectedStudent(u)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                                    isDark
                                      ? 'border-[#EBB146]/50 text-[#EBB146] hover:bg-[#EBB146]/10'
                                      : 'border-[#B33925]/50 text-[#B33925] hover:bg-[#B33925]/10'
                                  }`}
                                >
                                  <Eye size={12} />
                                  <span>Inspect</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setStudentToDelete(u)}
                                  title="Permanently delete explorer account"
                                  className="inline-flex items-center justify-center p-1.5 rounded-lg border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                >
                                  <Trash size={13} />
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* ------------------------------------------------------------ */}
            {/* DATA CARD 3: WRITTEN USER REFLECTIONS & FEEDBACK             */}
            {/* ------------------------------------------------------------ */}
            {(telemetrySection === 'all' || telemetrySection === 'feedback') && (
              <section className={`rounded-2xl border p-6 shadow-sm space-y-5 ${cardSurface}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-current/10 pb-4">
                  <div>
                    <span className={`text-[10px] font-mono uppercase tracking-widest font-bold block ${accentText}`}>
                      Long-Form Qualitative Archive
                    </span>
                    <h2 className="font-serif text-2xl font-normal mt-0.5">
                      Written User Reflections &amp; Feedback ({feedbackList.length})
                    </h2>
                    <p className="text-xs opacity-65 mt-0.5">
                      Qualitative learner observations, curatorial impressions, and exhibition ratings.
                    </p>
                  </div>

                  {/* Contextual Export Action for Written Reflections */}
                  <ContextualExportDropdown
                    mode="text"
                    label="Export Text"
                    isDark={isDark}
                    onSelect={(fmt) => handleWrittenExport('feedback', fmt)}
                  />
                </div>

                {feedbackList.length === 0 ? (
                  <div className="py-10 text-center text-sm opacity-60">
                    {isLoading
                      ? 'Loading live user reflections from Firestore...'
                      : 'No written user reflections or feedback submitted yet.'}
                  </div>
                ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                  {feedbackList.map((f) => (
                    <div
                      key={f.id}
                      className={`rounded-xl border p-5 space-y-3.5 flex flex-col justify-between ${
                        isDark ? 'bg-[#141210] border-[#2C2621]' : 'bg-[#FDFBF7] border-[#E0D7C7]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div>
                            <h3 className="font-serif text-lg">{f.name || 'Anonymous Explorer'}</h3>
                            <div className="flex items-center gap-2 mt-0.5 text-xs opacity-65 font-mono">
                              <span>{f.explorerId}</span>
                              <span>•</span>
                              <span>{f.grade}</span>
                            </div>
                          </div>

                          <div
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                              isDark
                                ? 'bg-[#EBB146]/15 text-[#EBB146] border border-[#EBB146]/30'
                                : 'bg-[#B33925]/10 text-[#B33925] border border-[#B33925]/25'
                            }`}
                          >
                            <Star size={12} monochrome className="fill-current" />
                            <span>{f.rating} / 10</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          <span
                            className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${
                              isDark
                                ? 'bg-[#221F1C] border-[#3A332C] text-[#EDE5D8]'
                                : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#181513]'
                            }`}
                          >
                            {f.category}
                          </span>
                          {feedbackRatingParts(f).map((part) => (
                            <span
                              key={part.label}
                              className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${
                                isDark
                                  ? 'bg-[#221F1C] border-[#3A332C] text-[#EDE5D8]'
                                  : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#181513]'
                              }`}
                            >
                              {part.label}: {part.value}
                            </span>
                          ))}
                          {f.traditionFocus && (
                            <span
                              className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${
                                isDark
                                  ? 'bg-[#221F1C] border-[#3A332C] text-[#EDE5D8]'
                                  : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#181513]'
                              }`}
                            >
                              Focus: {f.traditionFocus}
                            </span>
                          )}
                        </div>

                        {f.primaryObservations && (
                          <div className="space-y-1 mb-2.5">
                            <span className="text-[10px] uppercase tracking-wider font-semibold opacity-60 block">
                              Primary Observations
                            </span>
                            <p className="text-sm leading-relaxed">"{f.primaryObservations}"</p>
                          </div>
                        )}

                        {f.additionalNotes && (
                          <div className="space-y-1 pt-2 border-t border-current/10">
                            <span className="text-[10px] uppercase tracking-wider font-semibold opacity-60 block">
                              Additional Reflections
                            </span>
                            <p className="text-xs leading-relaxed opacity-80">{f.additionalNotes}</p>
                          </div>
                        )}
                      </div>

                      <div className="pt-2.5 border-t border-current/10 text-[11px] opacity-55 flex items-center gap-1.5">
                        <Calendar size={12} />
                        <span>Submitted on {formatTime(f.submittedAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
                )}
              </section>
            )}

            {/* ------------------------------------------------------------ */}
            {/* DATA CARD 4: LIVE PLATFORM TELEMETRY & AUDIT STREAM          */}
            {/* ------------------------------------------------------------ */}
            {(telemetrySection === 'all' || telemetrySection === 'stream') && (
              <section className={`rounded-2xl border p-6 shadow-sm space-y-5 ${cardSurface}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-current/10 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-mono uppercase tracking-widest font-bold ${accentText}`}>
                        Live onSnapshot Stream
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Live
                      </span>
                    </div>
                    <h2 className="font-serif text-2xl font-normal mt-0.5">
                      Platform Telemetry &amp; Curatorial Audit Stream ({telemetryLogs.length})
                    </h2>
                    <p className="text-xs opacity-65 mt-0.5">
                      Real-time stream of all user milestones, quiz submissions, lineage tributes, and admin interventions.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleClearAuditLog}
                    disabled={isClearingTelemetry || telemetryLogs.length === 0}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer disabled:opacity-40"
                  >
                    <Trash size={13} />
                    <span>Clear Audit Log</span>
                  </button>
                </div>

                {/* Audit Stream Filter Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  {([
                    { id: 'all', label: `All Events (${telemetryLogs.length})` },
                    { id: 'auth', label: 'Auth & Roles' },
                    { id: 'quizzes', label: 'Quizzes & Seals' },
                    { id: 'lineage', label: 'Living Lineage' },
                    { id: 'lab', label: 'Lab & Canvases' },
                  ] as const).map((p) => {
                    const active = telemetryFilter === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setTelemetryFilter(p.id)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                          active
                            ? isDark
                              ? 'bg-[#EBB146] border-[#EBB146] text-[#0D0C0B]'
                              : 'bg-[#B33925] border-[#B33925] text-white'
                            : isDark
                            ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8] hover:border-[#EBB146]/50'
                            : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513] hover:border-[#B33925]/40'
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>

                {/* Telemetry Log Feed */}
                {displayedTelemetry.length === 0 ? (
                  <div className="py-12 text-center text-sm opacity-60">
                    No telemetry events recorded in this category yet.
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
                    {displayedTelemetry.map((item) => {
                      const ev = (item.event || '').toLowerCase();
                      const isAuth = ev.includes('role') || ev.includes('explorer');
                      const isQuiz = ev.includes('quiz') || ev.includes('seal') || ev.includes('certificate');
                      const isTribute = ev.includes('tribute');
                      const isLab = ev.includes('motif') || ev.includes('rasayana') || ev.includes('parallel');

                      const badgeStyle = isAuth
                        ? isDark
                          ? 'bg-purple-950/40 text-purple-300 border-purple-500/40'
                          : 'bg-purple-100 text-purple-800 border-purple-300'
                        : isQuiz
                        ? isDark
                          ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/40'
                          : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : isTribute
                        ? isDark
                          ? 'bg-rose-950/40 text-rose-300 border-rose-500/40'
                          : 'bg-rose-100 text-rose-800 border-rose-300'
                        : isDark
                        ? 'bg-cyan-950/40 text-cyan-300 border-cyan-500/40'
                        : 'bg-cyan-100 text-cyan-800 border-cyan-300';

                      return (
                        <div
                          key={item.id}
                          className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-colors ${
                            isDark ? 'bg-[#141210] border-[#2C2621]' : 'bg-[#FDFBF7] border-[#E0D7C7]'
                          }`}
                        >
                          <div className="flex items-start sm:items-center gap-3">
                            <span
                              className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider border shrink-0 ${badgeStyle}`}
                            >
                              {item.event}
                            </span>
                            <div>
                              <div className="text-xs sm:text-sm font-medium leading-snug">
                                {item.details || item.event}
                              </div>
                              <div className="text-[11px] opacity-60 font-mono mt-0.5">
                                {item.actorName || item.userName || 'Explorer'} {item.actorId ? `(${item.actorId})` : ''}
                              </div>
                            </div>
                          </div>

                          <div className="text-[11px] font-mono opacity-50 whitespace-nowrap self-end sm:self-center shrink-0">
                            {formatTime(item.timestamp || item.isoTimestamp)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: ADMINISTRATIVE CONTROLS                               */}
        {/* ============================================================ */}
        {primaryTab === 'controls' && (
          <div className="space-y-8 max-w-4xl">
            {/* ------------------------------------------------------------ */}
            {/* SECTION A: Viewport & Dialog Policies                        */}
            {/* ------------------------------------------------------------ */}
            <section className={`rounded-2xl border p-6 shadow-sm space-y-4 ${cardSurface}`}>
              <div className="border-b border-current/10 pb-3 flex items-center justify-between gap-4">
                <div>
                  <span className={`text-[10px] font-mono uppercase tracking-widest font-bold block ${accentText}`}>
                    Section A · Viewport Policies
                  </span>
                  <h2 className="font-serif text-2xl font-normal mt-0.5">
                    Viewport &amp; Dialog Policies
                  </h2>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider font-bold border ${
                    preventModalBackdropClose
                      ? isDark
                        ? 'bg-[#EBB146]/15 border-[#EBB146]/40 text-[#EBB146]'
                        : 'bg-[#B33925]/10 border-[#B33925]/30 text-[#B33925]'
                      : 'border-current/20 opacity-70'
                  }`}
                >
                  {preventModalBackdropClose ? <Lock size={12} /> : <Unlock size={12} />}
                  <span>{preventModalBackdropClose ? 'Backdrops Locked' : 'Standard Dismissal'}</span>
                </span>
              </div>

              {/* Settings Row with Trailing Control */}
              <div className="flex items-center justify-between py-4 border-b border-current/10">
                <div className="space-y-1 max-w-xl pr-4">
                  <h3 className="font-semibold text-sm sm:text-base">Lock Modal Backdrops</h3>
                  <p className="text-xs sm:text-sm opacity-70 leading-relaxed">
                    Disables click-outside dismissal on modals, requiring explicit close actions
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-label="Toggle Lock Modal Backdrops"
                  aria-checked={preventModalBackdropClose}
                  onClick={handleToggleLockBackdrops}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    preventModalBackdropClose
                      ? isDark
                        ? 'bg-[#EBB146]'
                        : 'bg-[#B33925]'
                      : isDark
                      ? 'bg-[#2C2621]'
                      : 'bg-[#D8CFC0]'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full shadow-md ring-0 transition duration-200 ease-in-out ${
                      preventModalBackdropClose
                        ? isDark
                          ? 'translate-x-5 bg-[#0D0C0B]'
                          : 'translate-x-5 bg-[#FAF6EE]'
                        : 'translate-x-0 bg-white'
                    }`}
                  />
                </button>
              </div>
            </section>

            {/* ------------------------------------------------------------ */}
            {/* SECTION B: Ingress & Curation Pipeline                       */}
            {/* ------------------------------------------------------------ */}
            <section className={`rounded-2xl border p-6 shadow-sm space-y-4 ${cardSurface}`}>
              <div className="border-b border-current/10 pb-3">
                <span className={`text-[10px] font-mono uppercase tracking-widest font-bold block ${accentText}`}>
                  Section B · Curation Controls
                </span>
                <h2 className="font-serif text-2xl font-normal mt-0.5">
                  Ingress &amp; Curation Pipeline
                </h2>
              </div>

              {/* Row 0: Require Curator Approval for New Tributes (Moderation Queue) */}
              <div className="flex items-center justify-between py-4 border-b border-current/10">
                <div className="space-y-1 max-w-xl pr-4">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm sm:text-base">Require Curator Approval for New Tributes</h3>
                    <span className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded border ${
                      requireTributeApproval
                        ? isDark ? 'bg-amber-950/40 text-amber-300 border-amber-600/40' : 'bg-amber-100 text-amber-900 border-amber-300'
                        : isDark ? 'bg-emerald-950/40 text-emerald-300 border-emerald-600/40' : 'bg-emerald-100 text-emerald-900 border-emerald-300'
                    }`}>
                      {requireTributeApproval ? 'Moderation ON' : 'Instant Publish'}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm opacity-70 leading-relaxed">
                    {requireTributeApproval
                      ? 'New submissions enter pending moderation queue. Curators must approve before public exhibition.'
                      : 'Instant publishing active. Submissions appear in the Hall of Living Lineage immediately.'}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-label="Toggle Require Curator Approval for New Tributes"
                  aria-checked={requireTributeApproval}
                  onClick={() => {
                    const next = !requireTributeApproval;
                    persistSetting(
                      () => updateSetting('requireTributeApproval', next),
                      next
                        ? 'Moderation Queue enabled: all new submissions require curator review.'
                        : 'Instant publishing enabled: new submissions go live immediately.'
                    );
                  }}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    requireTributeApproval
                      ? isDark
                        ? 'bg-[#EBB146]'
                        : 'bg-[#B33925]'
                      : isDark
                      ? 'bg-[#2C2621]'
                      : 'bg-[#D8CFC0]'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full shadow-md ring-0 transition duration-200 ease-in-out ${
                      requireTributeApproval
                        ? isDark
                          ? 'translate-x-5 bg-[#0D0C0B]'
                          : 'translate-x-5 bg-[#FAF6EE]'
                        : 'translate-x-0 bg-white'
                    }`}
                  />
                </button>
              </div>

              {/* Row 0B: Require Curator Approval for Guest Posts (both Halls) */}
              <div className="flex items-center justify-between py-4 border-b border-current/10">
                <div className="space-y-1 max-w-xl pr-4">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm sm:text-base">Require Curator Approval for Guest Posts</h3>
                    <span className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded border ${
                      requireGuestApproval
                        ? isDark ? 'bg-amber-950/40 text-amber-300 border-amber-600/40' : 'bg-amber-100 text-amber-900 border-amber-300'
                        : isDark ? 'bg-emerald-950/40 text-emerald-300 border-emerald-600/40' : 'bg-emerald-100 text-emerald-900 border-emerald-300'
                    }`}>
                      {requireGuestApproval ? 'Moderation ON' : 'Instant Publish'}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm opacity-70 leading-relaxed">
                    {requireGuestApproval
                      ? 'Guest tributes and stories wait in the moderation queue until you approve them. Edits by guests are reviewed again.'
                      : 'Guest tributes and stories appear in both Halls immediately. Guest tributes still wait if approval for new tributes is on.'}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-label="Toggle Require Curator Approval for Guest Posts"
                  aria-checked={requireGuestApproval}
                  onClick={() => {
                    const next = !requireGuestApproval;
                    persistSetting(
                      () => updateSetting('requireGuestApproval', next),
                      next
                        ? 'Guest posts now need your approval.'
                        : 'Guest posts now publish instantly.'
                    );
                  }}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    requireGuestApproval
                      ? isDark
                        ? 'bg-[#EBB146]'
                        : 'bg-[#B33925]'
                      : isDark
                      ? 'bg-[#2C2621]'
                      : 'bg-[#D8CFC0]'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full shadow-md ring-0 transition duration-200 ease-in-out ${
                      requireGuestApproval
                        ? isDark
                          ? 'translate-x-5 bg-[#0D0C0B]'
                          : 'translate-x-5 bg-[#FAF6EE]'
                        : 'translate-x-0 bg-white'
                    }`}
                  />
                </button>
              </div>

                            {/* Row 1: Creator Studio Submissions */}
              <div className="flex items-center justify-between py-4 border-b border-current/10">
                <div className="space-y-1 max-w-xl pr-4">
                  <h3 className="font-semibold text-sm sm:text-base">Creator Studio Submissions</h3>
                  <p className="text-xs sm:text-sm opacity-70 leading-relaxed">
                    Temporarily pause public tribute uploads during curatorial review
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-label="Toggle Creator Studio Submissions"
                  aria-checked={submissionsEnabled}
                  onClick={() => {
                    const next = !submissionsEnabled;
                    persistSetting(
                      () => updateSetting('submissionsEnabled', next),
                      next
                        ? 'Creator Studio submissions enabled.'
                        : 'Creator Studio submissions paused globally.'
                    );
                  }}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    submissionsEnabled
                      ? isDark
                        ? 'bg-[#EBB146]'
                        : 'bg-[#B33925]'
                      : isDark
                      ? 'bg-[#2C2621]'
                      : 'bg-[#D8CFC0]'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full shadow-md ring-0 transition duration-200 ease-in-out ${
                      submissionsEnabled
                        ? isDark
                          ? 'translate-x-5 bg-[#0D0C0B]'
                          : 'translate-x-5 bg-[#FAF6EE]'
                        : 'translate-x-0 bg-white'
                    }`}
                  />
                </button>
              </div>

              {/* Row 2: Direct Archive Publication */}
              <div className="flex items-center justify-between py-4 border-b border-current/10">
                <div className="space-y-1 max-w-xl pr-4">
                  <h3 className="font-semibold text-sm sm:text-base">Direct Archive Publication</h3>
                  <p className="text-xs sm:text-sm opacity-70 leading-relaxed">
                    Automatically approve submissions without staging in the moderation queue
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-label="Toggle Direct Archive Publication"
                  aria-checked={autoApprove}
                  onClick={() => {
                    const next = !autoApprove;
                    persistSetting(
                      () => updateSetting('autoApprove', next),
                      next
                        ? 'Direct Archive Publication enabled (auto-approve active).'
                        : 'Direct Archive Publication disabled (curatorial queue active).'
                    );
                  }}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    autoApprove
                      ? isDark
                        ? 'bg-[#EBB146]'
                        : 'bg-[#B33925]'
                      : isDark
                      ? 'bg-[#2C2621]'
                      : 'bg-[#D8CFC0]'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-6 w-6 transform rounded-full shadow-md ring-0 transition duration-200 ease-in-out ${
                      autoApprove
                        ? isDark
                          ? 'translate-x-5 bg-[#0D0C0B]'
                          : 'translate-x-5 bg-[#FAF6EE]'
                        : 'translate-x-0 bg-white'
                    }`}
                  />
                </button>
              </div>
            </section>

            {/* ------------------------------------------------------------ */}
            {/* SECTION C: Broadcasts & Featured Tradition (Progressive)    */}
            {/* ------------------------------------------------------------ */}
            <section className={`rounded-2xl border p-6 shadow-sm space-y-5 ${cardSurface}`}>
              <div className="border-b border-current/10 pb-3">
                <span className={`text-[10px] font-mono uppercase tracking-widest font-bold block ${accentText}`}>
                  Section C · Spotlights &amp; Alerts
                </span>
                <h2 className="font-serif text-2xl font-normal mt-0.5">
                  Broadcasts &amp; Featured Tradition
                </h2>
              </div>

              {/* Row 1 (Announcement Bar) */}
              <div className="py-4 border-b border-current/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1 max-w-xl pr-4">
                    <h3 className="font-semibold text-sm sm:text-base">Top Announcement Marquee</h3>
                    <p className="text-xs sm:text-sm opacity-70 leading-relaxed">
                      Broadcast a site-wide notification ribbon positioned above the main navigation
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-label="Toggle Top Announcement Marquee"
                    aria-checked={announcementBanner.enabled}
                    onClick={() => {
                      const next = !announcementBanner.enabled;
                      persistSetting(
                        () =>
                          updateSetting('announcementBanner', {
                            ...announcementBanner,
                            enabled: next,
                          }),
                        next
                          ? 'Top Announcement Marquee enabled.'
                          : 'Top Announcement Marquee disabled.'
                      );
                    }}
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      announcementBanner.enabled
                        ? isDark
                          ? 'bg-[#EBB146]'
                          : 'bg-[#B33925]'
                        : isDark
                        ? 'bg-[#2C2621]'
                        : 'bg-[#D8CFC0]'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full shadow-md ring-0 transition duration-200 ease-in-out ${
                        announcementBanner.enabled
                          ? isDark
                            ? 'translate-x-5 bg-[#0D0C0B]'
                            : 'translate-x-5 bg-[#FAF6EE]'
                          : 'translate-x-0 bg-white'
                      }`}
                    />
                  </button>
                </div>

                {/* Progressive Disclosure Area */}
                {announcementBanner.enabled && (
                  <div className="p-4 rounded-xl border border-current/15 bg-current/5 space-y-3 transition-all animate-fade-in">
                    <label
                      htmlFor="announcement-text-input"
                      className="block text-xs font-semibold uppercase tracking-wider opacity-80"
                    >
                      Announcement Message
                    </label>
                    <input
                      id="announcement-text-input"
                      type="text"
                      value={localAnnouncement}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val.length <= 160) {
                          setLocalAnnouncement(val);
                          persistSetting(() =>
                            updateSetting('announcementBanner', {
                              ...announcementBanner,
                              message: val,
                            })
                          );
                        }
                      }}
                      placeholder="e.g. Special curatorial workshop on Warli geometry this Friday at 4 PM"
                      maxLength={160}
                      className={`w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition-colors ${
                        isDark
                          ? 'bg-[#141210] border-[#2C2621] text-[#EDE5D8] focus:border-[#EBB146]'
                          : 'bg-[#FDFBF7] border-[#E0D7C7] text-[#181513] focus:border-[#B33925]'
                      }`}
                    />
                    <div className="flex items-center justify-between text-xs opacity-65">
                      <span>Live Preview below</span>
                      <span className={localAnnouncement.length >= 150 ? 'text-amber-500 font-semibold' : ''}>
                        {localAnnouncement.length} / 160
                      </span>
                    </div>

                    {/* Live Preview Box */}
                    <div
                      className={`p-3 rounded-lg border text-xs flex items-center justify-between gap-3 ${
                        isDark
                          ? 'bg-[#181614] border-[#EBB146]/40 text-[#FAF6EE]'
                          : 'bg-[#F4EFE5] border-[#B33925]/30 text-[#181513]'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider font-bold ${
                            isDark ? 'bg-[#EBB146] text-[#0D0C0B]' : 'bg-[#B33925] text-white'
                          }`}
                        >
                          Preview
                        </span>
                        <span className="truncate">
                          {localAnnouncement || 'Your announcement marquee text will appear here...'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Row 2 (Tradition Spotlight) */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between py-4 border-b border-current/10 gap-4">
                <div className="space-y-1 max-w-xl pr-4">
                  <h3 className="font-semibold text-sm sm:text-base">Featured Tradition Spotlight</h3>
                  <p className="text-xs sm:text-sm opacity-70 leading-relaxed">
                    Pins a featured badge to the selected tradition across Homepage and Map
                  </p>
                </div>

                <div className="w-full sm:w-56 shrink-0">
                  <CustomSelect
                    value={
                      spotlightTradition && spotlightTradition !== 'NONE'
                        ? spotlightTradition.charAt(0) + spotlightTradition.slice(1).toLowerCase()
                        : 'None'
                    }
                    onChange={(val) => {
                      const code = val === 'None' ? 'NONE' : val.toUpperCase();
                      persistSetting(
                        () => updateSetting('spotlightTradition', code),
                        `Featured tradition spotlight set to "${val}".`
                      );
                    }}
                    options={FEATURED_TRADITION_OPTIONS}
                    isDark={isDark}
                  />
                </div>
              </div>
            </section>

            {/* ------------------------------------------------------------ */}
            {/* SECTION D: Archival Maintenance & Danger Zone                */}
            {/* ------------------------------------------------------------ */}
            <section className={`rounded-2xl border p-6 shadow-sm space-y-5 border-rose-500/30 ${cardSurface}`}>
              <div className="border-b border-rose-500/20 pb-3">
                <span className="text-[10px] font-mono uppercase tracking-widest font-bold block text-rose-500">
                  Section D · Danger Zone
                </span>
                <h2 className="font-serif text-2xl font-normal mt-0.5 text-rose-500">
                  Archival Maintenance &amp; Danger Zone
                </h2>
                <p className="text-xs opacity-65 mt-1">
                  Destructive Operations: These actions permanently alter or invalidate data.
                </p>
              </div>

              <div className="space-y-3">
                {DESTRUCTIVE_ACTIONS.map((item) => (
                  <div
                    key={item.id}
                    className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                      isDark
                        ? 'bg-[#141210] border-rose-500/25 hover:border-rose-500/40'
                        : 'bg-[#FDFBF7] border-rose-600/25 hover:border-rose-600/40'
                    }`}
                  >
                    <div className="space-y-1 max-w-xl">
                      <h3 className="font-semibold text-sm sm:text-base text-rose-500">
                        {item.description}
                      </h3>
                      <p className="text-xs opacity-75 leading-relaxed">
                        {item.warningDetail}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPendingAction(item)}
                      className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-rose-500/50 bg-rose-500/10 hover:bg-rose-600 hover:text-white text-rose-500 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
                    >
                      <span>{item.confirmButtonLabel}</span>
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Reusable Double-Confirmation Safety Modal */}
      <AdminDoubleConfirmModal
        action={pendingAction}
        isOpen={!!pendingAction}
        isDark={isDark}
        lockBackdrop={lockModalBackdrops}
        isExecuting={isExecutingAction}
        onCancel={() => setPendingAction(null)}
        onConfirm={handleExecuteDestructiveAction}
      />

      {/* Community Tribute Dossier Modal */}
      {selectedTribute && (
        <TributeDossierModal
          tribute={selectedTribute}
          isDark={isDark}
          canDelete={true}
          onDelete={() => {
            setTributeToDelete(selectedTribute);
          }}
          onClose={() => setSelectedTribute(null)}
        />
      )}

      {/* Living Perspective Inspection Modal */}
      {selectedPerspective && (
        <PerspectiveReaderModal
          isDark={isDark}
          perspective={selectedPerspective}
          canDelete={true}
          onClose={() => setSelectedPerspective(null)}
          onDelete={() => {
            const p = selectedPerspective;
            setSelectedPerspective(null);
            setPerspectiveToDelete(p);
          }}
        />
      )}

      {/* Delete Perspective Confirmation Dialog */}
      {perspectiveToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setPerspectiveToDelete(null)}
          />
          <div
            className={`relative w-full max-w-md rounded-2xl border p-6 shadow-2xl space-y-4 animate-fade-in z-10 ${
              isDark ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]' : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
            }`}
          >
            <div className="flex items-center gap-3 text-rose-500">
              <Trash size={24} monochrome />
              <h3 className="font-serif text-xl font-normal">Delete Community Story</h3>
            </div>
            <p className="text-sm opacity-80 leading-relaxed">
              Are you sure you want to permanently delete the story by <strong className="font-semibold">{perspectiveToDelete.contributorName}</strong> ({perspectiveToDelete.location})?
            </p>
            <p className="text-xs opacity-60">
              This will remove the story from Firestore and the Hall of Living Perspectives across all connected devices.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPerspectiveToDelete(null)}
                className="px-4 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeletePerspective(perspectiveToDelete)}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Delete Story
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Explorer Confirmation Dialog */}
      {studentToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setStudentToDelete(null)}
          />
          <div
            className={`relative w-full max-w-md rounded-2xl border p-6 shadow-2xl space-y-4 animate-fade-in z-10 ${
              isDark ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]' : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
            }`}
          >
            <div className="flex items-center gap-3 text-rose-500">
              <AlertTriangle size={24} monochrome />
              <h3 className="font-serif text-xl font-normal">Delete Explorer Account</h3>
            </div>
            <p className="text-sm opacity-80 leading-relaxed">
              Are you sure you want to permanently delete explorer <strong className="font-semibold">{studentToDelete.name || studentToDelete.explorerId}</strong>?
            </p>
            <p className="text-xs opacity-60">
              Their Firestore document will be deleted immediately. If this explorer has an active browser session open, their live listener will detect account termination and log them out automatically.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStudentToDelete(null)}
                className="px-4 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteExplorerAccount(studentToDelete)}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Tribute Confirmation Dialog */}
      {tributeToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setTributeToDelete(null)}
          />
          <div
            className={`relative w-full max-w-md rounded-2xl border p-6 shadow-2xl space-y-4 animate-fade-in z-10 ${
              isDark ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]' : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
            }`}
          >
            <div className="flex items-center gap-3 text-rose-500">
              <Trash size={24} monochrome />
              <h3 className="font-serif text-xl font-normal">Delete Community Artwork</h3>
            </div>
            <p className="text-sm opacity-80 leading-relaxed">
              Are you sure you want to permanently delete the tribute <strong className="font-semibold">"{tributeToDelete.title}"</strong> by {tributeToDelete.artistName}?
            </p>
            <p className="text-xs opacity-60">
              This will remove the artwork from Firestore and the Hall of Living Lineage gallery across all connected devices.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setTributeToDelete(null)}
                className="px-4 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteTribute(tributeToDelete)}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Delete Artwork
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Drill-Down Dossier Drawer (Student Details) */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => {
              if (!lockModalBackdrops) setSelectedStudent(null);
            }}
            className={`absolute inset-0 bg-black/50 backdrop-blur-[2px] animate-fade-in ${
              lockModalBackdrops ? 'cursor-not-allowed' : 'cursor-pointer'
            }`}
          />

          <aside
            role="dialog"
            aria-label="Student Telemetry Dossier"
            className={`relative w-full max-w-xl h-full border-l shadow-2xl flex flex-col animate-fade-in overflow-hidden z-10 ${
              isDark
                ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8]'
                : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513]'
            }`}
          >
            <div className="px-6 sm:px-8 h-24 border-b border-current/10 flex items-center justify-between shrink-0">
              <div>
                <span className={`text-[10px] font-bold uppercase tracking-widest block ${accentText}`}>
                  Explorer Dossier
                </span>
                <h2 className="font-serif text-2xl font-normal mt-0.5">
                  {selectedStudent.name || 'Anonymous Explorer'}
                </h2>
                <div className="flex items-center gap-2 text-xs font-mono opacity-70">
                  <span>{selectedStudent.explorerId}</span>
                  <span>•</span>
                  <span>{selectedStudent.grade}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                aria-label="Close dossier"
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-current/10 transition-colors cursor-pointer"
              >
                <CloseX size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-8">
              {/* Quick Role & Account Controls */}
              <div className={`p-4 rounded-xl border flex items-center justify-between gap-3 ${
                selectedStudent.role === 'admin'
                  ? isDark ? 'bg-amber-950/20 border-amber-600/30' : 'bg-amber-50 border-amber-300'
                  : isDark ? 'bg-[#1E1B18] border-[#2C2621]' : 'bg-[#F5EFE4] border-[#E0D7C7]'
              }`}>
                <div>
                  <div className="flex items-center gap-1.5 font-semibold text-xs uppercase tracking-wider">
                    {selectedStudent.role === 'admin' ? (
                      <>
                        <MudraVerified size={14} className="text-amber-500" />
                        <span>Curator Admin Privileges Active</span>
                      </>
                    ) : (
                      <>
                        <MudraOutline size={14} className="opacity-60" />
                        <span>Standard Explorer Access</span>
                      </>
                    )}
                  </div>
                  <p className="text-[11px] opacity-65 mt-0.5">
                    {selectedStudent.role === 'admin'
                      ? 'Has full delete rights across public Hall of Living Lineage gallery.'
                      : 'Can only delete own submitted artwork.'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleAdminRole(selectedStudent)}
                    className="px-3 py-1.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    {selectedStudent.role === 'admin' ? 'Revoke Admin' : 'Grant Admin'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStudentToDelete(selectedStudent)}
                    className="p-1.5 rounded-lg border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    title="Delete Account"
                  >
                    <Trash size={14} />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-xs uppercase tracking-widest font-bold opacity-60 mb-3">
                  Engagement Overview
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div
                    className={`p-3.5 rounded-xl border text-center ${
                      isDark ? 'bg-[#1E1B18] border-[#2C2621]' : 'bg-[#F5EFE4] border-[#E0D7C7]'
                    }`}
                  >
                    <div className="font-serif text-2xl">
                      {(selectedStudent.motifsExplored || []).length} / 24
                    </div>
                    <div className="text-[10px] uppercase font-semibold opacity-70 mt-1">
                      Motifs Explored
                    </div>
                  </div>

                  <div
                    className={`p-3.5 rounded-xl border text-center ${
                      isDark ? 'bg-[#1E1B18] border-[#2C2621]' : 'bg-[#F5EFE4] border-[#E0D7C7]'
                    }`}
                  >
                    <div className="font-serif text-2xl">
                      {(selectedStudent.sealsEarned || []).length} / 5
                    </div>
                    <div className="text-[10px] uppercase font-semibold opacity-70 mt-1">
                      Seals Earned
                    </div>
                  </div>

                  <div
                    className={`p-3.5 rounded-xl border text-center ${
                      isDark ? 'bg-[#1E1B18] border-[#2C2621]' : 'bg-[#F5EFE4] border-[#E0D7C7]'
                    }`}
                  >
                    <div className="font-serif text-2xl">
                      {(selectedStudent.rasayanaExperiments || []).length}
                    </div>
                    <div className="text-[10px] uppercase font-semibold opacity-70 mt-1">
                      Rasāyana Labs
                    </div>
                  </div>

                  <div
                    className={`p-3.5 rounded-xl border text-center ${
                      isDark ? 'bg-[#1E1B18] border-[#2C2621]' : 'bg-[#F5EFE4] border-[#E0D7C7]'
                    }`}
                  >
                    <div className="font-serif text-2xl">
                      {getStudentStats(selectedStudent).avgScore}%
                    </div>
                    <div className="text-[10px] uppercase font-semibold opacity-70 mt-1">
                      Quiz Avg
                    </div>
                  </div>
                </div>
              </div>

              {/* Lineage Seals Details */}
              <div>
                <h3 className="text-xs uppercase tracking-widest font-bold opacity-60 mb-3">
                  Unlocked Lineage Seals ({(selectedStudent.sealsEarned || []).length} / 5)
                </h3>
                {(!selectedStudent.sealsEarned || selectedStudent.sealsEarned.length === 0) ? (
                  <p className="text-xs opacity-60 italic">No lineage seals unlocked yet.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {selectedStudent.sealsEarned.map((sKey) => (
                      <span
                        key={sKey}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 ${
                          isDark
                            ? 'bg-amber-950/30 border-amber-500/40 text-amber-300'
                            : 'bg-amber-50 border-amber-300 text-amber-900'
                        }`}
                      >
                        <MudraVerified size={13} className="text-amber-500" />
                        <span>{sKey.toUpperCase()} SEAL</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs uppercase tracking-widest font-bold opacity-60 mb-3">
                  Inspected Indigenous Motifs ({selectedStudent.motifsExplored?.length || 0})
                </h3>
                {!selectedStudent.motifsExplored || selectedStudent.motifsExplored.length === 0 ? (
                  <p className="text-xs opacity-60 italic">No motifs inspected yet.</p>
                ) : (
                  <div className="space-y-2">
                    {selectedStudent.motifsExplored.map((mId) => {
                      const info = MOTIF_MAP[mId];
                      return (
                        <div
                          key={mId}
                          className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
                            isDark
                              ? 'bg-[#1E1B18] border-[#2C2621]'
                              : 'bg-[#FDFBF6] border-[#E0D7C7]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <CheckCircle size={15} className={accentText} />
                            <span className="font-medium">{info ? info.title : mId}</span>
                          </div>
                          <span className="text-[10px] uppercase font-mono opacity-60">
                            {info ? info.tradition : 'Heritage'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs uppercase tracking-widest font-bold opacity-60 mb-3">
                  Tradition Quiz Mastery Breakdown
                </h3>
                {!selectedStudent.quizzes || Object.keys(selectedStudent.quizzes).length === 0 ? (
                  <p className="text-xs opacity-60 italic">No quizzes submitted yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {Object.entries(selectedStudent.quizzes).map(([tradKey, qData]) => {
                      const trad = TRADITIONS[tradKey as keyof typeof TRADITIONS];
                      const pct = Math.round((qData.score / (qData.total || 5)) * 100);
                      return (
                        <div
                          key={tradKey}
                          className={`p-3.5 rounded-xl border ${
                            isDark
                              ? 'bg-[#1E1B18] border-[#2C2621]'
                              : 'bg-[#FDFBF6] border-[#E0D7C7]'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="font-semibold text-xs">
                              {trad ? trad.name : tradKey.toUpperCase()}
                            </span>
                            <span className="font-mono text-xs font-bold tabular-nums">
                              {qData.score} / {qData.total || 5} ({pct}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-current/10 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                isDark ? 'bg-[#EBB146]' : 'bg-[#B33925]'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs uppercase tracking-widest font-bold opacity-60 mb-3">
                  Submitted Feedback &amp; Reflections ({selectedStudentFeedback.length})
                </h3>
                {selectedStudentFeedback.length === 0 ? (
                  <p className="text-xs opacity-60 italic">
                    No qualitative feedback submitted by this student.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selectedStudentFeedback.map((fb) => (
                      <div
                        key={fb.id}
                        className={`p-4 rounded-xl border space-y-2 text-xs ${
                          isDark
                            ? 'bg-[#1E1B18] border-[#2C2621]'
                            : 'bg-[#FDFBF6] border-[#E0D7C7]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold uppercase tracking-wider text-[10px]">
                            {fb.category}
                          </span>
                          <span className="font-bold flex items-center gap-1">
                            <Star size={12} monochrome className="fill-current text-[#EBB146]" />
                            {fb.rating} / 10
                          </span>
                        </div>
                        {fb.primaryObservations && (
                          <p className="leading-relaxed opacity-90">
                            "{fb.primaryObservations}"
                          </p>
                        )}
                        <span className="text-[10px] opacity-50 block pt-1">
                          {formatTime(fb.submittedAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
