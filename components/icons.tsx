// Minimal inline icon set (stroke-based, currentColor) — no icon library dependency.
import type { SVGProps } from 'react';

const base = (props: SVGProps<SVGSVGElement>) => ({
  width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none',
  stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const,
  ...props,
});

export const IGrid = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>);
export const IPulse = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M3 12h4l3 8 4-16 3 8h4"/></svg>);
export const IUsers = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/></svg>);
export const IBoard = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 3v18M16 3v18"/></svg>);
export const ISend = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>);
export const IZap = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>);
export const IPhone = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.6A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>);
export const IGlobe = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/></svg>);
export const IDoc = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h6"/></svg>);
export const IBrain = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24A2.5 2.5 0 0 1 9.5 2z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24A2.5 2.5 0 0 0 14.5 2z"/></svg>);
export const IPuzzle = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M19 5h-2V3a2 2 0 0 0-4 0v2h-2a1 1 0 0 0-1 1v2a2 2 0 0 1-4 0V6a1 1 0 0 0-1-1H3v14a1 1 0 0 0 1 1h4v-1a2 2 0 0 1 4 0v1h6a1 1 0 0 0 1-1v-4h-1a2 2 0 0 1 0-4h1V6a1 1 0 0 0-1-1z"/></svg>);
export const IMic = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4"/></svg>);
export const IBook = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14z"/><path d="M4 5.5v14"/></svg>);
export const ITarget = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>);
export const IGit = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="9" r="2.5"/><path d="M18 11.5A6 6 0 0 1 12 17H6M6 8.5v7"/></svg>);
export const ITerminal = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m6 9 3 3-3 3M12 15h5"/></svg>);
export const IPlus = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M12 5v14M5 12h14"/></svg>);
export const IArrow = (p: SVGProps<SVGSVGElement>) => (<svg {...base(p)}><path d="M5 12h14M13 6l6 6-6 6"/></svg>);
