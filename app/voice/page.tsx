import { PageHead, Stat, Pill } from '@/components/ui';
import { getVoiceAgents, getVoiceCalls } from '@/lib/data';
import { timeAgo } from '@/lib/format';

export const dynamic = 'force-dynamic';

const ST_TONE: Record<string, string> = { live: 'green', testing: 'amber', draft: 'dim', paused: 'rose' };

function dur(s: number) { const m = Math.floor(s / 60); return `${m}m${String(s % 60).padStart(2, '0')}s`; }

export default async function VoicePage() {
  const [agents, calls] = await Promise.all([getVoiceAgents(), getVoiceCalls()]);
  const minutes = agents.reduce((s, a) => s + a.minutes_month, 0);

  return (
    <>
      <PageHead title="Voice Agents" sub="ElevenLabs-powered — build, provision, monitor, resell per client" right={<Pill tone="teal">ElevenLabs</Pill>} />

      <div className="grid cols-4 mb">
        <Stat k="Agents" v={agents.length} d={`${agents.filter((a) => a.status === 'live').length} live`} />
        <Stat k="Minutes / mo" v={minutes.toLocaleString()} d="billable usage" />
        <Stat k="Calls Logged" v={calls.length} d="recent" />
        <Stat k="Booked" v={calls.filter((c) => c.outcome?.includes('book') || c.outcome?.includes('appointment')).length} d="from voice" />
      </div>

      <div className="grid cols-2 mb">
        {agents.map((a) => (
          <div className="card" key={a.id}>
            <div className="card-head">
              <span className="row" style={{ gap: 8 }}>
                <Pill tone={ST_TONE[a.status]} pulse={a.status === 'live'}>{a.status}</Pill>
                <span>{a.name}</span>
              </span>
              <span className="right xs mono">{a.client}</span>
            </div>
            <div className="card-pad">
              <div className="row xs fnt mono mb" style={{ gap: 12 }}>
                <span>🎙 {a.voice_name}</span>
                {a.phone_number && <span>☎ {a.phone_number}</span>}
                <span>⏱ {a.minutes_month} min/mo</span>
              </div>
              <div className="sm mut clip2">{a.system_prompt}</div>
              {a.first_message && <div className="sm" style={{ marginTop: 8, padding: '7px 10px', background: 'var(--bg-2)', borderRadius: 6, borderLeft: '2px solid var(--accent)' }}>“{a.first_message}”</div>}
              <div className="row" style={{ marginTop: 8, gap: 6 }}>
                {(a.tools || []).map((t) => <code key={t} className="chip">{t}</code>)}
              </div>
              <div className="row" style={{ marginTop: 10, gap: 8 }}>
                <button className="btn sm primary">▶ Test call</button>
                <button className="btn sm">Edit prompt</button>
                {a.status === 'draft' && <button className="btn sm">Provision number</button>}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-head">Recent Calls</div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Agent</th><th>Caller</th><th>Duration</th><th>Outcome</th><th>When</th></tr></thead>
            <tbody>
              {calls.map((c) => {
                const agent = agents.find((a) => a.id === c.voice_agent_id);
                return (
                  <tr key={c.id}>
                    <td className="mono">{agent?.name || '—'}</td>
                    <td className="mono xs">{c.caller || '—'}</td>
                    <td className="mono num">{dur(c.duration_s)}</td>
                    <td><Pill tone={c.outcome?.includes('book') || c.outcome?.includes('appointment') ? 'green' : 'blue'}>{c.outcome?.replace(/_/g, ' ')}</Pill></td>
                    <td className="xs fnt mono">{timeAgo(c.created_at)} ago</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
