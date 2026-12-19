## 13. Reliability, traffic and observability

Traffic: API Gateway rate limits per organization and agent with `retry_after`; tenant-aware throttling against noisy neighbors; reserved concurrency on critical functions and caps on non-critical ones; provisioned concurrency only on hot endpoints (`next`, `claim`); RDS Proxy; read replicas only if measured; short-TTL caching of config/permissions; pagination caps and delta reads; async buffering for webhooks and slow work. Capacity targets are set after the first load test, not guessed.

Logging (separate from the audit trail): structured JSON with `request_id`, `trace_id`, `org_id`, `project_id`, actor, operation, duration, outcome, error code; correlation ids propagate CLI → API → queue → worker and into audit events and run traces. Tracing across Lambda/SQS/DB. Metrics per endpoint and per tenant (rates, p50/p95/p99, throttles, queue depth/age, DLQ count, DB connections, cold starts, index lag, embedding failures, budget breaches). Alerts on user-felt symptoms first; DLQ arrivals always alert.

Errors have **stable codes**, a short message, a hint, and the `request_id` (e.g. `E_DUPLICATE_CHECK_REQUIRED`, `E_BUDGET_EXCEEDED retry_after=…`).

Privacy: never log secrets, tokens, attachment contents or full ticket/doc text; log ids and sizes; redaction is in a shared logging library. Production log access is restricted and audited. Short log retention with S3 archive; debug logging is off in production except temporary, expiring, per-org or per-request enablement; sample high-volume success paths.

Internal tools: lookup by `request_id`/run id (trace + logs + audit together), per-org health view, CLI `doctor`.

