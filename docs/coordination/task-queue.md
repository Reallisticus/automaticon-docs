# Task Queue

The task queue is the heart of the coordination system. It manages the full lifecycle of work items — from creation through assignment, execution, and completion — using a priority-based FIFO queue backed by SQLite.

## State Machine

Every task follows a well-defined state machine with six possible states:

```mermaid
stateDiagram-v2
    [*] --> pending : queue add
    [*] --> blocked : queue add (has unmet deps)

    pending --> active : claim (run_id assigned)
    blocked --> pending : all dependencies completed

    active --> completed : complete (with run_id)
    active --> cancelled : cancel
    active --> pending : unclaim / reclaim (under max_attempts)
    active --> timed_out : reclaim (max_attempts exceeded)

    completed --> [*]
    cancelled --> [*]
    timed_out --> [*]
```

### State Descriptions

| State | Description |
|-------|-------------|
| `pending` | Queued and awaiting claim. Eligible for auto-assignment by the router. |
| `active` | Claimed by an agent. Work in progress. Protected by lease and run_id. |
| `completed` | Finished successfully. Result stored. Triggers dependency unblocking. |
| `cancelled` | Manually cancelled. Reason stored in result field. |
| `timed_out` | Lease expired and retry limit (`max_attempts`) exceeded. |
| `blocked` | Waiting for dependency tasks to complete before becoming claimable. |

## Task Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | int | Auto-incremented primary key |
| `agent` | string | Assigned agent (e.g., `scout`, `dev`, `ops`) |
| `resource` | string | Target resource (e.g., `browser-openclaw`, `coordination`) |
| `action` | string | Human-readable task description |
| `priority` | int (1-10) | Current priority. 10 = highest, 1 = lowest |
| `base_priority` | int (1-10) | Original priority (preserved when escalation bumps `priority`) |
| `status` | string | One of: `pending`, `active`, `completed`, `cancelled`, `timed_out`, `blocked` |
| `eta_minutes` | int | Estimated time to complete |
| `run_id` | UUID | Unique claim token. Required for complete/heartbeat/unclaim |
| `claimed_by` | string | Agent that claimed the task |
| `lease_sec` | int | Lease duration in seconds |
| `lease_expires_epoch` | int | Unix timestamp when lease expires |
| `heartbeat_at` | datetime | Last heartbeat timestamp |
| `heartbeat_epoch` | int | Last heartbeat as Unix epoch |
| `attempts` | int | Number of times this task has been claimed |
| `max_attempts` | int | Maximum claim attempts before `timed_out` (default: 3) |
| `depends_on` | JSON | List of task IDs this task depends on |
| `dedupe_key` | string | SHA-256 hash of `resource:action` for deduplication |

## Atomic Claims

Task claiming uses a single atomic SQL statement to prevent race conditions:

```sql
UPDATE tasks
SET status = 'active',
    claimed_by = ?,
    run_id = ?,
    started_at = ?,
    lease_sec = ?,
    lease_expires_epoch = ?,
    heartbeat_at = ?,
    heartbeat_epoch = ?,
    attempts = attempts + 1
WHERE id = ? AND status = 'pending'
```

The `WHERE status = 'pending'` clause ensures that if two agents try to claim the same task simultaneously, only one succeeds — the other gets zero rows affected.

:::tip Run ID Ownership
The `run_id` (a UUID v4) acts as an ownership token. Operations like `complete`, `heartbeat`, and `unclaim` require the correct `run_id`, ensuring only the rightful claimer can modify the task.
:::

## Lease Management

Leases prevent tasks from being stuck forever if an agent crashes or goes silent.

### Lifecycle

1. **Set on claim** — `lease_expires_epoch = now + lease_sec`
2. **Extended via heartbeat** — `lease_expires_epoch = now + extend_sec`
3. **Checked by reclaim** — Finds tasks where `lease_expires_epoch < now`

### Heartbeats

For long-running tasks, send heartbeats to extend the lease:

```bash
# Extend lease by 900 seconds
coord queue heartbeat 42 "a1b2c3d4-..." 900
```

