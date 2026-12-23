import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { ArrowLeftRight, ChevronDown } from '../components/ArchivalIcons';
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

interface ParallelCanvasesViewProps {
  isDark: boolean;
  onNavigateHome: () => void;
}

const ArtPicker: React.FC<{
  id: string;
  label: string;
  value: string;
  isDark: boolean;
  onChange: (id: string) => void;
}> = ({ id, label, value, isDark, onChange }) => (
  <div className="min-w-0 flex-1">
    <label htmlFor={id} className="block font-semibold mb-2">
      {label}
    </label>
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full min-h-13 appearance-none pl-3 sm:pl-4 pr-9 border-2 text-lg font-semibold cursor-pointer ${
          isDark ? 'bg-night border-night-line text-moon' : 'bg-paper border-ink text-ink'
        }`}
      >
        {COMPARISON_SCHOOLS.map((school) => (
          <option key={school.id} value={school.id}>
            {ART_THEME[school.art].shortName}
          </option>
        ))}
      </select>
      <ChevronDown
        size={18}
        monochrome
        className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
      />
    </div>
  </div>
);

const ArtSide: React.FC<{ school: ComparisonSchool; topicIndex: number }> = ({
  school,
  topicIndex,
}) => {
  const theme = ART_THEME[school.art];
  const entry = COMPARISON_ENTRIES[school.art][COMPARISON_TOPICS[topicIndex].id];
  const picture = school.pictures[topicIndex];
  const credit = findPictureCredit(picture);

  return (
    <article
      className="min-w-0 flex flex-col"
      style={{ backgroundColor: theme.wall, color: theme.text }}
    >
      <img
        src={picture}
        alt={credit?.title ?? `${theme.shortName} painting`}
        className="block w-full aspect-4/3 object-cover"
      />
      <div className="p-5 sm:p-8 lg:p-10">
        <p className="text-lg font-semibold">
          {theme.shortName}, {theme.homeState}
        </p>
        <h3 className="mt-2 text-3xl md:text-4xl">{entry.headline}</h3>
        <p className="mt-4 text-lg leading-normal max-w-[34em]">{entry.text}</p>
        {credit && (
          <p className="mt-6 text-[15px]">
            Photo: {credit.title}, by {credit.photographer}
          </p>
        )}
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
        wall="sun"
        title="Parallel Canvases"
        intro="Put two of the arts next to each other and see what they share and where they go different ways."
        onBack={onNavigateHome}
      >
        <div className="mt-8 flex items-end gap-2 sm:gap-4 max-w-3xl">
          <ArtPicker
            id="tradition-a-select"
            label="First art"
            value={selectedSchoolA}
            isDark={isDark}
            onChange={setSelectedSchoolA}
          />
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap the two arts"
            title="Swap the two arts"
            className={`shrink-0 w-12 h-13 flex items-center justify-center cursor-pointer ${
              isDark ? 'bg-marigold text-night' : 'bg-ink text-paper'
            }`}
          >
            <ArrowLeftRight size={20} monochrome />
          </button>
          <ArtPicker
            id="tradition-b-select"
            label="Second art"
            value={selectedSchoolB}
            isDark={isDark}
            onChange={setSelectedSchoolB}
          />
        </div>
      </PageHeader>

      <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-12 py-10 md:py-14">
        <div role="group" aria-label="What to compare" className="flex flex-wrap gap-2 sm:gap-3">
          {COMPARISON_TOPICS.map((topic, index) => (
            <button
              key={topic.id}
              type="button"
              aria-pressed={index === topicIndex}
              onClick={() => setTopicIndex(index)}
              className={`min-h-11 px-4 py-2 text-[17px] font-semibold text-left leading-tight cursor-pointer ${
                index === topicIndex
                  ? isDark
                    ? 'bg-marigold text-night'
                    : 'bg-ink text-paper'
                  : isDark
                    ? 'bg-night-card hover:bg-night-raised'
                    : 'bg-mist hover:bg-mist-deep'
              }`}
            >
              {topic.title}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2" aria-live="polite">
          <ArtSide school={schoolA} topicIndex={topicIndex} />
          <ArtSide school={schoolB} topicIndex={topicIndex} />
        </div>

        <p className="mt-10 md:mt-14 text-2xl md:text-3xl font-semibold leading-snug max-w-[30em]">
          {pairNote ?? 'You picked the same art twice. Choose another one above to compare.'}
        </p>
      </div>
    </div>
  );
};
