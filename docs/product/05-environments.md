## 7. Environments and release

- Each project defines its own **ordered environments** (e.g. `dev → qa → staging → prod`). Org-level **templates** can be copied into new projects; after copying the project's pipeline is independent.
- Each environment: name, order, type (`test | release`), approval requirement, checks (commands may differ per environment), approvers.
- Each work item carries **per-environment status**: `pending → in_testing → passed | failed → released`.
- **Promotion** requires passing the previous environment.
- **Hotfix skip:** allowed only for items flagged `hotfix` (or critical-severity bugs). Skips record actor and reason; skipping into the final environment requires human approval by default.
- Epic and feature views roll up status ("Cart: released in staging, not prod").
- Release bundles (groups promoted together) are a possible later entity.

