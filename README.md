# Never Twice — support agents that remember

ContextCon theme 02, Agentic support: *Never Solve It Twice.*

Three support agents (Triage, Resolver, Auditor) share one Meko datapack.
Before solving, every agent searches shared context. A verified human fix is
promoted to shared memory once; the next agent — a different agent, a different
shift — reuses it instantly, with a decision trace showing exactly which memory
answered and at what confidence.

## How it uses Meko
- `context_search` before solving (memory + knowledge + conversations in one call)
- `memory_add` only for human-verified resolutions (governance gate)
- `memory_search` / `knowledgebase_search` available in the client
- One datapack per support team; pass `MEKO_DATAPACK_ID`
- Decision traces recorded per ticket: search hits, reuse or escalation, agent id

## Run
```sh
npm test        # 10 tests
npm run demo    # offline DEMO store, clearly labelled
```
Live Meko:
```sh
MEKO_API_KEY=mko_tkn_... MEKO_DATAPACK_ID=<id> npm run demo
```
Get a free key at cloud.mekodata.ai (Settings > API Keys). MCP endpoint
defaults to https://mcp.mekodata.ai/mcp; override with MEKO_MCP_URL for a
local Meko install (http://127.0.0.1:7777/mcp).

## Demo story
1. Ticket T-1001 "VPN drops every hour" — no memory, escalates to human.
2. Human fixes it; verified resolution promoted to shared memory.
3. Ticket T-1042, same problem, different agent — resolved from memory,
   confidence scored, trace shows the source memory.

## Architecture
`src/meko.js` MCP JSON-RPC client + offline demo store with identical
interface. `src/agents.js` reuse gate (confidence ≥ 0.35), verified-only
learning, reuse metrics. Zero dependencies, Node ≥ 20.

AI disclosure: built with AI assistance (Muse); tests and demo run for real.

## Sample demo output (offline DEMO store, captured 25 Dec 2026)
```
Mode: DEMO offline store (set MEKO_API_KEY for live Meko)
Ticket 1: needs_human
Learned verified resolution into shared memory
Ticket 2 by different agent: resolved_from_memory confidence 0.89
Answer: Set DPD interval to 30s, rekey lifetime 8h, restart tunnel service
Metrics: { tickets: 2, resolved_from_memory: 1, reuse_rate: 0.5 }
```

## Architecture
```
ticket ─▶ agent (Triage/Resolver/Auditor)
            │ context_search (before solving, always)
            ▼
       Meko datapack (shared) ── hit ≥0.35 ─▶ reuse + decision trace
            ▲                                  │
            │ memory_add (verified only,       └─ miss ─▶ human escalation
            │  deduped, conflict-rejected)            └▶ verified fix learned
```
Governance rules enforced in code, not convention: unverified resolutions
are rejected; re-learning the identical verified fix is deduped; a different
verified fix for the same ticket raises a conflict instead of silently
overwriting shared memory. Live-Meko and offline hit shapes are normalised
in one place (`normalizeHit`) so reuse logic is vendor-shape independent.

## Honest limitations
- Live Meko run is **not yet verified** (no API key yet); the offline DEMO
  store implements the same interface and is labelled DEMO everywhere.
  First live run may need field-name adjustments — `normalizeHit` + its
  tests are the seam for that.
- Reuse gate is a single confidence threshold (0.35); production would add
  per-category thresholds and expiry/staleness for old resolutions.

## Judging map (ContextCon)
Meko use 30% — search-before-solve + verified `memory_add` on every ticket ·
Impact 25% — reuse rate metric, second agent resolves in seconds ·
Technical 20% — 10 tests, zero deps, traces · Innovation 15% — verified-only
learning with dedupe/conflict governance · Presentation 10% — demo script
in `docs/DEMO_SCRIPT.md`.
