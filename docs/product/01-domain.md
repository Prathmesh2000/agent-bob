## 3. Domain model

```
Organization                      root tenant; every row carries org_id
 ├─ Org docs                      shared standards, glossary, conventions
 ├─ Pipeline templates            optional; copied into projects
 └─ Project (max 20 per org)
     ├─ Environments              ordered pipeline, user-defined
     ├─ Features                  flat catalog of what exists (living)
     ├─ Docs                      sectioned, versioned, linked
     └─ Work items                Epic > Story/Task/Bug > Sub-task
          ├─ links to 1..n Features (creates | modifies | fixes | removes)
          ├─ Comments, Attachments, Test plan, Checklist, Evidence
          └─ Per-environment status
```

### 3.1 Organization and project
- Organization is the root entity. Project cap is **20 per organization** (configurable per org; 20 is the default and the ceiling).
- Every record carries `org_id`. No principal reads across organizations.

### 3.2 Features
- A feature/module is a **persistent catalog entry** (e.g. Auth, Cart), not a container of work. The catalog is **flat** (no sub-features).
- Status: `planned | active | deprecated`.
- Work items link to features with a relation: `creates`, `modifies`, `fixes`, `removes`. One item can link to many features; a feature accumulates history from all its linked items.
- A feature's history (linked work, notes, doc changes) is what an agent loads before modifying it.

### 3.3 Work items
Types: **Epic, Story, Task, Bug, Sub-task**.

Nesting: `Epic → Story/Task/Bug → Sub-task`. Sub-tasks are leaves. Epics are grouping only; epic status is derived from children, never set manually. Sub-tasks inherit the parent's feature links unless they set their own.

Core fields: short id (`W-42`, sub-tasks `W-42.1`), type, title, goal, priority, owner (agent or human), status, spec version, acceptance criteria, touch paths, dependencies, feature links, severity (bugs), environment-found-in (bugs), hotfix flag.

Relations: `blocks`, `depends_on`, `duplicate_of`, `related_to`, `supersedes`. Dependency cycles are rejected.

### 3.4 Statuses

| Status | Meaning |
|---|---|
| `backlog` | Captured, not ready |
| `ready` | Clear spec and acceptance criteria; dependencies done |
| `in_progress` | Claimed |
| `blocked` | Waiting on a dependency or external factor |
| `needs_input` | Stopped, waiting on a human decision or approval |
| `in_testing` | Automated/manual verification underway |
| `in_review` | Work finished, awaiting review |
| `done` | Dev-complete and accepted |
| `deferred` | Deliberately postponed, still wanted |
| `cancelled` | Dropped; kept for history |

`ready` is automatic when dependencies complete and the quality gate passes (checkable acceptance criteria and a goal). Failed tests send an item back to `in_progress` with the failure attached. "Shipped" is distinct from `done`: it means released in the project's final environment (see 05-environments.md).

### 3.5 Claim and lease
Atomic `claim` with a TTL and heartbeat. Crashed agents lose the lease automatically. Others' claims are released only by lease expiry or an admin. An agent edits only tickets it has claimed, unless granted broader rights.

