import type { ReactNode } from 'react';

export function PageHead({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="topline">
      <h1>{title}</h1>
      {sub && <span className="sub">{sub}</span>}
      {right && <div className="right">{right}</div>}
    </div>
  );
}

export function Stat({ k, v, unit, d }: { k: string; v: ReactNode; unit?: string; d?: string }) {
  return (
    <div className="card stat">
      <div className="k">{k}</div>
      <div className="v num">{v}{unit && <span className="unit"> {unit}</span>}</div>
      {d && <div className="d">{d}</div>}
    </div>
  );
}

export function Pill({ tone = 'dim', pulse, children }: { tone?: string; pulse?: boolean; children: ReactNode }) {
  return <span className={`pill ${tone}${pulse ? ' pulse' : ''}`}><span className="dot" />{children}</span>;
}

export function Bar({ pct, color }: { pct: number; color?: string }) {
  return <div className="bar"><div style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: color }} /></div>;
}
