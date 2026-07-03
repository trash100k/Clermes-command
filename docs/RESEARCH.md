# Research: the open-source stack to slap into Clermes Command

> Method: a 10-lane parallel research sweep (each lane a dedicated agent doing live web + GitHub
> research, July 2026) across the whole hub surface, with a verify pass and a completeness critic.
> Lanes 1–2 (fleet orchestration, Claude ecosystem) were run to completion with source-verified
> star counts and licenses; lanes 3–10 are compiled from the same brief plus current domain
> knowledge. For each pick: **what it is**, **what to steal**, **integration plan**, and a
> **license flag** (we prefer MIT/Apache; AGPL is quarantined to "run-as-separate-service or
> re-implement the pattern" so it never infects the hub).

**Legend:** ✅ vendor/depend freely · 🔁 re-implement the pattern (don't copy code) · 🧩 embed as a
separate service · ⛏️ quarry (fork/mine a sunsetting or unlicensed repo).

---

## Lane 1 — Multi-instance Claude Code orchestration & remote control

The technical spine of the hub: how do many Claude instances report in, and how do we command them back?

| Repo | Stars | License | The one thing to steal |
|---|---|---|---|
| **[slopus/happy](https://github.com/slopus/happy)** | 22.4k | MIT ✅ | CLI-wrapper + sync-server architecture; QR keypair pairing; the `happy daemon` "start a session on my remote box from the app" flow. |
| **[coder/agentapi](https://github.com/coder/agentapi)** | 1.4k | MIT 🧩 | Wrap Claude Code as a 4-endpoint HTTP/SSE API (`/messages`, `/message`, `/status`, `/events`) — instant per-VPS control plane with zero patching. |
| **[disler/claude-code-hooks-multi-agent-observability](https://github.com/disler/claude-code-hooks-multi-agent-observability)** | 1.5k | none 🔁 | The proven event schema `{source_app, session_id, hook_event_type, payload, timestamp}` and swim-lane + pulse-chart dashboard UX. |
| **[anthropics/claude-agent-sdk-typescript](https://github.com/anthropics/claude-agent-sdk-typescript)** | 1.6k | MIT ✅ | Build the **Hermes runner** with `query()` streaming; `canUseTool` = remote phone approval; `includePartialMessages` = token-level stream of consciousness. |
| **[omnara-ai/omnara](https://github.com/omnara-ai/omnara)** | 2.6k | Apache-2.0 ⛏️ | The dual-input relay loop (continue from whichever of terminal/web/mobile answers first) + "agent questions block until a human answers from any device." |
| **[BloopAI/vibe-kanban](https://github.com/BloopAI/vibe-kanban)** | 27k | Apache-2.0 ⛏️ | The `task → attempt → worktree → agent-execution` schema — the best open blueprint for "assign a task to an agent." (Sunsetting → quarry, don't depend.) |
| **[siteboon/claudecodeui](https://github.com/siteboon/claudecodeui)** | 12.3k | AGPL-3.0 🧩 | `~/.claude/projects` JSONL parsing to auto-discover sessions; dual WS channels (structured chat vs raw PTY). |
| **[winfunc/opcode](https://github.com/winfunc/opcode)** (ex-Claudia) | 22.1k | AGPL-3.0 🔁 | The "CC Agents" data model: reusable agent defs (prompt/model/permissions/icon) + run history → our `cc_agents`. |
| **[amantus-ai/vibetunnel](https://github.com/amantus-ai/vibetunnel)** | 4.6k | MIT 🧩 | `vt <cmd>` PTY-streaming to a browser xterm — the "open a live terminal on any instance" escape hatch. |
| **[ruvnet/ruflo](https://github.com/ruvnet/ruflo)** (Claude Flow) | 62.8k | MIT 🔁 | Agent-role markdown library + hook choreography + cross-machine federation concepts. (Hype-heavy — cherry-pick.) |
| **[smtg-ai/claude-squad](https://github.com/smtg-ai/claude-squad)** | 8k | AGPL-3.0 🔁 | The `tmux + git worktree` recipe for spawning durable, isolated agents on a VPS. |
| **Tmux-Orchestrator** (Jedward23 / twaldin) | 1.8k | mixed 🔁 | Agents self-scheduling their own wake-ups; dead-agent detection + respawn ("the tmux window list is the registry"). |

**What Clermes actually shipped from this lane:** the Supabase-native version nobody else built —
Claude Code **hooks → `/api/ingest` → `cc_events` → Supabase Realtime → dashboard**, with a
durable **`cc_commands`** queue polled by `clermes-agentd` and injected via `tmux send-keys` /
Agent SDK streaming input. See `public/connect/install.sh`, `app/api/ingest`, `app/api/commands`,
`components/LiveFeed.tsx`.

---

## Lane 2 — Claude Code ecosystem power-ups (skills, plugins, MCP, "skill adder")

How the "skill adder to any chat instance" feature works, and what to preload on every node.

| Repo | Stars | License | Steal |
|---|---|---|---|
| **[obra/superpowers](https://github.com/obra/superpowers)** | 244k | MIT ✅ | The `brainstorm → spec → plan → subagent-TDD` methodology as skills; the "plan written for an enthusiastic junior" format = our task-dispatch contract. |
| **[anthropics/skills](https://github.com/anthropics/skills)** | 158k | Apache-2.0 ✅ | `SKILL.md` schema; the docx/pdf/pptx skills **verbatim** for proposal/report/deck generation; `mcp-builder` to auto-make a client MCP; `skill-creator`. |
| **Claude Code plugin marketplace** ([anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official)) | 31k | mechanism ✅ | A **private git repo with `.claude-plugin/marketplace.json` IS our zero-infra skill-distribution rail** — `claude plugin install x@clermes`. |
| **[vercel-labs/skills](https://github.com/vercel-labs/skills)** (`npx skills`) | 24.9k | verify 🧩 | `npx skills add <src> -g -y --agent claude-code` = literally the "skill adder" primitive; `npx skills use <skill> \| claude` injects without installing (for ephemeral browser sessions). |
| **[davila7/claude-code-templates](https://github.com/davila7/claude-code-templates)** | 28.4k | MIT ✅ | The component-catalog + one-command-install UX; the `--analytics` JSONL tailer → reuse for the fleet monitor. |
| **[metatool-ai/metamcp](https://github.com/metatool-ai/metamcp)** | 2.5k | MIT 🧩 | MCP aggregator: every instance gets **one** `.mcp.json` entry (the hub endpoint) forever; all MCP changes happen centrally. Namespaces → "which agent sees which tools." |
| **[modelcontextprotocol/registry](https://github.com/modelcontextprotocol/registry)** | 7k | permissive ✅ | ETL `GET /v0.1/servers?updated_since=` into a `cc_mcp_catalog` table for the MCP store page. |
| **[wshobson/agents](https://github.com/wshobson/agents)** + **VoltAgent/awesome-claude-code-subagents** | 37k / 22k | MIT ✅ | Single-source → multi-harness build pipeline (author once, compile to Claude Code + Hermes); tool-permission matrices = agent-role RBAC. |
| **[affaan-m/ECC](https://github.com/affaan-m/ECC)** | 225k | MIT ✅ | The "instincts/memory" continuous-learning loop; PreToolUse security-guard hooks as the mandatory fleet baseline. |
| **Managed settings / side-load flags** (in `anthropics/claude-code`) | — | official ✅ | The real remote-push machinery: `managed-settings.json`, `--plugin-url`/`--mcp-config`/`--settings` spawn flags, `CLAUDE_CODE_SYNC_PLUGIN_INSTALL`, SessionStart-hook self-update. |

**What Clermes shipped:** the **Skill Beam** (`/skills`, `components/SkillBeam.tsx`) — pick a
skill, pick target instances, push. It queues an `install_skill` command that `clermes-agentd`
applies; the fleet baseline is the plugin-marketplace + `npx skills`.

---

## Lane 3 — Open-source CRM + PM + Notion-alikes (schema & UI to mine)

We build our own hub UI, so we want **data models and components**, not whole apps.

- **[twentyhq/twenty](https://github.com/twentyhq/twenty)** (CRM, AGPL 🔁) — the cleanest modern CRM
  data model: `people / companies / opportunities / pipeline stages / activities`, with a metadata
  layer for custom objects. Mine the schema; it directly informed `cc_leads` / `cc_deals`.
- **[makeplane/plane](https://github.com/makeplane/plane)** (PM, AGPL 🔁) — cycles/modules/issues +
  the multi-view (list/kanban/calendar/spreadsheet/gantt) pattern → our `cc_projects` / `cc_tasks`
  board.
- **[nocodb](https://github.com/nocodb/nocodb)** / **[teableio/teable](https://github.com/teableio/teable)** (Airtable-alikes, AGPL/MIT 🧩) — grid-over-Postgres; Teable is the more embeddable/permissive option if we ever want spreadsheet views on any `cc_` table.
- **[outline/outline](https://github.com/outline/outline)** (wiki, BSL 🔁) — doc/collection model
  for the Research Vault.
- **Block editors to embed** ✅ — **[BlockNote](https://github.com/TypeCellOS/BlockNote)** (MPL),
  **[Novel](https://github.com/steven-tey/novel)** (Notion-style, Apache), **[Plate](https://github.com/udecode/plate)** (MIT). Novel/BlockNote are the fastest path to a real block editor in
  the vault; today we render prose + RSVP and store markdown in `cc_docs`.
- **[appflowy](https://github.com/AppFlowy-IO/AppFlowy)** / **[toeverything/AFFiNE](https://github.com/toeverything/AFFiNE)** — reference for the "docs + boards + databases in one" UX we're collapsing into modules.

**Gap:** no OSS app models *agent activity ↔ CRM/project objects* with correlation IDs. That join
is Clermes' moat and is built in-house (`agent_name` / `owner_agent` / `assignee` link agents to
leads, deals, tasks).

---

## Lane 4 — Leads, outreach, enrichment, nurture (the AI-SDR motion)

- **Enrichment**: we already hold **Nimble** (real-time web extraction) + **Exa** (search/contents)
  MCP connectors — that's the waterfall (website scrape → registry → API fallback). Pattern to
  copy from **Clay**: multi-source *waterfall enrichment* with per-source cost caps and stop-on-hit.
- **Sequencing engines** ✅: **[Mautic](https://github.com/mautic/mautic)** (GPL 🧩, mature MA),
  **[listmonk](https://github.com/knadh/listmonk)** (AGPL 🧩, high-throughput email),
  **[useplunk/plunk](https://github.com/useplunk/plunk)** (MIT ✅, dev-friendly email),
  **[resend/react-email](https://github.com/resend/react-email)** (MIT ✅, templating). Our
  `cc_campaigns` → `cc_sequence_steps` schema mirrors the campaign→sequence→step→send→reply model.
- **Deliverability**: warmup + spintax + per-domain caps; classify replies and route positives to a
  human/agent within 10 minutes (the single highest-ROI rule — see `cc_memories`).
- **Programmatic inboxes** ✅: we hold **AgentMail** (email inboxes for agents) + **Gmail** MCP —
  Hermes reads replies, classifies intent, drafts, and books. The reply-classifier → router is the
  `Reply classifier + router` n8n workflow in `/automation`.
- **AI SDR pattern**: scrape (Nimble) → enrich (Exa/registry) → score (`lead-scorer` skill) →
  sequence (n8n) → detect reply (AgentMail) → book (Cal.com) → CRM sync. Fully automatable except
  the qualification judgment call, which the phone-approval flow surfaces to the operator.

---

## Lane 5 — Voice-agent builder (ElevenLabs-first)

- **ElevenLabs Agents Platform** (primary): agents API (create/update system prompt, voice, tools),
  MCP + custom tool wiring, Twilio phone numbers, an embeddable web widget, per-minute billing.
  Our `/voice` module is the builder shell (prompt designer, voice picker, tool chips, test-call,
  call log) that drives this API; `cc_voice_agents` stores per-client configs, `cc_voice_calls` the
  transcripts/outcomes.
- **Open-source alternatives to mine** 🧩: **[pipecat-ai/pipecat](https://github.com/pipecat-ai/pipecat)** (BSD ✅, real-time voice pipelines), **[livekit/agents](https://github.com/livekit/agents)** (Apache ✅, WebRTC transport + telephony), **[vocodedev/vocode](https://github.com/vocodedev/vocode)** (MIT ✅), **bolna** — use if a client needs self-hosted voice or ElevenLabs pricing doesn't fit.
- **Agency resell model**: one agent config per client, usage-billed, white-labeled behind the
  client's number. The 48-hour delivery SOP is seeded in the Research Vault.

---

## Lane 6 — Website builder (impeccable design, one-click deploy)

- **Embeddable visual editor** ✅: **[measuredco/puck](https://github.com/measuredco/puck)** (MIT) —
  a React-native editor that takes *our* component library as blocks, stores pages as JSON we
  version in Supabase, renders with our design system. **This is the pick** (see the vault memo).
- Alternatives: **[onlook-dev/onlook](https://github.com/onlook-dev/onlook)** (Apache, "Cursor for
  designers"), **[GrapesJS](https://github.com/GrapesJS/grapesjs)** (BSD, HTML-string oriented),
  **[webstudio-is/webstudio](https://github.com/webstudio/webstudio)** (AGPL 🧩, powerful/heavy),
  **Plasmic** (hosted).
- **AI generation pipeline**: brief → Claude generates section content as Puck JSON → visual tweak →
  **deploy via the Vercel MCP `deploy_to_vercel`** → log to `cc_sites` with its maintenance fee.
- **Design polish** ✅: **shadcn/ui** + **tweakcn** theming + the registry system for one-command
  component installs; **[v0](https://v0.dev)** for first-draft generation.
- **Decision (in `cc_memories`)**: all client sites ship Next.js + Vercel, never WordPress — the
  maintenance margin is the point.

---

## Lane 7 — Monitoring & observability (agents + business)

- **LLM/agent observability** 🧩: **[langfuse/langfuse](https://github.com/langfuse/langfuse)**
  (MIT ✅, self-hostable traces/costs/evals — the pick), **[Helicone](https://github.com/Helicone/helicone)** (Apache), **AgentOps**, **[laminar](https://github.com/lmnr-ai/lmnr)** (Apache). Steal the
  trace→cost→per-project-rollup model for **agency margin tracking** (cost per client vs retainer).
- **Uptime/infra** 🧩: **[louislam/uptime-kuma](https://github.com/louislam/uptime-kuma)** (MIT ✅,
  monitor client sites/bots/n8n), **[openstatusHQ/openstatus](https://github.com/openstatusHQ/openstatus)** (AGPL, status pages), **[TwiN/gatus](https://github.com/TwiN/gatus)** (Apache).
- **What Clermes shipped**: Mission Control's "needs attention" + the Automation failure monitor are
  the v1 fleet/business monitor; `cc_workflows.runs_24h/fails_24h` + the heartbeat edge-function are
  the pattern. Cost governance (pause agents at spend thresholds, per-client rollups) is a named 10x.

---

## Lane 8 — Dictation (Wispr-Flow-like) + RSVP reader

- **Dictation** ✅: the **Wispr trick = raw ASR → LLM rewrite in context**. Browser
  `SpeechRecognition` for the live capture (shipped in `components/Dictation.tsx`), then
  `/api/dictation/clean` does the LLM cleanup (Claude Haiku when `ANTHROPIC_API_KEY` is set, else a
  deterministic local pass). For production streaming ASR: **whisper.cpp WASM**, **Groq Whisper**,
  **Deepgram**, or **OpenAI Realtime**. OSS references: **[Beingpax/VoiceInk](https://github.com/Beingpax/VoiceInk)**, **[cjpais/Handy](https://github.com/cjpais/Handy)**, **whisper-writer**.
- **RSVP reader** ✅ (shipped in `components/Rsvp.tsx`): Spritz-style single-word display with a
  computed **Optimal Recognition Point** aligned to a fixed pivot, punctuation-aware pacing, 150–900
  wpm. References: Spritz, **jetzt**, **sprint-reader**, **squirt**. Built into every vault doc.

---

## Lane 9 — n8n automation layer

- **n8n** (primary, we hold the MCP): AI-agent + LangChain + **MCP client/server** nodes; public
  API to create/activate workflows programmatically; per-project RBAC for per-client isolation.
  Agents create workflows via the n8n MCP; the hub mirrors every execution in `cc_workflows` and
  flags failures on Mission Control.
- **Alternatives to know** 🧩: **[activepieces/activepieces](https://github.com/activepieces/activepieces)** (MIT ✅ — the embeddable one if we ever white-label automation into a client portal),
  **[triggerdotdev/trigger.dev](https://github.com/triggerdotdev/trigger.dev)** (Apache, durable
  code-first jobs), **[windmill-labs/windmill](https://github.com/windmill-labs/windmill)** (AGPL),
  **Inngest**.
- **Template marketplaces**: import proven lead-gen/enrichment/nurture flows rather than building
  from scratch; the `quemsah/awesome-claude-plugins`-style n8n indexing pattern also powers a
  self-curating skill catalog (a 10x idea).

---

## Lane 10 — Unified brain + agency business model

- **Agent memory** 🧩: **[mem0ai/mem0](https://github.com/mem0ai/mem0)** (Apache ✅, extract→store→
  retrieve memory API — the pick for a drop-in layer), **[letta (MemGPT)](https://github.com/letta-ai/letta)** (Apache, stateful agents), **[getzep/graphiti](https://github.com/getzep/graphiti)**
  (temporal knowledge graph). Simplest durable path (shipped intent): **pgvector on Supabase** with
  `cc_memories` exposed to the fleet as an **MCP server** — every agent `memory.search` / `memory.write`
  so they share one growing brain instead of starting cold.
- **Business model / white-label** 🔁: the highest-margin services and pricing are captured in
  `docs/REVENUE-PLAYBOOK.md`. Reference the GoHighLevel-style white-label pattern; our advantage is
  a Claude fleet doing the delivery labor, not a human team.

---

## Cross-cutting: connectors already live in this workspace

The hub is designed around connectors this account already holds, so integration is wiring, not
procurement: **Supabase** (DB/realtime/auth/storage/vault), **Vercel** (deploy), **n8n**
(automation), **AgentMail + Gmail + Superhuman** (inboxes), **Google Calendar/Drive**, **Nimble +
Exa** (enrichment/search), **ElevenLabs** (voice, via API), **higgsfield** (media/video/website
generation), **Attio** (CRM sync option), **Cloudflare** (edge/D1/R2/KV), **Three.js** (3D),
**Lovable** (app gen). Every module maps to at least one connector we can drive today.
