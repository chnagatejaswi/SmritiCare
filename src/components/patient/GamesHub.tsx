import { useState } from 'react';
import { Brain, Film, MapPin, Pill, Users } from 'lucide-react';
import { useSmriti } from '../../context/SmritiContext';
import { AdaptiveRecallGame } from './games/AdaptiveRecallGame';
import { FamilyMatchGame } from './games/FamilyMatchGame';
import { MedicineMatchGame } from './games/MedicineMatchGame';
import { TriviaGame } from './games/TriviaGame';
import { WhereIKeptGame } from './games/WhereIKeptGame';

type ActiveGame = 'hub' | 'family' | 'wherekept' | 'trivia' | 'recall' | 'medicine';

export function GamesHub() {
  const { state, t } = useSmriti();
  const [activeGame, setActiveGame] = useState<ActiveGame>('hub');

  if (activeGame === 'family') {
    return <FamilyMatchGame onBack={() => setActiveGame('hub')} />;
  }
  if (activeGame === 'wherekept') {
    return <WhereIKeptGame onBack={() => setActiveGame('hub')} />;
  }
  if (activeGame === 'trivia') {
    return <TriviaGame onBack={() => setActiveGame('hub')} />;
  }
  if (activeGame === 'recall') {
    return <AdaptiveRecallGame onBack={() => setActiveGame('hub')} />;
  }
  if (activeGame === 'medicine' && state.medicineGameEnabled) {
    return <MedicineMatchGame onBack={() => setActiveGame('hub')} />;
  }

  return (
    <div className="space-y-8 pb-24 lg:pb-12">
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold text-[#14212E]">{t.gamesTitle}</h1>
        <p className="text-lg sm:text-xl text-[#43505E]">{t.gamesSubtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {state.medicineGameEnabled && (
          <button
            type="button"
            onClick={() => setActiveGame('medicine')}
            className="min-h-[220px] bg-white hover:bg-[#F7F3EC] border-2 border-[#D7CBB7] hover:border-[#0F5C5C] rounded-3xl p-7 text-left flex flex-col justify-between gap-5 transition-all active:scale-[0.99]"
          >
            <div className="w-16 h-16 rounded-2xl bg-[#E8F3F1] border border-[#C6DDD9] flex items-center justify-center">
              <Pill className="w-9 h-9 text-[#0F5C5C]" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-[#14212E]">{t.gameMedicineTitle}</h2>
              <p className="text-lg text-[#43505E] leading-relaxed">{t.gameMedicineDesc}</p>
            </div>
            <span className="text-lg font-semibold text-[#0F5C5C]">Open Game →</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setActiveGame('wherekept')}
          className="min-h-[220px] bg-white hover:bg-[#F7F3EC] border-2 border-[#D7CBB7] hover:border-[#0F5C5C] rounded-3xl p-7 text-left flex flex-col justify-between gap-5 transition-all active:scale-[0.99]"
        >
          <div className="w-16 h-16 rounded-2xl bg-[#E8F3F1] border border-[#C6DDD9] flex items-center justify-center">
            <MapPin className="w-9 h-9 text-[#0F5C5C]" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-[#14212E]">{t.gameWhereKeptTitle}</h2>
            <p className="text-lg text-[#43505E] leading-relaxed">{t.gameWhereKeptDesc}</p>
          </div>
          <span className="text-lg font-semibold text-[#0F5C5C]">Open Game →</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveGame('trivia')}
          className="min-h-[220px] bg-white hover:bg-[#F7F3EC] border-2 border-[#D7CBB7] hover:border-[#0F5C5C] rounded-3xl p-7 text-left flex flex-col justify-between gap-5 transition-all active:scale-[0.99]"
        >
          <div className="w-16 h-16 rounded-2xl bg-[#E8F3F1] border border-[#C6DDD9] flex items-center justify-center">
            <Film className="w-9 h-9 text-[#0F5C5C]" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-[#14212E]">{t.gameTriviaTitle}</h2>
            <p className="text-lg text-[#43505E] leading-relaxed">{t.gameTriviaDesc}</p>
          </div>
          <span className="text-lg font-semibold text-[#0F5C5C]">Open Game →</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveGame('family')}
          className="min-h-[220px] bg-white hover:bg-[#F7F3EC] border-2 border-[#D7CBB7] hover:border-[#0F5C5C] rounded-3xl p-7 text-left flex flex-col justify-between gap-5 transition-all active:scale-[0.99]"
        >
          <div className="w-16 h-16 rounded-2xl bg-[#E8F3F1] border border-[#C6DDD9] flex items-center justify-center">
            <Users className="w-9 h-9 text-[#0F5C5C]" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-[#14212E]">{t.gameFamilyTitle}</h2>
            <p className="text-lg text-[#43505E] leading-relaxed">{t.gameFamilyDesc}</p>
          </div>
          <span className="text-lg font-semibold text-[#0F5C5C]">Open Game →</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveGame('recall')}
          className="min-h-[220px] bg-white hover:bg-[#F7F3EC] border-2 border-[#D7CBB7] hover:border-[#0F5C5C] rounded-3xl p-7 text-left flex flex-col justify-between gap-5 transition-all active:scale-[0.99]"
        >
          <div className="w-16 h-16 rounded-2xl bg-[#E8F3F1] border border-[#C6DDD9] flex items-center justify-center">
            <Brain className="w-9 h-9 text-[#0F5C5C]" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-[#14212E]">{t.gameRecallTitle}</h2>
            <p className="text-lg text-[#43505E] leading-relaxed">{t.gameRecallDesc}</p>
          </div>
          <span className="text-lg font-semibold text-[#0F5C5C]">Open Game →</span>
        </button>
      </div>
    </div>
  );
}
