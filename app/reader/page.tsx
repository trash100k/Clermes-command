'use client';

import { useState } from 'react';
import { PageHead } from '@/components/ui';
import Rsvp from '@/components/Rsvp';

const SAMPLE = `Paste any text here — a research memo, an email thread, a transcript, a proposal — and hit Load to speed-read it. RSVP shows one word at a time at a fixed focal point, so your eyes stay still and you skip the sub-vocalization that slows normal reading. Most people comfortably read at four hundred to six hundred words per minute this way, roughly double silent reading, with full comprehension after a little practice. Every document in the Research Vault has this reader built in on its detail page.`;

export default function ReaderPage() {
  const [text, setText] = useState(SAMPLE);
  const [active, setActive] = useState(SAMPLE);

  return (
    <>
      <PageHead title="RSVP Reader" sub="Speed-read anything — Spritz-style, fixed focal point" />
      <div className="grid" style={{ gridTemplateColumns: '1fr 1.2fr', alignItems: 'start' }}>
        <div className="card card-pad">
          <label className="lbl">Paste text</label>
          <textarea className="input" style={{ minHeight: 260 }} value={text} onChange={(e) => setText(e.target.value)} />
          <div className="row" style={{ marginTop: 10, gap: 8 }}>
            <button className="btn primary" onClick={() => setActive(text)}>Load into reader →</button>
            <span className="xs fnt mono" style={{ alignSelf: 'center' }}>{text.split(/\s+/).filter(Boolean).length} words</span>
          </div>
        </div>
        <Rsvp text={active} key={active} />
      </div>
    </>
  );
}
