import React, { useState, useEffect, useMemo } from 'react';
import {
  collection,
  getDocs,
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
  Users,
  Award,
  Compass,
  MessageSquare,
  Search,
  Download,
  LogOut,
  RefreshCw,
  X,
  Star,
  CheckCircle2,
  Calendar,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Feather,
  Eye,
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

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  isDark,
  onExit,
}) => {
  const [activeTab, setActiveTab] = useState<'cohorts' | 'feedback' | 'tributes'>('cohorts');
  const [usersList, setUsersList] = useState<UserRecord[]>([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackRecord[]>([]);
  const [tributesList, setTributesList] = useState<CommunityTribute[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters for Explorer Cohorts
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('All Grades / Roles');

  // Selected student for Drill-down Dossier Drawer
  const [selectedStudent, setSelectedStudent] = useState<UserRecord | null>(null);

  // Selected community tribute for Dossier Modal inspection
  const [selectedTribute, setSelectedTribute] = useState<CommunityTribute | null>(null);

  // Fetch Firestore Data
  const fetchData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [usersSnap, feedbackSnap, tributesSnap] = await Promise.all([
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'feedback')),
        getDocs(collection(db, 'community_tributes')),
      ]);

      const fetchedUsers: UserRecord[] = [];
      usersSnap.forEach((doc) => {
        fetchedUsers.push({
          ...(doc.data() as UserRecord),
          explorerId: doc.id,
        });
      });

      const fetchedFeedback: FeedbackRecord[] = [];
      feedbackSnap.forEach((doc) => {
        fetchedFeedback.push({
          ...(doc.data() as Omit<FeedbackRecord, 'id'>),
          id: doc.id,
        });
      });

      const fetchedTributes: CommunityTribute[] = [];
      tributesSnap.forEach((doc) => {
        const data = doc.data();
        fetchedTributes.push({
          id: doc.id,
          traditionId: data.traditionId || 'warli',
          artistName: data.artistName || 'Explorer',
          artistRole: data.artistRole,
          title: data.title || 'Untitled Tribute',
          description: data.description || '',
          statement: data.statement || '',
          mediumUsed: data.mediumUsed || '',
          imageUrl: data.imageUrl || '',
          motifs: Array.isArray(data.motifs) ? data.motifs : [],
          swatches: Array.isArray(data.swatches) ? data.swatches : [],
          createdAt: data.createdAt || new Date().toISOString(),
        });
      });
      fetchedTributes.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

      setUsersList(fetchedUsers);
      setFeedbackList(fetchedFeedback);
      setTributesList(fetchedTributes);
    } catch (err: any) {
      console.error('Error fetching admin telemetry data:', err);
      setError('Unable to load telemetry data from Firestore. Check internet connection or permissions.');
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

    // Cohort Quiz Mastery (%)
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

    // Top Tradition / Motif explored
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

    // Qualitative Impressions & Star rating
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

  // Export Data Handler (CSV or JSON)
  const handleExportData = (type: 'csv' | 'json') => {
    if (type === 'json') {
      const dataStr =
        'data:text/json;charset=utf-8,' +
        encodeURIComponent(
          JSON.stringify(
            {
              exportedAt: new Date().toISOString(),
              cohorts: usersList,
              feedback: feedbackList,
            },
            null,
            2
          )
        );
      const dlAnchor = document.createElement('a');
      dlAnchor.setAttribute('href', dataStr);
      dlAnchor.setAttribute('download', `kalakatha_telemetry_${Date.now()}.json`);
      document.body.appendChild(dlAnchor);
      dlAnchor.click();
      dlAnchor.remove();
    } else {
      // Export Cohorts as CSV
      const headers = ['Explorer ID', 'Name', 'Grade', 'Quizzes Completed', 'Average Score %', 'Motifs Explored Count', 'Last Active'];
      const rows = usersList.map((u) => {
        const s = getStudentStats(u);
        return [
          `"${u.explorerId}"`,
          `"${u.name || ''}"`,
          `"${u.grade || ''}"`,
          `"${s.completedCount} / 5"`,
          `"${s.avgScore}%"`,
          `"${s.motifsCount}"`,
          `"${formatTime(u.lastActive)}"`,
        ].join(',');
      });
      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
      const dlAnchor = document.createElement('a');
      dlAnchor.setAttribute('href', encodeURI(csvContent));
      dlAnchor.setAttribute('download', `kalakatha_cohorts_${Date.now()}.csv`);
      document.body.appendChild(dlAnchor);
      dlAnchor.click();
      dlAnchor.remove();
    }
  };

  // Grade Filter Options
  const gradeFilterOptions = ['All Grades / Roles', ...GRADE_ROLE_OPTIONS];

  // Feedback submitted by selected student in Dossier
  const selectedStudentFeedback = useMemo(() => {
    if (!selectedStudent) return [];
    return feedbackList.filter((f) => f.explorerId === selectedStudent.explorerId);
  }, [selectedStudent, feedbackList]);

  return (
    <div
      className={`min-h-screen w-full transition-colors duration-300 font-sans pb-24 ${
        isDark
          ? 'bg-[#0D0C0B] text-[#EDE5D8] sanctum-grain'
          : 'bg-[#FAF6EE] text-[#181513] parchment-grain'
      }`}
    >
      {/* ============================================================ */}
      {/* 1. ADMIN HEADER                                              */}
      {/* ============================================================ */}
      <header
        className={`sticky top-0 z-40 w-full border-b backdrop-blur-xl transition-colors duration-300 ${
          isDark
            ? 'bg-[#0D0C0B]/95 border-[#2C2621] shadow-[0_4px_24px_rgba(0,0,0,0.7)]'
            : 'bg-[#FAF6EE]/95 border-[#E2DACD] shadow-[0_1px_8px_rgba(24,21,19,0.04)]'
        }`}
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-12 h-20 flex items-center justify-between">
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
              <h1 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight">
                KalāKathā Telemetry Portal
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
              onClick={() => handleExportData('csv')}
              className={`hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                isDark
                  ? 'border-[#2C2621] hover:bg-[#1E1B18] text-[#EDE5D8]'
                  : 'border-[#E0D7C7] hover:bg-[#F2ECE1] text-[#181513]'
              }`}
            >
              <Download size={14} />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => handleExportData('json')}
              className={`hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                isDark
                  ? 'border-[#2C2621] hover:bg-[#1E1B18] text-[#EDE5D8]'
                  : 'border-[#E0D7C7] hover:bg-[#F2ECE1] text-[#181513]'
              }`}
            >
              <Download size={14} />
              <span>Export JSON</span>
            </button>

            <button
              type="button"
              onClick={onExit}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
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
      </header>

      {/* Main Body */}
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
        {/* 2. TOP METRICS ROW                                           */}
        {/* ============================================================ */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
          {/* Card 1: Total Explorers Enrolled */}
          <div
            className={`rounded-2xl border p-5 shadow-sm transition-all ${
              isDark
                ? 'bg-[#181614] border-[#2C2621]'
                : 'bg-[#FAF6EE] border-[#E0D7C7]'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] uppercase tracking-widest font-semibold opacity-65">
                Total Explorers Enrolled
              </span>
              <Users size={18} className={isDark ? 'text-[#EBB146]' : 'text-[#B33925]'} />
            </div>
            <div className="font-serif text-3xl sm:text-4xl tabular-nums mb-1">
              {metrics.totalEnrolled}
            </div>
            <p className="text-xs opacity-60">Verified Firestore learner records</p>
          </div>

          {/* Card 2: Cohort Quiz Mastery */}
          <div
            className={`rounded-2xl border p-5 shadow-sm transition-all ${
              isDark
                ? 'bg-[#181614] border-[#2C2621]'
                : 'bg-[#FAF6EE] border-[#E0D7C7]'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] uppercase tracking-widest font-semibold opacity-65">
                Cohort Quiz Mastery
              </span>
              <Award size={18} className={isDark ? 'text-[#EBB146]' : 'text-[#B33925]'} />
            </div>
            <div className="font-serif text-3xl sm:text-4xl tabular-nums mb-1">
              {metrics.quizMastery}%
            </div>
            <p className="text-xs opacity-60">Average score across all attempts</p>
          </div>

          {/* Card 3: Top Tradition / Motif */}
          <div
            className={`rounded-2xl border p-5 shadow-sm transition-all ${
              isDark
                ? 'bg-[#181614] border-[#2C2621]'
                : 'bg-[#FAF6EE] border-[#E0D7C7]'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] uppercase tracking-widest font-semibold opacity-65">
                Top Tradition Explored
              </span>
              <Sparkles size={18} className={isDark ? 'text-[#EBB146]' : 'text-[#B33925]'} />
            </div>
            <div className="font-serif text-2xl truncate mb-1" title={metrics.topTradition}>
              {metrics.topTradition}
            </div>
            <p className="text-xs opacity-60">
              {metrics.topCount} motif inspections recorded
            </p>
          </div>

          {/* Card 4: Qualitative Impressions */}
          <div
            className={`rounded-2xl border p-5 shadow-sm transition-all ${
              isDark
                ? 'bg-[#181614] border-[#2C2621]'
                : 'bg-[#FAF6EE] border-[#E0D7C7]'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] uppercase tracking-widest font-semibold opacity-65">
                Qualitative Impressions
              </span>
              <MessageSquare size={18} className={isDark ? 'text-[#EBB146]' : 'text-[#B33925]'} />
            </div>
            <div className="font-serif text-3xl sm:text-4xl tabular-nums mb-1">
              ★ {metrics.avgRating}{' '}
              <span className="text-lg opacity-50 font-normal">/ 10</span>
            </div>
            <p className="text-xs opacity-60">
              From {metrics.totalFeedback} learner reflections
            </p>
          </div>

          {/* Card 5: Community Tributes Exhibited */}
          <div
            className={`rounded-2xl border p-5 shadow-sm transition-all ${
              isDark
                ? 'bg-[#181614] border-[#2C2621]'
                : 'bg-[#FAF6EE] border-[#E0D7C7]'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] uppercase tracking-widest font-semibold opacity-65">
                COMMUNITY TRIBUTES EXHIBITED
              </span>
              <Feather size={18} className={isDark ? 'text-[#EBB146]' : 'text-[#B33925]'} />
            </div>
            <div className="font-serif text-3xl sm:text-4xl tabular-nums mb-1">
              {tributesList.length}
            </div>
            <p className="text-xs opacity-60">Count of student creator engagements</p>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 3. TABS TOGGLE                                               */}
        {/* ============================================================ */}
        <div className="flex flex-wrap border-b border-current/15 gap-6 sm:gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('cohorts')}
            className={`pb-3 text-xs sm:text-sm uppercase tracking-widest font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'cohorts'
                ? isDark
                  ? 'border-[#EBB146] text-[#FAF6EE]'
                  : 'border-[#B33925] text-[#181513]'
                : 'border-transparent opacity-60 hover:opacity-100'
            }`}
          >
            <Users size={16} />
            <span>Explorer Cohorts ({usersList.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('feedback')}
            className={`pb-3 text-xs sm:text-sm uppercase tracking-widest font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'feedback'
                ? isDark
                  ? 'border-[#EBB146] text-[#FAF6EE]'
                  : 'border-[#B33925] text-[#181513]'
                : 'border-transparent opacity-60 hover:opacity-100'
            }`}
          >
            <MessageSquare size={16} />
            <span>Qualitative Feedback Archive ({feedbackList.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tributes')}
            className={`pb-3 text-xs sm:text-sm uppercase tracking-widest font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
              activeTab === 'tributes'
                ? isDark
                  ? 'border-[#EBB146] text-[#FAF6EE]'
                  : 'border-[#B33925] text-[#181513]'
                : 'border-transparent opacity-60 hover:opacity-100'
            }`}
          >
            <Feather size={16} />
            <span>Community Lineage Archive ({tributesList.length})</span>
          </button>
        </div>

        {/* ============================================================ */}
        {/* TAB 1: EXPLORER COHORTS                                      */}
        {/* ============================================================ */}
        {activeTab === 'cohorts' && (
          <section className="space-y-4">
            {/* Search & Filter Bar */}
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
                      ? 'bg-[#181614] border-[#2C2621] text-[#EDE5D8] focus:border-[#EBB146]'
                      : 'bg-[#FAF6EE] border-[#E0D7C7] text-[#181513] focus:border-[#B33925]'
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

            {/* Main Cohorts Table */}
            <div
              className={`rounded-2xl border overflow-hidden shadow-sm transition-colors ${
                isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#FAF6EE] border-[#E0D7C7]'
              }`}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead
                    className={`text-[11px] uppercase tracking-wider font-semibold border-b ${
                      isDark
                        ? 'bg-[#1E1B18] border-[#2C2621] text-[#EDE5D8]/70'
                        : 'bg-[#F5EFE4] border-[#E0D7C7] text-[#181513]/70'
                    }`}
                  >
                    <tr>
                      <th className="py-3.5 px-4 sm:px-6">Explorer ID</th>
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
                        <td colSpan={8} className="py-12 text-center opacity-60">
                          {isLoading
                            ? 'Loading explorer records...'
                            : 'No explorers found matching your filters.'}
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
                              isDark
                                ? 'hover:bg-[#221F1C]'
                                : 'hover:bg-[#F2ECE1]'
                            }`}
                          >
                            <td className="py-3.5 px-4 sm:px-6 font-mono text-xs font-semibold">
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
                                    ? isDark
                                      ? 'text-[#EBB146]'
                                      : 'text-[#B33925]'
                                    : 'opacity-70'
                                }
                              >
                                {stats.completedCount > 0 ? `${stats.avgScore}%` : '—'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 tabular-nums">
                              {stats.motifsCount}
                            </td>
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
            </div>
          </section>
        )}

        {/* ============================================================ */}
        {/* TAB 2: QUALITATIVE FEEDBACK ARCHIVE                          */}
        {/* ============================================================ */}
        {activeTab === 'feedback' && (
          <section className="space-y-4">
            {feedbackList.length === 0 ? (
              <div
                className={`py-16 text-center rounded-2xl border opacity-60 ${
                  isDark ? 'border-[#2C2621]' : 'border-[#E0D7C7]'
                }`}
              >
                No learner reflections submitted yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {feedbackList.map((f) => (
                  <div
                    key={f.id}
                    className={`rounded-2xl border p-6 shadow-sm space-y-4 flex flex-col justify-between transition-colors ${
                      isDark
                        ? 'bg-[#181614] border-[#2C2621]'
                        : 'bg-[#FAF6EE] border-[#E0D7C7]'
                    }`}
                  >
                    <div>
                      {/* Top Header of Card */}
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div>
                          <h3 className="font-serif text-xl">{f.name || 'Anonymous Explorer'}</h3>
                          <div className="flex items-center gap-2 mt-0.5 text-xs opacity-65 font-mono">
                            <span>{f.explorerId}</span>
                            <span>•</span>
                            <span>{f.grade}</span>
                          </div>
                        </div>

                        {/* Star Rating Badge */}
                        <div
                          className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${
                            isDark
                              ? 'bg-[#EBB146]/15 text-[#EBB146] border border-[#EBB146]/30'
                              : 'bg-[#B33925]/10 text-[#B33925] border border-[#B33925]/25'
                          }`}
                        >
                          <Star size={13} className="fill-current" />
                          <span>{f.rating} / 10</span>
                        </div>
                      </div>

                      {/* Tags */}
                      <div className="flex flex-wrap items-center gap-2 mb-4">
                        <span
                          className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded border ${
                            isDark
                              ? 'bg-[#221F1C] border-[#3A332C] text-[#EDE5D8]'
                              : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#181513]'
                          }`}
                        >
                          Category: {f.category}
                          {f.categoryOther ? ` (${f.categoryOther})` : ''}
                        </span>

                        {f.traditionFocus && (
                          <span
                            className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded border ${
                              isDark
                                ? 'bg-[#221F1C] border-[#3A332C] text-[#EDE5D8]'
                                : 'bg-[#F2ECE1] border-[#E0D7C7] text-[#181513]'
                            }`}
                          >
                            Focus: {f.traditionFocus}
                          </span>
                        )}
                      </div>

                      {/* Observations */}
                      {f.primaryObservations && (
                        <div className="space-y-1 mb-3">
                          <span className="text-[10px] uppercase tracking-wider font-semibold opacity-60 block">
                            Primary Observations:
                          </span>
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">
                            "{f.primaryObservations}"
                          </p>
                        </div>
                      )}

                      {/* Additional Notes */}
                      {f.additionalNotes && (
                        <div className="space-y-1 pt-2 border-t border-current/10">
                          <span className="text-[10px] uppercase tracking-wider font-semibold opacity-60 block">
                            Additional Thoughts / Ideas:
                          </span>
                          <p className="text-xs leading-relaxed opacity-80 whitespace-pre-wrap">
                            {f.additionalNotes}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Timestamp */}
                    <div className="pt-3 border-t border-current/10 text-[11px] opacity-50 flex items-center gap-1.5">
                      <Calendar size={12} />
                      <span>Submitted on {formatTime(f.submittedAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ============================================================ */}
        {/* TAB 3: COMMUNITY LINEAGE ARCHIVE                             */}
        {/* ============================================================ */}
        {activeTab === 'tributes' && (
          <section className="space-y-4">
            {isLoading ? (
              <div className="py-12 text-center text-sm opacity-60 animate-pulse">
                Loading community tributes from Firestore…
              </div>
            ) : tributesList.length === 0 ? (
              <div
                className={`rounded-2xl border p-12 text-center space-y-2 ${
                  isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#FAF6EE] border-[#E0D7C7]'
                }`}
              >
                <Feather
                  size={28}
                  className={`mx-auto opacity-50 ${
                    isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                  }`}
                />
                <p className="font-serif text-lg">No community tributes submitted yet.</p>
                <p className="text-xs opacity-60">
                  Student creations published in the Hall of Living Lineage will appear here.
                </p>
              </div>
            ) : (
              <div
                className={`rounded-2xl border overflow-hidden shadow-sm ${
                  isDark ? 'bg-[#181614] border-[#2C2621]' : 'bg-[#FAF6EE] border-[#E0D7C7]'
                }`}
              >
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
                        <th className="py-3.5 px-4 text-center">Motifs Count</th>
                        <th className="py-3.5 px-4">Swatches</th>
                        <th className="py-3.5 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-current/10">
                      {tributesList.map((tribute) => (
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
                          <td className="py-3.5 px-4 font-medium">
                            {tribute.artistName}
                          </td>
                          <td className="py-3.5 px-4 font-serif text-base">
                            {tribute.title}
                          </td>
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
                              <span>Inspect Dossier</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Community Tribute Dossier Modal */}
      {selectedTribute && (
        <TributeDossierModal
          tribute={selectedTribute}
          isDark={isDark}
          onClose={() => setSelectedTribute(null)}
        />
      )}

      {/* ============================================================ */}
      {/* 4. DRILL-DOWN DOSSIER DRAWER (STUDENT DETAILS)               */}
      {/* ============================================================ */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setSelectedStudent(null)}
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px] animate-fade-in"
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
            {/* Dossier Header */}
            <div className="px-6 sm:px-8 h-24 border-b border-current/10 flex items-center justify-between shrink-0">
              <div>
                <span
                  className={`text-[10px] font-bold uppercase tracking-widest block ${
                    isDark ? 'text-[#EBB146]' : 'text-[#B33925]'
                  }`}
                >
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

            {/* Dossier Content Body */}
            <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-8">
              {/* Summary Stats */}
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

              {/* 1. Motifs Inspected */}
              <div>
                <h3 className="text-xs uppercase tracking-widest font-bold opacity-60 mb-3">
                  Inspected Indigenous Motifs ({selectedStudent.motifsExplored?.length || 0})
                </h3>
                {(!selectedStudent.motifsExplored ||
                  selectedStudent.motifsExplored.length === 0) ? (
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
                            <CheckCircle2
                              size={15}
                              className={isDark ? 'text-[#EBB146]' : 'text-[#B33925]'}
                            />
                            <span className="font-medium">
                              {info ? info.title : mId}
                            </span>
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

              {/* 2. Quiz Breakdown */}
              <div>
                <h3 className="text-xs uppercase tracking-widest font-bold opacity-60 mb-3">
                  Tradition Quiz Mastery Breakdown
                </h3>
                {(!selectedStudent.quizzes ||
                  Object.keys(selectedStudent.quizzes).length === 0) ? (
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

              {/* 3. Linked Qualitative Feedback */}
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
