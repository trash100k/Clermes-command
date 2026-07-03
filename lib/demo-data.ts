// Demo dataset — used when Supabase env vars are absent so the hub renders a living
// command center out of the box. Every module reads through lib/data.ts, which swaps
// this for live Supabase data automatically once configured.

import type {
  AgentInstance, AgentEvent, AgentCommand, Lead, Deal, Project, ProjectTask,
  Campaign, SequenceStep, WorkflowRecord, VoiceAgent, VoiceCall, Site, Doc, Memory, SkillRecord,
} from './types';

const now = Date.now();
const ago = (mins: number) => new Date(now - mins * 60_000).toISOString();
const days = (d: number) => new Date(now - d * 86_400_000).toISOString();
const ahead = (d: number) => new Date(now + d * 86_400_000).toISOString();

export const demoAgents: AgentInstance[] = [
  { id: 'a1', name: 'forge', kind: 'claude-code', host: 'vps-hetzner-01', status: 'working', current_task: 'Building RSVP reader component for hub', model: 'claude-fable-5', last_seen: ago(1), session_meta: { branch: 'claude/unified-control-hub-wei3in', cwd: '~/Clermes-command' }, created_at: days(12) },
  { id: 'a2', name: 'scout', kind: 'claude-code', host: 'chromebook-term', status: 'working', current_task: 'Scraping 240 HVAC leads in Tampa metro', model: 'claude-sonnet-5', last_seen: ago(3), session_meta: { cwd: '~/leadgen' }, created_at: days(9) },
  { id: 'a3', name: 'hermes-1', kind: 'hermes', host: 'vps-hetzner-01', status: 'online', current_task: 'Monitoring reply inboxes (3 campaigns)', model: 'hermes-3-405b', last_seen: ago(2), session_meta: null, created_at: days(21) },
  { id: 'a4', name: 'atlas', kind: 'browser', host: 'claude.ai/code session', status: 'idle', current_task: null, model: 'claude-fable-5', last_seen: ago(34), session_meta: null, created_at: days(5) },
  { id: 'a5', name: 'hermes-2', kind: 'hermes', host: 'vps-contabo-02', status: 'error', current_task: 'Enrichment queue worker', model: 'hermes-3-70b', last_seen: ago(126), session_meta: { error: 'Nimble rate limit — backing off' }, created_at: days(14) },
  { id: 'a6', name: 'concierge', kind: 'voice', host: 'elevenlabs', status: 'online', current_task: 'Answering for Brightside Dental', model: 'eleven-agents', last_seen: ago(6), session_meta: null, created_at: days(30) },
];

export const demoEvents: AgentEvent[] = [
  { id: 'e1', agent_id: 'a1', agent_name: 'forge', type: 'thought', title: 'Considering ORP alignment strategy', body: 'The RSVP pivot letter should sit at ~35% of word width. Using monospace makes the math trivial — going with ch units.', meta: null, created_at: ago(1) },
  { id: 'e2', agent_id: 'a2', agent_name: 'scout', type: 'tool_use', title: 'nimble_search: "HVAC companies Tampa FL owner email"', body: '38 results page 4/7 · 212 leads collected so far · dedupe rate 8%', meta: null, created_at: ago(2) },
  { id: 'e3', agent_id: 'a3', agent_name: 'hermes-1', type: 'message', title: 'Reply detected — positive intent', body: '"Yeah we\'ve been looking into missed-call texting, what would this run us?" — Mike @ Suncoast Plumbing. Moved to Qualified, drafted response, booked follow-up slot.', meta: null, created_at: ago(4) },
  { id: 'e4', agent_id: 'a1', agent_name: 'forge', type: 'commit', title: 'feat: live consciousness feed with realtime channel', body: '+412 −18 · components/LiveFeed.tsx, lib/realtime.ts', meta: null, created_at: ago(9) },
  { id: 'e5', agent_id: 'a6', agent_name: 'concierge', type: 'task_done', title: 'Call completed — appointment booked', body: 'Caller: new patient inquiry. Booked cleaning for Tue 2:30pm. Duration 3m42s. Synced to Brightside calendar.', meta: null, created_at: ago(11) },
  { id: 'e6', agent_id: 'a2', agent_name: 'scout', type: 'thought', title: 'Enrichment waterfall decision', body: 'Website scrape gave owner name for 61% of leads. Falling back to state license registry for the rest before burning API credits.', meta: null, created_at: ago(14) },
  { id: 'e7', agent_id: 'a5', agent_name: 'hermes-2', type: 'error', title: 'Nimble 429 — enrichment paused', body: 'Hit rate limit at 412 req/hr. Backing off 15m, queue depth 88. Will auto-resume.', meta: null, created_at: ago(21) },
  { id: 'e8', agent_id: 'a1', agent_name: 'forge', type: 'task_start', title: 'Started: voice agent builder module', body: 'Plan: config designer → ElevenLabs provisioning endpoint → test-call button → call log table.', meta: null, created_at: ago(26) },
  { id: 'e9', agent_id: 'a3', agent_name: 'hermes-1', type: 'heartbeat', title: 'Inbox sweep complete', body: '3 inboxes · 14 new replies · 2 positive · 1 unsubscribe honored', meta: null, created_at: ago(31) },
  { id: 'e10', agent_id: 'a4', agent_name: 'atlas', type: 'task_done', title: 'Research memo published to vault', body: '"Open-source page builders worth embedding" — 9 sources, recommendation: Puck for in-hub editing.', meta: null, created_at: ago(47) },
  { id: 'e11', agent_id: 'a2', agent_name: 'scout', type: 'command_result', title: 'Command executed: install_skill lead-scorer', body: 'Skill installed to ~/.claude/skills/lead-scorer. Ready on next session.', meta: null, created_at: ago(52) },
  { id: 'e12', agent_id: 'a6', agent_name: 'concierge', type: 'message', title: 'After-hours call handled', body: 'Emergency? No — rescheduling request. Handled without human escalation.', meta: null, created_at: ago(65) },
];

