import React, { useMemo, useState } from 'react';
import { collection, deleteDoc, doc, orderBy, query, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { localDay } from '../../lib/insights';
import { quietButton, tag } from '../../lib/ui';
import { Notice } from '../FormParts';
import {
  ARTS,
  artName,
  formatTime,
  isRecent,
  plural,
  toArtwork,
  toFeedback,
  toPerson,
  toProblem,
  toQuestion,
  toStory,
  toUsageDay,
  useLive,
  type Problem,
} from './adminData';
import { Bars, Figure, ListState, Panel, divider, figureGrid, muted, textLink, type SectionProps } from './AdminParts';
import { PostRow } from './PostRow';
import type { SectionId } from './sections';

const AREA_NAMES: Record<string, string> = {
  profile: 'Moving a guest’s progress into an account',
  motif: 'Saving an opened motif',
  quiz: 'Saving a quiz',
  seal: 'Saving a seal',
  certificate: 'Saving a certificate',
  mix: 'Saving a paint mix in Rasāyana Studio',
  comparison: 'Saving a comparison in Parallel Canvases',
  artwork: 'Sharing or changing an artwork',
  story: 'Sharing or changing a story',
  draft: 'Saving a draft',
  feedback: 'Sending feedback',
  activity: 'Writing to the activity log',
  chat: 'Saving an Ask AI chat',
  picture: 'Preparing a picture',
  account: 'Deleting an account',
  page: 'Showing a page',
};

const codeInWords = (code: string): string => {
  if (code === 'offline') return 'the visitor had no connection';
  if (code.includes('permission-denied')) return 'the database refused it';
  if (code.includes('resource-exhausted')) return 'the daily limit of the database is used up';
  if (code.includes('unavailable')) return 'the server did not answer';
  if (code === 'error') return 'unknown, for example a file that cannot be opened or a very slow connection';
  return code;
};

const PAGE_NAMES: Record<string, string> = {
  view_home: 'Home',
  ...Object.fromEntries(ARTS.map((art) => [`view_${art}`, artName(art)])),
  view_lineage: 'Hall of Living Lineage',
  view_perspectives: 'Hall of Living Perspectives',
  view_rasayana: 'Rasāyana Studio',
  view_parallel: 'Parallel Canvases',
  view_magazines: 'Magazines',
  view_archives: 'Verified Archives',
  view_share_artwork: 'Share Your Artwork',
  view_share_story: 'Share Your Story',
};

const DAYS_SHOWN = 14;

/** Opens first: what needs an answer, what is new, and how many people came. */
export const TodaySection: React.FC<SectionProps & { onOpen: (section: SectionId) => void }> = ({
  isDark,
  say,
  onOpen,
}) => {
  const artworksWaiting = useLive(
    'artworks waiting',
    50,
    () => query(collection(db, 'community_tributes'), where('status', '==', 'pending')),
    toArtwork
  );
  const storiesWaiting = useLive(
    'stories waiting',
    50,
    () => query(collection(db, 'living_perspectives'), where('status', '==', 'pending')),
    toStory
  );
  const artworks = useLive(
    'newest artworks',
    30,
    () => query(collection(db, 'community_tributes'), orderBy('createdAt', 'desc')),
    toArtwork
  );
  const stories = useLive(
    'newest stories',
    30,
    () => query(collection(db, 'living_perspectives'), orderBy('createdAt', 'desc')),
    toStory
  );
  const feedback = useLive(
    'newest feedback',
    30,
    () => query(collection(db, 'feedback'), orderBy('submittedAt', 'desc')),
    toFeedback
  );
  const questions = useLive(
    'newest questions',
    50,
    () => query(collection(db, 'unanswered_questions'), orderBy('createdAt', 'desc')),
    toQuestion
  );
  const problems = useLive(
    'newest problems',
    100,
    () => query(collection(db, 'app_errors'), orderBy('createdAt', 'desc')),
    toProblem
  );
  const newMembers = useLive(
    'newest members',
    100,
    () => query(collection(db, 'users'), orderBy('lastActive', 'desc')),
    toPerson
  );
  const usage = useLive(
    'usage',
    70,
    () => query(collection(db, 'usage_daily'), where('updatedAt', '>', new Date(Date.now() - 31 * 86_400_000)), orderBy('updatedAt', 'desc')),
    toUsageDay
  );
  const [isClearing, setIsClearing] = useState(false);

  const waitingCount = artworksWaiting.items.length + storiesWaiting.items.length;
  const waitingHasMore = artworksWaiting.isFull || storiesWaiting.isFull;
  const newArtworks = artworks.items.filter((a) => a.status === 'published' && isRecent(a.createdAt));
  const newStories = stories.items.filter((s) => s.status === 'published' && isRecent(s.createdAt));
  const newFeedback = feedback.items.filter((f) => isRecent(f.submittedAt));
  const recentMembers = newMembers.items.filter((m) => isRecent(m.createdAt));

  const groupedProblems = useMemo(() => {
    const groups = new Map<string, Problem[]>();
    problems.items.forEach((p) => {
      const key = `${p.area}|${p.code}`;
      groups.set(key, [...(groups.get(key) ?? []), p]);
    });
    return [...groups.values()];
  }, [problems.items]);

  const visits = useMemo(() => {
    const perDay = new Map<string, { web: number; android: number }>();
    usage.items.forEach((u) => {
      const day = perDay.get(u.day) ?? { web: 0, android: 0 };
      day[u.platform] += u.counts.visits ?? 0;
      perDay.set(u.day, day);
    });
    return Array.from({ length: DAYS_SHOWN }, (_, i) => {
      const date = new Date(Date.now() - i * 86_400_000);
      const { web, android } = perDay.get(localDay(date)) ?? { web: 0, android: 0 };
      return {
        key: localDay(date),
        label: i === 0 ? 'Today' : i === 1 ? 'Yesterday' : date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }),
        value: web + android,
        shown: android ? `${web + android} (${android} in the Android app)` : String(web + android),
      };
    });
  }, [usage.items]);

  const pages = useMemo(() => {
    const totals = new Map<string, number>();
    usage.items.forEach((u) =>
      Object.entries(u.counts).forEach(([key, count]) => {
        if (key in PAGE_NAMES) totals.set(key, (totals.get(key) ?? 0) + count);
      })
    );
    return [...totals]
      .sort((a, b) => b[1] - a[1])
      .map(([key, value]) => ({ key, label: PAGE_NAMES[key], value }));
  }, [usage.items]);

  const clearProblems = async () => {
    setIsClearing(true);
    try {
      const hadMore = problems.isFull;
      const results = await Promise.allSettled(problems.items.map((p) => deleteDoc(doc(db, 'app_errors', p.id))));
      const failed = results.filter((r) => r.status === 'rejected').length;
      const deleted = results.length - failed;
      if (failed > 0) {
        console.error('[Admin] Some problem reports could not be cleared:', failed);
        say(`Cleared ${deleted} reports, but ${failed} could not be cleared. Try again.`);
      } else if (hadMore) {
        say(`Cleared ${deleted} reports shown here. Older reports remain in the list.`);
      } else {
        say('The list of problems is empty again.');
      }
    } catch (err) {
      console.error('[Admin] The list of problems could not be cleared:', err);
      say('The list could not be cleared. Try again.');
    } finally {
      setIsClearing(false);
    }
  };

  const fmtTileCount = (count: number, loading: boolean, error: string, full: boolean): string => {
    if (error) return '—';
    if (loading && count === 0) return '…';
    return full ? `${count}+` : String(count);
  };

  const news: { value: string; label: string; section: SectionId }[] = [
    { value: fmtTileCount(newArtworks.length, artworks.isLoading, artworks.error, artworks.isFull), label: 'new artworks', section: 'posts' },
    { value: fmtTileCount(newStories.length, stories.isLoading, stories.error, stories.isFull), label: 'new stories', section: 'posts' },
    { value: fmtTileCount(newFeedback.length, feedback.isLoading, feedback.error, feedback.isFull), label: 'new feedback', section: 'feedback' },
    { value: fmtTileCount(recentMembers.length, newMembers.isLoading, newMembers.error, newMembers.isFull), label: 'new members', section: 'people' },
  ];

  return (
    <div className="space-y-6">
      <Panel
        isDark={isDark}
        title={
          waitingCount
            ? `Waiting for you: ${plural(waitingCount, 'post', 'posts')}${waitingHasMore ? '+' : ''}`
            : 'Waiting for you'
        }
        text="Posts that visitors only see after you approve them."
      >
        {artworksWaiting.error && (
          <div className="mb-3">
            <Notice isDark={isDark} tone="problem">
              Artworks: {artworksWaiting.error}
            </Notice>
          </div>
        )}
        {storiesWaiting.error && (
          <div className="mb-3">
            <Notice isDark={isDark} tone="problem">
              Stories: {storiesWaiting.error}
            </Notice>
          </div>
        )}
        {waitingCount === 0 && !(artworksWaiting.error && storiesWaiting.error) ? (
          <p className={muted(isDark)}>
            {artworksWaiting.isLoading || storiesWaiting.isLoading ? 'Loading…' : 'No post is waiting for approval.'}
          </p>
        ) : waitingCount > 0 ? (
          <ul className={`list-none p-0 divide-y ${divider(isDark)}`}>
            {artworksWaiting.items.map((post) => (
              <PostRow key={post.id} kind="tribute" post={post} isDark={isDark} say={say} />
            ))}
            {storiesWaiting.items.map((post) => (
              <PostRow key={post.id} kind="perspective" post={post} isDark={isDark} say={say} />
            ))}
          </ul>
        ) : null}
      </Panel>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <Panel
          isDark={isDark}
          title="Problems"
          text="Saves that failed on a visitor’s device."
          actions={
            problems.items.length > 0 && (
              <button type="button" onClick={clearProblems} disabled={isClearing} className={quietButton(isDark)}>
                {isClearing ? 'Clearing…' : 'I have seen them'}
              </button>
            )
          }
        >
          <ListState isDark={isDark} data={problems} empty="No problems were reported.">
            <ul className={`list-none p-0 divide-y ${divider(isDark)}`}>
              {groupedProblems.map((group) => (
                <li key={`${group[0].area}|${group[0].code}`} className="py-3 first:pt-0">
                  <p className="font-semibold">
                    {AREA_NAMES[group[0].area] ?? group[0].area}
                    {group.length > 1 && ` (${group.length} times)`}
                  </p>
                  <p className={muted(isDark)}>
                    Reason: {codeInWords(group[0].code)}. Last time: {formatTime(group[0].createdAt)}
                    {group[0].platform === 'android' && ', in the Android app'}.
                  </p>
                </li>
              ))}
            </ul>
          </ListState>
        </Panel>

        <Panel
          isDark={isDark}
          title="Questions Ask AI could not answer"
          actions={
            questions.items.length > 0 && (
              <button type="button" onClick={() => onOpen('ai')} className={textLink}>
                See all
              </button>
            )
          }
        >
          <ListState isDark={isDark} data={questions} empty="Every question was answered.">
            <ul className={`list-none p-0 divide-y ${divider(isDark)}`}>
              {questions.items.slice(0, 5).map((q) => (
                <li key={q.id} className="py-3 first:pt-0 break-words">
                  {q.question}
                </li>
              ))}
            </ul>
          </ListState>
        </Panel>
      </div>

      <Panel isDark={isDark} title="New in the last 7 days">
        <div className={figureGrid}>
          {news.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onOpen(item.section)}
              className="text-left cursor-pointer rounded-xl"
            >
              <Figure isDark={isDark} value={item.value} label={item.label} />
            </button>
          ))}
        </div>
        {newFeedback.length > 0 && (
          <ul className={`mt-5 list-none p-0 divide-y ${divider(isDark)}`}>
            {newFeedback.slice(0, 3).map((f) => (
              <li key={f.id} className="py-3">
                <p className="break-words">
                  <span className={tag(isDark)}>{f.rating} of 10</span>{' '}
                  {(f.primaryObservations || f.additionalNotes || 'Only stars, no words.').slice(0, 220)}
                </p>
                <p className={muted(isDark)}>
                  {f.name}, {formatTime(f.submittedAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <Panel isDark={isDark} title="Visits per day" text="One visit is one opened browser tab or app. Nobody is followed.">
          <ListState isDark={isDark} data={usage} empty="No visits were counted yet.">
            <Bars isDark={isDark} rows={visits} />
          </ListState>
        </Panel>
        <Panel isDark={isDark} title="Most opened pages" text="In the last 30 days.">
          <ListState isDark={isDark} data={usage} empty="No pages were counted yet.">
            {pages.length ? <Bars isDark={isDark} rows={pages} /> : <p className={muted(isDark)}>No pages were counted yet.</p>}
          </ListState>
        </Panel>
      </div>
    </div>
  );
};
