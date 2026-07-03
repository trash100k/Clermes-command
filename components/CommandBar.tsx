'use client';

import { useState } from 'react';

// Dispatches a command to an agent (or broadcast). Writes to cc_commands via /api/commands
// when live; in demo mode it just shows an optimistic confirmation.
export default function CommandBar({ agents }: { agents: { name: string }[] }) {
  const [target, setTarget] = useState('*');
  const [kind, setKind] = useState('prompt');
  const [payload, setPayload] = useState('');
  const [sent, setSent] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function dispatch() {
    if (!payload.trim()) return;
    setBusy(true);
    try {
      const res = await fetch('/api/commands', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ agent_name: target, kind, payload }),
      });
      const j = await res.json().catch(() => ({}));
      setSent(j.demo ? `Queued (demo): "${payload.slice(0, 40)}" → ${target}` : `Dispatched to ${target}`);
      setPayload('');
    } catch {
      setSent('Queued locally (offline)');
    } finally {
      setBusy(false);
      setTimeout(() => setSent(null), 4000);
    }
  }

  return (
    <div className="card card-pad">
      <div className="row" style={{ gap: 8 }}>
        <select className="input" style={{ width: 150 }} value={target} onChange={(e) => setTarget(e.target.value)}>
          <option value="*">★ Broadcast (all)</option>
          {agents.map((a) => <option key={a.name} value={a.name}>{a.name}</option>)}
        </select>
        <select className="input" style={{ width: 150 }} value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="prompt">Inject prompt</option>
          <option value="run">Run command</option>
          <option value="install_skill">Install skill</option>
          <option value="git_pull">Git pull</option>
          <option value="restart">Restart</option>
        </select>
        <input
          className="input"
          placeholder={kind === 'prompt' ? 'Type a prompt to inject into the session…' : 'Payload…'}
          value={payload}
          onChange={(e) => setPayload(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && dispatch()}
        />
        <button className="btn primary" onClick={dispatch} disabled={busy}>{busy ? '…' : 'Dispatch'}</button>
      </div>
      {sent && <div className="xs" style={{ color: 'var(--accent)', marginTop: 8 }}>✓ {sent}</div>}
    </div>
  );
}
