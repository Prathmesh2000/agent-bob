# Build Plan

Ordered milestones for agentic development. One milestone = one or a few small PRs. Pick the first milestone not marked done; do its tasks top to bottom. A milestone is done only when its **exit check** passes and `pnpm check` is green. Mark progress by editing the status column in the same PR.

Status: `todo | doing | done`. Task sizing: each task should fit one agent session (one package or domain, under about 500 changed lines).

| # | Milestone | Status | Exit check |
|---|---|---|---|
| M0 | Scaffold: pnpm workspace, TS strict, lint, Vitest, Testcontainers Postgres harness, test factories, `pnpm check`, CI workflow (PR checks + secret scan), invariant-coverage script, E2E harness skeleton (see TESTING.md) | doing | `pnpm check` runs locally and in CI on an empty skeleton; the invariant-coverage script fails on a testable INV id with no test file |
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

## M0 design note: scaffold

**Goal:** an empty but fully wired repo where `pnpm check` runs locally and in CI, so every later milestone has a green/red signal from day one. No product code.

**Environment found:** Node v26 was installed; pnpm has since been installed. Docker is **not** installed (WSL2/virtualization needs fixing first).

**Tasks (one PR each, in order)**
1. **Workspace:** `pnpm-workspace.yaml`, root `package.json` (`packageManager` pinned, `engines`), `tsconfig.base.json` (`strict`, `noUncheckedIndexedAccess`, ESM), one empty package per folder in REPO-RULES.md section 6 with its own `package.json` and `tsconfig.json`. TypeScript project references so typecheck is incremental.
2. **Lint and format:** ESLint (typescript-eslint) with rules that enforce our conventions: no `any` without comment, no `console.log`, no default exports, and an import-boundary rule so `core` cannot import `api`, `cli`, `mcp`, `workers`, or AWS SDKs. Prettier for formatting.
3. **Test runner:** Vitest with a workspace config; unit tests next to code, a separate project for integration and invariants. Fixed clock and seeded id helpers in `tests/helpers/`.
4. **Postgres harness:** a helper that gives each test file an isolated schema in a real Postgres, plus `tests/factories/`. See open question 1.
5. **`pnpm check`:** one script running lint, typecheck, unit, integration, invariant, contract tests, with short failure output. Also `pnpm check:fast` (lint, typecheck, unit only) for quick agent loops.
6. **Invariant-coverage script** (`scripts/check-invariants.ts`): parses `INV-` ids in INVARIANTS.md, skips those marked `(untestable)`, fails if `tests/invariants/INV-xx.test.ts` is missing. Because no invariant tests exist yet, M0 ships it with an explicit allowlist of "not yet implemented" ids that each later milestone shrinks; the allowlist may only get shorter (the script fails if an id is added to it).
7. **CI:** `.github/workflows/check.yml` on pull requests: install, `pnpm check`, secret scan (gitleaks). Postgres as a service container. Least-privilege `permissions:` block; no stored secrets. An E2E workflow skeleton (`e2e.yml`, manual trigger only) with a placeholder, wired in M6.
8. **Housekeeping:** update CLAUDE.md "Commands" with the real commands, set BUILD-PLAN M0 to done.

**Data touched:** none (no schema yet).

**Invariants involved:** none implemented yet. The harness prepares INV-T1/T2/A1 testing for M1; the coverage script enforces the rule that every testable invariant has a test; INV-I1 is respected by CI using no stored secrets.

**Exit check (from the table):** `pnpm check` is green locally and in CI on the empty skeleton, and the invariant-coverage script fails when a testable id has no test file and is not on the allowlist. I will prove the second half by temporarily removing an allowlist entry and showing the failure.

**Progress**
- Tasks 1-8 are written and pass locally (`ATM_SKIP_DB_TESTS=1 pnpm check`).
- **To close M0:** (1) the workflows have not run on GitHub yet; push the branches, open the PRs, and see `check` and `secret-scan` pass. (2) The Postgres harness (task 4) has never run against a real database; verify it once Docker works. Until both are done, M0 stays `doing`.
- Deferred from M0: the IaC diff step in CI (needs an AWS OIDC deploy role).

**Open questions for you**
1. **Integration database without Docker.** Testcontainers needs Docker, which is not on this machine. Options: (a) install Docker Desktop; (b) use PGlite (Postgres in WASM, no install, supports RLS and pgvector, but behaves slightly differently from Aurora); (c) point tests at a local Postgres install. I lean (a), because tenancy and role behavior must match real Postgres; (b) is the fallback if Docker is a problem on this Windows Home machine (Docker Desktop needs WSL2). CI uses a real Postgres service container either way.
2. **Install pnpm** via `corepack enable` (ships with Node) so the version is pinned by the repo. OK to do that?
3. **Postgres version:** I'd target the major version Aurora PostgreSQL currently offers with pgvector, which I haven't verified; I'll check before pinning and record it in DECISIONS.md.
4. **Node version for Lambda and CI:** pin to the newest LTS Lambda supports (not verified), not the local v26.

