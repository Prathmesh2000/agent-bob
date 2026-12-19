## 14. Validation still required

These are targets and expectations, not measured facts:
- Token cost: benchmark verbose JSON vs compact JSON vs line format, and CLI vs MCP, on identical tasks (tokens, turns, error rate).
- CLI single-executable startup time.
- Lambda cold-start and p95 targets; Aurora minimum capacity and idle cost; Bedrock model availability and pricing in the chosen region (verify current figures).
- Duplicate-check thresholds against a labeled evaluation set.
- Load test: many agents claiming from one queue; webhook storms.
- SAML/SCIM library maturity in TypeScript.
