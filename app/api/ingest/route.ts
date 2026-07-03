import { NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Fleet ingestion endpoint. Claude Code hooks (via clermes-agentd) POST events here.
// Also upserts a heartbeat into cc_agents so the fleet view knows the machine is alive.
//
// Body: { agent_name, kind?, host?, type, title, body?, meta?, current_task?, model?, status? }
export async function POST(req: Request) {
  let payload: any;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid json' }, { status: 400 });
  }

  const token = req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') || payload.token;
  const expected = process.env.CLERMES_INGEST_TOKEN;
  if (expected && token !== expected) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }

  const agentName = String(payload.agent_name || 'unknown');
  const sb = getServerSupabase();
  if (!sb) {
    // Demo mode: accept and echo so the connect kit can be smoke-tested without a DB.
    return NextResponse.json({ ok: true, demo: true, received: { agent_name: agentName, type: payload.type } });
  }

  const nowIso = new Date().toISOString();

  // Upsert agent heartbeat.
  const { data: agentRow } = await sb
    .from('cc_agents')
    .upsert(
      {
        name: agentName,
        kind: payload.kind || 'claude-code',
        host: payload.host || 'unknown',
        status: payload.status || (payload.type === 'task_done' ? 'idle' : 'working'),
        current_task: payload.current_task ?? undefined,
        model: payload.model ?? undefined,
        last_seen: nowIso,
        session_meta: payload.session_meta ?? undefined,
      },
      { onConflict: 'name' }
    )
    .select('id')
    .maybeSingle();

  // Insert the event.
  if (payload.type) {
    await sb.from('cc_events').insert({
      agent_id: agentRow?.id ?? null,
      agent_name: agentName,
      type: payload.type,
      title: String(payload.title || payload.type),
      body: payload.body ?? null,
      meta: payload.meta ?? null,
    });
  }

  return NextResponse.json({ ok: true, agent_id: agentRow?.id ?? null });
}

export async function GET() {
  return NextResponse.json({ ok: true, service: 'clermes-ingest', hint: 'POST hook events here' });
}
