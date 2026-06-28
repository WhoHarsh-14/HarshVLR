// ============================================================
// Demo Mode — Realistic mock data for development
// ============================================================

import type {
  ValorantAccount,
  MMRData,
  MMRHistoryEntry,
  MatchSummary,
  Match,
  DailyStore,
  LiveMatch,
  PlayerStats,
} from '@/types/valorant';

export const DEMO_ACCOUNT: ValorantAccount = {
  puuid: 'demo-puuid-1234567890abcdef',
  gameName: 'HarshVLR',
  tagLine: 'NA1',
  region: 'na',
  accountLevel: 312,
  card: {
    small: 'https://media.valorant-api.com/playercards/9fb348bc-41a0-91ad-8a3e-818035c4e561/smallart.png',
    large: 'https://media.valorant-api.com/playercards/9fb348bc-41a0-91ad-8a3e-818035c4e561/largeart.png',
    wide:  'https://media.valorant-api.com/playercards/9fb348bc-41a0-91ad-8a3e-818035c4e561/wideart.png',
    id: '9fb348bc-41a0-91ad-8a3e-818035c4e561',
  },
  lastUpdate: new Date().toISOString(),
};

export const DEMO_MMR: MMRData = {
  currentTier: 21, // Immortal 1
  currentTierName: 'Immortal 1',
  rankingInTier: 63,
  mmrChangeToLastGame: 18,
  elo: 2163,
  peakTier: 24,
  peakTierName: 'Radiant',
  peakEpisode: 'Episode 7',
  peakSeason: 'Act 3',
  images: {
    small: 'https://media.valorant-api.com/competitivetiers/03621f52-342b-cf4e-4f86-9350a49c6d04/21/smallicon.png',
    large: 'https://media.valorant-api.com/competitivetiers/03621f52-342b-cf4e-4f86-9350a49c6d04/21/largeicon.png',
    triangle_down: 'https://media.valorant-api.com/competitivetiers/03621f52-342b-cf4e-4f86-9350a49c6d04/21/ranktriangledownicon.png',
    triangle_up:   'https://media.valorant-api.com/competitivetiers/03621f52-342b-cf4e-4f86-9350a49c6d04/21/ranktriangleupicon.png',
  },
};

export const DEMO_MMR_HISTORY: MMRHistoryEntry[] = Array.from({ length: 20 }, (_, i) => ({
  currenttier: 21,
  currenttierpatched: 'Immortal 1',
  images: { small: DEMO_MMR.images.small, large: DEMO_MMR.images.large },
  ranking_in_tier: Math.max(0, Math.min(99, 63 + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 25))),
  mmr_change_to_last_game: Math.floor(Math.random() * 40) - 15,
  elo: 2163 + (i * 8) - 80 + Math.floor(Math.random() * 20),
  date: new Date(Date.now() - i * 86400000 * 1.2).toISOString(),
  map: { name: ['Ascent', 'Bind', 'Haven', 'Split', 'Fracture', 'Pearl', 'Lotus'][i % 7], id: `map-${i}` },
}));

const AGENTS = [
  { id: 'e370fa57-4757-3604-3648-499e1f642d3f', name: 'Gekko', image: 'https://media.valorant-api.com/agents/e370fa57-4757-3604-3648-499e1f642d3f/displayicon.png' },
  { id: '117ed9e3-49f3-6512-3ccf-0cada7e3823b', name: 'Fade', image: 'https://media.valorant-api.com/agents/117ed9e3-49f3-6512-3ccf-0cada7e3823b/displayicon.png' },
  { id: '41fb69c1-4189-7b37-f117-bcaf1e96f1bf', name: 'Breach', image: 'https://media.valorant-api.com/agents/41fb69c1-4189-7b37-f117-bcaf1e96f1bf/displayicon.png' },
  { id: 'dade69b4-4f5a-8528-247b-219e5a1facd6', name: 'Deadlock', image: 'https://media.valorant-api.com/agents/dade69b4-4f5a-8528-247b-219e5a1facd6/displayicon.png' },
  { id: '95b78ed7-4637-86d9-7e41-71ba8c293152', name: 'Harbor', image: 'https://media.valorant-api.com/agents/95b78ed7-4637-86d9-7e41-71ba8c293152/displayicon.png' },
];

