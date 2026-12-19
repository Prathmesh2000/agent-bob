# Testing

Almost all code is written by agents, so tests are the main check on it. They must be fast, deterministic, and runnable with one command: `pnpm check`.

## Layers

| Layer | Where | Runs against | When |
|---|---|---|---|
| Unit | next to code (`service.test.ts`) | Pure logic, no I/O: transitions, cycle detection, permission rules, output shaping | Every `pnpm check` |
| Integration | `packages/*/test/` | Real Postgres in a container, with RLS, roles, migrations. Never mock the DB for tenancy or append-only behavior | Every `pnpm check`, CI |
| Invariant | `tests/invariants/INV-xx.test.ts` | Real Postgres | Every `pnpm check`, CI |
| Contract | `packages/sdk/test/` | API response shapes, error-code catalog, compact-output snapshots | Every `pnpm check`, CI |
| E2E | `tests/e2e/` | Deployed dev stack: CLI → API Gateway → Lambda → Aurora → queue → worker | CI on merge to `main`, nightly, before prod promotion. Not in local `pnpm check` |
| Load / eval | `tests/load/`, `tests/eval/` | Dev stack; labeled duplicate set for search quality | Before release; after search or model changes |

## E2E journeys (keep few)
1. Agent authenticates by workload identity (GitHub Actions OIDC), runs `next`, claims, updates, adds evidence, moves to review.
2. Waiver request → `needs_input` → human approves via CLI device flow.
3. Promotion through the environment pipeline, including a hotfix skip.
4. Duplicate is created and caught; a new ticket appears in the semantic index after the queue runs.
5. Cross-tenant attempt with two organizations fails.

E2E drives the real CLI binary so the CLI-to-API path is exercised.

## Rules for agents
- A task is done only when `pnpm check` is green.
- Bug fix: write the failing test first, show it failing, then fix.
- A new invariant ships with `tests/invariants/INV-xx.test.ts`. CI fails if a testable `INV-` id in INVARIANTS.md has no test file (script to build in M0; mark non-testable invariants with `(untestable)` in INVARIANTS.md).
- No flaky tests. Quarantine within a day and open a ticket; never retry-until-green. Use fixed clocks, seeded ids, and an isolated schema per test file so tests run in parallel.
- Snapshots are small and intentional (compact outputs only). Updating one needs a stated reason in the PR; a growing brief is a token-cost regression.
- Test data comes from factories in `tests/factories/`, not hand-built rows.
- Failure output is short: failing assertion and file, not full logs.
- Coverage is a signal, not a target: it must not drop on changed files; no global percentage (agents can game it).
- Every PR lists what each new test proves, so weak tests are easy to spot.
- Security-sensitive changes (auth, tenancy, approvals) get an independent second pass that tries to break the change.

## CI wiring
- Every PR: lint, typecheck, unit, integration, invariant, contract, secret scan, IaC diff.
- Merge to `main`: deploy to dev, run E2E. A failure blocks promotion to the next environment.
- Nightly: E2E plus the search evaluation set; results stored as evidence.

## Defaults (change via a DECISIONS.md row)
- Runner: Vitest.
- Integration DB: Testcontainers locally, a Postgres service container in CI.
- E2E credentials for the dev stack use OIDC, like everything else; no stored secrets.
- Target `pnpm check` runtime: under about one minute. Not yet measured.
