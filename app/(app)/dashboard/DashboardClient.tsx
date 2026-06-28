'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Trophy, TrendingUp, TrendingDown, Target, Crosshair, Sword,
  Star, Activity, Shield, Flame, Award, ChevronUp, ChevronDown,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Area, AreaChart,
} from 'recharts';
import type { UserSession } from '@/types/valorant';
import { rankColor, timeAgo } from '@/lib/utils';

interface Props { session: UserSession }

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

function StatCard({ label, value, sub, icon: Icon, color = '#FF4655', trend }: any) {
  return (
    <motion.div variants={item} className="glass-card p-6 flex flex-col items-center text-center relative overflow-hidden group hover:scale-[1.03] transition-all">
      <div className="absolute top-0 right-0 w-24 h-24 rounded-full opacity-[0.02]"
           style={{ background: color, transform: 'translate(30%, -30%)' }} />
      <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
           style={{ background: `${color}12`, border: `1px solid ${color}25` }}>
        <Icon size={18} color={color} />
      </div>
      <div className="text-[10px] font-bold tracking-wider uppercase mb-1.5" style={{ color: 'var(--text-secondary)' }}>{label}</div>
      <div className="text-3xl font-extrabold text-white mb-1.5 tracking-tight">{value}</div>
      {sub && <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>{sub}</div>}
    </motion.div>
  );
}

function RRTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="glass-card p-3 text-xs border border-[#FF4655]/20">
      <div className="font-semibold text-white mb-1">{d.map}</div>
      <div style={{ color: d.change >= 0 ? '#22c55e' : '#FF4655' }}>
        {d.change >= 0 ? '+' : ''}{d.change} RR
      </div>
      <div style={{ color: 'var(--text-muted)' }}>{d.tier}</div>
    </div>
  );
}