export const demoCommands: AgentCommand[] = [
  { id: 'c1', agent_name: 'scout', kind: 'prompt', payload: 'When Tampa HVAC batch finishes, start the same sweep for Sarasota. Cap 150.', status: 'queued', result: null, created_at: ago(8), delivered_at: null, completed_at: null },
  { id: 'c2', agent_name: 'forge', kind: 'git_pull', payload: 'origin claude/unified-control-hub-wei3in', status: 'done', result: 'Fast-forwarded 3 commits', created_at: ago(45), delivered_at: ago(44), completed_at: ago(44) },
  { id: 'c3', agent_name: '*', kind: 'install_skill', payload: 'clermes-reporter — stream events to hub via hooks', status: 'delivered', result: null, created_at: ago(120), delivered_at: ago(118), completed_at: null },
];

export const demoLeads: Lead[] = [
  { id: 'l1', name: 'Mike Torres', company: 'Suncoast Plumbing', title: 'Owner', email: 'mike@suncoastplumbing.com', phone: '(813) 555-0142', website: 'suncoastplumbing.com', source: 'scout/nimble-scrape', stage: 'qualified', score: 92, value_estimate: 5400, niche: 'plumbing', notes: 'Replied positive on missed-call texting. Wants pricing.', enrichment: { employees: 12, reviews: 4.7 }, owner_agent: 'hermes-1', created_at: days(6), updated_at: ago(4) },
  { id: 'l2', name: 'Dana Whitfield', company: 'Brightside Dental', title: 'Practice Manager', email: 'dana@brightsidedental.com', phone: '(727) 555-0198', website: 'brightsidedental.com', source: 'referral', stage: 'won', score: 98, value_estimate: 12000, niche: 'dental', notes: 'LIVE — voice agent + site retainer.', enrichment: null, owner_agent: null, created_at: days(45), updated_at: days(2) },
  { id: 'l3', name: 'Carlos Reyes', company: 'Reyes HVAC & Air', title: 'Owner', email: 'carlos@reyeshvac.com', phone: null, website: 'reyeshvac.com', source: 'scout/nimble-scrape', stage: 'contacted', score: 71, value_estimate: 4800, niche: 'hvac', notes: 'Step 2 of Tampa HVAC sequence sent.', enrichment: { employees: 8 }, owner_agent: 'hermes-1', created_at: days(3), updated_at: ago(180) },
  { id: 'l4', name: 'Jen Park', company: 'Park Realty Group', title: 'Broker', email: 'jen@parkrealty.com', phone: '(941) 555-0173', website: 'parkrealty.com', source: 'linkedin', stage: 'engaged', score: 84, value_estimate: 9000, niche: 'real-estate', notes: 'Asked for a demo of the AI receptionist. Sending video Friday.', enrichment: null, owner_agent: 'hermes-1', created_at: days(8), updated_at: ago(300) },
  { id: 'l5', name: 'Tom Bricker', company: 'Bricker Roofing', title: 'Owner', email: 'tom@brickerroofing.com', phone: null, website: null, source: 'scout/nimble-scrape', stage: 'enriched', score: 55, value_estimate: 3600, niche: 'roofing', notes: null, enrichment: { employees: 5 }, owner_agent: 'scout', created_at: days(1), updated_at: ago(400) },
  { id: 'l6', name: 'Aisha Grant', company: 'Grant Law PLLC', title: 'Managing Partner', email: 'aisha@grantlaw.com', phone: '(813) 555-0111', website: 'grantlaw.com', source: 'cold-email-reply', stage: 'nurture', score: 62, value_estimate: 15000, niche: 'legal', notes: 'Not now — Q4 budget. Nurture drip active.', enrichment: null, owner_agent: 'hermes-1', created_at: days(19), updated_at: days(4) },
  { id: 'l7', name: 'Kevin Osei', company: 'Osei Fitness', title: 'Founder', email: 'kev@oseifit.com', phone: null, website: 'oseifit.com', source: 'ig-dm', stage: 'new', score: 40, value_estimate: 2400, niche: 'fitness', notes: null, enrichment: null, owner_agent: null, created_at: ago(500), updated_at: ago(500) },
];

