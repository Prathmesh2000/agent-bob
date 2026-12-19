# scripts
Repo tooling only. Keep each script small and documented in its header. No production side effects.

## check-invariants
`node scripts/check-invariants.ts [--base <ref>]` (part of `pnpm check`). Every testable `INV-` id in docs/INVARIANTS.md needs `tests/invariants/<id>.test.ts` or an entry in `invariants-pending.json`. The pending list may only shrink: when you add an invariant test, remove its id from the list in the same PR. Mark invariants that cannot be tested with `(untestable)` right after the id. Scripts run with Node's built-in TypeScript stripping: use `.ts` import extensions and erasable syntax only.
