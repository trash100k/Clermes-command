'use client';

import { useEffect, useRef, useState } from 'react';
import { getBrowserSupabase } from '@/lib/supabase';
import { timeAgo, EVENT_COLOR } from '@/lib/format';
import type { AgentEvent } from '@/lib/types';

// Simulated stream used in demo mode (no Supabase) so the feed visibly breathes.
const SIM: Omit<AgentEvent, 'id' | 'created_at'>[] = [
  { agent_id: 'a2', agent_name: 'scout', type: 'tool_use', title: 'nimble_search: next lead page', body: 'Collecting Tampa metro trades — page advanced, 6 new rows.', meta: null },
  { agent_id: 'a1', agent_name: 'forge', type: 'thought', title: 'Deciding realtime transport', body: 'Supabase postgres_changes over the events table beats a bespoke WS server for a Vercel host — no long-lived process to babysit.', meta: null },
  { agent_id: 'a3', agent_name: 'hermes-1', type: 'message', title: 'Inbox: new reply classified', body: 'Positive intent from a roofing lead — drafted a pricing reply, queued for review.', meta: null },
  { agent_id: 'a6', agent_name: 'concierge', type: 'heartbeat', title: 'Voice agent healthy', body: 'Brightside line idle, 0 dropped calls last hour.', meta: null },
  { agent_id: 'a1', agent_name: 'forge', type: 'tool_use', title: 'Edit: components/LiveFeed.tsx', body: 'Wired the realtime subscription + demo simulator fallback.', meta: null },
  { agent_id: 'a2', agent_name: 'scout', type: 'thought', title: 'Dedupe check', body: 'Two "Coastal Air" rows — same domain, merging and keeping the higher-review record.', meta: null },
  { agent_id: 'a5', agent_name: 'hermes-2', type: 'task_done', title: 'Enrichment batch cleared', body: 'Backoff finished, drained 88-item queue, owner names on 71%.', meta: null },
  { agent_id: 'a1', agent_name: 'forge', type: 'commit', title: 'feat: RSVP reader + dictation', body: '+264 −7 · reader mode and mic button ready.', meta: null },
];

export default function LiveFeed({ initial, compact = false }: { initial: AgentEvent[]; compact?: boolean }) {
  const [events, setEvents] = useState<AgentEvent[]>(initial);
  const [freshId, setFreshId] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const simIdx = useRef(0);

  useEffect(() => {
    const sb = getBrowserSupabase();
    if (sb) {
      setLive(true);
      const ch = sb
        .channel('cc_events_stream')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'cc_events' }, (payload) => {
          const row = payload.new as AgentEvent;
          setEvents((prev) => [row, ...prev].slice(0, 120));
          setFreshId(row.id);
        })
        .subscribe();
      return () => { sb.removeChannel(ch); };
    }
    // Demo simulator: append a synthetic event on an interval.
    const t = setInterval(() => {
      const tmpl = SIM[simIdx.current % SIM.length];
      simIdx.current += 1;
      const ev: AgentEvent = { ...tmpl, id: `sim-${Date.now()}`, created_at: new Date().toISOString() };
      setEvents((prev) => [ev, ...prev].slice(0, 120));
      setFreshId(ev.id);
    }, 4200);
    return () => clearInterval(t);
  }, []);

  const shown = compact ? events.slice(0, 8) : events;

  return (
    <div className="card">
      <div className="card-head">
        <span>Stream of Consciousness</span>
        <span className="right row" style={{ gap: 6 }}>
          <span className={`pill ${live ? 'green' : 'teal'} pulse`}><span className="dot" />{live ? 'realtime' : 'demo stream'}</span>
        </span>
      </div>
      <div className="feed">
        {shown.map((e) => (
          <div key={e.id} className={`feed-item${e.id === freshId ? ' fresh' : ''}`}>
            <div className="feed-rail">
              <span className="feed-dot" style={{ background: EVENT_COLOR[e.type] || 'var(--text-faint)' }} />
            </div>
            <div className="feed-body">
              <div className="feed-meta">
                <span className="feed-agent">{e.agent_name}</span>
                <span className="feed-type">{e.type.replace('_', ' ')}</span>
                <span className="feed-time">{timeAgo(e.created_at)}</span>
              </div>
              <div className="feed-title">{e.title}</div>
              {e.body && <div className="feed-text">{e.body}</div>}
            </div>
          </div>
        ))}
        {shown.length === 0 && <div className="empty">No agent activity yet. Install the Connect Kit on a machine to start the stream.</div>}
      </div>
    </div>
  );
}
