# Agent Task Manager — Product Index

A task manager whose primary user is a coding agent. Multi-tenant, serverless on AWS, token-cheap, fully traceable. First build is agent-facing only (API, CLI, MCP adapter, SDK, GitHub Action); the web UI comes later.

**Do not read everything.** Read the one file that matches your task. Each is under ~60 lines.

| If you are working on… | Read |
|---|---|
| Why/goals/scope, build order | [product/00-overview.md](product/00-overview.md) |
| Orgs, projects, features, work items, statuses, claims | [product/01-domain.md](product/01-domain.md) |
| Comments, attachments, checklist, evidence, waivers, digests | [product/02-ticket-content.md](product/02-ticket-content.md) |
| Product docs and the doc change ledger | [product/03-docs.md](product/03-docs.md) |
| Duplicate check, semantic index, retrieval | [product/04-search.md](product/04-search.md) |
| Environments, promotion, hotfix skips | [product/05-environments.md](product/05-environments.md) |
| Audit log, versioning, run traces | [product/06-traceability.md](product/06-traceability.md) |
| Auth, SSO, roles, agent capabilities, budgets | [product/07-identity.md](product/07-identity.md) |
| CLI, MCP, SDK, token-efficiency rules | [product/08-interfaces.md](product/08-interfaces.md) |
| GitHub and Actions integration | [product/09-integrations.md](product/09-integrations.md) |
| AWS architecture, data, encryption, BYOK | [product/10-architecture.md](product/10-architecture.md) |
| Traffic, logging, errors, observability | [product/11-operations.md](product/11-operations.md) |
| What still needs measuring | [product/12-validation.md](product/12-validation.md) |

Cross-cutting: [INVARIANTS.md](INVARIANTS.md) (rules that always hold), [DECISIONS.md](DECISIONS.md) (why), [REPO-RULES.md](REPO-RULES.md) (git, code, AWS), [BUILD-PLAN.md](BUILD-PLAN.md) (what to build next, in order), [TESTING.md](TESTING.md) (test layers and rules).
