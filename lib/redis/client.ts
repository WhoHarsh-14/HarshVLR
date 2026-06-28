/**
 * lib/redis/client.ts
 * Upstash Redis client singleton
 */

import { Redis } from '@upstash/redis';

let _redis: Redis | null = null;

export function getRedis(): Redis {
  if (!_redis) {
    const url   = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (!url || !token) {
      // Return a no-op stub if Redis isn't configured (useful in dev)
      return {
        get: async () => null,
        set: async () => 'OK',
        del: async () => 0,
        exists: async () => 0,
        expire: async () => 0,
        incr: async () => 0,
      } as unknown as Redis;
    }

    _redis = new Redis({ url, token });
  }
  return _redis;
}

export const redis = getRedis();
