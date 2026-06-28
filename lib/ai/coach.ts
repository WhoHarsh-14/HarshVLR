/**
 * lib/ai/coach.ts
 * AI coaching engine — analyzes Valorant match data using Google Gemini
 * Returns a structured CoachReport
 */

import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import type { Match, CoachReport } from '@/types/valorant';

function getAI(): GoogleGenerativeAI {
  const key = process.env.GOOGLE_AI_API_KEY;
  if (!key) throw new Error('GOOGLE_AI_API_KEY is not set');
  return new GoogleGenerativeAI(key);
}

const REPORT_SCHEMA = {
  type: SchemaType.OBJECT,
  properties: {
    ratings: {
      type: SchemaType.OBJECT,
      properties: {
        overall:     { type: SchemaType.NUMBER },
        aim:         { type: SchemaType.NUMBER },
        gameSense:   { type: SchemaType.NUMBER },
        positioning: { type: SchemaType.NUMBER },
        economy:     { type: SchemaType.NUMBER },
        utility:     { type: SchemaType.NUMBER },
        consistency: { type: SchemaType.NUMBER },
        confidence:  { type: SchemaType.NUMBER },
        mental:      { type: SchemaType.NUMBER },
      },
      required: ['overall', 'aim', 'gameSense', 'positioning', 'economy', 'utility', 'consistency', 'confidence', 'mental'],
    },
    analysis: {
      type: SchemaType.OBJECT,
      properties: {
        top5Mistakes:          { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
        top5Strengths:         { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
        biggestImprovementArea: { type: SchemaType.STRING },
        tomorrowPractice:      { type: SchemaType.STRING },
        coachSummary:          { type: SchemaType.STRING },
        suggestedDrills:       { type: SchemaType.ARRAY, items: { type: SchemaType.STRING } },
        economyInsights:       { type: SchemaType.STRING },
        positioningInsights:   { type: SchemaType.STRING },
      },
      required: ['top5Mistakes', 'top5Strengths', 'biggestImprovementArea', 'tomorrowPractice', 'coachSummary', 'suggestedDrills', 'economyInsights', 'positioningInsights'],
    },
  },
  required: ['ratings', 'analysis'],
};

function buildPrompt(match: Match, puuid: string): string {
  const player = match.players.find(p => p.puuid === puuid);
  if (!player) throw new Error('Player not found in match');

  const kd = (player.stats.kills / Math.max(1, player.stats.deaths)).toFixed(2);
  const hsPct = player.stats.headshots > 0
    ? ((player.stats.headshots / (player.stats.headshots + player.stats.bodyshots + player.stats.legshots)) * 100).toFixed(1)
    : '0';
  const myTeam = player.team;
  const won = match.teams[myTeam.toLowerCase() as 'red' | 'blue']?.won;

  return `
You are an expert Valorant coach. Analyze this competitive match and provide constructive, actionable feedback.
Be encouraging but honest. Never insult the player. Focus on what they can improve tomorrow.

## Match Data
- Map: ${match.map.displayName}
- Mode: ${match.mode}
- Result: ${won ? 'VICTORY' : 'DEFEAT'}
- Score: ${match.teams.red.roundsWon} - ${match.teams.blue.roundsWon}
- Duration: ${Math.floor(match.duration / 60)} minutes

## Player Performance (${player.name}#${player.tag})
- Agent: ${player.agent.name}
- Kills: ${player.stats.kills}, Deaths: ${player.stats.deaths}, Assists: ${player.stats.assists}
- KD Ratio: ${kd}
- ACS: ${player.acs}
- ADR: ${player.adr}
- Headshot %: ${hsPct}%
- Economy (avg spent): ${player.economy.spent.average}
- Economy (avg loadout): ${player.economy.loadout_value.average}
- Headshots: ${player.stats.headshots}, Bodyshots: ${player.stats.bodyshots}, Legshots: ${player.stats.legshots}

## Team Context
- Total players on team: ${match.players.filter(p => p.team === myTeam).length}
- Rounds played: ${match.metadata.rounds_played}

## Rounds Summary (first 13)
${match.rounds.slice(0, 13).map((r, i) => {
  const myStats = r.player_stats.find(ps => ps.puuid === puuid);
  return `Round ${i + 1}: ${r.winning_team === myTeam ? 'WIN' : 'LOSS'} | Kills: ${myStats?.kills.length ?? 0} | Score: ${myStats?.score ?? 0} | ${r.end_type} | Economy: ${myStats?.economy.remaining ?? 0} remaining`;
}).join('\n')}

Rate all metrics from 0-100 where 50 is average for this rank level.
Provide specific, actionable coaching with Valorant-specific terminology.
Be constructive and motivating. The player wants to improve and reach the next rank.
`;
}

export async function analyzeMatch(match: Match, puuid: string): Promise<CoachReport> {
  const ai = getAI();
  const model = ai.getGenerativeModel({
    model: 'gemini-2.0-flash',
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: REPORT_SCHEMA as any,
      temperature: 0.7,
    },
  });

  const prompt = buildPrompt(match, puuid);
  const result = await model.generateContent(prompt);
  const text = result.response.text();
  const parsed = JSON.parse(text);

  return {
    matchId: match.matchId,
    generatedAt: new Date().toISOString(),
    ratings: parsed.ratings,
    analysis: parsed.analysis,
  };
}

/** Generate a demo coaching report without calling the LLM, dynamically tailored to match data */
export function getDemoCoachReport(match: Match, puuid: string): CoachReport {
  const player = match.players.find(p => p.puuid === puuid || p.isMainPlayer) || match.players[0];
  const kills = player.stats.kills;
  const deaths = player.stats.deaths;
  const assists = player.stats.assists;
  const kd = player.kd;
  const acs = player.acs;
  const hsPct = player.headshotPct;
  const agentName = player.agent.name;
  const mapName = match.map.displayName;
  
  const won = (player.team === 'Blue' && match.teams.blue.won) || (player.team === 'Red' && match.teams.red.won);

  // Derive dynamic ratings based on stats
  const aimRating = Math.min(98, Math.max(45, Math.round(hsPct * 2.2 + 20)));
  const positioningRating = Math.min(98, Math.max(40, Math.round(kd * 45 + 10)));
  const gameSenseRating = Math.min(98, Math.max(45, Math.round((acs / 300) * 40 + (won ? 45 : 35))));
  const economyRating = Math.min(98, Math.max(50, Math.round((player.economy?.spent?.average ?? 3000) > 3900 ? 55 : 82)));
  const utilityRating = Math.min(98, Math.max(40, Math.round(assists * 5 + 50)));
  const consistencyRating = Math.min(98, Math.max(50, Math.round(kd > 1 ? 80 : 60)));
  const confidenceRating = Math.min(98, Math.max(50, Math.round(won ? 85 : 65)));
  const mentalRating = Math.min(98, Math.max(55, Math.round(won ? 80 : 70)));
  const overallRating = Math.round((aimRating + gameSenseRating + positioningRating + economyRating + utilityRating) / 5);

  // Dynamic mistakes based on stats and agent type
  const isDuelist = ['jett', 'raze', 'reyna', 'neon', 'yoru', 'phoenix', 'isorange'].includes(agentName.toLowerCase());
  const isController = ['omen', 'viper', 'brimstone', 'astra', 'harbor', 'clove'].includes(agentName.toLowerCase());
  const isSentinel = ['sage', 'cypher', 'killjoy', 'chamber', 'deadlock', 'vyse'].includes(agentName.toLowerCase());
  
  const top5Mistakes = [
    deaths > 15 
      ? `Over-peeking long angles after team has already secured a site control.`
      : `Rotating slightly too slow when defender site is collapsed.`,
    isDuelist
      ? `Failing to enter site directly with dash/blastpack, stalling your team at choke points.`
      : isController
      ? `Smoking standard entry angles too early in the round, leaving team blind during site execute.`
      : isSentinel
      ? `Placing utility in identical spots every round, allowing enemies to pre-fire your setups.`
      : `Under-utilizing flash/recon utility before peeking high-risk choke points.`,
    (player.economy?.spent?.average ?? 2900) > 3500
      ? `Force-buying rifles on eco rounds without matching your team's economy.`
      : `Not buying full armor and utility on full-buy rounds, compromising combat survival.`,
    mapName.toLowerCase() === 'ascent'
      ? `Allowing defenders to isolate you in A-Catwalk duel without flash support.`
      : mapName.toLowerCase() === 'bind'
      ? `Getting stuck in Hookah without crossfire support from B-short.`
      : mapName.toLowerCase() === 'haven'
      ? `Over-extending into garage doors without checking the double corner.`
      : `Over-peeking main entrance choke points without vision blocking utility.`,
    `Not reloading safely behind covers, getting caught mid-animation twice.`
  ];

  const top5Strengths = [
    hsPct > 24
      ? `Excellent headshot ratio (${hsPct}%) — top tier crosshair placement at your rank.`
      : `High torso-level spray discipline, ensuring consistent trade kills.`,
    kd >= 1.2
      ? `Very high combat impact with a ${kd} KD ratio, consistently winning duel engagements.`
      : `Exceptional trading discipline — ensuring your deaths are always traded by teammates.`,
    won
      ? `Outstanding clutch patience during the post-plant situations, playing for time.`
      : `Determined site defense, holding anchors well under heavy pressure.`,
    isDuelist
      ? `Aggressive entry space creation, giving your team early round advantage.`
      : isController
      ? `Flawless smoke coverage on main choke points, slowing down aggressive pushes.`
      : isSentinel
      ? `Rock-solid site locking, completely shutting down site entries.`
      : `Great flash timing, enabling clean entry kills for your duelists.`,
    `Consistent ADR above 140, maintaining constant pressure on the enemy economy.`
  ];

  const coachSummary = `Solid performance on ${agentName} playing ${mapName}! You finished the game with ${kills} kills and ${deaths} deaths, maintaining a combat score of ${acs}. ${
    won 
      ? 'Your patience in post-plant scenarios was a key factor in securing this victory.' 
      : 'Despite the defeat, you held your lane well; with slightly tighter site coordination, this could have been a win.'
  } Mechanical aim is definitely a strength of yours, as highlighted by your ${hsPct}% headshot percentage. The primary improvement areas are minor positioning adjustments—specifically checking corners with utility and coordinating team buy states on eco rounds. Focus on these fundamentals and you will climb rapidly.`;

  return {
    matchId: match.matchId,
    generatedAt: new Date().toISOString(),
    ratings: {
      overall: overallRating,
      aim: aimRating,
      gameSense: gameSenseRating,
      positioning: positioningRating,
      economy: economyRating,
      utility: utilityRating,
      consistency: consistencyRating,
      confidence: confidenceRating,
      mental: mentalRating,
    },
    analysis: {
      top5Mistakes,
      top5Strengths,
      biggestImprovementArea: isDuelist
        ? `Site Entry Coordination — You have the aim, but you need to coordinate with your initiators to clear the site entry before diving in. Don't go in raw.`
        : `Utility Support Timing — Make sure your teammates are ready to push before dropping your utility. Timing is everything.`,
      tomorrowPractice: `1. 15 minutes of medium range Range training with Sheriff. 2. 2 games of Deathmatch focusing only on tap firing. 3. Custom game on ${mapName} practicing standard site smoke/utility positions.`,
      coachSummary,
      suggestedDrills: [
        `Aimlabs: Microshot Precision (aim training)`,
        `Valorant Range: 50-bot headshot challenge (focus)`,
        `Custom map setups on ${mapName} (lineups)`,
        `10 min deathmatch focusing only on movement keys`
      ],
      economyInsights: `Your average buy value is solid, but you have a tendency to force buy on round 3 resets. Consider saving for a full rifle round instead.`,
      positioningInsights: `Avoid holding the same angle on ${mapName} for more than two consecutive rounds. Experienced players will start pre-firing or utility-flushing your position.`,
    },
  };
}
