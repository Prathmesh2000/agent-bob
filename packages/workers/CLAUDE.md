# packages/workers
Queue consumers: index/embedding, digests, retention purge, webhooks, budget checks.
- Idempotent; safe on duplicate delivery (INV-D6). Every queue has a DLQ and alarm (INV-X2).
- Skip embedding when the content hash is unchanged; debounce rapid edits.
- Retention role purges audit data and matching embeddings, and writes its own audit event (INV-A2, D2).
- Spec: docs/product/04-search.md, 06-traceability.md.
