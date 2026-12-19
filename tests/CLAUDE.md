# tests
Cross-cutting tests. `invariants/` holds one file per testable INV id, named `INV-T1.test.ts`. Run against real Postgres; do not mock the DB for tenancy/RLS tests. A new invariant ships with its test. Unit tests live next to the code they test.
