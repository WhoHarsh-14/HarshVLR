'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useState } from 'react';
import {
  ChevronLeft, Trophy, Swords, Crosshair, Target, Clock,
  Calendar, Shield, ShieldAlert, Award, Star, Flame, Sparkles, TrendingUp
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
import type { Match, MatchPlayer, UserSession } from '@/types/valorant';
import { rankColor, timeAgo, formatDuration } from '@/lib/utils';
import Link from 'next/link';

interface Props {
  matchId: string;
  session: UserSession;
}

export function MatchDetailClient({ matchId, session }: Props) {
  const [activeTab, setActiveTab] = useState<'scoreboard' | 'rounds' | 'economy'>('scoreboard');

  const { data, isLoading, error } = useQuery<{ data: Match }>({
    queryKey: ['match', matchId],
    queryFn: () => fetch(`/api/valorant/matches/${matchId}`).then((r) => {
      if (!r.ok) throw new Error('Failed to fetch match details');
      return r.json();
    }),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-48 rounded-xl" />
        <div className="flex gap-4">
          <div className="skeleton h-10 w-32" />
          <div className="skeleton h-10 w-32" />
          <div className="skeleton h-10 w-32" />
        </div>
        <div className="skeleton h-96 rounded-xl" />
      </div>
    );
  }

  if (error || !data?.data) {
    return (
      <div className="glass-card p-12 text-center max-w-xl mx-auto mt-12">
        <ShieldAlert size={48} className="mx-auto mb-4 text-[#FF4655]" />
        <h2 className="font-display font-bold text-2xl text-white mb-2">Match Load Failed</h2>
        <p className="mb-6 text-sm" style={{ color: 'var(--text-secondary)' }}>
          There was an error retrieving the match data.
        </p>
        <Link href="/matches" className="btn btn-primary">
          <ChevronLeft size={16} /> Back to Match History
        </Link>
      </div>
    );
  }

  const match = data.data;

  // Find the player representing the user
  const mainPlayer = match.players.find(
    (p) => p.puuid === session.puuid || p.isMainPlayer
  ) || match.players[0];

  const won = match.teams.blue.won; // Since user is on Blue team in our generator
  const userTeam = mainPlayer.team;
  const isWinner = (userTeam === 'Blue' && match.teams.blue.won) || (userTeam === 'Red' && match.teams.red.won);

  // Group players by team
  const blueTeamPlayers = match.players.filter((p) => p.team === 'Blue');
  const redTeamPlayers = match.players.filter((p) => p.team === 'Red');

  // Find MVP (highest ACS in the match)
  const sortedPlayers = [...match.players].sort((a, b) => b.acs - a.acs);
  const matchMvpPuuid = sortedPlayers[0]?.puuid;
  const blueMvpPuuid = [...blueTeamPlayers].sort((a, b) => b.acs - a.acs)[0]?.puuid;
  const redMvpPuuid = [...redTeamPlayers].sort((a, b) => b.acs - a.acs)[0]?.puuid;

  // Calculate some comparison stats
  const sumStat = (players: MatchPlayer[], key: 'kills' | 'deaths' | 'assists') =>
    players.reduce((sum, p) => sum + p.stats[key], 0);

  const avgACS = (players: MatchPlayer[]) =>
    Math.round(players.reduce((sum, p) => sum + p.acs, 0) / players.length);

  const avgHS = (players: MatchPlayer[]) =>
    Math.round(players.reduce((sum, p) => sum + p.headshotPct, 0) / players.length);

  const totalBlueKills = sumStat(blueTeamPlayers, 'kills');
  const totalRedKills = sumStat(redTeamPlayers, 'kills');

  // Prepare economy chart data
  const economyData = match.rounds.map((round, index) => {
    const roundNum = index + 1;
    const blueLoadout = round.player_stats
      .filter((ps) => {
        const p = match.players.find((pl) => pl.puuid === ps.puuid);
        return p?.team === 'Blue';
      })
      .reduce((sum, ps) => sum + (ps.economy?.loadout_value ?? 0), 0);

    const redLoadout = round.player_stats
      .filter((ps) => {
        const p = match.players.find((pl) => pl.puuid === ps.puuid);
        return p?.team === 'Red';
      })
      .reduce((sum, ps) => sum + (ps.economy?.loadout_value ?? 0), 0);

    return {
      round: `R${roundNum}`,
      Blue: blueLoadout,
      Red: redLoadout,
    };
  });

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <Link href="/matches" className="flex items-center gap-1.5 text-sm transition-colors"
              style={{ color: 'var(--text-muted)' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#FF4655')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}>
          <ChevronLeft size={16} />
          Back to Match History
        </Link>
      </div>

      {/* Match Hero Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8 mb-8 relative overflow-hidden clip-valorant border-l-4"
        style={{
          borderColor: isWinner ? '#22c55e' : '#FF4655',
        }}
      >
        {/* Map Background image with radial gradient overlay */}
        {match.map.image && (
          <div
            className="absolute inset-0 z-0 bg-cover bg-center opacity-10"
            style={{
              backgroundImage: `url(${match.map.image})`,
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-transparent to-transparent opacity-80" />

        <div className="relative z-10 grid md:grid-cols-3 gap-8 items-center">
          {/* Left Column: Result & Score */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`text-xs font-bold uppercase tracking-widest px-2.5 py-1 rounded-full ${
                  isWinner ? 'bg-green-500/20 text-[#22c55e]' : 'bg-red-500/20 text-[#FF4655]'
                }`}
              >
                {isWinner ? 'Victory' : 'Defeat'}
              </span>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {match.mode}
              </span>
            </div>

            <div className="font-display font-bold text-5xl text-white flex items-baseline gap-3 mb-1">
              <span style={{ color: match.teams.blue.won ? '#22c55e' : '#FF4655' }}>
                {match.teams.blue.roundsWon}
              </span>
              <span className="text-xl" style={{ color: 'var(--text-muted)' }}>—</span>
              <span style={{ color: match.teams.red.won ? '#22c55e' : '#FF4655' }}>
                {match.teams.red.roundsWon}
              </span>
            </div>

            <div className="text-xs flex items-center gap-3" style={{ color: 'var(--text-muted)' }}>
              <span className="flex items-center gap-1"><Clock size={12} /> {formatDuration(match.duration)}</span>
              <span className="flex items-center gap-1"><Calendar size={12} /> {timeAgo(new Date(match.startTime))}</span>
            </div>
          </div>

          {/* Middle Column: Map information */}
          <div className="md:text-center">
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>MAP</div>
            <div className="font-display font-bold text-3xl text-white tracking-wide uppercase">
              {match.map.displayName}
            </div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {match.metadata.cluster} server
            </div>
          </div>

          {/* Right Column: Main Player Performance summary */}
          <div className="glass-card bg-black/30 p-3 rounded-lg flex items-center justify-between border-0">
            <div className="flex items-center gap-3">
              <img
                src={mainPlayer.agent.image}
                alt={mainPlayer.agent.name}
                className="w-12 h-12 rounded-full object-cover"
                style={{ background: 'var(--bg-surface)', border: '2px solid rgba(255, 70, 85, 0.4)' }}
              />
              <div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>YOUR PERF</div>
                <div className="font-semibold text-sm text-white">{mainPlayer.agent.name}</div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  KDA: {mainPlayer.stats.kills}/{mainPlayer.stats.deaths}/{mainPlayer.stats.assists}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>ACS</div>
              <div className="font-bold text-base text-white">{mainPlayer.acs}</div>
              {mainPlayer.puuid === matchMvpPuuid && (
                <span className="text-[10px] font-bold text-[#fbbf24] bg-yellow-500/10 px-1.5 py-0.5 rounded border border-yellow-500/20">
                  ★ Match MVP
                </span>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex border-b" style={{ borderColor: 'var(--border)' }}>
        {[
          { id: 'scoreboard', label: 'Scoreboard', icon: Swords },
          { id: 'rounds', label: 'Round Timeline', icon: Clock },
          { id: 'economy', label: 'Economy Chart', icon: TrendingUp },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className="flex items-center gap-2 px-6 py-3 border-b-2 text-sm font-semibold transition-all relative"
              style={{
                borderColor: active ? '#FF4655' : 'transparent',
                color: active ? '#FF4655' : 'var(--text-secondary)',
              }}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === 'scoreboard' && (
          <div className="space-y-6">
            {/* Team Stats summary panel */}
            <div className="grid md:grid-cols-3 gap-6">
              {/* Blue Team Info */}
              <div className="glass-card p-4 flex items-center justify-between border-l-4 border-l-[#22c55e]">
                <div>
                  <h4 className="font-semibold text-[#22c55e] text-sm mb-1">Blue Team</h4>
                  <div className="text-2xl font-bold text-white">{match.teams.blue.roundsWon} Rounds</div>
                </div>
                <div className="text-right text-xs" style={{ color: 'var(--text-muted)' }}>
                  <div>Avg ACS: <span className="text-white font-bold">{avgACS(blueTeamPlayers)}</span></div>
                  <div>Avg HS%: <span className="text-white font-bold">{avgHS(blueTeamPlayers)}%</span></div>
                  <div>Kills: <span className="text-white font-bold">{totalBlueKills}</span></div>
                </div>
              </div>

              {/* Verses graphic */}
              <div className="flex items-center justify-center font-display font-bold text-xl text-white py-2">
                VS
              </div>

              {/* Red Team Info */}
              <div className="glass-card p-4 flex items-center justify-between border-l-4 border-l-[#FF4655]">
                <div>
                  <h4 className="font-semibold text-[#FF4655] text-sm mb-1">Red Team</h4>
                  <div className="text-2xl font-bold text-white">{match.teams.red.roundsWon} Rounds</div>
                </div>
                <div className="text-right text-xs" style={{ color: 'var(--text-muted)' }}>
                  <div>Avg ACS: <span className="text-white font-bold">{avgACS(redTeamPlayers)}</span></div>
                  <div>Avg HS%: <span className="text-white font-bold">{avgHS(redTeamPlayers)}%</span></div>
                  <div>Kills: <span className="text-white font-bold">{totalRedKills}</span></div>
                </div>
              </div>
            </div>

            {/* Scoreboard table */}
            <div className="space-y-6">
              {/* Blue Team Scoreboard */}
              <div className="glass-card overflow-hidden">
                <div className="px-4 py-3 bg-[#22c55e]/10 border-b border-[#22c55e]/20 flex items-center justify-between">
                  <span className="font-semibold text-white text-sm">Blue Team</span>
                  {match.teams.blue.won && (
                    <span className="text-xs font-bold text-[#22c55e] flex items-center gap-1">
                      <Trophy size={12} /> Winner
                    </span>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="valo-table">
                    <thead>
                      <tr>
                        <th>Player</th>
                        <th>Rank</th>
                        <th className="text-center">K / D / A</th>
                        <th className="text-center">K/D Ratio</th>
                        <th className="text-center">ACS</th>
                        <th className="text-center">ADR</th>
                        <th className="text-center">HS%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {blueTeamPlayers.map((player) => (
                        <ScoreboardRow
                          key={player.puuid}
                          player={player}
                          isMainPlayer={player.puuid === session.puuid || !!player.isMainPlayer}
                          isMatchMvp={player.puuid === matchMvpPuuid}
                          isTeamMvp={player.puuid === blueMvpPuuid}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Red Team Scoreboard */}
              <div className="glass-card overflow-hidden">
                <div className="px-4 py-3 bg-[#FF4655]/10 border-b border-[#FF4655]/20 flex items-center justify-between">
                  <span className="font-semibold text-white text-sm">Red Team</span>
                  {match.teams.red.won && (
                    <span className="text-xs font-bold text-[#FF4655] flex items-center gap-1">
                      <Trophy size={12} /> Winner
                    </span>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="valo-table">
                    <thead>
                      <tr>
                        <th>Player</th>
                        <th>Rank</th>
                        <th className="text-center">K / D / A</th>
                        <th className="text-center">K/D Ratio</th>
                        <th className="text-center">ACS</th>
                        <th className="text-center">ADR</th>
                        <th className="text-center">HS%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {redTeamPlayers.map((player) => (
                        <ScoreboardRow
                          key={player.puuid}
                          player={player}
                          isMainPlayer={player.puuid === session.puuid || !!player.isMainPlayer}
                          isMatchMvp={player.puuid === matchMvpPuuid}
                          isTeamMvp={player.puuid === redMvpPuuid}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'rounds' && (
          <div className="glass-card p-6 space-y-6">
            <h3 className="font-semibold text-white mb-2">Round by Round Summary</h3>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Detailed timeline of who won which round and how.
            </p>

            <div className="flex flex-wrap gap-2.5">
              {match.rounds.map((round, index) => {
                const roundNum = index + 1;
                const winTeam = round.winning_team;
                const endType = round.end_type;

                // Color code round winner
                const isBlue = winTeam === 'Blue';
                const color = isBlue ? 'rgba(34, 197, 94, 0.15)' : 'rgba(255, 70, 85, 0.15)';
                const borderColor = isBlue ? '#22c55e' : '#FF4655';
                const textColor = isBlue ? '#22c55e' : '#FF4655';

                return (
                  <motion.div
                    key={index}
                    whileHover={{ y: -2 }}
                    className="flex flex-col items-center p-3 rounded-lg min-w-[70px] border relative group cursor-help transition-all"
                    style={{
                      background: color,
                      borderColor: borderColor,
                    }}
                  >
                    <span className="text-xs font-bold text-white mb-1">R{roundNum}</span>
                    <span className="text-xs font-bold" style={{ color: textColor }}>
                      {isBlue ? 'BLUE' : 'RED'}
                    </span>
                    <span className="text-[9px] mt-1" style={{ color: 'var(--text-muted)' }}>
                      {endType === 'Eliminated' ? 'Elim' : endType === 'Bomb exploded' ? 'Boom' : endType === 'Bomb defused' ? 'Defuse' : 'Time'}
                    </span>

                    {/* Hover tooltip */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-48 p-2 bg-slate-900 border border-slate-700 rounded shadow-xl text-center text-[10px] text-white opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                      <div className="font-semibold text-[#FF4655] mb-0.5">Round {roundNum} Details</div>
                      <div>Winner: {winTeam} Team</div>
                      <div>Result: {endType}</div>
                      {round.bomb_planted && <div className="text-[#fbbf24]">Spike was planted</div>}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* End types legend */}
            <div className="flex gap-4 flex-wrap text-xs pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
              <span className="flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                <div className="w-3 h-3 bg-[#22c55e] rounded" /> Blue Team Wins
              </span>
              <span className="flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                <div className="w-3 h-3 bg-[#FF4655] rounded" /> Red Team Wins
              </span>
            </div>
          </div>
        )}

        {activeTab === 'economy' && (
          <div className="glass-card p-6">
            <h3 className="font-semibold text-white mb-4">Loadout Value by Round</h3>
            <p className="text-xs mb-6" style={{ color: 'var(--text-secondary)' }}>
              Total loadout value spent by each team per round (credits). Analyze saving or full buy trends.
            </p>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={economyData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorBlue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorRed" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF4655" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#FF4655" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="round" tick={{ fill: '#8BA0B4', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#8BA0B4', fontSize: 10 }} />
                  <Tooltip contentStyle={{ background: '#0F1923', border: '1px solid #2A3A4A', borderRadius: '8px', fontSize: 11 }} />
                  <Area type="monotone" dataKey="Blue" stroke="#22c55e" strokeWidth={2} fillOpacity={1} fill="url(#colorBlue)" name="Blue Team Spent" />
                  <Area type="monotone" dataKey="Red" stroke="#FF4655" strokeWidth={2} fillOpacity={1} fill="url(#colorRed)" name="Red Team Spent" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface RowProps {
  player: MatchPlayer;
  isMainPlayer: boolean;
  isMatchMvp: boolean;
  isTeamMvp: boolean;
}

function ScoreboardRow({ player, isMainPlayer, isMatchMvp, isTeamMvp }: RowProps) {
  // KD color-coding
  const kdColor = player.kd >= 1.5 ? '#22c55e' : player.kd >= 1.0 ? '#FFFFFF' : '#FF4655';

  return (
    <tr
      className={`transition-all ${
        isMainPlayer ? 'bg-gradient-to-r from-[#FF4655]/10 via-[#FF4655]/5 to-transparent border-l-2 border-l-[#FF4655]' : ''
      }`}
    >
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={player.agent.image}
              alt={player.agent.name}
              className="w-8 h-8 rounded-full object-cover"
              style={{ background: 'var(--bg-surface)' }}
            />
            {isMainPlayer && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#FF4655] rounded-full flex items-center justify-center text-[7px] text-white border border-slate-950 font-bold">
                You
              </div>
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className={`text-sm font-semibold ${isMainPlayer ? 'text-white' : 'text-[#8BA0B4]'}`}>
                {player.name}
              </span>
              <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                #{player.tag}
              </span>
              {isMatchMvp && (
                <span className="text-[9px] font-bold text-yellow-500 bg-yellow-500/10 px-1 py-0.2 rounded flex items-center gap-0.5 border border-yellow-500/20">
                  <Star size={8} fill="currentColor" /> MVP
                </span>
              )}
              {!isMatchMvp && isTeamMvp && (
                <span className="text-[9px] font-bold text-[#8BA0B4] bg-[#8BA0B4]/10 px-1 py-0.2 rounded border border-[#8BA0B4]/20">
                  Team MVP
                </span>
              )}
            </div>
            <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
              {player.agent.name}
            </div>
          </div>
        </div>
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center gap-1">
          <img src={player.rank.image} alt={player.rank.tierName} className="w-5 h-5"
               onError={e => (e.target as HTMLImageElement).style.display = 'none'} />
          <span className="text-xs" style={{ color: rankColor(player.rank.tierName) }}>
            {player.rank.tierName}
          </span>
        </div>
      </td>
      <td className="py-3 px-4 text-center">
        <span className="text-sm font-medium text-white">
          {player.stats.kills} <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>/</span> {player.stats.deaths} <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>/</span> {player.stats.assists}
        </span>
      </td>
      <td className="py-3 px-4 text-center">
        <span className="text-sm font-bold" style={{ color: kdColor }}>
          {player.kd}
        </span>
      </td>
      <td className="py-3 px-4 text-center">
        <span className="text-sm font-semibold text-white">{player.acs}</span>
      </td>
      <td className="py-3 px-4 text-center">
        <span className="text-sm text-white">{player.adr}</span>
      </td>
      <td className="py-3 px-4 text-center">
        <span className="text-sm text-white">{player.headshotPct}%</span>
      </td>
    </tr>
  );
}
