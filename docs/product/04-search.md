## 6. Duplicates, search and retrieval

**Duplicate prevention at creation**, scoped to the feature first, then the project:
1. Exact match (normalized title/key fields, hashed).
2. Keyword full-text.
3. Semantic similarity over the embedding index.

Results return `id + one-line summary + score`. Outcomes: create anyway (reason logged), link to existing, or add to existing. The check is **blocking for agents** and **advisory for humans**. Exact and keyword checks read the main tables directly and never depend on the index being fresh.

**Handling existing duplicates:** relations (`duplicate_of`, `supersedes`), merge (moves comments, evidence, links; ledgered; nothing deleted), a background scan that *flags* likely pairs (never auto-merges), and conflict detection for open items that modify the same feature or files.

**Semantic index and retrieval (RAG for agents):**
- Indexed: ticket digests, doc sections, features, `decision` and `handoff` comments.
- Postgres + pgvector with HNSW; hybrid ranking of keyword and vector scores, filtered by feature, status, type.
- Event-driven refresh through a queue; content-hash skip and debounce; latest version only; idempotent workers with a dead-letter queue. Eventually consistent (seconds of lag, stated openly).
- Retrieval returns section ids, scores and one-line summaries, never pasted full text. Results respect the caller's read permissions.
- Every row stores `model_id`; changing the embedding model is a planned side-by-side re-embed migration.
- Retention purge and org deletion remove the matching index rows.
- Quality: log accepted/dismissed/overridden warnings; maintain a small labeled evaluation set; admin reindex and consistency-check operations.
- Embeddings via **AWS Bedrock** (embedding model plus a small text model for digests), behind a model interface. Organizations may turn semantic indexing off and fall back to exact + keyword.

