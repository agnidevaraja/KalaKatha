import React, { useState } from 'react';
import { collection, deleteDoc, doc, orderBy, query } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { tag } from '../../lib/ui';
import { formatTime, readAll, toFeedback, useLive, type Feedback } from './adminData';
import { logAdminAction } from './adminActions';
import { ConfirmDialog, ExportMenu, Figure, ListState, Panel, divider, figureGrid, muted, textLink, type SectionProps } from './AdminParts';
import { tableExports, textExports } from './adminExports';

const STEP = 50;

type RatingKey = 'rating' | 'culturalAestheticRating' | 'navigationUsabilityRating' | 'interactiveLearningRating';

const RATINGS: { key: RatingKey; label: string; outOf: number }[] = [
  { key: 'rating', label: 'All together', outOf: 10 },
  { key: 'culturalAestheticRating', label: 'How it looks', outOf: 5 },
  { key: 'navigationUsabilityRating', label: 'How easy it is', outOf: 5 },
  { key: 'interactiveLearningRating', label: 'How much they learn', outOf: 5 },
];

const average = (items: Feedback[], key: RatingKey): string => {
  const values = items.map((f) => f[key]).filter((v): v is number => typeof v === 'number');
  return values.length ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(1) : 'None';
};

export const FeedbackCard: React.FC<{ feedback: Feedback; isDark: boolean; children?: React.ReactNode }> = ({
  feedback: f,
  isDark,
  children,
}) => (
  <li className="py-4 first:pt-0">
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="font-semibold break-words">{f.name}</span>
      <span className={tag(isDark)}>{f.rating} of 10</span>
    </p>
    <p className={muted(isDark)}>
      {[f.grade, f.traditionFocus, formatTime(f.submittedAt)].filter(Boolean).join(', ')}
    </p>
    <p className={muted(isDark)}>
      {RATINGS.slice(1)
        .filter((r) => typeof f[r.key] === 'number')
        .map((r) => `${r.label}: ${f[r.key]} of 5`)
        .join(' · ')}
    </p>
    {f.primaryObservations && <p className="mt-2 whitespace-pre-wrap break-words">{f.primaryObservations}</p>}
    {f.additionalNotes && <p className="mt-2 whitespace-pre-wrap break-words">{f.additionalNotes}</p>}
    {children}
  </li>
);

export const FeedbackSection: React.FC<SectionProps> = ({ isDark, say }) => {
  const [max, setMax] = useState(STEP);
  const [toDelete, setToDelete] = useState<Feedback | null>(null);
  const feedback = useLive('feedback', max, () => query(collection(db, 'feedback'), orderBy('submittedAt', 'desc')), toFeedback);
  const readEverything = () => readAll('feedback', toFeedback);

  return (
    <Panel
      isDark={isDark}
      title="Feedback"
      text="From members and guests, newest first."
      actions={
        <ExportMenu
          isDark={isDark}
          onResult={say}
          choices={[
            ...tableExports(
              'kalakatha_feedback',
              ['Date', 'Name', 'Grade or role', 'All together (10)', 'Looks (5)', 'Easy to use (5)', 'Learning (5)', 'About', 'Art', 'Comment', 'More'],
              readEverything,
              (f) => [
                formatTime(f.submittedAt), f.name, f.grade ?? '', f.rating, f.culturalAestheticRating ?? '',
                f.navigationUsabilityRating ?? '', f.interactiveLearningRating ?? '',
                f.categoryOther ? `${f.category} (${f.categoryOther})` : f.category,
                f.traditionFocus ?? '', f.primaryObservations ?? '', f.additionalNotes ?? '',
              ]
            ),
            ...textExports(
              'kalakatha_feedback_texts',
              'KalāKathā: Feedback',
              'What visitors told us',
              readEverything,
              (f) => ({
                heading: `${f.name} (${f.grade})`,
                metadata: [
                  ...RATINGS.filter((r) => typeof f[r.key] === 'number').map((r) => ({
                    label: r.label,
                    value: `${f[r.key]} of ${r.outOf}`,
                  })),
                  { label: 'Art', value: f.traditionFocus || 'All' },
                  { label: 'Sent', value: formatTime(f.submittedAt) },
                ],
                primaryTitle: 'Comment',
                primaryBody: f.primaryObservations || 'No comment.',
                ...(f.additionalNotes ? { secondaryTitle: 'More', secondaryBody: f.additionalNotes } : {}),
              })
            ),
          ]}
        />
      }
    >
      <ListState isDark={isDark} data={feedback} empty="Nobody has sent feedback yet." onMore={() => setMax(max + STEP)}>
        <div className={figureGrid}>
          {RATINGS.map((r) => (
            <Figure key={r.key} isDark={isDark} value={average(feedback.items, r.key)} label={r.label} note={`out of ${r.outOf}`} />
          ))}
        </div>
        <p className={`mt-2 ${muted(isDark)}`}>The averages are for the feedback shown below.</p>
        <ul className={`mt-5 list-none p-0 divide-y ${divider(isDark)}`}>
          {feedback.items.map((f) => (
            <FeedbackCard key={f.id} feedback={f} isDark={isDark}>
              <button type="button" onClick={() => setToDelete(f)} className={textLink}>
                Delete
              </button>
            </FeedbackCard>
          ))}
        </ul>
      </ListState>
      {toDelete && (
        <ConfirmDialog
          isDark={isDark}
          title="Delete this feedback?"
          text={`The feedback from ${toDelete.name} will be gone for good.`}
          button="Delete it"
          onClose={() => setToDelete(null)}
          onConfirm={async () => {
            await deleteDoc(doc(db, 'feedback', toDelete.id));
            await logAdminAction('feedback_deleted_by_curator', 'An admin deleted one feedback entry.').catch((err) =>
              console.warn('[Admin] Feedback deletion log failed:', err)
            );
            say('The feedback is deleted.');
            setToDelete(null);
          }}
        />
      )}
    </Panel>
  );
};
