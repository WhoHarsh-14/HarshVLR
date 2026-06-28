// ============================================================
// HarshVLR — Valorant Domain Types
// ============================================================

export type Region = 'na' | 'eu' | 'ap' | 'kr' | 'latam' | 'br';

export type Tier =
  | 'Iron 1' | 'Iron 2' | 'Iron 3'
  | 'Bronze 1' | 'Bronze 2' | 'Bronze 3'
  | 'Silver 1' | 'Silver 2' | 'Silver 3'
  | 'Gold 1' | 'Gold 2' | 'Gold 3'
  | 'Platinum 1' | 'Platinum 2' | 'Platinum 3'
  | 'Diamond 1' | 'Diamond 2' | 'Diamond 3'
  | 'Ascendant 1' | 'Ascendant 2' | 'Ascendant 3'
  | 'Immortal 1' | 'Immortal 2' | 'Immortal 3'
  | 'Radiant' | 'Unranked';

// ─── Account ────────────────────────────────────────────────

export interface ValorantAccount {
  puuid: string;
  gameName: string;
  tagLine: string;
  region: Region;
  accountLevel: number;
  card: {
    small: string;
    large: string;
    wide: string;
    id: string;
  };
  lastUpdate: string;
}

// ─── MMR / Rank ─────────────────────────────────────────────

export interface MMRData {
  currentTier: number;
  currentTierName: Tier;
  rankingInTier: number; // RR (0-99)
  mmrChangeToLastGame: number;
  elo: number;
  peakTier?: number;
  peakTierName?: Tier;
  peakEpisode?: string;
  peakSeason?: string;
  images: {
    small: string;
    large: string;
    triangle_down: string;
    triangle_up: string;
  };
}

export interface MMRHistoryEntry {
  currenttier: number;
  currenttierpatched: string;
  images: { small: string; large: string };
  ranking_in_tier: number;
  mmr_change_to_last_game: number;
  elo: number;
  date: string;
  map: {
    name: string;
    id: string;
  };
}

// ─── Match ──────────────────────────────────────────────────

export type GameMode = 'Competitive' | 'Unrated' | 'Spike Rush' | 'Deathmatch' | 'Escalation' | 'Replication' | 'Swiftplay' | 'Team Deathmatch' | string;

export interface MatchPlayer {
  puuid: string;
  name: string;
  tag: string;
  team: 'Red' | 'Blue';
  level: number;
  agent: {
    id: string;
    name: string;
    image: string;
  };
  rank: {
    tier: number;
    tierName: string;
    image: string;
  };
  stats: {
    score: number;
    kills: number;
    deaths: number;
    assists: number;
    bodyshots: number;
    headshots: number;
    legshots: number;
  };
  economy: {
    spent: { overall: number; average: number };
    loadout_value: { overall: number; average: number };
  };
  acs: number;
  adr: number;
  headshotPct: number;
  kd: number;
  isMainPlayer?: boolean;
}

export interface MatchTeam {
  teamId: 'Red' | 'Blue';
  won: boolean;
  roundsPlayed: number;
  roundsWon: number;
  numPoints: number;
}

export interface MatchRound {
  winning_team: string;
  end_type: string;
  bomb_planted: boolean;
  bomb_defused: boolean;
  plant_events: {
    plant_location: { x: number; y: number } | null;
    planted_by: { puuid: string } | null;
  };
  defuse_events: {
    defused_by: { puuid: string } | null;
  };
  player_stats: Array<{
    puuid: string;
    kills: Array<{
      kill_time_in_round: number;
      victim_puuid: string;
      damage_weapon_id: string;
      damage_weapon_name: string;
      secondary_fire_mode: boolean;
      player_locations_on_kill: Array<{ puuid: string; location: { x: number; y: number } }>;
    }>;
    damage: Array<{ receiver: string; damage: number; headshots: number; bodyshots: number; legshots: number }>;
    score: number;
    economy: {
      loadout_value: number;
      weapon: { id: string; name: string; assets: { display_icon: string } } | null;
      armor: { id: string; name: string } | null;
      remaining: number;
      spent: number;
    };
    was_afk: boolean;
    was_penalized: boolean;
    stayed_in_spawn: boolean;
  }>;
}

export interface Match {
  matchId: string;
  map: {
    id: string;
    name: string;
    displayName: string;
    image?: string;
  };
  mode: GameMode;
  startTime: number; // unix ms
  duration: number; // seconds
  season: {
    id: string;
    short: string;
  };
  teams: {
    red: MatchTeam;
    blue: MatchTeam;
  };
  players: MatchPlayer[];
  rounds: MatchRound[];
  metadata: {
    map: string;
    game_version: string;
    game_length: number;
    game_start: number;
    game_start_patched: string;
    rounds_played: number;
    mode: string;
    queue: string;
    season_id: string;
    platform: string;
    matchid: string;
    region: string;
    cluster: string;
  };
}

