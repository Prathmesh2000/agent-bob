## 5. Docs

Project-level and org-level docs: PRDs, specs, architecture, ADRs, runbooks, guides, references. Status `draft | approved | deprecated`.

- Stored as **sections** with stable ids and one-line summaries; read by outline, section, or whole doc.
- Versioned, diffable, append-only history. Markdown with a restricted element set.
- Linked to features and work items, two-way, section-level.
- **Agents write docs directly**; every change is recorded in the **doc change ledger**: doc, section, version before/after, compact diff, actor, `caused_by` (work item or feature change), required reason, timestamp.
- Per doc or project, a doc can be locked to **proposal-only** (human approves). Default is direct.
- When a linked doc version changes, citing work items are flagged. A `modifies` ticket cannot close until its linked docs are updated or "no doc change needed" is recorded with a reason.
- Imports: repo Markdown, later Notion/Confluence; imported docs keep a link to source.
- Attachments allowed, under the same storage caps.

