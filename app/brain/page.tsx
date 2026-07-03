import { PageHead, Stat, Pill } from '@/components/ui';
import { getMemories } from '@/lib/data';
import { timeAgo } from '@/lib/format';

export const dynamic = 'force-dynamic';

const KIND_TONE: Record<string, string> = { fact: 'blue', decision: 'teal', preference: 'violet', insight: 'green', context: 'amber', sop: 'dim' };

export default async function BrainPage() {
  const memories = await getMemories();
  const sorted = [...memories].sort((a, b) => b.importance - a.importance);

  return (
    <>
      <PageHead
        title="Unified Brain"
        sub="One shared memory every agent reads and writes — via MCP"
        right={<Pill tone="violet">pgvector-ready</Pill>}
      />

      <div className="grid cols-4 mb">
        <Stat k="Memories" v={memories.length} d="shared context" />
        <Stat k="Decisions" v={memories.filter((m) => m.kind === 'decision').length} d="locked in" />
        <Stat k="Insights" v={memories.filter((m) => m.kind === 'insight').length} d="learned" />
        <Stat k="Critical" v={memories.filter((m) => m.importance >= 4).length} d="importance ≥ 4" />
      </div>

      <div className="card card-pad mb">
        <div className="sm mut">
          The brain is exposed to the fleet as an <b>MCP server</b>. Any Claude Code or Hermes instance can <code className="chip">memory.search</code> for context and <code className="chip">memory.write</code> new facts, decisions, and insights — so every agent shares one growing understanding of the business instead of starting cold. Backed by Supabase + pgvector for semantic recall.
        </div>
      </div>

      <div className="stack">
        {sorted.map((m) => (
          <div className="card card-pad" key={m.id}>
            <div className="spread">
              <span className="row" style={{ gap: 8 }}>
                <Pill tone={KIND_TONE[m.kind]}>{m.kind}</Pill>
                <span className="row" style={{ gap: 2 }}>{Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} style={{ color: i < m.importance ? 'var(--amber)' : 'var(--line-2)', fontSize: 11 }}>★</span>
                ))}</span>
              </span>
              <span className="xs fnt mono">{m.source_agent ? `by ${m.source_agent}` : 'operator'} · {timeAgo(m.created_at)} ago</span>
            </div>
            <div style={{ marginTop: 6, fontSize: 14 }}>{m.content}</div>
            {m.tags && <div className="row" style={{ marginTop: 6, gap: 6 }}>{m.tags.map((t) => <code key={t} className="chip">#{t}</code>)}</div>}
          </div>
        ))}
      </div>
    </>
  );
}