const RANK_IMG = 'https://media.valorant-api.com/competitivetiers/03621f52-342b-cf4e-4f86-9350a49c6d04/21/smallicon.png';

const MAPS = [
  { name: 'Ascent',   img: 'https://media.valorant-api.com/maps/7eaecc1b-4337-bbf6-6ab9-04b8f06b3319/splash.png' },
  { name: 'Bind',     img: 'https://media.valorant-api.com/maps/2c9d57ec-4431-9c5e-2939-8f9ef6dd5cba/splash.png' },
  { name: 'Haven',    img: 'https://media.valorant-api.com/maps/2bee0dc9-4ffe-519b-1cbd-7825ad097434/splash.png' },
  { name: 'Split',    img: 'https://media.valorant-api.com/maps/d960549b-485c-597d-4122-d8a785c6f11a/splash.png' },
  { name: 'Fracture', img: 'https://media.valorant-api.com/maps/b529448b-4d60-346e-e89e-00a4c527a405/splash.png' },
  { name: 'Pearl',    img: 'https://media.valorant-api.com/maps/33bb189e-d3f2-7d60-8d8c-fd8a9e4c4a6a/splash.png' },
  { name: 'Lotus',    img: 'https://media.valorant-api.com/maps/2fe4ed3a-450a-948b-6d6b-e89a78e680a9/splash.png' },
];

export const DEMO_MATCH_HISTORY: MatchSummary[] = Array.from({ length: 20 }, (_, i) => {
  const map = MAPS[i % MAPS.length];
  const agent = AGENTS[i % AGENTS.length];
  const won = i % 3 !== 0;
  const kills = 15 + Math.floor(Math.random() * 12);
  const deaths = 8 + Math.floor(Math.random() * 10);
  const assists = Math.floor(Math.random() * 8);
  return {
    matchId: `demo-match-${i}`,
    map: map.name,
    mapImage: map.img,
    mode: 'Competitive',
    won,
    date: new Date(Date.now() - i * 3600000 * 3).toISOString(),
    duration: 1800 + Math.floor(Math.random() * 1800),
    score: won ? { ally: 13, enemy: 8 + Math.floor(Math.random() * 4) } : { ally: 8 + Math.floor(Math.random() * 4), enemy: 13 },
    agent,
    rank: { tier: 21, name: 'Immortal 1', image: RANK_IMG },
    rrDelta: won ? 18 + Math.floor(Math.random() * 10) : -(12 + Math.floor(Math.random() * 8)),
    stats: {
      kills,
      deaths,
      assists,
      acs: 220 + Math.floor(Math.random() * 100),
      adr: 140 + Math.floor(Math.random() * 60),
      headshotPct: 20 + Math.floor(Math.random() * 20),
      kd: parseFloat((kills / Math.max(1, deaths)).toFixed(2)),
      score: 4000 + Math.floor(Math.random() * 3000),
    },
    isMVP: i % 7 === 0,
    isTeamMVP: i % 4 === 0,
  };
});

export const DEMO_PLAYER_STATS: PlayerStats = {
  totalMatches: 186,
  wins: 107,
  losses: 79,
  winRate: 57.5,
  avgKills: 18.4,
  avgDeaths: 11.2,
  avgAssists: 5.3,
  avgACS: 287,
  avgADR: 162,
  avgHeadshotPct: 28,
  kda: 2.12,
  currentRR: 63,
  currentTier: 'Immortal 1',
  peakTier: 'Radiant',
  favoriteAgents: [
    { name: 'Gekko',    image: AGENTS[0].image, matches: 74, winRate: 62, avgKDA: 2.4 },
    { name: 'Fade',     image: AGENTS[1].image, matches: 48, winRate: 54, avgKDA: 1.9 },
    { name: 'Breach',   image: AGENTS[2].image, matches: 32, winRate: 56, avgKDA: 1.7 },
    { name: 'Deadlock', image: AGENTS[3].image, matches: 20, winRate: 50, avgKDA: 1.6 },
    { name: 'Harbor',   image: AGENTS[4].image, matches: 12, winRate: 42, avgKDA: 1.4 },
  ],
  mapStats: MAPS.map((m, i) => ({
    name: m.name,
    image: m.img,
    matches: 20 + Math.floor(Math.random() * 30),
    wins:    12 + Math.floor(Math.random() * 15),
    winRate: 48 + Math.floor(Math.random() * 20),
  })),
};

