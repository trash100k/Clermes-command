import { PageHead, Stat, Pill, Bar } from '@/components/ui';
import { getLeads, getDeals } from '@/lib/data';
import { timeAgo, money } from '@/lib/format';
import type { LeadStage, DealStage } from '@/lib/types';

export const dynamic = 'force-dynamic';

const STAGE_TONE: Record<LeadStage, string> = {
  new: 'dim', enriched: 'blue', contacted: 'blue', engaged: 'violet',
  qualified: 'teal', won: 'green', lost: 'rose', nurture: 'amber',
};
const DEAL_COLS: { stage: DealStage; label: string }[] = [
  { stage: 'discovery', label: 'Discovery' },
  { stage: 'proposal', label: 'Proposal' },
  { stage: 'negotiation', label: 'Negotiation' },
  { stage: 'closed_won', label: 'Won' },
];

export default async function CrmPage() {
  const [leads, deals] = await Promise.all([getLeads(), getDeals()]);
  const won = deals.filter((d) => d.stage === 'closed_won');
  const openPipe = deals.filter((d) => d.stage !== 'closed_won' && d.stage !== 'closed_lost');

  return (
    <>
      <PageHead title="CRM & Leads" sub="Contacts, enrichment, pipeline — worked by your agents" />

      <div className="grid cols-4 mb">
        <Stat k="Leads" v={leads.length} d={`${leads.filter((l) => l.stage === 'qualified' || l.stage === 'engaged').length} hot`} />
        <Stat k="Open Pipeline" v={money(openPipe.reduce((s, d) => s + d.value, 0), true)} d={`${openPipe.length} deals`} />
        <Stat k="Won MRR" v={money(won.reduce((s, d) => s + d.mrr, 0), true)} d={`${won.length} clients`} />
        <Stat k="Avg Score" v={Math.round(leads.reduce((s, l) => s + l.score, 0) / (leads.length || 1))} d="lead quality" />
      </div>

      <div className="card mb">
        <div className="card-head">Pipeline</div>
        <div className="card-pad">
          <div className="board">
            {DEAL_COLS.map((col) => {
              const items = deals.filter((d) => d.stage === col.stage);
              return (
                <div className="col" key={col.stage}>
                  <div className="col-head"><span>{col.label}</span><span>{items.length}</span></div>
                  <div className="col-body">
                    {items.map((d) => (
                      <div className="kcard" key={d.id}>
                        <div className="t">{d.name}</div>
                        <div className="m">
                          <Pill tone="teal">{d.service}</Pill>
                          <span>{money(d.value, true)}</span>
                          {d.mrr > 0 && <span className="fnt">+{money(d.mrr)}/mo</span>}
                        </div>
                      </div>
                    ))}
                    {items.length === 0 && <div className="empty" style={{ padding: 10 }}>—</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">Leads <span className="right">{leads.length} records</span></div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr><th>Name</th><th>Company</th><th>Niche</th><th>Stage</th><th>Score</th><th>Est. Value</th><th>Owner</th><th>Updated</th></tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{l.name}</div>
                    {l.email && <div className="xs fnt mono">{l.email}</div>}
                  </td>
                  <td>{l.company || '—'}{l.title && <div className="xs fnt">{l.title}</div>}</td>
                  <td className="mono xs">{l.niche || '—'}</td>
                  <td><Pill tone={STAGE_TONE[l.stage]}>{l.stage}</Pill></td>
                  <td style={{ minWidth: 90 }}>
                    <div className="row" style={{ gap: 6 }}>
                      <span className="mono num">{l.score}</span>
                      <div style={{ flex: 1 }}><Bar pct={l.score} color={l.score >= 80 ? 'var(--green)' : l.score >= 60 ? 'var(--amber)' : 'var(--rose)'} /></div>
                    </div>
                  </td>
                  <td className="mono num">{l.value_estimate ? money(l.value_estimate, true) : '—'}</td>
                  <td className="mono xs">{l.owner_agent || '—'}</td>
                  <td className="xs fnt mono">{timeAgo(l.updated_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
