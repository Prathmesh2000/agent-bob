## 10. Interfaces

One **core API** holds all logic, permissions, audit, budgets and the duplicate check. No interface bypasses it.

- **CLI (primary):** compact output by default, `--full` on demand, batch operations, idempotent writes with request ids, automatic retry honoring `retry_after`, `doctor` command. Humans use it too: `login`, `inbox`, `approve`, `apply` (org config files).
- **MCP adapter:** a small set of coarse tools (about 6–8: `next, get, update, search, comment, evidence`), calling the same API with the same credentials and permissions.
- **SDK** for CI and custom agents; **GitHub Action** for CI evidence and release gates.
- A short **skill/instruction file** ships with the product so an agent learns the CLI in a few hundred tokens.

Token efficiency rules: three detail levels (ids → one-line summary → full); `next` returns the single best ready task with its brief; delta reads ("changed since version N"); enums and short stable ids; capped field lengths; pointers (file paths) instead of pasted content; stable ordering so prompt caching works. English enums and terse English text for all agent-facing data; localization is a UI-only concern.

The agent brief (what `claim` returns) contains: goal, acceptance checklist, checks, features and relation, touch paths, dependency state, last handoff note, per-environment state, sub-tasks.

