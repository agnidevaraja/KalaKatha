import React, { useState } from 'react';
import { collection, orderBy, query, where, type Query } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { choice } from '../../lib/ui';
import { formatTributeDate } from '../lineage/TributeDossierModal';
import { POST_COLLECTION, artName, readAll, toArtwork, toMillis, toStory, useLive, type PostKind } from './adminData';
import type { Post } from './adminActions';
import { ExportMenu, ListState, Panel, divider, type SectionProps } from './AdminParts';
import { tableExports, textExports } from './adminExports';
import { PostRow } from './PostRow';

type Filter = 'all' | 'pending' | 'published' | 'featured' | 'archived' | 'draft';

const FILTERS: { id: Filter; label: string; empty: string }[] = [
  { id: 'all', label: 'All', empty: 'Nobody has shared anything here yet.' },
  { id: 'pending', label: 'Waiting', empty: 'Nothing is waiting for approval.' },
  { id: 'published', label: 'Public', empty: 'Nothing is public yet.' },
  { id: 'featured', label: 'Pinned', empty: 'Nothing is pinned. Pinned posts come first for visitors.' },
  { id: 'archived', label: 'Turned down', empty: 'Nothing was turned down.' },
  { id: 'draft', label: 'Drafts', empty: 'There are no drafts of logged-in members.' },
];

const KINDS: { id: PostKind; label: string }[] = [
  { id: 'tribute', label: 'Artworks' },
  { id: 'perspective', label: 'Stories' },
];

const STEP = 20;

function buildQuery(kind: PostKind, filter: Filter): Query {
  const posts = collection(db, POST_COLLECTION[kind]);
  if (filter === 'all') return query(posts, orderBy('createdAt', 'desc'));
  if (filter === 'featured') return query(posts, where('featured', '==', true));
  if (filter === 'published') return query(posts, where('status', 'in', ['published', 'approved']), orderBy('createdAt', 'desc'));
  return query(posts, where('status', '==', filter), orderBy('createdAt', 'desc'));
}

const convert = (kind: PostKind) => (kind === 'tribute' ? toArtwork : toStory) as (id: string, data: object) => Post;

/** Hall of Living Lineage and Hall of Living Perspectives: everything people shared. */
export const PostsSection: React.FC<SectionProps> = ({ isDark, say }) => {
  const [kind, setKind] = useState<PostKind>('tribute');
  const [filter, setFilter] = useState<Filter>('all');
  const [max, setMax] = useState(STEP);
  const posts = useLive<Post>(`${kind} ${filter}`, max, () => buildQuery(kind, filter), convert(kind));

  const show = (nextKind: PostKind, nextFilter: Filter) => {
    setKind(nextKind);
    setFilter(nextFilter);
    setMax(STEP);
  };

  const exports =
    kind === 'tribute'
      ? [
          ...tableExports(
            'kalakatha_artworks',
            ['ID', 'Date', 'Art', 'Artist', 'Title', 'Made with', 'Motifs', 'Colours', 'Status', 'Pinned', 'Anonymous or guest'],
            () => readAll('community_tributes', toArtwork, 40),
            (t) => [
              t.id, formatTributeDate(t.createdAt), artName(t.traditionId), t.artistName, t.title, t.mediumUsed,
              t.motifs.length, t.swatches.length, t.status ?? '', t.featured ? 'yes' : 'no', t.privateOwner ? 'yes' : 'no',
            ]
          ),
          ...textExports(
            'kalakatha_artwork_texts',
            'KalāKathā: Hall of Living Lineage',
            'What people wrote about their artworks',
            () => readAll('community_tributes', toArtwork, 40),
            (t) => ({
              heading: t.title,
              metadata: [
                { label: 'Artist', value: t.artistName },
                { label: 'Art', value: artName(t.traditionId) },
                { label: 'Made with', value: t.mediumUsed },
                { label: 'Date', value: formatTributeDate(t.createdAt) },
                { label: 'Status', value: t.status ?? '' },
              ],
              primaryTitle: 'The thought behind it',
              primaryBody: t.statement,
              secondaryTitle: 'Description',
              secondaryBody: t.description,
            })
          ),
        ]
      : [
          ...tableExports(
            'kalakatha_stories',
            ['ID', 'Date', 'Name', 'Place', 'Kind', 'Art', 'Status', 'Pinned', 'Anonymous or guest', 'Story'],
            () => readAll('living_perspectives', toStory),
            (p) => [
              p.id, formatTributeDate(p.createdAt), p.contributorName, p.location, p.category, p.tradition, p.status,
              p.featured ? 'yes' : 'no', p.privateOwner ? 'yes' : 'no', p.story,
            ]
          ),
          ...textExports(
            'kalakatha_story_texts',
            'KalāKathā: Hall of Living Perspectives',
            'The stories people shared',
            () => readAll('living_perspectives', toStory),
            (p) => ({
              heading: `${p.contributorName} (${p.location})`,
              metadata: [
                { label: 'Kind', value: p.category },
                { label: 'Art', value: p.tradition },
                { label: 'Date', value: formatTributeDate(p.createdAt) },
                { label: 'Status', value: p.status },
              ],
              primaryTitle: 'Story',
              primaryBody: p.story,
            })
          ),
        ];

  return (
    <Panel
      isDark={isDark}
      title="Artworks and stories"
      text="Everything people shared in the two Halls. Guest drafts stay on the guest’s own device, so they are not here."
      actions={<ExportMenu isDark={isDark} label={kind === 'tribute' ? 'Export artworks' : 'Export stories'} choices={exports} onResult={say} />}
    >
      <div role="group" aria-label="What to show" className="flex flex-wrap gap-1">
        {KINDS.map((k) => (
          <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => show(k.id, filter)} className={choice(isDark, kind === k.id)}>
            {k.label}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Which ones" className={`mt-3 pt-3 border-t flex flex-wrap gap-1 ${divider(isDark)}`}>
        {FILTERS.map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => show(kind, f.id)} className={choice(isDark, filter === f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      <div className="mt-5">
        <ListState
          isDark={isDark}
          data={posts}
          empty={FILTERS.find((f) => f.id === filter)!.empty}
          onMore={() => setMax(max + STEP)}
        >
          <ul className={`list-none p-0 divide-y ${divider(isDark)}`}>
            {(filter === 'featured'
              ? [...posts.items].sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
              : posts.items
            ).map((post) => (
              <PostRow key={post.id} kind={kind} post={post} isDark={isDark} say={say} />
            ))}
          </ul>
        </ListState>
      </div>
    </Panel>
  );
};
