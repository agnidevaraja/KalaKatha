import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  collection,
  getDocs,
  doc,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { TRADITIONS } from '../data/traditionsData';
import { GRADE_ROLE_OPTIONS } from '../data/formOptions';
import { CustomSelect } from '../components/CustomSelect';
import { CommunityTribute } from '../types/communityTribute';
import { TRIBUTE_TRADITION_LABELS } from '../data/mockTributes';
import {
  TributeDossierModal,
  formatTributeDate,
} from '../components/lineage/TributeDossierModal';
import {
  AdminDoubleConfirmModal,
  AdminDestructiveAction,
} from '../components/admin/AdminDoubleConfirmModal';
import { useModalBackdropLock } from '../utils/adminSettings';
import { useSettings } from '../context/SettingsContext';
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
  Award,
  Compass,
  MessageSquare,
  Search,
  Download,
  FileText,
  FileSpreadsheet,
  FileJson,
  LogOut,
  RefreshCw,
  X,
  Star,
  CheckCircle2,
  Calendar,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Feather,
  Eye,
  Settings,
  Database,
  ShieldAlert,
  Lock,
  Unlock,
  Trash2,
  HardDrive,
  UserX,
} from 'lucide-react';

interface AdminDashboardViewProps {
  isDark: boolean;
  onExit: () => void;
}

interface UserRecord {
  explorerId: string;
  name?: string;
  grade?: string;
  createdAt?: any;
  lastActive?: any;
  motifsExplored?: string[];
  quizzes?: Record<
    string,
    {
      score: number;
      total?: number;
      completedAt?: any;
    }
  >;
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
  traditionFocus?: string;
  primaryObservations?: string;
  additionalNotes?: string;
  submittedAt?: any;
}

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
    id: 'purge_test_tributes',
    title: 'Confirm Test Tribute Purge',
    badge: 'COMMUNITY TRIBUTES · DESTRUCTIVE',
    description: 'Purge Test Tributes',
    warningDetail:
      'All community tributes currently stored in Firestore will be permanently deleted. This action cannot be undone.',
    confirmButtonLabel: 'Purge Records…',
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

