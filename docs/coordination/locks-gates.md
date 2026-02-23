# Locks, Gates & Promises

The coordination system provides four mechanisms for controlling access to shared resources: **locks** for mutual exclusion, **gates** for human approval workflows, **promises** for cross-agent commitments, and **preflight** checks for pre-modification validation.

## Locks

File-based mutual exclusion using `flock(2)`. Locks prevent multiple agents from modifying the same resource simultaneously.

### How Locks Work

Locks use the operating system's `flock` mechanism with JSON metadata files:

```
coordination/locks/
├── browser-openclaw.lock      # flock file
├── browser-openclaw.lock.meta # JSON metadata
├── api-server.lock
└── api-server.lock.meta
```

Each lock has two files:
- **`.lock`** — The actual `flock` file. Held by the owning process.
- **`.lock.meta`** — JSON metadata: who acquired it, when, and with what timeout.

### Acquiring a Lock

```bash
$ coord lock acquire browser-openclaw scout 600
✓ Lock acquired: browser-openclaw by scout (timeout: 600s)
```

Parameters:
- **resource** — The resource to lock (must be a known resource in `services-registry.json`)
- **agent** — The agent acquiring the lock
- **timeout_sec** — Auto-expiry in seconds (for stale lock detection)

### Releasing a Lock

```bash
$ coord lock release browser-openclaw scout
✓ Lock released: browser-openclaw by scout
```

### Checking Lock Status

```bash
$ coord lock check browser-openclaw
Lock status: browser-openclaw
  Held by: scout
  Acquired: 2026-02-23T15:00:00Z
  Timeout: 600s
  Expires: 2026-02-23T15:10:00Z
```

### Listing All Locks

```bash
$ coord lock list
Active Locks:
  browser-openclaw — scout (expires in 342s)
  api-server — dev (expires in 128s)
```

### Stale Lock Detection

Locks have a timeout embedded in their metadata. If the lock holder crashes without releasing, the metadata's expiry time allows other agents to detect and force-release stale locks:

```bash
# Force release (orchestrator only)
$ coord lock force-release browser-openclaw
✓ Force released: browser-openclaw
```

:::warning Force Release
`force-release` should only be used by the orchestrator when a lock holder has definitively crashed. Using it while the holder is still active can cause resource conflicts.
:::

### Path Traversal Protection

Lock file paths are validated to stay within the `locks/` directory. Attempts to use `../` or absolute paths in resource names are rejected, preventing file system escape.

### Re-entrant Locks

Locks are re-entrant — the same agent can acquire a lock it already holds without deadlocking. The metadata is updated with the new timeout.

## Gates

Human-in-the-loop approval workflows. Agents request permission for sensitive operations, and a human approves or rejects.

### Gate Workflow

```mermaid
stateDiagram-v2
    [*] --> Pending : agent requests gate
    Pending --> Approved : human approves
    Pending --> Denied : human denies
    Pending --> Expired : timeout exceeded
    Approved --> [*]
    Denied --> [*]
    Expired --> [*]
```

### Requesting Approval

```bash
$ coord gate request scout "deploy production" browser-openclaw \
    "Need to deploy new login page to production"
✓ Gate request created: #7
  Awaiting approval for: deploy production
  Resource: browser-openclaw
  Agent: scout
```

### Approving / Denying

```bash
# Approve
$ coord gate approve 7 --by enki
✓ Gate #7 approved by enki

# Deny
$ coord gate deny 7 --by enki --reason "Not ready for production"
✗ Gate #7 denied by enki: Not ready for production
```

### Checking Gate Status

```bash
$ coord gate check 7
Gate #7:
  Operation: deploy production
  Resource: browser-openclaw
  Agent: scout
  Status: approved
  Decided by: enki
  Decided at: 2026-02-23T15:05:00Z
```

### Sensitive Operations

The gate system maintains a registry of operations that always require approval:

