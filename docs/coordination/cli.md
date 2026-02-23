# CLI Reference

The coordination system CLI (`coord`) provides complete control over task queues, locks, gates, promises, watchdogs, notifications, and system status.

## Installation

The CLI is invoked via the `coord` wrapper script:

```bash
# From the coordination directory
coordination/coord <command> [subcommand] [options]

# Or via Python module
python -m pycoord <command> [subcommand] [options]
```

## Queue Commands

### queue add

Add a task to the queue.

```bash
coord queue add <agent> <resource> "<description>" \
    --priority <1-10> --eta <minutes> [--depends-on <id,id,...>]
```

```bash
$ coord queue add scout browser-openclaw "Fix dashboard layout" --priority 7 --eta 15
✓ Task added: #42
```

| Option | Default | Description |
|--------|---------|-------------|
| `--priority` | 5 | Priority level (1=lowest, 10=highest) |
| `--eta` | 10 | Estimated minutes to complete |
| `--depends-on` | — | Comma-separated task IDs this task depends on |
| `--max-attempts` | 3 | Max claim attempts before timed_out |

### queue claim

Claim a task from the queue. Returns JSON with `run_id`.

```bash
coord queue claim <agent> [--task-id <id>] [--lease-sec <seconds>]
```

```bash
$ coord queue claim scout --task-id 42 --lease-sec 900
✓ Task claimed: #42 by scout
{
  "id": 42,
  "agent": "scout",
  "status": "active",
  "run_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "lease_sec": 900,
  "lease_expires_epoch": 1771880395
}
```

| Option | Default | Description |
|--------|---------|-------------|
| `--task-id` | — | Specific task to claim. If omitted, claims highest-priority pending task. |
| `--lease-sec` | 900 | Lease duration in seconds |

### queue complete

Mark a task as completed.

```bash
coord queue complete <task_id> "<result>" --run-id "<run_id>"
```

```bash
$ coord queue complete 42 "Dashboard layout fixed, deployed to production" \
    --run-id "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
✓ Task completed: #42
```

:::warning Run ID Required
The `--run-id` must match the run_id returned by `claim`. This prevents unauthorized completion.
:::

### queue cancel

Cancel a pending or active task.

```bash
coord queue cancel <task_id> "<reason>"
```

```bash
$ coord queue cancel 42 "No longer needed — feature descoped"
✓ Task cancelled: #42
```

### queue list

List tasks with optional filters.

```bash
coord queue list [--agent <agent>] [--status <status>] [--limit <n>]
```

```bash
$ coord queue list --status active --limit 5
Tasks (5 shown):
  #391 ACTIVE P2 dev:automaticon-docs — DOCS: Write docs/coordination/index.md
  #392 ACTIVE P2 dev:automaticon-docs — DOCS: Write docs/coordination/task-queue.md
  #393 ACTIVE P2 dev:automaticon-docs — DOCS: Write docs/coordination/enforcement.md
  #394 ACTIVE P3 dev:automaticon-docs — DOCS: Write docs/coordination/routing.md
  #395 ACTIVE P3 dev:automaticon-docs — DOCS: Write docs/coordination/notifications.md
```

| Option | Default | Description |
|--------|---------|-------------|
| `--agent` | — | Filter by agent |
| `--status` | — | Filter by status (`pending`, `active`, `completed`, `cancelled`, `timed_out`, `blocked`) |
| `--limit` | 20 | Maximum results |
| `--resource` | — | Filter by resource |

### queue renew

Renew the lease on an active task.

```bash
coord queue renew <task_id> --lease-sec <seconds>
```

```bash
$ coord queue renew 42 --lease-sec 1800
✓ Lease renewed for task #42 (1800s)
```

### queue heartbeat

Send a heartbeat to extend the lease and prove liveness.

```bash
coord queue heartbeat <task_id> <run_id> <extend_sec>
```

```bash
$ coord queue heartbeat 42 "a1b2c3d4-..." 900
✓ Heartbeat recorded for task #42
```

### queue show

Show full details for a specific task.

```bash
$ coord queue show 42
Task #42:
  Agent: scout
  Resource: browser-openclaw
  Action: Fix dashboard layout
  Priority: 7 (base: 7)
  Status: active
  ETA: 15 min
  Claimed by: scout
  Run ID: a1b2c3d4-e5f6-7890-abcd-ef1234567890
  Lease: 900s (expires in 342s)
  Attempts: 1/3
```

### queue stats

Show queue statistics.

```bash
$ coord queue stats
Queue Statistics:
  Total: 340
  Pending: 11
  Active: 19
  Completed: 267
  Cancelled: 43
  Timed out: 0
  Blocked: 0
```

### queue unclaim

Release a claimed task back to pending.

```bash
coord queue unclaim <task_id> --run-id "<run_id>"
```

### queue reclaim

Reclaim stale active tasks with expired leases.

```bash
$ coord queue reclaim
Reclaimed 2 stale tasks:
  #38 → pending (attempt 2/3)
  #41 → timed_out (attempt 3/3)
```

### queue events

Show the event log for a task.

```bash
$ coord queue events 42
Task #42 Events:
  2026-02-23T15:00:00 queued by scout
  2026-02-23T15:00:05 claimed by scout (run_id: a1b2c3d4...)
  2026-02-23T15:10:00 heartbeat by scout
  2026-02-23T15:14:30 completed by scout
```

