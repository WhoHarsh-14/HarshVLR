import type { Metadata } from 'next';
import { CoachClient } from './CoachClient';

export const metadata: Metadata = { title: 'AI Coach' };

export default function CoachPage() {
  return <CoachClient />;
}
