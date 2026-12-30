import React, { useState } from 'react';
import { collection, orderBy, query, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { GRADE_ROLE_OPTIONS } from '../../data/formOptions';
import { TRADITIONS } from '../../data/traditionsData';
import { isPermanentAdminEmail } from '../../lib/permanentAdmins';
import type { AccountDeletion } from '../../services/accountService';
import { CustomSelect } from '../CustomSelect';
import { FieldLabel } from '../FormParts';
import { dangerButton, field, quietButton, tag } from '../../lib/ui';
import {
  ARTS,
  artName,
  averageScore,
  formatTime,
  plural,
  readAll,
  toEvent,
  toFeedback,
  toMillis,
  toPerson,
  useLive,
  type Person,
} from './adminData';
import { LOGINS_PAGE, removePerson, setRole } from './adminActions';
import { ActivityList } from './ActivitySection';
import { ConfirmDialog, Dialog, ExportMenu, Figure, ListState, Panel, divider, figureGrid, muted, textLink, type SectionProps } from './AdminParts';
import { FeedbackCard } from './FeedbackSection';
import { tableExports, textExports } from './adminExports';

const STEP = 50;
/** Searching looks through everybody, not only the people on the screen. */
const SEARCH_MAX = 5000;
const ALL_GRADES = 'Everyone';
const ONLY_ADMINS = 'Admins';

const TOTAL_MOTIFS = Object.values(TRADITIONS).reduce((sum, art) => sum + art.hotspots.length, 0);
const TOTAL_ARTS = ARTS.length;

const quizCount = (p: Person) => Object.keys(p.quizzes).length;

const LoginsLink: React.FC = () => (
  <a href={LOGINS_PAGE} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4">
    list of logins in Firebase
  </a>
);

const PersonDialog: React.FC<SectionProps & { person: Person; onDelete: () => void; onClose: () => void }> = ({
  person,
  isDark,
  say,
  onDelete,
  onClose,
}) => {
  const [isChangingRole, setIsChangingRole] = useState(false);
  const isPermanent = isPermanentAdminEmail(person.email);
  const activity = useLive(
    `activity of ${person.id}`,
    500,
    () => query(collection(db, 'telemetry'), where('actorId', '==', person.id)),
    toEvent
  );
  const feedback = useLive(
    `feedback of ${person.id}`,
    50,
    () => query(collection(db, 'feedback'), where('explorerId', '==', person.id)),
    toFeedback
  );
  const events = [...activity.items].sort((a, b) => toMillis(b.timestamp) - toMillis(a.timestamp));

  const changeRole = async () => {
    setIsChangingRole(true);
    try {
      await setRole(person, person.role === 'admin' ? 'explorer' : 'admin');
      say(person.role === 'admin' ? `${person.name} is no longer an admin.` : `${person.name} is an admin now.`);
    } catch (err) {
      console.error('[Admin] The role was not changed:', err);
      say('The role could not be changed. Try again.');
    } finally {
      setIsChangingRole(false);
    }
  };

  return (
    <Dialog isDark={isDark} title={person.name} isWide onClose={onClose}>
      <p className="break-words">
        {[person.email, person.grade, person.authProvider === 'google' ? 'logs in with Google' : 'logs in with email']
          .filter(Boolean)
          .join(', ')}
      </p>
      <p className={muted(isDark)}>
        Joined {formatTime(person.createdAt)}. Last active {formatTime(person.lastActive)}.
      </p>

      <div className={`mt-5 ${figureGrid}`}>
        <Figure isDark={isDark} value={`${person.motifsExplored.length}`} label="motifs opened" note={`of ${TOTAL_MOTIFS}`} />
        <Figure isDark={isDark} value={`${quizCount(person)}`} label="quizzes finished" note={`of ${TOTAL_ARTS}`} />
        <Figure isDark={isDark} value={person.rasayanaExperiments.length} label="paint mixes" />
        <Figure isDark={isDark} value={person.parallelComparisons.length} label="comparisons" />
      </div>

      <h3 className="mt-7 text-xl">Quizzes, seals and certificates</h3>
      <ul className={`mt-2 list-none p-0 divide-y ${divider(isDark)}`}>
        {ARTS.map((art) => {
          const quiz = person.quizzes[art];
          const attempts = quiz?.attempts ?? 1;
          return (
            <li key={art} className="py-2 flex flex-wrap justify-between gap-x-6">
              <span className="font-semibold">{artName(art)}</span>
              <span className="min-w-0">
                {quiz
                  ? `Best: ${quiz.score} of ${quiz.total}${
                      attempts > 1 ? `, ${attempts} attempts, first ${quiz.firstScore ?? '?'}, last ${quiz.lastScore ?? '?'}` : ''
                    }`
                  : 'No quiz yet'}
                {person.sealsEarned.includes(art) && ', seal earned'}
                {person.certificatesGenerated[art] && ', certificate made'}
              </span>
            </li>
          );
        })}
      </ul>

      <h3 className="mt-7 text-xl">Feedback</h3>
      <ListState isDark={isDark} data={feedback} empty="No feedback sent by this person.">
        <ul className={`mt-2 list-none p-0 divide-y ${divider(isDark)}`}>
          {feedback.items.map((f) => (
            <FeedbackCard key={f.id} feedback={f} isDark={isDark} />
          ))}
        </ul>
      </ListState>
      {feedback.isFull && <p className={`mt-2 ${muted(isDark)}`}>Showing the first 50 feedback entries.</p>}

      <h3 className="mt-7 mb-2 text-xl">Activity</h3>
      <ListState isDark={isDark} data={activity} empty="Nothing in the activity log.">
        <div className="max-h-80 overflow-y-auto pr-2">
          <ActivityList events={events} isDark={isDark} />
        </div>
      </ListState>
      {activity.isFull && <p className={`mt-2 ${muted(isDark)}`}>Showing the latest 500 loaded events.</p>}

      <div className={`mt-7 pt-5 border-t flex flex-wrap items-center gap-3 ${divider(isDark)}`}>
        {isPermanent ? (
          <p>This is a permanent admin. The account always stays admin and cannot be deleted.</p>
        ) : (
          <>
            <button type="button" onClick={changeRole} disabled={isChangingRole} className={quietButton(isDark)}>
              {person.role === 'admin' ? 'Take away admin rights' : 'Make admin'}
            </button>
            <button type="button" onClick={onDelete} className={dangerButton}>
              Delete this person
            </button>
          </>
        )}
      </div>
      {!isPermanent && person.role !== 'admin' && (
        <p className={`mt-3 ${muted(isDark)}`}>
          An admin can read everything here, change posts and settings, and delete data. Only choose people you trust.
        </p>
      )}
    </Dialog>
  );
};

const DELETE_CHOICES: { kind: AccountDeletion; label: string }[] = [
  { kind: 'account', label: 'Only the profile, progress and drafts. Posts, feedback, chats and the log stay.' },
  { kind: 'everything', label: 'The profile and everything they made: posts, feedback, chats and log entries too.' },
];

export const PeopleSection: React.FC<SectionProps> = ({ isDark, say }) => {
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState(ALL_GRADES);
  const [max, setMax] = useState(STEP);
  const [openId, setOpenId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Person | null>(null);
  const [deletion, setDeletion] = useState<AccountDeletion>('account');

  const words = search.trim().toLowerCase();
  const isFiltered = Boolean(words) || group !== ALL_GRADES;
  const people = useLive(
    'people',
    isFiltered ? SEARCH_MAX : max,
    () => query(collection(db, 'users'), orderBy('lastActive', 'desc')),
    toPerson
  );
  const shown = people.items.filter(
    (p) =>
      (!words || `${p.name} ${p.email} ${p.id}`.toLowerCase().includes(words)) &&
      (group === ALL_GRADES || (group === ONLY_ADMINS ? p.role === 'admin' : p.grade === group))
  );
  const openPerson = people.items.find((p) => p.id === openId) ?? null;
  const readEverybody = () => readAll('users', toPerson);

  return (
    <Panel
      isDark={isDark}
      title="People"
      text={
        <>
          Everybody with an account, the last active first. Passwords and logins are kept by Google in the <LoginsLink />.
        </>
      }
      actions={
        <ExportMenu
          isDark={isDark}
          onResult={say}
          choices={[
            ...tableExports(
              'kalakatha_people',
              ['ID', 'Name', 'Email', 'Grade or role', 'Admin', 'Quizzes', 'Average of best scores', 'Motifs', 'Seals', 'Certificates', 'Paint mixes', 'Comparisons', 'Joined', 'Last active'],
              readEverybody,
              (p) => [
                p.id, p.name, p.email, p.grade, p.role === 'admin' ? 'yes' : 'no', quizCount(p),
                `${averageScore(Object.values(p.quizzes))}%`, p.motifsExplored.length, p.sealsEarned.length,
                Object.keys(p.certificatesGenerated).length, p.rasayanaExperiments.length, p.parallelComparisons.length,
                formatTime(p.createdAt), formatTime(p.lastActive),
              ]
            ),
            ...textExports(
              'kalakatha_people_report',
              'KalāKathā: People and what they learned',
              'One entry for each account',
              readEverybody,
              (p) => ({
                heading: p.name,
                metadata: [
                  { label: 'Grade or role', value: p.grade },
                  { label: 'Motifs opened', value: `${p.motifsExplored.length} of ${TOTAL_MOTIFS}` },
                  { label: 'Quizzes', value: `${quizCount(p)} of ${TOTAL_ARTS}` },
                  { label: 'Average of best scores', value: `${averageScore(Object.values(p.quizzes))}%` },
                  { label: 'Seals', value: p.sealsEarned.map(artName).join(', ') || 'None' },
                  { label: 'Last active', value: formatTime(p.lastActive) },
                ],
              })
            ),
          ]}
        />
      }
    >
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <FieldLabel htmlFor="admin-people-search">Search for a name or email</FieldLabel>
          <input
            id="admin-people-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={field(isDark)}
          />
        </div>
        <div>
          <FieldLabel htmlFor="admin-people-group">Show</FieldLabel>
          <CustomSelect
            id="admin-people-group"
            value={group}
            onChange={setGroup}
            options={[ALL_GRADES, ONLY_ADMINS, ...GRADE_ROLE_OPTIONS]}
            isDark={isDark}
          />
        </div>
      </div>

      <div className="mt-5">
        <ListState
          isDark={isDark}
          data={people}
          empty="Nobody has an account yet."
          onMore={isFiltered ? undefined : () => setMax(max + STEP)}
        >
          {people.isFull && isFiltered && (
            <p className={`mb-3 ${muted(isDark)}`}>Searching inside the {SEARCH_MAX.toLocaleString('en-IN')} most recently active members.</p>
          )}
          {shown.length === 0 ? (
            <p className={muted(isDark)}>Nobody fits this search.</p>
          ) : (
            <ul className={`list-none p-0 divide-y ${divider(isDark)}`}>
              {shown.map((p) => (
                <li key={p.id} className="py-3 first:pt-0 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
                  <div className="min-w-0 flex-1 basis-64">
                    <p className="flex flex-wrap items-center gap-x-3">
                      <span className="font-semibold break-words">{p.name}</span>
                      {p.role === 'admin' && (
                        <span className={tag(isDark)}>{isPermanentAdminEmail(p.email) ? 'Permanent admin' : 'Admin'}</span>
                      )}
                    </p>
                    <p className={`break-words ${muted(isDark)}`}>{[p.email, p.grade].filter(Boolean).join(', ')}</p>
                  </div>
                  <p className={`basis-52 grow sm:grow-0 ${muted(isDark)}`}>
                    {plural(p.motifsExplored.length, 'motif', 'motifs')}, {plural(quizCount(p), 'quiz', 'quizzes')},{' '}
                    {plural(p.sealsEarned.length, 'seal', 'seals')}
                    <br />
                    {formatTime(p.lastActive)}
                  </p>
                  <button type="button" onClick={() => setOpenId(p.id)} aria-label={`Open ${p.name}`} className={textLink}>
                    Open
                  </button>
                </li>
              ))}
            </ul>
          )}
        </ListState>
      </div>

      {openPerson && !toDelete && (
        <PersonDialog
          person={openPerson}
          isDark={isDark}
          say={say}
          onDelete={() => {
            setDeletion('account');
            setToDelete(openPerson);
          }}
          onClose={() => setOpenId(null)}
        />
      )}
      {toDelete && (
        <ConfirmDialog
          isDark={isDark}
          title={`Delete ${toDelete.name}?`}
          text={
            <>
              This cannot be undone. Afterwards, also delete the login ({toDelete.email}) in the <LoginsLink />. Until then
              the person can log in and start a new, empty profile.
            </>
          }
          button="Delete"
          onClose={() => setToDelete(null)}
          onConfirm={async () => {
            await removePerson(toDelete, deletion);
            say(`${toDelete.name} is deleted. Please delete the login in Firebase too.`);
            setToDelete(null);
            setOpenId(null);
          }}
        >
          <fieldset className="space-y-3">
            <legend className="mb-2 font-semibold">What should be deleted?</legend>
            {DELETE_CHOICES.map((c) => (
              <label key={c.kind} className="flex items-start gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="admin-delete-person"
                  checked={deletion === c.kind}
                  onChange={() => setDeletion(c.kind)}
                  className={`mt-0.5 h-5 w-5 shrink-0 ${isDark ? 'accent-[#EBB146]' : 'accent-[#B33925]'}`}
                />
                <span>{c.label}</span>
              </label>
            ))}
          </fieldset>
        </ConfirmDialog>
      )}
    </Panel>
  );
};