```bash
# Check if an operation is sensitive
$ coord gate is-sensitive "deploy production"
⚠ Sensitive operation: deploy production requires gate approval

# List sensitive operations
$ coord gate sensitive list

# Register a new sensitive operation
$ coord gate sensitive add "database migration"
```

### Gate Expiry

Pending gates automatically expire after a configurable timeout:

```bash
# Expire all overdue pending gates
coord gate expire
```

## Promises

Cross-agent commitments with deadlines. An agent promises to deliver something by a specific time, and the system tracks fulfillment.

### Creating a Promise

```bash
$ coord promise create scout dev "API documentation" \
    --due "2026-02-24T18:00:00Z"
✓ Promise created: #3
  From: scout → To: dev
  Deliverable: API documentation
  Due: 2026-02-24T18:00:00Z
```

### Promise Lifecycle

| Status | Description |
|--------|-------------|
| `pending` | Active commitment, not yet due |
| `fulfilled` | Deliverable completed on time |
| `breached` | Due date passed without fulfillment |
| `cancelled` | Voluntarily withdrawn |

### Deduplication

Promises use SHA-256 `promise_key` for deduplication. Creating a promise with the same from/to/deliverable combination returns the existing promise instead of creating a duplicate.

### Fulfilling a Promise

```bash
$ coord promise fulfill 3
✓ Promise #3 fulfilled
```

### Breach Detection

The `sweep` command checks all pending promises for breaches:

```bash
$ coord promise sweep
⚠ Promise #5 breached: overdue by 2h 30m
  From: dev → To: scout
  Deliverable: Database schema migration
```

Breached promises generate `promise_breached` events that flow through the [notification pipeline](./notifications.md).

### Listing Promises

```bash
$ coord promise list
Promises:
  #3 FULFILLED scout→dev "API documentation" (due 2026-02-24)
  #5 BREACHED dev→scout "Database schema migration" (due 2026-02-23)
  #7 PENDING ops→dev "Infrastructure audit" (due 2026-02-25)
```

## Preflight Checks

Pre-modification validation. Before touching any resource, run a preflight check to catch conflicts early.

### Usage

```bash
$ coord preflight scout browser-openclaw modify
✓ Pre-flight passed: scout may modify browser-openclaw
```

### What Preflight Checks

| Check | Description |
|-------|-------------|
| **Agent validation** | Is the agent registered in `services-registry.json`? |
| **Resource validation** | Is the resource known? |
| **Lock status** | Is the resource currently locked by another agent? |
| **Active task conflicts** | Are there conflicting active tasks on this resource? |
| **Deduplication** | Would this action create a duplicate task? |
| **Sensitivity** | Does this operation require gate approval? |
| **Protection level** | Is the resource HARD-protected (requires gate) or SOFT (log only)? |

### Protection Levels

Resources in `services-registry.json` have protection levels:

| Level | Behavior |
|-------|----------|
| **HARD** | Preflight blocks. Agent must request gate approval from resource owner. |
| **SOFT** | Preflight warns. Agent should log changes in the changelog and notify owner. |
| **NONE** | No restrictions. Agent can proceed freely. |

```bash
# HARD-protected resource
$ coord preflight scout coordination modify
✗ Pre-flight BLOCKED: coordination is HARD-protected
  Owner: ops
  Action required: coord gate request scout "modify" coordination "<reason>"

# SOFT-protected resource
$ coord preflight scout browser-openclaw modify
⚠ Pre-flight WARNING: browser-openclaw is SOFT-protected
  Owner: claw
  Recommendation: log changes and notify owner
  ✓ Proceeding is allowed
```

## Interaction Map

```
Preflight ──check──→ Locks (is resource locked?)
    │                  ↑
    │            acquire/release
    │                  │
    └──check──→ Gates (is operation sensitive?)
                   ↑
             request/approve
                   │
Promises ──────────┘ (cross-agent commitments)
```

All four mechanisms work together:
1. **Preflight** checks lock status and sensitivity before work begins
2. **Locks** prevent concurrent modifications during work
3. **Gates** require human approval for sensitive operations
4. **Promises** track cross-agent delivery commitments
