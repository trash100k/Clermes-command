'use client';

import { useEffect, useRef, useState } from 'react';
import { IMic } from '@/components/icons';

// Wispr-Flow-style dictation. Uses the browser SpeechRecognition API for live transcription,
// then (optionally) posts to /api/dictation/clean for an LLM cleanup pass that fixes grammar,
// punctuation and formatting. Falls back gracefully where the API is unavailable.
type SR = typeof window extends { SpeechRecognition: infer T } ? T : any;

export default function Dictation() {
  const [supported, setSupported] = useState(true);
  const [recording, setRecording] = useState(false);
  const [raw, setRaw] = useState('');
  const [cleaned, setCleaned] = useState('');
  const [cleaning, setCleaning] = useState(false);
  const recRef = useRef<any>(null);

  useEffect(() => {
    const W = window as any;
    const Rec = W.SpeechRecognition || W.webkitSpeechRecognition;
    if (!Rec) { setSupported(false); return; }
    const r = new Rec();
    r.continuous = true;
    r.interimResults = true;
    r.lang = 'en-US';
    r.onresult = (e: any) => {
      let t = '';
      for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
      setRaw(t);
    };
    r.onend = () => setRecording(false);
    recRef.current = r;
    return () => { try { r.stop(); } catch {} };
  }, []);

  function toggle() {
    const r = recRef.current;
    if (!r) return;
    if (recording) { r.stop(); setRecording(false); }
    else { setRaw(''); setCleaned(''); try { r.start(); setRecording(true); } catch {} }
  }

  async function clean() {
    if (!raw.trim()) return;
    setCleaning(true);
    try {
      const res = await fetch('/api/dictation/clean', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text: raw }),
      });
      const j = await res.json();
      setCleaned(j.cleaned || raw);
    } catch {
      // Local fallback: capitalize sentences + trim filler.
      const f = raw.replace(/\b(um|uh|like,)\b/gi, '').replace(/\s+/g, ' ').trim();
      setCleaned(f.charAt(0).toUpperCase() + f.slice(1) + (/[.!?]$/.test(f) ? '' : '.'));
    } finally {
      setCleaning(false);
    }
  }

  return (
    <div className="card">
      <div className="card-head">
        <span>Dictation</span>
        <span className="right"><button className={`mic-btn${recording ? ' rec' : ''}`} onClick={toggle} title="Toggle mic"><IMic /></button></span>
      </div>
      <div className="card-pad">
        {!supported && <div className="sm" style={{ color: 'var(--amber)' }}>This browser has no SpeechRecognition API — on the deployed hub, dictation streams via a Whisper/Deepgram endpoint instead. Try Chrome to demo locally.</div>}
        <label className="lbl">Raw transcript {recording && <span className="pill rose pulse xs"><span className="dot" />listening</span>}</label>
        <textarea className="input" value={raw} onChange={(e) => setRaw(e.target.value)} placeholder="Tap the mic and start talking…" style={{ minHeight: 90 }} />
        <div className="row" style={{ marginTop: 8, gap: 8 }}>
          <button className="btn primary" onClick={clean} disabled={cleaning || !raw.trim()}>{cleaning ? 'Cleaning…' : '✨ Clean up with AI'}</button>
          {cleaned && <button className="btn sm" onClick={() => navigator.clipboard?.writeText(cleaned)}>Copy</button>}
        </div>
        {cleaned && (
          <>
            <label className="lbl">Cleaned</label>
            <div className="card card-pad" style={{ background: 'var(--bg-2)', fontSize: 14 }}>{cleaned}</div>
          </>
        )}
      </div>
    </div>
  );
}
