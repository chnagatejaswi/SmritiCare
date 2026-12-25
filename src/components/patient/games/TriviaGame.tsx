import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Sparkles,
  Volume2,
  Wand2,
} from 'lucide-react';
import { useSmriti } from '../../../context/SmritiContext';
import type { LanguageCode } from '../../../types/smriticare';

interface TriviaQuestion {
  id: string;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  warmFact: string;
}

const STARTER_TRIVIA: Record<LanguageCode, TriviaQuestion[]> = {
  en: [
    {
      id: 'en-1',
      category: 'Classic Cinema',
      question: 'Which legendary Telugu actor is fondly known as the "Megastar" for hits like Gharana Mogudu and Indra?',
      options: ['Chiranjeevi', 'Amitabh Bachchan', 'Rajinikanth', 'Kamal Haasan'],
      correctIndex: 0,
      warmFact:
        'Chiranjeevi’s energetic dance numbers and family entertainers packed cinema halls across Andhra and Telangana through the 1980s and 90s.',
    },
    {
      id: 'en-2',
      category: 'Golden Melodies',
      question: 'Which beloved singer sang thousands of evergreen Telugu and Hindi film songs, including "Tere Mere Beech Mein"?',
      options: ['S. P. Balasubrahmanyam', 'A. R. Rahman', 'Jagjit Singh', 'Sonu Nigam'],
      correctIndex: 0,
      warmFact:
        'S. P. Balasubrahmanyam’s warm, effortless voice brought joy to morning radio broadcasts and family gatherings across India.',
    },
    {
      id: 'en-3',
      category: 'Indian Flavours',
      question: 'Crispy green moong dal dosa popular for Telugu breakfasts is commonly served with ginger chutney and what filling?',
      options: ['Hot Upma', 'Rajma Chawal', 'Pav Bhaji', 'Dhokla'],
      correctIndex: 0,
      warmFact:
        'Pesarattu-Upma is a Sunday morning classic across Hyderabad and coastal Andhra households.',
    },
    {
      id: 'en-4',
      category: 'Heritage Cities',
      question: 'Which iconic 16th-century monument with four grand arches stands at the heart of Old Hyderabad?',
      options: ['Charminar', 'Hawa Mahal', 'Gateway of India', 'Victoria Memorial'],
      correctIndex: 0,
      warmFact:
        'Evening walks near Charminar and Tank Bund, paired with hot Irani chai and Osmania biscuits, remain timeless Hyderabad memories.',
    },
    {
      id: 'en-5',
      category: 'Festivals of Joy',
      question: 'Which harvest festival in January is celebrated in Telangana and Andhra Pradesh with colourful rangolis and flying kites?',
      options: ['Makar Sankranti', 'Holi', 'Raksha Bandhan', 'Onam'],
      correctIndex: 0,
      warmFact:
        'Sankranti brings families together on sunlit terraces with muggulu chalk designs, sesame sweets, and festive music.',
    },
  ],
  hi: [
    {
      id: 'hi-1',
      category: 'क्लासिक सिनेमा',
      question: '1975 की मशहूर फिल्म "शोले" में जय और वीरू का किरदार किसने निभाया था?',
      options: [
        'अमिताभ बच्चन और धर्मेंद्र',
        'राजेश खन्ना और शशि कपूर',
        'दिलीप कुमार और देव आनंद',
        'ऋषि कपूर और जीतेंद्र',
      ],
      correctIndex: 0,
      warmFact:
        'फिल्म "शोले" के संवाद और "ये दोस्ती हम नहीं तोड़ेंगे" गाना आज भी हर परिवार की महफिल में गूंजता है।',
    },
    {
      id: 'hi-2',
      category: 'सुनहरे गीत',
      question: '"मेरे सपनों की रानी कब आएगी तू" यह सदाबहार गीत किस महान गायक ने गाया था?',
      options: ['किशोर कुमार', 'मोहम्मद रफी', 'मुकेश', 'मन्ना डे'],
      correctIndex: 0,
      warmFact:
        'किशोर कुमार की ज़िंदादिल आवाज़ और राजेश खन्ना का अंदाज़ आज भी सुबह की चाय के साथ मन खुश कर देता है।',
    },
    {
      id: 'hi-3',
      category: 'भारतीय व्यंजन',
      question: 'सर्दियों में सरसों के साग के साथ पारंपरिक रूप से कौन सी रोटी खाई जाती है?',
      options: ['मक्की की रोटी', 'तंदूरी नान', 'पूरी', 'रूमाली रोटी'],
      correctIndex: 0,
      warmFact:
        'घर के बने सफेद मक्खन और गुड़ के साथ मक्की की रोटी और सरसों का साग पूरे परिवार को साथ ले आता है।',
    },
    {
      id: 'hi-4',
      category: 'मशहूर शहर',
      question: 'चार मीनारों वाली ऐतिहासिक इमारत "चारमीनार" भारत के किस शहर में स्थित है?',
      options: ['हैदराबाद', 'जयपुर', 'लखनऊ', 'भोपाल'],
      correctIndex: 0,
      warmFact:
        'हैदराबाद की ईरानी चाय, उस्मानिया बिस्कुट और टैंक बंड की शाम की सैर बेहद प्यारी यादें हैं।',
    },
    {
      id: 'hi-5',
      category: 'त्योहारों की खुशियां',
      question: 'जनवरी में पतंग उड़ाने और तिल-गुड़ बांटने का कौन सा पावन त्योहार मनाया जाता है?',
      options: ['मकर संक्रांति', 'होली', 'दशहरा', 'रक्षाबंधन'],
      correctIndex: 0,
      warmFact:
        'संक्रांति पर छत पर धूप में बैठकर तिल के लड्डू खाना और पतंगें देखना बचपन की याद ताज़ा कर देता है।',
    },
  ],
  te: [
    {
      id: 'te-1',
      category: 'పాత తెలుగు సినిమా',
      question: '"ఘరానా మొగుడు" మరియు "ఇంద్ర" వంటి విజయవంతమైన చిత్రాలలో నటించిన మెగాస్టార్ ఎవరు?',
      options: ['చిరంజీవి', 'అక్కినేని నాగేశ్వరరావు', 'కృష్ణ', 'శోభన్ బాబు'],
      correctIndex: 0,
      warmFact:
        '1980లు, 90లలో చిరంజీవి గారి సినిమాలు, పాటలు థియేటర్లలో పండుగ వాతావరణాన్ని తెచ్చేవి.',
    },
    {
      id: 'te-2',
      category: 'మధుర గీతాలు',
      question: '"శంకరాభరణం" చిత్రంలోని అద్భుతమైన శాస్త్రీయ గీతాలను పాడిన ప్రముఖ గాయకుడు ఎవరు?',
      options: ['ఎస్. పి. బాలసుబ్రహ్మణ్యం', 'ఘంటసాల', 'పి. సుశీల', 'జానకి'],
      correctIndex: 0,
      warmFact:
        'ఎస్. పి. బాలసుబ్రహ్మణ్యం గారి మధురమైన గాత్రం ప్రతి తెలుగు ఇంట్లో ఉదయం పూట వినపడే ఆనందం.',
    },
    {
      id: 'te-3',
      category: 'తెలుగు రుచులు',
      question: 'పెసరపప్పుతో చేసే కరకరలాడే పెసరట్టులో సాధారణంగా ఏ టిఫిన్ పెట్టి అల్లం చట్నీతో వడ్డిస్తారు?',
      options: ['వేడి ఉప్మా', 'పులిహోర', 'వడ', 'పొంగలి'],
      correctIndex: 0,
      warmFact:
        'ఆదివారం ఉదయం అల్లం పచ్చడితో వేడి వేడి ఉప్మా పెసరట్టు తినడం ఎంతో రుచిగా ఉంటుంది.',
    },
    {
      id: 'te-4',
      category: 'మన నగరం',
      question: 'హైదరాబాద్ నడిబొడ్డున నాలుగు అందమైన మినార్లతో ఉన్న ప్రసిద్ధ కట్టడం ఏది?',
      options: ['చార్మినార్', 'గోల్కొండ కోట', 'బిర్లా మందిర్', 'ఫలక్‌నుమా ప్యాలెస్'],
      correctIndex: 0,
      warmFact:
        'ట్యాంక్ బండ్ సాయంత్రపు గాలి మరియు ఇరానీ చాయ్ హైదరాబాద్‌లో మరువలేని మధుర స్మృతులు.',
    },
    {
      id: 'te-5',
      category: 'మన పండుగలు',
      question: 'జనవరిలో రంగురంగుల ముగ్గులు, గొబ్బెమ్మలు మరియు గాలిపటాలతో జరుపుకునే పెద్ద పండుగ ఏది?',
      options: ['మకర సంక్రాంతి', 'ఉగాది', 'దీపావళి', 'వినాయక చవితి'],
      correctIndex: 0,
      warmFact:
        'సంక్రాంతి పండుగ నాడు కుటుంబం అంతా కలిసి నువ్వుల లడ్డూలు, అరిసెలు పంచుకుంటూ ఆనందిస్తారు.',
    },
  ],
};

