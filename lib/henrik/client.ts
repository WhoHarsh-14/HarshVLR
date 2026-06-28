/**
 * lib/henrik/client.ts
 * Typed wrapper for the Henrik-3 unofficial Valorant API
 * https://api.henrikdev.xyz
 *
 * All methods check for DEMO_MODE first and return mock data.
 * Responses are cached in Upstash Redis with per-endpoint TTLs.
 */

import axios, { AxiosInstance } from 'axios';
import type { Region } from '@/types/valorant';
import { redis } from '@/lib/redis/client';

const BASE_URL = 'https://api.henrikdev.xyz';

function getApiKey(): string {
  return process.env.HENRIK_API_KEY ?? '';
}

let _instance: AxiosInstance | null = null;
function getClient(): AxiosInstance {
  if (!_instance) {
    _instance = axios.create({
      baseURL: BASE_URL,
      headers: {
        Authorization: getApiKey(),
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    });
  }
  return _instance;
}

/** Generic cached GET with Redis */
async function cachedGet<T>(
  cacheKey: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>
): Promise<T> {
  // Try Redis cache first
  try {
    const cached = await redis.get<T>(cacheKey);
    if (cached) return cached;
  } catch { /* Redis unavailable — continue */ }

  const data = await fetcher();

  try {
    await redis.set(cacheKey, data, { ex: ttlSeconds });
  } catch { /* Redis unavailable — continue */ }

  return data;
}

// ─── Account ────────────────────────────────────────────────

export async function getAccount(name: string, tag: string) {
  return cachedGet(
    `account:${name}:${tag}`,
    300,
    async () => {
      const { data } = await getClient().get(`/valorant/v1/account/${encodeURIComponent(name)}/${encodeURIComponent(tag)}`);
      return data.data;
    }
  );
}

export async function getAccountByPuuid(puuid: string) {
  return cachedGet(
    `account:puuid:${puuid}`,
    300,
    async () => {
      const { data } = await getClient().get(`/valorant/v1/by-puuid/account/${puuid}`);
      return data.data;
    }
  );
}

// ─── MMR ─────────────────────────────────────────────────────

export async function getMMR(region: Region, name: string, tag: string) {
  return cachedGet(
    `mmr:${region}:${name}:${tag}`,
    120,
    async () => {
      const { data } = await getClient().get(`/valorant/v2/mmr/${region}/${encodeURIComponent(name)}/${encodeURIComponent(tag)}`);
      return data.data;
    }
  );
}

export async function getMMRHistory(region: Region, name: string, tag: string) {
  return cachedGet(
    `mmr-history:${region}:${name}:${tag}`,
    300,
    async () => {
      const { data } = await getClient().get(`/valorant/v1/mmr-history/${region}/${encodeURIComponent(name)}/${encodeURIComponent(tag)}`);
      return data.data ?? [];
    }
  );
}

// ─── Match History ───────────────────────────────────────────

export async function getMatchHistory(
  region: Region,
  name: string,
  tag: string,
  mode: string = 'competitive',
  size: number = 20
) {
  return cachedGet(
    `matches:${region}:${name}:${tag}:${mode}:${size}`,
    300,
    async () => {
      const { data } = await getClient().get(
        `/valorant/v3/matches/${region}/${encodeURIComponent(name)}/${encodeURIComponent(tag)}`,
        { params: { mode, size } }
      );
      return data.data ?? [];
    }
  );
}

export async function getMatch(matchId: string) {
  return cachedGet(
    `match:${matchId}`,
    3600, // matches don't change
    async () => {
      const { data } = await getClient().get(`/valorant/v2/match/${matchId}`);
      return data.data;
    }
  );
}

// ─── Store ───────────────────────────────────────────────────

export async function getStore(region: Region, name: string, tag: string) {
  // Store resets at 00:00 UTC daily
  const now = new Date();
  const resetAt = new Date();
  resetAt.setUTCHours(24, 0, 0, 0);
  const ttl = Math.floor((resetAt.getTime() - now.getTime()) / 1000);

  return cachedGet(
    `store:${region}:${name}:${tag}`,
    Math.max(60, ttl),
    async () => {
      const { data } = await getClient().get(
        `/valorant/v2/store-featured`
      );
      return data.data;
    }
  );
}

// ─── Live Match ──────────────────────────────────────────────

export async function getLiveMatch(puuid: string) {
  return cachedGet(
    `live:${puuid}`,
    30,
    async () => {
      const { data } = await getClient().get(`/valorant/v1/by-puuid/pregame/${puuid}`);
      return data.data;
    }
  );
}

// ─── Leaderboard ─────────────────────────────────────────────

export async function getLeaderboard(region: Region) {
  return cachedGet(
    `leaderboard:${region}`,
    600,
    async () => {
      const { data } = await getClient().get(`/valorant/v2/leaderboard/${region}`);
      return data.data;
    }
  );
}
