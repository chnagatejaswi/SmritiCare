import React, { useEffect, useRef, useState } from 'react';
import {
  HeartHandshake,
  HelpCircle,
  Loader2,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useSmriti } from '../../context/SmritiContext';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function AskSaathi() {
  const { state, t } = useSmriti();
  const [mode, setMode] = useState<'qa' | 'reminiscence'>('qa');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      text: `Namaste ${state.patientProfile.preferredHonorific}. I am Saathi. You can ask me about today's date, where your spectacles or keys are kept, or we can chat about your favourite memories.`,
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    if (!win.SpeechRecognition && !win.webkitSpeechRecognition) {
      setSpeechSupported(false);
    }
    return () => {
      recognitionRef.current?.stop();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const speakText = (text: string) => {
    if (!voiceEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = state.language === 'hi' ? 'hi-IN' : state.language === 'te' ? 'te-IN' : 'en-IN';
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const sendMessage = async (textToSend: string, overrideMode?: 'qa' | 'reminiscence') => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    const activeMode = overrideMode ?? mode;
    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/saathi/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: activeMode,
          language: state.language,
          message: trimmed,
          history: nextMessages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
          context: {
            patientProfile: state.patientProfile,
            familyMembers: state.familyMembers.map((f) => ({
              name: f.name,
              relationship: f.relationship,
              memoryNote: f.memoryNote,
            })),
            memoryTopics: state.memoryTopics,
            routineTasks: state.routineTasks,
            itemLocations: state.itemLocations,
            nowFormatted: new Date().toLocaleString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            }),
          },
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'Could not reach Saathi right now.');
      }

      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      speakText(data.reply);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to connect to Saathi.';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMicrophone = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSpeechSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang =
        state.language === 'hi' ? 'hi-IN' : state.language === 'te' ? 'te-IN' : 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript;
        if (transcript) {
          setInputText(transcript);
          sendMessage(transcript);
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
      };
      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleModeChange = (nextMode: 'qa' | 'reminiscence') => {
    setMode(nextMode);
    if (nextMode === 'reminiscence') {
      const firstTopic = state.memoryTopics[0];
      const promptStarter = firstTopic
        ? `Would you like to talk about ${firstTopic.value} (${firstTopic.category})? I would love to hear your favourite memories.`
        : 'Would you like to share a favourite memory or song from earlier days?';
      setMessages([
        {
          id: `rem-intro-${Date.now()}`,
          role: 'assistant',
          text: promptStarter,
        },
      ]);
      speakText(promptStarter);
    } else {
      const qaStarter = `I am ready to help, ${state.patientProfile.preferredHonorific}. Ask me about today's schedule, family members, or where anything is kept.`;
      setMessages([
        {
          id: `qa-intro-${Date.now()}`,
          role: 'assistant',
          text: qaStarter,
        },
      ]);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputText);
  };

  return (
    <div className="space-y-6 pb-24 lg:pb-12">
      {/* Top Header & Mode Switch */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#14212E]">{t.saathiTitle}</h1>
          <p className="text-lg text-[#43505E]">
            Calm voice & text companion grounded in your family memory vault
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (voiceEnabled && 'speechSynthesis' in window) {
              window.speechSynthesis.cancel();
            }
            setVoiceEnabled((v) => !v);
          }}
          className="min-h-[52px] px-5 py-3 rounded-2xl border border-[#D7CBB7] bg-white hover:bg-[#F7F3EC] text-lg font-semibold text-[#14212E] flex items-center gap-3 self-start md:self-auto whitespace-nowrap shrink-0"
        >
          {voiceEnabled ? (
            <Volume2 className="w-6 h-6 text-[#0F5C5C]" />
          ) : (
            <VolumeX className="w-6 h-6 text-[#43505E]" />
          )}
          <span>{voiceEnabled ? t.saathiVoiceOn : t.saathiVoiceOff}</span>
        </button>
      </div>

      {/* Mode Segmented Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-1.5 bg-[#EFE7DA] rounded-2xl">
        <button
          type="button"
          onClick={() => handleModeChange('qa')}
          className={`min-h-[56px] px-5 py-3 rounded-xl text-lg font-semibold flex items-center justify-center gap-3 transition-colors ${
            mode === 'qa'
              ? 'bg-white text-[#0F5C5C] shadow-sm'
              : 'text-[#43505E] hover:text-[#14212E]'
          }`}
        >
          <HelpCircle className="w-6 h-6 shrink-0" />
          <span>{t.saathiModeQa}</span>
        </button>
        <button
          type="button"
          onClick={() => handleModeChange('reminiscence')}
          className={`min-h-[56px] px-5 py-3 rounded-xl text-lg font-semibold flex items-center justify-center gap-3 transition-colors ${
            mode === 'reminiscence'
              ? 'bg-white text-[#0F5C5C] shadow-sm'
              : 'text-[#43505E] hover:text-[#14212E]'
          }`}
        >
          <HeartHandshake className="w-6 h-6 shrink-0" />
          <span>{t.saathiModeMemory}</span>
        </button>
      </div>

      {/* Quick Prompts */}
      {mode === 'qa' ? (
        <div className="flex flex-wrap gap-3">
          {[t.saathiQuickDay, t.saathiQuickGlasses, t.saathiQuickMedicine, t.saathiQuickFamily].map(
            (prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt, 'qa')}
                className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-white border border-[#D7CBB7] hover:border-[#0F5C5C] hover:bg-[#E8F3F1] text-base sm:text-lg font-medium text-[#14212E] transition-colors text-left"
              >
                {prompt}
              </button>
            )
          )}
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          {state.memoryTopics.map((topic) => (
            <button
              key={topic.id}
              type="button"
              onClick={() =>
                sendMessage(`Let's talk about ${topic.value} (${topic.category}).`, 'reminiscence')
              }
              className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-white border border-[#D7CBB7] hover:border-[#0F5C5C] hover:bg-[#E8F3F1] text-base sm:text-lg font-medium text-[#14212E] flex items-center gap-2 transition-colors"
            >
              <Sparkles className="w-5 h-5 text-[#0F5C5C] shrink-0" />
              <span>
                {topic.category}: {topic.value}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Conversation Transcript */}
      <div className="bg-white border border-[#E2D9C8] rounded-3xl p-5 sm:p-8 space-y-5 min-h-[340px] max-h-[480px] overflow-y-auto">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-6 py-4 space-y-2 ${
                msg.role === 'user'
                  ? 'bg-[#0F5C5C] text-white'
                  : 'bg-[#FAF7F2] border border-[#E2D9C8] text-[#14212E]'
              }`}
            >
              <p className="text-lg sm:text-xl leading-relaxed">{msg.text}</p>
              {msg.role === 'assistant' && (
                <button
                  type="button"
                  onClick={() => speakText(msg.text)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F5C5C] hover:underline pt-1"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Listen again</span>
                </button>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-2xl px-6 py-4 flex items-center gap-3 text-lg text-[#43505E]">
              <Loader2 className="w-6 h-6 animate-spin text-[#0F5C5C]" />
              <span>Saathi is thinking gently...</span>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-2xl px-5 py-4 text-lg">
            {errorMsg}
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input & Voice Controls */}
      <form
        onSubmit={handleFormSubmit}
        className="bg-white border border-[#E2D9C8] rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
      >
        {speechSupported && (
          <button
            type="button"
            onClick={toggleMicrophone}
            className={`min-h-[60px] px-6 py-3 rounded-2xl font-semibold text-lg flex items-center justify-center gap-3 transition-colors shrink-0 ${
              isListening
                ? 'bg-[#B91C1C] text-white'
                : 'bg-[#E8F3F1] text-[#0F5C5C] border border-[#C6DDD9] hover:bg-[#D5EAE6]'
            }`}
          >
            {isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
            <span>{isListening ? t.saathiListening : t.saathiTapSpeak}</span>
          </button>
        )}

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={t.saathiPlaceholder}
          className="flex-1 min-h-[60px] px-5 py-3 rounded-2xl bg-[#FAF7F2] border border-[#D7CBB7] text-lg sm:text-xl text-[#14212E] placeholder:text-[#6B7682] focus:outline-none focus:border-[#0F5C5C]"
        />

        <button
          type="submit"
          disabled={isLoading || !inputText.trim()}
          className="min-h-[60px] px-7 py-3 rounded-2xl bg-[#0F5C5C] hover:bg-[#0B4747] disabled:opacity-50 text-white text-lg font-semibold flex items-center justify-center gap-2 shrink-0 transition-colors"
        >
          <Send className="w-5 h-5" />
          <span>{t.saathiSend}</span>
        </button>
      </form>
    </div>
  );
}
