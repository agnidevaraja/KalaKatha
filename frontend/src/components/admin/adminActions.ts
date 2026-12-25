import {
  collection,
  collectionGroup,
  deleteDoc,
  deleteField,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Query,
} from 'firebase/firestore';
import { auth, db } from '../../lib/firebase';
import { logTelemetryEvent } from '../../lib/telemetry';
import { isPermanentAdminEmail } from '../../lib/permanentAdmins';
import { DRAFT_COLLECTIONS, deletePersonalData, type AccountDeletion } from '../../services/accountService';
import { deletePostAsAdmin } from '../../services/privatePostService';
import type { CommunityTribute } from '../../types/communityTribute';
import type { LivingPerspective } from '../../types/livingPerspective';
import { POST_COLLECTION, type Person, type PostKind } from './adminData';

/** What an admin can change. firestore.rules decide whether it is allowed. Every action is logged. */

export async function logAdminAction(
  event: string,
  details: string,
  extra: Record<string, unknown> = {}
): Promise<void> {
  const admin = auth.currentUser;
  await logTelemetryEvent(event, {
    actorId: admin?.uid,
    actorName: (admin?.displayName || 'Admin').slice(0, 100),
    details: details.slice(0, 2000),
    ...extra,
  });
}

export type Post = CommunityTribute | LivingPerspective;

export const postTitle = (post: Post): string =>
  'title' in post ? post.title : `${post.category}, by ${post.contributorName}`;

const postIdField = (kind: PostKind, id: string) => (kind === 'tribute' ? { tributeId: id } : { perspectiveId: id });

export type PostDecision = 'approve' | 'turn_down' | 'pin' | 'unpin';

const DECISIONS: Record<PostDecision, { change: Record<string, unknown>; event: string; words: string }> = {
  approve: { change: { status: 'published' }, event: 'approved', words: 'made public' },
  turn_down: { change: { status: 'archived', featured: false }, event: 'rejected', words: 'turned down' },
  pin: { change: { featured: true }, event: 'featured', words: 'pinned' },
  unpin: { change: { featured: false }, event: 'unfeatured', words: 'unpinned' },
};

export async function decidePost(kind: PostKind, post: Post, decision: PostDecision): Promise<void> {
  const { change, event, words } = DECISIONS[decision];
  await updateDoc(doc(db, POST_COLLECTION[kind], post.id), {
    ...change,
    // Public posts do not say which admin handled them. The activity log does.
    adminId: deleteField(),
    updatedBy: deleteField(),
    updatedAt: serverTimestamp(),
  });
  await logAdminAction(`${kind}_${event}`, `"${postTitle(post)}" was ${words}.`, postIdField(kind, post.id));
}

export async function editPost(kind: PostKind, post: Post, changes: Record<string, string>): Promise<void> {
  await updateDoc(doc(db, POST_COLLECTION[kind], post.id), {
    ...changes,
    adminId: deleteField(),
    updatedBy: deleteField(),
    updatedAt: serverTimestamp(),
  });
  await logAdminAction(
    `${kind}_edited_by_curator`,
    `"${postTitle(post)}" was changed by an admin (${Object.keys(changes).join(', ')}).`,
    postIdField(kind, post.id)
  );
}

export async function removePost(kind: PostKind, post: Post): Promise<void> {
  if (post.privateOwner) {
    await deletePostAsAdmin(kind, post.id);
  } else {
    await deleteDoc(doc(db, POST_COLLECTION[kind], post.id));
    const author = 'title' in post ? post.authorId : post.userId;
    if (author) {
      await deleteDoc(
        doc(db, 'users', author, kind === 'tribute' ? 'lineage_drafts' : 'perspective_drafts', post.id)
      ).catch(() => undefined);
    }
  }
  await logAdminAction(
    `${kind}_deleted_by_curator`,
    `"${postTitle(post)}" was deleted by an admin.`,
    postIdField(kind, post.id)
  );
}

