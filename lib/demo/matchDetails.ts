import type { Match, MatchPlayer, MatchRound } from '@/types/valorant';
import { DEMO_MATCH_HISTORY, DEMO_ACCOUNT } from './data';

// Ranks info
const COMP_TIERS = [
  'Iron 1', 'Iron 2', 'Iron 3',
  'Bronze 1', 'Bronze 2', 'Bronze 3',
  'Silver 1', 'Silver 2', 'Silver 3',
  'Gold 1', 'Gold 2', 'Gold 3',
  'Platinum 1', 'Platinum 2', 'Platinum 3',
  'Diamond 1', 'Diamond 2', 'Diamond 3',
  'Ascendant 1', 'Ascendant 2', 'Ascendant 3',
  'Immortal 1', 'Immortal 2', 'Immortal 3',
  'Radiant'
];

const MOCK_NAMES = [
  'Shroud', 'TenZ', 'Tarik', 'S1mple', 'Hiko', 'Wardell', 'Subroza', 'Sinatraa', 'Jammpi', 'Boaster',
  'Derke', 'Chronicle', 'cned', 'Sacy', 'pANcada', 'yay', 'Marved', 'FNS', 'Victor', 'Crashies'
];

const MOCK_TAGS = ['NA1', 'EU1', 'KR1', 'VLR', 'PRO', 'WIN', 'CLUTCH', '1337', 'MVP'];

