import { NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Command queue. The dashboard POSTs commands here; agentd on each machine long-polls GET
// (?agent=name) to pick up queued work and reports results back via PATCH.

export async function POST(req: Request) {
  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }

  const row = {
    agent_name: String(body.agent_name || '*'),
    kind: String(body.kind || 'prompt'),
    payload: String(body.payload || ''),
    status: 'queued' as const,
  };

  const sb = getServerSupabase();
  if (!sb) return NextResponse.json({ ok: true, demo: true, command: row });

  const { data, error } = await sb.from('cc_commands').insert(row).select('*').maybeSingle();
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, command: data });
}

// agentd polls: GET /api/commands?agent=vps-01 → returns queued commands for it (+ broadcasts),
// marking them delivered.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const agent = url.searchParams.get('agent');
  const sb = getServerSupabase();
  if (!sb) return NextResponse.json({ ok: true, demo: true, commands: [] });
  if (!agent) return NextResponse.json({ ok: false, error: 'agent param required' }, { status: 400 });

  const { data } = await sb
    .from('cc_commands')
    .select('*')
    .in('agent_name', [agent, '*'])
    .eq('status', 'queued')
    .order('created_at', { ascending: true });

  const ids = (data || []).map((c: any) => c.id);
  if (ids.length) {
    await sb.from('cc_commands').update({ status: 'delivered', delivered_at: new Date().toISOString() }).in('id', ids);
  }
  return NextResponse.json({ ok: true, commands: data || [] });
}

// agentd reports completion: PATCH { id, status, result }
export async function PATCH(req: Request) {
  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const sb = getServerSupabase();
  if (!sb) return NextResponse.json({ ok: true, demo: true });
  await sb.from('cc_commands').update({
    status: body.status || 'done',
    result: body.result ?? null,
    completed_at: new Date().toISOString(),
  }).eq('id', body.id);
  return NextResponse.json({ ok: true });
}
