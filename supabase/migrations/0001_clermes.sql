-- Clermes Command schema. All tables prefixed cc_ to coexist with the existing project.
-- Realtime is enabled on cc_events / cc_agents / cc_commands for the live fleet feed.

create extension if not exists "pgcrypto";

-- ---------- Fleet ----------
create table if not exists cc_agents (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  kind text not null default 'claude-code',
  host text not null default 'unknown',
  status text not null default 'offline',
  current_task text,
  model text,
  last_seen timestamptz not null default now(),
  session_meta jsonb,
  created_at timestamptz not null default now()
);

create table if not exists cc_events (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid references cc_agents(id) on delete set null,
  agent_name text not null,
  type text not null,
  title text not null,
  body text,
  meta jsonb,
  created_at timestamptz not null default now()
);
create index if not exists cc_events_created_idx on cc_events (created_at desc);
create index if not exists cc_events_agent_idx on cc_events (agent_name);

create table if not exists cc_commands (
  id uuid primary key default gen_random_uuid(),
  agent_name text not null,
  kind text not null default 'prompt',
  payload text not null,
  status text not null default 'queued',
  result text,
  created_at timestamptz not null default now(),
  delivered_at timestamptz,
  completed_at timestamptz
);
create index if not exists cc_commands_poll_idx on cc_commands (agent_name, status);

-- ---------- CRM ----------
create table if not exists cc_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text, title text, email text, phone text, website text,
  source text,
  stage text not null default 'new',
  score int not null default 0,
  value_estimate numeric,
  niche text,
  notes text,
  enrichment jsonb,
  owner_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists cc_deals (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references cc_leads(id) on delete set null,
  name text not null,
  service text not null default 'retainer',
  stage text not null default 'discovery',
  value numeric not null default 0,
  mrr numeric not null default 0,
  close_date timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

-- ---------- Projects ----------
create table if not exists cc_projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  client text,
  kind text not null default 'internal',
  status text not null default 'active',
  health text not null default 'green',
  due_date timestamptz,
  description text,
  repo_url text,
  deploy_url text,
  created_at timestamptz not null default now()
);

create table if not exists cc_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references cc_projects(id) on delete cascade,
  title text not null,
  status text not null default 'todo',
  assignee text,
  priority text not null default 'med',
  due_date timestamptz,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Campaigns ----------
create table if not exists cc_campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  channel text not null default 'email',
  status text not null default 'draft',
  niche text, offer text,
  daily_cap int not null default 25,
  stats jsonb not null default '{"sent":0,"opened":0,"replied":0,"booked":0}',
  n8n_workflow_id text,
  created_at timestamptz not null default now()
);

create table if not exists cc_sequence_steps (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references cc_campaigns(id) on delete cascade,
  step_no int not null default 1,
  wait_days int not null default 0,
  channel text not null default 'email',
  subject text,
  template text not null default ''
);

-- ---------- Automation ----------
create table if not exists cc_workflows (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  engine text not null default 'n8n',
  external_id text,
  status text not null default 'active',
  purpose text,
  last_run timestamptz,
  runs_24h int not null default 0,
  fails_24h int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- Voice ----------
create table if not exists cc_voice_agents (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  client text,
  provider text not null default 'elevenlabs',
  external_agent_id text,
  voice_id text, voice_name text,
  phone_number text,
  system_prompt text not null default '',
  first_message text,
  tools jsonb,
  status text not null default 'draft',
  minutes_month numeric not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists cc_voice_calls (
  id uuid primary key default gen_random_uuid(),
  voice_agent_id uuid references cc_voice_agents(id) on delete cascade,
  caller text,
  duration_s int not null default 0,
  outcome text,
  transcript text,
  created_at timestamptz not null default now()
);

-- ---------- Sites ----------
create table if not exists cc_sites (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  client text,
  domain text,
  status text not null default 'brief',
  stack text,
  deploy_url text,
  monthly_fee numeric not null default 0,
  brief text,
  created_at timestamptz not null default now()
);

-- ---------- Docs / Brain / Skills ----------
create table if not exists cc_docs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  kind text not null default 'note',
  content text not null default '',
  tags text[],
  source_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists cc_memories (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  kind text not null default 'fact',
  tags text[],
  source_agent text,
  importance int not null default 3,
  created_at timestamptz not null default now()
);

create table if not exists cc_skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text not null default 'skill',
  description text,
  install_cmd text,
  source_url text,
  tags text[],
  installed_on text[],
  created_at timestamptz not null default now()
);

-- ---------- Realtime + RLS ----------
alter publication supabase_realtime add table cc_events;
alter publication supabase_realtime add table cc_agents;
alter publication supabase_realtime add table cc_commands;

-- Single-operator hub: enable RLS, allow the service role (bypasses RLS) for writes,
-- and permit anon read so the dashboard renders. Tighten later with auth if multi-user.
do $$
declare t text;
begin
  foreach t in array array[
    'cc_agents','cc_events','cc_commands','cc_leads','cc_deals','cc_projects','cc_tasks',
    'cc_campaigns','cc_sequence_steps','cc_workflows','cc_voice_agents','cc_voice_calls',
    'cc_sites','cc_docs','cc_memories','cc_skills'
  ]
  loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "cc_read" on %I', t);
    execute format('create policy "cc_read" on %I for select using (true)', t);
    execute format('drop policy if exists "cc_anon_ingest" on %I', t);
  end loop;
  -- Allow anon inserts only on the ingestion/command surfaces (protected by app token).
  execute 'create policy "cc_anon_ingest" on cc_events for insert with check (true)';
  execute 'create policy "cc_anon_ingest" on cc_agents for insert with check (true)';
  execute 'create policy "cc_anon_ingest_u" on cc_agents for update using (true)';
  execute 'create policy "cc_anon_ingest" on cc_commands for insert with check (true)';
  execute 'create policy "cc_anon_ingest_u" on cc_commands for update using (true)';
end $$;
