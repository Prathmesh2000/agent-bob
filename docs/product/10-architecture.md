## 12. Architecture

AWS, **single region**, serverless, function per domain.

```
CloudFront → S3 (UI, later)
API Gateway (HTTP API) → Lambda per domain (work items, features, docs,
  audit/ledger, auth/permissions, integrations, search/index, workers)
  ├─ Aurora Serverless v2 (Postgres + pgvector) via RDS Proxy
  ├─ S3 (attachments, per-org prefixes)
  └─ EventBridge / SQS → worker Lambdas (embeddings, digests, webhooks,
     retention purge, budget checks)
Webhooks in (GitHub, CI) → API Gateway → Lambda → SQS
```
Supporting: Secrets Manager, KMS, CloudWatch + X-Ray/OpenTelemetry, Step Functions only for multi-step flows needing retries, SSO/SCIM auth layer (Cognito or custom).

Language: **TypeScript** for backend, CLI (shipped as a single-file executable), SDK, Action, and the later UI. Revisit the CLI language only if measured startup is a problem.

Data:
- Postgres, `org_id` on every row, **row-level security** plus application scoping; indexes lead with `org_id`.
- Audit/ledger tables are insert-only, enforced by database roles; a separate retention role performs purges.
- Claims are short atomic single-row updates.
- Idempotency keys on all writes.
- Multi-AZ, point-in-time recovery, S3 versioning, dead-letter queues. Backup retention must honor org retention policy.

Encryption and key options (per-organization, optional, off by default):
- **BYOK (KMS):** customer-managed key in their account, granted to our service role; covers attachments and evidence payloads; revoking makes covered data unreadable, with clear failure handling. Whether the audit log is covered is an open decision (see DECISIONS.md).
- **BYO Bedrock:** the customer creates an IAM role trusting our service (external id required); embeddings and digests run in their account; no keys stored; failures fall back to keyword-only search and alert their admins.