export const demoDeals: Deal[] = [
  { id: 'd1', lead_id: 'l2', name: 'Brightside — voice agent + site', service: 'voice-agent', stage: 'closed_won', value: 4500, mrr: 650, close_date: days(2), notes: 'Setup $4.5k, $650/mo retainer (voice minutes + site + reporting).', created_at: days(40) },
  { id: 'd2', lead_id: 'l1', name: 'Suncoast — missed-call bot', service: 'automation', stage: 'proposal', value: 2900, mrr: 350, close_date: null, notes: 'Proposal drafted by hermes-1, awaiting review.', created_at: days(5) },
  { id: 'd3', lead_id: 'l4', name: 'Park Realty — AI receptionist', service: 'voice-agent', stage: 'discovery', value: 6000, mrr: 800, close_date: null, notes: 'Demo video due Friday.', created_at: days(7) },
  { id: 'd4', lead_id: 'l6', name: 'Grant Law — intake automation', service: 'automation', stage: 'negotiation', value: 11000, mrr: 1200, close_date: ahead(30), notes: 'Q4 start. Keep warm.', created_at: days(18) },
];

export const demoProjects: Project[] = [
  { id: 'p1', name: 'Clermes Command Hub', client: null, kind: 'internal', status: 'active', health: 'green', due_date: ahead(7), description: 'This app. Unified control hub for the whole operation.', repo_url: 'github.com/trash100k/clermes-command', deploy_url: null, created_at: days(1) },
  { id: 'p2', name: 'Brightside Dental — retainer', client: 'Brightside Dental', kind: 'client', status: 'active', health: 'green', due_date: null, description: 'Voice agent + website + monthly reporting.', repo_url: null, deploy_url: 'brightsidedental.com', created_at: days(40) },
  { id: 'p3', name: 'Tampa Trades Outreach Engine', client: null, kind: 'internal', status: 'active', health: 'yellow', due_date: ahead(14), description: 'Scrape → enrich → sequence pipeline for FL home services.', repo_url: null, deploy_url: null, created_at: days(10) },
  { id: 'p4', name: 'LeadPulse SaaS (productized)', client: null, kind: 'product', status: 'paused', health: 'yellow', due_date: null, description: 'White-label lead dashboard to sell to agencies. Parked until hub ships.', repo_url: null, deploy_url: null, created_at: days(25) },
];

export const demoTasks: ProjectTask[] = [
  { id: 't1', project_id: 'p1', title: 'Ship agent relay + connect kit', status: 'in_progress', assignee: 'forge', priority: 'urgent', due_date: ahead(1), description: null, created_at: days(1), updated_at: ago(30) },
  { id: 't2', project_id: 'p1', title: 'Wire Supabase realtime to live feed', status: 'review', assignee: 'forge', priority: 'high', due_date: ahead(1), description: null, created_at: days(1), updated_at: ago(60) },
  { id: 't3', project_id: 'p3', title: 'Finish Tampa HVAC lead batch (target 300)', status: 'in_progress', assignee: 'scout', priority: 'high', due_date: ahead(2), description: null, created_at: days(4), updated_at: ago(2) },
  { id: 't4', project_id: 'p2', title: 'Monthly report — June calls + bookings', status: 'todo', assignee: 'hermes-1', priority: 'med', due_date: ahead(3), description: null, created_at: days(2), updated_at: days(2) },
  { id: 't5', project_id: 'p3', title: 'Write Sarasota sequence variant B', status: 'todo', assignee: null, priority: 'med', due_date: ahead(5), description: null, created_at: days(3), updated_at: days(3) },
  { id: 't6', project_id: 'p1', title: 'Record 90s demo video for hub', status: 'backlog', assignee: null, priority: 'low', due_date: null, description: null, created_at: days(1), updated_at: days(1) },
  { id: 't7', project_id: 'p2', title: 'Add Spanish language to concierge agent', status: 'done', assignee: 'forge', priority: 'med', due_date: null, description: null, created_at: days(9), updated_at: days(6) },
];

