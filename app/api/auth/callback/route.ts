import { NextRequest, NextResponse } from 'next/server';
import { exchangeCodeForTokens, fetchRiotAccount } from '@/lib/auth/rso';
import { encrypt } from '@/lib/auth/crypto';
import { createSession } from '@/lib/auth/session';
import { db } from '@/lib/db/client';
import type { UserSession } from '@/types/valorant';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const code  = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  if (error) {
    return NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(error)}`, req.url));
  }

  const clientId = process.env.RIOT_CLIENT_ID;
  if (!clientId) {
    const mockRiotId = req.cookies.get('mock_riot_id')?.value;
    if (!mockRiotId) {
      return NextResponse.redirect(new URL('/login?error=mock_auth_failed', req.url));
    }

    const decoded = decodeURIComponent(mockRiotId);
    const parts = decoded.split('#');
    if (parts.length !== 2) {
      return NextResponse.redirect(new URL('/login?error=invalid_mock_id', req.url));
    }

    const [gameName, tagLine] = parts;

    try {
      const { getAccount } = await import('@/lib/henrik/client');
      const accountData = await getAccount(gameName, tagLine);
      if (!accountData || !accountData.puuid) {
        return NextResponse.redirect(new URL('/login?error=riot_id_not_found', req.url));
      }

      const user = await db.user.upsert({
        where: { puuid: accountData.puuid },
        update: {
          gameName: accountData.name,
          tagLine:  accountData.tag,
          accountLevel: accountData.account_level ?? 1,
          cardSmall: accountData.card?.small ?? null,
          cardLarge: accountData.card?.large ?? null,
          isDemo: false,
          updatedAt: new Date(),
        },
        create: {
          puuid: accountData.puuid,
          gameName: accountData.name,
          tagLine:  accountData.tag,
          accountLevel: accountData.account_level ?? 1,
          cardSmall: accountData.card?.small ?? null,
          cardLarge: accountData.card?.large ?? null,
          isDemo: false,
        },
      });

      const session: UserSession = {
        userId:       user.id,
        puuid:        user.puuid,
        gameName:     user.gameName,
        tagLine:      user.tagLine,
        region:       user.region as any,
        accountLevel: user.accountLevel,
        cardSmall:    user.cardSmall ?? undefined,
        cardLarge:    user.cardLarge ?? undefined,
        isDemo:       false,
      };

      const token = await createSession(session);

      const res = NextResponse.redirect(new URL('/dashboard', req.url));
      res.cookies.set('harshvlr_session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      });

      res.cookies.delete('mock_riot_id');
      return res;
    } catch (err) {
      console.error('Mock OAuth callback error:', err);
      return NextResponse.redirect(new URL('/login?error=mock_auth_failed', req.url));
    }
  }

  if (!code || !state) {
    return NextResponse.redirect(new URL('/login?error=missing_params', req.url));
  }

  // Validate state to prevent CSRF
  const expectedState = req.cookies.get('oauth_state')?.value;
  if (!expectedState || expectedState !== state) {
    return NextResponse.redirect(new URL('/login?error=state_mismatch', req.url));
  }

  const verifier = req.cookies.get('pkce_verifier')?.value;
  if (!verifier) {
    return NextResponse.redirect(new URL('/login?error=missing_verifier', req.url));
  }

  try {
    // Exchange code for tokens
    const tokens = await exchangeCodeForTokens(code, verifier);

    // Fetch Riot account identity
    const riotAccount = await fetchRiotAccount(tokens.access_token);

    // Encrypt tokens before storage
    const encryptedTokens = encrypt(JSON.stringify(tokens));

    // Upsert user in DB
    const user = await db.user.upsert({
      where: { puuid: riotAccount.puuid },
      update: {
        gameName: riotAccount.gameName,
        tagLine:  riotAccount.tagLine,
        encryptedTokens,
        updatedAt: new Date(),
      },
      create: {
        puuid: riotAccount.puuid,
        gameName: riotAccount.gameName,
        tagLine:  riotAccount.tagLine,
        region: 'na', // will be updated from Henrik API
        encryptedTokens,
      },
    });

    const session: UserSession = {
      userId:       user.id,
      puuid:        user.puuid,
      gameName:     user.gameName,
      tagLine:      user.tagLine,
      region:       user.region as any,
      accountLevel: user.accountLevel,
      cardSmall:    user.cardSmall ?? undefined,
      cardLarge:    user.cardLarge ?? undefined,
      isDemo:       false,
    };

    const token = await createSession(session);

    const res = NextResponse.redirect(new URL('/dashboard', req.url));
    res.cookies.set('harshvlr_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    // Clear PKCE cookies
    res.cookies.delete('pkce_verifier');
    res.cookies.delete('oauth_state');

    return res;
  } catch (err) {
    console.error('OAuth callback error:', err);
    return NextResponse.redirect(new URL('/login?error=auth_failed', req.url));
  }
}
