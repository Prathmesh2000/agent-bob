## 1. Purpose

Software is increasingly built by coding agents. Traditional trackers (Jira, Linear) are built for humans: verbose, UI-first, and expensive for an agent to read. This product is a task manager whose primary user is an **agent**, and whose cost model is **tokens**.

Goals:
1. **Token-cheap by default.** Every read returns the smallest useful payload; detail is pulled on demand.
2. **Agent-native interface.** CLI first, thin MCP adapter, API and SDK. No UI in the first build.
3. **Full traceability.** Every change by every actor is recorded, append-only.
4. **Safe multi-tenancy.** Many organizations, strict isolation.
5. **Fast, reliable, cost-friendly.** Serverless on AWS, single region.

Non-goals (for now): sprints, story points, velocity charts, rich-text editing, human notifications beyond "something needs you", a web UI, billing.

## 2. Build order

The first build is **agent-facing only**: core API, CLI, MCP adapter, SDK, GitHub Action. The human web UI is part of the product but built later; all logic lives in the API so a UI is just another client. Humans act through the CLI (SSO device login) in the meantime: approvals, inbox, org setup via applied config files.

