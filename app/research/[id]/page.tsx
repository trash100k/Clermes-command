import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHead, Pill } from '@/components/ui';
import Rsvp from '@/components/Rsvp';
import { getDoc } from '@/lib/data';
import { timeAgo } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function DocPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const doc = await getDoc(id);
  if (!doc) notFound();

  return (
    <>
      <PageHead
        title={doc.title}
        right={<Link href="/research" className="btn sm">← Vault</Link>}
      />
      <div className="row mb" style={{ gap: 8 }}>
        <Pill tone="blue">{doc.kind}</Pill>
        {doc.source_agent && <span className="xs fnt mono">by {doc.source_agent}</span>}
        <span className="xs fnt mono">updated {timeAgo(doc.updated_at)} ago</span>
        {(doc.tags || []).map((t) => <code key={t} className="chip">#{t}</code>)}
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1.4fr 1fr', alignItems: 'start' }}>
        <div className="card card-pad">
          <div className="prose">{doc.content}</div>
        </div>
        <div style={{ position: 'sticky', top: 16 }}>
          <Rsvp text={doc.content} compact />
          <div className="xs fnt" style={{ marginTop: 8, textAlign: 'center' }}>Speed-read this doc — the pivot letter stays fixed so your eyes never move.</div>
        </div>
      </div>
    </>
  );
}
