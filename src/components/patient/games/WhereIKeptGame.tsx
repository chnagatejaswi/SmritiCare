import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Flame,
  Footprints,
  Glasses,
  KeyRound,
  MapPin,
  Pill,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useSmriti } from '../../../context/SmritiContext';

interface WhereIKeptGameProps {
  onBack: () => void;
}

const FALLBACK_DISTRACTOR_SPOTS = [
  'Inside the hallway shoe cabinet top shelf.',
  'On the balcony railing beside the potted tulsi plant.',
  'Inside the living room bookshelf behind the photo frames.',
  'On the washing machine counter in the utility area.',
];

function getItemIcon(itemName: string) {
  const lower = itemName.toLowerCase();
  if (lower.includes('glass') || lower.includes('spectacle')) {
    return <Glasses className="w-12 h-12 text-[#0F5C5C]" />;
  }
  if (lower.includes('key')) {
    return <KeyRound className="w-12 h-12 text-[#0F5C5C]" />;
  }
  if (lower.includes('lighter') || lower.includes('match')) {
    return <Flame className="w-12 h-12 text-[#0F5C5C]" />;
  }
  if (lower.includes('pill') || lower.includes('medicine') || lower.includes('tablet')) {
    return <Pill className="w-12 h-12 text-[#0F5C5C]" />;
  }
  if (lower.includes('stick') || lower.includes('cane') || lower.includes('slipper')) {
    return <Footprints className="w-12 h-12 text-[#0F5C5C]" />;
  }
  return <MapPin className="w-12 h-12 text-[#0F5C5C]" />;
}

