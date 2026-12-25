import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX, Wind } from 'lucide-react';
import { useSmriti } from '../../context/SmritiContext';
import { SafeAvatar } from '../common/SafeAvatar';

interface CalmModeProps {
  onReturnHome: () => void;
}

export function CalmMode({ onReturnHome }: CalmModeProps) {
  const { state, t } = useSmriti();
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in');
  const [slideIndex, setSlideIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [soundOn, setSoundOn] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);

  // Guided breathing prompt cycle: 4s inhale -> 4s hold -> 4s exhale
  useEffect(() => {
    const cycle = [
      { next: 'in' as const, duration: 4000 },
      { next: 'hold' as const, duration: 4000 },
      { next: 'out' as const, duration: 4000 },
    ];
    let idx = 0;
    const timer = window.setInterval(() => {
      idx = (idx + 1) % cycle.length;
      setPhase(cycle[idx].next);
    }, 4000);
    return () => window.clearInterval(timer);
  }, []);

  // Family slideshow cycle
  useEffect(() => {
    if (!autoPlay || state.familyMembers.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % state.familyMembers.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [autoPlay, state.familyMembers.length]);

  // Optional soothing harmonic tone
  useEffect(() => {
    if (!soundOn) {
      if (oscRef.current) {
        try {
          oscRef.current.stop();
        } catch {
          // ignore
        }
        oscRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(174, ctx.currentTime); // gentle warm 174Hz drone
      gain.gain.setValueAtTime(0.03, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      audioCtxRef.current = ctx;
      oscRef.current = osc;
    } catch {
      setSoundOn(false);
    }

    return () => {
      if (oscRef.current) {
        try {
          oscRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [soundOn]);

  const currentMember =
    state.familyMembers[slideIndex % Math.max(1, state.familyMembers.length)] || null;

  const breathText =
    phase === 'in' ? t.breatheIn : phase === 'hold' ? t.breatheHold : t.breatheOut;

  return (
    <div className="space-y-8 pb-24 lg:pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#14212E]">{t.calmTitle}</h1>
          <p className="text-lg sm:text-xl text-[#43505E]">{t.calmSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setSoundOn((prev) => !prev)}
          className="min-h-[52px] px-5 py-3 rounded-2xl border border-[#D7CBB7] bg-white hover:bg-[#F7F3EC] text-lg font-semibold text-[#14212E] flex items-center gap-3 whitespace-nowrap shrink-0"
        >
          {soundOn ? <Volume2 className="w-6 h-6 text-[#0F5C5C]" /> : <VolumeX className="w-6 h-6 text-[#43505E]" />}
          <span>{soundOn ? 'Soothing Tone On' : 'Play Soothing Tone'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Guided Breathing Prompt */}
        <section className="lg:col-span-5 bg-[#E8F3F1] border border-[#C6DDD9] rounded-3xl p-8 flex flex-col items-center justify-center text-center space-y-8 min-h-[380px]">
          <div className="relative flex items-center justify-center w-56 h-56">
            <div className="w-52 h-52 rounded-full bg-[#0F5C5C]/15 animate-breathe flex items-center justify-center">
              <div className="w-36 h-36 rounded-full bg-[#0F5C5C] text-white flex flex-col items-center justify-center shadow-sm px-4">
                <Wind className="w-10 h-10 mb-2" />
                <span className="text-sm font-medium tracking-wide">4 · 4 · 4</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-2xl sm:text-3xl font-bold text-[#0F5C5C]">{breathText}</p>
            <p className="text-lg text-[#304747]">
              Let your shoulders relax. You are safe at home.
            </p>
          </div>
        </section>

        {/* Family Photo Slideshow */}
        <section className="lg:col-span-7 bg-white border border-[#E2D9C8] rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl font-bold text-[#14212E]">{t.familyMemoriesHeading}</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setSlideIndex(
                    (prev) => (prev - 1 + state.familyMembers.length) % state.familyMembers.length
                  )
                }
                aria-label="Previous family photo"
                className="min-h-[48px] min-w-[48px] rounded-xl border border-[#E2D9C8] bg-[#FAF7F2] hover:bg-[#EFE7DA] flex items-center justify-center"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={() => setAutoPlay((p) => !p)}
                aria-label={autoPlay ? 'Pause slideshow' : 'Play slideshow'}
                className="min-h-[48px] min-w-[48px] rounded-xl border border-[#E2D9C8] bg-[#FAF7F2] hover:bg-[#EFE7DA] flex items-center justify-center"
              >
                {autoPlay ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              </button>
              <button
                type="button"
                onClick={() => setSlideIndex((prev) => (prev + 1) % state.familyMembers.length)}
                aria-label="Next family photo"
                className="min-h-[48px] min-w-[48px] rounded-xl border border-[#E2D9C8] bg-[#FAF7F2] hover:bg-[#EFE7DA] flex items-center justify-center"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </div>

          {currentMember ? (
            <div className="flex flex-col sm:flex-row items-center gap-6 bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl p-5 sm:p-6">
              <SafeAvatar
                src={currentMember.photoUrl}
                alt={currentMember.name}
                name={currentMember.name}
                className="w-44 h-44 sm:w-52 sm:h-52 rounded-2xl border border-[#E2D9C8]"
              />
              <div className="space-y-3 text-center sm:text-left">
                <div className="text-base font-semibold text-[#0F5C5C]">
                  {currentMember.relationship}
                </div>
                <h3 className="text-3xl font-bold text-[#14212E]">{currentMember.name}</h3>
                <p className="text-lg text-[#43505E] leading-relaxed">
                  {currentMember.memoryNote}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-lg text-[#43505E]">Add family photos in the Caregiver Memory Vault.</p>
          )}

          <div className="flex items-center justify-center gap-2 pt-2">
            {state.familyMembers.map((member, idx) => (
              <button
                key={member.id}
                type="button"
                onClick={() => setSlideIndex(idx)}
                aria-label={`View ${member.name}`}
                className={`h-3 rounded-full transition-all ${
                  idx === slideIndex ? 'w-10 bg-[#0F5C5C]' : 'w-3 bg-[#D7CBB7]'
                }`}
              />
            ))}
          </div>
        </section>
      </div>

      {/* Return Home CTA */}
      <div className="flex justify-center pt-2">
        <button
          type="button"
          onClick={onReturnHome}
          className="min-h-[64px] px-8 py-4 rounded-2xl bg-[#0F5C5C] hover:bg-[#0B4747] text-white text-xl font-semibold flex items-center gap-3 transition-colors"
        >
          <ArrowLeft className="w-6 h-6" />
          <span>{t.returnHomeBtn}</span>
        </button>
      </div>
    </div>
  );
}
