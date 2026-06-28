import type { Metadata } from 'next';
import { getSession } from '@/lib/auth/session';
import { MatchDetailClient } from './MatchDetailClient';

export const metadata: Metadata = { title: 'Match Details' };

interface PageProps {
  params: { matchId: string };
}

export default async function MatchDetailPage({ params }: PageProps) {
  const { matchId } = await params;
  const session = await getSession();

  return <MatchDetailClient matchId={matchId} session={session!} />;
}
