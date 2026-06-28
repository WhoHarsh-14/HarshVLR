import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { db } from '@/lib/db/client';

// Realistic mock notifications for demo mode
const DEMO_NOTIFICATIONS = [
  {
    id: 'demo-notif-1',
    type: 'SKIN_FOUND',
    title: 'Wishlist Skin Found!',
    message: 'Forsaken Phantom is available in your daily store today!',
    read: false,
    createdAt: new Date(Date.now() - 30 * 60000).toISOString(), // 30 mins ago
  },
  {
    id: 'demo-notif-2',
    type: 'RANK_UP',
    title: 'Rank Promotion!',
    message: 'Congratulations! You promoted to Immortal 1.',
    read: false,
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(), // 2 hours ago
  },
  {
    id: 'demo-notif-3',
    type: 'STORE_RESET',
    title: 'Store Refreshed',
    message: 'Your daily store has reset. Check out your new offers!',
    read: true,
    createdAt: new Date(Date.now() - 10 * 3600000).toISOString(), // 10 hours ago
  },
];

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (session.isDemo) {
    return NextResponse.json({ data: DEMO_NOTIFICATIONS });
  }

  try {
    const notifications = await db.notification.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    return NextResponse.json({ data: notifications });
  } catch (err: any) {
    console.error('Notifications fetch error:', err);
    return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { id, readAll } = await req.json();

    if (session.isDemo) {
      // In demo mode, just respond success
      return NextResponse.json({ success: true });
    }

    if (readAll) {
      await db.notification.updateMany({
        where: { userId: session.userId, read: false },
        data: { read: true },
      });
    } else if (id) {
      await db.notification.update({
        where: { id },
        data: { read: true },
      });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('Notification update error:', err);
    return NextResponse.json({ error: 'Failed to update notifications' }, { status: 500 });
  }
}
