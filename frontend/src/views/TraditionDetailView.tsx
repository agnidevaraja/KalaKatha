import React, { useState, useEffect, useRef } from 'react';
import { useUser } from '../context/UserContext';
import { TraditionData, GalleryItem, MotifHotspot, TraditionKey } from '../types';
import { ArrowLeft, Check, CheckCircle, XCircle, CloseX } from '../components/ArchivalIcons';
import { CertificateModal } from '../components/CertificateModal';
import { getScoreTier } from '../data/certificateData';
import { ART_THEME } from '../data/artTheme';
import { commonsUrl, findPictureCredit } from '../data/pictureCredits';

interface TraditionDetailViewProps {
  tradition: TraditionData;
  onNavigateHome: () => void;
  isDark: boolean;
  userName?: string;
  onNavigateToPaintLab?: () => void;
  onNavigateToLineage?: () => void;
}

/** Keeps the main figure in view when the picture is cropped to a wide band. */
const HERO_POSITION: Record<TraditionKey, string> = {
  warli: 'object-[50%_50%]',
  madhubani: 'object-[50%_68%]',
  gond: 'object-[50%_77%]',
  kalamkari: 'object-[50%_42%]',
  phad: 'object-[46%_50%]',
};

export const TraditionDetailView: React.FC<TraditionDetailViewProps> = ({
  tradition,
  onNavigateHome,
  isDark,
  userName,
  onNavigateToLineage,
  onNavigateToPaintLab,
}) => {
  const theme = ART_THEME[tradition.key];
  const heroCredit = findPictureCredit(tradition.heroImage);
  const primaryButton = `min-h-13 px-6 text-lg font-bold cursor-pointer transition-colors ${
    isDark ? 'bg-marigold text-ink hover:bg-sun' : 'bg-ink text-paper hover:bg-ink-soft'
  }`;
  const quietButton =
    'min-h-13 px-6 text-lg font-bold cursor-pointer border-2 border-current hover:bg-current/10 transition-colors';
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);
  // Selected Hotspot for Motif Explorer
  const [selectedHotspot, setSelectedHotspot] = useState<MotifHotspot>(() => {
    const initial = tradition.hotspots[0];
    return initial;
  });

  const { currentUser, exploreMotif, completeQuiz } = useUser();

  // Discovered Motifs state: strictly driven by active user's authenticated profile
  const [discoveredMotifs, setDiscoveredMotifs] = useState<string[]>(() => {
    if (currentUser?.motifsExplored) {
      return currentUser.motifsExplored;
    }
    try {
      const saved = localStorage.getItem('kalakatha_discovered_motifs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Keep discovered motifs in sync whenever active user's motifsExplored changes
  useEffect(() => {
    if (currentUser?.motifsExplored) {
      setDiscoveredMotifs(currentUser.motifsExplored);
    } else if (!currentUser) {
      setDiscoveredMotifs([]);
    }
  }, [currentUser?.motifsExplored, currentUser]);

  // Selected Gallery Artwork for Modal Inspection
  const [selectedArtwork, setSelectedArtwork] = useState<GalleryItem | null>(null);

  // 5-Question Quiz State
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState<boolean>(false);
  const [copiedMilestone, setCopiedMilestone] = useState<boolean>(false);
  const quizResultRecordedRef = useRef(false);
  const copiedMilestoneTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copiedMilestoneTimerRef.current !== null) {
        window.clearTimeout(copiedMilestoneTimerRef.current);
      }
    };
  }, []);

  // Select hotspot and track telemetry
  const handleSelectHotspot = (hotspot: MotifHotspot) => {
    setSelectedHotspot(hotspot);
    const isAlreadyDiscovered = discoveredMotifs.includes(hotspot.id);
    if (!isAlreadyDiscovered) {
      setDiscoveredMotifs((prev) => Array.from(new Set([...prev, hotspot.id])));
      exploreMotif?.(hotspot.id);
    }
  };

  const totalCount = tradition.hotspots.length;
  const discoveredCount = tradition.hotspots.filter((h) =>
    discoveredMotifs.includes(h.id)
  ).length;

  const artworkCredit = selectedArtwork ? findPictureCredit(selectedArtwork.imageUrl) : undefined;

  // The picture viewer closes with Escape and keeps the page behind it still
  useEffect(() => {
    if (!selectedArtwork) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedArtwork(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedArtwork]);

  // Inspect artwork
  const handleSelectArtwork = (artwork: GalleryItem) => {
    setSelectedArtwork(artwork);
  };

  // Calculate Quiz Score from authentic tradition data
  const totalQuestions = tradition.quiz.length;
  const answeredCount = Object.keys(quizAnswers).length;
  const correctCount = Object.entries(quizAnswers).reduce((acc, [qIdx, ansIdx]) => {
    const q = tradition.quiz[Number(qIdx)];
    return q && q.correctIndex === ansIdx ? acc + 1 : acc;
  }, 0);
  const scorePercent = Math.round((correctCount / totalQuestions) * 100);
  const passedBenchmark = scorePercent >= 80;

  const currentQ = tradition.quiz[currentQuestionIdx];

  const handleSelectQuizOption = (optIdx: number) => {
    if (optIdx < 0 || optIdx >= currentQ.options.length) return;
    if (quizAnswers[currentQuestionIdx] !== undefined) return;
    const nextAnswers = { ...quizAnswers, [currentQuestionIdx]: optIdx };
    setQuizAnswers(nextAnswers);
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setCurrentQuestionIdx(0);
    setShowResults(false);
    setCopiedMilestone(false);
    quizResultRecordedRef.current = false;
  };

  const handleEndQuiz = () => {
    if (answeredCount !== totalQuestions) return;
    setShowResults(true);
    if (quizResultRecordedRef.current) return;
    quizResultRecordedRef.current = true;
    void completeQuiz(tradition.key, correctCount, totalQuestions);
  };

  const handleCopyMilestone = async () => {
    const summary = `I got ${correctCount} out of ${totalQuestions} on the ${theme.shortName} quiz at KalāKathā.`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedMilestone(true);
      if (copiedMilestoneTimerRef.current !== null) {
        window.clearTimeout(copiedMilestoneTimerRef.current);
      }
      copiedMilestoneTimerRef.current = window.setTimeout(() => {
        setCopiedMilestone(false);
        copiedMilestoneTimerRef.current = null;
      }, 3000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className={`w-full max-w-full overflow-x-hidden ${
        isDark ? 'bg-night text-moon' : 'bg-paper text-ink'
      }`}
    >
      {/* Opening: the wall colour of this art, one large picture, the name and a short introduction */}
      <section style={{ backgroundColor: theme.wall, color: theme.text }}>
        <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-12 pt-1 pb-2">
          <button
            onClick={onNavigateHome}
            type="button"
            className="min-h-11 inline-flex items-center gap-2 text-[17px] font-medium cursor-pointer underline-offset-[6px] decoration-2 hover:underline"
          >
            <ArrowLeft size={18} monochrome />
            <span>All five arts</span>
          </button>
        </div>
        <img
          src={tradition.heroImage}
          alt={heroCredit?.title ?? tradition.name}
          className={`w-full h-[46dvh] md:h-[62dvh] min-h-72 max-h-[640px] object-cover ${
            HERO_POSITION[tradition.key]
          }`}
        />
        <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-12">
          {heroCredit && (
            <p className="pt-3 text-base">
              {heroCredit.title}. Photo: {heroCredit.photographer},{' '}
              <a
                href={commonsUrl(heroCredit)}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4"
              >
                Wikimedia Commons
              </a>
              {heroCredit.licence ? `, ${heroCredit.licence}` : ''}
            </p>
          )}
          <div className="grid lg:grid-cols-2 gap-x-14 gap-y-6 lg:items-end pt-7 md:pt-9 pb-12 md:pb-18">
            <div className="min-w-0">
              <p lang={theme.lang} className="text-2xl md:text-3xl font-bold leading-snug">
                {theme.nativeName}
              </p>
              <h1 className="text-[clamp(3.75rem,11vw,8.5rem)] leading-[0.9]! tracking-[-0.03em]!">
                {theme.shortName}
              </h1>
            </div>
            <div className="lg:pb-2">
              <p className="text-xl md:text-2xl leading-snug max-w-[30em]">{tradition.summary}</p>
              <p className="mt-4 text-lg max-w-[34em]">
                From {tradition.state}. The name is protected by a GI tag, a label for crafts that
                belong to one place.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pictures */}
      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-12 py-14 md:py-20">
        <h2 className="text-4xl md:text-5xl mb-8">Pictures</h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-9 sm:gap-x-6 lg:gap-x-8 lg:gap-y-12">
          {tradition.gallery.map((artwork) => (
            <button
              key={artwork.id}
              type="button"
              onClick={() => handleSelectArtwork(artwork)}
              className="group min-w-0 self-start text-left cursor-pointer"
            >
              <img
                src={artwork.imageUrl}
                alt=""
                loading="lazy"
                className={`w-full aspect-[4/3] object-cover ${isDark ? 'bg-night-raised' : 'bg-mist'}`}
              />
              <h3 className="mt-3 text-xl md:text-2xl underline-offset-4 decoration-2 group-hover:underline">
                {artwork.title}
              </h3>
              <p className="mt-1 text-base md:text-[17px]">{artwork.periodOrStyle}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Look closer: numbered points on one artwork */}
      <section style={{ backgroundColor: theme.wall, color: theme.text }}>
        <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-12 py-14 md:py-20 grid lg:grid-cols-[3fr_2fr] gap-x-12 gap-y-8 items-start">
          <div
            className="relative w-full select-none lg:max-h-[86dvh] mx-auto"
            style={{ aspectRatio: tradition.hotspotArtworkAspect }}
          >
            <img
              src={tradition.hotspotArtworkImage}
              alt={`${theme.shortName} artwork with numbered points`}
              className="w-full h-full object-cover block select-none"
              loading="eager"
            />

            {/* Hotspot Pins */}
            {tradition.hotspots.map((hotspot, idx) => {
              const isSelected = selectedHotspot.id === hotspot.id;
              const isDiscovered = discoveredMotifs.includes(hotspot.id);
              return (
                <button
                  key={hotspot.id}
                  onClick={() => handleSelectHotspot(hotspot)}
                  style={{
                    top: `clamp(4%, ${hotspot.pinY}%, 94%)`,
                    left: `clamp(4%, ${hotspot.pinX}%, 96%)`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 md:w-11 md:h-11 before:absolute before:-inset-1.5 flex items-center justify-center font-extrabold text-lg z-20 cursor-pointer outline-2 outline-ink transition-transform ${
                    isSelected
                      ? 'bg-ink text-paper scale-110 outline-paper'
                      : isDiscovered
                      ? 'bg-leaf text-paper hover:scale-110'
                      : 'bg-sun text-ink hover:scale-110'
                  }`}
                  aria-label={`${idx + 1}: ${hotspot.name}${isDiscovered ? ' (seen)' : ''}`}
                >
                  <span className="relative z-10 flex items-center justify-center">
                    {idx + 1}
                  </span>
                </button>
              );
            })}
          </div>

          <div>
            <h2 className="text-4xl md:text-5xl">Look closer</h2>
            <p className="mt-3 mb-6 text-lg">
              Tap a number on the picture. You have seen {discoveredCount} of {totalCount}.
            </p>
            <ol className="list-none p-0 m-0">
              {tradition.hotspots.map((hotspot, idx) => {
                const isOpen = selectedHotspot.id === hotspot.id;
                return (
                  <li key={hotspot.id} className="border-t-2 border-current/30 last:border-b-2">
                    <button
                      onClick={() => handleSelectHotspot(hotspot)}
                      type="button"
                      aria-expanded={isOpen}
                      className="w-full min-h-13 py-2.5 flex items-center gap-4 text-left text-xl md:text-2xl font-bold cursor-pointer underline-offset-4 decoration-2 hover:underline"
                    >
                      <span className="w-6 shrink-0">{idx + 1}</span>
                      <span className="grow">{hotspot.name}</span>
                      {discoveredMotifs.includes(hotspot.id) && (
                        <Check size={20} strokeWidth={2.5} aria-label="Seen" className="shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="pl-10 pb-5 text-lg animate-fade-in">
                        <p>{hotspot.symbolism}</p>
                        <p className="mt-2">{hotspot.cosmology}</p>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* Why it is painted, how it is sung, what it is made of */}
      <section className={isDark ? 'bg-night-well' : 'bg-mist'}>
        <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-12 py-14 md:py-20 grid lg:grid-cols-2 gap-x-14 gap-y-12">
          <div>
            <h2 className="text-3xl md:text-4xl mb-4">{tradition.sacredPurpose.title}</h2>
            <p className="text-lg max-w-[36em]">{tradition.sacredPurpose.description}</p>
            <p className="mt-4 text-lg max-w-[36em]">{tradition.sacredPurpose.details}</p>
          </div>
          <div>
            <h2 className="text-3xl md:text-4xl mb-4">{tradition.oralHeritage.title}</h2>
            <p className="text-lg max-w-[36em]">{tradition.oralHeritage.description}</p>
            <p className="mt-4 text-lg max-w-[36em]">{tradition.oralHeritage.recitationTradition}</p>
            <p className="mt-4 text-lg max-w-[36em]">
              <strong>Instruments:</strong> {tradition.oralHeritage.instrument}.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-360 mx-auto px-4 sm:px-6 lg:px-12 py-14 md:py-20 grid lg:grid-cols-[2fr_3fr] gap-x-14 gap-y-8">
        <div>
          <h2 className="text-4xl md:text-5xl">What it is made of</h2>
          <p className="mt-4 text-2xl font-bold leading-snug">{tradition.materialCraft.title}</p>
          {onNavigateToPaintLab && (
            <button
              type="button"
              onClick={onNavigateToPaintLab}
              className="mt-6 min-h-13 px-6 bg-marigold text-ink text-lg font-bold cursor-pointer hover:bg-sun transition-colors"
            >
              Mix a paint yourself
            </button>
          )}
        </div>
        <dl className="m-0 text-lg space-y-5">
          <div>
            <dt className="font-bold">What it is painted on</dt>
            <dd className="m-0 max-w-[40em]">{tradition.materialCraft.canvasSubstrate}</dd>
          </div>
          <div>
            <dt className="font-bold">The tools</dt>
            <dd className="m-0 max-w-[40em]">{tradition.materialCraft.tools}</dd>
          </div>
          <div>
            <dt className="font-bold">The colours</dt>
            <dd className="m-0 max-w-[40em]">{tradition.materialCraft.pigmentsAndBinders}</dd>
          </div>
        </dl>
      </section>

      {/* Quiz */}
      <section className={isDark ? 'bg-night-card' : 'bg-sun'}>
        <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-12 py-14 md:py-20">
          <h2 className="text-4xl md:text-5xl mb-8">What did you notice?</h2>
          <div className="space-y-6">
            {showResults ? (
              <div className="space-y-10 animate-fade-in">
                <div>
                  <p className="text-5xl md:text-7xl font-extrabold tracking-tight">
                    {correctCount} out of {totalQuestions}
                  </p>
                  <p className="mt-3 text-xl max-w-[34em]">
                    {scorePercent === 100
                      ? `Every answer right. You know ${theme.shortName} well.`
                      : passedBenchmark
                      ? `Well done. You know ${theme.shortName} well.`
                      : 'Go back to the pictures, look again and have another try.'}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 mt-6">
                    {getScoreTier(correctCount, totalQuestions) && (
                      <button
                        onClick={() => setIsCertificateOpen(true)}
                        type="button"
                        className={primaryButton}
                      >
                        See your certificate
                      </button>
                    )}
                    <button onClick={handleResetQuiz} type="button" className={quietButton}>
                      Try again
                    </button>
                    <button onClick={() => setShowResults(false)} type="button" className={quietButton}>
                      Back to the questions
                    </button>
                    <button onClick={handleCopyMilestone} type="button" className={quietButton}>
                      {copiedMilestone ? 'Copied' : 'Copy my score'}
                    </button>
                  </div>
                </div>

                <ol className="list-none p-0 m-0">
                  {tradition.quiz.map((q, qIdx) => {
                    const ans = quizAnswers[qIdx];
                    const isCorrect = ans === q.correctIndex;
                    return (
                      <li key={q.id} className="border-t-2 border-current/30 py-6">
                        <h3 className="text-xl md:text-2xl max-w-[36em]">{q.question}</h3>
                        <p className="mt-3 text-lg flex items-start gap-2">
                          {isCorrect ? (
                            <CheckCircle size={22} monochrome className="shrink-0 mt-0.5" />
                          ) : (
                            <XCircle size={22} monochrome className="shrink-0 mt-0.5" />
                          )}
                          <span>
                            {isCorrect ? 'Right: ' : 'You chose: '}
                            {q.options[ans]}
                          </span>
                        </p>
                        {!isCorrect && (
                          <p className="mt-1 pl-[30px] text-lg font-bold">
                            Right answer: {q.options[q.correctIndex]}
                          </p>
                        )}
                        <p className="mt-2 pl-[30px] text-lg max-w-[40em]">{q.explanation}</p>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ) : (
              <div
                className={
                  currentQ.motifCrop ? 'grid lg:grid-cols-[3fr_2fr] gap-x-12 gap-y-6 items-start' : ''
                }
              >
                <div className="min-w-0">
                  <p className="text-lg">
                    Question {currentQuestionIdx + 1} of {totalQuestions}
                  </p>
                  <h3 className="mt-1 mb-6 text-2xl md:text-4xl max-w-[24em]">{currentQ.question}</h3>

                  <div className="space-y-2.5 max-w-3xl">
                    {currentQ.options.map((option, optIdx) => {
                      const isSelected = quizAnswers[currentQuestionIdx] === optIdx;
                      const isAnswered = quizAnswers[currentQuestionIdx] !== undefined;
                      const isCorrect = optIdx === currentQ.correctIndex;

                      let optClass = isDark
                        ? 'bg-night-raised text-moon hover:bg-night-line'
                        : 'bg-paper text-ink hover:bg-ink hover:text-paper';
                      if (isAnswered) {
                        if (isCorrect) optClass = 'bg-leaf text-paper';
                        else if (isSelected) optClass = 'bg-madder text-paper';
                        else optClass = isDark ? 'bg-night-raised text-moon' : 'bg-paper text-ink';
                      }

                      return (
                        <button
                          key={optIdx}
                          onClick={() => handleSelectQuizOption(optIdx)}
                          disabled={isAnswered}
                          type="button"
                          className={`w-full min-h-14 px-5 py-3.5 text-left text-lg font-medium leading-snug transition-colors flex items-start justify-between gap-3 cursor-pointer disabled:cursor-default ${optClass}`}
                        >
                          <span>{option}</span>
                          {isAnswered && isCorrect && (
                            <CheckCircle size={22} monochrome aria-label="Right answer" className="shrink-0" />
                          )}
                          {isAnswered && isSelected && !isCorrect && (
                            <XCircle size={22} monochrome aria-label="Wrong answer" className="shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {quizAnswers[currentQuestionIdx] !== undefined && (
                    <p role="status" className="mt-5 text-lg max-w-[40em] animate-fade-in">
                      <strong>
                        {quizAnswers[currentQuestionIdx] === currentQ.correctIndex
                          ? 'That’s right.'
                          : 'Not quite.'}
                      </strong>{' '}
                      {currentQ.explanation}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-7">
                    <button
                      onClick={() => setCurrentQuestionIdx(Math.max(0, currentQuestionIdx - 1))}
                      disabled={currentQuestionIdx === 0}
                      type="button"
                      className={`${quietButton} disabled:opacity-40 disabled:cursor-default`}
                    >
                      Back
                    </button>
                    {currentQuestionIdx < totalQuestions - 1 ? (
                      <>
                        <button
                          onClick={() => setCurrentQuestionIdx(currentQuestionIdx + 1)}
                          type="button"
                          className={primaryButton}
                        >
                          Next question
                        </button>
                        {answeredCount === totalQuestions && (
                          <button onClick={handleEndQuiz} type="button" className={quietButton}>
                            See my score
                          </button>
                        )}
                      </>
                    ) : answeredCount < totalQuestions ? (
                      <button
                        onClick={() => {
                          const firstUnanswered = tradition.quiz.findIndex(
                            (_, idx) => quizAnswers[idx] === undefined
                          );
                          if (firstUnanswered !== -1) {
                            setCurrentQuestionIdx(firstUnanswered);
                          }
                        }}
                        type="button"
                        className={primaryButton}
                      >
                        Go to the next open question ({answeredCount} of {totalQuestions} done)
                      </button>
                    ) : (
                      <button onClick={handleEndQuiz} type="button" className={primaryButton}>
                        See my score
                      </button>
                    )}
                  </div>
                </div>

                {currentQ.motifCrop && (
                  <div className="relative w-full aspect-[4/3] lg:aspect-square overflow-hidden order-first lg:order-none">
                    <img
                      src={currentQ.motifCrop.imageSrc}
                      alt={`Close-up of a ${theme.shortName} artwork`}
                      className="absolute top-1/2 left-1/2 max-w-none pointer-events-none select-none"
                      style={{
                        width: '100%',
                        height: 'auto',
                        transform: `translate(-${currentQ.motifCrop.x}%, -${currentQ.motifCrop.y}%) scale(${currentQ.motifCrop.zoom || 2.8})`,
                        transformOrigin: `${currentQ.motifCrop.x}% ${currentQ.motifCrop.y}%`,
                      }}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {onNavigateToLineage && (
        <section className={isDark ? 'bg-night' : 'bg-paper'}>
          <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-12 py-14 md:py-18 flex flex-col md:flex-row md:items-end justify-between gap-7">
            <div>
              <h2 className="text-4xl md:text-5xl">Tried it yourself?</h2>
              <p className="mt-3 text-lg max-w-[34em]">
                Hang your picture in the Hall of Living Lineage, next to what other people made.
              </p>
            </div>
            <button onClick={onNavigateToLineage} type="button" className={`shrink-0 ${primaryButton}`}>
              Go to the Hall
            </button>
          </div>
        </section>
      )}

      {/* Artwork viewer */}
      {selectedArtwork && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-ink/95 animate-fade-in"
          onClick={() => setSelectedArtwork(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedArtwork.title}
        >
          <div className="min-h-full flex items-center justify-center sm:p-6">
            <div
              className={`relative w-full max-w-6xl grid lg:grid-cols-[3fr_2fr] ${
                isDark ? 'bg-night-card text-moon' : 'bg-paper text-ink'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedArtwork(null)}
                type="button"
                autoFocus
                className="absolute top-0 right-0 z-10 w-12 h-12 flex items-center justify-center bg-marigold text-ink hover:bg-sun cursor-pointer"
                aria-label="Close"
              >
                <CloseX size={22} />
              </button>
              <img
                src={selectedArtwork.imageUrl}
                alt={selectedArtwork.title}
                className="w-full max-h-[62dvh] lg:max-h-[88dvh] h-full object-contain bg-ink"
              />
              <div className="px-5 sm:px-8 pt-6 lg:pt-16 pb-8">
                <h3 className="text-3xl md:text-4xl pr-12 lg:pr-0">{selectedArtwork.title}</h3>
                <p className="mt-2 text-lg font-bold">{selectedArtwork.periodOrStyle}</p>
                <p className="mt-4 text-lg">{selectedArtwork.description}</p>
                <p className="mt-4 text-lg">{selectedArtwork.medium}.</p>
                <div className="flex h-10 mt-6" role="img" aria-label="The main colours in this picture">
                  {selectedArtwork.palette.map((hex, i) => (
                    <span key={i} className="grow" style={{ backgroundColor: hex }} />
                  ))}
                </div>
                {artworkCredit && (
                  <p className="mt-6 text-base">
                    Photo: {artworkCredit.photographer},{' '}
                    <a
                      href={commonsUrl(artworkCredit)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-4"
                    >
                      Wikimedia Commons
                    </a>
                    {artworkCredit.licence ? `, ${artworkCredit.licence}` : ''}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <CertificateModal
        isOpen={isCertificateOpen}
        isDark={isDark}
        onClose={() => setIsCertificateOpen(false)}
        recipientName={userName}
        traditionName={tradition.name}
        traditionKey={tradition.key}
        correctCount={correctCount}
        totalQuestions={totalQuestions}
      />
    </div>
  );
};
