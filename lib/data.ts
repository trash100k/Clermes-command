// Unified data layer. Every page reads through these functions; they hit Supabase when
// configured and fall back to the demo dataset otherwise, so the hub always renders.

import { getServerSupabase } from './supabase';
import * as demo from './demo-data';
import type {
  AgentInstance, AgentEvent, AgentCommand, Lead, Deal, Project, ProjectTask,
  Campaign, SequenceStep, WorkflowRecord, VoiceAgent, VoiceCall, Site, Doc, Memory,
  SkillRecord, DashboardStats,
} from './types';

export const dynamic = 'force-dynamic';

async function fetchTable<T>(table: string, demoRows: T[], order = 'created_at', limit = 200): Promise<T[]> {
  const sb = getServerSupabase();
  if (!sb) return demoRows;
  const { data, error } = await sb.from(table).select('*').order(order, { ascending: false }).limit(limit);
  if (error || !data) return demoRows;
  return data as T[];
}

export const getAgents = () => fetchTable<AgentInstance>('cc_agents', demo.demoAgents, 'last_seen');
export const getEvents = (limit = 100) => fetchTable<AgentEvent>('cc_events', demo.demoEvents, 'created_at', limit);
export const getCommands = () => fetchTable<AgentCommand>('cc_commands', demo.demoCommands);
export const getLeads = () => fetchTable<Lead>('cc_leads', demo.demoLeads, 'updated_at');
export const getDeals = () => fetchTable<Deal>('cc_deals', demo.demoDeals);
export const getProjects = () => fetchTable<Project>('cc_projects', demo.demoProjects);
export const getTasks = () => fetchTable<ProjectTask>('cc_tasks', demo.demoTasks, 'updated_at');
export const getCampaigns = () => fetchTable<Campaign>('cc_campaigns', demo.demoCampaigns);
export const getSequenceSteps = () => fetchTable<SequenceStep>('cc_sequence_steps', demo.demoSteps, 'step_no');
export const getWorkflows = () => fetchTable<WorkflowRecord>('cc_workflows', demo.demoWorkflows);
export const getVoiceAgents = () => fetchTable<VoiceAgent>('cc_voice_agents', demo.demoVoiceAgents);
export const getVoiceCalls = () => fetchTable<VoiceCall>('cc_voice_calls', demo.demoCalls);
export const getSites = () => fetchTable<Site>('cc_sites', demo.demoSites);
export const getDocs = () => fetchTable<Doc>('cc_docs', demo.demoDocs, 'updated_at');
export const getMemories = () => fetchTable<Memory>('cc_memories', demo.demoMemories);
export const getSkills = () => fetchTable<SkillRecord>('cc_skills', demo.demoSkills);

export async function getDoc(id: string): Promise<Doc | null> {
  const sb = getServerSupabase();
  if (!sb) return demo.demoDocs.find((d) => d.id === id) ?? null;
  const { data } = await sb.from('cc_docs').select('*').eq('id', id).maybeSingle();
  return (data as Doc | null) ?? demo.demoDocs.find((d) => d.id === id) ?? null;
}

export async function getAgent(id: string): Promise<AgentInstance | null> {
  const sb = getServerSupabase();
  if (!sb) return demo.demoAgents.find((a) => a.id === id) ?? null;
  const { data } = await sb.from('cc_agents').select('*').eq('id', id).maybeSingle();
  return (data as AgentInstance | null) ?? null;
}

const DAY_MS = 86_400_000;

export async function getDashboardStats(): Promise<DashboardStats> {
  const [agents, events, leads, deals, tasks, campaigns, workflows, voice, sites] = await Promise.all([
    getAgents(), getEvents(200), getLeads(), getDeals(), getTasks(), getCampaigns(), getWorkflows(), getVoiceAgents(), getSites(),
  ]);
  const dayAgo = Date.now() - DAY_MS;
  return {
    agentsOnline: agents.filter((a) => a.status === 'online' || a.status === 'working').length,
    agentsTotal: agents.length,
    eventsToday: events.filter((e) => new Date(e.created_at).getTime() > dayAgo).length,
    leadsTotal: leads.length,
    leadsNew: leads.filter((l) => new Date(l.created_at).getTime() > dayAgo).length,
    pipelineValue: deals.filter((d) => d.stage !== 'closed_lost' && d.stage !== 'closed_won').reduce((s, d) => s + d.value, 0),
    mrr: deals.filter((d) => d.stage === 'closed_won').reduce((s, d) => s + d.mrr, 0),
    openTasks: tasks.filter((t) => t.status !== 'done').length,
    activeCampaigns: campaigns.filter((c) => c.status === 'active').length,
    activeWorkflows: workflows.filter((w) => w.status === 'active').length,
    workflowFails: workflows.reduce((s, w) => s + w.fails_24h, 0),
    liveVoiceAgents: voice.filter((v) => v.status === 'live').length,
    liveSites: sites.filter((s) => s.status === 'live').length,
  };
}
