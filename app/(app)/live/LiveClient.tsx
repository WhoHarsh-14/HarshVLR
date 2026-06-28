'use client';

import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Radio, RefreshCw, AlertTriangle, Users, Swords, TrendingUp, Shield } from 'lucide-react';
import type { LiveMatch, LiveMatchPlayer } from '@/types/valorant';
import { rankColor } from '@/lib/utils';

function PlayerRow({ player, isAlly }: { player: LiveMatchPlayer; isAlly: boolean }) {
  const suspicious = player.flagSuspicious && (player.accountAge ?? 999) < 90;

  return (
    <tr className={suspicious ? 'bg-yellow-500/5' : ''}>
      <td className="py-3 px-4">
        <div className="flex items-center gap-2">
          {player.agent && (
            <img src={player.agent.image} alt={player.agent.name} className="w-7 h-7 rounded-full object-cover"
                 style={{ background: 'var(--bg-surface)' }} />
          )}
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-medium text-white">{player.name}</span>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>#{player.tag}</span>
              {suspicious && (
                <span className="flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded"
                      style={{ background: 'rgba(251,191,36,0.2)', color: '#fbbf24' }}>
                  <AlertTriangle size={9} /> Low Acct
                </span>
              )}
            </div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Lv. {player.level}</div>
          </div>
        </div>
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center gap-1.5">
          <img src={player.rank.image} alt={player.rank.name} className="w-6 h-6"
               onError={e => (e.target as HTMLImageElement).style.display = 'none'} />
          <span className="text-xs font-semibold" style={{ color: rankColor(player.rank.name) }}>
            {player.rank.name}
          </span>
        </div>
      </td>
      <td className="py-3 px-4 text-center">
        <span className="text-sm font-semibold text-white">{player.stats?.winRate ?? '—'}%</span>
      </td>
      <td className="py-3 px-4 text-center">
        <span className="text-sm text-white">{player.stats?.kda ?? '—'}</span>
      </td>
      <td className="py-3 px-4 text-center">
        <span className="text-sm text-white">{player.stats?.headshotPct ?? '—'}%</span>
      </td>
    </tr>
  );
}

function TeamTable({ players, label, color }: { players: LiveMatchPlayer[]; label: string; color: string }) {
  return (
    <div className="glass-card overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: 'var(--border)', borderLeft: `3px solid ${color}` }}>
        <Users size={15} style={{ color }} />
        <h3 className="font-semibold text-sm text-white">{label}</h3>
        <span className="ml-auto text-xs font-bold px-2 py-0.5 rounded" style={{ background: `${color}20`, color }}>
          {players.length} players
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="valo-table">
          <thead>
            <tr>
              <th>Player</th>
              <th>Rank</th>
              <th className="text-center">Win%</th>
              <th className="text-center">KDA</th>
              <th className="text-center">HS%</th>
            </tr>
          </thead>
          <tbody>
            {players.map(p => (
              <PlayerRow key={p.puuid} player={p} isAlly={label === 'Your Team'} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function LiveClient() {
  const { data, isLoading, refetch, dataUpdatedAt } = useQuery<{ data: LiveMatch | null }>({
    queryKey: ['live'],
    queryFn: () => fetch('/api/valorant/live').then(r => r.json()),
    refetchInterval: 30000,
    staleTime: 25000,
  });

  const match = data?.data;
  const lastUpdated = dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString() : '—';

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-4xl text-white mb-1">Live Match</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Auto-refreshes every 30 seconds</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Updated {lastUpdated}</span>
          <button
            onClick={() => refetch()}
            className="btn btn-ghost text-sm py-2"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div key="loading" className="space-y-4">
            <div className="skeleton h-24 rounded-xl" />
            <div className="skeleton h-72 rounded-xl" />
          </motion.div>
        ) : !match ? (
          /* Not in game */
          <motion.div
            key="no-match"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-16 text-center"
          >
            <div className="relative inline-block mb-6">
              <Radio size={56} style={{ color: 'var(--text-muted)' }} />
              <div className="absolute -top-2 -right-2 w-4 h-4 bg-[#FF4655] rounded-full animate-pulse" />
            </div>
            <h2 className="font-display font-bold text-2xl text-white mb-3">Not In a Match</h2>
            <p className="max-w-md mx-auto" style={{ color: 'var(--text-secondary)' }}>
              Enter a Valorant competitive match and this page will automatically show your opponents' ranks, stats, and estimated win probability.
            </p>
            <div className="mt-8 flex justify-center gap-4 flex-wrap">
              {['Rank Comparison', 'Win Probability', 'Account Age Check', 'Party Detection'].map(f => (
                <div key={f} className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full"
                     style={{ background: 'var(--bg-surface)', color: 'var(--text-secondary)' }}>
                  <Shield size={12} color="#FF4655" />
                  {f}
                </div>
              ))}
            </div>
          </motion.div>
        ) : (
          /* In game */
          <motion.div
            key="in-match"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Match info banner */}
            <div className="glass-card p-5 relative overflow-hidden"
                 style={{ borderColor: 'rgba(255,70,85,0.3)' }}>
              <div className="absolute inset-0 opacity-[0.03]"
                   style={{ backgroundImage: match.map.image ? `url(${match.map.image})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center' }} />
              <div className="relative flex items-center gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 rounded-full bg-[#FF4655] animate-pulse" />
                    <span className="text-xs font-bold uppercase tracking-widest" style={{ color: '#FF4655' }}>Live</span>
                  </div>
                  <h2 className="font-display font-bold text-2xl text-white">{match.map.name}</h2>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{match.mode}</p>
                </div>

                <div className="h-12 w-px" style={{ background: 'var(--border)' }} />

                {/* Win probability */}
                <div className="flex-1">
                  <div className="flex items-center justify-between text-xs font-bold mb-2">
                    <span style={{ color: '#22c55e' }}>YOUR TEAM {match.estimatedWinChance}%</span>
                    <span style={{ color: '#FF4655' }}>ENEMIES {100 - match.estimatedWinChance}%</span>
                  </div>
                  <div className="h-3 rounded-full overflow-hidden" style={{ background: 'rgba(255,70,85,0.2)' }}>
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: 'linear-gradient(90deg, #22c55e, #4ade80)' }}
                      initial={{ width: '50%' }}
                      animate={{ width: `${match.estimatedWinChance}%` }}
                      transition={{ duration: 1, ease: 'easeOut' }}
                    />
                  </div>
                  <div className="flex justify-between text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                    <span>Avg: {match.avgAllyRank}</span>
                    <span>vs {match.avgEnemyRank}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Teams */}
            <div className="grid lg:grid-cols-2 gap-6">
              <TeamTable players={match.allyTeam} label="Your Team" color="#22c55e" />
              <TeamTable players={match.enemyTeam} label="Enemy Team" color="#FF4655" />
            </div>

            {/* Suspicious accounts notice */}
            {match.enemyTeam.some(p => p.flagSuspicious) && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-card p-4 flex items-center gap-3"
                style={{ borderColor: 'rgba(251,191,36,0.4)' }}
              >
                <AlertTriangle size={18} color="#fbbf24" />
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  <strong className="text-white">Account Age Warning:</strong> One or more enemy players have accounts created less than 90 days ago with unusually high stats. This may indicate a new account.
                </p>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
