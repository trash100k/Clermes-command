import { PageHead, Stat, Pill, Bar } from '@/components/ui';
import { getCampaigns, getSequenceSteps } from '@/lib/data';

export const dynamic = 'force-dynamic';

const CH_TONE: Record<string, string> = { email: 'blue', sms: 'green', linkedin: 'violet', call: 'amber', multi: 'teal' };

export default async function CampaignsPage() {
  const [campaigns, steps] = await Promise.all([getCampaigns(), getSequenceSteps()]);
  const totals = campaigns.reduce(
    (a, c) => ({ sent: a.sent + c.stats.sent, replied: a.replied + c.stats.replied, booked: a.booked + c.stats.booked }),
    { sent: 0, replied: 0, booked: 0 }
  );

  return (
    <>
      <PageHead title="Campaigns" sub="Outreach → enrichment → sequence → nurture, run by Hermes" />

      <div className="grid cols-4 mb">
        <Stat k="Active" v={campaigns.filter((c) => c.status === 'active').length} d={`${campaigns.length} total`} />
        <Stat k="Sent" v={totals.sent.toLocaleString()} d="all campaigns" />
        <Stat k="Replies" v={totals.replied} d={`${totals.sent ? ((totals.replied / totals.sent) * 100).toFixed(1) : 0}% reply rate`} />
        <Stat k="Booked" v={totals.booked} d="meetings from outreach" />
      </div>

      <div className="stack">
        {campaigns.map((c) => {
          const openRate = c.stats.sent ? (c.stats.opened / c.stats.sent) * 100 : 0;
          const replyRate = c.stats.sent ? (c.stats.replied / c.stats.sent) * 100 : 0;
          const cSteps = steps.filter((s) => s.campaign_id === c.id);
          return (
            <div className="card" key={c.id}>
              <div className="card-head">
                <span className="row" style={{ gap: 8 }}>
                  <Pill tone={c.status === 'active' ? 'green' : c.status === 'draft' ? 'dim' : 'amber'} pulse={c.status === 'active'}>{c.status}</Pill>
                  <span>{c.name}</span>
                  <Pill tone={CH_TONE[c.channel]}>{c.channel}</Pill>
                </span>
                <span className="right mono xs">{c.niche} · cap {c.daily_cap}/day</span>
              </div>
              <div className="card-pad">
                {c.offer && <div className="sm mut mb">Offer: {c.offer}</div>}
                <div className="grid cols-4" style={{ gap: 16 }}>
                  <div><div className="xs fnt mono">SENT</div><div className="num" style={{ fontSize: 18, fontWeight: 700 }}>{c.stats.sent}</div></div>
                  <div><div className="xs fnt mono">OPEN {openRate.toFixed(0)}%</div><Bar pct={openRate} color="var(--blue)" /></div>
                  <div><div className="xs fnt mono">REPLY {replyRate.toFixed(1)}%</div><Bar pct={replyRate * 5} color="var(--violet)" /></div>
                  <div><div className="xs fnt mono">BOOKED</div><div className="num" style={{ fontSize: 18, fontWeight: 700, color: 'var(--green)' }}>{c.stats.booked}</div></div>
                </div>
                {cSteps.length > 0 && (
                  <>
                    <hr className="hr" />
                    <div className="xs fnt mono mb">SEQUENCE</div>
                    <div className="stack" style={{ gap: 6 }}>
                      {cSteps.map((s) => (
                        <div key={s.id} className="row sm" style={{ gap: 10 }}>
                          <span className="pill dim">step {s.step_no}</span>
                          <span className="xs fnt mono">+{s.wait_days}d · {s.channel}</span>
                          <span className="clip2">{s.subject || s.template}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
                {c.n8n_workflow_id && <div className="xs fnt mono" style={{ marginTop: 8 }}>⚡ driven by n8n · {c.n8n_workflow_id}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
