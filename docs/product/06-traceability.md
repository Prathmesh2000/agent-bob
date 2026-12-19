## 8. Traceability

The audit log is the source of truth; current state is a projection of events.

- **Audit event:** id, timestamp, org, project, actor (human, or agent with id/model/run), entity, action, field-level diff, reason (required for sensitive actions), run id / parent event.
- **Append-only. No user, agent or admin can edit or delete.** Only the system retention job removes events, after the organization's configured retention window; the purge is itself recorded (range, count). Orgs may choose "forever".
- **Versioning:** work items, features, docs and configuration (environments, pipelines) are versioned; any version can be read or diffed; restoring creates a new version. An agent's claim records the spec version; a mid-flight change flags the item.
- **Agent run traces:** run record (agent, model, work item, start/end, outcome), step summaries (full payloads optional), artifacts (commits, PRs, test results, files), cost, handoff notes. Separate from the audit log because of volume.
- **Reads are layered:** one-line `history`, then `event <id>` for detail; filters by actor, entity, action, date, run. Export as JSON/CSV per organization.
- Retention is configurable per organization; run payloads may expire sooner than audit events.

