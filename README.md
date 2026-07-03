# Clermes Command

**One brain, one wall, one hub — for a whole AI-automation agency run by a solo operator and a fleet of Claude agents.**

Clermes Command is a Vercel-hosted, Supabase-backed control hub that unifies everything a Claude-powered agency needs to run: a **live fleet monitor** for every Claude Code / Hermes / browser / voice instance, a **CRM**, an **Asana-style project board**, **outreach campaigns**, an **n8n automation panel**, an **ElevenLabs voice-agent builder**, a **website builder**, a **research vault**, a **shared brain (memory)**, a **Skill Beam** for pushing skills to any instance, **Wispr-Flow-style dictation**, and an **RSVP speed-reader** built into every doc.

It is CRM ∪ Asana ∪ Notion ∪ monitoring ∪ automation ∪ voice ∪ web-builder — collapsed into a single next-gen command center with a **live stream-of-consciousness feed** of what your whole agent fleet is thinking and doing, right now.

---

## What's in the box

| Module | Route | What it does |
|---|---|---|
| **Mission Control** | `/` | KPI wall + live feed + fleet snapshot + "needs attention" |
| **Agent Fleet** | `/fleet` | Every instance, live status, command dispatch, command queue |
| **Unified Brain** | `/brain` | Shared memory every agent reads/writes via MCP (pgvector-ready) |
| **CRM & Leads** | `/crm` | Leads table + enrichment + pipeline kanban |
| **Campaigns** | `/campaigns` | Outreach → sequence → nurture, with per-step stats |
| **Projects** | `/projects` | Asana-style board — humans *and* agents on the same tasks |
| **Voice Agents** | `/voice` | ElevenLabs agent builder, call logs, per-client resell |
| **Website Builder** | `/sites` | Brief → generate → one-click deploy to Vercel |
| **Automation** | `/automation` | Every n8n workflow, execution + failure monitor |
| **Research Vault** | `/research` | Notion-style docs & SOPs, each with an RSVP reader |
| **Skill Beam** | `/skills` | Push any skill / MCP / hook to any chat instance, fleet-wide |
| **RSVP Reader** | `/reader` | Speed-read anything, Spritz-style |
| **Connect Kit** | `/connect` | One-liner to enroll any machine + live dictation |

Backing APIs: `/api/ingest` (fleet telemetry in), `/api/commands` (command queue in/out), `/api/dictation/clean` (AI cleanup), `/api/health`, and `public/connect/install.sh` (the fleet agent installer).

---

## Deploy to Vercel

The app is deploy-ready and **renders in demo mode with zero configuration**, so you can ship it
first and wire the backend after.

**One-click (recommended):** [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/trash100k/clermes-command)
→ or in the Vercel dashboard, **Add New → Project → import `trash100k/clermes-command`** (Next.js is
auto-detected; no build config needed).

**CLI:**
```bash
npm i -g vercel
vercel login
vercel --prod           # from the repo root
```

**Then flip it to live** by adding these env vars in Vercel → Project → Settings → Environment
Variables (Supabase project `bzpxudpmksnawmaanxal` is already provisioned + seeded):
```
NEXT_PUBLIC_SUPABASE_URL       = https://bzpxudpmksnawmaanxal.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY  = <publishable/anon key from Supabase → Project Settings → API>
SUPABASE_SERVICE_ROLE_KEY      = <service role key>   # recommended for RLS-safe writes
CLERMES_INGEST_TOKEN           = <any long random string>
ANTHROPIC_API_KEY              = <optional — enables AI dictation cleanup>
```
Redeploy and the same UI switches from the simulated dataset to your real, realtime Supabase data.

> Note: this build was verified locally (clean `next build`, all 18 routes 200, DB-level anon
> read/write confirmed on the live Supabase project). The final `vercel deploy` needs your Vercel
> login — it can't be run from an automated session without your token.

## Quickstart

