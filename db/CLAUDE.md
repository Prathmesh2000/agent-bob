# db
Forward-only SQL migrations in `migrations/`, backward compatible with the previous release (expand, then contract).
- Every tenant table: `org_id` NOT NULL, RLS enabled, indexes lead with `org_id` (INV-T1, T2).
- Audit/ledger/comments/evidence tables: insert-only; grant no UPDATE/DELETE to the app role (INV-A1).
- pgvector index rows carry org_id, project_id, model_id, content_hash.
- Spec: docs/product/10-architecture.md.

## Tooling
- `bootstrap/roles.sql`: idempotent cluster roles (`atm_migrate`, `atm_app`, `atm_retention`), run with admin rights, not by `atm_migrate`.
- Runner: `packages/core/src/db/migrate.ts`; CLI `node scripts/migrate.ts` (env `ATM_DATABASE_URL`). Files `NNNN_snake_case.sql`; never edit an applied file; no hard-coded schema names; migration numbers are reserved per milestone (BUILD-PLAN.md).