export function generateDemoMatchDetails(matchId: string): Match | null {
  const index = parseInt(matchId.replace('demo-match-', ''), 10);
  if (isNaN(index) || index < 0 || index >= DEMO_MATCH_HISTORY.length) {
    // Return the first match's detail as fallback
    return generateDemoMatchDetails('demo-match-0');
  }

  const summary = DEMO_MATCH_HISTORY[index];
  const mainPlayerPuuid = DEMO_ACCOUNT.puuid;

  // Determine main player's team. Let's make main player 'Blue' team, and opponents 'Red'.
  // If we won, Blue won. If we lost, Red won.
  const mainTeam = 'Blue';
  const enemyTeam = 'Red';
  const won = summary.won;

  const scoreAlly = summary.score.ally;
  const scoreEnemy = summary.score.enemy;

  const blueRoundsWon = won ? scoreAlly : scoreEnemy;
  const redRoundsWon = won ? scoreEnemy : scoreAlly;

  // Generate 10 players
  const players: MatchPlayer[] = [];

  // 1. Add the main player (user)
  players.push({
    puuid: mainPlayerPuuid,
    name: DEMO_ACCOUNT.gameName,
    tag: DEMO_ACCOUNT.tagLine,
    team: mainTeam,
    level: DEMO_ACCOUNT.accountLevel,
    agent: summary.agent,
    rank: {
      tier: summary.rank.tier,
      tierName: summary.rank.name,
      image: summary.rank.image,
    },
    stats: {
      score: summary.stats.score,
      kills: summary.stats.kills,
      deaths: summary.stats.deaths,
      assists: summary.stats.assists,
      bodyshots: Math.floor(summary.stats.kills * 2.5),
      headshots: Math.floor(summary.stats.kills * 0.8),
      legshots: Math.floor(summary.stats.kills * 0.3),
    },
    economy: {
      spent: { overall: 58000, average: 2900 },
      loadout_value: { overall: 76000, average: 3800 },
    },
    acs: summary.stats.acs,
    adr: summary.stats.adr,
    headshotPct: summary.stats.headshotPct,
    kd: summary.stats.kd,
    isMainPlayer: true,
  });

  // Agents list to select for others (ensure no duplicates on same team)
  const availableAgents = [
    { id: '1', name: 'Jett', image: 'https://media.valorant-api.com/agents/7f94d6c2-40e8-aa9b-5d7d-37bc734648e6/displayicon.png' },
    { id: '2', name: 'Raze', image: 'https://media.valorant-api.com/agents/f744d54e-44a3-a40e-e79b-20a797d10f52/displayicon.png' },
    { id: '3', name: 'Sage', image: 'https://media.valorant-api.com/agents/5685d1c9-4531-4be7-b129-e313d69c3a43/displayicon.png' },
    { id: '4', name: 'Sova', image: 'https://media.valorant-api.com/agents/320b2a48-4d9b-a075-31f1-11a9437b5568/displayicon.png' },
    { id: '5', name: 'Omen', image: 'https://media.valorant-api.com/agents/8e253930-4c05-31dd-1b6c-968525494517/displayicon.png' },
    { id: '6', name: 'Reyna', image: 'https://media.valorant-api.com/agents/a3593731-477a-f190-a341-19af0ca5c7e0/displayicon.png' },
    { id: '7', name: 'Killjoy', image: 'https://media.valorant-api.com/agents/1e58de9c-4950-5125-9341-7c8b5c0406bc/displayicon.png' },
    { id: '8', name: 'Cypher', image: 'https://media.valorant-api.com/agents/117ed9e3-49f3-6512-3ccf-0cada7e3823b/displayicon.png' },
    { id: '9', name: 'Chamber', image: 'https://media.valorant-api.com/agents/22697a3d-45bf-8dd7-4f4d-90a87a220266/displayicon.png' },
    { id: '10', name: 'Viper', image: 'https://media.valorant-api.com/agents/707e21a6-4ed8-f5c4-c719-79b4417d6322/displayicon.png' },
  ];

  // 2. Add 4 allies (Blue team)
  const allyAgents = availableAgents.filter(a => a.name !== summary.agent.name).slice(0, 4);
  for (let p = 0; p < 4; p++) {
    const k = 10 + Math.floor(Math.random() * 12);
    const d = 10 + Math.floor(Math.random() * 12);
    const a = 3 + Math.floor(Math.random() * 8);
    const name = MOCK_NAMES[(index * 13 + p) % MOCK_NAMES.length];
    const tag = MOCK_TAGS[(index * 7 + p) % MOCK_TAGS.length];
    const tierIdx = Math.max(0, Math.min(23, summary.rank.tier + (Math.random() > 0.5 ? 1 : -1)));

    players.push({
      puuid: `ally-puuid-${p}`,
      name,
      tag,
      team: mainTeam,
      level: 100 + Math.floor(Math.random() * 200),
      agent: allyAgents[p],
      rank: {
        tier: tierIdx,
        tierName: COMP_TIERS[tierIdx],
        image: summary.rank.image, // Reuse image or standard
      },
      stats: {
        score: k * 300 + Math.floor(Math.random() * 1000),
        kills: k,
        deaths: d,
        assists: a,
        bodyshots: k * 3,
        headshots: k * 0.7,
        legshots: k * 0.4,
      },
      economy: {
        spent: { overall: 52000, average: 2600 },
        loadout_value: { overall: 68000, average: 3400 },
      },
      acs: 150 + Math.floor(Math.random() * 100),
      adr: 100 + Math.floor(Math.random() * 60),
      headshotPct: 15 + Math.floor(Math.random() * 15),
      kd: parseFloat((k / Math.max(1, d)).toFixed(2)),
    });
  }

  // 3. Add 5 enemies (Red team)
  const enemyAgents = availableAgents.slice(4, 9);
  for (let p = 0; p < 5; p++) {
    const k = 10 + Math.floor(Math.random() * 12);
    const d = 10 + Math.floor(Math.random() * 12);
    const a = 3 + Math.floor(Math.random() * 8);
    const name = MOCK_NAMES[(index * 17 + p + 5) % MOCK_NAMES.length];
    const tag = MOCK_TAGS[(index * 9 + p + 3) % MOCK_TAGS.length];
    const tierIdx = Math.max(0, Math.min(23, summary.rank.tier + (Math.random() > 0.5 ? 1 : -1)));

    players.push({
      puuid: `enemy-puuid-${p}`,
      name,
      tag,
      team: enemyTeam,
      level: 100 + Math.floor(Math.random() * 200),
      agent: enemyAgents[p],
      rank: {
        tier: tierIdx,
        tierName: COMP_TIERS[tierIdx],
        image: summary.rank.image,
      },
      stats: {
        score: k * 300 + Math.floor(Math.random() * 1000),
        kills: k,
        deaths: d,
        assists: a,
        bodyshots: k * 3,
        headshots: k * 0.7,
        legshots: k * 0.4,
      },
      economy: {
        spent: { overall: 54000, average: 2700 },
        loadout_value: { overall: 70000, average: 3500 },
      },
      acs: 150 + Math.floor(Math.random() * 100),
      adr: 100 + Math.floor(Math.random() * 60),
      headshotPct: 15 + Math.floor(Math.random() * 15),
      kd: parseFloat((k / Math.max(1, d)).toFixed(2)),
    });
  }

  // Generate round by round timeline
  const rounds: MatchRound[] = [];
  const totalRounds = scoreAlly + scoreEnemy;

  let blueScore = 0;
  let redScore = 0;

  for (let r = 1; r <= totalRounds; r++) {
    // Determine winner of this round
    let winner: 'Blue' | 'Red' = 'Blue';
    if (blueScore < blueRoundsWon && redScore < redRoundsWon) {
      winner = Math.random() < (blueRoundsWon / totalRounds) ? 'Blue' : 'Red';
    } else if (blueScore < blueRoundsWon) {
      winner = 'Blue';
    } else {
      winner = 'Red';
    }

    if (winner === 'Blue') blueScore++;
    else redScore++;

    const endTypes = ['Eliminated', 'Bomb exploded', 'Bomb defused', 'Time expired'];
    const endType = endTypes[Math.floor(Math.random() * (winner === 'Blue' ? 3 : 2))]; // Defuse implies plant

    rounds.push({
      winning_team: winner,
      end_type: endType,
      bomb_planted: endType === 'Bomb exploded' || endType === 'Bomb defused' || Math.random() > 0.7,
      bomb_defused: endType === 'Bomb defused',
      plant_events: {
        plant_location: { x: 4500 + Math.floor(Math.random() * 1000), y: 3500 + Math.floor(Math.random() * 1000) },
        planted_by: { puuid: winner === 'Blue' ? 'ally-puuid-1' : 'enemy-puuid-2' },
      },
      defuse_events: {
        defused_by: endType === 'Bomb defused' ? { puuid: winner === 'Blue' ? mainPlayerPuuid : 'enemy-puuid-0' } : null,
      },
      player_stats: players.map(p => ({
        puuid: p.puuid,
        kills: Math.random() > 0.8 ? [{
          kill_time_in_round: 15 + Math.floor(Math.random() * 60),
          victim_puuid: p.team === 'Blue' ? 'enemy-puuid-1' : 'ally-puuid-2',
          damage_weapon_id: 'weapon-vandal',
          damage_weapon_name: 'Vandal',
          secondary_fire_mode: false,
          player_locations_on_kill: [],
        }] : [],
        damage: [],
        score: Math.floor(Math.random() * 200),
        economy: {
          loadout_value: r === 1 || r === 13 ? 800 : 3900 + Math.floor(Math.random() * 2000),
          weapon: { id: 'vandal', name: 'Vandal', assets: { display_icon: 'https://media.valorant-api.com/weapons/ee8e8d15-496b-07ac-e5f6-8fae5d4c7b1a/displayicon.png' } },
          armor: { id: 'heavy', name: 'Heavy Shield' },
          remaining: 1000 + Math.floor(Math.random() * 3000),
          spent: r === 1 || r === 13 ? 800 : 2900 + Math.floor(Math.random() * 2000),
        },
        was_afk: false,
        was_penalized: false,
        stayed_in_spawn: false,
      })),
    });
  }

  return {
    matchId,
    map: {
      id: summary.map.toLowerCase(),
      name: summary.map,
      displayName: summary.map,
      image: summary.mapImage,
    },
    mode: summary.mode,
    startTime: new Date(summary.date).getTime(),
    duration: summary.duration,
    season: { id: 'season-current', short: 'E8A1' },
    teams: {
      blue: { teamId: 'Blue', won: won, roundsPlayed: totalRounds, roundsWon: blueRoundsWon, numPoints: blueRoundsWon },
      red:  { teamId: 'Red',  won: !won, roundsPlayed: totalRounds, roundsWon: redRoundsWon, numPoints: redRoundsWon },
    },
    players,
    rounds,
    metadata: {
      map: summary.map,
      game_version: 'release-08.11',
      game_length: summary.duration,
      game_start: new Date(summary.date).getTime() / 1000,
      game_start_patched: summary.date,
      rounds_played: totalRounds,
      mode: summary.mode,
      queue: 'Competitive',
      season_id: 'season-current',
      platform: 'PC',
      matchid: matchId,
      region: 'na',
      cluster: 'US East',
    },
  };
}
