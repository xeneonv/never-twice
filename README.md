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
npm test        # 7 tests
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
