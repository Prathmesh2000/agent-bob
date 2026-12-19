## 4. Ticket content

- **Comments:** typed — `note, question, decision, handoff, review, blocker`. Append-only; corrections are new comments referencing the old. Questions can be resolved with a linked answer. Agents can filter by type.
- **Attachments:** stored in object storage; the ticket holds metadata (name, type, size, hash, uploader, one-line description). Immutable and versioned. Agents read metadata by default and fetch content on demand; large text gets a preview.
- **Test plan:** approach (unit/integration/e2e/manual/exploratory), scope and exclusions, runnable commands, required environments, risks. For `modifies` items, the feature's regression checks are pulled in.
- **Checklist:** acceptance items and test items in one list. Item status: `pending | pass | fail | waived | waiver_pending`. A ticket cannot reach `done`, or be promoted, while required items are not `pass` or `waived`.
- **Waivers:** an agent may *request* a waiver with a required reason; the ticket goes to `needs_input`. Only a human approves. An agent can never approve its own waiver. Request, approver and reason are audited.
- **Evidence:** attached to a checklist item and environment. Types: test run, screenshot, log excerpt, recording, commit/PR link, manual sign-off. Automated evidence stores a compact record (command, exit code, counts, first failures) with the full log as an attachment. Immutable; a re-test adds new evidence. Failed evidence does **not** auto-create a bug.
- **Digest:** a system-maintained short summary of each ticket (goal, status, open checklist items, key decisions, blockers), tagged with the version it was built from. The full ticket is always authoritative.
- **Quality lint:** flags vague acceptance wording before `ready`.

