import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// LLM cleanup for dictation (Wispr-Flow trick: raw ASR → context-aware rewrite).
// Uses the Anthropic API when ANTHROPIC_API_KEY is set; otherwise a deterministic local
// cleanup so the feature works with zero config.

function localClean(text: string): string {
  let t = text.replace(/\b(um+|uh+|er+|like,|you know,|i mean,)\b/gi, '');
  t = t.replace(/\s+/g, ' ').replace(/\s+([.,!?;:])/g, '$1').trim();
  // Capitalize sentence starts.
  t = t.replace(/(^|[.!?]\s+)([a-z])/g, (_, p, c) => p + c.toUpperCase());
  if (t && !/[.!?]$/.test(t)) t += '.';
  return t;
}

export async function POST(req: Request) {
  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ cleaned: '' }, { status: 400 }); }
  const text = String(body.text || '');
  if (!text.trim()) return NextResponse.json({ cleaned: '' });

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return NextResponse.json({ cleaned: localClean(text), model: 'local' });

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1024,
        system: 'You clean up dictated speech-to-text. Fix grammar, punctuation, capitalization, and remove filler words (um, uh, like). Preserve the speaker\'s meaning and voice. Output ONLY the cleaned text, no preamble.',
        messages: [{ role: 'user', content: text }],
      }),
    });
    const j = await res.json();
    const cleaned = j?.content?.[0]?.text?.trim();
    return NextResponse.json({ cleaned: cleaned || localClean(text), model: cleaned ? 'claude-haiku-4-5' : 'local' });
  } catch {
    return NextResponse.json({ cleaned: localClean(text), model: 'local-fallback' });
  }
}
