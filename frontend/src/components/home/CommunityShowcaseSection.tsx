import React, { useMemo, useState } from 'react';
import { CommunityTribute } from '../../types/communityTribute';
import { LivingPerspective } from '../../types/livingPerspective';
import { TRIBUTE_TRADITION_LABELS } from '../../data/mockTributes';
import { TributeDossierModal } from '../lineage/TributeDossierModal';
import { PerspectiveReaderModal } from '../perspectives/PerspectiveReaderModal';
import { sanitizeImageSrc } from '../../utils/urlSafety';

interface CommunityShowcaseSectionProps {
  tributes: CommunityTribute[];
  perspectives: LivingPerspective[];
  isDark: boolean;
  onNavigate: (path: string) => void;
}

const ARTWORKS_SHOWN = 4;
const STORIES_SHOWN = 3;

export const CommunityShowcaseSection: React.FC<CommunityShowcaseSectionProps> = ({
  tributes,
  perspectives,
  isDark,
  onNavigate,
}) => {
  const [selectedTribute, setSelectedTribute] = useState<CommunityTribute | null>(null);
  const [selectedPerspective, setSelectedPerspective] = useState<LivingPerspective | null>(null);

  // 1. Prioritize and rank Hall of Living Lineage tributes
  const prioritizedTributes = useMemo(() => {
    const list = tributes.filter(
      (t) => t.status !== 'draft' && t.status !== 'pending' && t.status !== 'archived'
    );

    // Count how many published artworks each contributor has submitted
    const authorCounts = new Map<string, number>();
    list.forEach((t) => {
      const key = (t.authorId || t.artistName || '').trim().toLowerCase();
      if (key) {
        authorCounts.set(key, (authorCounts.get(key) || 0) + 1);
      }
    });

    const scoreTribute = (t: CommunityTribute): number => {
      let score = 0;
      if (t.featured) score += 5000;
      const key = (t.authorId || t.artistName || '').trim().toLowerCase();
      const count = authorCounts.get(key) || 1;
      if (count > 1) {
        score += Math.min(count - 1, 5) * 450;
      }
      const motifBonus = (t.motifs?.length || 0) * 90;
      const swatchBonus = (t.swatches?.length || 0) * 45;
      const textDepth = Math.min(
        (t.description?.length || 0) + (t.statement?.length || 0),
        600
      );
      return score + motifBonus + swatchBonus + textDepth;
    };

    return [...list].sort((a, b) => {
      const diff = scoreTribute(b) - scoreTribute(a);
      if (diff !== 0) return diff;
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });
  }, [tributes]);

  // 2. Prioritize and rank Hall of Living Perspectives stories
  const prioritizedPerspectives = useMemo(() => {
    const list = perspectives.filter((p) => p.status === 'published');

    // Count how many published reflections each contributor has submitted
    const contributorCounts = new Map<string, number>();
    list.forEach((p) => {
      const key = (
        p.userId && p.userId !== 'kalakatha_seed' ? p.userId : p.contributorName
      )
        .trim()
        .toLowerCase();
      if (key) {
        contributorCounts.set(key, (contributorCounts.get(key) || 0) + 1);
      }
    });

    const scorePerspective = (p: LivingPerspective): number => {
      let score = 0;
      if (p.featured) score += 5000;
      const key = (
        p.userId && p.userId !== 'kalakatha_seed' ? p.userId : p.contributorName
      )
        .trim()
        .toLowerCase();
      const count = contributorCounts.get(key) || 1;
      if (count > 1) {
        score += Math.min(count - 1, 5) * 450;
      }
      const storyDepth = Math.min(p.story?.length || 0, 1200);
      return score + storyDepth;
    };

    return [...list].sort((a, b) => {
      const diff = scorePerspective(b) - scorePerspective(a);
      if (diff !== 0) return diff;
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });
  }, [perspectives]);

  const artworks = prioritizedTributes.slice(0, ARTWORKS_SHOWN);
  const stories = prioritizedPerspectives.slice(0, STORIES_SHOWN);
  const gutter = 'max-w-360 mx-auto px-4 sm:px-6 lg:px-12';
  const moreLink =
    'min-h-11 text-lg font-bold cursor-pointer underline underline-offset-[6px] decoration-2 hover:decoration-4';

  return (
    <>
      <section
        className={`grid lg:grid-cols-2 ${isDark ? 'bg-night-card text-moon' : 'bg-sun text-ink'}`}
      >
        <div className="px-4 sm:px-6 lg:px-12 py-12 lg:py-20 flex flex-col justify-center gap-5 max-w-3xl lg:justify-self-end">
          <h2 className="text-4xl md:text-5xl">Made something? Remember something?</h2>
          <p className="text-lg max-w-[32em]">
            Hang your own artwork in the Hall of Living Lineage, or tell a story in the Hall of
            Living Perspectives. You don’t need an account.
          </p>
          <div className="flex flex-wrap gap-3 mt-1">
            <button
              type="button"
              onClick={() => onNavigate('/lineage/submit')}
              className={`min-h-13 px-6 text-lg font-bold cursor-pointer transition-colors ${
                isDark ? 'bg-marigold text-ink hover:bg-sun' : 'bg-ink text-paper hover:bg-ink-soft'
              }`}
            >
              Share an artwork
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/prayoga/perspectives/submit')}
              className={`min-h-13 px-6 text-lg font-bold cursor-pointer transition-colors ${
                isDark
                  ? 'bg-night-line text-moon hover:bg-night-raised'
                  : 'bg-paper text-ink hover:bg-mist-deep'
              }`}
            >
              Tell a story
            </button>
          </div>
        </div>
        <img
          src="/art/gond-elephant.jpg"
          alt="Gond painting of a blue elephant whose trunk turns into a tree"
          loading="lazy"
          className="w-full h-96 lg:h-full lg:max-h-[600px] object-cover object-[50%_96%]"
        />
      </section>

      {(artworks.length > 0 || stories.length > 0) && (
        <section className={`${gutter} py-16 md:py-20 space-y-14`}>
          {artworks.length > 0 && (
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-8 mb-6">
                <h2 className="text-3xl md:text-4xl">Artworks people have shared</h2>
                <button type="button" onClick={() => onNavigate('/lineage')} className={moreLink}>
                  See them all
                </button>
              </div>
              <ul className="list-none p-0 m-0 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
                {artworks.map((tribute) => (
                  <li key={tribute.id} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setSelectedTribute(tribute)}
                      className="group w-full text-left cursor-pointer"
                    >
                      <img
                        src={sanitizeImageSrc(tribute.imageUrl) || undefined}
                        alt=""
                        loading="lazy"
                        className={`w-full aspect-square object-cover ${
                          isDark ? 'bg-night-raised' : 'bg-mist'
                        }`}
                      />
                      <span className="block mt-3 text-xl font-bold leading-snug break-words underline-offset-4 decoration-2 group-hover:underline">
                        {tribute.title}
                      </span>
                      <span className="block text-base">
                        {tribute.artistName}, {TRIBUTE_TRADITION_LABELS[tribute.traditionId]}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {stories.length > 0 && (
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-8 mb-6">
                <h2 className="text-3xl md:text-4xl">Stories people have told</h2>
                <button
                  type="button"
                  onClick={() => onNavigate('/prayoga/perspectives')}
                  className={moreLink}
                >
                  Read them all
                </button>
              </div>
              <ul className="list-none p-0 m-0 grid md:grid-cols-3 gap-8">
                {stories.map((story) => (
                  <li key={story.id} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setSelectedPerspective(story)}
                      className="group w-full text-left cursor-pointer"
                    >
                      <span className="text-xl leading-snug font-medium line-clamp-5 break-words">
                        {story.story}
                      </span>
                      <span className="block mt-3 text-base font-bold underline-offset-4 decoration-2 group-hover:underline">
                        {story.contributorName}
                        {story.location ? `, ${story.location}` : ''}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {selectedTribute && (
        <TributeDossierModal
          tribute={selectedTribute}
          isDark={isDark}
          onClose={() => setSelectedTribute(null)}
        />
      )}

      {selectedPerspective && (
        <PerspectiveReaderModal
          perspective={selectedPerspective}
          isDark={isDark}
          onClose={() => setSelectedPerspective(null)}
        />
      )}
    </>
  );
};
