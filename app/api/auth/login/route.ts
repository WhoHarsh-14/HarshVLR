import { NextRequest, NextResponse } from 'next/server';
import { generatePKCE, buildAuthorizationUrl } from '@/lib/auth/rso';

export async function GET(req: NextRequest) {
  const clientId = process.env.RIOT_CLIENT_ID;
  const redirectUri = process.env.RIOT_REDIRECT_URI;

  if (!clientId || !redirectUri) {
    // Fallback to simulated RSO page if client id is not configured
    return NextResponse.redirect(new URL('/login/mock-rso', req.url));
  }

  try {
    const { verifier, challenge } = generatePKCE();
    const state = Math.random().toString(36).substring(2, 15);
    const authUrl = buildAuthorizationUrl(challenge, state);

    const res = NextResponse.redirect(authUrl);

    res.cookies.set('pkce_verifier', verifier, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 300,
      path: '/',
    });

    res.cookies.set('oauth_state', state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 300,
      path: '/',
    });

    return res;
  } catch (err: any) {
    console.error('RSO Auth Init Error:', err);
    return NextResponse.redirect(new URL('/login?error=rso_init_failed', req.url));
  }
}
