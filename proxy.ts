/**
 * proxy.ts (Next.js 16 — replaces middleware.ts)
 * Auth protection, Rate limiting, and CSRF protection for all routes
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { redis } from '@/lib/redis/client';

const PUBLIC_PATHS = ['/login', '/api/auth/login', '/api/auth/callback', '/api/health'];

function getSecret(): Uint8Array {
  return new TextEncoder().encode(process.env.NEXTAUTH_SECRET ?? 'dev-secret-change-me');
}

/**
 * Sliding window rate limiting using Redis
 * Fallback to pass through if Redis is not configured
 */
async function checkRateLimit(ip: string): Promise<boolean> {
  if (!process.env.UPSTASH_REDIS_REST_URL) return false;

  const key = `ratelimit:${ip}`;
  try {
    const current = await redis.incr(key);
    if (current === 1) {
      await redis.expire(key, 60); // 60s expiration window
    }
    return current > 120; // Limit to 120 requests per minute
  } catch (err) {
    console.error('Rate limiting error:', err);
    return false; // Fail open
  }
}

async function handleRequest(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. Rate Limiting for API routes
  if (pathname.startsWith('/api/')) {
    const ip = (req as any).ip || req.headers.get('x-forwarded-for') || '127.0.0.1';
    const isLimited = await checkRateLimit(ip);
    if (isLimited) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }
  }

  // 2. CSRF Protection for API state-changing mutations
  if (pathname.startsWith('/api/') && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
    const origin = req.headers.get('origin');
    const host = req.headers.get('host');
    const referer = req.headers.get('referer');

    let isValid = false;
    if (origin) {
      try {
        const originHost = new URL(origin).host;
        isValid = originHost === host;
      } catch {
        isValid = false;
      }
    } else if (referer) {
      try {
        const refererHost = new URL(referer).host;
        isValid = refererHost === host;
      } catch {
        isValid = false;
      }
    }

    if (!isValid) {
      return NextResponse.json(
        { error: 'CSRF Protection: Origin/Referer verification failed.' },
        { status: 403 }
      );
    }
  }

  // 3. Allow public paths
  if (PUBLIC_PATHS.some(p => pathname === p || pathname.startsWith('/api/auth/'))) {
    return NextResponse.next();
  }

  // Allow static assets and Next internals
  if (pathname.startsWith('/_next') || pathname.startsWith('/favicon')) {
    return NextResponse.next();
  }

  // Root path → redirect to login
  if (pathname === '/') {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // 4. Check session cookie
  const sessionCookie = req.cookies.get('harshvlr_session')?.value;

  if (!sessionCookie) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.redirect(new URL('/login', req.url));
  }

  try {
    await jwtVerify(sessionCookie, getSecret());
    return NextResponse.next();
  } catch {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Session expired' }, { status: 401 });
    }
    const res = NextResponse.redirect(new URL('/login', req.url));
    res.cookies.delete('harshvlr_session');
    return res;
  }
}

// Next.js 16 requires named "proxy" export
export const proxy = handleRequest;
export default handleRequest;

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.svg$).*)',
  ],
};
