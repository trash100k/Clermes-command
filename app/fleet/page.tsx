import { PageHead, Stat, Pill } from '@/components/ui';
import LiveFeed from '@/components/LiveFeed';
import CommandBar from '@/components/CommandBar';
import { getAgents, getEvents, getCommands } from '@/lib/data';
import { timeAgo, STATUS_CLASS } from '@/lib/format';

export const dynamic = 'force-dynamic';

const KIND_TONE: Record<string, string> = {
  'claude-code': 'teal', hermes: 'violet', browser: 'blue', voice: 'amber', n8n: 'green', other: 'dim',
};

export default async function FleetPage() {
  const [agents, events, commands] = await Promise.all([getAgents(), getEvents(80), getCommands()]);
  const online = agents.filter((a) => a.status === 'online' || a.status === 'working').length;
  const errored = agents.filter((a) => a.status === 'error').length;

  return (
    <>
      <PageHead
        title="Agent Fleet"
        sub="Every Claude Code, Hermes, browser & voice instance — one wall"
        right={<Pill tone="green" pulse>{online} active</Pill>}
      />

      <div className="grid cols-4 mb">
        <Stat k="Total Nodes" v={agents.length} d="enrolled machines" />
        <Stat k="Active" v={online} d="online or working" />
        <Stat k="Errored" v={errored} d={errored ? 'needs attention' : 'none'} />
        <Stat k="Queued Cmds" v={commands.filter((c) => c.status === 'queued' || c.status === 'delivered').length} d="pending delivery" />
      </div>

      <CommandBar agents={agents.map((a) => ({ name: a.name }))} />

      <div className="grid mt-lg" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="stack">
          <div className="card">
            <div className="card-head">Instances</div>
            <div className="feed">
              {agents.map((a) => (
                <div key={a.id} className="feed-item">
                  <div className="feed-rail"><span className="feed-dot" style={{ background: `var(--${STATUS_CLASS[a.status] === 'dim' ? 'text-faint' : STATUS_CLASS[a.status] === 'teal' ? 'accent' : STATUS_CLASS[a.status]})` }} /></div>
                  <div className="feed-body">
                    <div className="spread">
                      <span className="row" style={{ gap: 7 }}>
                        <span className="mono" style={{ fontWeight: 700 }}>{a.name}</span>
                        <Pill tone={KIND_TONE[a.kind]}>{a.kind}</Pill>
                        <Pill tone={STATUS_CLASS[a.status]} pulse={a.status === 'working'}>{a.status}</Pill>
                      </span>
                      <span className="xs fnt mono">{timeAgo(a.last_seen)} ago</span>
                    </div>
                    {a.current_task && <div className="feed-text" style={{ marginTop: 3 }}>{a.current_task}</div>}
                    <div className="row xs fnt mono" style={{ marginTop: 3, gap: 10 }}>
                      <span>◈ {a.host}</span>
                      {a.model && <span>⚙ {a.model}</span>}
                      {a.session_meta?.branch ? <span>⑂ {String(a.session_meta.branch)}</span> : null}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-head">Command Queue</div>
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Target</th><th>Kind</th><th>Payload</th><th>Status</th></tr></thead>
                <tbody>
                  {commands.map((c) => (
                    <tr key={c.id}>
                      <td className="mono">{c.agent_name}</td>
                      <td className="mono xs">{c.kind}</td>
                      <td className="clip2" style={{ maxWidth: 220 }}>{c.payload}</td>
                      <td><Pill tone={c.status === 'done' ? 'green' : c.status === 'failed' ? 'rose' : c.status === 'queued' ? 'amber' : 'blue'}>{c.status}</Pill></td>
                    </tr>
                  ))}
                  {commands.length === 0 && <tr><td colSpan={4} className="empty">No commands dispatched yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <LiveFeed initial={events} />
      </div>
    </>
  );
}
