import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { DEMO_LIVE_MATCH } from '@/lib/demo/data';

export async function GET(_req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (session.isDemo) {
    // 50% chance of demo showing live match
    const inGame = Math.random() > 0.5;
    return NextResponse.json({ data: inGame ? DEMO_LIVE_MATCH : null });
  }

  try {
    const res = await fetch(
      `https://api.henrikdev.xyz/valorant/v1/by-puuid/pregame/${session.puuid}`,
      { headers: { Authorization: process.env.HENRIK_API_KEY ?? '' }, cache: 'no-store' }
    );

    if (res.status === 404) return NextResponse.json({ data: null }); // Not in game
    if (!res.ok) throw new Error(`Live match: ${res.status}`);

    const json = await res.json();
    return NextResponse.json({ data: json.data });
  } catch (err: any) {
    return NextResponse.json({ data: null });
  }
}
