import { PageHead, Stat, Pill } from '@/components/ui';
import { getProjects, getTasks } from '@/lib/data';
import { timeAgo } from '@/lib/format';
import type { TaskStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';

const COLS: { status: TaskStatus; label: string }[] = [
  { status: 'backlog', label: 'Backlog' },
  { status: 'todo', label: 'To Do' },
  { status: 'in_progress', label: 'In Progress' },
  { status: 'review', label: 'Review' },
  { status: 'done', label: 'Done' },
];
const PRIO_TONE: Record<string, string> = { urgent: 'rose', high: 'amber', med: 'blue', low: 'dim' };
const HEALTH_TONE: Record<string, string> = { green: 'green', yellow: 'amber', red: 'rose' };

export default async function ProjectsPage() {
  const [projects, tasks] = await Promise.all([getProjects(), getTasks()]);

  return (
    <>
      <PageHead title="Projects" sub="Asana-style board — humans and agents on the same tasks" />

      <div className="grid cols-4 mb">
        <Stat k="Active Projects" v={projects.filter((p) => p.status === 'active').length} d={`${projects.length} total`} />
        <Stat k="Open Tasks" v={tasks.filter((t) => t.status !== 'done').length} d="across projects" />
        <Stat k="In Progress" v={tasks.filter((t) => t.status === 'in_progress').length} d="being worked now" />
        <Stat k="Agent-Assigned" v={tasks.filter((t) => t.assignee && t.status !== 'done').length} d="delegated to fleet" />
      </div>

      <div className="grid cols-2 mb">
        {projects.map((p) => (
          <div className="card card-pad" key={p.id}>
            <div className="spread">
              <span className="row" style={{ gap: 8 }}>
                <Pill tone={HEALTH_TONE[p.health]} pulse={p.health !== 'green'}>{p.status}</Pill>
                <span style={{ fontWeight: 700 }}>{p.name}</span>
              </span>
              <span className="xs fnt mono">{p.kind}</span>
            </div>
            {p.client && <div className="xs mut" style={{ marginTop: 2 }}>Client: {p.client}</div>}
            {p.description && <div className="feed-text" style={{ marginTop: 6 }}>{p.description}</div>}
            <div className="row xs fnt mono" style={{ marginTop: 8, gap: 12 }}>
              {p.repo_url && <span>⑂ {p.repo_url.replace('github.com/', '')}</span>}
              {p.deploy_url && <span>◈ {p.deploy_url}</span>}
              {p.due_date && <span>◷ due {timeAgo(p.due_date)}</span>}
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-head">Task Board</div>
        <div className="card-pad">
          <div className="board">
            {COLS.map((col) => {
              const items = tasks.filter((t) => t.status === col.status);
              return (
                <div className="col" key={col.status}>
                  <div className="col-head"><span>{col.label}</span><span>{items.length}</span></div>
                  <div className="col-body">
                    {items.map((t) => (
                      <div className="kcard" key={t.id}>
                        <div className="t">{t.title}</div>
                        <div className="m">
                          <Pill tone={PRIO_TONE[t.priority]}>{t.priority}</Pill>
                          {t.assignee && <span className="mono">{t.assignee}</span>}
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
    </>
  );
}
