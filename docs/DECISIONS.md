# Architecture Decisions (AD sheet)

One row per decision. Status: **Decided** (agreed in design), **Default** (assumed unless objected), **Open** (needs an answer), **Validate** (decided, but claims need measurement). New decisions or reversals append a row; never delete rows (mark `Superseded by AD-nn`).

## Decided

| ID | Decision | Why | Alternatives considered | Revisit when |
|---|---|---|---|---|
| AD-01 | Multi-tenant hosted product; Organization is the root entity | Multiple orgs use one deployment | Single-tenant / local-first | Enterprise demands dedicated stacks |
| AD-02 | Max 20 projects per org (default and ceiling) | Product requirement | Unlimited | Product decision |
| AD-03 | Features are a flat catalog; work items link to them with `creates / modifies / fixes / removes` | Work sometimes builds a whole feature, sometimes modifies one; a strict tree can't express both | Feature as container; module/feature two-level tree | Users need sub-features |
| AD-04 | Types Epic, Story, Task, Bug, Sub-task; nesting Epic → item → Sub-task, sub-tasks are leaves | Simple for agents | Arbitrary depth | Agents need deeper decomposition |
| AD-05 | Single shared status set incl. `needs_input`, `in_testing`, `deferred`; epic status derived | Agent-specific "waiting on human" state; no manual epic upkeep | Per-type workflows | Types need distinct flows |
| AD-06 | Per-project ordered environments, org templates copied (not linked) into projects; per-work-item environment status | Environments vary per project | Global fixed pipeline; linked templates | Need fleet-wide pipeline changes |
| AD-07 | Hotfix skips allowed, audited, human approval for the final environment | Emergencies must be possible but accountable | No skipping; open bypass | Policy change |
| AD-08 | Append-only audit log and ledgers; only the system retention job purges, after a configurable window | Traceability is the product's core promise; retention is a customer need | Hash-chained log; no deletion ever | Compliance requires tamper-evidence |
| AD-09 | Docs are sectioned, versioned, agent-writable with a change ledger; proposal-only lock per doc | Docs must evolve with features; token-cheap section reads | Whole-doc blobs; human-only edits | Teams need stricter control |
| AD-10 | Duplicate check at creation: exact + keyword + semantic; blocking for agents, advisory for humans | Duplication is the biggest tracker failure | Periodic scan only | Threshold tuning shows poor precision |
| AD-11 | Semantic index in Postgres with pgvector; hybrid ranking; per-org opt-out | One datastore, tenant filtering, transactions; corpus is small | FAISS service; OpenSearch; DynamoDB + vector store | Corpus size or latency outgrows pgvector |
| AD-12 | Embeddings and digests via AWS Bedrock behind a model interface | Data stays in AWS, IAM auth, no third-party keys | Self-hosted model; other API providers | Cost, quality or region availability |
| AD-13 | Optional per-org BYOK (customer KMS key) and BYO Bedrock (assumed role + external id); both off by default | Enterprise data-control needs without storing customer keys | Product-managed only | Demand or complexity trade-off changes |
| AD-14 | Humans: fixed roles, SSO (SAML/OIDC) + SCIM, device-flow CLI login | Predictable human model; enterprise identity | Custom human roles; passwords | Need custom human roles |
| AD-15 | Agents: custom roles allowed; workload identity only, no static keys; short-lived scoped tokens | Static tokens are the weak point | Static API keys; client credentials | A runtime lacks any workload identity |
| AD-16 | Local/laptop agents use short-lived delegation from a signed-in human | Gap in workload-identity-only model | Disallow local agents | Local use proves risky |
| AD-17 | Agent budgets (tokens, runs, concurrent claims) per agent/project/org; stricter wins | Cost and runaway-loop protection | Rate limits only | — |
| AD-18 | Interface order: core API, CLI first, thin MCP adapter, SDK, Action; no interface bypasses the API | CLI is cheapest and most portable for agents; MCP adds context overhead | MCP-first; code-execution only | Benchmarks contradict expectation |
| AD-19 | Build agent-facing system first; web UI later as another API client | Fastest path to the core value | UI first | — |
| AD-20 | GitHub App + GitHub Actions integration; Git host behind a provider interface | Primary expected workflow | Personal tokens; multi-host now | Customers need GitLab/Bitbucket |
| AD-21 | AWS, single region, serverless; function per domain; Aurora Serverless v2 (Postgres) with RDS Proxy | Cost scales with use; relational model fits; small idle floor accepted | Fargate; DynamoDB; monolith Lambda | Cold starts, DB floor cost, or residency demands |
| AD-22 | TypeScript for backend, CLI (single-file executable), SDK, Action, later UI | Team does not write Rust; one language and shared types | Rust; Go | CLI startup measured too slow |
| AD-23 | Operational logs separate from audit; structured JSON, correlation ids, no content in logs | Debuggability without leaking tenant data | Single combined log | — |
| AD-24 | No plans, pricing or billing for now; keep entitlement layer, usage metering, caps | Free launch; avoid rewrite later | Build billing now | Decision to charge |
| AD-25 | Attachment storage caps at both org and project level | Cost and abuse control | Org-only | — |
| AD-26 | Failed evidence does not auto-create bugs; waivers need human approval and a reason, agents may request | Avoid noise; accountability | Auto-bug; agent-approved waivers | — |
| AD-27 | Comments are typed (`note, question, decision, handoff, review, blocker`) | Agents filter by type to save tokens | Free-form threads | — |

