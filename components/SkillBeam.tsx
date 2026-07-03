'use client';

import { useState } from 'react';
import { Pill } from '@/components/ui';
import type { SkillRecord } from '@/lib/types';

// "Skill Beam" — push a skill/MCP/hook to selected fleet instances. Writes an install_skill
// command per target via /api/commands; agentd applies it on the next session.
export default function SkillBeam({ skills, agents }: { skills: SkillRecord[]; agents: { name: string }[] }) {
  const [selected, setSelected] = useState<string | null>(skills[0]?.id ?? null);
  const [targets, setTargets] = useState<Set<string>>(new Set());
  const [beamed, setBeamed] = useState<string | null>(null);

  const skill = skills.find((s) => s.id === selected);

  function toggle(name: string) {
    setTargets((prev) => {
      const n = new Set(prev);
      n.has(name) ? n.delete(name) : n.add(name);
      return n;
    });
  }

  async function beam() {
    if (!skill || targets.size === 0) return;
    const list = [...targets];
    await Promise.all(list.map((t) =>
      fetch('/api/commands', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ agent_name: t, kind: 'install_skill', payload: skill.install_cmd || skill.name }),
      }).catch(() => {})
    ));
    setBeamed(`Beamed “${skill.name}” to ${list.join(', ')}`);
    setTimeout(() => setBeamed(null), 5000);
  }

  return (
    <div className="grid" style={{ gridTemplateColumns: '1fr 320px', alignItems: 'start' }}>
      <div className="stack">
        {skills.map((s) => (
          <div key={s.id} className={`card card-pad`} style={{ cursor: 'pointer', borderColor: s.id === selected ? 'var(--accent)' : undefined }} onClick={() => setSelected(s.id)}>
            <div className="spread">
              <span className="row" style={{ gap: 8 }}>
                <Pill tone={s.kind === 'skill' ? 'teal' : s.kind === 'mcp-server' ? 'violet' : s.kind === 'hook' ? 'amber' : 'blue'}>{s.kind}</Pill>
                <span style={{ fontWeight: 700 }}>{s.name}</span>
              </span>
              <span className="xs fnt mono">{(s.installed_on || []).length} installed</span>
            </div>
            {s.description && <div className="feed-text" style={{ marginTop: 5 }}>{s.description}</div>}
            {s.install_cmd && <code className="chip" style={{ marginTop: 8, display: 'inline-block' }}>{s.install_cmd}</code>}
            <div className="row" style={{ marginTop: 8, gap: 6 }}>
              {(s.installed_on || []).map((a) => <span key={a} className="pill dim xs">{a}</span>)}
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ position: 'sticky', top: 16 }}>
        <div className="card-head">Beam to Fleet</div>
        <div className="card-pad">
          <div className="sm mut mb">{skill ? <>Pushing <b>{skill.name}</b></> : 'Select a skill'}</div>
          <label className="lbl">Targets</label>
          <div className="stack" style={{ gap: 5 }}>
            <button className="btn sm" onClick={() => setTargets(new Set(agents.map((a) => a.name)))}>Select all</button>
            {agents.map((a) => (
              <label key={a.name} className="row sm" style={{ gap: 8, cursor: 'pointer', padding: '3px 0' }}>
                <input type="checkbox" checked={targets.has(a.name)} onChange={() => toggle(a.name)} />
                <span className="mono">{a.name}</span>
              </label>
            ))}
          </div>
          <button className="btn primary" style={{ width: '100%', marginTop: 12, justifyContent: 'center' }} onClick={beam} disabled={!skill || targets.size === 0}>
            ⚡ Beam to {targets.size || 0} instance{targets.size === 1 ? '' : 's'}
          </button>
          {beamed && <div className="xs" style={{ color: 'var(--accent)', marginTop: 8 }}>✓ {beamed}</div>}
        </div>
      </div>
    </div>
  );
}
