export function timeAgo(iso: string): string {
  const d = Date.now() - new Date(iso).getTime();
  const s = Math.floor(d / 1000);
  if (s < 45) return `${Math.max(1, s)}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const days = Math.floor(h / 24);
  if (days < 30) return `${days}d`;
  return `${Math.floor(days / 30)}mo`;
}

export function money(n: number, compact = false): string {
  if (compact && Math.abs(n) >= 1000) return `$${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k`;
  return `$${n.toLocaleString('en-US')}`;
}

export const EVENT_COLOR: Record<string, string> = {
  thought: 'var(--violet)',
  tool_use: 'var(--blue)',
  heartbeat: 'var(--text-faint)',
  task_start: 'var(--accent)',
  task_done: 'var(--green)',
  error: 'var(--rose)',
  message: 'var(--amber)',
  commit: 'var(--accent)',
  command_result: 'var(--blue)',
};

export const STATUS_CLASS: Record<string, string> = {
  online: 'green', working: 'teal', idle: 'amber', offline: 'dim', error: 'rose',
};
