'use client';

import { useQuery, useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import {
  Bot, Star, Target, Crosshair, Shield, Zap, TrendingUp,
  CheckCircle, AlertCircle, Lightbulb, Dumbbell, ChevronDown, ChevronUp, Sparkles
} from 'lucide-react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import type { CoachReport, MatchSummary } from '@/types/valorant';
import { DEMO_RR_HISTORY } from '@/lib/demo/data';
import { useToast } from '@/components/ui/Toast';

function RatingCircle({ value, label, color = '#FF4655' }: { value: number; label: string; color?: string }) {
  const circumference = 2 * Math.PI * 22;
  const dash = (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative w-14 h-14">
        <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
          <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="4" />
          <motion.circle
            cx="28" cy="28" r="22" fill="none"
            stroke={color} strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference - dash }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold text-white">{value}</span>
        </div>
      </div>
      <span className="text-[10px] font-medium text-center" style={{ color: 'var(--text-muted)' }}>{label}</span>
    </div>
  );
}

function ReportCard({ report, matchId }: { report: CoachReport; matchId: string }) {
  const [expanded, setExpanded] = useState(false);

  const radarData = [
    { subject: 'Aim',         A: report.ratings.aim },
    { subject: 'Game Sense',  A: report.ratings.gameSense },
    { subject: 'Positioning', A: report.ratings.positioning },
    { subject: 'Economy',     A: report.ratings.economy },
    { subject: 'Utility',     A: report.ratings.utility },
    { subject: 'Consistency', A: report.ratings.consistency },
  ];

  const overallColor = report.ratings.overall >= 70 ? '#22c55e' : report.ratings.overall >= 50 ? '#fbbf24' : '#FF4655';

  return (
    <motion.div layout className="glass-card overflow-hidden">
      {/* Header */}
      <div
        className="flex items-center gap-4 p-5 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
             style={{ background: `${overallColor}20` }}>
          <Bot size={22} style={{ color: overallColor }} />
        </div>
        <div className="flex-1">
          <div className="font-semibold text-white mb-0.5">Match Analysis</div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Match ID: {matchId.slice(-8)}</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold" style={{ color: overallColor }}>{report.ratings.overall}</div>
          <div className="text-[10px] font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>Overall</div>
        </div>
        {expanded ? <ChevronUp size={18} style={{ color: 'var(--text-muted)' }} /> : <ChevronDown size={18} style={{ color: 'var(--text-muted)' }} />}
      </div>

      {expanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="border-t px-5 pb-5"
          style={{ borderColor: 'var(--border)' }}
        >
          {/* Rating circles */}
          <div className="flex flex-wrap justify-around gap-4 py-6">
            {[
              { label: 'Aim',      value: report.ratings.aim,         color: '#FF4655' },
              { label: 'Sense',    value: report.ratings.gameSense,   color: '#a855f7' },
              { label: 'Position', value: report.ratings.positioning, color: '#60a5fa' },
              { label: 'Economy',  value: report.ratings.economy,     color: '#22c55e' },
              { label: 'Utility',  value: report.ratings.utility,     color: '#fbbf24' },
              { label: 'Consist.', value: report.ratings.consistency, color: '#f97316' },
              { label: 'Mental',   value: report.ratings.mental,      color: '#ec4899' },
            ].map(r => <RatingCircle key={r.label} {...r} />)}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Radar Chart */}
            <div>
              <h4 className="text-sm font-semibold text-white mb-3">Performance Radar</h4>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.06)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#4E637A' }} />
                  <Radar dataKey="A" stroke="#FF4655" fill="#FF4655" fillOpacity={0.15} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Coach Summary */}
            <div>
              <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <Sparkles size={14} color="#FF4655" /> Coach Summary
              </h4>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {report.analysis.coachSummary}
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mt-6">
            {/* Mistakes */}
            <div>
              <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                <AlertCircle size={14} color="#FF4655" />
                <span style={{ color: '#FF4655' }}>Top Mistakes</span>
              </h4>
              <ul className="space-y-2">
                {report.analysis.top5Mistakes.map((m, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    <span className="font-bold mt-0.5" style={{ color: '#FF4655' }}>{i + 1}.</span>
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Strengths */}
            <div>
              <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                <CheckCircle size={14} color="#22c55e" />
                <span style={{ color: '#22c55e' }}>Top Strengths</span>
              </h4>
              <ul className="space-y-2">
                {report.analysis.top5Strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    <span className="font-bold mt-0.5" style={{ color: '#22c55e' }}>{i + 1}.</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Practice Plan */}
          <div className="mt-6 p-4 rounded-xl" style={{ background: 'rgba(255,70,85,0.06)', border: '1px solid rgba(255,70,85,0.2)' }}>
            <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
              <Dumbbell size={14} color="#FF4655" /> Tomorrow's Practice Plan
            </h4>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{report.analysis.tomorrowPractice}</p>
          </div>

          {/* Drills */}
          <div className="mt-4">
            <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
              <Target size={14} color="#a855f7" /> Recommended Drills
            </h4>
            <div className="flex flex-wrap gap-2">
              {report.analysis.suggestedDrills.map((d, i) => (
                <span key={i} className="text-xs px-3 py-1.5 rounded-full"
                      style={{ background: 'rgba(168,85,247,0.15)', color: '#a855f7', border: '1px solid rgba(168,85,247,0.3)' }}>
                  {d}
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

export function CoachClient() {
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: matchData } = useQuery<{ data: MatchSummary[] }>({
    queryKey: ['matches', 'competitive'],
    queryFn: () => fetch('/api/valorant/matches').then(r => r.json()),
  });

  const { data: mmrData } = useQuery({
    queryKey: ['mmr'],
    queryFn: () => fetch('/api/valorant/mmr').then(r => r.json()).then(d => d.data),
  });

  const { data: reportData, isPending: isAnalyzing } = useQuery<{ data: CoachReport }>({
    queryKey: ['ai-report', selectedMatchId],
    queryFn: () => fetch('/api/ai/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ matchId: selectedMatchId }),
    }).then(r => r.json()),
    enabled: !!selectedMatchId,
  });

  // Display toast feedback on report generation state
  useEffect(() => {
    if (selectedMatchId) {
      if (isAnalyzing) {
        toast('Starting AI gameplay analysis with Gemini...', 'info', 2000);
      } else if (reportData?.data) {
        toast('Coaching report compiled successfully!', 'success', 3000);
      }
    }
  }, [isAnalyzing, reportData, selectedMatchId, toast]);

  const matches = matchData?.data ?? [];
  const rrHistory = mmrData?.rrHistory ?? DEMO_RR_HISTORY;

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display font-bold text-4xl text-white mb-1">
          AI Coach <span style={{ color: '#FF4655' }}>Center</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          AI-powered analysis powered by Google Gemini
        </p>
      </div>

      {/* Performance Trends */}
      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-5">
          <h2 className="font-semibold text-white mb-4">RR Progression</h2>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={rrHistory.slice(-15)} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="rrGrad2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF4655" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#FF4655" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="map" tick={{ fontSize: 9, fill: '#4E637A' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 9, fill: '#4E637A' }} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
              <Tooltip contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 11 }} />
              <Area type="monotone" dataKey="elo" stroke="#FF4655" strokeWidth={2} fill="url(#rrGrad2)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Improvement tips */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.1 } }} className="glass-card p-5">
          <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Lightbulb size={16} color="#fbbf24" /> Quick Insights
          </h2>
          <div className="space-y-3">
            {[
              { icon: Target, label: 'Your headshot %', value: `${mmrData?.stats?.avgHeadshotPct ?? 28}%`, hint: 'Top 25% of your rank', color: '#22c55e' },
              { icon: TrendingUp, label: 'Win rate',  value: `${mmrData?.stats?.winRate ?? 57.5}%`,  hint: 'Above 50% — stay consistent', color: '#22c55e' },
              { icon: Zap, label: 'Avg ACS',           value: String(mmrData?.stats?.avgACS ?? 287), hint: 'Strong combat score', color: '#fbbf24' },
              { icon: Shield, label: 'Most played',    value: 'Gekko', hint: '62% win rate on this agent', color: '#a855f7' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                     style={{ background: `${item.color}20` }}>
                  <item.icon size={13} style={{ color: item.color }} />
                </div>
                <div className="flex-1">
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{item.label}</div>
                  <div className="text-sm font-bold text-white">{item.value}
                    <span className="text-xs font-normal ml-2" style={{ color: item.color }}>{item.hint}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Match selector + AI analysis */}
      <div className="glass-card p-5 mb-6">
        <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
          <Bot size={16} color="#FF4655" /> Analyze a Match
        </h2>
        <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
          Select a match to get a detailed AI coaching report with actionable improvements.
        </p>
        <div className="flex flex-wrap gap-2">
          {matches.slice(0, 10).map((m: MatchSummary) => (
            <button
              key={m.matchId}
              onClick={() => setSelectedMatchId(m.matchId)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all"
              style={{
                background: selectedMatchId === m.matchId ? 'rgba(255,70,85,0.2)' : 'var(--bg-surface)',
                border: `1px solid ${selectedMatchId === m.matchId ? 'rgba(255,70,85,0.5)' : 'var(--border)'}`,
                color: selectedMatchId === m.matchId ? '#FF4655' : 'var(--text-secondary)',
              }}
            >
              <img src={m.agent?.image} alt="" className="w-5 h-5 rounded-full object-cover" />
              {m.map} · {m.won ? '✓' : '✗'} · {m.rrDelta >= 0 ? '+' : ''}{m.rrDelta}RR
            </button>
          ))}
        </div>
      </div>

      {/* AI Report */}
      {selectedMatchId && (
        <div>
          {isAnalyzing ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-12 text-center"
            >
              <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                   style={{ background: 'rgba(255,70,85,0.15)', animation: 'pulse 2s infinite' }}>
                <Bot size={30} color="#FF4655" />
              </div>
              <h3 className="font-semibold text-lg text-white mb-2">Analyzing your match...</h3>
              <p style={{ color: 'var(--text-secondary)' }}>
                Gemini AI is processing your gameplay data. This takes 5-15 seconds.
              </p>
            </motion.div>
          ) : reportData?.data && (
            <ReportCard report={reportData.data} matchId={selectedMatchId} />
          )}
        </div>
      )}
    </div>
  );
}
