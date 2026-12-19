# Invariants

Rules that must hold at all times. Code, migrations, reviews and tests are judged against this list. Changing an invariant requires a new entry in [DECISIONS.md](DECISIONS.md). Each invariant has an id so tests, PRs and ADRs can cite it.

## Tenancy
- **INV-T1** Every tenant-owned row has `org_id`. No query, job, log query or index lookup runs without an `org_id` scope.
- **INV-T2** Postgres row-level security is enabled on every tenant table; application scoping is a second layer, never the only one.
- **INV-T3** No principal reads or writes across organizations. Semantic index queries filter by `org_id` (and `project_id` where relevant).
- **INV-T4** An organization has at most its project cap (default and ceiling: 20), enforced in the database path, not only the API.

## Audit and history
- **INV-A1** The audit log, doc change ledger, comments and evidence are append-only. No API, role, agent or admin can update or delete them.
- **INV-A2** Only the system retention role removes audit data, only after the organization's retention window, and the purge writes its own audit event (range, count).
- **INV-A3** Every state change writes an audit event in the same transaction as the change. No change without an event.
- **INV-A4** Editing a versioned entity creates a new version. Restore creates a new version, never rewrites history.
- **INV-A5** Sensitive actions (waiver, skip, cancel, approval, role change, credential revoke) require a recorded reason.

## Identity and authority
- **INV-I1** No static credentials for agents: no API keys, long-lived tokens or client secrets exist in the product, code, config or CI.
- **INV-I2** Agent access tokens are short-lived (minutes) and scoped to projects and capabilities.
- **INV-I3** Every action is attributed to an authenticated principal. Delegated actions are attributed to both agent and human.
- **INV-I4** A principal cannot approve its own request. Waivers, final-environment promotion and final-environment hotfix skips need a human approver.
- **INV-I5** A custom role cannot exceed its creator's rights or grant human-only approvals.
- **INV-I6** All interfaces (CLI, MCP, SDK, UI, Action) go through the core API. No interface has its own trust path or bypasses permission, budget, audit or duplicate checks.
- **INV-I7** Deny by default. A missing permission, entitlement or budget check fails closed.

## Work model
- **INV-W1** Nesting is `Epic → Story/Task/Bug → Sub-task`. Sub-tasks have no children.
- **INV-W2** Epic status is derived from children and never set directly.
- **INV-W3** Dependency cycles are rejected.
- **INV-W4** An item enters `ready` only with a goal, checkable acceptance criteria and completed dependencies.
- **INV-W5** An item cannot reach `done` or be promoted while a required checklist item is not `pass` or `waived`.
- **INV-W6** A claim is atomic and leased. Only one active claim per item; expired leases release automatically.
- **INV-W7** Promotion requires passing the previous environment, except an audited hotfix skip.
- **INV-W8** Failed evidence never auto-creates a bug.
- **INV-W9** Work-item creation runs the duplicate check; skipping it needs a logged reason.
- **INV-W10** Features are a flat catalog; work links to them, they do not contain work.

## Data handling
- **INV-D1** Logs never contain secrets, tokens, attachment contents or full ticket/doc text. Log ids and sizes only.
- **INV-D2** Retention purges also remove matching embeddings, and org deletion removes all org data including index rows.
- **INV-D3** Semantic indexing is optional per organization; exact and keyword checks work without it and never depend on index freshness.
- **INV-D4** BYOK-covered data is unreadable when the key grant is revoked, and the system fails with clear errors rather than falling back to unencrypted storage.
- **INV-D5** Customer-account model access uses assumed roles with an external id. No customer keys are stored.
- **INV-D6** All writes are idempotent via request ids; queue consumers tolerate duplicate delivery.
- **INV-D7** Plan downgrade or lapse never deletes customer data.

## Agent-facing output
- **INV-O1** Default output is compact. Full detail is opt-in.
- **INV-O2** Errors carry a stable code, short message, hint and `request_id`.
- **INV-O3** Free-text fields have enforced length limits; large content is stored as attachments with metadata and previews.
- **INV-O4** Retrieval returns ids, scores and summaries, not pasted content, and only for items the caller may read.

## Operations
- **INV-X1** (untestable) Infrastructure is defined in code and changed only through reviewed pull requests deployed by CI. No manual console changes outside break-glass, which is logged and reconciled back into code.
- **INV-X2** Dead-letter queue arrivals always alert.
- **INV-X3** Every resource is tagged (see REPO-RULES.md).
- **INV-X4** (untestable) Production log access is restricted and audited.