export const demoCampaigns: Campaign[] = [
  { id: 'cam1', name: 'Tampa HVAC — missed-call money', channel: 'email', status: 'active', niche: 'hvac', offer: 'Missed-call text-back bot, $0 setup pilot', daily_cap: 40, stats: { sent: 486, opened: 231, replied: 27, booked: 6 }, n8n_workflow_id: 'wf-outreach-01', created_at: days(12) },
  { id: 'cam2', name: 'FL Dental — AI receptionist', channel: 'multi', status: 'active', niche: 'dental', offer: 'After-hours AI receptionist, live demo call', daily_cap: 25, stats: { sent: 312, opened: 190, replied: 19, booked: 5 }, n8n_workflow_id: 'wf-outreach-02', created_at: days(20) },
  { id: 'cam3', name: 'Law firm intake — Q4 nurture', channel: 'email', status: 'active', niche: 'legal', offer: 'Client intake automation audit', daily_cap: 15, stats: { sent: 96, opened: 58, replied: 4, booked: 1 }, n8n_workflow_id: null, created_at: days(15) },
  { id: 'cam4', name: 'Sarasota trades — variant B', channel: 'email', status: 'draft', niche: 'home-services', offer: 'TBD — scout is building the list', daily_cap: 40, stats: { sent: 0, opened: 0, replied: 0, booked: 0 }, n8n_workflow_id: null, created_at: days(1) },
];

export const demoSteps: SequenceStep[] = [
  { id: 's1', campaign_id: 'cam1', step_no: 1, wait_days: 0, channel: 'email', subject: 'you missed 11 calls last month, {{first_name}}', template: 'Quick one — ran your number through our missed-call checker...' },
  { id: 's2', campaign_id: 'cam1', step_no: 2, wait_days: 3, channel: 'email', subject: 're: missed calls', template: 'Not sure if this landed — the pilot is genuinely free to set up...' },
  { id: 's3', campaign_id: 'cam1', step_no: 3, wait_days: 4, channel: 'email', subject: 'last one from me', template: 'I\'ll leave you with this: the average trades business loses $8.4k/yr to missed calls...' },
];

export const demoWorkflows: WorkflowRecord[] = [
  { id: 'w1', name: 'Outreach sender — Tampa HVAC', engine: 'n8n', external_id: 'wf-outreach-01', status: 'active', purpose: 'Daily send batch, reply detection, CRM sync', last_run: ago(42), runs_24h: 24, fails_24h: 0, created_at: days(12) },
  { id: 'w2', name: 'Enrichment waterfall', engine: 'n8n', external_id: 'wf-enrich-01', status: 'error', purpose: 'Website scrape → license registry → Nimble fallback', last_run: ago(21), runs_24h: 96, fails_24h: 7, created_at: days(10) },
  { id: 'w3', name: 'Reply classifier + router', engine: 'n8n', external_id: 'wf-replies-01', status: 'active', purpose: 'Classify replies, route positives to hermes-1', last_run: ago(9), runs_24h: 41, fails_24h: 1, created_at: days(18) },
  { id: 'w4', name: 'Hub heartbeat monitor', engine: 'edge-function', external_id: null, status: 'active', purpose: 'Flag agents silent >10m, alert on error events', last_run: ago(5), runs_24h: 288, fails_24h: 0, created_at: days(2) },
  { id: 'w5', name: 'Brightside monthly report', engine: 'agent', external_id: null, status: 'active', purpose: 'hermes-1 compiles call stats → PDF → email to Dana', last_run: days(2), runs_24h: 0, fails_24h: 0, created_at: days(30) },
];

