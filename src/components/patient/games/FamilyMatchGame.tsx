import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Heart, RotateCcw, Sparkles } from 'lucide-react';
import { useSmriti } from '../../../context/SmritiContext';
import { SafeAvatar } from '../../common/SafeAvatar';

interface FamilyMatchGameProps {
  onBack: () => void;
}

interface FlipCard {
  uid: string;
  memberId: string;
  type: 'photo' | 'label';
  name: string;
  relationship: string;
  photoUrl: string;
  flipped: boolean;
  matched: boolean;
}

export function FamilyMatchGame({ onBack }: FamilyMatchGameProps) {
  const { state, t, recordGameSession } = useSmriti();
  const [subMode, setSubMode] = useState<'who' | 'pairs'>('who');

  // "Who is this?" State
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [whoFinished, setWhoFinished] = useState(false);
  const startTimeRef = useRef<number>(Date.now());

  const members = state.familyMembers;

  // Prepare "Who is this?" options
  const currentMember = members[questionIdx % Math.max(1, members.length)];
  const options = useMemo(() => {
    if (!currentMember) return [];
    const others = members.filter((m) => m.id !== currentMember.id).slice(0, 2);
    const combined = [currentMember, ...others];
    return combined.sort((a, b) => a.name.localeCompare(b.name));
  }, [currentMember, members]);

  // Memory Pair Flip State
  const buildDeck = (): FlipCard[] => {
    const subset = members.slice(0, 4);
    const cards: FlipCard[] = [];
    subset.forEach((m) => {
      cards.push({
        uid: `${m.id}-photo`,
        memberId: m.id,
        type: 'photo',
        name: m.name,
        relationship: m.relationship,
        photoUrl: m.photoUrl,
        flipped: false,
        matched: false,
      });
      cards.push({
        uid: `${m.id}-label`,
        memberId: m.id,
        type: 'label',
        name: m.name,
        relationship: m.relationship,
        photoUrl: m.photoUrl,
        flipped: false,
        matched: false,
      });
    });
    return cards.sort((a, b) => a.uid.length * 7 - b.uid.length * 5 + a.name.localeCompare(b.name));
  };

  const [deck, setDeck] = useState<FlipCard[]>(buildDeck);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [pairsLocked, setPairsLocked] = useState(false);

  const allPairsMatched = deck.length > 0 && deck.every((c) => c.matched);

  const handleWhoSelect = (memberId: string) => {
    if (!currentMember || selectedId === currentMember.id) return;
    if (selectedId === null && memberId === currentMember.id) {
      setFirstTryCorrect((prev) => prev + 1);
    }
    setSelectedId(memberId);
  };

  const handleNextWho = () => {
    if (questionIdx + 1 >= members.length) {
      const elapsedSec = Math.max(3, (Date.now() - startTimeRef.current) / 1000);
      const avgPerQ = Number((elapsedSec / Math.max(1, members.length)).toFixed(1));
      const accuracy = Math.round((firstTryCorrect / Math.max(1, members.length)) * 100);
      recordGameSession(avgPerQ, accuracy);
      setWhoFinished(true);
    } else {
      setQuestionIdx((prev) => prev + 1);
      setSelectedId(null);
    }
  };

  const resetWho = () => {
    setQuestionIdx(0);
    setSelectedId(null);
    setFirstTryCorrect(0);
    setWhoFinished(false);
    startTimeRef.current = Date.now();
  };

  const handleCardTap = (index: number) => {
    if (pairsLocked) return;
    const card = deck[index];
    if (card.flipped || card.matched) return;

    const updated = deck.map((c, idx) => (idx === index ? { ...c, flipped: true } : c));
    setDeck(updated);

    const nextPicked = [...pickedIndices, index];
    setPickedIndices(nextPicked);

    if (nextPicked.length === 2) {
      setPairsLocked(true);
      const [firstIdx, secondIdx] = nextPicked;
      const firstCard = updated[firstIdx];
      const secondCard = updated[secondIdx];

      if (firstCard.memberId === secondCard.memberId) {
        window.setTimeout(() => {
          setDeck((prev) => {
            const nextDeck = prev.map((c, idx) =>
              idx === firstIdx || idx === secondIdx ? { ...c, matched: true } : c
            );
            if (nextDeck.every((c) => c.matched)) {
              const elapsedSec = Math.max(5, (Date.now() - startTimeRef.current) / 1000);
              recordGameSession(Number((elapsedSec / 4).toFixed(1)), 92);
            }
            return nextDeck;
          });
          setPickedIndices([]);
          setPairsLocked(false);
        }, 450);
      } else {
        window.setTimeout(() => {
          setDeck((prev) =>
            prev.map((c, idx) =>
              idx === firstIdx || idx === secondIdx ? { ...c, flipped: false } : c
            )
          );
          setPickedIndices([]);
          setPairsLocked(false);
        }, 1100);
      }
    }
  };

  const resetPairs = () => {
    setDeck(buildDeck());
    setPickedIndices([]);
    setPairsLocked(false);
    startTimeRef.current = Date.now();
  };

  if (members.length === 0) {
    return (
      <div className="bg-white border border-[#E2D9C8] rounded-3xl p-8 text-center space-y-4">
        <p className="text-xl text-[#43505E]">
          Please add family members in the Caregiver Memory Vault first.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="min-h-[56px] px-6 py-3 rounded-2xl bg-[#0F5C5C] text-white text-lg font-semibold"
        >
          {t.backToGames}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24 lg:pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[52px] px-5 py-3 rounded-2xl bg-white border border-[#D7CBB7] hover:bg-[#F7F3EC] text-lg font-semibold text-[#14212E] flex items-center gap-2"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>{t.backToGames}</span>
        </button>

        <div className="flex items-center gap-1.5 p-1.5 bg-[#EFE7DA] rounded-2xl">
          <button
            type="button"
            onClick={() => {
              setSubMode('who');
              resetWho();
            }}
            className={`min-h-[48px] px-5 py-2 rounded-xl text-lg font-semibold transition-colors ${
              subMode === 'who' ? 'bg-white text-[#0F5C5C] shadow-sm' : 'text-[#43505E]'
            }`}
          >
            Who Is This?
          </button>
          <button
            type="button"
            onClick={() => {
              setSubMode('pairs');
              resetPairs();
            }}
            className={`min-h-[48px] px-5 py-2 rounded-xl text-lg font-semibold transition-colors ${
              subMode === 'pairs' ? 'bg-white text-[#0F5C5C] shadow-sm' : 'text-[#43505E]'
            }`}
          >
            Memory Pair Flip
          </button>
        </div>
      </div>

      {subMode === 'who' ? (
        whoFinished ? (
          <div className="bg-white border border-[#E2D9C8] rounded-3xl p-8 sm:p-10 text-center space-y-6">
            <Heart className="w-16 h-16 text-[#0F5C5C] mx-auto" />
            <h2 className="text-3xl font-bold text-[#14212E]">Wonderful Family Moment!</h2>
            <p className="text-xl text-[#43505E]">
              You spent time remembering all {members.length} loved ones in your family vault.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={resetWho}
                className="min-h-[58px] px-7 py-3 rounded-2xl bg-[#0F5C5C] text-white text-xl font-semibold flex items-center gap-2"
              >
                <RotateCcw className="w-5 h-5" />
                <span>Play Again</span>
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
        ) : (
          <div className="bg-white border border-[#E2D9C8] rounded-3xl p-6 sm:p-10 space-y-8">
            <div className="flex items-center justify-between text-lg text-[#43505E]">
              <span>
                Family Photo {questionIdx + 1} of {members.length}
              </span>
              <span>Take your time</span>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-8">
              <SafeAvatar
                src={currentMember.photoUrl}
                alt="Family portrait"
                name={currentMember.name}
                className="w-56 h-56 sm:w-64 sm:h-64 rounded-3xl border border-[#E2D9C8]"
              />

              <div className="flex-1 w-full space-y-4">
                <h2 className="text-2xl sm:text-3xl font-bold text-[#14212E]">
                  Who is smiling in this photograph?
                </h2>

                <div className="space-y-3">
                  {options.map((opt) => {
                    const isCorrectPick = selectedId === opt.id && opt.id === currentMember.id;
                    const isGentleHint = selectedId === opt.id && opt.id !== currentMember.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleWhoSelect(opt.id)}
                        className={`w-full min-h-[64px] px-6 py-4 rounded-2xl border-2 text-left text-xl font-semibold flex items-center justify-between gap-4 transition-colors ${
                          isCorrectPick
                            ? 'bg-[#E8F3F1] border-[#0F5C5C] text-[#0F5C5C]'
                            : isGentleHint
                              ? 'bg-[#FDF4E7] border-[#D97706] text-[#92400E]'
                              : 'bg-[#FAF7F2] border-[#E2D9C8] text-[#14212E] hover:border-[#0F5C5C]'
                        }`}
                      >
                        <span>
                          {opt.name} — {opt.relationship}
                        </span>
                        {isCorrectPick && <CheckCircle2 className="w-7 h-7 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {selectedId === currentMember.id && (
                  <div className="bg-[#E8F3F1] border border-[#B7D7D2] rounded-2xl p-5 space-y-4">
                    <p className="text-xl font-semibold text-[#0F5C5C]">
                      Yes! That is {currentMember.name}, your {currentMember.relationship.toLowerCase()}.
                    </p>
                    <p className="text-lg text-[#14212E] leading-relaxed">
                      {currentMember.memoryNote}
                    </p>
                    <button
                      type="button"
                      onClick={handleNextWho}
                      className="min-h-[56px] px-7 py-3 rounded-2xl bg-[#0F5C5C] text-white text-xl font-semibold"
                    >
                      {questionIdx + 1 >= members.length ? 'Finish Round' : 'Next Family Photo'}
                    </button>
                  </div>
                )}

                {selectedId && selectedId !== currentMember.id && (
                  <div className="bg-[#FDF4E7] border border-[#F3D8B3] rounded-2xl p-5 text-lg text-[#92400E]">
                    That is a lovely guess! Take another relaxed look — remember:{' '}
                    <span className="font-semibold">{currentMember.memoryNote}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      ) : (
        <div className="bg-white border border-[#E2D9C8] rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[#14212E]">Match Each Photo to Their Name</h2>
              <p className="text-lg text-[#43505E]">Tap any two cards to flip them gently.</p>
            </div>
            <button
              type="button"
              onClick={resetPairs}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D7CBB7] text-lg font-semibold flex items-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Shuffle Cards</span>
            </button>
          </div>

          {allPairsMatched && (
            <div className="bg-[#E8F3F1] border border-[#B7D7D2] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-xl font-bold text-[#0F5C5C]">
                <Sparkles className="w-7 h-7" />
                <span>Every family pair matched! Wonderful job.</span>
              </div>
              <button
                type="button"
                onClick={resetPairs}
                className="min-h-[52px] px-6 py-2.5 rounded-xl bg-[#0F5C5C] text-white text-lg font-semibold"
              >
                Play Again
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {deck.map((card, idx) => {
              const isRevealed = card.flipped || card.matched;
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleCardTap(idx)}
                  className={`min-h-[168px] rounded-2xl border-2 p-4 flex flex-col items-center justify-center text-center transition-transform active:scale-[0.98] ${
                    card.matched
                      ? 'bg-[#E8F3F1] border-[#0F5C5C]'
                      : isRevealed
                        ? 'bg-white border-[#0F5C5C]'
                        : 'bg-[#FAF7F2] border-[#D7CBB7] hover:border-[#0F5C5C]'
                  }`}
                >
                  {isRevealed ? (
                    card.type === 'photo' ? (
                      <SafeAvatar
                        src={card.photoUrl}
                        alt={card.name}
                        name={card.name}
                        className="w-28 h-28 rounded-xl"
                      />
                    ) : (
                      <div className="space-y-1">
                        <div className="text-xl font-bold text-[#14212E]">{card.name}</div>
                        <div className="text-base font-medium text-[#0F5C5C]">
                          {card.relationship}
                        </div>
                      </div>
                    )
                  ) : (
                    <div className="space-y-2 text-[#0F5C5C]">
                      <Heart className="w-9 h-9 mx-auto opacity-75" />
                      <span className="text-base font-semibold">Tap to Reveal</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
