import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Cloud,
  HeartHandshake,
  MessageCircleHeart,
  Pill,
  Puzzle,
  Smile,
  Sparkles,
  Sun,
  Coffee,
  Music,
  Footprints,
} from 'lucide-react';
import { useSmriti } from '../../context/SmritiContext';
import type { MoodType, PatientView, RoutineTask } from '../../types/smriticare';
import { SafeAvatar } from '../common/SafeAvatar';

interface PatientHomeProps {
  onNavigate: (view: PatientView) => void;
}

function getTimeOfDayGreeting(hour: number, t: ReturnType<typeof useSmriti>['t']) {
  if (hour < 12) return { greeting: t.greetingMorning, period: 'Morning' };
  if (hour < 17) return { greeting: t.greetingAfternoon, period: 'Afternoon' };
  return { greeting: t.greetingEvening, period: 'Evening' };
}

function getTaskIcon(category: RoutineTask['category']) {
  switch (category) {
    case 'medication':
      return <Pill className="w-8 h-8 text-[#0F5C5C]" />;
    case 'walk':
      return <Footprints className="w-8 h-8 text-[#0F5C5C]" />;
    case 'music':
      return <Music className="w-8 h-8 text-[#0F5C5C]" />;
    case 'meal':
      return <Coffee className="w-8 h-8 text-[#0F5C5C]" />;
    default:
      return <Clock className="w-8 h-8 text-[#0F5C5C]" />;
  }
}

