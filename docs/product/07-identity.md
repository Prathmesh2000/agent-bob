## 9. Identity, permissions and budgets

### 9.1 Principals
- **Human:** belongs to an organization, one fixed role per org and per project.
- **Agent:** registered by a human, scoped to projects, with a capability set, status (`active | suspended | revoked`), optional expiry.
- **Integration (CI, Git):** treated like an agent with a narrow profile.

### 9.2 Human roles (fixed)
Org Owner, Org Admin, Project Admin, Contributor, Reviewer/Approver, Viewer. Approver can be granted per environment.

### 9.3 Agent capabilities (custom roles allowed)
`read, create_ticket, edit_ticket, claim, transition, comment, attach, write_evidence, edit_docs, request_waiver, request_skip, promote (up to a ceiling), manage_features`. Built-in profiles: Worker, Planner, Reviewer, Release. Custom roles are composed by org/project admins and can never exceed their creator's rights or grant the human-only approvals.

### 9.4 Hard rules
- Deny by default; least privilege; no cross-organization access.
- **No self-approval.** Waivers, final-environment promotion and final-environment hotfix skips are human-only by default.
- Audit and ledger are untouchable except by the retention job.
- Every permission denial is auditable.
- Per-project overrides: which agents act and with which role, allowed transitions per role, locked docs, environment approvers, rate limits.

### 9.5 Authentication
- **Humans:** SSO (SAML/OIDC), SCIM provisioning/deprovisioning, MFA via the identity provider; orgs can require SSO. CLI login uses the **device authorization flow** and receives short-lived credentials.
- **Agents:** **workload identity only. No static keys, tokens or client secrets exist in the product.** An org registers an agent against a trusted issuer and identity claim (GitHub Actions OIDC, AWS IAM role, Kubernetes service account). The agent presents the issuer's signed token and receives a short-lived, scoped access token (minutes), optionally sender-constrained (mTLS/DPoP). Revoking an agent stops exchange immediately.
- **Local agents** (no workload identity) run under a short-lived, scoped **delegation** from a signed-in human via device flow; actions are attributed to both, and permissions never exceed the human's.
- Deactivating a human can suspend agents they registered.

### 9.6 Budgets
Limits on tokens, runs and concurrent claims, per agent, project and organization, over a daily/monthly window. At the limit the agent is paused or blocked from new claims and a human is notified; the event is audited. The stricter limit wins.

### 9.7 Entitlements (no plans yet)
All features are free for now and there is no plan, trial or pricing exposed. Internally, every feature check passes through an **entitlement layer** (currently one plan for everyone), usage is **metered per organization** (embeddings, storage, API volume, agent runs), and caps/rate limits remain. Planned plan structure (Trial 30 days / Team / Enterprise) is documented but switched off.