const FEATURED_TRADITION_OPTIONS = [
  'None',
  'Warli',
  'Kalamkari',
  'Phad',
  'Gond',
  'Madhubani',
];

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
          { id: 'docx', label: 'Download Word Document (.docx)', icon: <FileText size={14} /> },
          { id: 'gdocs', label: 'Export to Google Docs', icon: <FileText size={14} /> },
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
        {mode === 'data' ? <Download size={13} /> : <FileText size={13} />}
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
  const [telemetrySection, setTelemetrySection] = useState<'all' | 'tributes' | 'cohorts' | 'feedback'>('all');

  const [usersList, setUsersList] = useState<UserRecord[]>([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackRecord[]>([]);
  const [tributesList, setTributesList] = useState<CommunityTribute[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string>('');

  // Tab 2: Administrative Controls state backed by Cloud Firestore app_settings/global
  const {
    preventModalBackdropClose,
    submissionsEnabled,
    autoApprove,
    announcementBanner,
    spotlightTradition,
    appCacheVersion,
    updateSetting,
    updateSettings,
  } = useSettings();
  const [lockModalBackdrops, setLockModalBackdrops] = useModalBackdropLock();
  const [localAnnouncement, setLocalAnnouncement] = useState<string>(
    announcementBanner?.message || ''
  );
  const [pendingAction, setPendingAction] = useState<AdminDestructiveAction | null>(null);
  const [isExecutingAction, setIsExecutingAction] = useState<boolean>(false);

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
    setTimeout(() => {
      setToastMessage('');
    }, 4500);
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
    setLockModalBackdrops(next);
    showToast(
      next
        ? 'Modal backdrops locked: popups now require the explicit X or Cancel button to dismiss.'
        : 'Modal backdrops unlocked: click-outside-to-close restored.'
    );
  };

  // Normalize any Firestore timestamp or ISO string into comparable millis
  const toMillis = (ts: any): number => {
    if (!ts) return 0;
    if (ts instanceof Timestamp) return ts.toMillis();
    if (typeof ts === 'object' && typeof ts.seconds === 'number') return ts.seconds * 1000;
    if (typeof ts?.toDate === 'function') return ts.toDate().getTime();
    const parsed = new Date(ts).getTime();
    return isNaN(parsed) ? 0 : parsed;
  };

  // Fetch Live Firestore Data from users, feedback, community_tributes, and telemetry collections
  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [usersSnap, feedbackSnap, tributesSnap, telemetrySnap] = await Promise.all([
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'feedback')),
        getDocs(collection(db, 'community_tributes')),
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
          const explorerId = log.explorerId || log.userId;
          if (!explorerId) return;

          const existing: UserRecord = usersMap.get(explorerId) || {
            explorerId,
            name: log.name || log.userName || explorerId,
            grade: log.grade || log.userRole || 'Explorer',
            lastActive: log.timestamp || log.createdAt,
            motifsExplored: [],
            quizzes: {},
          };

          if (log.type === 'quiz_completed' && log.traditionId) {
            existing.quizzes = {
              ...(existing.quizzes || {}),
              [log.traditionId]: {
                score: Number(log.score) || 0,
                total: Number(log.total) || 5,
                completedAt: log.timestamp || log.createdAt,
              },
            };
          }
          if (log.type === 'motif_explored' && log.motifId) {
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

      setUsersList(fetchedUsers);
      setFeedbackList(fetchedFeedback);
      setTributesList(fetchedTributes);
    } catch (err: any) {
      console.error('Error querying live Firestore telemetry collections:', err);
      setError('Unable to load live telemetry from Firestore. Please check your network connection and refresh.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Format Timestamps
  const formatTime = (ts: any): string => {
    if (!ts) return '—';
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
      if (typeof ts === 'object' && ts.seconds) {
        return new Date(ts.seconds * 1000).toLocaleDateString(undefined, {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
      }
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
      return '—';
    }
    return '—';
  };

  // Top Metrics Calculations
  const metrics = useMemo(() => {
    const totalEnrolled = usersList.length;

    let totalScore = 0;
    let totalMaxScore = 0;
    usersList.forEach((u) => {
      if (u.quizzes) {
        Object.values(u.quizzes).forEach((q) => {
          totalScore += q.score || 0;
          totalMaxScore += q.total || 5;
        });
      }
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

    return {
      totalEnrolled,
      quizMastery,
      topTradition,
      topCount,
      totalFeedback,
      avgRating,
    };
  }, [usersList, feedbackList]);

  // Filtered Cohorts List
  const filteredUsers = useMemo(() => {
    return usersList.filter((u) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (u.name && u.name.toLowerCase().includes(q)) ||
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

  // Context-Aware Tabular Export Handler (Tributes & Quiz Telemetry)
  const handleStructuredExport = async (source: 'tributes' | 'quizzes', format: string) => {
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

  // Context-Aware Written / Long-Form Export Handler (Feedback & Curatorial Reflections)
  const handleWrittenExport = async (source: 'feedback' | 'tributes_text', format: string) => {
    const documentTitle =
      source === 'feedback'
        ? 'KalāKathā — Written User Reflections & Feedback Archive'
        : 'KalāKathā — Hall of Living Lineage Curatorial Write-Ups';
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
              {
                label: 'Category',
                value: `${f.category}${f.categoryOther ? ` (${f.categoryOther})` : ''}`,
              },
              { label: 'Tradition Focus', value: f.traditionFocus || 'General' },
              { label: 'Submitted', value: formatTime(f.submittedAt) },
            ],
            blocks: [
              {
                label: 'Primary Observations',
                text: f.primaryObservations || 'No primary observations recorded.',
                isQuote: true,
              },
              ...(f.additionalNotes
                ? [{ label: 'Additional Reflections', text: f.additionalNotes }]
                : []),
            ],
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
              { label: 'Date', value: formatTributeDate(t.createdAt) || '—' },
            ],
            blocks: [
              {
                label: 'Artwork Description',
                text: t.description || 'No description provided.',
              },
              {
                label: 'Curatorial Reflection',
                text: t.statement || 'No curatorial reflection provided.',
                isQuote: true,
              },
            ],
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
      if (action.id === 'purge_test_tributes') {
        const snap = await getDocs(collection(db, 'community_tributes'));
        if (!snap.empty) {
          const batch = writeBatch(db);
          snap.docs.forEach((d) => batch.delete(doc(db, 'community_tributes', d.id)));
          await batch.commit();
        }
        await fetchData();
        showToast('All community tributes purged successfully.');
      } else if (action.id === 'reset_quiz_telemetry') {
        const snap = await getDocs(collection(db, 'telemetry'));
        if (!snap.empty) {
          const batch = writeBatch(db);
          snap.docs.forEach((d) => batch.delete(doc(db, 'telemetry', d.id)));
          await batch.commit();
        }
        await fetchData();
        showToast('Quiz telemetry and performance counters reset.');
      } else if (action.id === 'invalidate_cache' || action.id === 'clear_cache') {
        const currentVersion = typeof appCacheVersion === 'number' ? appCacheVersion : 1;
        const nextVersion = currentVersion + 1;
        await updateSetting('appCacheVersion', nextVersion);
        localStorage.setItem('kalakatha_app_cache_version', String(nextVersion));
        const preservedKeys = new Set([
          'kalakatha_admin_auth',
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
        const collectionsToReset = ['community_tributes', 'feedback', 'telemetry'];
        let deletedCount = 0;
        for (const colName of collectionsToReset) {
          try {
            const snap = await getDocs(collection(db, colName));
            if (!snap.empty) {
              const batch = writeBatch(db);
              snap.docs.forEach((d) => {
                batch.delete(doc(db, colName, d.id));
                deletedCount++;
              });
              await batch.commit();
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
      className={`min-h-screen w-full transition-colors duration-300 font-sans pb-24 ${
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
          className="fixed top-24 right-6 z-[75] flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-2xl border animate-fade-in bg-emerald-700 text-white border-emerald-500 max-w-md"
        >
          <CheckCircle2 size={17} className="shrink-0" />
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
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="h-20 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center border shadow-sm ${
                  isDark
                    ? 'bg-[#181614] border-[#EBB146]/50 text-[#EBB146]'
                    : 'bg-[#FAF6EE] border-[#B33925]/40 text-[#B33925]'
                }`}
              >
                <Compass size={22} />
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
                <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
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
                <LogOut size={14} />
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
      <main className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 pt-8 space-y-8">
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
            {/* Top KPI Summary Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
              <div className={`rounded-2xl border p-5 shadow-sm ${cardSurface}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] uppercase tracking-widest font-semibold opacity-65">
                    Total Explorers Enrolled
                  </span>
                  <Users size={18} className={accentText} />
                </div>
                <div className="font-serif text-3xl sm:text-4xl tabular-nums mb-1">
                  {metrics.totalEnrolled}
                </div>
                <p className="text-xs opacity-60">Active learner profiles</p>
              </div>

              <div className={`rounded-2xl border p-5 shadow-sm ${cardSurface}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] uppercase tracking-widest font-semibold opacity-65">
                    Cohort Quiz Mastery
                  </span>
                  <Award size={18} className={accentText} />
                </div>
                <div className="font-serif text-3xl sm:text-4xl tabular-nums mb-1">
                  {metrics.quizMastery}%
                </div>
                <p className="text-xs opacity-60">Average score across attempts</p>
              </div>

              <div className={`rounded-2xl border p-5 shadow-sm ${cardSurface}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] uppercase tracking-widest font-semibold opacity-65">
                    Top Tradition Explored
                  </span>
                  <Sparkles size={18} className={accentText} />
                </div>
                <div className="font-serif text-2xl truncate mb-1" title={metrics.topTradition}>
                  {metrics.topTradition}
                </div>
                <p className="text-xs opacity-60">
                  {metrics.topCount} motif inspections recorded
                </p>
              </div>

              <div className={`rounded-2xl border p-5 shadow-sm ${cardSurface}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] uppercase tracking-widest font-semibold opacity-65">
                    Qualitative Impressions
                  </span>
                  <MessageSquare size={18} className={accentText} />
                </div>
                <div className="font-serif text-3xl sm:text-4xl tabular-nums mb-1">
                  ★ {metrics.avgRating}{' '}
                  <span className="text-lg opacity-50 font-normal">/ 10</span>
                </div>
                <p className="text-xs opacity-60">
                  From {metrics.totalFeedback} learner reflections
                </p>
              </div>

              <div className={`rounded-2xl border p-5 shadow-sm ${cardSurface}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] uppercase tracking-widest font-semibold opacity-65">
                    Community Tributes
                  </span>
                  <Feather size={18} className={accentText} />
                </div>
                <div className="font-serif text-3xl sm:text-4xl tabular-nums mb-1">
                  {tributesList.length}
                </div>
                <p className="text-xs opacity-60">Exhibited in Living Lineage</p>
              </div>
            </section>

            {/* Section Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-current/10 pb-4">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'all', label: 'All Telemetry Datasets' },
                  { id: 'tributes', label: `Community Tributes (${tributesList.length})` },
                  { id: 'cohorts', label: `Quiz Telemetry & Logs (${usersList.length})` },
                  { id: 'feedback', label: `Written Reflections (${feedbackList.length})` },
                ].map((pill) => {
                  const active = telemetrySection === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setTelemetrySection(pill.id as any)}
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
            {/* DATA CARD 1: COMMUNITY TRIBUTES SUMMARY                      */}
            {/* ------------------------------------------------------------ */}
            {(telemetrySection === 'all' || telemetrySection === 'tributes') && (
              <section className={`rounded-2xl border p-6 shadow-sm space-y-5 ${cardSurface}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-current/10 pb-4">
                  <div>
                    <span className={`text-[10px] font-mono uppercase tracking-widest font-bold block ${accentText}`}>
                      Structured &amp; Curatorial Dataset
                    </span>
                    <h2 className="font-serif text-2xl font-normal mt-0.5">
                      Community Tributes Summary ({tributesList.length})
                    </h2>
                    <p className="text-xs opacity-65 mt-0.5">
                      Submissions, sacred traditions, motif coordinates, pigment swatches, and curatorial reflections.
                    </p>
                  </div>

                  {/* Contextual Export Actions for Tributes (Tabular + Written Write-ups) */}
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
                        <th className="py-3.5 px-4">Date</th>
                        <th className="py-3.5 px-4">Tradition</th>
                        <th className="py-3.5 px-4">Artist</th>
                        <th className="py-3.5 px-4">Title</th>
                        <th className="py-3.5 px-4 text-center">Motifs</th>
                        <th className="py-3.5 px-4">Swatches</th>
                        <th className="py-3.5 px-4 text-right">Dossier</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-current/10">
                      {tributesList.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-10 text-center opacity-60">
                            {isLoading
                              ? 'Loading live community tributes from Firestore...'
                              : 'No community tributes submitted yet.'}
                          </td>
                        </tr>
                      ) : (
                        tributesList.map((tribute) => (
                          <tr
                            key={tribute.id}
                            className={`transition-colors ${
                              isDark ? 'hover:bg-[#1E1B18]' : 'hover:bg-[#F5EFE4]/60'
                            }`}
                          >
                            <td className="py-3.5 px-4 whitespace-nowrap text-xs opacity-75">
                              {formatTributeDate(tribute.createdAt) || '—'}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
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
                            <td className="py-3.5 px-4 font-medium">{tribute.artistName}</td>
                            <td className="py-3.5 px-4 font-serif text-base">{tribute.title}</td>
                            <td className="py-3.5 px-4 text-center font-mono">
                              {tribute.motifs.length}
                            </td>
                            <td className="py-3.5 px-4">
                              {tribute.swatches.length === 0 ? (
                                <span className="text-xs opacity-40">—</span>
                              ) : (
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {tribute.swatches.map((s, idx) => (
                                    <span
                                      key={`${s.hex}-${idx}`}
                                      title={`${s.label} (${s.hex})`}
                                      className="w-5 h-5 rounded-full border border-black/20 shadow-sm inline-block"
                                      style={{ backgroundColor: s.hex }}
                                    />
                                  ))}
                                </div>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setSelectedTribute(tribute)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                                  isDark
                                    ? 'border-[#EBB146]/50 text-[#EBB146] hover:bg-[#EBB146]/10'
                                    : 'border-[#B33925]/50 text-[#B33925] hover:bg-[#B33925]/10'
                                }`}
                              >
                                <Eye size={13} />
                                <span>Inspect</span>
                              </button>
                            </td>
                          </tr>
                        ))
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
                      Quiz Telemetry &amp; Performance Logs ({usersList.length})
                    </h2>
                    <p className="text-xs opacity-65 mt-0.5">
                      Explorer cohort mastery, quiz completion rates, and motif inspection logs.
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
                        <th className="py-3.5 px-4">Explorer ID</th>
                        <th className="py-3.5 px-4">Name</th>
                        <th className="py-3.5 px-4">Grade / Role</th>
                        <th className="py-3.5 px-4">Quizzes</th>
                        <th className="py-3.5 px-4">Avg Score</th>
                        <th className="py-3.5 px-4">Motifs Explored</th>
                        <th className="py-3.5 px-4">Last Active</th>
                        <th className="py-3.5 px-4 text-right">Dossier</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-current/10">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-10 text-center opacity-60">
                            No explorers found matching your filter criteria.
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((u) => {
                          const stats = getStudentStats(u);
                          return (
                            <tr
                              key={u.explorerId}
                              onClick={() => setSelectedStudent(u)}
                              className={`group cursor-pointer transition-colors ${
                                isDark ? 'hover:bg-[#221F1C]' : 'hover:bg-[#F2ECE1]'
                              }`}
                            >
                              <td className="py-3.5 px-4 font-mono text-xs font-semibold">
                                <span
                                  className={`px-2 py-1 rounded ${
                                    isDark
                                      ? 'bg-[#221F1C] text-[#EBB146]'
                                      : 'bg-[#F2ECE1] text-[#B33925]'
                                  }`}
                                >
                                  {u.explorerId}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 font-medium">{u.name || '—'}</td>
                              <td className="py-3.5 px-4 opacity-80">{u.grade || '—'}</td>
                              <td className="py-3.5 px-4 tabular-nums">
                                {stats.completedCount} / 5
                              </td>
                              <td className="py-3.5 px-4 tabular-nums font-semibold">
                                <span
                                  className={
                                    stats.avgScore >= 80
                                      ? accentText
                                      : 'opacity-70'
                                  }
                                >
                                  {stats.completedCount > 0 ? `${stats.avgScore}%` : '—'}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 tabular-nums">{stats.motifsCount}</td>
                              <td className="py-3.5 px-4 text-xs opacity-65">
                                {formatTime(u.lastActive)}
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all">
                                  <span>Inspect</span>
                                  <ChevronRight size={14} />
                                </span>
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
                            <Star size={12} className="fill-current" />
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
                  onClick={() => {
                    const next = !preventModalBackdropClose;
                    updateSetting('preventModalBackdropClose', next);
                    showToast(
                      next
                        ? 'Modal backdrops locked: popups now require explicit close action.'
                        : 'Modal backdrops unlocked: standard click-outside dismiss restored.'
                    );
                  }}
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
                    updateSetting('submissionsEnabled', next);
                    showToast(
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
                    updateSetting('autoApprove', next);
                    showToast(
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
                      updateSetting('announcementBanner', {
                        ...announcementBanner,
                        enabled: next,
                      });
                      showToast(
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
                          updateSetting('announcementBanner', {
                            ...announcementBanner,
                            message: val,
                          });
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
                      updateSetting('spotlightTradition', code);
                      showToast(`Featured tradition spotlight set to "${val}".`);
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
          onClose={() => setSelectedTribute(null)}
        />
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
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-8">
              <div>
                <h3 className="text-xs uppercase tracking-widest font-bold opacity-60 mb-3">
                  Engagement Overview
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  <div
                    className={`p-3.5 rounded-xl border text-center ${
                      isDark ? 'bg-[#1E1B18] border-[#2C2621]' : 'bg-[#F5EFE4] border-[#E0D7C7]'
                    }`}
                  >
                    <div className="font-serif text-2xl">
                      {(selectedStudent.motifsExplored || []).length}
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
                      {Object.keys(selectedStudent.quizzes || {}).length} / 5
                    </div>
                    <div className="text-[10px] uppercase font-semibold opacity-70 mt-1">
                      Quizzes Taken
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
                      Avg Score
                    </div>
                  </div>
                </div>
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
                            <CheckCircle2 size={15} className={accentText} />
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
                            <Star size={12} className="fill-current text-[#EBB146]" />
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
