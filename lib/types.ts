// Core entity types for Clermes Command. Mirrors supabase/migrations/0001_clermes.sql (cc_* tables).

export type AgentKind = 'claude-code' | 'hermes' | 'browser' | 'voice' | 'n8n' | 'other';
export type AgentStatus = 'online' | 'working' | 'idle' | 'offline' | 'error';

export interface AgentInstance {
  id: string;
  name: string;
  kind: AgentKind;
  host: string; // e.g. "chromebook", "vps-hetzner", "claude.ai session"
  status: AgentStatus;
  current_task: string | null;
  model: string | null;
  last_seen: string;
  session_meta: Record<string, unknown> | null;
  created_at: string;
}

export type EventType =
  | 'thought'
  | 'tool_use'
  | 'heartbeat'
  | 'task_start'
  | 'task_done'
  | 'error'
  | 'message'
  | 'commit'
  | 'command_result';

export interface AgentEvent {
  id: string;
  agent_id: string | null;
  agent_name: string;
  type: EventType;
  title: string;
  body: string | null;
  meta: Record<string, unknown> | null;
  created_at: string;
}

export type CommandStatus = 'queued' | 'delivered' | 'done' | 'failed' | 'cancelled';

export interface AgentCommand {
  id: string;
  agent_name: string; // target agent, or '*' broadcast
  kind: 'prompt' | 'run' | 'install_skill' | 'git_pull' | 'restart' | 'custom';
  payload: string;
  status: CommandStatus;
  result: string | null;
  created_at: string;
  delivered_at: string | null;
  completed_at: string | null;
}

// ---------- CRM ----------
export type LeadStage = 'new' | 'enriched' | 'contacted' | 'engaged' | 'qualified' | 'won' | 'lost' | 'nurture';

export interface Lead {
  id: string;
  name: string;
  company: string | null;
  title: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  source: string | null;
  stage: LeadStage;
  score: number;
  value_estimate: number | null;
  niche: string | null;
  notes: string | null;
  enrichment: Record<string, unknown> | null;
  owner_agent: string | null;
  created_at: string;
  updated_at: string;
}

export type DealStage = 'discovery' | 'proposal' | 'negotiation' | 'closed_won' | 'closed_lost';

export interface Deal {
  id: string;
  lead_id: string | null;
  name: string;
  service: string; // voice-agent | website | automation | saas | install | retainer
  stage: DealStage;
  value: number;
  mrr: number;
  close_date: string | null;
  notes: string | null;
  created_at: string;
}

// ---------- Projects ----------
export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'review' | 'done';
export type ProjectStatus = 'active' | 'paused' | 'done' | 'archived';

export interface Project {
  id: string;
  name: string;
  client: string | null;
  kind: string; // internal | client | product
  status: ProjectStatus;
  health: 'green' | 'yellow' | 'red';
  due_date: string | null;
  description: string | null;
  repo_url: string | null;
  deploy_url: string | null;
  created_at: string;
}

export interface ProjectTask {
  id: string;
  project_id: string;
  title: string;
  status: TaskStatus;
  assignee: string | null; // human or agent name
  priority: 'low' | 'med' | 'high' | 'urgent';
  due_date: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
}

// ---------- Campaigns / Outreach ----------
export type CampaignStatus = 'draft' | 'active' | 'paused' | 'done';

export interface Campaign {
  id: string;
  name: string;
  channel: 'email' | 'sms' | 'linkedin' | 'call' | 'multi';
  status: CampaignStatus;
  niche: string | null;
  offer: string | null;
  daily_cap: number;
  stats: { sent: number; opened: number; replied: number; booked: number };
  n8n_workflow_id: string | null;
  created_at: string;
}

export interface SequenceStep {
  id: string;
  campaign_id: string;
  step_no: number;
  wait_days: number;
  channel: string;
  subject: string | null;
  template: string;
}

// ---------- Automation ----------
export interface WorkflowRecord {
  id: string;
  name: string;
  engine: 'n8n' | 'cron' | 'edge-function' | 'agent';
  external_id: string | null;
  status: 'active' | 'inactive' | 'error';
  purpose: string | null;
  last_run: string | null;
  runs_24h: number;
  fails_24h: number;
  created_at: string;
}

// ---------- Voice ----------
export interface VoiceAgent {
  id: string;
  name: string;
  client: string | null;
  provider: 'elevenlabs';
  external_agent_id: string | null;
  voice_id: string | null;
  voice_name: string | null;
  phone_number: string | null;
  system_prompt: string;
  first_message: string | null;
  tools: string[] | null;
  status: 'draft' | 'testing' | 'live' | 'paused';
  minutes_month: number;
  created_at: string;
}

export interface VoiceCall {
  id: string;
  voice_agent_id: string;
  caller: string | null;
  duration_s: number;
  outcome: string | null;
  transcript: string | null;
  created_at: string;
}

// ---------- Sites ----------
export interface Site {
  id: string;
  name: string;
  client: string | null;
  domain: string | null;
  status: 'brief' | 'building' | 'review' | 'live' | 'maintenance';
  stack: string | null;
  deploy_url: string | null;
  monthly_fee: number;
  brief: string | null;
  created_at: string;
}

// ---------- Research / Docs ----------
export interface Doc {
  id: string;
  title: string;
  kind: 'research' | 'sop' | 'note' | 'proposal' | 'transcript' | 'brief';
  content: string;
  tags: string[] | null;
  source_agent: string | null;
  created_at: string;
  updated_at: string;
}

// ---------- Brain ----------
export interface Memory {
  id: string;
  content: string;
  kind: 'fact' | 'decision' | 'preference' | 'insight' | 'context' | 'sop';
  tags: string[] | null;
  source_agent: string | null;
  importance: number; // 1..5
  created_at: string;
}

// ---------- Skills ----------
export interface SkillRecord {
  id: string;
  name: string;
  kind: 'skill' | 'mcp-server' | 'hook' | 'subagent' | 'plugin';
  description: string | null;
  install_cmd: string | null;
  source_url: string | null;
  tags: string[] | null;
  installed_on: string[] | null; // agent names
  created_at: string;
}

export interface DashboardStats {
  agentsOnline: number;
  agentsTotal: number;
  eventsToday: number;
  leadsTotal: number;
  leadsNew: number;
  pipelineValue: number;
  mrr: number;
  openTasks: number;
  activeCampaigns: number;
  activeWorkflows: number;
  workflowFails: number;
  liveVoiceAgents: number;
  liveSites: number;
}