## Default (assumed unless objected)

| ID | Decision | Why |
|---|---|---|
| AD-28 | Digests are generated by the system (Bedrock text model); the full ticket stays authoritative | Consistent quality, agent-independent |
| AD-29 | Plan lapse/downgrade never deletes data; retention shortening takes effect only after notice | Irreversible purge needs warning |
| AD-30 | Agents don't count as seats if billing returns; meter usage instead | Seat-per-agent penalizes the core use case |

## Open

| ID | Question | Leaning |
|---|---|---|
| AD-31 | Does BYOK cover the append-only audit log? | Include, but design retention purge with key availability in mind |
| AD-32 | Auth layer: Cognito base or custom SAML/OIDC/SCIM? | Evaluate TypeScript library maturity first |
| AD-33 | Operational log retention period | Short (days–weeks) + S3 archive; you set the number |
| AD-34 | Observability stack: AWS-native only, or Datadog/Grafana | AWS-native first |
| AD-35 | Customer-facing status/usage visibility for org admins | Yes, via CLI first |
| AD-36 | Which environments/embedding models are available in the chosen AWS region | Verify before commit |
| AD-37 | Embedding model choice and similarity thresholds | Tune against the evaluation set |
| AD-38 | Data deletion policy for long-inactive orgs | Document explicitly before launch |

## Validate (decided, measure before relying on the claim)

| ID | Claim | Measurement |
|---|---|---|
| AD-39 | CLI is cheaper in tokens/turns than MCP | Same tasks, count tokens, turns, errors |
| AD-40 | Compact line format beats compact JSON | Token count and agent error rate |
| AD-41 | Single-file TypeScript CLI starts fast enough | Cold start vs. Go/Rust baseline |
| AD-42 | Lambda + Aurora meets latency and cost goals | Load test; check current AWS pricing |
| AD-43 | Duplicate-check thresholds are accurate | Labeled evaluation set |

## Added: solo agentic development

| ID | Decision | Why | Alternatives | Revisit when |
|---|---|---|---|---|
| AD-44 | Solo workflow: agents write all code, human merges PRs; branch protection requires PR + CI, 0 approvals | GitHub forbids self-approval; one human | Require approvals; direct pushes | A second person joins |
| AD-45 | Docs split into small per-topic files under `docs/product/` with `PRODUCT.md` as a routing index | Agents read only what the task needs; saves tokens | One large product doc | Files drift or sprawl |
| AD-46 | Root `CLAUDE.md` kept short; nested `CLAUDE.md` per package, loaded when working there | Rules appear exactly where needed | One large rules file | — |
| AD-47 | One domain = one folder with fixed file names in `packages/core/src/<domain>/`; files under 300 lines; no default exports or barrel files | Predictable paths, less searching | Free-form layout | — |
| AD-48 | pnpm workspace monorepo with a single `pnpm check` command (Default; set up in milestone M0) | One command for agents to run before handoff | Multiple repos; npm/yarn | Tooling pain |
| AD-49 | `docs/BUILD-PLAN.md` holds ordered milestones with exit checks; dogfood the product once M5 is done | Agents always know the next task | Ad hoc task picking | — |
| AD-50 | Test strategy per TESTING.md: unit, real-Postgres integration, invariant, contract, few E2E journeys on the dev stack; Vitest and Testcontainers (Default); coverage as a signal, not a target | Tests are the main check on agent-written code | Mocked DB; coverage threshold | `pnpm check` too slow or runner pain |
| AD-51 | Coding agent gets dev-only AWS access through an IAM Identity Center permission set `AgentDev` and group `coding-agent`, defined in CDK (`infra/`); no IAM user, no access keys | Keeps INV-I1 (no static credentials); sessions are short-lived and revocable by removing group membership | IAM user with access keys (breaks INV-I1); full-admin permission set | Staging/prod agent access is needed, or Identity Center administration is delegated to the dev account |