export interface MatchSummary {
  matchId: string;
  map: string;
  mapImage?: string;
  mode: GameMode;
  won: boolean;
  date: string;
  duration: number;
  score: { ally: number; enemy: number };
  agent: { id: string; name: string; image: string };
  rank: { tier: number; name: string; image: string };
  rrDelta: number;
  stats: {
    kills: number;
    deaths: number;
    assists: number;
    acs: number;
    adr: number;
    headshotPct: number;
    kd: number;
    score: number;
  };
  isMVP: boolean;
  isTeamMVP: boolean;
}

// ─── Store ──────────────────────────────────────────────────

export type SkinRarity = 'Select' | 'Deluxe' | 'Premium' | 'Ultra' | 'Exclusive' | 'Battlepass' | string;

export interface StoreSkin {
  offer_id: string;
  cost: { [currency: string]: number };
  discount_percent: number;
  discount_costs: { [currency: string]: number };
  skin: {
    uuid: string;
    name: string;
    image: string;
    weapon: {
      id: string;
      name: string;
    };
    rarity: {
      id: string;
      name: SkinRarity;
      image?: string;
      color?: string;
    };
  };
  isOwned?: boolean;
  isWishlisted?: boolean;
}

export interface FeaturedBundle {
  bundle_uuid: string;
  bundle_price: number;
  wholesale_only: boolean;
  expires_at: string;
  items: Array<{
    uuid: string;
    name: string;
    image: string;
    type: string;
    amount: number;
    base_price: number;
    discounted_price: number;
    promo_item: boolean;
    is_pro_rated: boolean;
  }>;
  bundle: {
    name: string;
    description: string;
    icon: string;
    verticalPromoImage: string;
  };
}

export interface DailyStore {
  skins: StoreSkin[];
  bundle: FeaturedBundle | null;
  nightMarket: StoreSkin[] | null;
  resetAt: string; // ISO timestamp
}

// ─── Live Match ─────────────────────────────────────────────

export interface LiveMatchPlayer {
  puuid: string;
  name: string;
  tag: string;
  team: 'Red' | 'Blue' | 'Ally' | 'Enemy';
  level: number;
  agent?: {
    id: string;
    name: string;
    image: string;
  };
  rank: {
    tier: number;
    name: string;
    image: string;
  };
  peakRank?: {
    tier: number;
    name: string;
    image: string;
  };
  stats?: {
    winRate: number;
    kda: number;
    headshotPct: number;
  };
  topAgents?: Array<{ name: string; image: string; winRate: number }>;
  recentMatches?: Array<{ won: boolean }>;
  partyId?: string;
  accountAge?: number; // days
  flagSuspicious?: boolean;
}

export interface LiveMatch {
  matchId: string;
  map: {
    id: string;
    name: string;
    image?: string;
  };
  mode: string;
  state: 'PREGAME' | 'INGAME';
  allyTeam: LiveMatchPlayer[];
  enemyTeam: LiveMatchPlayer[];
  estimatedWinChance: number;
  avgAllyRank: string;
  avgEnemyRank: string;
}

// ─── AI Coaching ─────────────────────────────────────────────

export interface CoachReport {
  matchId: string;
  generatedAt: string;
  ratings: {
    overall: number;
    aim: number;
    gameSense: number;
    positioning: number;
    economy: number;
    utility: number;
    consistency: number;
    confidence: number;
    mental: number;
  };
  analysis: {
    top5Mistakes: string[];
    top5Strengths: string[];
    biggestImprovementArea: string;
    tomorrowPractice: string;
    coachSummary: string;
    suggestedDrills: string[];
    economyInsights: string;
    positioningInsights: string;
  };
}

// ─── User Session ────────────────────────────────────────────

export interface UserSession {
  userId: string;
  puuid: string;
  gameName: string;
  tagLine: string;
  region: Region;
  accountLevel: number;
  cardSmall?: string;
  cardLarge?: string;
  isDemo?: boolean;
}

// ─── Stats aggregates ────────────────────────────────────────

export interface PlayerStats {
  totalMatches: number;
  wins: number;
  losses: number;
  winRate: number;
  avgKills: number;
  avgDeaths: number;
  avgAssists: number;
  avgACS: number;
  avgADR: number;
  avgHeadshotPct: number;
  kda: number;
  currentRR: number;
  currentTier: Tier;
  peakTier: Tier;
  favoriteAgents: Array<{
    name: string;
    image: string;
    matches: number;
    winRate: number;
    avgKDA: number;
  }>;
  mapStats: Array<{
    name: string;
    image?: string;
    matches: number;
    wins: number;
    winRate: number;
  }>;
}
