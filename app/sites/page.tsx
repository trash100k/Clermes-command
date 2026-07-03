import { PageHead, Stat, Pill } from '@/components/ui';
import { getSites } from '@/lib/data';
import { money } from '@/lib/format';

export const dynamic = 'force-dynamic';

const ST_TONE: Record<string, string> = { live: 'green', building: 'teal', review: 'amber', brief: 'dim', maintenance: 'violet' };

export default async function SitesPage() {
  const sites = await getSites();
  const mrr = sites.reduce((s, x) => s + x.monthly_fee, 0);

  return (
    <>
      <PageHead title="Website Builder" sub="Brief → generate → deploy to Vercel, one-click per client" right={<Pill tone="teal">Vercel deploy</Pill>} />

      <div className="grid cols-4 mb">
        <Stat k="Sites" v={sites.length} d={`${sites.filter((s) => s.status === 'live').length} live`} />
        <Stat k="Maintenance MRR" v={money(mrr, true)} d="recurring hosting/care" />
        <Stat k="In Build" v={sites.filter((s) => s.status === 'building' || s.status === 'brief').length} d="pipeline" />
        <Stat k="Stack" v="Next.js" d="no WordPress, ever" />
      </div>

      <div className="grid cols-2 mb">
        {sites.map((s) => (
          <div className="card card-pad" key={s.id}>
            <div className="spread">
              <span className="row" style={{ gap: 8 }}>
                <Pill tone={ST_TONE[s.status]} pulse={s.status === 'building'}>{s.status}</Pill>
                <span style={{ fontWeight: 700 }}>{s.name}</span>
              </span>
              {s.monthly_fee > 0 && <span className="xs fnt mono">{money(s.monthly_fee)}/mo</span>}
            </div>
            <div className="row xs fnt mono" style={{ marginTop: 6, gap: 12 }}>
              {s.domain && <span>◈ {s.domain}</span>}
              {s.stack && <span>⚙ {s.stack}</span>}
            </div>
            {s.brief && <div className="feed-text" style={{ marginTop: 8 }}>{s.brief}</div>}
            <div className="row" style={{ marginTop: 10, gap: 8 }}>
              {s.deploy_url ? <a className="btn sm" href={`https://${s.deploy_url.replace(/^https?:\/\//, '')}`} target="_blank" rel="noreferrer">Visit →</a> : <button className="btn sm primary">Generate draft</button>}
              <button className="btn sm">Open in builder</button>
            </div>
          </div>
        ))}
      </div>

      <div className="card card-pad">
        <div className="stack" style={{ gap: 6 }}>
          <div className="row" style={{ gap: 8 }}><Pill tone="violet">builder</Pill><b>Embedded visual editor (Puck)</b></div>
          <div className="sm mut">Pipeline: capture brief → Claude generates section content as editor JSON → tweak visually with your component library → one-click deploy to Vercel → logged here with its maintenance fee. See the Research Vault memo “Open-source page builders worth embedding.”</div>
        </div>
      </div>
    </>
  );
}
