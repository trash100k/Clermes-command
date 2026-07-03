import { PageHead, Stat, Pill } from '@/components/ui';
import { getWorkflows } from '@/lib/data';
import { timeAgo } from '@/lib/format';

export const dynamic = 'force-dynamic';

const ENGINE_TONE: Record<string, string> = { n8n: 'teal', cron: 'blue', 'edge-function': 'violet', agent: 'amber' };

export default async function AutomationPage() {
  const workflows = await getWorkflows();
  const runs = workflows.reduce((s, w) => s + w.runs_24h, 0);
  const fails = workflows.reduce((s, w) => s + w.fails_24h, 0);

  return (
    <>
      <PageHead title="Automation" sub="n8n workflows, edge functions & agent jobs — one control panel" />

      <div className="grid cols-4 mb">
        <Stat k="Workflows" v={workflows.length} d={`${workflows.filter((w) => w.status === 'active').length} active`} />
        <Stat k="Runs (24h)" v={runs.toLocaleString()} d="executions" />
        <Stat k="Failures (24h)" v={fails} d={fails ? 'investigate' : 'clean'} />
        <Stat k="Reliability" v={runs ? `${(100 - (fails / runs) * 100).toFixed(1)}%` : '—'} d="success rate" />
      </div>

      <div className="card">
        <div className="card-head">Workflows <span className="right">create via n8n MCP or agent</span></div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Name</th><th>Engine</th><th>Purpose</th><th>Status</th><th>Runs 24h</th><th>Fails</th><th>Last Run</th></tr></thead>
            <tbody>
              {workflows.map((w) => (
                <tr key={w.id}>
                  <td style={{ fontWeight: 600 }}>{w.name}{w.external_id && <div className="xs fnt mono">{w.external_id}</div>}</td>
                  <td><Pill tone={ENGINE_TONE[w.engine]}>{w.engine}</Pill></td>
                  <td className="sm mut clip2" style={{ maxWidth: 260 }}>{w.purpose}</td>
                  <td><Pill tone={w.status === 'active' ? 'green' : w.status === 'error' ? 'rose' : 'dim'} pulse={w.status === 'active'}>{w.status}</Pill></td>
                  <td className="mono num">{w.runs_24h}</td>
                  <td className="mono num" style={{ color: w.fails_24h ? 'var(--rose)' : 'inherit' }}>{w.fails_24h}</td>
                  <td className="xs fnt mono">{w.last_run ? `${timeAgo(w.last_run)} ago` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card mt card-pad">
        <div className="row" style={{ gap: 8 }}>
          <Pill tone="teal">n8n</Pill>
          <span className="sm mut">Connected via MCP. Agents can create, activate, and monitor workflows directly — the hub mirrors every execution here and flags failures on Mission Control.</span>
        </div>
      </div>
    </>
  );
}