interface TriviaGameProps {
  onBack: () => void;
}

export function TriviaGame({ onBack }: TriviaGameProps) {
  const { state, t, recordGameSession } = useSmriti();
  const [questions, setQuestions] = useState<TriviaQuestion[]>(
    () => STARTER_TRIVIA[state.language] || STARTER_TRIVIA.en
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiNotice, setAiNotice] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const startRef = useRef<number>(Date.now());

  // Reset to selected language's starter pack immediately when language changes
  useEffect(() => {
    setQuestions(STARTER_TRIVIA[state.language] || STARTER_TRIVIA.en);
    setCurrentIdx(0);
    setSelectedOpt(null);
    setCorrectCount(0);
    setFinished(false);
    setAiNotice(null);
    startRef.current = Date.now();
  }, [state.language]);

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = state.language === 'hi' ? 'hi-IN' : state.language === 'te' ? 'te-IN' : 'en-IN';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const generateAiQuestions = async () => {
    if (aiLoading) return;
    setAiLoading(true);
    setAiNotice(null);

    try {
      const response = await fetch('/api/games/trivia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: state.language,
          memoryTopics: state.memoryTopics,
          previousQuestions: questions.map((q) => q.question),
        }),
      });
      const data = (await response.json()) as { questions?: TriviaQuestion[]; error?: string };
      if (!response.ok || !data.questions?.length) {
        throw new Error(data.error || 'Gemini AI is busy right now. Please enjoy the classic set.');
      }
      setQuestions(data.questions);
      setCurrentIdx(0);
      setSelectedOpt(null);
      setCorrectCount(0);
      setFinished(false);
      startRef.current = Date.now();
      setAiNotice('Loaded a fresh personalized AI memory quiz!');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'AI service is temporarily busy. You can continue playing our classic set.';
      setAiNotice(msg);
    } finally {
      setAiLoading(false);
    }
  };

  const currentQ = questions[currentIdx];

  const handleOptionSelect = (idx: number) => {
    if (selectedOpt !== null || !currentQ) return;
    setSelectedOpt(idx);
    if (idx === currentQ.correctIndex) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      const elapsedSec = Math.max(5, (Date.now() - startRef.current) / 1000);
      const avgSec = Number((elapsedSec / Math.max(1, questions.length)).toFixed(1));
      const acc = Math.round((correctCount / Math.max(1, questions.length)) * 100);
      recordGameSession(avgSec, acc);
      setFinished(true);
    } else {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOpt(null);
    }
  };

  const restartCurrentSet = () => {
    setCurrentIdx(0);
    setSelectedOpt(null);
    setCorrectCount(0);
    setFinished(false);
    startRef.current = Date.now();
  };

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

        <button
          type="button"
          onClick={generateAiQuestions}
          disabled={aiLoading}
          className="min-h-[52px] px-5 py-3 rounded-2xl bg-[#0F5C5C] hover:bg-[#0B4747] disabled:opacity-60 text-white text-lg font-semibold flex items-center gap-2.5 transition-colors"
        >
          {aiLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Wand2 className="w-5 h-5" />
          )}
          <span>{aiLoading ? 'Creating New Quiz...' : 'Generate New AI Questions'}</span>
        </button>
      </div>

      {aiNotice && (
        <div className="bg-[#FDF4E7] border border-[#F3D8B3] rounded-2xl px-5 py-3.5 text-base font-medium text-[#92400E]">
          {aiNotice}
        </div>
      )}

      {finished ? (
        <div className="bg-white border border-[#E2D9C8] rounded-3xl p-8 sm:p-10 text-center space-y-6">
          <Sparkles className="w-14 h-14 text-[#0F5C5C] mx-auto" />
          <h2 className="text-3xl font-bold text-[#14212E]">
            What a Pleasant Journey Down Memory Lane!
          </h2>
          <p className="text-xl text-[#43505E]">
            You explored {questions.length} nostalgic stories together with zero rush.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={generateAiQuestions}
              disabled={aiLoading}
              className="min-h-[58px] px-7 py-3 rounded-2xl bg-[#0F5C5C] text-white text-xl font-semibold flex items-center gap-2"
            >
              <Wand2 className="w-5 h-5" />
              <span>{aiLoading ? 'Creating New Quiz...' : 'Try New AI Questions'}</span>
            </button>
            <button
              type="button"
              onClick={restartCurrentSet}
              className="min-h-[58px] px-7 py-3 rounded-2xl bg-white border border-[#D7CBB7] text-[#14212E] text-xl font-semibold"
            >
              Replay This Set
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
      ) : currentQ ? (
        <div className="bg-white border border-[#E2D9C8] rounded-3xl p-6 sm:p-10 space-y-7">
          <div className="flex flex-wrap items-center justify-between gap-3 text-lg text-[#43505E]">
            <span className="font-semibold text-[#0F5C5C]">{currentQ.category}</span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => speakText(currentQ.question)}
                className="inline-flex items-center gap-2 text-base font-semibold text-[#0F5C5C] hover:underline"
              >
                <Volume2 className="w-5 h-5" />
                <span>Read Aloud</span>
              </button>
              <span className="tabular-nums">
                Memory {currentIdx + 1} of {questions.length}
              </span>
            </div>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-[#14212E] leading-snug">
            {currentQ.question}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedOpt === idx;
              const isCorrect = idx === currentQ.correctIndex;
              const showResult = selectedOpt !== null;

              let styleClass =
                'bg-[#FAF7F2] border-[#E2D9C8] text-[#14212E] hover:border-[#0F5C5C]';
              if (showResult && isCorrect) {
                styleClass = 'bg-[#E8F3F1] border-[#0F5C5C] text-[#0F5C5C]';
              } else if (showResult && isSelected && !isCorrect) {
                styleClass = 'bg-[#FDF4E7] border-[#D97706] text-[#92400E]';
              }

              return (
                <button
                  key={`${currentQ.id}-opt-${idx}`}
                  type="button"
                  onClick={() => handleOptionSelect(idx)}
                  disabled={selectedOpt !== null}
                  className={`min-h-[68px] px-6 py-4 rounded-2xl border-2 text-left text-xl font-semibold flex items-center justify-between gap-3 transition-colors ${styleClass}`}
                >
                  <span>{opt}</span>
                  {showResult && isCorrect && <CheckCircle2 className="w-7 h-7 shrink-0" />}
                </button>
              );
            })}
          </div>

          {selectedOpt !== null && (
            <div className="bg-[#E8F3F1] border border-[#B7D7D2] rounded-2xl p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <p className="text-xl font-semibold text-[#0F5C5C]">
                  {selectedOpt === currentQ.correctIndex
                    ? 'Wonderful memory!'
                    : `Thank you for guessing — the answer is ${currentQ.options[currentQ.correctIndex]}.`}
                </p>
                <button
                  type="button"
                  onClick={() => speakText(currentQ.warmFact)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F5C5C] hover:underline shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Listen</span>
                </button>
              </div>
              <p className="text-lg text-[#14212E] leading-relaxed">{currentQ.warmFact}</p>
              <button
                type="button"
                onClick={handleNext}
                className="min-h-[56px] px-7 py-3 rounded-2xl bg-[#0F5C5C] text-white text-xl font-semibold"
              >
                {currentIdx + 1 >= questions.length ? 'Finish Round' : 'Next Memory'}
              </button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
