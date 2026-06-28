import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { getMMR, getMMRHistory, getMatchHistory } from '@/lib/henrik/client';
import { DEMO_MMR, DEMO_MMR_HISTORY, DEMO_PLAYER_STATS, DEMO_RR_HISTORY } from '@/lib/demo/data';
import { ValorantAssets } from '@/lib/valorant-assets/client';

async function compileRealPlayerStats(session: any, matchHistory: any[]) {
  if (!matchHistory || matchHistory.length === 0) {
    return {
      totalMatches: 0,
      wins: 0,
      losses: 0,
      winRate: 0,
      avgKills: 0,
      avgDeaths: 0,
      avgAssists: 0,
      avgACS: 0,
      avgADR: 0,
      avgHeadshotPct: 0,
      kda: 0,
      favoriteAgents: [],
      mapStats: [],
    };
  }

  let totalKills = 0;
  let totalDeaths = 0;
  let totalAssists = 0;
  let totalACS = 0;
  let totalADR = 0;
  let totalHS = 0;
  let wins = 0;
  let losses = 0;

  const agentMap: Record<
    string,
    { name: string; image: string; matches: number; wins: number; kills: number; deaths: number; assists: number }
  > = {};
  const mapsDict: Record<string, { name: string; matches: number; wins: number }> = {};

  const agents = await ValorantAssets.agents();
  const apiAgentsMap = new Map(agents.map((a) => [a.displayName.toLowerCase(), a]));

  matchHistory.forEach((match: any) => {
    const players = match.players?.all_players || [];
    const player = players.find((p: any) => p.puuid === session.puuid);
    if (!player) return;

    const team = player.team; // 'Red' or 'Blue'
    const teamWon = match.teams?.[team.toLowerCase()]?.has_won || match.teams?.[team.toLowerCase()]?.won;

    if (teamWon) wins++;
    else losses++;

    const kills = player.stats?.kills ?? 0;
    const deaths = player.stats?.deaths ?? 0;
    const assists = player.stats?.assists ?? 0;
    const score = player.stats?.score ?? 0;
    const roundsPlayed = match.metadata?.rounds_played ?? 20;

    totalKills += kills;
    totalDeaths += deaths;
    totalAssists += assists;
    totalACS += Math.round(score / Math.max(1, roundsPlayed));

    const damage = player.damage_made ?? 0;
    totalADR += Math.round(damage / Math.max(1, roundsPlayed));

    const headshots = player.stats?.headshots ?? 0;
    const bodyshots = player.stats?.bodyshots ?? 0;
    const legshots = player.stats?.legshots ?? 0;
    const totalShots = headshots + bodyshots + legshots;
    const hsPct = totalShots > 0 ? Math.round((headshots / totalShots) * 100) : 0;
    totalHS += hsPct;

    const agentName = player.character ?? 'Unknown';
    const matchingAgent = apiAgentsMap.get(agentName.toLowerCase());
    const agentImage = matchingAgent?.displayIcon ?? `https://media.valorant-api.com/agents/e370fa57-4757-3604-3648-499e1f642d3f/displayicon.png`;
    if (!agentMap[agentName]) {
      agentMap[agentName] = { name: agentName, image: agentImage, matches: 0, wins: 0, kills: 0, deaths: 0, assists: 0 };
    }
    agentMap[agentName].matches++;
    if (teamWon) agentMap[agentName].wins++;
    agentMap[agentName].kills += kills;
    agentMap[agentName].deaths += deaths;
    agentMap[agentName].assists += assists;

    const mapName = match.metadata?.map ?? 'Unknown';
    if (!mapsDict[mapName]) {
      mapsDict[mapName] = { name: mapName, matches: 0, wins: 0 };
    }
    mapsDict[mapName].matches++;
    if (teamWon) mapsDict[mapName].wins++;
  });

  const totalMatches = matchHistory.length;
  const favoriteAgents = Object.values(agentMap)
    .map((a) => {
      const kda = ((a.kills + a.assists / 2) / Math.max(1, a.deaths)).toFixed(2);
      return {
        name: a.name,
        image: a.image,
        matches: a.matches,
        winRate: Math.round((a.wins / a.matches) * 100),
        avgKDA: parseFloat(kda),
      };
    })
    .sort((a, b) => b.matches - a.matches)
    .slice(0, 5);

  const mapStats = Object.values(mapsDict)
    .map((m) => ({
      name: m.name,
      matches: m.matches,
      wins: m.wins,
      winRate: Math.round((m.wins / m.matches) * 100),
    }))
    .sort((a, b) => b.matches - a.matches);

  return {
    totalMatches,
    wins,
    losses,
    winRate: Math.round((wins / Math.max(1, totalMatches)) * 100),
    avgKills: parseFloat((totalKills / Math.max(1, totalMatches)).toFixed(1)),
    avgDeaths: parseFloat((totalDeaths / Math.max(1, totalMatches)).toFixed(1)),
    avgAssists: parseFloat((totalAssists / Math.max(1, totalMatches)).toFixed(1)),
    avgACS: Math.round(totalACS / Math.max(1, totalMatches)),
    avgADR: Math.round(totalADR / Math.max(1, totalMatches)),
    avgHeadshotPct: Math.round(totalHS / Math.max(1, totalMatches)),
    kda: parseFloat(((totalKills + totalAssists / 2) / Math.max(1, totalDeaths)).toFixed(2)),
    favoriteAgents,
    mapStats,
  };
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (session.isDemo) {
    return NextResponse.json({
      data: {
        mmr: DEMO_MMR,
        history: DEMO_MMR_HISTORY,
        stats: DEMO_PLAYER_STATS,
        rrHistory: DEMO_RR_HISTORY,
      },
    });
  }

  try {
    const [mmr, history, rawMatches] = await Promise.all([
      getMMR(session.region, session.gameName, session.tagLine),
      getMMRHistory(session.region, session.gameName, session.tagLine),
      getMatchHistory(session.region, session.gameName, session.tagLine, 'competitive'),
    ]);

    const stats = await compileRealPlayerStats(session, rawMatches);

    // Map raw Henrik MMR (current_data nested object) to frontend camelCase structure
    const current = mmr?.current_data ?? mmr;
    const mappedMmr = current
      ? {
          currentTier: current.currenttier ?? 0,
          currentTierName: current.currenttierpatched ?? 'Unranked',
          rankingInTier: current.ranking_in_tier ?? 0,
          mmrChangeToLastGame: current.mmr_change_to_last_game ?? 0,
          elo: current.elo ?? 0,
          images: {
            small: `https://media.valorant-api.com/competitivetiers/03621f52-342b-cf4e-4f86-9350a49c6d04/${current.currenttier ?? 0}/smallicon.png`,
            large: `https://media.valorant-api.com/competitivetiers/03621f52-342b-cf4e-4f86-9350a49c6d04/${current.currenttier ?? 0}/largeicon.png`,
            triangleDown: '',
            triangleUp: '',
          },
          peakTier: current.highest_tier ?? 0,
          peakTierName: current.highest_tier_patched ?? 'Unranked',
          peakEpisode: 'Peak Rank',
        }
      : null;

    // Map history to rrHistory representation
    const rrHistory = (history ?? [])
      .map((m: any) => ({
        date: m.date,
        rr: m.ranking_in_tier ?? 0,
        elo: m.elo ?? 0,
        change: m.mmr_change_to_last_game ?? 0,
        tier: m.currenttierpatched ?? 'Unknown',
        map: m.map?.name ?? 'Unknown',
      }))
      .reverse();

    return NextResponse.json({
      data: {
        mmr: mappedMmr,
        history,
        stats,
        rrHistory,
      },
    });
  } catch (err: any) {
    console.error('MMR API error:', err);
    return NextResponse.json({ error: err.message ?? 'Failed to load stats' }, { status: 500 });
  }
}
