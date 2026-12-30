import {
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  addDoc,
  where,
  writeBatch,
  type DocumentReference,
  type Query,
} from 'firebase/firestore';
import {
  EmailAuthProvider,
  deleteUser,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  type User as FirebaseUser,
} from 'firebase/auth';
import { db, googleProvider, isAndroidWebView } from '../lib/firebase';
import {
  confirmGoogleAccountViaAndroidBridge,
  hasNativeAndroidGoogleAuth,
} from '../lib/androidBridge';
import { isPermanentAdminEmail } from '../lib/permanentAdmins';

/**
 * Lets a person delete their own account from the site, with their own login. No admin key
 * is involved: firestore.rules allow each person to delete what is theirs, and nothing else.
 *
 *  - 'account': login, profile, progress and drafts go. Posts, feedback, chats and the
 *    activity log stay.
 *  - 'everything': all of that goes as well.
 */
export type AccountDeletion = 'account' | 'everything';

const BATCH_SIZE = 200;

export const DRAFT_COLLECTIONS = ['feedback_drafts', 'lineage_drafts', 'perspective_drafts'] as const;

export const usesPassword = (user: FirebaseUser): boolean =>
  user.providerData.some((provider) => provider.providerId === EmailAuthProvider.PROVIDER_ID);

/** Firebase only deletes a login shortly after the person proved who they are. */
export async function confirmIdentity(user: FirebaseUser, password: string, isDark: boolean): Promise<void> {
  if (usesPassword(user)) {
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email || '', password));
  } else if (hasNativeAndroidGoogleAuth()) {
    await confirmGoogleAccountViaAndroidBridge(user, isDark);
  } else if (isAndroidWebView()) {
    throw new Error('Please update the KalāKathā app to confirm your Google account before deleting it.');
  } else {
    await reauthenticateWithPopup(user, googleProvider);
  }
}

async function deleteRefs(refs: DocumentReference[]): Promise<number> {
  for (let i = 0; i < refs.length; i += BATCH_SIZE) {
    const batch = writeBatch(db);
    refs.slice(i, i + BATCH_SIZE).forEach((ref) => batch.delete(ref));
    await batch.commit();
  }
  return refs.length;
}

const deleteFound = async (found: Query): Promise<number> =>
  deleteRefs((await getDocs(found)).docs.map((d) => d.ref));

/** Drafts are private, so nobody could ever open them again without the account. */
export async function deleteDrafts(uid: string): Promise<void> {
  await Promise.all([
    ...DRAFT_COLLECTIONS.map((name) => deleteFound(collection(db, 'users', uid, name))),
    deleteFound(
      query(collection(db, 'community_tributes'), where('authorId', '==', uid), where('status', '==', 'draft'))
    ),
    deleteFound(
      query(collection(db, 'living_perspectives'), where('userId', '==', uid), where('status', '==', 'draft'))
    ),
  ]);
}

/** Posts made anonymously. The owner record is the only link between the post and the person. */
async function deletePrivatePosts(uid: string): Promise<void> {
  const owned = await getDocs(query(collection(db, 'post_owners'), where('ownerId', '==', uid)));
  for (const record of owned.docs) {
    const { kind, postId } = record.data() as { kind: string; postId: string };
    const post = doc(db, kind === 'tribute' ? 'community_tributes' : 'living_perspectives', postId);
    const postSnap = await getDoc(post);
    if (!postSnap.exists()) {
      // Only the owner link remains because a curator already deleted the post.
      await deleteDoc(record.ref);
      continue;
    }
    const batch = writeBatch(db);
    batch.delete(post);
    batch.delete(record.ref);
    await batch.commit();
  }
}

async function deleteChats(uid: string): Promise<void> {
  await deleteFound(query(collectionGroup(db, 'messages'), where('userId', '==', uid)));
  await deleteFound(query(collection(db, 'chatbot_sessions'), where('userId', '==', uid)));
}

/** Everything a person made or did, except their profile. Also used by the admin portal. */
export async function deletePersonalData(uid: string): Promise<void> {
  await deletePrivatePosts(uid);
  await Promise.all([
    deleteFound(query(collection(db, 'community_tributes'), where('authorId', '==', uid))),
    deleteFound(query(collection(db, 'community_tributes'), where('explorerId', '==', uid))),
    deleteFound(query(collection(db, 'community_tributes'), where('userId', '==', uid))),
    deleteFound(query(collection(db, 'living_perspectives'), where('userId', '==', uid))),
    deleteFound(query(collection(db, 'living_perspectives'), where('authorId', '==', uid))),
    deleteFound(query(collection(db, 'feedback'), where('explorerId', '==', uid))),
    deleteChats(uid),
  ]);
  await deleteFound(query(collection(db, 'telemetry'), where('actorId', '==', uid)));
  await deleteFound(query(collection(db, 'telemetry'), where('userId', '==', uid)));
}

/**
 * Deletes the data first and the login last. If anything fails on the way, the login still
 * exists, so the person can simply try again.
 */
export async function deleteMyAccount(user: FirebaseUser, kind: AccountDeletion): Promise<void> {
  if (isPermanentAdminEmail(user.email)) {
    throw new Error('Permanent admin accounts cannot be deleted.');
  }
  const uid = user.uid;
  await deleteDrafts(uid);
  if (kind === 'everything') await deletePersonalData(uid);

  // For the admin portal: that it happened, but not who it was
  await addDoc(collection(db, 'telemetry'), {
    event: 'account_deleted',
    details:
      kind === 'everything'
        ? 'A member deleted their account and everything they made.'
        : 'A member deleted their account. Their posts stay.',
    timestamp: serverTimestamp(),
    isoTimestamp: new Date().toISOString(),
  }).catch((err) => console.warn('[AccountService] The deletion was not logged:', err));

  // If a previous attempt removed the profile before deleteUser failed, do not hit rules on a missing doc.
  const profileRef = doc(db, 'users', uid);
  const profileSnap = await getDoc(profileRef);
  if (profileSnap.exists()) {
    await deleteDoc(profileRef);
  }
  await deleteUser(user);
}