export const DEMO_DAILY_STORE: DailyStore = {
  skins: [
    {
      offer_id: 'demo-offer-1',
      cost: { '85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741': 1775 },
      discount_percent: 0,
      discount_costs: { '85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741': 1775 },
      skin: {
        uuid: '2bd28382-48c6-8579-83e8-e9b64b783de3',
        name: 'Reaver Vandal',
        image: 'https://media.valorant-api.com/weaponskins/2bd28382-48c6-8579-83e8-e9b64b783de3/displayicon.png',
        weapon: { id: '5f27c589-4174-8b74-77e9-6f977d0f144a', name: 'Vandal' },
        rarity: { id: 'premium', name: 'Premium', color: '#a855f7' },
      },
      isOwned: false,
      isWishlisted: true,
    },
    {
      offer_id: 'demo-offer-2',
      cost: { '85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741': 1775 },
      discount_percent: 0,
      discount_costs: { '85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741': 1775 },
      skin: {
        uuid: 'a26e0d1d-4886-7d62-6b4f-1996e706463d',
        name: 'Prime Vandal',
        image: 'https://media.valorant-api.com/weaponskins/a26e0d1d-4886-7d62-6b4f-1996e706463d/displayicon.png',
        weapon: { id: '5f27c589-4174-8b74-77e9-6f977d0f144a', name: 'Vandal' },
        rarity: { id: 'premium', name: 'Premium', color: '#a855f7' },
      },
      isOwned: false,
      isWishlisted: false,
    },
    {
      offer_id: 'demo-offer-3',
      cost: { '85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741': 1775 },
      discount_percent: 0,
      discount_costs: { '85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741': 1775 },
      skin: {
        uuid: 'c092687f-4af4-f843-f68b-b989000e240d',
        name: 'Reaver Sheriff',
        image: 'https://media.valorant-api.com/weaponskins/c092687f-4af4-f843-f68b-b989000e240d/displayicon.png',
        weapon: { id: 'ec845bf4-4f79-ddda-a355-7cb61f4e70db', name: 'Sheriff' },
        rarity: { id: 'premium', name: 'Premium', color: '#a855f7' },
      },
      isOwned: true,
      isWishlisted: false,
    },
    {
      offer_id: 'demo-offer-4',
      cost: { '85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741': 1775 },
      discount_percent: 0,
      discount_costs: { '85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741': 1775 },
      skin: {
        uuid: '27865910-4dd4-845f-8671-92988cc1c996',
        name: 'Reaver Operator',
        image: 'https://media.valorant-api.com/weaponskins/27865910-4dd4-845f-8671-92988cc1c996/displayicon.png',
        weapon: { id: 'a103afc8-4b7b-23f4-7e88-3486dfb1e52f', name: 'Operator' },
        rarity: { id: 'premium', name: 'Premium', color: '#a855f7' },
      },
      isOwned: false,
      isWishlisted: false,
    },
  ],
  bundle: {
    bundle_uuid: 'demo-bundle-1',
    bundle_price: 8700,
    wholesale_only: false,
    expires_at: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString(),
    items: [],
    bundle: {
      name: 'Forsaken Bundle',
      description: 'Surrender to the darkness and unleash the Forsaken collection.',
      icon: 'https://media.valorant-api.com/bundles/demo-forsaken/displayicon.png',
      verticalPromoImage: 'https://media.valorant-api.com/bundles/demo-forsaken/verticalpromoimage.png',
    },
  },
  nightMarket: null,
  resetAt: (() => {
    const d = new Date();
    d.setUTCHours(0, 0, 0, 0);
    d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString();
  })(),
};

