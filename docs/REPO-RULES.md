# Repo Rules

Applies to humans and coding agents. See [INVARIANTS.md](INVARIANTS.md) for product rules and [DECISIONS.md](DECISIONS.md) for the reasoning.

## 1. Git
- Default branch: `main`. It is protected: no direct pushes, no force pushes, no deletion.
- Branches: `<type>/<ticket>-<slug>`, type in `feat | fix | chore | docs | refactor | test | infra`. Example: `feat/W-42-coupon-api`.
- Commits follow Conventional Commits: `type(scope): summary`, imperative, under 72 chars. Body explains why. Reference the ticket id.
- One logical change per PR. Squash-merge to keep `main` linear.
- Never commit secrets, `.env` files, credentials, state files, or build output. Never rewrite published history.
- Agents commit and push only when asked; they never merge their own PRs.

### Solo, agent-driven workflow (current)
One human owner (`@Prathmesh2000`), all code written by coding agents.
1. Agent works on a short-lived branch, one milestone task per branch (see BUILD-PLAN.md).
2. Agent runs `pnpm check` (lint, typecheck, unit, invariant tests) until green, then opens a PR when asked.
3. CI runs the same checks plus IaC diff and secret scan.
4. The human reviews the PR summary and diff, then merges. **Agents never merge.**
Because GitHub does not allow self-approval, approvals are not required while there is one human; the gate is CI plus the human merge click. Revisit when a second person joins.

### Branch protection on `main` (configure on GitHub)
- Require pull request before merging; 0 required approvals for now (solo).
- Require status checks: lint, typecheck, unit tests, invariant tests, IaC diff, secret scan.
- Require linear history (squash merge); block force pushes and deletion; require conversation resolution.
- Do not allow bypass for agent or CI tokens.

## 2. Pull requests
Use the PR template. A PR must state: what and why, linked ticket, which invariants it touches, how it was tested, rollout/rollback notes, and any new or changed decision (add an AD row). Migrations, IAM, and permission changes get explicit callouts.

## 3. Code
- TypeScript, `strict` on. No `any` without a comment explaining why.
- Every database access goes through a repository layer that requires an `org_id` scope (INV-T1). No raw queries in handlers.
- Every state change writes its audit event in the same transaction (INV-A3).
- Handlers stay thin: validate, authorize, call domain code. Authorization and entitlement checks are never skipped for "internal" paths (INV-I6, INV-I7).
- Errors use the stable error-code catalog; add a code, don't invent strings (INV-O2).
- Use the shared logger only; no `console.log`. Never log content or secrets (INV-D1).
- Migrations are forward-only, reviewed, and backward compatible with the previous release (expand, then contract). Audit and ledger tables never get update/delete grants (INV-A1).
- Dependencies: pin versions, review additions, run audit in CI. Prefer few, mature libraries.

## 4. Tests
Full rules: [TESTING.md](TESTING.md). Summary:
- Unit tests for domain logic; integration tests against real Postgres (no mocked database for tenancy or RLS behavior).
- **Invariant tests** exist for each INV id that can be tested: cross-tenant read attempts fail, audit tables reject update/delete, claim races produce one winner, self-approval is refused, and so on. A new invariant ships with its test.
- A bug fix lands with a test that failed before the fix.
- Token-cost regression: CLI/MCP output sizes for the standard briefs are snapshot-tested.

## 5. AWS
- Single region (set in one config file). Separate AWS accounts per environment (`dev`, `staging`, `prod`) under one organization; no shared resources across accounts except via explicit roles.
- Everything is infrastructure as code (CDK in TypeScript) in this repo under `infra/`. No manual console changes; break-glass changes are logged and reconciled into code within one business day (INV-X1).
- Deployments run only from GitHub Actions using **OIDC to assume deploy roles**. No long-lived AWS keys anywhere (INV-I1 applies to our own CI too).
- Least-privilege IAM: one role per Lambda, scoped to its resources. No `*` actions or resources without a documented exception.
- Database: separate roles for application, migrations, and retention purge. The application role has no update/delete on audit and ledger tables.
- Encryption: KMS for S3, RDS, SQS, and secrets; S3 buckets private, versioned, with public access blocked; TLS only.
- Secrets live in Secrets Manager, never in code, env files, or logs.
- Every resource carries tags: `project=agent-task-manager`, `env`, `owner`, `cost-center`, `managed-by=iac`.
- Alarms and dashboards are part of the IaC; a new queue ships with a DLQ and a DLQ alarm (INV-X2).
- Production deploys need a human approval step in the pipeline; infrastructure diffs (plan/diff output) are posted on the PR.
- Billing alarms and per-service budgets exist from the first deployment.

## 6. Repository layout
```
CLAUDE.md                     short root rules (always loaded)
docs/
  PRODUCT.md                  index: "working on X? read Y"
  product/NN-topic.md         one topic per file, under ~60 lines
  INVARIANTS.md  DECISIONS.md  REPO-RULES.md  BUILD-PLAN.md
packages/
  core/                       domain logic. No HTTP, no AWS SDK imports.
    src/<domain>/             org, project, principal, auth, feature, workitem,
                              content, environment, doc, search, audit, budget,
                              entitlement, integration
      types.ts  repo.ts  service.ts  permissions.ts  events.ts  *.test.ts
  api/                        thin Lambda handlers, one folder per domain
  workers/                    queue consumers (index, digest, retention, webhooks)
  cli/                        CLI (single-file executable build)
  mcp/                        thin MCP adapter (6-8 tools)
  sdk/                        API client, shared types, error-code catalog
  action/                     GitHub Action
infra/                        CDK stacks
db/migrations/                forward-only SQL
tests/invariants/             one test file per INV id (INV-T1.test.ts)
scripts/                      repo tooling
.github/                      workflows, PR template, CODEOWNERS
```
Dependency direction: `api`, `workers`, `cli`, `mcp`, `action` → `sdk`/`core`. `core` imports nothing from them. Interfaces never import each other.

### Agent-friendly conventions
- **One domain = one folder** with the same six files, so an agent can guess paths without searching.
- **Small files:** target under 300 lines; split before 400. Docs under ~60 lines per file.
- **Nested `CLAUDE.md`** in each package and in `infra/`, `db/`, `tests/`: 10-20 lines, only that area's rules and entry points. Claude loads them when working in that folder, so the root file stays short.
- **Explicit names and exports:** no default exports, no barrel files that hide where code lives, no clever metaprogramming. Prefer plain functions and explicit types.
- **Co-locate tests** with code (`service.test.ts`); cross-cutting invariant tests live in `tests/invariants/`.
- **One command:** `pnpm check` runs lint, typecheck, unit and invariant tests. Agents run it before every handoff. Failing output must be short and actionable.
- **Stable error codes and a single catalog** in `sdk`, so errors are greppable.
- **Docs travel with code:** a design change edits `docs/` in the same PR; a decision adds a DECISIONS.md row.
- **Generated or large files** (lockfiles, build output, migrations snapshots) are marked in `.gitattributes` as generated where possible so diffs stay readable.

## 7. Working with coding agents
- Agents read [CLAUDE.md](../CLAUDE.md) first, then the nested `CLAUDE.md` for the folder they edit, then only the one `docs/product/` file that matches the task.
- Take the next task from BUILD-PLAN.md; don't start a milestone whose predecessor's exit check hasn't passed.
- Keep PRs small: one task, one concern.
- An agent that finds a conflict between a request and an invariant stops and asks, rather than working around it.
- Subagents are for wide searches and independent checks; the main session does the edits.