**Risks:** ESLint boundary rules and project references are fiddly to get right the first time; the PR for tasks 1-2 may need a second round. Keep `pnpm check` fast, since slow checks make agents skip them.

## M1 design note: database foundation

**Goal:** prove tenant isolation and append-only audit at the database, before any product feature exists. After M1, a query without an org scope cannot return data, and the app role cannot alter or delete audit rows.

**Tasks (one PR each; migrations 0001-0009 are reserved for M1)**
1. **Roles, migration runner, harness.** `db/bootstrap/roles.sql` (idempotent, run with admin rights by the harness and by deploy; roles are cluster-level, so they are not a numbered migration): `atm_migrate` (owns objects, DDL), `atm_app` (DML only), `atm_retention` (delete on audit only). `scripts/migrate.ts`: applies `db/migrations/NNNN_name.sql` in order, records name and checksum in `schema_migrations`, refuses to run if an applied file changed. The harness runs migrations into each test file's schema, and gives tests a connection that does `SET ROLE atm_app`. Migration SQL must not hard-code a schema name.
2. **Migrations 0001-0003.** 0001: `app_org_id()` returns the transaction's org or **raises** when it is unset. 0002: `organizations` (id, name, created_at; M2 adds the cap and more). 0003: `audit_events`, with the field set from `product/06-traceability.md`, a `seq bigint identity` for ordering, and an index leading with `org_id`. On every tenant table: `ENABLE` and `FORCE ROW LEVEL SECURITY`, policy `org_id = app_org_id()` for reads and `WITH CHECK` for writes. Audit table: grant `atm_app` SELECT and INSERT only; revoke UPDATE, DELETE, TRUNCATE; a trigger blocks UPDATE for everyone and DELETE for everyone except `atm_retention` (belt and braces).
3. **`packages/core/src/db/`.** `OrgScope` (branded type), `withOrgScope(db, scope, fn)`: opens a transaction, runs `set_config('app.org_id', $1, true)` (transaction-local, so it is safe behind RDS Proxy), and passes `fn` a `Tx`. `Tx` is the only way to run SQL; the pool is never exposed. A `pg` adapter behind a small `Db` interface. ESLint rule: `pg` may be imported only under `db/` and `repo.ts` files.
4. **`audit/repo.ts` and invariant tests.** `insertAuditEvent(tx, event)` (takes a `Tx`, so an event can only be written inside a transaction; the service layer comes in M2). Tests `INV-T1`, `INV-T2`, `INV-A1`; remove those ids from `scripts/invariants-pending.json` in the same PR.

Tasks 2 and 3 are independent once task 1 lands and could run in parallel (different folders: `db/` and `packages/core`).

**Data touched:** `organizations`, `audit_events`, `schema_migrations`. Nothing else.

**Invariants:** T1, T2, A1 get tests. A3 (event in the same transaction) is enforced by the `Tx` signature here and tested in M2. T4 (project cap) is M2.

**Exit check:** with scope A, reading or writing org B's rows fails; with no scope, queries fail loudly; `atm_app` UPDATE, DELETE and TRUNCATE on `audit_events` are rejected; the owner role is also subject to RLS (`FORCE`).

**Open questions for you**
1. **Migration tool.** I lean toward our own ~60-line runner: forward-only, readable by an agent, no dependency. The alternative is node-pg-migrate or dbmate. OK with our own?
2. **Audit table shape.** Plain table (retention purges with `DELETE`) or monthly partitions (retention drops a partition, which is much cheaper and avoids bloat, but the primary key must include `created_at` and migrations get more complex). Changing later means rewriting the table, so this is cheapest to decide now. I lean toward plain for M1 and revisit before M15, accepting that rewrite risk; say if you want partitions now.
3. **Failing loudly.** An unset org scope raises an error instead of returning zero rows. Easier for agents to debug, and fail-closed either way. OK?
4. **Ids.** `gen_random_uuid()` for primary keys. The short ids (`W-42`) are per-project counters in M4.

**Risks and unverified**
- Superusers bypass RLS, so tests must connect as `atm_app`. I have not verified how Aurora's master user behaves with `FORCE ROW LEVEL SECURITY`; the app must never connect as the master user. Check when the Aurora infra exists.
- Postgres major version is still the unverified `pg17` default.
- Behavior behind RDS Proxy (transaction-local settings) is by design, not tested, until a real stack exists.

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