### queue surface

Mark unsurfaced task events for the notification pipeline.

```bash
$ coord queue surface
✓ Surfaced 12 events
```

## Lock Commands

### lock acquire

```bash
coord lock acquire <resource> <agent> <timeout_sec>
```

```bash
$ coord lock acquire browser-openclaw scout 600
✓ Lock acquired: browser-openclaw by scout (timeout: 600s)
```

### lock release

```bash
coord lock release <resource> <agent>
```

```bash
$ coord lock release browser-openclaw scout
✓ Lock released: browser-openclaw by scout
```

### lock check

```bash
$ coord lock check browser-openclaw
Lock status: browser-openclaw
  Held by: scout
  Acquired: 2026-02-23T15:00:00Z
  Timeout: 600s
```

### lock list

```bash
$ coord lock list
Active Locks:
  browser-openclaw — scout (expires in 342s)
```

### lock force-release

Force release a lock (orchestrator only).

```bash
coord lock force-release <resource>
```

## Status Command

Show the full system overview.

```bash
$ coord status
═══ Coordination Status ═══

🔒 Locks:
  (none)

📋 Queue:
  Pending: 11 | Active: 19 | Stale leases: 1
  PR linked: 0 | PR merged: 0 | Active without PR: 19
  Promises pending: 0 | Breached (24h): 0 | Unsurfaced events: 1314
  Notifications pending: 83 | Retry: 0 | Sending: 0 | Dead-letter: 0

🚪 Approval Gates:
  Pending approvals: 0

🐕 Watchdogs:
  Active: 0 | Timed out (24h): 37

📊 Compliance (24h):
  Total violations: 25

🔐 Credentials Manager:
  Socket: present
  Status: running | Active leases: 0
═══════════════════════════
```

## Preflight Command

Run pre-modification checks.

```bash
coord preflight <agent> <resource> [action]
```

```bash
$ coord preflight scout browser-openclaw modify
✓ Pre-flight passed: scout may modify browser-openclaw

$ coord preflight scout coordination modify
✗ Pre-flight BLOCKED: coordination is HARD-protected
  Owner: ops
  Action required: coord gate request scout "modify" coordination "<reason>"
```

## Notification Commands

### notify ingest

Ingest surfaced events into the notification pipeline.

```bash
$ coord notify ingest
✓ Ingested 5 events → 10 notifications (2 routes)
```

### notify claim

Claim pending notifications for delivery.

```bash
$ coord notify claim
Claimed 3 notifications:
  [{"id": 101, "route": "automaticon-telegram", "message": "..."}]
```

### notify ack

Acknowledge successful delivery.

```bash
coord notify ack <notification_id>
```

### notify fail

Record delivery failure.

```bash
coord notify fail <notification_id> "<error_message>"
```

### notify stats

```bash
$ coord notify stats
Notification Statistics:
  Pending: 83
  Sending: 0
  Retry: 0
  Delivered (24h): 0
  Dead-letter: 0
```

### notify dlq list

List dead-lettered notifications.

```bash
$ coord notify dlq list
Dead letter queue is empty ✓
```

### notify dlq retry

Retry a dead-lettered notification.

```bash
coord notify dlq retry <notification_id>
```

## Enforcement Command

Run the full enforcement pipeline manually.

```bash
$ coord enforce
✅ enforce: 0 violations, 3 actions, 0 errors
```

## Other Commands

### gate

See [Locks, Gates & Promises](./locks-gates.md#gates) for full gate commands.

```bash
coord gate request <agent> <operation> <resource> "<reason>"
coord gate approve <id> --by <approver>
coord gate deny <id> --by <approver> [--reason "<reason>"]
coord gate check <id>
coord gate list
coord gate expire
```

### promise

See [Locks, Gates & Promises](./locks-gates.md#promises) for full promise commands.

```bash
coord promise create <from> <to> "<deliverable>" --due "<datetime>"
coord promise fulfill <id>
coord promise cancel <id>
coord promise check <id>
coord promise list
coord promise sweep
```

### watchdog

See [Watchdog](./watchdog.md) for full watchdog commands.

```bash
coord watchdog register <agent> "<description>" <timeout_sec>
coord watchdog heartbeat <id>
coord watchdog check
coord watchdog list
coord watchdog clear <id> <status>
```

### metrics

```bash
coord metrics agent <agent>     # Agent performance metrics
coord metrics resource <resource>  # Resource metrics
```

### changelog

```bash
coord changelog search "<query>"   # Search changelog
coord changelog tail [--limit N]   # Recent entries
coord changelog stats              # Changelog statistics
```

### telemetry

```bash
coord telemetry snapshot    # Export system telemetry snapshot
```

## Global Options

```bash
coord --version    # Show version
coord --help       # Show help
```

## Output Formats

Most commands output human-readable text by default. JSON output is available for programmatic use:

- `queue claim` always returns JSON (for `run_id` parsing)
- `queue show --json` returns full task JSON
- `notify claim` returns JSON array of claimed notifications
- `status` returns structured text (use `telemetry snapshot` for JSON)

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NO_COLOR` | Disable colored output |
| `CI` | Disable colored output (CI mode) |
| `COORD_DB` | Override default queue.db path |
