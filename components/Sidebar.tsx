'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  IGrid, IPulse, IUsers, IBoard, ISend, IZap, IPhone, IGlobe,
  IDoc, IBrain, IPuzzle, IMic, ITarget,
} from './icons';

const NAV: { group: string; items: { href: string; label: string; icon: typeof IGrid; badge?: string }[] }[] = [
  {
    group: 'Command',
    items: [
      { href: '/', label: 'Mission Control', icon: IGrid },
      { href: '/fleet', label: 'Agent Fleet', icon: IPulse, badge: 'live' },
      { href: '/brain', label: 'Unified Brain', icon: IBrain },
    ],
  },
  {
    group: 'Revenue',
    items: [
      { href: '/crm', label: 'CRM & Leads', icon: IUsers },
      { href: '/campaigns', label: 'Campaigns', icon: ISend },
      { href: '/projects', label: 'Projects', icon: IBoard },
    ],
  },
  {
    group: 'Build & Deliver',
    items: [
      { href: '/voice', label: 'Voice Agents', icon: IPhone },
      { href: '/sites', label: 'Website Builder', icon: IGlobe },
      { href: '/automation', label: 'Automation', icon: IZap },
      { href: '/research', label: 'Research Vault', icon: IDoc },
    ],
  },
  {
    group: 'Operator',
    items: [
      { href: '/skills', label: 'Skill Beam', icon: IPuzzle },
      { href: '/reader', label: 'RSVP Reader', icon: ITarget },
      { href: '/connect', label: 'Connect Kit', icon: IMic },
    ],
  },
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <aside className="side">
      <div className="brand">
        <div className="brand-sigil">C</div>
        <div>
          <div className="brand-name">Clermes</div>
          <div className="brand-sub">Command</div>
        </div>
      </div>
      {NAV.map((g) => (
        <div className="nav-group" key={g.group}>
          <div className="nav-label">{g.group}</div>
          {g.items.map((it) => {
            const active = it.href === '/' ? path === '/' : path.startsWith(it.href);
            const Icon = it.icon;
            return (
              <Link key={it.href} href={it.href} className={`nav-item${active ? ' active' : ''}`}>
                <Icon />
                <span>{it.label}</span>
                {it.badge && <span className="nav-badge">{it.badge}</span>}
              </Link>
            );
          })}
        </div>
      ))}
      <div style={{ marginTop: 'auto', paddingTop: 16 }}>
        <div className="nav-item" style={{ fontSize: 11, color: 'var(--text-faint)' }}>
          <span className="pill green pulse"><span className="dot" />hub online</span>
        </div>
      </div>
    </aside>
  );
}
