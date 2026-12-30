import React, { useEffect, useState } from 'react';
import { FieldLabel, Notice } from '../FormParts';
import { TributeDossierModal } from '../lineage/TributeDossierModal';
import { PerspectiveReaderModal } from '../perspectives/PerspectiveReaderModal';
import { sanitizeImageSrc } from '../../utils/urlSafety';
import { field, primaryButton, quietButton, tag } from '../../lib/ui';
import type { CommunityTribute } from '../../types/communityTribute';
import type { LivingPerspective } from '../../types/livingPerspective';
import { artName, findPostAuthor, formatTime, type PostAuthor, type PostKind } from './adminData';
import { decidePost, editPost, postTitle, removePost, type Post, type PostDecision } from './adminActions';
import { ConfirmDialog, Dialog, muted, textLink, type SectionProps } from './AdminParts';

const STATUS_NAMES: Record<string, string> = {
  pending: 'Waiting for approval',
  published: 'Public',
  archived: 'Turned down',
  draft: 'Draft',
};

const DONE: Record<PostDecision, string> = {
  approve: 'is public now.',
  turn_down: 'is hidden from visitors. Its author can only delete it.',
  pin: 'is pinned and comes first.',
  unpin: 'is no longer pinned.',
};

const isArtwork = (post: Post): post is CommunityTribute => 'title' in post;

const EDITABLE: Record<PostKind, { key: string; label: string; max: number; rows: number }[]> = {
  tribute: [
    { key: 'title', label: 'Title', max: 120, rows: 1 },
    { key: 'artistName', label: 'Name of the artist', max: 80, rows: 1 },
    { key: 'description', label: 'Description', max: 600, rows: 4 },
    { key: 'statement', label: 'The thought behind it', max: 1200, rows: 5 },
  ],
  perspective: [
    { key: 'contributorName', label: 'Name', max: 120, rows: 1 },
    { key: 'location', label: 'Place', max: 150, rows: 1 },
    { key: 'story', label: 'Story', max: 50000, rows: 10 },
  ],
};

const EditPostDialog: React.FC<SectionProps & { kind: PostKind; post: Post; onClose: () => void }> = ({
  kind,
  post,
  isDark,
  say,
  onClose,
}) => {
  const fields = EDITABLE[kind];
  const original = post as unknown as Record<string, string>;
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.key, original[f.key] ?? '']))
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const changes = Object.fromEntries(
      Object.entries(values)
        .map(([key, value]) => [key, value.trim()])
        .filter(([key, value]) => value !== (original[key] ?? ''))
    );
    if (Object.keys(changes).length === 0) {
      onClose();
      return;
    }
    if (fields.some((f) => (f.rows === 1 || (f.key === 'story' && post.status !== 'draft')) && !values[f.key].trim())) {
      setError(kind === 'perspective' && post.status !== 'draft' ? 'The name, place and story cannot be empty.' : 'The short fields cannot be empty.');
      return;
    }
    setIsSaving(true);
    setError('');
    try {
      await editPost(kind, post, changes);
      say('The changes are saved.');
      onClose();
    } catch (err) {
      console.error('[Admin] The post was not changed:', err);
      setError('The changes could not be saved. Check your connection and try again.');
      setIsSaving(false);
    }
  };

  return (
    <Dialog isDark={isDark} title={kind === 'tribute' ? 'Edit the artwork' : 'Edit the story'} isBusy={isSaving} onClose={onClose}>
      <form onSubmit={save} className="space-y-5">
        {fields.map((f) => {
          const id = `admin-edit-${f.key}`;
          const shared = {
            id,
            value: values[f.key],
            maxLength: f.max,
            disabled: isSaving,
            className: `${field(isDark)} ${f.rows > 1 ? 'resize-y' : ''}`,
            onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
              setValues((current) => ({ ...current, [f.key]: e.target.value })),
          };
          return (
            <div key={f.key}>
              <FieldLabel htmlFor={id}>{f.label}</FieldLabel>
              {f.rows > 1 ? <textarea rows={f.rows} {...shared} /> : <input type="text" {...shared} />}
            </div>
          );
        })}
        {error && (
          <Notice isDark={isDark} tone="problem">
            {error}
          </Notice>
        )}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={isSaving} className={primaryButton(isDark)}>
            {isSaving ? 'Saving…' : 'Save the changes'}
          </button>
          <button type="button" onClick={onClose} disabled={isSaving} className={quietButton(isDark)}>
            Cancel
          </button>
        </div>
      </form>
    </Dialog>
  );
};

