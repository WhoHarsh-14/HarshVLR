import { NextRequest, NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/auth/session';

export async function POST(_req: NextRequest) {
  const res = NextResponse.json({ success: true });
  res.cookies.delete('harshvlr_session');
  return res;
}
