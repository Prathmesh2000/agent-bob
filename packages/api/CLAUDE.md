# packages/api
Thin Lambda handlers, one folder per domain. Validate, authorize, call core, shape compact output. No business logic here.
- Never query the DB directly; call core services.
- Output compact by default (INV-O1); errors use the sdk error-code catalog with request_id (INV-O2).
- Idempotent writes via request id (INV-D6).
- Spec: docs/product/08-interfaces.md, 11-operations.md.
