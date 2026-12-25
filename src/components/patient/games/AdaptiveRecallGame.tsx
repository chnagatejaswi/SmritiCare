import { useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { useSmriti } from '../../../context/SmritiContext';

interface RecallItem {
  id: string;
  en: string;
  hi: string;
  te: string;
  symbol: string;
}

const RECALL_BANK: RecallItem[] = [
  { id: 'lotus', en: 'Lotus', hi: 'कमल', te: 'తామర పువ్వు', symbol: '🪷' },
  { id: 'chai', en: 'Masala Chai', hi: 'चाय', te: 'మసాలా చాయ్', symbol: '☕' },
  { id: 'mango', en: 'Mango', hi: 'आम', te: 'మామిడి పండు', symbol: '🥭' },
  { id: 'tabla', en: 'Tabla', hi: 'तबला', te: 'తబలా', symbol: '🥁' },
  { id: 'diya', en: 'Diya Lamp', hi: 'दीया', te: 'దీపం', symbol: '🪔' },
  { id: 'jasmine', en: 'Jasmine', hi: 'चमेली', te: 'మల్లెపూవు', symbol: '🌼' },
  { id: 'sitar', en: 'Sitar', hi: 'सितार', te: 'సితార్', symbol: '🎶' },
  { id: 'rain', en: 'Monsoon Rain', hi: 'बारिश', te: 'వర్షం', symbol: '🌧️' },
];

interface AdaptiveRecallGameProps {
  onBack: () => void;
}

export function AdaptiveRecallGame({ onBack }: AdaptiveRecallGameProps) {
  const { state, t, recordGameSession } = useSmriti();
  const [level, setLevel] = useState<number>(state.ddaLevel || 2);
  const [phase, setPhase] = useState<'study' | 'recall' | 'summary'>('study');
  const [roundSeed, setRoundSeed] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [ddaMessage, setDdaMessage] = useState<string>('');
  const recallStartRef = useRef<number>(Date.now());

  const targetCount = level === 1 ? 2 : level === 2 ? 3 : 4;
  const poolCount = level === 1 ? 4 : level === 2 ? 6 : 8;

  const { targetItems, poolItems } = useMemo(() => {
    const shifted = [
      ...RECALL_BANK.slice(roundSeed % RECALL_BANK.length),
      ...RECALL_BANK.slice(0, roundSeed % RECALL_BANK.length),
    ];
    const targets = shifted.slice(0, targetCount);
    const pool = shifted
      .slice(0, poolCount)
      .sort((a, b) => ((a.id.charCodeAt(0) + roundSeed) % 7) - ((b.id.charCodeAt(0) + roundSeed) % 7));
    return { targetItems: targets, poolItems: pool };
  }, [targetCount, poolCount, roundSeed]);

  const getLabel = (item: RecallItem) => {
    if (state.language === 'hi') return item.hi;
    if (state.language === 'te') return item.te;
    return item.en;
  };

  const beginRecall = () => {
    setSelectedIds([]);
    recallStartRef.current = Date.now();
    setPhase('recall');
  };

  const togglePick = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const checkRecall = () => {
    const elapsedSec = Math.max(2, (Date.now() - recallStartRef.current) / 1000);
    const avgPerSelection = Number((elapsedSec / Math.max(1, targetCount)).toFixed(1));
    const targetIdSet = new Set(targetItems.map((i) => i.id));
    const hits = selectedIds.filter((id) => targetIdSet.has(id)).length;
    const extraWrong = Math.max(0, selectedIds.length - hits);
    const rawAccuracy = Math.max(
      0,
      Math.round(((hits - extraWrong * 0.5) / Math.max(1, targetCount)) * 100)
    );

    let nextLevel = level;
    let adaptationNote = 'Staying right at this comfortable pace.';
    if (rawAccuracy >= 85 && avgPerSelection <= 9 && level < 3) {
      nextLevel = level + 1;
      adaptationNote = `You recalled quickly and calmly — gently stepping up to ${nextLevel + 1} items next round.`;
    } else if ((rawAccuracy < 65 || avgPerSelection > 18) && level > 1) {
      nextLevel = level - 1;
      adaptationNote = `Adjusting gently to ${nextLevel + 1} items next round so it always feels relaxed.`;
    }

    setDdaMessage(adaptationNote);
    recordGameSession(avgPerSelection, rawAccuracy, nextLevel);
    setLevel(nextLevel);
    setPhase('summary');
  };

  const startNextRound = () => {
    setRoundSeed((prev) => prev + 3);
    setSelectedIds([]);
    setPhase('study');
  };

  const levelLabel =
    level === 1 ? 'Gentle Pace (2 items)' : level === 2 ? 'Balanced Pace (3 items)' : 'Engaging Pace (4 items)';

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

        <div className="text-base sm:text-lg font-semibold text-[#0F5C5C]">
          Adaptive Comfort Level: {levelLabel}
        </div>
      </div>

      {phase === 'study' && (
        <div className="bg-white border border-[#E2D9C8] rounded-3xl p-6 sm:p-10 space-y-8 text-center">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#14212E]">
              Take a Calm Look at These {targetCount} Items
            </h2>
            <p className="text-lg sm:text-xl text-[#43505E]">
              Say each word softly to yourself. Tap below whenever you feel ready.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-4xl mx-auto">
            {targetItems.map((item) => (
              <div
                key={item.id}
                className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-6 flex flex-col items-center justify-center gap-3"
              >
                <span className="text-5xl" aria-hidden="true">
                  {item.symbol}
                </span>
                <span className="text-2xl font-bold text-[#14212E]">{getLabel(item)}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={beginRecall}
            className="min-h-[64px] px-9 py-4 rounded-2xl bg-[#0F5C5C] hover:bg-[#0B4747] text-white text-xl font-semibold transition-colors"
          >
            I Remember Them — Continue
          </button>
        </div>
      )}

      {phase === 'recall' && (
        <div className="bg-white border border-[#E2D9C8] rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="space-y-2 text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#14212E]">
              Which {targetCount} Items Did You Just See?
            </h2>
            <p className="text-lg text-[#43505E]">
              Tap the cards you remember ({selectedIds.length} selected)
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {poolItems.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => togglePick(item.id)}
                  className={`min-h-[120px] p-5 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition-colors ${
                    isSelected
                      ? 'bg-[#E8F3F1] border-[#0F5C5C] text-[#0F5C5C]'
                      : 'bg-[#FAF7F2] border-[#E2D9C8] text-[#14212E] hover:border-[#0F5C5C]'
                  }`}
                >
                  <span className="text-4xl" aria-hidden="true">
                    {item.symbol}
                  </span>
                  <span className="text-xl font-bold">{getLabel(item)}</span>
                </button>
              );
            })}
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={checkRecall}
              disabled={selectedIds.length === 0}
              className="min-h-[64px] px-9 py-4 rounded-2xl bg-[#0F5C5C] hover:bg-[#0B4747] disabled:opacity-50 text-white text-xl font-semibold flex items-center gap-3"
            >
              <CheckCircle2 className="w-6 h-6" />
              <span>Check My Picks</span>
            </button>
          </div>
        </div>
      )}

      {phase === 'summary' && (
        <div className="bg-white border border-[#E2D9C8] rounded-3xl p-8 sm:p-10 text-center space-y-6">
          <Sparkles className="w-14 h-14 text-[#0F5C5C] mx-auto" />
          <h2 className="text-3xl font-bold text-[#14212E]">Well Done!</h2>
          <p className="text-xl text-[#43505E] max-w-2xl mx-auto">
            Those words were:{' '}
            <span className="font-semibold text-[#14212E]">
              {targetItems.map((item) => getLabel(item)).join(', ')}
            </span>
            .
          </p>
          <div className="bg-[#E8F3F1] border border-[#B7D7D2] rounded-2xl px-6 py-4 max-w-xl mx-auto text-lg text-[#0F5C5C] font-medium">
            {ddaMessage}
          </div>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={startNextRound}
              className="min-h-[58px] px-7 py-3 rounded-2xl bg-[#0F5C5C] text-white text-xl font-semibold flex items-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Play Next Round</span>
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
      )}
    </div>
  );
}
