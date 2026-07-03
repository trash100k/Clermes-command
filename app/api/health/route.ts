import { NextResponse } from 'next/server';
import { isLive } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'clermes-command',
    mode: isLive() ? 'live' : 'demo',
    time: new Date().toISOString(),
  });
}
