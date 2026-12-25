import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function getLanguageName(lang: string): string {
  if (lang === 'hi') return 'Hindi (Devanagari script, warm respectful everyday Hindi)';
  if (lang === 'te') return 'Telugu (Telugu script, warm respectful everyday Telugu)';
  return 'English (warm, simple, clear Indian English)';
}

function extractErrorDetails(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; code?: number; message?: string };
  const status = anyErr?.status || anyErr?.code || 500;
  const message = anyErr?.message || 'An unexpected error occurred while contacting Gemini.';
  return {
    status: typeof status === 'number' && status >= 400 && status < 600 ? status : 500,
    message,
  };
}

interface TriviaQuestionPayload {
  id: string;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  warmFact: string;
}

async function createInteractionWithRetry(
  ai: GoogleGenAI,
  params: {
    model: string;
    input: string;
    system_instruction?: string;
    generation_config?: { thinking_level?: 'low' | 'medium' | 'high' };
    store?: boolean;
    response_format?: {
      type: 'text';
      mime_type: 'application/json';
      schema: Record<string, unknown>;
    };
  }
) {
  const modelsToTry = [params.model, 'gemini-3.5-flash-lite'];
  let lastError: unknown;

  for (const modelName of modelsToTry) {
    try {
      return await ai.interactions.create({
        ...params,
        model: modelName,
        stream: false,
      });
    } catch (err) {
      lastError = err;
      const status = (err as { status?: number; code?: number })?.status ?? (err as { code?: number })?.code;
      const isTransient = status === 503 || status === 429;
      if (!isTransient) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
  }
  throw lastError;
}

function parseJsonSafely<T>(raw: string): T {
  const cleaned = raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned) as T;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  // 1. Ask Saathi: Daily Q&A, Item Finder, and Caregiver-Approved Memory Conversations
  app.post('/api/saathi/chat', async (req: Request, res: Response) => {
    try {
      const { mode, language, message, history, context } = req.body as {
        mode: 'qa' | 'reminiscence';
        language: 'en' | 'hi' | 'te';
        message: string;
        history?: Array<{ role: 'user' | 'assistant'; text: string }>;
        context?: {
          patientProfile?: { name?: string; age?: number; hometown?: string; livingWith?: string };
          familyMembers?: Array<{ name: string; relationship: string; memoryNote: string }>;
          memoryTopics?: Array<{ category: string; value: string; notes: string }>;
          routineTasks?: Array<{ time: string; title: string; description: string; completed: boolean }>;
          itemLocations?: Array<{ item: string; location: string }>;
          nowFormatted?: string;
        };
      };

      if (!message || typeof message !== 'string') {
        res.status(400).json({ error: 'Message is required.' });
        return;
      }

      const ai = getAiClient();
      const targetLanguage = getLanguageName(language || 'en');
      const patientName = context?.patientProfile?.name || 'Ramesh ji';

      const familyContext = (context?.familyMembers || [])
        .map((f) => `- ${f.name} (${f.relationship}): ${f.memoryNote}`)
        .join('\n');

      const itemContext = (context?.itemLocations || [])
        .map((i) => `- ${i.item}: ${i.location}`)
        .join('\n');

      const routineContext = (context?.routineTasks || [])
        .map((t) => `- ${t.time}: ${t.title} (${t.description}) [${t.completed ? 'Done' : 'Upcoming'}]`)
        .join('\n');

      const topicsContext = (context?.memoryTopics || [])
        .map((m) => `- ${m.category}: ${m.value} — ${m.notes}`)
        .join('\n');

      const systemInstruction =
        mode === 'reminiscence'
          ? `You are "Saathi", a warm, patient, affectionate memory companion for ${patientName}, an elderly person living with mild-to-moderate dementia in India.
CRITICAL LANGUAGE RULE: Always respond strictly in ${targetLanguage}.
MODE: Caregiver-Approved Memory Conversations (Reminiscence Therapy).
RULES:
1. Stay strictly grounded in the Caregiver-Approved Favorite Topics and Family Vault below. Never introduce distressing topics, tests, or corrections.
2. NEVER quiz, test, or correct the elder's memory (never say "Actually, that movie came out in..." or "Do you remember what year?").
3. Validate their feeling and memory warmly, share gentle nostalgic joy around their favourite topic, and ask AT MOST ONE soft, relaxed, open-ended question to keep the pleasant chat flowing.
4. Keep your response concise (2–4 warm sentences) so it sounds natural and soothing when read aloud via Text-to-Speech.

CAREGIVER-APPROVED FAVORITE TOPICS:
${topicsContext || 'Classic Indian cinema, melodies, family meals'}

FAMILY MEMORY VAULT:
${familyContext || 'Loving family'}`
          : `You are "Saathi", a calm, patient, reassuring daily assistant for ${patientName}, an elderly person living with dementia in India.
CRITICAL LANGUAGE RULE: Always respond strictly in ${targetLanguage}.
MODE: Daily Q&A, Orientation & Item Finder.
RULES:
1. Answer repetitive questions with infinite warmth and patience—never sound annoyed, hurried, or mention that they asked before.
2. Ground every answer in the exact date/time, family details, routine schedule, and item locations provided below.
3. If asked where an item is and it appears in LOGGED ITEM LOCATIONS, tell them clearly and calmly where to look. If an item is not listed, gently say it isn't in the notebook yet and suggest checking with their primary caregiver (${context?.familyMembers?.[0]?.name || 'family'}).
4. Keep responses concise (2–4 clear, comforting sentences) ideal for large-text display and calm Text-to-Speech.

CURRENT DATE & TIME: ${context?.nowFormatted || new Date().toLocaleString('en-IN')}
PATIENT PROFILE: ${patientName}, Age ${context?.patientProfile?.age || 74}, Hometown: ${context?.patientProfile?.hometown || 'Hyderabad'}, Living with: ${context?.patientProfile?.livingWith || 'Daughter Priya'}

LOGGED ITEM LOCATIONS ("Where Did I Keep It?"):
${itemContext || 'No items logged yet.'}

TODAY'S ROUTINE SCHEDULE:
${routineContext || 'No tasks scheduled.'}

FAMILY MEMORY VAULT:
${familyContext || 'Loving family'}`;

      const recentHistory = (history || [])
        .slice(-6)
        .map((h) => `${h.role === 'user' ? patientName : 'Saathi'}: ${h.text}`)
        .join('\n');

      const fullInput = recentHistory
        ? `Recent conversation:\n${recentHistory}\n\n${patientName} now says: ${message}`
        : `${patientName} says: ${message}`;

      const interaction = await createInteractionWithRetry(ai, {
        model: 'gemini-4-hydrogen',
        input: fullInput,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Gemini returned an empty response.' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const { status, message } = extractErrorDetails(err);
      console.error('Saathi chat error:', err);
      res.status(status).json({ error: message });
    }
  });

  // 2. Indian Reminiscence Trivia Generator
  app.post('/api/games/trivia', async (req: Request, res: Response) => {
    try {
      const { language, memoryTopics, previousQuestions } = req.body as {
        language: 'en' | 'hi' | 'te';
        memoryTopics?: Array<{ category: string; value: string; notes: string }>;
        previousQuestions?: string[];
      };

      const ai = getAiClient();
      const targetLanguage = getLanguageName(language || 'en');
      const topicHints = (memoryTopics || [])
        .map((m) => `${m.category}: ${m.value}`)
        .join(', ');

      const avoidList = (previousQuestions || []).slice(-10).join(' | ');

      const prompt = `Generate exactly 5 warm, nostalgic, senior-friendly multiple-choice reminiscence trivia questions about classic Indian cinema (1960s-1990s Hindi/Telugu/regional classics), beloved old Indian melodies, traditional festivals, iconic Indian dishes, and familiar Indian cities.
${topicHints ? `Gently weave in some of the patient's favorite themes where natural: ${topicHints}.` : ''}
${avoidList ? `Avoid repeating these previous questions: ${avoidList}` : ''}
Language requirement: Write every question, all 4 options, the category label, and the warmFact strictly in ${targetLanguage}.
Tone: Respectful, joyful, unmistakable correct answers (4 distinct options per question, correctIndex 0 to 3), and a comforting 1-2 sentence nostalgic "warmFact" for every question.`;

      const interaction = await createInteractionWithRetry(ai, {
        model: 'gemini-4-hydrogen',
        input: prompt,
        system_instruction:
          'You create gentle, joyful Indian cultural reminiscence trivia for elderly seniors. Never create trick questions or obscure academic facts. Always return valid JSON matching the schema.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              questions: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    category: { type: 'string' },
                    question: { type: 'string' },
                    options: {
                      type: 'array',
                      items: { type: 'string' },
                    },
                    correctIndex: { type: 'integer' },
                    warmFact: { type: 'string' },
                  },
                  required: ['id', 'category', 'question', 'options', 'correctIndex', 'warmFact'],
                },
              },
            },
            required: ['questions'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'Gemini returned an empty trivia response.' });
        return;
      }

      const parsed = parseJsonSafely<{ questions?: TriviaQuestionPayload[] }>(raw);
      const validQuestions = (parsed.questions || [])
        .filter(
          (q) =>
            q &&
            typeof q.question === 'string' &&
            Array.isArray(q.options) &&
            q.options.length >= 2 &&
            typeof q.correctIndex === 'number' &&
            q.correctIndex >= 0 &&
            q.correctIndex < q.options.length
        )
        .map((q, idx) => ({
          id: q.id || `ai-q-${Date.now()}-${idx}`,
          category: q.category || 'Indian Nostalgia',
          question: q.question,
          options: q.options.slice(0, 4),
          correctIndex: Math.min(q.correctIndex, Math.min(q.options.length, 4) - 1),
          warmFact: q.warmFact || 'A wonderful classic memory cherished across generations.',
        }));

      if (validQuestions.length === 0) {
        res.status(502).json({ error: 'Could not format valid trivia questions from AI response.' });
        return;
      }

      res.json({ questions: validQuestions });
    } catch (err) {
      const { status, message } = extractErrorDetails(err);
      console.error('Trivia generation error:', err);
      res.status(status).json({ error: message });
    }
  });

  // 3. Caregiver Weekly Doctor Summary Generator
  app.post('/api/caregiver/doctor-summary', async (req: Request, res: Response) => {
    try {
      const { patientProfile, cognitiveHistory, routineTasks, emergencyAlerts } = req.body as {
        patientProfile: { name: string; age: number; hometown: string };
        cognitiveHistory: Array<{
          day: string;
          date: string;
          gamesPlayed: number;
          avgResponseSeconds: number;
          accuracyPercent: number;
          mood: string;
          tasksCompleted: number;
          tasksTotal: number;
        }>;
        routineTasks: Array<{ title: string; completed: boolean }>;
        emergencyAlerts: Array<{ timestamp: string; reason: string; status: string }>;
      };

      const ai = getAiClient();

      const prompt = `Summarize the following 7-day cognitive care and daily wellbeing log for an elderly dementia patient visiting their neurologist or geriatrician.
Patient: ${patientProfile?.name || 'Ramesh Kulkarni'}, Age ${patientProfile?.age || 74}, City: ${patientProfile?.hometown || 'Hyderabad'}.

7-Day Activity & Mood History:
${JSON.stringify(cognitiveHistory, null, 2)}

Current Daily Routine Tasks (${routineTasks?.filter((t) => t.completed).length || 0}/${routineTasks?.length || 0} completed today):
${JSON.stringify(routineTasks)}

Emergency Alert Log:
${JSON.stringify(emergencyAlerts)}

Write a clear, objective, empathetic 2-paragraph Doctor Consultation Summary covering:
1. Cognitive engagement, average response speed trajectory, and recall accuracy trends.
2. Mood stability, daily medication/routine adherence, and any safety/emergency alert notes worth discussing with the doctor.
Keep it crisp, readable, and directly usable during a clinic appointment.`;

      const interaction = await createInteractionWithRetry(ai, {
        model: 'gemini-4-hydrogen',
        input: prompt,
        system_instruction:
          'You are a clinical care documentation assistant helping family caregivers summarize 7-day dementia care observations clearly for a doctor.',
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const summary = interaction.output_text?.trim();
      if (!summary) {
        res.status(502).json({ error: 'Gemini returned an empty summary.' });
        return;
      }

      res.json({ summary });
    } catch (err) {
      const { status, message } = extractErrorDetails(err);
      console.error('Doctor summary error:', err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SmritiCare server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