export const DEMO_LIVE_MATCH: LiveMatch = {
  matchId: 'demo-live-001',
  map: { id: 'ascent', name: 'Ascent', image: MAPS[0].img },
  mode: 'Competitive',
  state: 'INGAME',
  allyTeam: [
    { puuid: 'p1', name: 'HarshVLR', tag: 'NA1', team: 'Ally', level: 312, agent: AGENTS[0], rank: { tier: 21, name: 'Immortal 1', image: RANK_IMG }, stats: { winRate: 57, kda: 2.1, headshotPct: 28 }, partyId: 'party-a' },
    { puuid: 'p2', name: 'PhoenixRising', tag: 'PRO', team: 'Ally', level: 201, agent: AGENTS[1], rank: { tier: 22, name: 'Immortal 2', image: RANK_IMG }, stats: { winRate: 54, kda: 1.9, headshotPct: 25 }, partyId: 'party-b' },
    { puuid: 'p3', name: 'CipherMain', tag: 'CM1', team: 'Ally', level: 178, agent: AGENTS[2], rank: { tier: 20, name: 'Diamond 3', image: RANK_IMG }, stats: { winRate: 52, kda: 1.7, headshotPct: 22 }, partyId: 'party-b' },
    { puuid: 'p4', name: 'SageSupport', tag: 'SS1', team: 'Ally', level: 289, agent: AGENTS[3], rank: { tier: 19, name: 'Diamond 2', image: RANK_IMG }, stats: { winRate: 49, kda: 1.5, headshotPct: 18 }, partyId: 'party-c' },
    { puuid: 'p5', name: 'VipersNest', tag: 'VN1', team: 'Ally', level: 156, agent: AGENTS[4], rank: { tier: 18, name: 'Diamond 1', image: RANK_IMG }, stats: { winRate: 51, kda: 1.6, headshotPct: 21 }, partyId: 'party-c' },
  ],
  enemyTeam: [
    { puuid: 'e1', name: 'TopFragger', tag: 'TF1', team: 'Enemy', level: 341, agent: AGENTS[0], rank: { tier: 22, name: 'Immortal 2', image: RANK_IMG }, stats: { winRate: 60, kda: 2.3, headshotPct: 30 } },
    { puuid: 'e2', name: 'SilentKiller', tag: 'SK1', team: 'Enemy', level: 88, agent: AGENTS[1], rank: { tier: 21, name: 'Immortal 1', image: RANK_IMG }, stats: { winRate: 55, kda: 2.0, headshotPct: 27 }, flagSuspicious: true, accountAge: 45 },
    { puuid: 'e3', name: 'FlashMaster', tag: 'FM1', team: 'Enemy', level: 211, agent: AGENTS[2], rank: { tier: 20, name: 'Diamond 3', image: RANK_IMG }, stats: { winRate: 53, kda: 1.8, headshotPct: 24 } },
    { puuid: 'e4', name: 'WallBanger', tag: 'WB1', team: 'Enemy', level: 167, agent: AGENTS[3], rank: { tier: 19, name: 'Diamond 2', image: RANK_IMG }, stats: { winRate: 50, kda: 1.6, headshotPct: 20 } },
    { puuid: 'e5', name: 'ClutchGod', tag: 'CG1', team: 'Enemy', level: 258, agent: AGENTS[4], rank: { tier: 21, name: 'Immortal 1', image: RANK_IMG }, stats: { winRate: 58, kda: 2.1, headshotPct: 29 } },
  ],
  estimatedWinChance: 54,
  avgAllyRank: 'Diamond 3',
  avgEnemyRank: 'Immortal 1',
};

export const DEMO_RR_HISTORY = DEMO_MMR_HISTORY.map((m, i) => ({
  date: m.date,
  rr: Math.max(0, Math.min(100, 63 - i * 2 + Math.floor(Math.random() * 20) - 10)),
  elo: m.elo,
  change: m.mmr_change_to_last_game,
  tier: m.currenttierpatched,
  map: m.map.name,
})).reverse();