export const demoVoiceAgents: VoiceAgent[] = [
  { id: 'v1', name: 'Brightside Concierge', client: 'Brightside Dental', provider: 'elevenlabs', external_agent_id: 'agent_bd01', voice_id: 'EXAVITQu4vr4xnSDxMaL', voice_name: 'Sarah — warm, professional', phone_number: '(727) 555-0300', system_prompt: 'You are the front-desk assistant for Brightside Dental...', first_message: 'Thanks for calling Brightside Dental! How can I help you today?', tools: ['book_appointment', 'check_hours', 'transfer_human'], status: 'live', minutes_month: 342, created_at: days(30) },
  { id: 'v2', name: 'Suncoast Missed-Call Bot', client: 'Suncoast Plumbing', provider: 'elevenlabs', external_agent_id: null, voice_id: 'TxGEqnHWrfWFTfGW9XjX', voice_name: 'Josh — friendly tradesman', phone_number: null, system_prompt: 'You answer missed calls for Suncoast Plumbing, gather job details...', first_message: 'Hey, you\'ve reached Suncoast Plumbing — sorry we missed you, I can get you booked right now.', tools: ['capture_job', 'sms_owner'], status: 'draft', minutes_month: 0, created_at: days(4) },
  { id: 'v3', name: 'Demo — Realty Receptionist', client: 'Park Realty Group', provider: 'elevenlabs', external_agent_id: 'agent_pr01', voice_id: 'ThT5KcBeYPX3keUQqHPh', voice_name: 'Dorothy — polished', phone_number: null, system_prompt: 'Demo receptionist for Park Realty...', first_message: 'Park Realty Group, this is the assistant — are you calling about buying, selling, or renting?', tools: ['qualify_lead'], status: 'testing', minutes_month: 12, created_at: days(6) },
];

export const demoCalls: VoiceCall[] = [
  { id: 'vc1', voice_agent_id: 'v1', caller: '(727) 555-8821', duration_s: 222, outcome: 'appointment_booked', transcript: 'Caller: Hi, I need a cleaning...\nAgent: I can help with that...', created_at: ago(11) },
  { id: 'vc2', voice_agent_id: 'v1', caller: '(813) 555-2214', duration_s: 95, outcome: 'rescheduled', transcript: null, created_at: ago(65) },
  { id: 'vc3', voice_agent_id: 'v1', caller: '(727) 555-1090', duration_s: 301, outcome: 'new_patient_intake', transcript: null, created_at: ago(190) },
  { id: 'vc4', voice_agent_id: 'v3', caller: 'test-call', duration_s: 144, outcome: 'demo_ok', transcript: null, created_at: days(1) },
];

export const demoSites: Site[] = [
  { id: 'st1', name: 'Brightside Dental', client: 'Brightside Dental', domain: 'brightsidedental.com', status: 'live', stack: 'Next.js + Vercel', deploy_url: 'https://brightsidedental.com', monthly_fee: 150, brief: null, created_at: days(38) },
  { id: 'st2', name: 'Suncoast Plumbing rebuild', client: 'Suncoast Plumbing', domain: null, status: 'brief', stack: 'Next.js + Vercel', deploy_url: null, monthly_fee: 100, brief: 'Modernize, add booking widget + missed-call bot embed. Steal structure from top Tampa plumber sites.', created_at: days(2) },
  { id: 'st3', name: 'Clermes agency site', client: null, domain: 'gaelworx.com', status: 'building', stack: 'Next.js + Vercel', deploy_url: null, monthly_fee: 0, brief: 'Agency front door: services, case studies (Brightside), booking link.', created_at: days(8) },
];