export function PatientHome({ onNavigate }: PatientHomeProps) {
  const { state, t, recordMood, toggleRoutineTask } = useSmriti();
  const [moodNotice, setMoodNotice] = useState<string | null>(null);

  const now = new Date();
  const { greeting } = getTimeOfDayGreeting(now.getHours(), t);
  const locale = state.language === 'hi' ? 'hi-IN' : state.language === 'te' ? 'te-IN' : 'en-IN';
  const formattedDayDate = now.toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const pendingTasks = state.routineTasks.filter((task) => !task.completed);
  const currentTask = pendingTasks[0] || null;
  const nextTask = pendingTasks[1] || null;

  const handleMoodClick = (mood: MoodType) => {
    recordMood(mood);
    if (mood === 'tired' || mood === 'anxious') {
      onNavigate('calm');
    } else {
      setMoodNotice(t.moodRecorded);
    }
  };

  return (
    <div className="space-y-8 pb-24 lg:pb-12">
      {/* Personalized Greeting Banner */}
      <section className="bg-white border border-[#E2D9C8] rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
        <SafeAvatar
          src={state.patientProfile.avatarUrl}
          alt={state.patientProfile.preferredHonorific}
          name={state.patientProfile.name}
          className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border border-[#E2D9C8]"
        />
        <div className="space-y-2">
          <p className="text-base sm:text-lg font-medium text-[#0F5C5C] flex items-center gap-2">
            <Sun className="w-5 h-5 shrink-0" />
            <span>{formattedDayDate}</span>
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#14212E] tracking-tight leading-tight">
            {greeting}, {state.patientProfile.preferredHonorific}
          </h1>
          <p className="text-lg text-[#43505E]">
            {state.patientProfile.livingWith}
          </p>
        </div>
      </section>

      {/* Main 2-Column Split: Mood Check-in + Now & Next Routine */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* 1-Tap Mood Check-in */}
        <section className="lg:col-span-6 bg-white border border-[#E2D9C8] rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-[28px] font-bold text-[#14212E]">{t.moodTitle}</h2>
            <p className="text-lg text-[#43505E]">{t.moodSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => handleMoodClick('calm')}
              className={`min-h-[112px] p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-3 transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0F5C5C]/30 ${
                state.lastMoodCheckIn?.mood === 'calm'
                  ? 'bg-[#E8F3F1] border-[#0F5C5C] text-[#0F5C5C]'
                  : 'bg-[#FAF7F2] border-[#E2D9C8] text-[#14212E] hover:border-[#0F5C5C]'
              }`}
            >
              <Smile className="w-11 h-11" />
              <span className="text-lg font-semibold text-center leading-snug">{t.moodHappy}</span>
            </button>

            <button
              type="button"
              onClick={() => handleMoodClick('tired')}
              className={`min-h-[112px] p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-3 transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0F5C5C]/30 ${
                state.lastMoodCheckIn?.mood === 'tired'
                  ? 'bg-[#FDF4E7] border-[#B45309] text-[#92400E]'
                  : 'bg-[#FAF7F2] border-[#E2D9C8] text-[#14212E] hover:border-[#B45309]'
              }`}
            >
              <Cloud className="w-11 h-11" />
              <span className="text-lg font-semibold text-center leading-snug">{t.moodTired}</span>
            </button>

            <button
              type="button"
              onClick={() => handleMoodClick('anxious')}
              className={`min-h-[112px] p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-3 transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0F5C5C]/30 ${
                state.lastMoodCheckIn?.mood === 'anxious'
                  ? 'bg-[#FDF4E7] border-[#B45309] text-[#92400E]'
                  : 'bg-[#FAF7F2] border-[#E2D9C8] text-[#14212E] hover:border-[#B45309]'
              }`}
            >
              <HeartHandshake className="w-11 h-11" />
              <span className="text-lg font-semibold text-center leading-snug">{t.moodAnxious}</span>
            </button>
          </div>

          {moodNotice && (
            <div className="bg-[#E8F3F1] border border-[#B7D7D2] rounded-2xl px-5 py-4 text-lg font-medium text-[#0F5C5C] flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 shrink-0" />
              <span>{moodNotice}</span>
            </div>
          )}
        </section>

        {/* Now & Next Visual Routine Card */}
        <section className="lg:col-span-6 bg-white border border-[#E2D9C8] rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl sm:text-[28px] font-bold text-[#14212E]">{t.nowNextTitle}</h2>
            <span className="text-base font-medium text-[#43505E] tabular-nums">
              {state.routineTasks.filter((r) => r.completed).length}/{state.routineTasks.length}
            </span>
          </div>

          {currentTask ? (
            <div className="space-y-6">
              <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-5 sm:p-6 space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-[#E8F3F1] border border-[#C6DDD9] flex items-center justify-center shrink-0">
                    {getTaskIcon(currentTask.category)}
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <div className="text-base font-semibold text-[#0F5C5C] flex items-center gap-2">
                      <span>{t.nowLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{currentTask.time}</span>
                    </div>
                    <h3 className="text-2xl font-bold text-[#14212E] leading-snug">
                      {currentTask.title}
                    </h3>
                    <p className="text-lg text-[#43505E] leading-relaxed">
                      {currentTask.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleRoutineTask(currentTask.id)}
                  className="w-full min-h-[60px] bg-[#0F5C5C] hover:bg-[#0B4747] text-white rounded-2xl px-6 py-4 text-xl font-semibold flex items-center justify-center gap-3 transition-colors active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0F5C5C]/40"
                >
                  <CheckCircle2 className="w-7 h-7" />
                  <span>{t.markDone}</span>
                </button>
              </div>

              {nextTask && (
                <div className="pt-4 border-t border-[#E2D9C8] flex items-center justify-between gap-4 text-lg">
                  <div className="min-w-0">
                    <span className="font-semibold text-[#43505E]">{t.nextLabel}: </span>
                    <span className="font-semibold text-[#14212E]">{nextTask.title}</span>
                  </div>
                  <span className="text-base font-medium text-[#0F5C5C] whitespace-nowrap shrink-0 tabular-nums">
                    {nextTask.time}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-[#E8F3F1] border border-[#C6DDD9] rounded-2xl p-8 text-center space-y-3 my-auto">
              <CheckCircle2 className="w-14 h-14 text-[#0F5C5C] mx-auto" />
              <h3 className="text-2xl font-bold text-[#14212E]">{t.allDoneTitle}</h3>
              <p className="text-lg text-[#43505E]">{t.allDoneDesc}</p>
            </div>
          )}
        </section>
      </div>

      {/* 3 Primary Quick Actions (No Cognitive Overload) */}
      <section className="space-y-4">
        <h2 className="text-2xl sm:text-[28px] font-bold text-[#14212E]">{t.quickActionsTitle}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            type="button"
            onClick={() => onNavigate('saathi')}
            className="min-h-[148px] bg-[#0F5C5C] hover:bg-[#0B4747] text-white rounded-3xl p-6 sm:p-7 text-left flex flex-col justify-between gap-4 transition-transform active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0F5C5C]/40"
          >
            <MessageCircleHeart className="w-10 h-10 text-[#D9F0EC]" />
            <div className="space-y-1">
              <div className="text-2xl font-bold">{t.actionTalkSaathi}</div>
              <p className="text-base text-[#E2F2EF] leading-snug">{t.actionTalkSaathiSub}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="min-h-[148px] bg-white hover:bg-[#F7F3EC] border-2 border-[#D7CBB7] text-[#14212E] rounded-3xl p-6 sm:p-7 text-left flex flex-col justify-between gap-4 transition-transform active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0F5C5C]/30"
          >
            <Puzzle className="w-10 h-10 text-[#0F5C5C]" />
            <div className="space-y-1">
              <div className="text-2xl font-bold">{t.actionPlayGames}</div>
              <p className="text-base text-[#43505E] leading-snug">{t.actionPlayGamesSub}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('calm')}
            className="min-h-[148px] bg-white hover:bg-[#F7F3EC] border-2 border-[#D7CBB7] text-[#14212E] rounded-3xl p-6 sm:p-7 text-left flex flex-col justify-between gap-4 transition-transform active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0F5C5C]/30"
          >
            <Sparkles className="w-10 h-10 text-[#0F5C5C]" />
            <div className="space-y-1">
              <div className="text-2xl font-bold">{t.actionCalmMode}</div>
              <p className="text-base text-[#43505E] leading-snug">{t.actionCalmModeSub}</p>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
}