export function WhereIKeptGame({ onBack }: WhereIKeptGameProps) {
  const { state, t, recordGameSession } = useSmriti();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedLoc, setSelectedLoc] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [showNotebook, setShowNotebook] = useState(false);

  const startRef = useRef<number>(Date.now());
  const items = state.itemLocations;
  const currentItem = items[currentIdx];

  const locationOptions = useMemo(() => {
    if (!currentItem) return [];
    const otherSavedLocations = items
      .filter((i) => i.id !== currentItem.id)
      .map((i) => i.location);

    const distractorPool = [...otherSavedLocations, ...FALLBACK_DISTRACTOR_SPOTS].filter(
      (loc) => loc !== currentItem.location
    );

    const uniqueDistractors = Array.from(new Set(distractorPool)).slice(0, 2);
    const combined = [currentItem.location, ...uniqueDistractors];

    // Deterministic gentle shuffle per question index so order varies naturally
    return combined.sort((a, b) => {
      const scoreA = (a.length * 13 + currentIdx * 7) % 19;
      const scoreB = (b.length * 13 + currentIdx * 7) % 19;
      return scoreA - scoreB;
    });
  }, [currentItem, items, currentIdx]);

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = state.language === 'hi' ? 'hi-IN' : state.language === 'te' ? 'te-IN' : 'en-IN';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const handleSelectOption = (loc: string) => {
    if (selectedLoc !== null || !currentItem) return;
    setSelectedLoc(loc);
    if (loc === currentItem.location) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= items.length) {
      const elapsedSec = Math.max(4, (Date.now() - startRef.current) / 1000);
      const avgSec = Number((elapsedSec / Math.max(1, items.length)).toFixed(1));
      const acc = Math.round((correctCount / Math.max(1, items.length)) * 100);
      recordGameSession(avgSec, acc);
      setFinished(true);
    } else {
      setCurrentIdx((prev) => prev + 1);
      setSelectedLoc(null);
    }
  };

  const restartGame = () => {
    setCurrentIdx(0);
    setSelectedLoc(null);
    setCorrectCount(0);
    setFinished(false);
    startRef.current = Date.now();
  };

  if (items.length === 0) {
    return (
      <div className="bg-white border border-[#E2D9C8] rounded-3xl p-8 text-center space-y-5">
        <MapPin className="w-12 h-12 text-[#0F5C5C] mx-auto" />
        <h2 className="text-2xl font-bold text-[#14212E]">No Items Logged Yet</h2>
        <p className="text-lg text-[#43505E]">
          Ask your caregiver to add items like Reading Glasses, House Keys, or Kitchen Lighter in
          the Routine & Item Logger.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="min-h-[56px] px-7 py-3 rounded-2xl bg-[#0F5C5C] text-white text-lg font-semibold"
        >
          {t.backToGames}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24 lg:pb-12">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[52px] px-5 py-3 rounded-2xl bg-white border border-[#D7CBB7] hover:bg-[#F7F3EC] text-lg font-semibold text-[#14212E] flex items-center gap-2"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>{t.backToGames}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowNotebook((prev) => !prev)}
          className="min-h-[52px] px-5 py-3 rounded-2xl bg-white border border-[#D7CBB7] hover:bg-[#F7F3EC] text-lg font-semibold text-[#0F5C5C] flex items-center gap-2"
        >
          <BookOpen className="w-5 h-5" />
          <span>{showNotebook ? 'Hide Saved Spots' : 'View All Saved Spots'}</span>
        </button>
      </div>

      {/* Optional Quick-Check Caregiver Item Notebook */}
      {showNotebook && (
        <div className="bg-[#FAF7F2] border border-[#D7CBB7] rounded-3xl p-6 space-y-4">
          <h3 className="text-xl font-bold text-[#14212E]">
            Caregiver’s Saved Item Locations
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {items.map((entry) => (
              <div
                key={entry.id}
                className="bg-white border border-[#E2D9C8] rounded-2xl p-4 flex items-start gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-[#E8F3F1] flex items-center justify-center shrink-0">
                  {getItemIcon(entry.item)}
                </div>
                <div>
                  <div className="text-lg font-bold text-[#14212E]">{entry.item}</div>
                  <p className="text-base text-[#43505E]">{entry.location}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {finished ? (
        <div className="bg-white border border-[#E2D9C8] rounded-3xl p-8 sm:p-10 text-center space-y-6">
          <Sparkles className="w-14 h-14 text-[#0F5C5C] mx-auto" />
          <h2 className="text-3xl font-bold text-[#14212E]">
            Great Practice Remembering Your Daily Spots!
          </h2>
          <p className="text-xl text-[#43505E] max-w-2xl mx-auto">
            Remember, whenever you can’t find something, you can always ask Saathi or check this
            notebook anytime.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-3xl mx-auto text-left pt-2">
            {items.map((entry) => (
              <div
                key={entry.id}
                className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-4 space-y-1"
              >
                <div className="text-lg font-bold text-[#0F5C5C]">{entry.item}</div>
                <div className="text-base text-[#14212E]">{entry.location}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-4 pt-3">
            <button
              type="button"
              onClick={restartGame}
              className="min-h-[58px] px-7 py-3 rounded-2xl bg-[#0F5C5C] text-white text-xl font-semibold flex items-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Practice Again</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="min-h-[58px] px-7 py-3 rounded-2xl bg-[#FAF7F2] border border-[#D7CBB7] text-[#14212E] text-xl font-semibold"
            >
              {t.backToGames}
            </button>
          </div>
        </div>
      ) : currentItem ? (
        <div className="bg-white border border-[#E2D9C8] rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3 text-lg text-[#43505E]">
            <span className="font-semibold text-[#0F5C5C]">{t.gameWhereKeptTitle}</span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  speakText(
                    `Where do we usually keep your ${currentItem.item}?`
                  )
                }
                className="inline-flex items-center gap-2 text-base font-semibold text-[#0F5C5C] hover:underline"
              >
                <Volume2 className="w-5 h-5" />
                <span>Read Aloud</span>
              </button>
              <span className="tabular-nums">
                Item {currentIdx + 1} of {items.length}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-6">
            <div className="w-24 h-24 rounded-2xl bg-[#E8F3F1] border border-[#C6DDD9] flex items-center justify-center shrink-0">
              {getItemIcon(currentItem.item)}
            </div>
            <div className="space-y-1 text-center sm:text-left">
              <p className="text-lg font-medium text-[#43505E]">
                Where do we usually keep your
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#14212E]">
                {currentItem.item}?
              </h2>
            </div>
          </div>

          <div className="space-y-4">
            {locationOptions.map((loc, idx) => {
              const isSelected = selectedLoc === loc;
              const isCorrect = loc === currentItem.location;
              const showResult = selectedLoc !== null;

              let styleClass =
                'bg-[#FAF7F2] border-[#E2D9C8] text-[#14212E] hover:border-[#0F5C5C]';
              if (showResult && isCorrect) {
                styleClass = 'bg-[#E8F3F1] border-[#0F5C5C] text-[#0F5C5C]';
              } else if (showResult && isSelected && !isCorrect) {
                styleClass = 'bg-[#FDF4E7] border-[#D97706] text-[#92400E]';
              }

              return (
                <button
                  key={`${currentItem.id}-loc-${idx}`}
                  type="button"
                  onClick={() => handleSelectOption(loc)}
                  disabled={selectedLoc !== null}
                  className={`w-full min-h-[72px] px-6 py-4 rounded-2xl border-2 text-left text-xl font-semibold flex items-center justify-between gap-4 transition-colors ${styleClass}`}
                >
                  <span>{loc}</span>
                  {showResult && isCorrect && <CheckCircle2 className="w-7 h-7 shrink-0" />}
                </button>
              );
            })}
          </div>

          {selectedLoc !== null && (
            <div className="bg-[#E8F3F1] border border-[#B7D7D2] rounded-2xl p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <p className="text-xl font-semibold text-[#0F5C5C]">
                  {selectedLoc === currentItem.location
                    ? `Yes! Your ${currentItem.item} is right there.`
                    : `Good try! Let’s remember together — your ${currentItem.item} is kept here:`}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    speakText(`Your ${currentItem.item} is kept at ${currentItem.location}`)
                  }
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F5C5C] hover:underline shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Listen</span>
                </button>
              </div>
              <p className="text-lg font-medium text-[#14212E]">{currentItem.location}</p>
              <button
                type="button"
                onClick={handleNext}
                className="min-h-[56px] px-7 py-3 rounded-2xl bg-[#0F5C5C] text-white text-xl font-semibold"
              >
                {currentIdx + 1 >= items.length ? 'Finish Practice' : 'Next Item'}
              </button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
