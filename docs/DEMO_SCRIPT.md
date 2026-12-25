# Demo video script — Never Twice (<5:00, target ~3:30)

Record terminal + README/architecture. Live Meko if the key exists by then;
otherwise say "offline DEMO store, same interface" on screen — never present
DEMO output as live Meko.

| Time | On screen | Narration |
|---|---|---|
| 0:00–0:30 | Title + problem | "Support teams solve the same ticket twice because agents don't share memory. Never Twice fixes that with Meko." |
| 0:30–1:15 | Architecture diagram (README) | "Three agents, one Meko datapack. Every agent searches shared context before solving. Only human-verified fixes are promoted to memory." |
| 1:15–2:15 | `npm run demo`: ticket 1 escalates | "First VPN ticket: no memory, so it escalates to a human. The verified fix is learned once." |
| 2:15–3:00 | Ticket 2, different agent, 0.89 confidence + trace | "Same problem, different agent, different shift — resolved from shared memory, with a trace showing exactly which memory answered." |
| 3:00–3:30 | `npm test` 10 passing; governance lines | "Unverified learning is rejected, duplicates deduped, conflicts raised — shared memory stays trustworthy." |
| 3:30–3:45 | Repo URL end card | "Never Twice: solve it once, remember it forever." |
