import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { getMatch } from '@/lib/henrik/client';
import { generateDemoMatchDetails } from '@/lib/demo/matchDetails';
import type { Match, MatchTeam, MatchPlayer, MatchRound } from '@/types/valorant';
import { ValorantAssets } from '@/lib/valorant-assets/client';

export function mapToMatchDetail(session: any, rawMatch: any, agents: any[]): Match {
  const metadata = rawMatch.metadata ?? {};
  const allPlayers = rawMatch.players?.all_players ?? [];
  const rawRounds = rawMatch.rounds ?? [];

  const agentMap = new Map(agents.map((a) => [a.displayName.toLowerCase(), a]));

  const redHasWon = rawMatch.teams?.red?.has_won ?? rawMatch.teams?.red?.won ?? false;
  const blueHasWon = rawMatch.teams?.blue?.has_won ?? rawMatch.teams?.blue?.won ?? false;
  const redRoundsWon = rawMatch.teams?.red?.rounds_won ?? rawMatch.teams?.red ?? 0;
  const blueRoundsWon = rawMatch.teams?.blue?.rounds_won ?? rawMatch.teams?.blue ?? 0;
  const totalRounds = metadata.rounds_played ?? (redRoundsWon + blueRoundsWon);

  const redTeam: MatchTeam = {
    teamId: 'Red',
    won: redHasWon,
    roundsPlayed: totalRounds,
    roundsWon: redRoundsWon,
    numPoints: redRoundsWon,
  };

  const blueTeam: MatchTeam = {
    teamId: 'Blue',
    won: blueHasWon,
    roundsPlayed: totalRounds,
    roundsWon: blueRoundsWon,
    numPoints: blueRoundsWon,
  };

  const players: MatchPlayer[] = allPlayers.map((p: any) => {
    const kills = p.stats?.kills ?? 0;
    const deaths = p.stats?.deaths ?? 0;
    const assists = p.stats?.assists ?? 0;
    const score = p.stats?.score ?? 0;

    const acs = Math.round(score / Math.max(1, totalRounds));
    const adr = Math.round((p.damage_made ?? 0) / Math.max(1, totalRounds));

    const headshots = p.stats?.headshots ?? 0;
    const bodyshots = p.stats?.bodyshots ?? 0;
    const legshots = p.stats?.legshots ?? 0;
    const totalShots = headshots + bodyshots + legshots;
    const headshotPct = totalShots > 0 ? Math.round((headshots / totalShots) * 100) : 0;

    const name = p.character ?? 'Jett';
    const matchingAgent = agentMap.get(name.toLowerCase());

    return {
      puuid: p.puuid,
      name: p.name,
      tag: p.tag,
      team: p.team, // 'Red' or 'Blue'
      level: p.level ?? 0,
      agent: {
        id: matchingAgent?.uuid ?? name.toLowerCase(),
        name: name,
        image: matchingAgent?.displayIcon ?? `https://media.valorant-api.com/agents/e370fa57-4757-3604-3648-499e1f642d3f/displayicon.png`,
      },
      rank: {
        tier: p.tier ?? 0,
        tierName: p.currenttierpatched ?? 'Unranked',
        image: `https://media.valorant-api.com/competitivetiers/03621f52-342b-cf4e-4f86-9350a49c6d04/${p.tier ?? 0}/smallicon.png`,
      },
      stats: {
        score,
        kills,
        deaths,
        assists,
        bodyshots,
        headshots,
        legshots,
      },
      economy: {
        spent: { overall: 50000, average: 2500 },
        loadout_value: { overall: 60000, average: 3000 },
      },
      acs,
      adr,
      headshotPct,
      kd: parseFloat((kills / Math.max(1, deaths)).toFixed(2)),
      isMainPlayer: p.puuid === session.puuid,
    };
  });

  const rounds: MatchRound[] = rawRounds.map((r: any) => {
    const winningTeam = r.winning_team === 'Red' ? 'Red' : 'Blue';
    const endType = r.end_type ?? 'Eliminated';

    return {
      winning_team: winningTeam,
      end_type: endType,
      bomb_planted: r.bomb_planted ?? false,
      bomb_defused: r.bomb_defused ?? false,
      plant_events: {
        plant_location: null,
        planted_by: null,
      },
      defuse_events: {
        defused_by: null,
      },
      player_stats: (r.player_stats ?? []).map((ps: any) => ({
        puuid: ps.puuid,
        kills: ps.kills ?? [],
        damage: ps.damage ?? [],
        score: ps.score ?? 0,
        economy: {
          loadout_value: ps.economy?.loadout_value ?? 0,
          weapon: null,
          armor: null,
          remaining: ps.economy?.remaining ?? 0,
          spent: ps.economy?.spent ?? 0,
        },
        was_afk: ps.was_afk ?? false,
        was_penalized: ps.was_penalized ?? false,
        stayed_in_spawn: ps.stayed_in_spawn ?? false,
      })),
    };
  });

  return {
    matchId: metadata.matchid ?? 'Unknown',
    map: {
      id: metadata.map?.toLowerCase() ?? 'unknown',
      name: metadata.map ?? 'Unknown',
      displayName: metadata.map ?? 'Unknown',
      image: `https://media.valorant-api.com/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319/splash.png`,
    },
    mode: metadata.mode ?? 'Competitive',
    startTime: (metadata.game_start ?? 0) * 1000,
    duration: metadata.game_length ?? 0,
    season: {
      id: metadata.season_id ?? 'Unknown',
      short: 'Unknown',
    },
    teams: {
      red: redTeam,
      blue: blueTeam,
    },
    players,
    rounds,
    metadata: {
      map: metadata.map ?? 'Unknown',
      game_version: metadata.game_version ?? 'Unknown',
      game_length: metadata.game_length ?? 0,
      game_start: metadata.game_start ?? 0,
      game_start_patched: metadata.game_start_patched ?? 'Unknown',
      rounds_played: totalRounds,
      mode: metadata.mode ?? 'Competitive',
      queue: metadata.queue ?? 'Competitive',
      season_id: metadata.season_id ?? 'Unknown',
      platform: 'PC',
      matchid: metadata.matchid ?? 'Unknown',
      region: metadata.region ?? 'Unknown',
      cluster: metadata.cluster ?? 'Unknown',
    },
  };
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ matchId: string }> }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { matchId } = await params;

  if (session.isDemo) {
    const data = generateDemoMatchDetails(matchId);
    if (!data) return NextResponse.json({ error: 'Match not found' }, { status: 404 });
    return NextResponse.json({ data });
  }

  try {
    const data = await getMatch(matchId);
    const agents = await ValorantAssets.agents();
    const mapped = mapToMatchDetail(session, data, agents);
    return NextResponse.json({ data: mapped });
  } catch (err: any) {
    console.error(`Match Detail API error (${matchId}):`, err);
    return NextResponse.json(
      { error: err.message ?? 'Failed to fetch match details' },
      { status: 500 }
    );
  }
}
