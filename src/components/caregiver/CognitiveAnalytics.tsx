import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Copy, Check, FileText, Loader2, Sparkles } from 'lucide-react';
import { useSmriti } from '../../context/SmritiContext';

export function CognitiveAnalytics() {
  const { state } = useSmriti();
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const history = state.cognitiveHistory;
  const totalGames = history.reduce((acc, d) => acc + d.gamesPlayed, 0);
  const avgSpeed = (
    history.reduce((acc, d) => acc + d.avgResponseSeconds, 0) / Math.max(1, history.length)
  ).toFixed(1);
  const totalTasksDone = history.reduce((acc, d) => acc + d.tasksCompleted, 0);
  const totalTasksPossible = history.reduce((acc, d) => acc + d.tasksTotal, 0);
  const adherencePct = Math.round((totalTasksDone / Math.max(1, totalTasksPossible)) * 100);
  const calmDays = history.filter((d) => d.mood === 'calm').length;

  const generateDoctorSummary = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/caregiver/doctor-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientProfile: state.patientProfile,
          cognitiveHistory: state.cognitiveHistory,
          routineTasks: state.routineTasks,
          emergencyAlerts: state.emergencyAlerts,
        }),
      });
      const data = (await response.json()) as { summary?: string; error?: string };
      if (!response.ok || !data.summary) {
        throw new Error(data.error || 'Could not generate doctor summary.');
      }
      setSummary(data.summary);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to generate summary.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!summary) return;
    navigator.clipboard?.writeText(summary).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2D9C8] rounded-2xl p-5 space-y-1">
          <div className="text-sm font-medium text-[#43505E]">Weekly Games Completed</div>
          <div className="text-3xl font-bold text-[#14212E] font-mono-tabular">{totalGames}</div>
          <div className="text-xs text-[#0F5C5C]">Across last 7 days</div>
        </div>

        <div className="bg-white border border-[#E2D9C8] rounded-2xl p-5 space-y-1">
          <div className="text-sm font-medium text-[#43505E]">Avg Response Speed</div>
          <div className="text-3xl font-bold text-[#14212E] font-mono-tabular">{avgSpeed}s</div>
          <div className="text-xs text-[#43505E]">Adaptive DDA Level {state.ddaLevel}</div>
        </div>

        <div className="bg-white border border-[#E2D9C8] rounded-2xl p-5 space-y-1">
          <div className="text-sm font-medium text-[#43505E]">Routine Adherence</div>
          <div className="text-3xl font-bold text-[#0F5C5C] font-mono-tabular">{adherencePct}%</div>
          <div className="text-xs text-[#43505E]">
            {totalTasksDone} of {totalTasksPossible} tasks completed
          </div>
        </div>

        <div className="bg-white border border-[#E2D9C8] rounded-2xl p-5 space-y-1">
          <div className="text-sm font-medium text-[#43505E]">Calm & Happy Check-Ins</div>
          <div className="text-3xl font-bold text-[#14212E] font-mono-tabular">
            {calmDays} / {history.length} days
          </div>
          <div className="text-xs text-[#43505E]">
            Latest: {state.lastMoodCheckIn?.mood || 'calm'}
          </div>
        </div>
      </div>

      {/* Recharts Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Engagement & Response Speed */}
        <div className="bg-white border border-[#E2D9C8] rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-[#14212E]">
              Cognitive Engagement & Response Speed
            </h3>
            <p className="text-sm text-[#43505E]">
              Games played (bars) vs. average response time in seconds (line)
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={history} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE7DA" />
                <XAxis dataKey="day" tick={{ fill: '#43505E', fontSize: 12 }} />
                <YAxis yAxisId="left" tick={{ fill: '#43505E', fontSize: 12 }} />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: '#43505E', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2D9C8',
                    borderRadius: '12px',
                    fontSize: '13px',
                  }}
                />
                <Bar
                  yAxisId="left"
                  dataKey="gamesPlayed"
                  name="Games Played"
                  fill="#0F5C5C"
                  radius={[6, 6, 0, 0]}
                  barSize={26}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="avgResponseSeconds"
                  name="Avg Response (s)"
                  stroke="#B45309"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#B45309' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Routine Completion & Mood */}
        <div className="bg-white border border-[#E2D9C8] rounded-2xl p-6 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-[#14212E]">
              Daily Routine Adherence & Mood Trend
            </h3>
            <p className="text-sm text-[#43505E]">
              Completed vs. scheduled daily tasks alongside mood check-ins
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={history} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE7DA" />
                <XAxis dataKey="day" tick={{ fill: '#43505E', fontSize: 12 }} />
                <YAxis tick={{ fill: '#43505E', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2D9C8',
                    borderRadius: '12px',
                    fontSize: '13px',
                  }}
                />
                <Bar
                  dataKey="tasksCompleted"
                  name="Completed Tasks"
                  fill="#0F5C5C"
                  radius={[6, 6, 0, 0]}
                  barSize={20}
                />
                <Bar
                  dataKey="tasksTotal"
                  name="Scheduled Tasks"
                  fill="#D7CBB7"
                  radius={[6, 6, 0, 0]}
                  barSize={20}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* 7-Day Mood Strip */}
          <div className="pt-3 border-t border-[#EFE7DA] grid grid-cols-7 gap-2 text-center">
            {history.map((item) => (
              <div key={item.date} className="space-y-1">
                <div className="text-xs font-medium text-[#43505E]">{item.day}</div>
                <div
                  className={`text-xs font-semibold py-1 rounded-lg ${
                    item.mood === 'calm'
                      ? 'bg-[#E8F3F1] text-[#0F5C5C]'
                      : 'bg-[#FDF4E7] text-[#92400E]'
                  }`}
                >
                  {item.mood === 'calm' ? 'Calm' : item.mood === 'tired' ? 'Tired' : 'Anxious'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Gemini Weekly Doctor Summary */}
      <div className="bg-white border border-[#E2D9C8] rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-[#14212E] flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#0F5C5C]" />
              <span>Doctor Consultation Summary</span>
            </h3>
            <p className="text-sm text-[#43505E]">
              Synthesizes 7-day recall accuracy, response times, mood check-ins, and routine tasks
              for your next neurology or geriatrician visit.
            </p>
          </div>

          <button
            type="button"
            onClick={generateDoctorSummary}
            disabled={loading}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0F5C5C] hover:bg-[#0B4747] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{loading ? 'Generating Summary...' : 'Generate Weekly Doctor Summary'}</span>
          </button>
        </div>

        {errorMsg && (
          <div className="bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-xl px-4 py-3 text-sm">
            {errorMsg}
          </div>
        )}

        {summary && (
          <div className="bg-[#FAF7F2] border border-[#E2D9C8] rounded-xl p-5 space-y-4">
            <div className="text-base text-[#14212E] leading-relaxed whitespace-pre-line">
              {summary}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleCopy}
                className="px-4 py-2 rounded-lg border border-[#D7CBB7] bg-white hover:bg-[#EFE7DA] text-xs font-semibold text-[#14212E] inline-flex items-center gap-2"
              >
                {copied ? <Check className="w-4 h-4 text-[#0F5C5C]" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied to Clipboard' : 'Copy Summary'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
