/**
 * lib/db/client.ts
 * Prisma 7 client singleton using Neon serverless driver adapter
 */

import { PrismaClient } from '@prisma/client';
import { Pool, neonConfig } from '@neondatabase/serverless';
import { PrismaNeon } from '@prisma/adapter-neon';
import ws from 'ws';

// Required for `@neondatabase/serverless` under Node.js
if (typeof window === 'undefined') {
  neonConfig.webSocketConstructor = ws;
}

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

function createPrismaClient(): PrismaClient {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    // Graceful no-op stub for development fallback
    return new Proxy({} as PrismaClient, {
      get(_, prop: string) {
        if (prop === '$connect' || prop === '$disconnect') return async () => {};
        return new Proxy({} as any, {
          get(_target, method: string) {
            if (method === 'findUnique' || method === 'findFirst') return async () => null;
            if (method === 'findMany') return async () => [];
            if (method === 'create' || method === 'update' || method === 'upsert' || method === 'delete') return async () => null;
            if (method === 'count') return async () => 0;
            return async () => null;
          },
        });
      },
    });
  }

  const adapter = new PrismaNeon({ connectionString: databaseUrl });

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === 'development'
      ? (['error', 'warn'] satisfies Array<'error' | 'warn' | 'info' | 'query'>)
      : (['error'] satisfies Array<'error' | 'warn' | 'info' | 'query'>),
  });
}

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db;
}
