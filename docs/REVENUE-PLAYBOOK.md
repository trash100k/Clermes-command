# Revenue playbook

The hub exists to run an AI-automation agency where **a Claude fleet does the delivery labor**, so
margin scales with compute, not headcount. This is the business the modules are shaped around.

## Service lines (ranked by margin × automation potential)

| Service | Setup | Retainer / usage | Margin | Automation | Notes |
|---|---|---|---|---|---|
| **Voice agents** (ElevenLabs) | $2.5–5k | $400–1.2k/mo + minutes | ★★★★★ | ★★★★☆ | 48-hr delivery SOP; per-client config in `cc_voice_agents`; usage-billed. Flagship = Brightside (342 min/mo). |
| **Missed-call / lead automations** (n8n) | $1–3k | $300–600/mo | ★★★★★ | ★★★★★ | Highest automation; undercuts answering services 3–4×. The Tampa HVAC wedge. |
| **AI SDR / outreach-as-a-service** | $2k | $1–3k/mo | ★★★★☆ | ★★★★☆ | Scrape→enrich→sequence→book, run by Hermes; charge per booked meeting or flat retainer. |
| **Client websites** (Next.js + Vercel) | $1.5–4k | $100–200/mo care | ★★★★☆ | ★★★☆☆ | Never WordPress — the recurring maintenance margin is the point. Puck builder + one-click deploy. |
| **Custom software / SaaS wrappers** | $5–25k | $500–2k/mo | ★★★☆☆ | ★★★☆☆ | Productize repeatable builds; the fleet is the dev team. |
| **Local-business AI installs** | $1–3k | $200–500/mo | ★★★★☆ | ★★★★☆ | Chatbot + voice + booking bundle for trades/dental/legal/realty. |
| **Content & SEO engine** | $1k | $500–1.5k/mo | ★★★☆☆ | ★★★★☆ | Recurring, agent-run; feeds the site care retainer. |
| **Private skill/automation marketplace** | — | subscription | ★★★★★ | ★★★★★ | Package agency know-how as paid plugins clients install into their own Claude. Pure-margin IP once built. |

## Pricing rules (from `cc_memories`)

- **Setup fee + retainer, never hourly.** Floor: **$2.5k setup, $350/mo minimum.**
- Bundle usage (voice minutes, compute) into the retainer with a cap + 80% alert; overages billed.
- Lead with a **free/cheap pilot** on the highest-automation service (missed-call bot) to land the
  logo, then expand into voice + site + outreach.

## The motion the hub runs

```
niche pick → scrape (Nimble) → enrich (Exa/registry) → score (lead-scorer skill)
   → sequence (n8n) → reply detected (AgentMail) → priced reply in <10 min (SLA engine)
   → demo/booking (Cal.com) → proposal (proposal-writer) → e-sign → Stripe retainer
   → deliver (voice factory / site factory / automation) → monitor + monthly report
   → upsell adjacent service
```

Every arrow maps to a module: CRM, Campaigns, Automation, Voice, Sites, Projects, Brain. The
operator's job shrinks to **judgment calls** (qualification, approvals, creative direction),
surfaced by the phone-approval flow; the fleet does the rest.

## Margin math (why fleet delivery wins)

A human-delivered agency pays labor per client. A fleet-delivered agency pays **compute per client**
— a fraction of a retainer. The **Revenue Command Center** (Round 2 #20) makes this legible:
`margin = retainer − (compute + tool cost + minutes)`, live per client, so you double down on the
service lines that print and cut the ones that don't. The compounding **instincts flywheel** (nightly
distillation into `cc_memories`) drives compute cost *down* every week while quality goes *up* — the
structural edge a headcount agency can't match.

## First 90 days

1. **Land 3 pilots** on missed-call automation in one niche (Tampa trades is seeded). Prove the
   reply-speed SLA.
2. **Convert 1 to flagship** (voice + site + reporting retainer) — the case study that sells the
   rest. (Brightside is the template.)
3. **Stand up the factories** (voice, site) so delivery is an afternoon, not a week.
4. **Turn on the flywheel** — nightly instincts + self-curating marketplace — so month 3 is cheaper
   and better than month 1.
5. **Open the client portal** — the same hub, `client`-scoped, becomes a product you can sell.
