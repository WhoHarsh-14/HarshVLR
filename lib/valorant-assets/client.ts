/**
 * lib/valorant-assets/client.ts
 * valorant-api.com — free static game assets (no key required)
 * Aggressively cached in Redis (24h TTL)
 */

import { redis } from '@/lib/redis/client';

const BASE = 'https://valorant-api.com/v1';

async function fetchAsset<T>(path: string): Promise<T> {
  const key = `va:${path}`;

  try {
    const cached = await redis.get<T>(key);
    if (cached) return cached;
  } catch { /* ok */ }

  const res = await fetch(`${BASE}${path}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`valorant-api.com ${path} → ${res.status}`);

  const json = await res.json();
  const data = json.data as T;

  try {
    await redis.set(key, data, { ex: 86400 }); // 24h
  } catch { /* ok */ }

  return data;
}

export interface VAAgent {
  uuid: string;
  displayName: string;
  description: string;
  displayIcon: string;
  fullPortrait: string;
  fullPortraitV2: string;
  background: string;
  role: { uuid: string; displayName: string; displayIcon: string };
  abilities: Array<{
    slot: string;
    displayName: string;
    description: string;
    displayIcon: string;
  }>;
}

export interface VAWeapon {
  uuid: string;
  displayName: string;
  category: string;
  displayIcon: string;
  killStreamIcon: string;
  skins: VAWeaponSkin[];
}

export interface VAWeaponSkin {
  uuid: string;
  displayName: string;
  themeUuid: string;
  contentTierUuid: string;
  displayIcon: string;
  wallpaper: string;
  chromas: Array<{ uuid: string; displayName: string; displayIcon: string; swatch: string; fullRender: string }>;
  levels: Array<{ uuid: string; displayName: string; levelItem: string; displayIcon: string }>;
}

export interface VAMap {
  uuid: string;
  displayName: string;
  narrativeDescription: string;
  tacticalDescription: string;
  coordinates: string;
  displayIcon: string;
  listViewIcon: string;
  splash: string;
  mapUrl: string;
}

export interface VACompetitiveTier {
  uuid: string;
  assetObjectName: string;
  tiers: Array<{
    tier: number;
    tierName: string;
    division: string;
    divisionName: string;
    color: string;
    backgroundColor: string;
    smallIcon: string;
    largeIcon: string;
    rankTriangleUpIcon: string;
    rankTriangleDownIcon: string;
  }>;
}

export interface VAContentTier {
  uuid: string;
  displayName: string;
  devName: string;
  rank: number;
  juiceValue: number;
  juiceCost: number;
  highlightColor: string;
  displayIcon: string;
}

export const ValorantAssets = {
  agents: () => fetchAsset<VAAgent[]>('/agents?isPlayableCharacter=true'),
  agent:  (uuid: string) => fetchAsset<VAAgent>(`/agents/${uuid}`),

  weapons: () => fetchAsset<VAWeapon[]>('/weapons'),
  weapon:  (uuid: string) => fetchAsset<VAWeapon>(`/weapons/${uuid}`),

  maps: () => fetchAsset<VAMap[]>('/maps'),

  competitiveTiers: () => fetchAsset<VACompetitiveTier[]>('/competitivetiers'),

  contentTiers: () => fetchAsset<VAContentTier[]>('/contenttiers'),

  playerCards: () => fetchAsset<Array<{ uuid: string; displayName: string; smallArt: string; largeArt: string; wideArt: string }>>('/playercards'),

  bundles: () => fetchAsset<any[]>('/bundles'),

  /** Resolve a rank tier number to icon URL */
  async getRankIcon(tier: number): Promise<string> {
    const tiers = await this.competitiveTiers();
    const latest = tiers[tiers.length - 1];
    const t = latest?.tiers.find(t => t.tier === tier);
    return t?.smallIcon ?? '';
  },
};
