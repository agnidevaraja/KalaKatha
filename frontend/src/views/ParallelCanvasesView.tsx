import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { ArrowLeftRight, SpotlightRosette } from '../components/ArchivalIcons';
import { CustomSelect } from '../components/CustomSelect';
import { FieldLabel } from '../components/FormParts';
import { PictureCreditLine } from '../components/PictureCreditLine';
import { PageHeader } from '../components/PageHeader';
import { ART_THEME } from '../data/artTheme';
import {
  COMPARISON_ENTRIES,
  COMPARISON_SCHOOLS,
  COMPARISON_TOPICS,
  ComparisonSchool,
  getPairNote,
} from '../data/comparisonData';
import { findPictureCredit } from '../data/pictureCredits';
import { card, choice, headingText, iconCircle, quietButton } from '../lib/ui';
import { smallArt } from '../lib/smallArt';

interface ParallelCanvasesViewProps {
  isDark: boolean;
  onNavigateHome: () => void;
}

const ART_OPTIONS = COMPARISON_SCHOOLS.map((school) => ({
  value: school.id,
  label: ART_THEME[school.art].shortName,
}));

const ArtSide: React.FC<{ school: ComparisonSchool; topicIndex: number; isDark: boolean }> = ({
  school,
  topicIndex,
  isDark,
}) => {
  const theme = ART_THEME[school.art];
  const entry = COMPARISON_ENTRIES[school.art][COMPARISON_TOPICS[topicIndex].id];
  const picture = school.pictures[topicIndex];
  const credit = findPictureCredit(picture);

  return (
    <article className={`min-w-0 overflow-hidden flex flex-col ${card(isDark)}`}>
      <img
        src={smallArt(picture)}
        alt={credit?.title ?? `${theme.shortName} painting`}
        className="block w-full h-64 sm:h-80 object-cover"
      />
      <div
        style={{ backgroundColor: theme.wall, color: theme.text }}
        className="px-5 sm:px-8 py-3 font-serif text-xl"
      >
        {theme.shortName}, {theme.homeState}
      </div>
      <div className="p-5 sm:p-8 flex flex-col grow">
        <h2 className={`text-2xl sm:text-3xl leading-snug ${headingText(isDark)}`}>
          {entry.headline}
        </h2>
        <p className="mt-3 text-base sm:text-lg leading-relaxed">{entry.text}</p>
        <PictureCreditLine image={picture} className="mt-auto pt-6" />
      </div>
    </article>
  );
};

export const ParallelCanvasesView: React.FC<ParallelCanvasesViewProps> = ({
  isDark,
  onNavigateHome,
}) => {
  const [selectedSchoolA, setSelectedSchoolA] = useState<string>('school-1');
  const [selectedSchoolB, setSelectedSchoolB] = useState<string>('school-2');
  const [topicIndex, setTopicIndex] = useState<number>(0);
  const { recordParallelComparison } = useUser();

  useEffect(() => {
    recordParallelComparison(selectedSchoolA, selectedSchoolB, COMPARISON_TOPICS[topicIndex].id);
  }, [selectedSchoolA, selectedSchoolB, topicIndex, recordParallelComparison]);

  const handleSwap = () => {
    setSelectedSchoolA(selectedSchoolB);
    setSelectedSchoolB(selectedSchoolA);
  };

  const schoolA = COMPARISON_SCHOOLS.find((s) => s.id === selectedSchoolA) ?? COMPARISON_SCHOOLS[0];
  const schoolB = COMPARISON_SCHOOLS.find((s) => s.id === selectedSchoolB) ?? COMPARISON_SCHOOLS[1];
  const pairNote = getPairNote(schoolA.art, schoolB.art);

  return (
    <div className="w-full">
      <PageHeader
        isDark={isDark}
        title="Parallel Canvases"
        intro="Put two of the arts next to each other and see what they share and where they go different ways."
        onBack={onNavigateHome}
      />

      <div className="max-w-340 mx-auto px-4 sm:px-6 lg:px-12 pt-8 pb-16 md:pb-20">
        <div
          className={`rounded-2xl p-5 sm:p-6 grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center sm:items-end gap-x-4 sm:gap-x-5 gap-y-4 ${
            isDark ? 'bg-night-card' : 'bg-mist'
          }`}
        >
          <div className="min-w-0">
            <FieldLabel htmlFor="tradition-a-select">First art</FieldLabel>
            <CustomSelect
              id="tradition-a-select"
              value={selectedSchoolA}
              options={ART_OPTIONS}
              isDark={isDark}
              onChange={setSelectedSchoolA}
            />
          </div>
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap the two arts"
            title="Swap the two arts"
            className={`${quietButton(isDark)} w-11 px-0! rounded-full! max-sm:row-span-2 max-sm:rotate-90`}
          >
            <ArrowLeftRight size={18} monochrome />
          </button>
          <div className="min-w-0">
            <FieldLabel htmlFor="tradition-b-select">Second art</FieldLabel>
            <CustomSelect
              id="tradition-b-select"
              value={selectedSchoolB}
              options={ART_OPTIONS}
              isDark={isDark}
              onChange={setSelectedSchoolB}
            />
          </div>
        </div>

        <div role="group" aria-label="What to compare" className="mt-6 flex flex-wrap gap-1 sm:gap-2">
          {COMPARISON_TOPICS.map((topic, index) => (
            <button
              key={topic.id}
              type="button"
              aria-pressed={index === topicIndex}
              onClick={() => setTopicIndex(index)}
              className={choice(isDark, index === topicIndex)}
            >
              {topic.title}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6" aria-live="polite">
          <ArtSide school={schoolA} topicIndex={topicIndex} isDark={isDark} />
          <ArtSide school={schoolB} topicIndex={topicIndex} isDark={isDark} />
        </div>

        <div className="mt-10 flex items-start sm:items-center gap-4 sm:gap-5">
          <span className={iconCircle(isDark)}>
            <SpotlightRosette size={24} />
          </span>
          <p className={`font-serif text-xl sm:text-2xl leading-snug max-w-[40em] ${headingText(isDark)}`}>
            {pairNote ?? 'You picked the same art twice. Choose another one above to compare.'}
          </p>
        </div>
      </div>
    </div>
  );
};