/** One artwork or story, with everything an admin can do with it. */
export const PostRow: React.FC<SectionProps & { kind: PostKind; post: Post }> = ({ kind, post, isDark, say }) => {
  const [author, setAuthor] = useState<PostAuthor | null | undefined>(undefined);
  const [open, setOpen] = useState<'read' | 'edit' | 'delete' | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    void findPostAuthor(kind, post).then((found) => {
      if (isCurrent) setAuthor(found);
    });
    return () => {
      isCurrent = false;
    };
  }, [kind, post.id, post.privateOwner, 'authorId' in post ? post.authorId : '', 'userId' in post ? post.userId : '']);

  const decide = async (decision: PostDecision) => {
    setIsBusy(true);
    try {
      await decidePost(kind, post, decision);
      say(`"${postTitle(post)}" ${DONE[decision]}`);
    } catch (err) {
      console.error('[Admin] The post was not changed:', err);
      say('That did not work. Check your connection and try again.');
    } finally {
      setIsBusy(false);
    }
  };

  const picture = isArtwork(post) ? sanitizeImageSrc(post.imageUrl) : '';
  const status = post.status ?? 'published';
  const shownName = isArtwork(post) ? post.artistName : post.contributorName;

  return (
    <li className="py-4 first:pt-0 flex flex-col sm:flex-row gap-4">
      {picture && (
        <img src={picture} alt="" loading="lazy" className="w-full sm:w-28 h-40 sm:h-28 shrink-0 rounded-lg object-cover" />
      )}
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-semibold break-words">{postTitle(post)}</span>
          <span className={tag(isDark)}>{STATUS_NAMES[status] ?? status}</span>
          {post.featured && <span className={tag(isDark)}>Pinned</span>}
        </p>
        <p className={`break-words ${muted(isDark)}`}>
          {isArtwork(post) ? `${artName(post.traditionId)}, shown as ${shownName}` : `${post.tradition}, ${post.location}`}
          {', '}
          {formatTime(post.createdAt)}
        </p>
        <p className={`break-words ${muted(isDark)}`}>
          Posted by: {author ? author.label : author === undefined ? 'looking it up…' : 'unknown'}
          {post.privateOwner && !author?.isGuest && author && ' (anonymous for visitors)'}
        </p>
        {!isArtwork(post) && <p className="mt-1 break-words line-clamp-3">{post.story}</p>}

        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
          {status !== 'published' && status !== 'draft' && (
            <button type="button" disabled={isBusy} onClick={() => void decide('approve')} className={textLink}>
              {status === 'archived' ? 'Make public again' : 'Approve'}
            </button>
          )}
          {(status === 'published' || status === 'pending') && (
            <button type="button" disabled={isBusy} onClick={() => void decide('turn_down')} className={textLink}>
              {status === 'published' ? 'Take down' : 'Turn down'}
            </button>
          )}
          {status === 'published' && (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void decide(post.featured ? 'unpin' : 'pin')}
              className={textLink}
            >
              {post.featured ? 'Unpin' : 'Pin'}
            </button>
          )}
          <button type="button" onClick={() => setOpen('read')} className={textLink}>
            Open
          </button>
          <button type="button" disabled={isBusy} onClick={() => setOpen('edit')} className={textLink}>
            Edit
          </button>
          <button type="button" disabled={isBusy} onClick={() => setOpen('delete')} className={textLink}>
            Delete
          </button>
        </div>
      </div>

      {open === 'read' &&
        (isArtwork(post) ? (
          <TributeDossierModal tribute={post} isDark={isDark} onClose={() => setOpen(null)} />
        ) : (
          <PerspectiveReaderModal perspective={post as LivingPerspective} isDark={isDark} onClose={() => setOpen(null)} />
        ))}
      {open === 'edit' && (
        <EditPostDialog kind={kind} post={post} isDark={isDark} say={say} onClose={() => setOpen(null)} />
      )}
      {open === 'delete' && (
        <ConfirmDialog
          isDark={isDark}
          title={kind === 'tribute' ? 'Delete this artwork?' : 'Delete this story?'}
          text={`"${postTitle(post)}" will be gone for good, for you and for its author. If you only want to hide it, take it down instead.`}
          button="Delete it"
          onClose={() => setOpen(null)}
          onConfirm={async () => {
            await removePost(kind, post);
            say(`"${postTitle(post)}" is deleted.`);
            setOpen(null);
          }}
        />
      )}
    </li>
  );
};
