import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Moon,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Sun,
  Utensils,
  Volume2,
} from 'lucide-react';
import { useSmriti } from '../../../context/SmritiContext';
import type { MedicineRoutineTime } from '../../../types/smriticare';
import { SafeAvatar } from '../../common/SafeAvatar';

interface MedicineMatchGameProps {
  onBack: () => void;
}

const FALLBACK_PURPOSES = [
  'For Blood Pressure',
  'For Blood Sugar',
  'For Vitamin & Bone Strength',
  'For Joint & Knee Comfort',
  'For Heart & Circulation',
];

export function MedicineMatchGame({ onBack }: MedicineMatchGameProps) {
  const { state, t, recordGameSession } = useSmriti();
  const medicines = state.medicines;

  const [medIdx, setMedIdx] = useState(0);
  const [round, setRound] = useState<1 | 2>(1);
  const [selectedPurpose, setSelectedPurpose] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<MedicineRoutineTime | null>(null);
  const [firstTryHits, setFirstTryHits] = useState(0);
  const [finished, setFinished] = useState(false);

  const startRef = useRef<number>(Date.now());
  const currentMed = medicines[medIdx];

  const purposeOptions = useMemo(() => {
    if (!currentMed) return [];
    const otherPurposes = medicines
      .filter((m) => m.id !== currentMed.id)
      .map((m) => m.purpose);
    const distractors = Array.from(
      new Set([...otherPurposes, ...FALLBACK_PURPOSES].filter((p) => p !== currentMed.purpose))
    ).slice(0, 2);

    const combined = [currentMed.purpose, ...distractors];
    return combined.sort((a, b) => {
      const scoreA = (a.length * 11 + medIdx * 5) % 17;
      const scoreB = (b.length * 11 + medIdx * 5) % 17;
      return scoreA - scoreB;
    });
  }, [currentMed, medicines, medIdx]);

  const timeOptions: Array<{
    key: MedicineRoutineTime;
    label: string;
    icon: typeof Sun;
  }> = [
    { key: 'morning', label: t.medicineMorning, icon: Sun },
    { key: 'afternoon', label: t.medicineAfternoon, icon: Utensils },
    { key: 'night', label: t.medicineNight, icon: Moon },
  ];

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = state.language === 'hi' ? 'hi-IN' : state.language === 'te' ? 'te-IN' : 'en-IN';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const getTimeLabel = (timeKey: MedicineRoutineTime) => {
    if (timeKey === 'morning') return t.medicineMorning;
    if (timeKey === 'afternoon') return t.medicineAfternoon;
    return t.medicineNight;
  };

  const handlePurposePick = (purpose: string) => {
    if (!currentMed || selectedPurpose === currentMed.purpose) return;
    if (selectedPurpose === null && purpose === currentMed.purpose) {
      setFirstTryHits((prev) => prev + 1);
    }
    setSelectedPurpose(purpose);
  };

  const handleTimePick = (timeKey: MedicineRoutineTime) => {
    if (!currentMed || selectedTime === currentMed.routineTime) return;
    if (selectedTime === null && timeKey === currentMed.routineTime) {
      setFirstTryHits((prev) => prev + 1);
    }
    setSelectedTime(timeKey);
  };

  const advanceToRound2 = () => {
    setRound(2);
    setSelectedTime(null);
  };

  const advanceToNextMed = () => {
    if (medIdx + 1 >= medicines.length) {
      const totalPrompts = Math.max(1, medicines.length * 2);
      const elapsedSec = Math.max(4, (Date.now() - startRef.current) / 1000);
      const avgSec = Number((elapsedSec / totalPrompts).toFixed(1));
      const accuracy = Math.round((firstTryHits / totalPrompts) * 100);
      recordGameSession(avgSec, accuracy);
      setFinished(true);
    } else {
      setMedIdx((prev) => prev + 1);
      setRound(1);
      setSelectedPurpose(null);
      setSelectedTime(null);
    }
  };

  const restartGame = () => {
    setMedIdx(0);
    setRound(1);
    setSelectedPurpose(null);
    setSelectedTime(null);
    setFirstTryHits(0);
    setFinished(false);
    startRef.current = Date.now();
  };

  if (medicines.length === 0) {
    return (
      <div className="space-y-6 pb-24 lg:pb-12">
        <div className="bg-[#FDF4E7] border-2 border-[#B45309] rounded-2xl p-5 flex items-center gap-4 text-[#14212E]">
          <ShieldAlert className="w-8 h-8 text-[#B45309] shrink-0" />
          <p className="text-lg sm:text-xl font-bold">{t.medicineSafetyBanner}</p>
        </div>

        <div className="bg-white border border-[#E2D9C8] rounded-3xl p-8 text-center space-y-5">
          <p className="text-xl text-[#43505E]">
            No medicine entries have been added yet in the Caregiver Portal.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="min-h-[56px] px-7 py-3 rounded-2xl bg-[#0F5C5C] text-white text-lg font-semibold"
          >
            {t.backToGames}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-24 lg:pb-12">
      {/* Top Return Action */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[52px] px-5 py-3 rounded-2xl bg-white border border-[#D7CBB7] hover:bg-[#F7F3EC] text-lg font-semibold text-[#14212E] flex items-center gap-2"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>{t.backToGames}</span>
        </button>

        {!finished && (
          <div className="text-lg font-semibold text-[#0F5C5C] tabular-nums">
            Medicine {medIdx + 1} of {medicines.length} · Round {round} of 2
          </div>
        )}
      </div>

      {/* Mandatory High-Contrast Safety Banner */}
      <div
        role="note"
        className="bg-[#FDF4E7] border-2 border-[#B45309] rounded-2xl p-4 sm:p-5 flex items-start sm:items-center gap-4 text-[#14212E]"
      >
        <ShieldAlert className="w-8 h-8 text-[#B45309] shrink-0 mt-0.5 sm:mt-0" />
        <div>
          <p className="text-lg sm:text-xl font-bold text-[#92400E]">{t.medicineSafetyBanner}</p>
          <p className="text-base text-[#43505E]">
            Always check your daily pillbox or ask your family before taking any tablet.
          </p>
        </div>
      </div>

      {finished ? (
        <div className="bg-white border border-[#E2D9C8] rounded-3xl p-8 sm:p-10 text-center space-y-6">
          <Sparkles className="w-14 h-14 text-[#0F5C5C] mx-auto" />
          <h2 className="text-3xl font-bold text-[#14212E]">
            Wonderful Medicine Routine Practice!
          </h2>
          <p className="text-xl text-[#43505E] max-w-2xl mx-auto">
            You calmly reviewed {medicines.length} medicine strips and their daily times with zero
            rush.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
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
      ) : currentMed ? (
        <div className="bg-white border border-[#E2D9C8] rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex flex-col items-center gap-3 shrink-0">
              <SafeAvatar
                src={currentMed.photoUrl}
                alt={currentMed.name}
                name={currentMed.name}
                className="w-56 h-56 sm:w-64 sm:h-64 rounded-3xl border border-[#E2D9C8]"
              />
              <span className="text-lg font-bold text-[#14212E] text-center">
                {currentMed.name}
              </span>
            </div>

            <div className="flex-1 w-full space-y-6">
              {round === 1 ? (
                <>
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-base font-semibold text-[#0F5C5C]">
                        Round 1 · Match to Purpose
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-bold text-[#14212E]">
                        What does this medicine help with?
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(`What does ${currentMed.name} help with?`)
                      }
                      className="inline-flex items-center gap-1.5 text-base font-semibold text-[#0F5C5C] hover:underline shrink-0"
                    >
                      <Volume2 className="w-5 h-5" />
                      <span>Listen</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {purposeOptions.map((purpose) => {
                      const isCorrectPick =
                        selectedPurpose === purpose && purpose === currentMed.purpose;
                      const isGentleHint =
                        selectedPurpose === purpose && purpose !== currentMed.purpose;

                      return (
                        <button
                          key={purpose}
                          type="button"
                          onClick={() => handlePurposePick(purpose)}
                          className={`w-full min-h-[72px] px-6 py-4 rounded-2xl border-2 text-left text-xl font-semibold flex items-center justify-between gap-4 transition-colors ${
                            isCorrectPick
                              ? 'bg-[#E8F3F1] border-[#0F5C5C] text-[#0F5C5C]'
                              : isGentleHint
                                ? 'bg-[#FDF4E7] border-[#D97706] text-[#92400E]'
                                : 'bg-[#FAF7F2] border-[#E2D9C8] text-[#14212E] hover:border-[#0F5C5C]'
                          }`}
                        >
                          <span>{purpose}</span>
                          {isCorrectPick && <CheckCircle2 className="w-7 h-7 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {selectedPurpose === currentMed.purpose && (
                    <div className="bg-[#E8F3F1] border border-[#B7D7D2] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                      <p className="text-xl font-semibold text-[#0F5C5C]">
                        Yes! {currentMed.name} is {currentMed.purpose.toLowerCase()}.
                      </p>
                      <button
                        type="button"
                        onClick={advanceToRound2}
                        className="min-h-[56px] px-7 py-3 rounded-2xl bg-[#0F5C5C] text-white text-xl font-semibold"
                      >
                        Next: Match Time →
                      </button>
                    </div>
                  )}

                  {selectedPurpose && selectedPurpose !== currentMed.purpose && (
                    <div className="bg-[#FDF4E7] border border-[#F3D8B3] rounded-2xl p-5 text-lg text-[#92400E]">
                      Good try! Look calmly at the pack — this one is{' '}
                      <span className="font-bold">{currentMed.purpose}</span>. Tap it above to
                      continue.
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-base font-semibold text-[#0F5C5C]">
                        Round 2 · Match to Time
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-bold text-[#14212E]">
                        When do we usually take this?
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(`When do we usually take ${currentMed.name}?`)
                      }
                      className="inline-flex items-center gap-1.5 text-base font-semibold text-[#0F5C5C] hover:underline shrink-0"
                    >
                      <Volume2 className="w-5 h-5" />
                      <span>Listen</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {timeOptions.map((opt) => {
                      const IconComp = opt.icon;
                      const isCorrectPick =
                        selectedTime === opt.key && opt.key === currentMed.routineTime;
                      const isGentleHint =
                        selectedTime === opt.key && opt.key !== currentMed.routineTime;

                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => handleTimePick(opt.key)}
                          className={`min-h-[144px] p-5 rounded-2xl border-2 flex flex-col items-center justify-center text-center gap-3 transition-colors ${
                            isCorrectPick
                              ? 'bg-[#E8F3F1] border-[#0F5C5C] text-[#0F5C5C]'
                              : isGentleHint
                                ? 'bg-[#FDF4E7] border-[#D97706] text-[#92400E]'
                                : 'bg-[#FAF7F2] border-[#E2D9C8] text-[#14212E] hover:border-[#0F5C5C]'
                          }`}
                        >
                          <IconComp className="w-11 h-11 shrink-0" />
                          <span className="text-lg font-bold leading-snug">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedTime === currentMed.routineTime && (
                    <div className="bg-[#E8F3F1] border border-[#B7D7D2] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                      <p className="text-xl font-semibold text-[#0F5C5C]">
                        Wonderful! We take {currentMed.name} at{' '}
                        {getTimeLabel(currentMed.routineTime)}.
                      </p>
                      <button
                        type="button"
                        onClick={advanceToNextMed}
                        className="min-h-[56px] px-7 py-3 rounded-2xl bg-[#0F5C5C] text-white text-xl font-semibold"
                      >
                        {medIdx + 1 >= medicines.length ? 'Finish Practice' : 'Next Medicine'}
                      </button>
                    </div>
                  )}

                  {selectedTime && selectedTime !== currentMed.routineTime && (
                    <div className="bg-[#FDF4E7] border border-[#F3D8B3] rounded-2xl p-5 text-lg text-[#92400E]">
                      Good try! Gently remember: {currentMed.name} is for{' '}
                      <span className="font-bold">{getTimeLabel(currentMed.routineTime)}</span>. Tap
                      that card to continue.
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