export const demoDocs: Doc[] = [
  {
    id: 'doc1', title: 'Open-source page builders worth embedding', kind: 'research',
    content: `Evaluated nine embeddable visual editors for the hub's site-builder module.\n\nRecommendation: Puck (MIT) — a React-native visual editor that takes our own component library as building blocks. It embeds directly in a Next.js route, stores page data as JSON we can version in Supabase, and renders with our design system. GrapesJS is more mature but HTML-string oriented; Webstudio is powerful but heavy to self-host; Plasmic is hosted-first.\n\nPipeline: brief → Claude generates section content as Puck JSON → human tweaks in editor → deploy via Vercel API → log to sites table.\n\nSources: puckeditor.com, github.com/measuredco/puck, grapesjs.com, webstudio.is, plasmic.app.`,
    tags: ['site-builder', 'open-source'], source_agent: 'atlas', created_at: ago(47), updated_at: ago(47),
  },
  {
    id: 'doc2', title: 'SOP — Voice agent delivery in 48 hours', kind: 'sop',
    content: `1. Discovery call (15 min) — capture FAQs, booking flow, escalation rules.\n2. Draft system prompt from the intake template. Include: identity, guardrails, booking tool, transfer rule.\n3. Create agent in ElevenLabs via hub voice module. Pick voice from the approved trio.\n4. Test-call loop: run the 12-scenario script, log failures, tighten prompt.\n5. Provision number (Twilio) and forward after-hours or missed calls.\n6. Go-live checklist: recording disclosure line, escalation SMS, usage cap alert at 80%.\n7. Add to fleet monitor. Book 2-week check-in.`,
    tags: ['voice', 'sop', 'delivery'], source_agent: null, created_at: days(15), updated_at: days(3),
  },
  {
    id: 'doc3', title: 'Tampa HVAC market notes', kind: 'research',
    content: `1,900+ licensed HVAC contractors in Tampa–St. Pete–Clearwater. Median shop: 6 employees, no answering service, misses an estimated 22% of inbound calls (industry benchmark). Angle: missed-call text-back at $350/mo undercuts answering services ($1.2k/mo) and books directly. Best send window: Tue–Thu 7:15am. Reply rate so far: 5.6% — spintax variant B outperforming A by 2.1x.`,
    tags: ['leadgen', 'hvac', 'tampa'], source_agent: 'scout', created_at: days(5), updated_at: days(1),
  },
];

export const demoMemories: Memory[] = [
  { id: 'm1', content: 'Zach prefers setup-fee + retainer pricing. Floor: $2.5k setup, $350/mo minimum. Never bill hourly.', kind: 'preference', tags: ['pricing'], source_agent: null, importance: 5, created_at: days(20) },
  { id: 'm2', content: 'Brightside Dental is the flagship case study — always reference the 342 min/mo + 41 bookings stat in proposals.', kind: 'fact', tags: ['sales', 'case-study'], source_agent: 'hermes-1', importance: 4, created_at: days(8) },
  { id: 'm3', content: 'Decision: all client sites ship on Next.js + Vercel, no WordPress. Maintenance margin is the point.', kind: 'decision', tags: ['sites'], source_agent: null, importance: 4, created_at: days(25) },
  { id: 'm4', content: 'Nimble rate limit is 400 req/hr on current plan — enrichment workers must back off, not retry-storm.', kind: 'context', tags: ['infra', 'enrichment'], source_agent: 'hermes-2', importance: 3, created_at: ago(20) },
  { id: 'm5', content: 'Reply-classifier insight: "what would this run us" style replies convert 3x better when answered with a specific number within 10 minutes.', kind: 'insight', tags: ['outreach'], source_agent: 'hermes-1', importance: 4, created_at: days(2) },
];

export const demoSkills: SkillRecord[] = [
  { id: 'sk1', name: 'clermes-reporter', kind: 'hook', description: 'Streams every session\'s activity (thoughts, tools, commits) to the hub via Claude Code hooks.', install_cmd: 'curl -sL $HUB_URL/api/connect/install.sh | bash', source_url: 'connect/', tags: ['core', 'telemetry'], installed_on: ['forge', 'scout', 'atlas'], created_at: days(2) },
  { id: 'sk2', name: 'lead-scorer', kind: 'skill', description: 'Scores scraped leads 0–100 using the niche rubric + enrichment data.', install_cmd: 'npx degit trash100k/clermes-command/skills/lead-scorer ~/.claude/skills/lead-scorer', source_url: null, tags: ['leadgen'], installed_on: ['scout'], created_at: days(6) },
  { id: 'sk3', name: 'proposal-writer', kind: 'skill', description: 'Drafts setup+retainer proposals from a deal record using the pricing memory.', install_cmd: null, source_url: null, tags: ['sales'], installed_on: ['hermes-1'], created_at: days(9) },
  { id: 'sk4', name: 'supabase-mcp', kind: 'mcp-server', description: 'Direct DB access for agents — read/write hub tables.', install_cmd: 'claude mcp add supabase -- npx -y @supabase/mcp-server-supabase', source_url: 'github.com/supabase-community/supabase-mcp', tags: ['core'], installed_on: ['forge', 'atlas'], created_at: days(12) },
  { id: 'sk5', name: 'n8n-mcp', kind: 'mcp-server', description: 'Create and run n8n workflows from any agent.', install_cmd: 'claude mcp add n8n --transport http $N8N_MCP_URL', source_url: null, tags: ['automation'], installed_on: ['forge'], created_at: days(12) },
];
