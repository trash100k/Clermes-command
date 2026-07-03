# Architecture

Clermes Command is a **stateless Next.js app on Vercel** over a **Supabase Postgres + Realtime**
backend. There is deliberately **no long-lived server** — the whole fleet transport is Supabase, so
the hub deploys as ordinary serverless functions and static pages.

## Layers

```
┌─ Presentation ──────────────────────────────────────────────────────────┐
│  Next.js 15 App Router (RSC). One page per module under app/.            │
│  Client components only where interactivity is needed:                   │
│    LiveFeed (realtime), CommandBar, SkillBeam, Dictation, Rsvp.          │
├─ Data access ───────────────────────────────────────────────────────────┤
│  lib/data.ts — ONE seam. Every getter tries Supabase, falls back to      │
│  lib/demo-data.ts. This is why the app renders with zero config.         │
│  lib/supabase.ts — server (service-role/anon) + browser (anon) clients.  │
├─ APIs (serverless) ─────────────────────────────────────────────────────┤
│  /api/ingest   — fleet telemetry in  (hooks POST here; upserts agent +   │
│                  inserts event; Bearer CLERMES_INGEST_TOKEN)             │
│  /api/commands — command queue (POST enqueue · GET poll+deliver ·        │
│                  PATCH complete)                                          │
│  /api/dictation/clean — raw ASR → LLM/local cleanup                      │
│  /api/health   — mode + liveness                                         │
├─ Data ──────────────────────────────────────────────────────────────────┤
│  Supabase Postgres, cc_* tables. Realtime on cc_events/cc_agents/        │
│  cc_commands. RLS on; anon read, token-gated ingest write.               │
├─ Fleet edge ────────────────────────────────────────────────────────────┤
│  public/connect/install.sh installs clermes-agentd + a Claude Code hook  │
│  pack on each machine. Hooks stream events; the daemon polls commands.   │
└──────────────────────────────────────────────────────────────────────────┘
```

## The fleet loop (the core innovation)

**Inbound (agents → hub):** Claude Code hooks (`SessionStart`, `PostToolUse`, `Stop`,
`Notification`) run `clermes-report`, which POSTs a small JSON event to `/api/ingest`. The route
**upserts a heartbeat** into `cc_agents` (so the machine appears live with its host/model/current
task) and **inserts the event** into `cc_events`. Supabase Realtime fans the insert out over
`postgres_changes`; `components/LiveFeed.tsx` is subscribed and prepends it with a flash — the
**stream of consciousness**.

**Outbound (hub → agents):** dispatching from `/fleet` (or beaming a skill from `/skills`) POSTs to
`/api/commands`, which inserts a `queued` row into `cc_commands` targeting an agent name or `*`
(broadcast). `clermes-agentd` long-polls `GET /api/commands?agent=<name>`, which atomically flips
matching rows to `delivered`, and injects the payload into a running `claude` tmux session via
`tmux send-keys` (or, for SDK runners, as streaming input). The daemon reports results back with
`PATCH`. This is a **durable, serverless command queue** — the piece no existing OSS orchestrator
ships, because they all assume a live websocket server.

## Why Supabase-as-broker (vs Happy/claudewerk/disler's own servers)

Every comparable project (happy-server, disler's Bun server, claudewerk's broker) runs a stateful
WebSocket/SSE process. That's incompatible with a Vercel-hosted hub. Using **Supabase Realtime +
Postgres + serverless routes** as the transport means: no server to operate, identical enrollment
on Chromebook/VPS/browser, and the fleet events live in the *same database* as CRM/projects/campaigns
— so an agent's activity can JOIN to the client/deal/task it's working on. That join is the moat.

## Demo mode ⇄ live mode

`lib/data.ts` is the only place that knows about the backend. With no `NEXT_PUBLIC_SUPABASE_URL`,
every getter returns `lib/demo-data.ts` and `LiveFeed` runs a simulator; with env set, the same
getters read Supabase and `LiveFeed` subscribes to real inserts. **No page or component changes
between modes.** This makes the deploy safe (always renders) and the path to live trivial (add env).

## Data model (cc_* tables)

`cc_agents`, `cc_events`, `cc_commands` (fleet) · `cc_leads`, `cc_deals` (CRM) · `cc_projects`,
`cc_tasks` (PM) · `cc_campaigns`, `cc_sequence_steps` (outreach) · `cc_workflows` (automation) ·
`cc_voice_agents`, `cc_voice_calls` (voice) · `cc_sites` (web) · `cc_docs` (vault) · `cc_memories`
(brain) · `cc_skills` (skill beam). Full DDL: `supabase/migrations/0001_clermes.sql`.

## Extending

Add a table → add a getter in `lib/data.ts` (with a demo fallback array) → add a page under `app/`.
Types live in `lib/types.ts`. The design system is a single hand-rolled `app/globals.css` (no UI
lib), so components stay dependency-light and theme-consistent.

## Security

- RLS on all tables. `SELECT using(true)` = single-operator public read.
- Ingest surfaces (`cc_events`/`cc_agents`/`cc_commands`) allow anon `INSERT`/`UPDATE` so
  `clermes-agentd` can write without a service key; the **app-layer `CLERMES_INGEST_TOKEN`** gates
  `/api/ingest`.
- **Hardening:** set `SUPABASE_SERVICE_ROLE_KEY` → all app writes bypass RLS via the service role →
  drop the anon insert/update policies → add Supabase Auth for multi-user. Client secrets
  (ElevenLabs/n8n/etc.) belong in **Supabase Vault**, injected per-client at task time.