export function DashboardClient({ session }: Props) {
  const { data: mmrData, isLoading: mmrLoading } = useQuery({
    queryKey: ['mmr'],
    queryFn: async () => {
      const res = await fetch('/api/valorant/mmr');
      if (!res.ok) throw new Error('Failed');
      return res.json().then(d => d.data);
    },
    staleTime: 2 * 60 * 1000,
  });

  const { data: matchData, isLoading: matchLoading } = useQuery({
    queryKey: ['matches', 'competitive'],
    queryFn: async () => {
      const res = await fetch('/api/valorant/matches');
      if (!res.ok) throw new Error('Failed');
      return res.json().then(d => d.data);
    },
  });

  const mmr     = mmrData?.mmr;
  const stats   = mmrData?.stats;
  const rrHist  = mmrData?.rrHistory ?? [];
  const matches = matchData ?? [];

  const isLoading = mmrLoading || matchLoading;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-4xl text-white mb-1">
            Welcome back, <span style={{ color: '#FF4655' }}>{session.gameName}</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            {session.region.toUpperCase()} • Level {session.accountLevel}
          </p>
        </div>
      </div>

      {/* Rank Hero Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8 mb-8 relative overflow-hidden"
        style={{ borderColor: mmr ? `${rankColor(mmr.currentTierName)}40` : 'var(--border)' }}
      >
        <div className="absolute inset-0 opacity-5" style={{
          background: mmr ? `radial-gradient(ellipse at right, ${rankColor(mmr.currentTierName)} 0%, transparent 60%)` : 'none',
        }} />
        <div className="flex items-center gap-8 relative">
          {/* Rank Icon */}
          <div className="relative">
            {isLoading ? (
              <div className="skeleton w-24 h-24 rounded-full" />
            ) : (
              <>
                <img
                  src={mmr?.images?.large ?? ''}
                  alt={mmr?.currentTierName ?? 'Rank'}
                  className="w-24 h-24 object-contain drop-shadow-2xl animate-float"
                  onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
                <div className="absolute inset-0 rounded-full blur-xl opacity-30"
                     style={{ background: rankColor(mmr?.currentTierName ?? '') }} />
              </>
            )}
          </div>

          {/* Rank Info */}
          <div className="flex-1">
            {isLoading ? (
              <>
                <div className="skeleton h-8 w-48 mb-2" />
                <div className="skeleton h-4 w-32" />
              </>
            ) : (
              <>
                <div className="font-display font-bold text-3xl mb-1"
                     style={{ color: rankColor(mmr?.currentTierName ?? '') }}>
                   {mmr?.currentTierName ?? 'Unranked'}
                </div>
                <div className="text-lg font-semibold text-white mb-2">
                  {mmr?.rankingInTier ?? 0} RR
                  <span className="text-sm ml-2 font-normal"
                        style={{ color: (mmr?.mmrChangeToLastGame ?? 0) >= 0 ? '#22c55e' : '#FF4655' }}>
                    {(mmr?.mmrChangeToLastGame ?? 0) >= 0 ? '+' : ''}{mmr?.mmrChangeToLastGame ?? 0} last game
                  </span>
                </div>
                {/* RR Bar */}
                <div className="w-64 max-w-full">
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${mmr?.rankingInTier ?? 0}%` }} />
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>0 RR</span>
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>100 RR</span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Peak Rank */}
          {mmr?.peakTierName && (
            <div className="px-5 py-3 rounded-xl border bg-[#121824]/40 text-center flex-shrink-0 hidden md:block"
                 style={{ borderColor: 'var(--border)' }}>
              <div className="text-[10px] font-bold tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>PEAK RANK</div>
              <div className="font-display font-bold text-sm tracking-wide" style={{ color: rankColor(mmr.peakTierName) }}>
                {mmr.peakTierName}
              </div>
              <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>{mmr.peakEpisode}</div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8"
      >
        <StatCard label="Win Rate"     value={isLoading ? '—' : `${stats?.winRate ?? 0}%`}  sub={`${stats?.wins ?? 0}W / ${stats?.losses ?? 0}L`}   icon={Trophy}    color="#22c55e" />
        <StatCard label="KDA"          value={isLoading ? '—' : `${stats?.kda ?? 0}`}         sub={`${stats?.avgKills ?? 0}/${stats?.avgDeaths ?? 0}/${stats?.avgAssists ?? 0}`} icon={Sword} color="#FF4655" />
        <StatCard label="Avg ACS"      value={isLoading ? '—' : `${stats?.avgACS ?? 0}`}      sub="Per match"                                            icon={Target}    color="#a855f7" />
        <StatCard label="Headshot %"   value={isLoading ? '—' : `${stats?.avgHeadshotPct ?? 0}%`} sub="Avg per match"                                  icon={Crosshair} color="#60a5fa" />
        <StatCard label="Avg ADR"      value={isLoading ? '—' : `${stats?.avgADR ?? 0}`}      sub="Damage per round"                                     icon={Flame}     color="#f97316" />
        <StatCard label="Total Matches" value={isLoading ? '—' : `${stats?.totalMatches ?? 0}`} sub="This season"                                        icon={Activity}  color="#fbbf24" />
        <StatCard label="Avg Kills"    value={isLoading ? '—' : `${stats?.avgKills ?? 0}`}    sub="Per match"                                            icon={Sword}     color="#FF4655" />
        <StatCard label="Peak Rank"    value={isLoading ? '—' : (mmr?.peakTierName ?? '—')}   sub={mmr?.peakEpisode ?? ''}                               icon={Star}      color="#fffbeb" />
      </motion.div>

      {/* Charts + Agents row */}
      <div className="grid lg:grid-cols-3 gap-8 mb-8">
        {/* RR History Chart */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-6 lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-white">RR History</h2>
            <span className="text-xs px-2 py-1 rounded" style={{ background: 'var(--bg-surface)', color: 'var(--text-muted)' }}>
              Last 20 games
            </span>
          </div>

          {isLoading ? (
            <div className="skeleton h-48" />
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={rrHist} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="rrGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#FF4655" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#FF4655" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="map" tick={{ fontSize: 10, fill: '#4E637A' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#4E637A' }} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
                <Tooltip content={<RRTooltip />} />
                <Area type="monotone" dataKey="elo" stroke="#FF4655" strokeWidth={2} fill="url(#rrGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        {/* Favorite Agents */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="glass-card p-6"
        >
          <h2 className="font-semibold text-white mb-4">Top Agents</h2>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-10" />)}
            </div>
          ) : (
            <div className="space-y-4">
              {(stats?.favoriteAgents ?? []).map((agent: any, idx: number) => (
                <div key={agent.name} className="flex items-center gap-4 py-0.5">
                  <span className="text-xs w-4 font-bold" style={{ color: 'var(--text-muted)' }}>{idx + 1}</span>
                  <img src={agent.image} alt={agent.name} className="w-9 h-9 rounded-full object-cover"
                       style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-white">{agent.name}</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {agent.matches} games · {agent.winRate}% WR
                    </div>
                  </div>
                  <div className="text-xs font-bold" style={{ color: '#22c55e' }}>{agent.avgKDA} KDA</div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Recent Matches */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="glass-card p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-white">Recent Matches</h2>
          <a href="/matches" className="text-xs font-medium"
             style={{ color: '#FF4655' }}>View All →</a>
        </div>

        {matchLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-14" />)}
          </div>
        ) : (
          <div className="space-y-3">
            {matches.slice(0, 5).map((m: any) => (
              <a key={m.matchId} href={`/matches/${m.matchId}`}
                 className="grid grid-cols-12 gap-4 p-4 rounded-xl transition-all group items-center"
                 style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.01)' }}
                 onMouseEnter={e => {
                   e.currentTarget.style.background = 'rgba(255,70,85,0.04)';
                   e.currentTarget.style.borderColor = 'rgba(255,70,85,0.15)';
                 }}
                 onMouseLeave={e => {
                   e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                   e.currentTarget.style.borderColor = 'rgba(255,255,255,0.01)';
                 }}>
                {/* Col 1-3: Agent Avatar + Name + Mode */}
                <div className="col-span-3 flex items-center gap-3">
                  <img src={m.agent?.image} alt={m.agent?.name} className="w-10 h-10 rounded-full object-cover"
                       style={{ background: 'var(--bg-surface)', border: '2px solid rgba(255,70,85,0.3)' }} />
                  <div>
                    <div className="text-sm font-semibold text-white truncate">{m.agent?.name}</div>
                    <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{m.mode}</div>
                  </div>
                </div>

                {/* Col 4-5: Map */}
                <div className="col-span-2">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">{m.map}</span>
                </div>

                {/* Col 6-7: Win/Loss status & score */}
                <div className="col-span-2 text-center md:text-left">
                  <span className={`badge ${m.won ? 'badge-win' : 'badge-loss'} text-[10px] mb-1`}>
                    {m.won ? 'WIN' : 'LOSS'}
                  </span>
                  <div className="text-xs font-bold text-white mt-0.5">{m.score.ally} - {m.score.enemy}</div>
                </div>

                {/* Col 8-10: Stats */}
                <div className="col-span-3 grid grid-cols-2 gap-2 text-center">
                  <div>
                    <div className="text-[9px] text-muted uppercase font-bold" style={{ color: 'var(--text-muted)' }}>KDA</div>
                    <div className="text-xs font-semibold text-white">{m.stats?.kills}/{m.stats?.deaths}/{m.stats?.assists}</div>
                  </div>
                  <div>
                    <div className="text-[9px] text-muted uppercase font-bold" style={{ color: 'var(--text-muted)' }}>ACS</div>
                    <div className="text-xs font-semibold text-white">{m.stats?.acs}</div>
                  </div>
                </div>

                {/* Col 11-12: RR Delta & Time */}
                <div className="col-span-2 text-right">
                  <div className="text-sm font-extrabold"
                       style={{ color: m.rrDelta >= 0 ? '#22c55e' : '#FF4655' }}>
                    {m.rrDelta >= 0 ? '+' : ''}{m.rrDelta} RR
                  </div>
                  <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{timeAgo(m.date)}</div>
                </div>
              </a>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
