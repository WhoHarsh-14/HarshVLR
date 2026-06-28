import type { Metadata } from 'next';
import { MatchesClient } from './MatchesClient';

export const metadata: Metadata = { title: 'Match History' };

export default function MatchesPage() {
  return <MatchesClient />;
}
