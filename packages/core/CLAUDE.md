# packages/core
Domain logic, permissions, audit. Pure TypeScript.
- Layout: `src/<domain>/{types,repo,service,permissions,events}.ts` + colocated `*.test.ts`. Domains: org, project, principal, auth, feature, workitem, content, environment, doc, search, audit, budget, entitlement, integration.
- Imports NOTHING from api/cli/mcp/workers or AWS/HTTP SDKs.
- `repo.ts` is the only place that touches the DB; every function takes an `OrgScope` (INV-T1).
- `service.ts` writes the audit event in the same transaction as the change (INV-A3).
- `permissions.ts` fails closed (INV-I7). No self-approval (INV-I4).
- Spec: docs/product/01-domain.md, 02, 06, 07.
