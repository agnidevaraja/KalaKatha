import React, { useMemo } from 'react';
import { collection, orderBy, query } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { TRADITIONS } from '../../data/traditionsData';
import { comparisonInWords, mixInWords } from '../../lib/plainNames';
import { muted, Bars, Figure, ListState, Panel, divider, figureGrid, type BarRow, type SectionProps } from './AdminParts';
import { ARTS, artName, averageScore, percent, plural, toPerson, toQuizTotals, toUsageDay, useLive } from './adminData';

const MAX_PEOPLE = 5000;
const MAX_DAYS = 800;

const count = (values: string[]): Map<string, number> => {
  const counts = new Map<string, number>();
  values.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1));
  return counts;
};

const topRows = (counts: Map<string, number>, name: (key: string) => string, max = 8): BarRow[] =>
  [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([key, value]) => ({ key, value, label: name(key) }));

const comparisonName = (key: string): string => {
  const [pair = '', topicId = ''] = key.split(':');
  const [a = '', b = ''] = pair.split('_vs_');
  return comparisonInWords(a, b, topicId);
};

const GUEST_ROWS: [string, string][] = [
  ['guest_motifs', 'motifs opened'],
  ['guest_quizzes', 'quizzes finished'],
  ['guest_seals', 'seals earned'],
  ['guest_certificates', 'certificates made'],
  ['guest_mixes', 'paint mixes'],
  ['guest_comparisons', 'comparisons'],
];

/** How members and guests learn: motifs, quizzes, Rasāyana Studio and Parallel Canvases. */
export const LearningSection: React.FC<SectionProps> = ({ isDark }) => {
  const people = useLive('learners', MAX_PEOPLE, () => query(collection(db, 'users'), orderBy('lastActive', 'desc')), toPerson);
  const quizTotals = useLive('quiz totals', 10, () => query(collection(db, 'quiz_totals')), toQuizTotals);
  const usage = useLive('guest learning', MAX_DAYS, () => query(collection(db, 'usage_daily'), orderBy('updatedAt', 'desc')), toUsageDay);

  const everyone = people.items;
  const allQuizzes = everyone.flatMap((p) => Object.values(p.quizzes));

  const perArt = useMemo(
    () =>
      ARTS.map((art) => {
        const ids = new Set(TRADITIONS[art].hotspots.map((h) => h.id));
        const quizzes = everyone.map((p) => p.quizzes[art]).filter(Boolean);
        return {
          art,
          openedAny: everyone.filter((p) => p.motifsExplored.some((id) => ids.has(id))).length,
          quizTakers: quizzes.length,
          average: averageScore(quizzes),
          seals: everyone.filter((p) => p.sealsEarned.includes(art)).length,
          certificates: everyone.filter((p) => p.certificatesGenerated[art]).length,
        };
      }),
    [everyone]
  );

  const hardest = useMemo(
    () =>
      quizTotals.items
        .flatMap((quiz) =>
          quiz.missed.map((missed, i) => ({
            key: `${quiz.art}-${i}`,
            label: `${artName(quiz.art)}: ${TRADITIONS[quiz.art as keyof typeof TRADITIONS]?.quiz[i]?.question ?? `Question ${i + 1}`}`,
            value: percent(missed, quiz.taken),
            shown: `${percent(missed, quiz.taken)}% wrong (${missed} of ${quiz.taken})`,
          }))
        )
        .filter((row) => row.value > 0)
        .sort((a, b) => b.value - a.value)
        .slice(0, 8),
    [quizTotals.items]
  );

  const guestTotals = useMemo(() => {
    const totals = new Map<string, number>();
    usage.items.forEach((u) =>
      Object.entries(u.counts).forEach(([key, value]) => totals.set(key, (totals.get(key) ?? 0) + value))
    );
    return totals;
  }, [usage.items]);

  return (
    <div className="space-y-6">
      <Panel isDark={isDark} title="Members" text={people.isFull ? `The ${MAX_PEOPLE} members who were active last.` : 'Everybody with an account.'}>
        <ListState isDark={isDark} data={people} empty="Nobody has an account yet.">
          <div className={figureGrid}>
            <Figure isDark={isDark} value={everyone.length} label="members" />
            <Figure isDark={isDark} value={allQuizzes.length} label="unique art quizzes finished" note={`average of best scores: ${averageScore(allQuizzes)}%`} />
            <Figure isDark={isDark} value={everyone.reduce((sum, p) => sum + p.sealsEarned.length, 0)} label="seals earned" />
            <Figure
              isDark={isDark}
              value={everyone.reduce((sum, p) => sum + Object.keys(p.certificatesGenerated).length, 0)}
              label="certificates made"
            />
          </div>
          <ul className={`mt-6 list-none p-0 divide-y ${divider(isDark)}`}>
            {perArt.map((row) => (
              <li key={row.art} className="py-3 first:pt-0 sm:flex sm:justify-between sm:gap-6">
                <p className="font-semibold sm:w-40 shrink-0">{artName(row.art)}</p>
                <p className="min-w-0 flex-1">
                  {plural(row.openedAny, 'person', 'people')} opened motifs, {row.quizTakers} finished the quiz
                  {row.quizTakers > 0 && ` (average ${row.average}%)`}, {plural(row.seals, 'seal', 'seals')},{' '}
                  {plural(row.certificates, 'certificate', 'certificates')}
                </p>
              </li>
            ))}
          </ul>
        </ListState>
      </Panel>

      <Panel
        isDark={isDark}
        title="Guests"
        text={
          usage.isFull
            ? `Only counted together, without names. Showing the ${MAX_DAYS} most recent daily totals.`
            : 'Only counted together, without names. The counting started in December 2026.'
        }
      >
        <ListState isDark={isDark} data={usage} empty="No guest activity was counted yet.">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {GUEST_ROWS.map(([key, label]) => (
              <Figure key={key} isDark={isDark} value={guestTotals.get(key) ?? 0} label={label} />
            ))}
          </div>
        </ListState>
      </Panel>

      <Panel
        isDark={isDark}
        title="Hardest quiz questions"
        text="How often a question was answered wrong, by members and guests, all attempts together."
      >
        <ListState isDark={isDark} data={quizTotals} empty="No quiz was counted yet.">
          {hardest.length ? <Bars isDark={isDark} rows={hardest} max={100} /> : <p className={muted(isDark)}>No question was answered wrong yet.</p>}
        </ListState>
      </Panel>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        <Panel isDark={isDark} title="Rasāyana Studio" text="The paint mixes that most members tried.">
          <ListState isDark={isDark} data={people} empty="Nobody has mixed paint yet.">
            <TopList isDark={isDark} rows={topRows(count(everyone.flatMap((p) => p.rasayanaExperiments)), mixInWords)} empty="Nobody has mixed paint yet." />
          </ListState>
        </Panel>
        <Panel isDark={isDark} title="Parallel Canvases" text="What most members compared.">
          <ListState isDark={isDark} data={people} empty="Nobody has compared anything yet.">
            <TopList
              isDark={isDark}
              rows={topRows(count(everyone.flatMap((p) => p.parallelComparisons)), comparisonName)}
              empty="Nobody has compared anything yet."
            />
          </ListState>
        </Panel>
      </div>
    </div>
  );
};

const TopList: React.FC<{ isDark: boolean; rows: BarRow[]; empty: string }> = ({ isDark, rows, empty }) =>
  rows.length ? <Bars isDark={isDark} rows={rows} /> : <p className={muted(isDark)}>{empty}</p>;
