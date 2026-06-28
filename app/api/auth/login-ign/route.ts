import { NextRequest, NextResponse } from 'next/server';
import { getAccount } from '@/lib/henrik/client';
import { createSession, setSessionCookie } from '@/lib/auth/session';
import { db } from '@/lib/db/client';

export async function POST(req: NextRequest) {
  try {
    const { gameName, tagLine, region } = await req.json();

    if (!gameName || !tagLine || !region) {
      return NextResponse.json(
        { error: 'Game Name, Tagline, and Region are required.' },
        { status: 400 }
      );
    }

    // Fetch the account using the Henrik Unofficial API
    let accountData;
    try {
      accountData = await getAccount(gameName, tagLine);
      if (!accountData || !accountData.puuid) {
        return NextResponse.json(
          { error: 'Riot ID not found. Verify your spelling and tagline.' },
          { status: 404 }
        );
      }
    } catch (err: any) {
      console.error('Henrik Account Fetch Error:', err);
      return NextResponse.json(
        { error: 'Riot ID not found. Make sure your name and tagline are correct.' },
        { status: 404 }
      );
    }

    // Save/Upsert the user in database
    const dbUser = await db.user.upsert({
      where: { puuid: accountData.puuid },
      update: {
        gameName: accountData.name,
        tagLine: accountData.tag,
        region: region.toLowerCase(),
        accountLevel: accountData.account_level ?? 1,
        cardSmall: accountData.card?.small ?? null,
        cardLarge: accountData.card?.large ?? null,
        isDemo: false,
      },
      create: {
        puuid: accountData.puuid,
        gameName: accountData.name,
        tagLine: accountData.tag,
        region: region.toLowerCase(),
        accountLevel: accountData.account_level ?? 1,
        cardSmall: accountData.card?.small ?? null,
        cardLarge: accountData.card?.large ?? null,
        isDemo: false,
      },
    });

    // Create session token
    const token = await createSession({
      userId: dbUser.id,
      puuid: dbUser.puuid,
      gameName: dbUser.gameName,
      tagLine: dbUser.tagLine,
      region: dbUser.region as any,
      accountLevel: dbUser.accountLevel,
      cardSmall: dbUser.cardSmall ?? undefined,
      cardLarge: dbUser.cardLarge ?? undefined,
      isDemo: false,
    });

    // Set the cookie
    await setSessionCookie(token);

    return NextResponse.json({ success: true, user: dbUser });
  } catch (err: any) {
    console.error('Login dynamic error:', err);
    return NextResponse.json(
      { error: err.message ?? 'An unexpected error occurred during login.' },
      { status: 500 }
    );
  }
}
