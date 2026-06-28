import type { Metadata } from 'next';
import { getSession } from '@/lib/auth/session';
import { DashboardClient } from './DashboardClient';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  const session = await getSession();
  return <DashboardClient session={session!} />;
}
