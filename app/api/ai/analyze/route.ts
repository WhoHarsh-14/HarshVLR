import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { db } from '@/lib/db/client';
import { ValorantAssets } from '@/lib/valorant-assets/client';

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { matchId } = body;

  if (!matchId) return NextResponse.json({ error: 'matchId required' }, { status: 400 });

  // Return cached report if exists (real mode only)
  if (!session.isDemo) {
    try {
      const existing = await db.aIReport.findUnique({
        where: { userId_matchId: { userId: session.userId, matchId } },
      });
      if (existing) return NextResponse.json({ data: existing.report });
    } catch { /* DB not configured */ }
  }

  // Demo mode or missing API key fallback
  if (session.isDemo || !process.env.GOOGLE_AI_API_KEY) {
    const { getDemoCoachReport } = await import('@/lib/ai/coach');
    const { generateDemoMatchDetails } = await import('@/lib/demo/matchDetails');
    const demoMatch = generateDemoMatchDetails(matchId);
    if (!demoMatch) return NextResponse.json({ error: 'Match not found' }, { status: 404 });
    
    const report = getDemoCoachReport(demoMatch, session.puuid);
    return NextResponse.json({ data: report });
  }

  try {
    // Fetch real match data
    const matchRes = await fetch(`https://api.henrikdev.xyz/valorant/v2/match/${matchId}`, {
      headers: { Authorization: process.env.HENRIK_API_KEY ?? '' },
    });
    if (!matchRes.ok) throw new Error('Could not fetch match data');
    const matchJson = await matchRes.json();

    // Map to frontend structure using the shared mapToMatchDetail
    const agents = await ValorantAssets.agents();
    const { mapToMatchDetail } = await import('@/app/api/valorant/matches/[matchId]/route');
    const mappedMatch = mapToMatchDetail(session, matchJson.data, agents);

    const { analyzeMatch } = await import('@/lib/ai/coach');
    const report = await analyzeMatch(mappedMatch, session.puuid);

    // Cache in DB
    try {
      await db.aIReport.upsert({
        where: { userId_matchId: { userId: session.userId, matchId } },
        update: { report: report as any },
        create: { userId: session.userId, matchId, report: report as any },
      });
    } catch { /* DB cache fail - proceed */ }

    return NextResponse.json({ data: report });
  } catch (err: any) {
    console.error('AI coach error:', err);
    // Fallback to a dynamically compiled demo report for this match structure
    try {
      const { getDemoCoachReport } = await import('@/lib/ai/coach');
      const { generateDemoMatchDetails } = await import('@/lib/demo/matchDetails');
      const demoMatch = generateDemoMatchDetails(matchId) || {
        matchId,
        players: [],
        teams: { blue: { won: false, roundsWon: 0 }, red: { won: false, roundsWon: 0 } },
        map: { displayName: 'Ascent' },
        mode: 'Competitive',
        duration: 2400,
        metadata: { rounds_played: 24 },
        rounds: [],
      };
      const fallback = getDemoCoachReport(demoMatch as any, session.puuid);
      return NextResponse.json({ data: fallback });
    } catch {
      return NextResponse.json({ error: 'Failed to generate coaching report' }, { status: 500 });
    }
  }
}
