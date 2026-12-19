## 11. Integrations

- **GitHub App** (not personal tokens), per-repo access, webhooks. Claiming can create a branch from the ticket id; commits/PRs referencing `W-42` link automatically; PR opened → `in_review`, merged → `done` (configurable); touch paths and conflicts derived from PR diffs; repo docs import.
- **GitHub Actions:** CI results become evidence on the matching checklist item and environment; deploy jobs report environment status; a promotion-gate call ("may W-42 go to prod?") fails the workflow if checks/approvals are missing; workflows authenticate by OIDC as a narrow service principal.
- Git host is behind a provider interface; only GitHub ships.
- Notifications: email and webhook/Slack when something needs a human.