export async function setRole(person: Person, role: Person['role']): Promise<void> {
  await updateDoc(doc(db, 'users', person.id), { role });
  await logAdminAction(
    'role_updated',
    role === 'admin' ? `${person.name} is now an admin.` : `${person.name} is no longer an admin.`,
    { targetExplorerId: person.id, targetName: person.name.slice(0, 100), newRole: role }
  );
}

/** The login itself can only be deleted in Firebase, because that needs a secret key the site does not have. */
export const LOGINS_PAGE = `https://console.firebase.google.com/project/${db.app.options.projectId}/authentication/users`;

export async function removePerson(person: Person, kind: AccountDeletion): Promise<void> {
  await Promise.all(DRAFT_COLLECTIONS.map((name) => deleteAll(collection(db, 'users', person.id, name))));
  if (kind === 'everything') await deletePersonalData(person.id);
  await deleteDoc(doc(db, 'users', person.id));
  await logAdminAction(
    'explorer_deleted',
    kind === 'everything'
      ? 'An admin deleted a member’s profile and everything they made.'
      : `An admin deleted the profile of ${person.name}. Their posts stay.`
  );
}

// ---------------------------------------------------------------- deleting whole parts

/** Deletes in steps until nothing is left. Artworks are large, so fewer of them go at a time. */
export async function deleteAll(source: Query, step = 200): Promise<number> {
  let deleted = 0;
  for (;;) {
    const found = await getDocs(query(source, limit(step)));
    if (found.empty) return deleted;
    const batch = writeBatch(db);
    found.forEach((d) => batch.delete(d.ref));
    await batch.commit();
    deleted += found.size;
    if (found.size < step) return deleted;
  }
}

interface Step {
  name: string;
  run: () => Promise<number>;
}

const deletePosts = (kind: PostKind): Step[] => [
  { name: kind === 'tribute' ? 'artworks' : 'stories', run: () => deleteAll(collection(db, POST_COLLECTION[kind]), 40) },
  { name: 'owner records', run: () => deleteAll(query(collection(db, 'post_owners'), where('kind', '==', kind))) },
  {
    name: 'draft copies',
    run: () => deleteAll(collectionGroup(db, kind === 'tribute' ? 'lineage_drafts' : 'perspective_drafts'), 40),
  },
];

const clearLog: Step = { name: 'activity log', run: () => deleteAll(collection(db, 'telemetry')) };

/** Quiz results in the profiles. The activity log is not touched. */
const resetQuizzes: Step[] = [
  {
    name: 'quiz results of members',
    run: async () => {
      const people = await getDocs(collection(db, 'users'));
      const others = people.docs.filter((d) => !isPermanentAdminEmail(d.data().email) || d.id === auth.currentUser?.uid);
      for (let i = 0; i < others.length; i += 200) {
        const batch = writeBatch(db);
        others
          .slice(i, i + 200)
          .forEach((d) => batch.update(d.ref, { quizzes: {}, sealsEarned: [], certificatesGenerated: {} }));
        await batch.commit();
      }
      return others.length;
    },
  },
  { name: 'quiz totals', run: () => deleteAll(collection(db, 'quiz_totals')) },
];

/** Keeps this admin and the permanent admins, but sets this admin's progress back to nothing. */
const deletePeople: Step = {
  name: 'members',
  run: async () => {
    const people = await getDocs(collection(db, 'users'));
    let deleted = 0;
    for (const person of people.docs) {
      for (const name of DRAFT_COLLECTIONS) deleted += await deleteAll(collection(person.ref, name), 40);
      const isSelf = person.id === auth.currentUser?.uid;
      if (isSelf) {
        await updateDoc(person.ref, {
          motifsExplored: [],
          quizzes: {},
          sealsEarned: [],
          certificatesGenerated: {},
          rasayanaExperiments: [],
          parallelComparisons: [],
          feedbackSubmitted: false,
          lastActive: serverTimestamp(),
        });
      } else if (!isPermanentAdminEmail(person.data().email)) {
        await deleteDoc(person.ref);
        deleted += 1;
      }
    }
    return deleted;
  },
};

