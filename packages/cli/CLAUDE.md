# packages/cli
Primary agent interface. TypeScript, built as a single-file executable. Thin: calls the sdk only.
- Compact output default, `--full` opt-in, batch ops, request-id idempotency, honor retry_after.
- Humans use it too: login (device flow), inbox, approve, apply.
- No logic that bypasses the API (INV-I6). Keep startup fast; lazy-load rare commands.
- Spec: docs/product/08-interfaces.md.
