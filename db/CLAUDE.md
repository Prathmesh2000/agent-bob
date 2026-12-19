# db
Forward-only SQL migrations in `migrations/`, backward compatible with the previous release (expand, then contract).
- Every tenant table: `org_id` NOT NULL, RLS enabled, indexes lead with `org_id` (INV-T1, T2).
- Audit/ledger/comments/evidence tables: insert-only; grant no UPDATE/DELETE to the app role (INV-A1).
- pgvector index rows carry org_id, project_id, model_id, content_hash.
- Spec: docs/product/10-architecture.md.
