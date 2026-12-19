# Agent Task Manager

Multi-tenant, serverless (AWS), TypeScript task manager whose primary user is a coding agent. Token cost matters. First build is agent-facing only (core API, CLI, thin MCP adapter, SDK, GitHub Action); no UI yet. Solo owner (@Prathmesh2000); all code is written by agents.

## How to work here
1. Take the next task from [docs/BUILD-PLAN.md](docs/BUILD-PLAN.md).
2. Starting a milestone: write a half-page design note under it in BUILD-PLAN.md (tasks, data touched, invariants, open questions) and the specs listed there, then wait for the owner to skim it.
3. Read only what you need: [docs/PRODUCT.md](docs/PRODUCT.md) is an index; open the one `docs/product/` file for your task. Then the nested `CLAUDE.md` in the folder you edit.
4. Run `pnpm check` until green before every handoff (use `pnpm check:fast` while iterating).
5. Open a PR only when asked. Never merge, force-push, or rewrite published history.

## Non-negotiables (full list: [docs/INVARIANTS.md](docs/INVARIANTS.md), cite INV ids)
1. Every tenant row has `org_id`; all DB access goes through the repository layer with an `org_id` scope.
2. Every state change writes its audit event in the same transaction. Audit, ledger, comments, evidence are append-only: no update/delete paths or grants.
3. No static credentials for agents or CI (no API keys, long-lived tokens, secrets, AWS access keys). Workload identity / OIDC only.
4. One door: CLI, MCP, SDK, UI all call the core API. Never bypass permission, budget, audit, or duplicate checks.
5. No self-approval. Waivers, final-environment promotion and hotfix skips are human-only.
6. Fail closed on missing permission, entitlement, or budget checks.
7. Never log secrets, tokens, attachment contents, or full ticket/doc text. Shared logger only; ids and sizes.
8. Token-lean output: compact by default, `--full` opt-in, capped fields, stable error codes with `request_id`.

## Conventions
- TypeScript `strict`; no `any` without a comment; no `console.log`; no default exports; no barrel files.
- One domain = one folder in `packages/core/src/<domain>/` with `types.ts repo.ts service.ts permissions.ts events.ts`. Files under 300 lines.
- `packages/core` imports nothing from `api`, `cli`, `mcp`, or AWS SDKs.
- Migrations: forward-only, backward compatible, never grant update/delete on audit/ledger tables.
- Infra is CDK in `infra/`; never suggest console changes. Deploy only via GitHub Actions with OIDC.
- Tests: see [docs/TESTING.md](docs/TESTING.md). Failing test first for bug fixes; a new invariant ships with `tests/invariants/INV-xx.test.ts`; integration tests use real Postgres, never a mocked DB; no flaky-test retries.
- Design change → update `docs/` in the same PR; new decision → add a row to `docs/DECISIONS.md`.

## Commands
- `pnpm check`: lint, format, typecheck, invariant coverage, all tests. Needs a test database: Docker, or `ATM_TEST_DATABASE_URL`, or `ATM_SKIP_DB_TESTS=1` to skip DB tests locally (never in CI). See docs/TESTING.md.
- `pnpm check:fast`: lint, typecheck, unit tests only.
- `pnpm test`, `pnpm test:unit`, `pnpm test:coverage`, `pnpm lint`, `pnpm format`, `pnpm typecheck`, `pnpm check:invariants`.
- Adding an invariant test: remove its id from `scripts/invariants-pending.json` in the same change (the list may only shrink).

## Guardrails
- Don't commit `.env`, credentials, or state files. If you see a secret, stop and say so.
- If a request conflicts with an invariant, stop and ask; don't work around it.
- Don't invent performance or cost numbers; mark "to validate" (`docs/product/12-validation.md`).
- Check the Open and Validate tables in `docs/DECISIONS.md` before assuming an answer.
