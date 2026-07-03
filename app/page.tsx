import Link from 'next/link';
import { PageHead, Stat, Pill } from '@/components/ui';
import LiveFeed from '@/components/LiveFeed';
import {
  getDashboardStats, getAgents, getEvents, getDeals, getTasks, getCampaigns, getWorkflows,
} from '@/lib/data';
import { timeAgo, money, STATUS_CLASS } from '@/lib/format';
import { isLive } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export default async function MissionControl() {
  const [stats, agents, events, deals, tasks, campaigns, workflows] = await Promise.all([
    getDashboardStats(), getAgents(), getEvents(60), getDeals(), getTasks(), getCampaigns(), getWorkflows(),
  ]);

  const pipeline = deals.filter((d) => d.stage !== 'closed_won' && d.stage !== 'closed_lost');
  const urgentTasks = tasks.filter((t) => t.status !== 'done' && (t.priority === 'urgent' || t.priority === 'high')).slice(0, 5);
  const failing = workflows.filter((w) => w.status === 'error' || w.fails_24h > 0);

  return (
    <>
      <PageHead
        title="Mission Control"
        sub={new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
        right={
          <>
            <Pill tone={isLive() ? 'green' : 'amber'}>{isLive() ? 'supabase live' : 'demo mode'}</Pill>
            <Link href="/fleet" className="btn sm">Open Fleet →</Link>
          </>
        }
      />

      <div className="grid cols-4">
        <Stat k="Agents Online" v={stats.agentsOnline} unit={`/ ${stats.agentsTotal}`} d="fleet nodes reporting" />
        <Stat k="Pipeline" v={money(stats.pipelineValue, true)} d={`${pipeline.length} open deals`} />
        <Stat k="MRR (won)" v={money(stats.mrr, true)} d="recurring retainers" />
        <Stat k="Events Today" v={stats.eventsToday} d="across all agents" />
      </div>

      <div className="grid cols-4 mt">
        <Stat k="New Leads" v={stats.leadsNew} unit={`/ ${stats.leadsTotal}`} d="last 24h" />
        <Stat k="Open Tasks" v={stats.openTasks} d={`${urgentTasks.length} high priority`} />
        <Stat k="Campaigns" v={stats.activeCampaigns} d="running now" />
        <Stat k="Workflows" v={stats.activeWorkflows} d={stats.workflowFails > 0 ? `${stats.workflowFails} fails 24h` : 'all healthy'} />
      </div>

      <div className="grid mt-lg" style={{ gridTemplateColumns: '1.35fr 1fr' }}>
        <LiveFeed initial={events} />

        <div className="stack">
          {/* Fleet snapshot */}
          <div className="card">
            <div className="card-head">Fleet <span className="right"><Link href="/fleet">all →</Link></span></div>
            <div className="feed">
              {agents.slice(0, 6).map((a) => (
                <div key={a.id} className="feed-item" style={{ padding: '9px 16px' }}>
                  <div className="feed-body">
                    <div className="spread">
                      <span className="row" style={{ gap: 7 }}>
                        <Pill tone={STATUS_CLASS[a.status]} pulse={a.status === 'working' || a.status === 'online'}>{a.status}</Pill>
                        <span className="mono" style={{ fontWeight: 600 }}>{a.name}</span>
                        <span className="xs fnt">{a.kind}</span>
                      </span>
                      <span className="xs fnt mono">{timeAgo(a.last_seen)}</span>
                    </div>
                    {a.current_task && <div className="feed-text clip2" style={{ marginTop: 3 }}>{a.current_task}</div>}
                    <div className="xs fnt mono" style={{ marginTop: 2 }}>{a.host}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Attention */}
          <div className="card">
            <div className="card-head">Needs Attention</div>
            <div className="card-pad stack" style={{ gap: 8 }}>
              {failing.length === 0 && urgentTasks.length === 0 && <div className="empty" style={{ padding: 8 }}>All clear. 🟢</div>}
              {failing.map((w) => (
                <div key={w.id} className="spread sm">
                  <span className="row" style={{ gap: 6 }}><Pill tone="rose">workflow</Pill>{w.name}</span>
                  <span className="xs fnt">{w.fails_24h} fails</span>
                </div>
              ))}
              {urgentTasks.map((t) => (
                <div key={t.id} className="spread sm">
                  <span className="row" style={{ gap: 6 }}><Pill tone={t.priority === 'urgent' ? 'rose' : 'amber'}>{t.priority}</Pill>{t.title}</span>
                  <span className="xs fnt">{t.assignee || 'unassigned'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
