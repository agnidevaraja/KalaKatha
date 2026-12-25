import React, { useCallback, useEffect, useRef, useState } from 'react';
import { collection, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useUser } from '../context/UserContext';
import { CustomSelect } from '../components/CustomSelect';
import { choice, headingText, quietButton } from '../lib/ui';
import { SECTIONS, type SectionId } from '../components/admin/sections';
import { useLive } from '../components/admin/adminData';
import { deleteOldReports } from '../components/admin/adminActions';
import { muted, type SectionProps } from '../components/admin/AdminParts';
import { TodaySection } from '../components/admin/TodaySection';
import { PeopleSection } from '../components/admin/PeopleSection';
import { LearningSection } from '../components/admin/LearningSection';
import { PostsSection } from '../components/admin/PostsSection';
import { FeedbackSection } from '../components/admin/FeedbackSection';
import { AiSection } from '../components/admin/AiSection';
import { ActivitySection } from '../components/admin/ActivitySection';
import { SettingsSection } from '../components/admin/SettingsSection';
import { DangerSection } from '../components/admin/DangerSection';

interface AdminDashboardViewProps {
  isDark: boolean;
  onExit: () => void;
}

const MAX_WAITING_SHOWN = 50;

const VIEWS: Record<Exclude<SectionId, 'today'>, React.FC<SectionProps>> = {
  people: PeopleSection,
  learning: LearningSection,
  posts: PostsSection,
  feedback: FeedbackSection,
  ai: AiSection,
  log: ActivitySection,
  settings: SettingsSection,
  danger: DangerSection,
};

const justId = (id: string) => id;

/**
 * The admin portal. What needs an answer comes first, details are one click away, and deleting
 * whole parts has its own page. This view only shows things: firestore.rules decide who may
 * read or change anything.
 */
export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ isDark, onExit }) => {
  const { currentUser } = useUser();
  const [section, setSection] = useState<SectionId>('today');
  const [message, setMessage] = useState('');
  const messageTimerRef = useRef<number | null>(null);
  const mainRef = useRef<HTMLElement>(null);

  const artworksWaiting = useLive(
    'count of artworks waiting',
    MAX_WAITING_SHOWN,
    () => query(collection(db, 'community_tributes'), where('status', '==', 'pending')),
    justId
  );
  const storiesWaiting = useLive(
    'count of stories waiting',
    MAX_WAITING_SHOWN,
    () => query(collection(db, 'living_perspectives'), where('status', '==', 'pending')),
    justId
  );
  const waiting = artworksWaiting.items.length + storiesWaiting.items.length;

  const say = useCallback((text: string) => {
    setMessage(text);
    if (messageTimerRef.current !== null) window.clearTimeout(messageTimerRef.current);
    messageTimerRef.current = window.setTimeout(() => setMessage(''), 6000);
  }, []);

  useEffect(() => {
    deleteOldReports().catch((err) => console.warn('[Admin] Old reports were not deleted:', err));
    return () => {
      if (messageTimerRef.current !== null) window.clearTimeout(messageTimerRef.current);
    };
  }, []);

  const open = (next: SectionId) => {
    setSection(next);
    window.scrollTo({ top: 0 });
    mainRef.current?.focus({ preventScroll: true });
  };

  const labelOf = (id: SectionId, label: string) => (id === 'today' && waiting > 0 ? `${label} (${waiting} waiting)` : label);
  const View = section === 'today' ? null : VIEWS[section];

  return (
    <div
      className={`min-h-screen w-full text-base ${
        isDark ? 'bg-night text-moon sanctum-grain' : 'bg-paper text-ink parchment-grain'
      }`}
    >
      {message && (
        <div
          role="status"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:max-w-md z-[90] rounded-xl px-5 py-4 font-semibold shadow-xl bg-leaf text-paper"
        >
          {message}
        </div>
      )}

      <header className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 pt-6 pb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className={`text-3xl sm:text-4xl ${headingText(isDark)}`}>KalāKathā Admin Portal</h1>
          <p className={muted(isDark)}>Logged in as {currentUser?.name}</p>
        </div>
        <button type="button" onClick={onExit} className={quietButton(isDark)}>
          Back to the website
        </button>
      </header>

      <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 pb-20 lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-8 items-start">
        <div className="lg:hidden mb-5">
          <CustomSelect
            value={section}
            onChange={(id) => open(id as SectionId)}
            options={SECTIONS.map(({ id, label }) => ({ value: id, label: labelOf(id, label) }))}
            isDark={isDark}
            ariaLabel="Part of the admin portal"
          />
        </div>
        <nav aria-label="Parts of the admin portal" className="hidden lg:block sticky top-6">
          <ul className="list-none p-0 space-y-1">
            {SECTIONS.map(({ id, label }) => (
              <li key={id} className={id === 'settings' ? 'pt-4' : undefined}>
                <button
                  type="button"
                  aria-current={section === id ? 'page' : undefined}
                  onClick={() => open(id)}
                  className={`w-full text-left ${choice(isDark, section === id)}`}
                >
                  {labelOf(id, label)}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <main ref={mainRef} tabIndex={-1} className="min-w-0 outline-none">
          {View ? <View isDark={isDark} say={say} /> : <TodaySection isDark={isDark} say={say} onOpen={open} />}
        </main>
      </div>
    </div>
  );
};
