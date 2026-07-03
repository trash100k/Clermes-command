import Link from 'next/link';
import { PageHead, Stat, Pill } from '@/components/ui';
import { getDocs } from '@/lib/data';
import { timeAgo } from '@/lib/format';

export const dynamic = 'force-dynamic';

const KIND_TONE: Record<string, string> = { research: 'blue', sop: 'teal', note: 'dim', proposal: 'violet', transcript: 'amber', brief: 'green' };

export default async function ResearchPage() {
  const docs = await getDocs();
  return (
    <>
      <PageHead title="Research Vault" sub="Notion-style docs, SOPs & agent research — read any with RSVP" />

      <div className="grid cols-4 mb">
        <Stat k="Documents" v={docs.length} d="in the vault" />
        <Stat k="Research" v={docs.filter((d) => d.kind === 'research').length} d="memos" />
        <Stat k="SOPs" v={docs.filter((d) => d.kind === 'sop').length} d="playbooks" />
        <Stat k="Agent-authored" v={docs.filter((d) => d.source_agent).length} d="written by the fleet" />
      </div>

      <div className="stack">
        {docs.map((d) => (
          <Link href={`/research/${d.id}`} key={d.id} className="card card-pad" style={{ display: 'block' }}>
            <div className="spread">
              <span className="row" style={{ gap: 8 }}>
                <Pill tone={KIND_TONE[d.kind]}>{d.kind}</Pill>
                <span style={{ fontWeight: 700 }}>{d.title}</span>
              </span>
              <span className="xs fnt mono">{timeAgo(d.updated_at)} ago</span>
            </div>
            <div className="feed-text clip2" style={{ marginTop: 6 }}>{d.content}</div>
            <div className="row" style={{ marginTop: 8, gap: 6 }}>
              {(d.tags || []).map((t) => <code key={t} className="chip">#{t}</code>)}
              {d.source_agent && <span className="xs fnt mono" style={{ marginLeft: 'auto' }}>by {d.source_agent}</span>}
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
