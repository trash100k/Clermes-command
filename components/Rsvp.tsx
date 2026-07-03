'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

// RSVP speed reader (Spritz-style). Computes the Optimal Recognition Point per word and
// aligns it to a fixed pivot so the eye never moves. Works on any text passed in.
function orp(word: string): number {
  const n = word.length;
  if (n <= 1) return 0;
  if (n <= 5) return 1;
  if (n <= 9) return 2;
  return 3;
}

export default function Rsvp({ text, compact = false }: { text: string; compact?: boolean }) {
  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [wpm, setWpm] = useState(400);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!playing) return;
    if (i >= words.length - 1) { setPlaying(false); return; }
    const w = words[i];
    // Longer pause on punctuation and long words.
    let delay = 60000 / wpm;
    if (/[.,!?;:]$/.test(w)) delay *= 1.9;
    if (w.length > 8) delay *= 1.35;
    timer.current = setTimeout(() => setI((x) => x + 1), delay);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [playing, i, wpm, words]);

  const word = words[i] || '';
  const p = orp(word);
  const pre = word.slice(0, p);
  const piv = word.slice(p, p + 1);
  const post = word.slice(p + 1);
  const pct = words.length ? ((i + 1) / words.length) * 100 : 0;

  return (
    <div className="card">
      <div className="card-head">
        <span>RSVP Reader</span>
        <span className="right mono xs">{i + 1}/{words.length} · ~{Math.ceil((words.length - i) / wpm)}min left</span>
      </div>
      <div className="rsvp-stage" style={{ padding: compact ? '30px 16px' : undefined }}>
        <div className="rsvp-guides" />
        <div className="rsvp-word">
          <span className="pre">{pre}</span><span className="orp">{piv}</span><span className="post">{post}</span>
        </div>
      </div>
      <div style={{ padding: '0 16px' }}><div className="bar"><div style={{ width: `${pct}%` }} /></div></div>
      <div className="card-pad row" style={{ gap: 8, justifyContent: 'center' }}>
        <button className="btn sm" onClick={() => { setI(0); setPlaying(false); }}>⟲</button>
        <button className="btn sm" onClick={() => setI((x) => Math.max(0, x - 10))}>−10</button>
        <button className="btn primary" onClick={() => setPlaying((p) => !p)} style={{ minWidth: 90 }}>{playing ? '⏸ Pause' : '▶ Play'}</button>
        <button className="btn sm" onClick={() => setI((x) => Math.min(words.length - 1, x + 10))}>+10</button>
        <div className="row" style={{ gap: 6, marginLeft: 12 }}>
          <span className="xs fnt mono">{wpm} wpm</span>
          <input type="range" min={150} max={900} step={25} value={wpm} onChange={(e) => setWpm(Number(e.target.value))} />
        </div>
      </div>
    </div>
  );
}