const resetSettings: Step = {
  name: 'settings',
  run: async () => {
    await setDoc(
      doc(db, 'app_settings', 'global'),
      {
        submissionsEnabled: true,
        storySubmissionsEnabled: true,
        preventModalBackdropClose: false,
        requireTributeApproval: false,
        requirePerspectiveApproval: false,
        requireGuestApproval: false,
        autoApprove: true,
        spotlightTradition: 'NONE',
        featuredTradition: 'NONE',
        announcementBanner: { enabled: false, message: '' },
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return 0;
  },
};

export type DangerId = 'artworks' | 'stories' | 'quizzes' | 'log' | 'everything';

export interface DangerAction {
  id: DangerId;
  title: string;
  text: string;
  button: string;
  steps: Step[];
}

export const DANGER_ACTIONS: DangerAction[] = [
  {
    id: 'artworks',
    title: 'Delete all artworks',
    text: 'Deletes every artwork and artwork draft in the Hall of Living Lineage, from members and guests. The example artworks that belong to the site stay.',
    button: 'Delete all artworks',
    steps: deletePosts('tribute'),
  },
  {
    id: 'stories',
    title: 'Delete all stories',
    text: 'Deletes every story and story draft in the Hall of Living Perspectives, from members and guests. The example stories that belong to the site stay.',
    button: 'Delete all stories',
    steps: deletePosts('perspective'),
  },
  {
    id: 'quizzes',
    title: 'Reset all quiz results',
    text: 'Sets quizzes, seals and certificates of all members back to nothing, and the quiz totals too. The activity log keeps the old attempts.',
    button: 'Reset quiz results',
    steps: resetQuizzes,
  },
  {
    id: 'log',
    title: 'Clear the activity log',
    text: 'Deletes every entry in the activity log: logins, learning, posts and what admins did. The progress in the profiles stays.',
    button: 'Clear the log',
    steps: [clearLog],
  },
  {
    id: 'everything',
    title: 'Delete everything',
    text: 'Deletes all members, artworks, stories, drafts, feedback, chats, questions, totals, error reports and the activity log, and sets the settings back. Your own profile and the profiles of the permanent admins stay. Logins stay too, until you delete them in Firebase.',
    button: 'Delete everything',
    steps: [
      ...deletePosts('tribute'),
      ...deletePosts('perspective'),
      { name: 'other owner records', run: () => deleteAll(collection(db, 'post_owners')) },
      { name: 'feedback', run: () => deleteAll(collection(db, 'feedback')) },
      { name: 'chat messages', run: () => deleteAll(collectionGroup(db, 'messages')) },
      { name: 'chats', run: () => deleteAll(collection(db, 'chatbot_sessions')) },
      { name: 'unanswered questions', run: () => deleteAll(collection(db, 'unanswered_questions')) },
      { name: 'error reports', run: () => deleteAll(collection(db, 'app_errors')) },
      { name: 'daily totals', run: () => deleteAll(collection(db, 'usage_daily')) },
      { name: 'quiz totals', run: () => deleteAll(collection(db, 'quiz_totals')) },
      deletePeople,
      clearLog,
      resetSettings,
    ],
  },
];

export interface DangerResult {
  deleted: number;
  /** Parts that could not be deleted. Empty when everything worked. */
  failed: string[];
}

export async function runDangerAction(action: DangerAction): Promise<DangerResult> {
  const result: DangerResult = { deleted: 0, failed: [] };
  for (const step of action.steps) {
    try {
      result.deleted += await step.run();
    } catch (err) {
      console.error(`[Admin] ${action.id}: ${step.name} failed:`, err);
      result.failed.push(step.name);
    }
  }
  await logAdminAction(
    'admin_bulk_delete',
    `${action.title}: ${result.deleted} records deleted${result.failed.length ? `, not finished: ${result.failed.join(', ')}` : ''}.`
  );
  return result;
}

const KEEP_DAYS = 90;

/** Questions and error reports are only kept for 90 days. Runs whenever an admin opens the portal. */
export async function deleteOldReports(): Promise<void> {
  const before = new Date(Date.now() - KEEP_DAYS * 86_400_000);
  await Promise.all(
    ['unanswered_questions', 'app_errors'].map((name) =>
      deleteAll(query(collection(db, name), where('createdAt', '<', before)))
    )
  );
}
