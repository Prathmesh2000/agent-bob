# infra
AWS CDK (TypeScript). Single region, separate accounts per env. No console changes (INV-X1).
- One IAM role per Lambda, least privilege, no wildcard without a documented exception.
- Every queue ships with a DLQ and alarm. Tag every resource: project, env, owner, cost-center, managed-by=iac.
- Deploy only from GitHub Actions via OIDC deploy roles. Prod needs a human approval step.
- DB roles: app, migrate, retention. App role has no update/delete on audit/ledger tables.
- Spec: docs/product/10-architecture.md; rules: docs/REPO-RULES.md section 5.
