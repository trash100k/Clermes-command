# 10× the hub — two rounds, plus the holes

The brief: *"come up with 10 ways to 10× this app, then research it again, then 10× it again."*
Below is exactly that — **Round 1** (10 ideas grounded in Lane 1–2's verified research),
a **re-research pass**, **Round 2** (10 more, going wider), then the **holes** open-source doesn't
fill and what we build ourselves. Each idea is tagged with effort (S/M/L) and whether a v1 primitive
already exists in the codebase.

---

## Round 1 — ten ways to 10× (fleet-native)

1. **`clermes-agentd`, one-curl fleet nodes.** ✅ *shipped v1* (`public/connect/install.sh`). Any
   machine becomes a fleet node via hooks → `/api/ingest` and a command poller. The Supabase-as-broker
   design nobody else has. *Next: package as a systemd unit + auto-update.* (M)

2. **Phone-first permission court.** Every `PermissionRequest`/`canUseTool` across the fleet becomes
   a push notification with a tool+diff preview; one tap writes allow/deny to a `pending_approvals`
   row the blocked hook is long-polling. Add per-tool learned auto-approve policies. Kills the #1
   dead-time in agent fleets. (M) — Agent SDK `canUseTool` is the clean hook.

3. **Stream-of-consciousness + RSVP fusion.** ✅ *both primitives shipped.* Merge JSONL transcript
   tails + hook events into one fleet timeline; a small model writes one-line summaries; RSVP lets
   you speed-read an agent's last hour in 60 seconds. Watching 10 agents becomes glanceable. (M)

4. **The hub IS an MCP server.** Expose CRM / projects / docs / brain as MCP tools every instance
   mounts. Agents then update their own tickets, log billable work to the right client, and file
   research — closing the agent→business-object loop and making the dashboard self-updating. (M)
   — `cc_memories` is already designed for this.

5. **Idle work-stealing autopilot.** Kanban tasks carry priority + machine affinity; when any
   instance emits `Stop`/idle, a Supabase trigger assigns it the next queued task via the command
   queue. Your N Claude subscriptions become a 24/7 self-balancing compute pool. (L)

6. **Skill Beam with drift detection.** ✅ *shipped v1* (`/skills`). Push any skill/MCP/hook to
   selected instances; *next:* each node reports a capability hash so the dashboard shows per-instance
   skill state with drift alerts — "Datadog for agent capabilities." (M)

7. **Client-scoped capability bundles.** Each CRM client owns a bundle (skills + subagents + MCP +
   scoped Vault secrets). A SessionStart hook side-loads it when an agent picks up that client's
   task, so agents arrive pre-trained on the client's stack and brand voice — and lose access when
   the engagement ends. (L)

8. **Fleet cost governance.** Stream token/cost from `PostToolUse`/`Stop`; enforce per-client and
   per-day budgets; auto-pause agents at thresholds; roll costs up per client for **agency margin
   tracking** (retainer − compute = margin, live). (M)

9. **Self-curating private marketplace.** An n8n workflow polls the MCP registry + skills.sh +
   awesome lists, runs an automated Claude security review on each candidate, and auto-PRs vetted
   entries into `clermes-marketplace.json`. The whole fleet gets fresh, vetted capabilities weekly,
   zero manual curation. (M)

10. **Session teleport.** Persist an Agent SDK session + git worktree bundle to Supabase Storage so
    work resumes on any machine — start on the Chromebook, finish on the VPS, review from the phone.
    (L)

---

## Re-research pass (what the second look surfaced)

Reading Lane 3–10 against Round 1 exposed that Round 1 is **fleet-centric** — it 10×'s *how agents
work* but under-invests in *what the agency sells and how it gets paid*. The re-research focus for
Round 2: **revenue surface, client-facing artifacts, and the connectors already in the workspace**
(Stripe/billing, Cal.com, e-sign, browser automation, media generation via higgsfield, Cloudflare
edge). The pattern across winning OSS (superpowers 0→244k in 9 months; ECC at 225k) is that
**distribution + a compounding data flywheel** beat features — so Round 2 leans into productizing.

---

## Round 2 — ten more ways to 10× (revenue + compounding)

11. **Client portals as a product.** Give each client a scoped, read-only view of *their* slice
    (their voice-agent stats, their site status, their campaign results, their invoices). One
    codebase, `client`-filtered — turns the internal hub into a white-label SaaS you can charge for.
    (L)

12. **Proposal → contract → invoice pipeline.** Deal in `cc_deals` → `proposal-writer` skill drafts
    from the pricing memory → e-sign (Documenso/Lumin, both in reach) → Stripe invoice + subscription
    for the retainer. The whole sales-to-cash motion, agent-driven. (M)

13. **"Deploy a client site in a chat message."** Brief → Claude generates Puck JSON → deploy via
    the **Vercel MCP** → `cc_sites` row with domain + monthly fee. Add higgsfield for hero
    imagery/video and you generate a polished local-business site end-to-end. (M)

14. **Voice-agent factory.** Templatize the 48-hour SOP: pick niche → prompt + tools + voice
    pre-filled → test-call script auto-runs 12 scenarios → provision number → go live. Delivery time
    from days to an afternoon; margin scales with the fleet, not headcount. (M)

15. **Reply-speed SLA engine.** Encode the verified insight ("specific number within 10 minutes 3×'s
    conversion") as an automation: positive reply → Hermes drafts a priced response → operator taps
    approve from the phone → sent. Turn a known winning behavior into infrastructure. (S)

16. **Browser-use worker pool.** Add a **browser-use / Stagehand / Playwright** agent type to the
    fleet for tasks with no API (portal data entry, directory submissions, competitor scrapes). Same
    `cc_agents`/`cc_events` telemetry; new capability class. (L)

17. **Content & SEO engine.** Niche + client → research (Exa/Nimble) → outline → draft → publish to
    the client's Next.js site → track rankings. Recurring deliverable that feeds the retainer and is
    almost entirely agent-run. (M)

18. **Nightly "instincts" distillation.** Mine the day's `cc_events` transcripts; a Claude job
    distills new operating rules ("always X for HVAC leads") into `cc_memories` and ships them
    fleet-wide via the marketplace. The agency measurably gets faster/cheaper every week — the
    flywheel that becomes proprietary IP. (M)

19. **Unified inbox + omni-timeline.** Fold AgentMail + Gmail + voice-call transcripts + SMS into one
    per-lead timeline on the CRM record, so every touch across every channel is one thread an agent
    (or you) can act on. (M)

20. **Revenue command center.** A CFO view: MRR, pipeline-weighted forecast, per-client margin
    (retainer − compute − tool cost), churn risk (from engagement signals), and "which service line
    prints money." The number that tells you what to do more of. (M)

---

## The holes — what NO open-source repo solves (so we build it)

These came straight from the verified Lane 1–2 gap analysis, extended across the stack:

- **Supabase-native fleet broker.** Everyone runs a stateful WS/SSE server; nobody uses Realtime +
  Postgres + serverless as the transport. → *We built it.*
- **Durable offline command queue** with `queued→delivered→acked→completed` and reconnect delivery.
  agentapi/claudecodeui need the instance live; happy queues only inside its own server. → *We built
  the `cc_commands` state machine.*
- **Fleet identity & enrollment** for heterogeneous machines with per-device revocable tokens + RLS
  scoping + machine metadata. Happy's E2E pairing encrypts payloads away from the server, which
  breaks the JOIN to business objects. → *`cc_agents` + ingest token; Vault + Auth is the hardening.*
- **Cross-agent-type event normalization.** Nothing normalizes Claude hooks + Agent SDK messages +
  n8n executions + custom Hermes agents into one schema with correlation IDs to client/deal/task. →
  *`cc_events.type` + `agent_name`/`owner_agent`/`assignee` links.*
- **Cloud permission round-trip** (PermissionRequest → push → tap → decision row → hook unblocks).
  LAN one-click-grant exists; a cloud-DB round-trip doesn't. → *Named in Round 1 #2.*
- **Fleet cost governance & per-client rollups** for agency billing. Per-session trackers exist; a
  cross-machine budget enforcer + client rollup doesn't. → *Round 1 #8 / Round 2 #20.*
- **Live push to RUNNING instances** with confirmation. Every OSS mechanism is pull/spawn-time. →
  *Skill Beam + agentd apply-and-report (next-session activation today; live push is the frontier).*
- **Agent-telemetry → client-facing artifacts** (time-on-task, deliverables shipped, per-project
  change logs as a client report). Nobody ships this. → *Round 2 #11/#20.*
- **Skill supply-chain security.** Registries are unvetted (a scan found issues in 22/100 Smithery
  servers). → *Round 1 #9 adds an automated Claude security-review gate.*

## Prioritization (what to build next, in order)

1. **#4 hub-as-MCP** — unlocks self-updating data and closes the agent→business loop (highest
   leverage, medium effort).
2. **#2 phone permission court** — recovers the most wasted fleet time.
3. **#12 proposal→contract→invoice** — connects the hub to cash.
4. **#8/#20 cost + revenue command center** — makes the business legible.
5. **#6 Skill Beam drift + #7 client bundles** — turn capability distribution into a moat.

Everything else stacks on those five.
