'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { Filter, ChevronRight, Trophy, Sword, Target, Crosshair, Clock } from 'lucide-react';
import type { MatchSummary } from '@/types/valorant';
import { timeAgo, formatDuration, rankColor } from '@/lib/utils';

const MODES = ['All', 'Competitive', 'Unrated', 'Spike Rush', 'Deathmatch'];
const RESULTS = ['All', 'Victory', 'Defeat'];

export function MatchesClient() {
  const [modeFilter, setModeFilter] = useState('Competitive');
  const [resultFilter, setResultFilter] = useState('All');

  const { data, isLoading } = useQuery<{ data: MatchSummary[] }>({
    queryKey: ['matches', modeFilter.toLowerCase()],
    queryFn: () => fetch(`/api/valorant/matches?mode=${modeFilter.toLowerCase()}&size=20`).then(r => r.json()),
  });

  const matches = (data?.data ?? []).filter(m => {
    if (resultFilter === 'Victory') return m.won;
    if (resultFilter === 'Defeat')  return !m.won;
    return true;
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display font-bold text-4xl text-white mb-1">Match History</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Your recent competitive matches</p>
      </div>

      {/* Filters */}
      <div className="glass-card p-6 mb-8 flex flex-wrap items-center gap-6">
        <div className="flex items-center gap-2 mr-2" style={{ color: 'var(--text-muted)' }}>
          <Filter size={15} />
          <span className="text-sm font-medium">Filter</span>
        </div>

        {/* Mode filter */}
        <div className="flex items-center gap-2 flex-wrap">
          {MODES.map(m => (
            <button
              key={m}
              onClick={() => setModeFilter(m)}
              className="px-4.5 py-2 rounded-lg text-xs font-semibold transition-all"
              style={{
                background: modeFilter === m ? 'rgba(255,70,85,0.2)' : 'var(--bg-surface)',
                color: modeFilter === m ? '#FF4655' : 'var(--text-muted)',
                border: modeFilter === m ? '1px solid rgba(255,70,85,0.4)' : '1px solid var(--border)',
              }}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="w-px h-6" style={{ background: 'var(--border)' }} />

        {/* Result filter */}
        <div className="flex items-center gap-2">
          {RESULTS.map(r => (
            <button
              key={r}
              onClick={() => setResultFilter(r)}
              className="px-4.5 py-2 rounded-lg text-xs font-semibold transition-all"
              style={{
                background: resultFilter === r ? (r === 'Victory' ? 'rgba(34,197,94,0.2)' : r === 'Defeat' ? 'rgba(255,70,85,0.2)' : 'rgba(255,70,85,0.2)') : 'var(--bg-surface)',
                color: resultFilter === r ? (r === 'Victory' ? '#22c55e' : r === 'Defeat' ? '#FF4655' : '#FF4655') : 'var(--text-muted)',
                border: `1px solid ${resultFilter === r ? (r === 'Victory' ? 'rgba(34,197,94,0.4)' : 'rgba(255,70,85,0.4)') : 'var(--border)'}`,
              }}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="ml-auto text-xs" style={{ color: 'var(--text-muted)' }}>
          {matches.length} matches
        </div>
      </div>

      {/* Match List */}
      <div className="space-y-4">
        {isLoading ? (
          [...Array(10)].map((_, i) => (
            <div key={i} className="skeleton h-20 rounded-xl" />
          ))
        ) : matches.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <Trophy size={40} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
            <p className="text-lg font-semibold text-white mb-1">No matches found</p>
            <p style={{ color: 'var(--text-secondary)' }}>Try adjusting your filters</p>
          </div>
        ) : (
          matches.map((match, i) => (
            <MatchRow key={match.matchId} match={match} index={i} />
          ))
        )}
      </div>
    </div>
  );
}

function MatchRow({ match, index }: { match: MatchSummary; index: number }) {
  return (
    <motion.a
      href={`/matches/${match.matchId}`}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }}
      className="glass-card grid grid-cols-12 gap-4 p-5 group items-center"
      style={{ textDecoration: 'none' }}
      whileHover={{ x: 4 }}
    >
      {/* Col 1-3: Agent Avatar + Name + Mode */}
      <div className="col-span-3 flex items-center gap-3">
        <div className="w-1.5 h-12 rounded-full flex-shrink-0"
             style={{ background: match.won ? '#22c55e' : '#FF4655' }} />
        <img src={match.agent?.image} alt={match.agent?.name} className="w-10 h-10 rounded-full object-cover animate-float"
             style={{ background: 'var(--bg-surface)', border: '2px solid rgba(255,70,85,0.4)', animationDelay: `${index * 0.2}s` }} />
        <div>
          <div className="text-sm font-semibold text-white truncate">{match.agent?.name}</div>
          <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{match.mode}</div>
        </div>
      </div>

      {/* Col 4-5: Map Thumbnail */}
      <div className="col-span-2 relative w-24 h-14 rounded-lg overflow-hidden flex-shrink-0 hidden md:block">
        {match.mapImage ? (
          <img src={match.mapImage} alt={match.map} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs font-semibold"
               style={{ background: 'var(--bg-surface)', color: 'var(--text-muted)' }}>
            {match.map}
          </div>
        )}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(0,0,0,0.5), transparent)' }} />
        <div className="absolute bottom-1 left-2 text-[9px] font-bold text-white uppercase tracking-wider">{match.map}</div>
      </div>

      {/* Col 6-7: Win/Loss status & score */}
      <div className="col-span-2 text-center md:text-left">
        <span className={`badge ${match.won ? 'badge-win' : 'badge-loss'} text-[10px] mb-1`}>
          {match.won ? 'VICTORY' : 'DEFEAT'}
        </span>
        <div className="text-xs font-bold text-white mt-0.5">{match.score.ally} - {match.score.enemy}</div>
      </div>

      {/* Col 8-10: Stats Grid */}
      <div className="col-span-3 grid grid-cols-4 gap-2 text-center">
        {[
          { label: 'KDA', value: `${match.stats.kills}/${match.stats.deaths}/${match.stats.assists}` },
          { label: 'ACS', value: String(match.stats.acs) },
          { label: 'HS%', value: `${match.stats.headshotPct}%` },
          { label: 'ADR', value: String(match.stats.adr) },
        ].map(s => (
          <div key={s.label}>
            <div className="text-[9px] text-muted uppercase font-bold" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
            <div className="text-xs font-semibold text-white">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Col 11-12: RR Delta, Date, and Chevron */}
      <div className="col-span-2 flex items-center justify-end gap-3 text-right">
        <div>
          <div className="text-sm font-extrabold flex items-center justify-end gap-1"
               style={{ color: match.rrDelta >= 0 ? '#22c55e' : '#FF4655' }}>
            {match.rrDelta >= 0 ? '+' : ''}{match.rrDelta} RR
          </div>
          <div className="text-[10px] flex items-center gap-1 justify-end" style={{ color: 'var(--text-muted)' }}>
            {timeAgo(match.date)}
            {match.isMVP && <span className="text-[#ffd700]" title="Match MVP">⭐</span>}
          </div>
        </div>
        <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} className="group-hover:text-[#FF4655] transition-colors" />
      </div>
    </motion.a>
  );
}