```bash
npm install
npm run dev          # → http://localhost:3000  (runs in demo mode, no config needed)
```

**Demo mode** (zero env vars) renders the entire hub with a living, simulated dataset and a
stream that visibly breathes — perfect for a first look or a portfolio demo.

**Live mode**: set the env vars below (copy `.env.example` → `.env.local`) and the same UI
reads/writes real Supabase data with a true realtime fleet feed.

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>   # server-only; for RLS-safe writes
CLERMES_INGEST_TOKEN=<random-long-string>       # gates the fleet ingestion endpoint
ANTHROPIC_API_KEY=<optional — enables AI dictation cleanup>
```

The schema lives in `supabase/migrations/0001_clermes.sql` (all tables prefixed `cc_`, realtime
enabled on `cc_events` / `cc_agents` / `cc_commands`).

---

## Connect a machine to the fleet

On any box running Claude Code (Chromebook terminal, VPS, wherever):

```bash
export CLERMES_HUB_URL="https://<your-hub>.vercel.app"
export CLERMES_AGENT_NAME="vps-hetzner-01"
export CLERMES_AGENT_TOKEN="<your CLERMES_INGEST_TOKEN>"
curl -fsSL "$CLERMES_HUB_URL/connect/install.sh" | bash
```

This installs `clermes-agentd` + a Claude Code hook pack. Hooks stream every event
(SessionStart / PostToolUse / Stop / Notification) to `/api/ingest`; the daemon long-polls
`/api/commands` and injects prompts back into the session. **No server to operate** — the
transport is Supabase, so the hub itself is stateless and deploys cleanly on Vercel.

---

## Architecture in one breath

```
 Claude Code / Hermes / browser / voice instances
        │  hooks + heartbeats (Bearer token)
        ▼
   POST /api/ingest ───────────► cc_events / cc_agents  (Supabase Postgres)
                                        │
                                Supabase Realtime (postgres_changes)
                                        │
        ┌───────────────────────────────▼──────────────────────────┐
        │            Clermes Command (Next.js on Vercel)            │
        │   live feed · fleet wall · CRM · projects · campaigns ·   │
        │   voice · sites · automation · brain · skill beam · RSVP  │
        └───────────────────────────────┬──────────────────────────┘
                                        │  dispatch
   GET/PATCH /api/commands ◄─────── cc_commands ◄──── agentd poll → tmux send-keys / Agent SDK
```

Full detail in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## The research that shaped this

- [`docs/RESEARCH.md`](docs/RESEARCH.md) — the open-source repo stack we mined, per module, with
  exactly *what to steal* and *how to integrate* (Happy, AgentAPI, Claude Agent SDK, superpowers,
  the plugin marketplace, MetaMCP, Twenty CRM, Puck, Pipecat, Langfuse, Puck, mem0/Letta, and more).
- [`docs/10X-AND-HOLES.md`](docs/10X-AND-HOLES.md) — two rounds of "10 ways to 10× this," the
  holes open-source doesn't fill, and what we build ourselves.
- [`docs/REVENUE-PLAYBOOK.md`](docs/REVENUE-PLAYBOOK.md) — the agency business model the hub is
  built to run: services, pricing, margins, and the highest-leverage side hustles.

---

## Security posture (single-operator default)

RLS is on for every table. Read is public (single-operator dashboard); writes to the ingestion
surfaces (`cc_events`, `cc_agents`, `cc_commands`) are open at the DB layer but gated at the app
layer by `CLERMES_INGEST_TOKEN`. **To harden for multi-user / production:** set
`SUPABASE_SERVICE_ROLE_KEY` (so all app writes go through the service role and bypass RLS), then
drop the anon `INSERT`/`UPDATE` policies on those three tables and add Supabase Auth. See the
comments in `supabase/migrations/0001_clermes.sql`.

Built to be extended — every module is a thin, typed Next.js page over `lib/data.ts`, which swaps
demo data for Supabase automatically. Add a table, add a getter, ship a page.
