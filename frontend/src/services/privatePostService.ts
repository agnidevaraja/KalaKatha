import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type Firestore,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { confirmWrite } from '../lib/confirmedWrite';
import { ensureGuestSession, getExistingGuestSession } from '../lib/guestSession';
import { isGuestUser } from '../lib/telemetry';

/**
 * Hall posts whose public document carries no account ID: every guest post, and any post
 * made with "Post anonymously". The owner is stored in `post_owners/{kind}_{postId}`,
 * which only that owner and admins can read.
 */
export type PostKind = 'tribute' | 'perspective';

export const ANONYMOUS_NAME = 'Anonymous';
export const GUEST_NAME = 'Guest Explorer';

const COLLECTIONS: Record<PostKind, string> = {
  tribute: 'community_tributes',
  perspective: 'living_perspectives',
};

const ownerKey = (kind: PostKind, id: string) => `${kind}_${id}`;

const mine = new Set<string>();
const privateOwnerPosts = new Set<string>();

export const isMyPrivatePost = (kind: PostKind, id: string) => mine.has(ownerKey(kind, id));

export const isPrivateOwnerPost = (kind: PostKind, id: string) =>
  privateOwnerPosts.has(ownerKey(kind, id));

/** Remembers that a loaded post keeps its owner private, so it is deleted with its owner record. */
export function rememberPrivateOwnerPost(kind: PostKind, id: string): void {
  privateOwnerPosts.add(ownerKey(kind, id));
}

async function requireAuthor(): Promise<{ uid: string; db: Firestore; isGuest: boolean }> {
  if (isGuestUser()) {
    return { ...(await ensureGuestSession()), isGuest: true };
  }
  return { uid: auth.currentUser!.uid, db, isGuest: false };
}

/**
 * Publishes a post without its owner's ID. `replacesId` removes the author's earlier named
 * document in the same step, so both versions are never public together.
 */
export async function createPrivatePost(
  kind: PostKind,
  data: DocumentData,
  replacesId?: string
): Promise<string> {
  const id = await confirmWrite(async () => {
    const author = await requireAuthor();
    const postRef = doc(collection(author.db, COLLECTIONS[kind]));
    const batch = writeBatch(author.db);
    batch.set(postRef, {
      ...data,
      privateOwner: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(author.db, 'post_owners', ownerKey(kind, postRef.id)), {
      ownerId: author.uid,
      kind,
      postId: postRef.id,
      isGuest: author.isGuest,
      createdAt: serverTimestamp(),
    });
    if (replacesId) {
      batch.delete(doc(author.db, COLLECTIONS[kind], replacesId));
    }
    await batch.commit();
    return postRef.id;
  });
  mine.add(ownerKey(kind, id));
  rememberPrivateOwnerPost(kind, id);
  return id;
}

export async function updatePrivatePost(kind: PostKind, id: string, fields: DocumentData): Promise<void> {
  await confirmWrite(async () => {
    const author = await requireAuthor();
    await updateDoc(doc(author.db, COLLECTIONS[kind], id), { ...fields, updatedAt: serverTimestamp() });
  });
}

export async function deletePrivatePost(kind: PostKind, id: string): Promise<void> {
  await confirmWrite(async () => {
    const author = await requireAuthor();
    const batch = writeBatch(author.db);
    batch.delete(doc(author.db, COLLECTIONS[kind], id));
    batch.delete(doc(author.db, 'post_owners', ownerKey(kind, id)));
    await batch.commit();
  });
  mine.delete(ownerKey(kind, id));
}

/** Admin removal: deletes a post together with its private owner record. */
export async function deletePostAsAdmin(kind: PostKind, id: string): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, COLLECTIONS[kind], id));
  batch.delete(doc(db, 'post_owners', ownerKey(kind, id)));
  await batch.commit();
}

/** Loads the active person's own private-owner posts, including ones waiting for approval. */
export async function fetchMyPrivatePosts(
  kind: PostKind,
  currentUserId?: string
): Promise<{ id: string; data: DocumentData }[]> {
  const forget = () => {
    for (const key of [...mine]) {
      if (key.startsWith(`${kind}_`)) mine.delete(key);
    }
  };
  if (!currentUserId) {
    forget();
    return [];
  }

  try {
    const author = isGuestUser()
      ? await getExistingGuestSession()
      : auth.currentUser?.uid === currentUserId
      ? { uid: currentUserId, db }
      : null;
    if (!author) {
      forget();
      return [];
    }

    const owned = await getDocs(query(collection(author.db, 'post_owners'), where('ownerId', '==', author.uid)));
    const ids = owned.docs.filter((d) => d.data().kind === kind).map((d) => d.data().postId as string);
    const posts = await Promise.all(
      ids.map((id) => getDoc(doc(author.db, COLLECTIONS[kind], id)).catch(() => null))
    );

    forget();
    const result: { id: string; data: DocumentData }[] = [];
    posts.forEach((snap) => {
      const data = snap?.data();
      if (!snap || !data) return;
      mine.add(ownerKey(kind, snap.id));
      rememberPrivateOwnerPost(kind, snap.id);
      result.push({ id: snap.id, data });
    });
    return result;
  } catch (err) {
    console.warn('[PrivatePostService] Could not load your own posts:', err);
    return [];
  }
}