:::warning Lease Expiry
If a task's lease expires and no heartbeat is received, the enforcement watchdog will detect it. After `max_attempts` (default 3) claims, the task moves to `timed_out`.
:::

### Reclaim

The reclaim process handles expired leases:

```bash
# Reclaim all tasks with expired leases
coord queue reclaim
```

- If `attempts < max_attempts` → task returns to `pending` for re-claim
- If `attempts >= max_attempts` → task moves to `timed_out`

## Deduplication

Tasks are deduplicated using a SHA-256 hash of `resource:action` (truncated to 20 characters). When adding a task, if a `pending`, `active`, or `blocked` task with the same dedupe key already exists, the existing task ID is returned instead of creating a duplicate.

```bash
# First call creates the task
$ coord queue add scout browser-openclaw "Fix login" --priority 5 --eta 10
✓ Task added: #42

# Second identical call returns existing task
$ coord queue add scout browser-openclaw "Fix login" --priority 5 --eta 10
⚠ Duplicate task exists: #42 (status: pending)
```

## Dependencies

Tasks can depend on other tasks. A task with unmet dependencies starts in `blocked` status and automatically moves to `pending` when all dependencies complete.

```bash
# Task 43 depends on tasks 41 and 42
coord queue add scout api-server "Deploy v2" --priority 7 --eta 5 --depends-on 41,42
```

When task 41 and 42 both complete, task 43 automatically transitions from `blocked` → `pending`.

## Database Configuration

The queue uses SQLite with these optimizations:

| Setting | Value | Purpose |
|---------|-------|---------|
| Journal mode | WAL | Concurrent reads during writes |
| `busy_timeout` | 5000ms | Wait for locks instead of failing immediately |
| Foreign keys | Enabled | Referential integrity |

### Key Indexes

```sql
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_agent ON tasks(agent);
CREATE INDEX idx_tasks_priority ON tasks(priority DESC, queued_at ASC);
CREATE INDEX idx_tasks_lease ON tasks(lease_expires_epoch);
CREATE INDEX idx_tasks_dedupe ON tasks(dedupe_key);
```

## Full Lifecycle Example

```bash
# 1. Pre-flight check
$ coord preflight scout browser-openclaw modify
✓ Pre-flight passed: scout may modify browser-openclaw

# 2. Add a task
$ coord queue add scout browser-openclaw "Fix dashboard layout" --priority 7 --eta 15
✓ Task added: #42

# 3. Claim it (returns JSON with run_id)
$ coord queue claim scout --task-id 42 --lease-sec 900
✓ Task claimed: #42 by scout
{
  "id": 42,
  "run_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "status": "active",
  "lease_sec": 900,
  "lease_expires_epoch": 1771880395
}

# 4. Heartbeat during work
$ coord queue heartbeat 42 "a1b2c3d4-e5f6-7890-abcd-ef1234567890" 900
✓ Heartbeat recorded for task #42

# 5. Complete
$ coord queue complete 42 "Dashboard layout fixed, deployed" \
    --run-id "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
✓ Task completed: #42
```

## Priority Scale

| Priority | Level | Use Case |
|----------|-------|----------|
| 9–10 | 🔴 Critical | Service down, data loss risk |
| 7–8 | 🟠 High | Production issues, blocking work |
| 5–6 | 🟡 Normal | Feature work, routine tasks |
| 3–4 | 🔵 Low | Documentation, cleanup |
| 1–2 | ⚪ Backlog | Someday/maybe items |

:::tip Auto-Escalation
The [enforcement engine](./enforcement.md) automatically escalates priority when tasks exceed their ETA: +1 at 1.5× ETA, +2 at 2× ETA, +3 at 3× ETA.
:::

## Event Log

Every state transition is recorded in the `task_events` table:

```bash
$ coord queue events 42
Task #42 Events:
  2026-02-23T15:00:00 queued by scout
  2026-02-23T15:00:05 claimed by scout (run_id: a1b2c3d4...)
  2026-02-23T15:10:00 heartbeat by scout
  2026-02-23T15:14:30 completed by scout
```

Events are surfaced to the [notification pipeline](./notifications.md) for delivery to configured routes.
