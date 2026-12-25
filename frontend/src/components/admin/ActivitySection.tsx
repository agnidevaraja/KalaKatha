import React, { useState } from 'react';
import { collection, orderBy, query, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { choice } from '../../lib/ui';
import { formatTime, readAll, toEvent, useLive, type ActivityEvent } from './adminData';
import { ExportMenu, ListState, Panel, divider, muted, type SectionProps } from './AdminParts';
import { tableExports } from './adminExports';

const STEP = 100;

/** Firestore can look for at most 30 kinds of events at once. */
const GROUPS: { id: string; label: string; events: string[] | null }[] = [
  { id: 'all', label: 'Everything', events: null },
  { id: 'accounts', label: 'Accounts', events: ['user_registered', 'user_login', 'account_deleted'] },
  {
    id: 'learning',
    label: 'Learning',
    events: ['motif_explored', 'quiz_completed', 'seal_unlocked', 'certificate_generated', 'rasayana_experiment', 'parallel_comparison'],
  },
  {
    id: 'posts',
    label: 'Posts and feedback',
    events: [
      'tribute_submitted_pending', 'tribute_published', 'tribute_edited', 'tribute_deleted',
      'perspective_submitted_pending', 'perspective_published', 'perspective_edited', 'perspective_deleted',
      'feedback_submitted',
    ],
  },
  {
    id: 'admins',
    label: 'What admins did',
    events: [
      'role_updated', 'explorer_deleted', 'settings_changed', 'admin_bulk_delete', 'feedback_deleted_by_curator',
      ...['tribute', 'perspective'].flatMap((kind) => [
        `${kind}_approved`, `${kind}_rejected`, `${kind}_featured`, `${kind}_unfeatured`, `${kind}_edited_by_curator`,
        `${kind}_deleted_by_curator`, `${kind}_deleted_by_moderator`,
      ]),
    ],
  },
];

export const ActivityList: React.FC<{ events: ActivityEvent[]; isDark: boolean }> = ({ events, isDark }) => (
  <ul className={`list-none p-0 divide-y ${divider(isDark)}`}>
    {events.map((e) => (
      <li key={e.id} className="py-3 first:pt-0 sm:flex sm:justify-between sm:gap-6">
        <p className="min-w-0 break-words">{e.details || e.event.replace(/_/g, ' ')}</p>
        <p className={`shrink-0 ${muted(isDark)}`}>{formatTime(e.timestamp)}</p>
      </li>
    ))}
  </ul>
);

export const ActivitySection: React.FC<SectionProps> = ({ isDark, say }) => {
  const [groupId, setGroupId] = useState('all');
  const [max, setMax] = useState(STEP);
  const group = GROUPS.find((g) => g.id === groupId)!;
  const events = useLive(
    `activity ${groupId}`,
    max,
    () => {
      const log = collection(db, 'telemetry');
      return group.events
        ? query(log, where('event', 'in', group.events), orderBy('timestamp', 'desc'))
        : query(log, orderBy('timestamp', 'desc'));
    },
    toEvent
  );

  return (
    <Panel
      isDark={isDark}
      title="Activity log"
      text="What members and admins did, newest first. Guests are not in this list; their learning is only counted, without names."
      actions={
        <ExportMenu
          isDark={isDark}
          onResult={say}
          choices={tableExports(
            'kalakatha_activity_log',
            ['Date', 'Event', 'Who', 'Art', 'Score', 'Attempt', 'Wrong questions', 'Details'],
            () => readAll('telemetry', toEvent),
            (e) => [
              formatTime(e.timestamp), e.event, e.actorName ?? '', e.traditionKey ?? '',
              typeof e.score === 'number' ? `${e.score} of ${e.total ?? 5}` : '', e.attempt ?? '', e.missed ?? '', e.details ?? '',
            ]
          )}
        />
      }
    >
      <div role="group" aria-label="Which entries" className="flex flex-wrap gap-1">
        {GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            aria-pressed={g.id === groupId}
            onClick={() => {
              setGroupId(g.id);
              setMax(STEP);
            }}
            className={choice(isDark, g.id === groupId)}
          >
            {g.label}
          </button>
        ))}
      </div>
      <div className="mt-5">
        <ListState isDark={isDark} data={events} empty="Nothing here yet." onMore={() => setMax(max + STEP)}>
          <ActivityList events={events.items} isDark={isDark} />
        </ListState>
      </div>
    </Panel>
  );
};
