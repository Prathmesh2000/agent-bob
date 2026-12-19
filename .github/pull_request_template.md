## What and why
<!-- One or two sentences. Link the ticket: W-__ -->

## Invariants touched
<!-- List INV ids this change relies on or could affect, or "none". -->

## Decisions
<!-- New or changed decision? Add a row to docs/DECISIONS.md and link it, or "none". -->

## How it was tested
<!-- Tests added/run. Invariant tests for any tenancy, audit, auth, or approval change. -->

## Risk and rollout
- [ ] Migration included (forward-only, backward compatible)
- [ ] IAM / permission / entitlement change (call out below)
- [ ] IaC diff attached
- [ ] Rollback plan:

## Checklist
- [ ] Every DB access is `org_id`-scoped
- [ ] State changes write audit events in the same transaction
- [ ] No secrets, tokens, or content in logs
- [ ] No static credentials added
- [ ] Docs updated
