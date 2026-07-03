import { PageHead, Pill } from '@/components/ui';
import Dictation from '@/components/Dictation';

export const dynamic = 'force-dynamic';

const INSTALL = `# On any machine (Chromebook terminal, VPS, wherever Claude Code runs):
export CLERMES_HUB_URL="https://<your-hub>.vercel.app"
export CLERMES_AGENT_TOKEN="<token from hub settings>"
export CLERMES_AGENT_NAME="vps-hetzner-01"   # unique per machine

curl -fsSL "$CLERMES_HUB_URL/connect/install.sh" | bash`;

const HOOK_EXAMPLE = `// .claude/settings.json (installed by the kit) — every hook streams to the hub
{
  "hooks": {
    "SessionStart":  [{ "hooks": [{ "type": "command", "command": "clermes-report session_start" }] }],
    "PostToolUse":   [{ "hooks": [{ "type": "command", "command": "clermes-report tool_use" }] }],
    "Stop":          [{ "hooks": [{ "type": "command", "command": "clermes-report task_done --chat" }] }],
    "Notification":  [{ "hooks": [{ "type": "command", "command": "clermes-report message" }] }]
  }
}`;

export default function ConnectPage() {
  return (
    <>
      <PageHead title="Connect Kit" sub="Enroll any Claude Code / Hermes machine into the fleet" right={<Pill tone="teal">one-liner install</Pill>} />

      <div className="grid" style={{ gridTemplateColumns: '1.3fr 1fr', alignItems: 'start' }}>
        <div className="stack">
          <div className="card">
            <div className="card-head">1 · Install the agent daemon</div>
            <div className="card-pad">
              <div className="sm mut mb">Run this on each machine. It installs <code className="chip">clermes-agentd</code> + a Claude Code hook pack. No servers to operate — everything flows through your hub's Supabase.</div>
              <pre className="card card-pad" style={{ background: 'var(--bg-2)', overflowX: 'auto', fontFamily: 'var(--mono)', fontSize: 12, lineHeight: 1.7 }}>{INSTALL}</pre>
            </div>
          </div>

          <div className="card">
            <div className="card-head">2 · How it streams</div>
            <div className="card-pad">
              <div className="sm mut mb">The kit wires Claude Code hooks to POST every event to <code className="chip">/api/ingest</code>. The daemon also subscribes to your command queue and injects prompts back into the session (tmux send-keys or Agent SDK streaming input).</div>
              <pre className="card card-pad" style={{ background: 'var(--bg-2)', overflowX: 'auto', fontFamily: 'var(--mono)', fontSize: 12, lineHeight: 1.7 }}>{HOOK_EXAMPLE}</pre>
            </div>
          </div>

          <div className="card card-pad">
            <div className="row" style={{ gap: 8 }}><Pill tone="violet">architecture</Pill><b>Supabase-native fleet broker</b></div>
            <div className="sm mut" style={{ marginTop: 6 }}>
              Hooks → <code className="chip">/api/ingest</code> (Edge) → <code className="chip">cc_events</code> table → Supabase Realtime → this dashboard. Commands go the other way: dashboard → <code className="chip">cc_commands</code> → daemon poll/subscribe → injected into the session. Because the transport is Supabase, the hub itself is stateless and deploys cleanly on Vercel — no long-lived websocket server to babysit.
            </div>
          </div>
        </div>

        <div className="stack">
          <Dictation />
          <div className="card card-pad">
            <div className="row" style={{ gap: 8 }}><Pill tone="amber">tip</Pill><b>Browser sessions too</b></div>
            <div className="sm mut" style={{ marginTop: 6 }}>For claude.ai / Claude Code on the web, the hub can spawn and mirror sessions via the Agent SDK — no daemon needed. Enroll those from Settings once your token is set.</div>
          </div>
        </div>
      </div>
    </>
  );
}
