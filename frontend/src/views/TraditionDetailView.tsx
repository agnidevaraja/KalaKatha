import React, { useState, useEffect, useRef } from 'react';
import { useUser } from '../context/UserContext';
import { TraditionData, GalleryItem, MotifHotspot, TraditionKey } from '../types';
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  CopperSeal,
  TerritorialPin,
  OralChant,
  KalamNib,
  RitualFlame,
  CloseX,
} from '../components/ArchivalIcons';
import { CertificateModal } from '../components/CertificateModal';
import { getScoreTier } from '../data/certificateData';
import { ART_THEME } from '../data/artTheme';
import { commonsUrl, findPictureCredit } from '../data/pictureCredits';
import {
  accentText,
  card,
  cardHover,
  headingText,
  iconCircle,
  primaryButton,
  quietButton,
} from '../lib/ui';
import { smallArt } from '../lib/smallArt';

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
  const gutter = 'max-w-340 mx-auto px-4 sm:px-6 md:px-8 lg:px-12';
  const sectionTitle = `font-serif text-3xl sm:text-4xl md:text-5xl scroll-mt-24 ${headingText(isDark)}`;
  const sectionIntro = 'mt-2 text-base leading-relaxed max-w-2xl';
  const rightText = isDark ? 'text-[#7FB08D]' : 'text-[#2F5A3C]';
  const wrongText = isDark ? 'text-[#F0907C]' : 'text-[#B33925]';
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

  const stepHotspot = (step: number) => {
    const current = tradition.hotspots.findIndex((h) => h.id === selectedHotspot.id);
    const count = tradition.hotspots.length;
    handleSelectHotspot(tradition.hotspots[(current + step + count) % count]);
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
    <div className="w-full max-w-full overflow-x-hidden pb-12 md:pb-16">
      {/* Opening: the wall colour of this art, one large picture, the name and a short introduction */}
      <section
        className="art-wall rounded-b-[2rem] md:rounded-b-[3.5rem]"
        style={{ backgroundColor: theme.wall, color: theme.text }}
      >
        <div className={`${gutter} pt-3 sm:pt-4 pb-9 md:pb-12`}>
          <button
            onClick={onNavigateHome}
            type="button"
            className="inline-flex items-center gap-2 min-h-11 text-[15px] font-semibold group cursor-pointer hover:underline underline-offset-4"
          >
            <ArrowLeft size={16} monochrome className="transition-transform group-hover:-translate-x-1" />
            <span>Back to Home</span>
          </button>
          <img
            src={tradition.heroImage}
            alt={heroCredit?.title ?? tradition.name}
            className={`mt-2 w-full h-[42dvh] md:h-[56dvh] min-h-64 max-h-[560px] object-cover rounded-2xl md:rounded-[2rem] shadow-xl ${
              HERO_POSITION[tradition.key]
            }`}
          />
          <div className="mt-6 md:mt-8 grid lg:grid-cols-[auto_1fr] gap-x-14 gap-y-4 lg:items-end">
            <div className="min-w-0">
              <p lang={theme.lang} className="font-serif text-2xl md:text-3xl leading-snug opacity-90">
                {theme.nativeName}
              </p>
              <h1 className="font-serif text-6xl sm:text-7xl lg:text-8xl leading-[0.95] tracking-tight">
                {theme.shortName}
              </h1>
            </div>
            <div className="lg:max-w-2xl lg:justify-self-end lg:pb-1.5">
              <p className="text-lg md:text-xl leading-relaxed">{tradition.summary}</p>
              <p className="mt-2 flex items-start gap-2 text-[15px]">
                <TerritorialPin size={18} monochrome className="shrink-0 mt-0.5" />
                <span>{tradition.state}</span>
              </p>
            </div>
          </div>
          {heroCredit && (
            <p className="mt-6 text-sm opacity-90">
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
        </div>
      </section>

      <div className={`${gutter} pt-14 md:pt-20 space-y-16 md:space-y-24`}>
        {/* Gallery */}
        <section>
          <h2 className={sectionTitle}>Gallery</h2>
          <p className={sectionIntro}>Open a picture to see it larger, with its colours and who took the photo.</p>
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {tradition.gallery.map((artwork) => (
              <button
                key={artwork.id}
                type="button"
                onClick={() => handleSelectArtwork(artwork)}
                className={`${card(isDark)} ${cardHover(isDark)} p-4 text-left cursor-pointer group flex flex-col`}
              >
                <span className="block w-full h-60 rounded-xl overflow-hidden bg-black/5">
                  <img
                    src={smallArt(artwork.imageUrl)}
                    alt=""
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </span>
                <span className={`block font-serif text-2xl leading-snug mt-4 ${headingText(isDark)}`}>
                  {artwork.title}
                </span>
                <span className="block mt-1 text-[15px] leading-relaxed text-current/80">
                  {artwork.periodOrStyle}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Purpose, music and materials */}
        <section>
          <h2 className={sectionTitle}>The story behind it</h2>
          <div className="mt-7 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <article className={`${card(isDark)} p-6 sm:p-7`}>
              <div className={`${iconCircle(isDark)} mb-4`}>
                <RitualFlame size={22} />
              </div>
              <h3 className="font-serif text-2xl mb-3">{tradition.sacredPurpose.title}</h3>
              <div className="space-y-3 text-[15px] leading-relaxed">
                <p>{tradition.sacredPurpose.description}</p>
                <p>{tradition.sacredPurpose.details}</p>
              </div>
            </article>

            <article className={`${card(isDark)} p-6 sm:p-7`}>
              <div className={`${iconCircle(isDark)} mb-4`}>
                <OralChant size={22} />
              </div>
              <h3 className="font-serif text-2xl mb-3">{tradition.oralHeritage.title}</h3>
              <div className="space-y-3 text-[15px] leading-relaxed">
                <p>{tradition.oralHeritage.description}</p>
                <p>{tradition.oralHeritage.recitationTradition}</p>
                <p>
                  <strong>Instruments:</strong> {tradition.oralHeritage.instrument}.
                </p>
              </div>
            </article>

            <article className={`${card(isDark)} p-6 sm:p-7`}>
              <div className={`${iconCircle(isDark)} mb-4`}>
                <KalamNib size={22} />
              </div>
              <h3 className="font-serif text-2xl mb-3">{tradition.materialCraft.title}</h3>
              <div className="space-y-3 text-[15px] leading-relaxed">
                <p>
                  <strong>Painted on:</strong> {tradition.materialCraft.canvasSubstrate}
                </p>
                <p>
                  <strong>Tools:</strong> {tradition.materialCraft.tools}
                </p>
                <p>
                  <strong>Colours:</strong> {tradition.materialCraft.pigmentsAndBinders}
                </p>
              </div>
              {onNavigateToPaintLab && (
                <button type="button" onClick={onNavigateToPaintLab} className={`${quietButton(isDark)} mt-5`}>
                  Mix a paint yourself
                </button>
              )}
            </article>
          </div>
        </section>

        {/* Motif decoder */}
        <section>
          <h2 className={sectionTitle}>Motif decoder</h2>
          <p className={sectionIntro}>
            Tap a number on the picture to find out what it means. You have found {discoveredCount} of{' '}
            {totalCount}.
          </p>

          <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <div
              className="lg:col-span-7 relative w-full rounded-2xl overflow-hidden shadow-md select-none"
              style={{ aspectRatio: tradition.hotspotArtworkAspect }}
            >
              <img
                src={tradition.hotspotArtworkImage}
                alt={`${theme.shortName} artwork with numbered points`}
                className="w-full h-full object-cover block"
                loading="eager"
              />
              {tradition.hotspots.map((hotspot, idx) => {
                const isSelected = selectedHotspot.id === hotspot.id;
                const isDiscovered = discoveredMotifs.includes(hotspot.id);
                return (
                  <button
                    key={hotspot.id}
                    type="button"
                    onClick={() => handleSelectHotspot(hotspot)}
                    style={{
                      top: `clamp(5%, ${hotspot.pinY}%, 94%)`,
                      left: `clamp(5%, ${hotspot.pinX}%, 95%)`,
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 md:w-11 md:h-11 before:absolute before:-inset-1 rounded-full flex items-center justify-center font-bold text-base md:text-lg shadow-xl border-2 transition-transform duration-300 z-20 cursor-pointer ${
                      isSelected
                        ? 'bg-[#B33925] text-[#FAF6EE] border-[#FAF6EE] scale-115 ring-4 ring-[#B33925]/45'
                        : isDiscovered
                        ? 'bg-[#FAF6EE] text-[#2F5A3C] border-[#2F5A3C] hover:scale-110'
                        : 'bg-[#FAF6EE] text-[#181513] border-[#B33925] hover:scale-110'
                    }`}
                    aria-pressed={isSelected}
                    aria-label={`${idx + 1}: ${hotspot.name}${isDiscovered ? ' (found)' : ''}`}
                  >
                    <span className="relative z-10">{idx + 1}</span>
                  </button>
                );
              })}
            </div>

            <div className={`lg:col-span-5 ${card(isDark)} p-6 sm:p-8`}>
              <div aria-live="polite">
                <p className={`text-[15px] font-semibold ${accentText(isDark)}`}>
                  {tradition.hotspots.findIndex((h) => h.id === selectedHotspot.id) + 1} of {totalCount}
                </p>
                <h3 className="font-serif text-3xl leading-tight mt-1 mb-4">{selectedHotspot.title}</h3>
                <div className="space-y-4 text-base leading-relaxed lg:min-h-48">
                  <p>{selectedHotspot.symbolism}</p>
                  <p>{selectedHotspot.cosmology}</p>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button type="button" onClick={() => stepHotspot(-1)} className={quietButton(isDark)}>
                  Back
                </button>
                <button type="button" onClick={() => stepHotspot(1)} className={primaryButton(isDark)}>
                  Next motif
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Quiz */}
        <section>
          <h2 className={sectionTitle}>{theme.shortName} quiz</h2>
          <p className={sectionIntro}>Five questions. Look back at the pictures if you get stuck.</p>

          <div className={`mt-7 ${card(isDark)} p-6 sm:p-8 lg:p-10`}>
            {showResults ? (
              <div className="space-y-9 animate-fade-in">
                <div className="flex flex-col md:flex-row items-center gap-6 sm:gap-10">
                  <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        stroke="currentColor"
                        strokeWidth="10"
                        fill="transparent"
                        className={isDark ? 'text-[#2C2621]' : 'text-[#E2DACD]'}
                      />
                      <circle
                        cx="60"
                        cy="60"
                        r="50"
                        stroke={passedBenchmark ? (isDark ? '#7FB08D' : '#2F5A3C') : isDark ? '#EBB146' : '#B33925'}
                        strokeWidth="10"
                        strokeDasharray={314.16}
                        strokeDashoffset={314.16 - (314.16 * scorePercent) / 100}
                        fill="transparent"
                        className="transition-all duration-1000 ease-out"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-4xl font-serif">
                      {correctCount}/{totalQuestions}
                    </span>
                  </div>
                  <div className="grow text-center md:text-left">
                    <h3 className="font-serif text-3xl">
                      {correctCount} out of {totalQuestions}
                    </h3>
                    <p className="mt-2 text-base leading-relaxed">
                      {scorePercent === 100
                        ? `Every answer right. You know ${theme.shortName} well.`
                        : passedBenchmark
                        ? `Well done. You know ${theme.shortName} well.`
                        : 'Go back to the pictures, look again and have another try.'}
                    </p>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-5">
                      {getScoreTier(correctCount, totalQuestions) && (
                        <button
                          onClick={() => setIsCertificateOpen(true)}
                          type="button"
                          className={primaryButton(isDark)}
                        >
                          <CopperSeal size={18} monochrome />
                          <span>See your certificate</span>
                        </button>
                      )}
                      <button onClick={handleResetQuiz} type="button" className={quietButton(isDark)}>
                        Try again
                      </button>
                      <button onClick={() => setShowResults(false)} type="button" className={quietButton(isDark)}>
                        Back to the questions
                      </button>
                      <button onClick={handleCopyMilestone} type="button" className={quietButton(isDark)}>
                        {copiedMilestone ? 'Copied' : 'Copy my score'}
                      </button>
                    </div>
                  </div>
                </div>

                <ol className="list-none p-0 m-0">
                  {tradition.quiz.map((q, qIdx) => {
                    const ans = quizAnswers[qIdx];
                    const isCorrect = ans === q.correctIndex;
                    return (
                      <li key={q.id} className="border-t border-current/15 py-5 last:pb-0">
                        <h4 className="font-serif text-xl leading-snug max-w-3xl">{q.question}</h4>
                        <div className="mt-2.5 flex items-start gap-2.5 text-[15px] leading-relaxed">
                          {isCorrect ? (
                            <CheckCircle size={20} monochrome className={`shrink-0 mt-0.5 ${rightText}`} />
                          ) : (
                            <XCircle size={20} monochrome className={`shrink-0 mt-0.5 ${wrongText}`} />
                          )}
                          <div className="max-w-3xl">
                            <p>
                              {isCorrect ? 'Right: ' : 'You chose: '}
                              {q.options[ans]}
                            </p>
                            {!isCorrect && <p className="font-semibold">Right answer: {q.options[q.correctIndex]}</p>}
                            <p className="mt-1">{q.explanation}</p>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between gap-4">
                  <p className={`text-[15px] font-semibold ${accentText(isDark)}`}>
                    Question {currentQuestionIdx + 1} of {totalQuestions}
                  </p>
                  <div className="flex items-center">
                    {tradition.quiz.map((q, dotIdx) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentQuestionIdx(dotIdx)}
                        aria-label={`Go to question ${dotIdx + 1}`}
                        aria-current={currentQuestionIdx === dotIdx ? 'step' : undefined}
                        className="w-7 h-11 flex items-center justify-center cursor-pointer"
                      >
                        <span
                          className={`block rounded-full transition-all ${
                            currentQuestionIdx === dotIdx ? 'w-3.5 h-3.5' : 'w-2.5 h-2.5'
                          } ${
                            quizAnswers[dotIdx] !== undefined
                              ? quizAnswers[dotIdx] === q.correctIndex
                                ? 'bg-[#4C8A5F]'
                                : 'bg-[#C9553F]'
                              : currentQuestionIdx === dotIdx
                              ? isDark
                                ? 'bg-[#EBB146]'
                                : 'bg-[#B33925]'
                              : 'bg-current/25'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className={`mt-2 ${
                    currentQ.motifCrop ? 'grid lg:grid-cols-[3fr_2fr] gap-x-10 gap-y-6 items-start' : ''
                  }`}
                >
                  <div className="min-w-0">
                    <h3 className="font-serif text-2xl sm:text-3xl leading-snug mb-5 max-w-3xl">{currentQ.question}</h3>
                    <div className="space-y-3">
                      {currentQ.options.map((option, optIdx) => {
                        const isSelected = quizAnswers[currentQuestionIdx] === optIdx;
                        const isAnswered = quizAnswers[currentQuestionIdx] !== undefined;
                        const isCorrect = optIdx === currentQ.correctIndex;
                        let optClass = isDark
                          ? 'bg-[#221F1C] border-[#3A332C] hover:border-[#EBB146]/60'
                          : 'bg-[#F6F0E4] border-[#E2DACD] hover:border-[#B33925]/50';
                        if (isAnswered && isCorrect) {
                          optClass = isDark
                            ? 'bg-[#1F3526] border-[#4C8A5F] text-[#E3F0E6]'
                            : 'bg-[#E4EEDF] border-[#4C8A5F] text-[#1E3D28]';
                        } else if (isAnswered && isSelected) {
                          optClass = isDark
                            ? 'bg-[#40201A] border-[#C9553F] text-[#FBE3DC]'
                            : 'bg-[#F9E1DA] border-[#C9553F] text-[#6E1F12]';
                        } else if (isAnswered) {
                          optClass = isDark ? 'bg-[#221F1C] border-[#2C2621]' : 'bg-[#F6F0E4] border-[#E9E2D5]';
                        }
                        return (
                          <button
                            key={optIdx}
                            onClick={() => handleSelectQuizOption(optIdx)}
                            disabled={isAnswered}
                            type="button"
                            className={`w-full min-h-13 px-5 py-3.5 rounded-xl border text-left text-base leading-snug transition-colors flex items-start justify-between gap-3 cursor-pointer disabled:cursor-default ${optClass}`}
                          >
                            <span>{option}</span>
                            {isAnswered && isCorrect && (
                              <CheckCircle size={20} monochrome aria-label="Right answer" className="shrink-0" />
                            )}
                            {isAnswered && isSelected && !isCorrect && (
                              <XCircle size={20} monochrome aria-label="Wrong answer" className="shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {currentQ.motifCrop && (
                    <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden order-first lg:order-none">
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

                {quizAnswers[currentQuestionIdx] !== undefined && (
                  <p role="status" className="mt-5 text-base leading-relaxed max-w-3xl animate-fade-in">
                    <strong>
                      {quizAnswers[currentQuestionIdx] === currentQ.correctIndex ? 'That’s right.' : 'Not quite.'}
                    </strong>{' '}
                    {currentQ.explanation}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 mt-7">
                  <button
                    onClick={() => setCurrentQuestionIdx(Math.max(0, currentQuestionIdx - 1))}
                    disabled={currentQuestionIdx === 0}
                    type="button"
                    className={quietButton(isDark)}
                  >
                    Back
                  </button>
                  {currentQuestionIdx < totalQuestions - 1 ? (
                    <>
                      <button
                        onClick={() => setCurrentQuestionIdx(currentQuestionIdx + 1)}
                        type="button"
                        className={primaryButton(isDark)}
                      >
                        Next question
                      </button>
                      {answeredCount === totalQuestions && (
                        <button onClick={handleEndQuiz} type="button" className={quietButton(isDark)}>
                          See my score
                        </button>
                      )}
                    </>
                  ) : answeredCount < totalQuestions ? (
                    <button
                      onClick={() => {
                        const firstUnanswered = tradition.quiz.findIndex((_, idx) => quizAnswers[idx] === undefined);
                        if (firstUnanswered !== -1) {
                          setCurrentQuestionIdx(firstUnanswered);
                        }
                      }}
                      type="button"
                      className={primaryButton(isDark)}
                    >
                      Go to the next open question ({answeredCount} of {totalQuestions} done)
                    </button>
                  ) : (
                    <button onClick={handleEndQuiz} type="button" className={primaryButton(isDark)}>
                      See my score
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {onNavigateToLineage && (
          <section
            className={`rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 ${
              isDark ? 'bg-[#1E1B18]' : 'bg-[#F1E9DA]'
            }`}
          >
            <div className="flex items-start gap-4">
              <div className={iconCircle(isDark)}>
                <KalamNib size={22} />
              </div>
              <div>
                <h2 className={`font-serif text-2xl leading-snug ${headingText(isDark)}`}>Tried it yourself?</h2>
                <p className="mt-1 text-[15px] leading-relaxed">
                  Put your picture in the Hall of Living Lineage, next to what other people made.
                </p>
              </div>
            </div>
            <button onClick={onNavigateToLineage} type="button" className={`shrink-0 ${primaryButton(isDark)}`}>
              Go to the Hall
            </button>
          </section>
        )}
      </div>

      {/* Artwork viewer */}
      {selectedArtwork && (
        <div
          className="fixed inset-0 z-[60] overflow-y-auto bg-black/85 p-3 sm:p-6 flex animate-fade-in"
          onClick={() => setSelectedArtwork(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedArtwork.title}
        >
          <div
            className={`relative m-auto w-full max-w-5xl rounded-2xl overflow-hidden shadow-2xl grid lg:grid-cols-[3fr_2fr] ${
              isDark ? 'bg-[#181614] text-[#EDE5D8]' : 'bg-[#FAF6EE] text-[#181513]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedArtwork(null)}
              type="button"
              autoFocus
              className={`absolute top-3 right-3 z-10 w-11 h-11 rounded-full flex items-center justify-center shadow-lg cursor-pointer ${
                isDark ? 'bg-[#2C2621] hover:bg-[#3A332C]' : 'bg-white hover:bg-[#EAE2D4]'
              }`}
              aria-label="Close"
            >
              <CloseX size={20} />
            </button>
            <img
              src={selectedArtwork.imageUrl}
              alt={selectedArtwork.title}
              className="w-full h-full max-h-[56dvh] lg:max-h-[84dvh] object-contain bg-[#0D0C0B]"
            />
            <div className="p-6 sm:p-8 lg:pt-16">
              <h3 className="font-serif text-3xl leading-tight">{selectedArtwork.title}</h3>
              <p className={`mt-1.5 text-[15px] font-semibold ${accentText(isDark)}`}>{selectedArtwork.periodOrStyle}</p>
              <p className="mt-4 text-base leading-relaxed">{selectedArtwork.description}</p>
              <p className="mt-3 text-[15px]">{selectedArtwork.medium}</p>
              <div className="flex gap-2.5 mt-5" role="img" aria-label="The main colours in this picture">
                {selectedArtwork.palette.map((hex, i) => (
                  <span
                    key={i}
                    className="w-9 h-9 rounded-full border border-current/15"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              {artworkCredit && (
                <p className="mt-6 text-sm">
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
