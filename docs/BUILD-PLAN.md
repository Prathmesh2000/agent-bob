# Build Plan

Ordered milestones for agentic development. One milestone = one or a few small PRs. Pick the first milestone not marked done; do its tasks top to bottom. A milestone is done only when its **exit check** passes and `pnpm check` is green. Mark progress by editing the status column in the same PR.

Status: `todo | doing | done`. Task sizing: each task should fit one agent session (one package or domain, under about 500 changed lines).

| # | Milestone | Status | Exit check |
|---|---|---|---|
| M0 | Scaffold: pnpm workspace, TS strict, lint, Vitest, Testcontainers Postgres harness, test factories, `pnpm check`, CI workflow (PR checks + secret scan), invariant-coverage script, E2E harness skeleton (see TESTING.md) | todo | `pnpm check` runs locally and in CI on an empty skeleton; the invariant-coverage script fails on a testable INV id with no test file |
| M1 | Database foundation: Postgres migrations, RLS on tenant tables, roles (app / migrate / retention), repository layer with mandatory `org_id`, audit table insert-only | todo | Cross-tenant read test fails closed; update/delete on audit rejected (INV-T1, T2, A1) |
| M2 | Orgs, projects (cap 20), principals, human roles, audit event writer in same transaction | todo | Project 21 rejected; every write produces an audit event (INV-T4, A3) |
| M3 | Auth: workload-identity exchange for agents, device-flow login for humans, short-lived scoped tokens, capability checks, agent registry | todo | No static credential path exists; self-approval refused (INV-I1, I2, I4) |
| M4 | Features catalog and work items: types, nesting, relations, statuses, deps with cycle check, versions | todo | Sub-task cannot have children; cycles rejected (INV-W1, W3, A4) |
| M5 | Claim/lease, `next`, briefs, layered reads, delta reads, compact output, error-code catalog | todo | Claim race has one winner; brief size snapshot within budget (INV-W6, O1, O2) |
| M6 | Core CLI (`login, next, claim, get, update, comment, history, doctor`) and request-id idempotency | todo | CLI drives a full claim-to-review loop against a dev stack |
| M7 | Ticket content: comments, checklist, evidence, waivers with human approval, attachments (S3) | todo | `done` blocked by unmet checklist; agent cannot approve own waiver (INV-W5, I4) |
| M8 | Environments, promotion, hotfix skip, per-environment status | todo | Promotion needs prior pass; skip is audited (INV-W7) |
| M9 | Docs: sections, versions, doc change ledger, linking, staleness flags | todo | Doc edit writes ledger with `caused_by` and reason |
| M10 | Duplicate check: exact + keyword, blocking for agents | todo | Known duplicate pair is caught; override needs reason (INV-W9, D3) |
| M11 | Semantic index: Bedrock embeddings, pgvector, queue workers, hybrid ranking, evaluation set | todo | Evaluation set precision/recall recorded; tenant filter test (INV-T3, D3) |
| M12 | Budgets and rate limits, usage metering, entitlement layer (single plan) | todo | Budget breach pauses agent and audits |
| M13 | GitHub App + Actions integration, evidence from CI, promotion gate, OIDC | todo | PR merge moves ticket; CI result lands as evidence |
| M14 | MCP adapter (6–8 tools), skill/instruction file, token benchmarks | todo | CLI vs MCP benchmark recorded in `product/12-validation.md` |
| M15 | Retention job, export, SSO/SCIM, BYOK, BYO Bedrock | todo | Purge audited; revoke key makes covered data unreadable (INV-A2, D4, D5) |
| M16 | Observability: structured logs, tracing, alarms, DLQ alarms, `doctor`, load test | todo | Load test run; alarms exist for every queue (INV-X2) |
| M17 | Web UI (separate plan) | todo | — |

## Rules for working the plan
- **Design note first.** At the start of each milestone, write a half-page note under it: tasks, data touched, invariants involved, open questions. No separate HLD/LLD documents; the architecture lives in `docs/product/10-architecture.md` and DECISIONS.md.
- **Specs are code, not prose.** Write them as the milestone starts, in the form that breaks the build when it drifts:

| Spec | Form | Milestone |
|---|---|---|
| Schema, RLS policies, roles | SQL migration | M1 |
| Audit event types and fields | TypeScript types | M2 |
| Permission and capability matrix | TypeScript table + test | M3 |
| Work-item state machine (transitions per role) | TypeScript table + test | M4 |
| API contract, error-code catalog, brief/compact output | OpenAPI or shared types in `sdk`; snapshot tests | M5 |

- Before starting a milestone, break it into tasks of one session each and list them under it in this file.
- Dogfood: once M5 is done, track remaining work in the product itself and keep this file as the milestone summary only.
- Never skip an exit check. If an exit check is wrong, change it with a DECISIONS.md row.

## Parallel sessions
Several agent sessions may work at once. Goal: no merge conflicts, no wasted tokens.

- **One session = one task = one branch = one worktree.** Create it with `git fetch origin && git worktree add ../atm-<slug> -b <type>/Mx-y-slug origin/main`, then `pnpm install` (the pnpm store is shared, so it is fast). Remove it after merge: `git worktree remove ../atm-<slug>` then `git branch -d <type>/Mx-y-slug`.
- **Split by folder.** Two sessions never edit the same `packages/core/src/<domain>/` folder or the same package at the same time. Check the table below before starting.
- **Single-writer files.** Only one open branch may touch each of these: `docs/BUILD-PLAN.md` (status column and task lists), `docs/DECISIONS.md`, `docs/INVARIANTS.md`, root configs, `pnpm-lock.yaml`. Status changes are made in one housekeeping PR, not from parallel branches.
- **Migration numbers are reserved per milestone** so parallel branches never create the same file name:

| Milestone | Migration range |
|---|---|
| M1 | 0001-0009 |
| M2 | 0010-0019 |
| M3 | 0020-0029 |
| M4 | 0030-0039 |
| M5 | 0040-0049 |
| M7 | 0050-0059 |
| M8 | 0060-0069 |
| M9 | 0070-0079 |
| M10 | 0080-0089 |
| M11 | 0090-0099 |
| M12 and later | 0100+, reserve in the milestone design note |

- **Only parallelize independent tasks.** If task B needs code from task A, run them in order, or branch B from A's branch and rebase after A merges.
- **Merge small and often.** Before opening a PR run `git fetch && git rebase origin/main` on your own unpublished branch. Never rewrite published history.
- **Lockfile conflict:** take `main`'s `pnpm-lock.yaml`, then run `pnpm install`. Do not hand-merge it.
- **Token-lean sessions.** Start each session with a one-line task and the exact folders. Read only the nested `CLAUDE.md` and one `docs/product/` file. Use `pnpm check:fast` in loops and `pnpm check` before the PR. Keep sessions short and single-task rather than reusing one long session.
