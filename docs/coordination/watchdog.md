# Watchdog

The watchdog monitors task health through heartbeat validation and stale lease detection. It ensures no task stays stuck in `active` status indefinitely — if an agent crashes, disconnects, or simply stops responding, the watchdog flags the task and triggers reclaim.

## How It Works

The watchdog operates on a simple principle: **every active task has a lease, and every lease has an expiry**.

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Healthy : task claimed with lease
    Healthy --> Healthy : heartbeat received (lease extended)
    Healthy --> Stale : lease_expires_epoch < now
    Stale --> Reclaimed : attempts < max_attempts → back to pending
    Stale --> TimedOut : attempts >= max_attempts → permanent failure
```

### Stale Lease Detection

The watchdog compares the current time against each active task's `lease_expires_epoch`:

```sql
SELECT * FROM tasks
WHERE status = 'active'
  AND lease_expires_epoch < strftime('%s', 'now')
```

Any task where the lease has expired without a heartbeat renewal is flagged as stale.

### Detection vs. Reclaim

The watchdog has two layers:

| Layer | Module | Action |
|-------|--------|--------|
| **Detection** | `watchdog.py` (enforcement Stage 5) | Logs `lease_expired` events, updates `active-tasks.json` |
| **Reclaim** | `escalation.py` (enforcement Stage 3) | Actually moves stale tasks back to `pending` or `timed_out` |

:::tip Why Two Layers?
Detection and reclaim are separated so the system can detect stale leases (for alerting and reporting) without immediately acting on them. The escalation engine handles the actual state transitions with more nuanced logic (heartbeat threshold checks, attempt counting).
:::

## Heartbeat Monitoring

Agents send heartbeats to prove they're still working on a task:

```bash
# Send heartbeat — extends lease by 900 seconds
$ coord queue heartbeat 42 "a1b2c3d4-..." 900
✓ Heartbeat recorded for task #42
```

### Heartbeat Fields

| Field | Description |
|-------|-------------|
| `heartbeat_at` | ISO timestamp of last heartbeat |
| `heartbeat_epoch` | Unix epoch of last heartbeat |
| `lease_expires_epoch` | Updated to `now + extend_sec` on each heartbeat |

### Recommended Heartbeat Interval

For a task with `lease_sec = 900` (15 minutes):
- Send heartbeats every **5 minutes** (⅓ of lease duration)
- This gives 2 missed heartbeats before the lease actually expires

```bash
# Agent workflow with heartbeats
TASK_ID=42
RUN_ID="a1b2c3d4-..."

# Claim with 15-minute lease
coord queue claim scout --task-id $TASK_ID --lease-sec 900

# Heartbeat every 5 minutes during work
while working; do
    sleep 300
    coord queue heartbeat $TASK_ID "$RUN_ID" 900
done

# Complete
coord queue complete $TASK_ID "Done" --run-id "$RUN_ID"
```

## Watchdog Entries

In addition to lease-based monitoring, the watchdog provides a separate registration system for custom timeout tracking:

### Register a Watchdog

```bash
$ coord watchdog register scout "Long-running data migration" 3600
✓ Watchdog registered: #15
  Agent: scout
  Description: Long-running data migration
  Timeout: 3600s
```

### Send Watchdog Heartbeat

```bash
$ coord watchdog heartbeat 15
✓ Watchdog heartbeat: #15
```

### Check for Timeouts

```bash
$ coord watchdog check
Timed out watchdogs:
  #12 scout "Browser automation task" — timed out 15m ago
  #13 dev "API integration test" — timed out 3m ago
```

### Clear a Watchdog

```bash
# Clear with completion status
$ coord watchdog clear 15 completed
✓ Watchdog cleared: #15 (completed)
```

### List Active Watchdogs

```bash
$ coord watchdog list
Active Watchdogs:
  #15 scout "Long-running data migration" — 42m remaining
  #16 ops "Database backup" — 18m remaining
```

## Reclaim Process

When the enforcement pipeline detects stale leases, the escalation engine handles reclaim:

### Under max_attempts

Task returns to `pending` for re-claim:

```
active (stale) → pending → (next claim) → active
                             attempts += 1
```

### At max_attempts

Task moves to `timed_out` (terminal state):

```
active (stale) → timed_out
                 result = "Max attempts exceeded"
```

### Default: max_attempts = 3

A task gets 3 chances to be claimed and completed. Each failed lease cycle (claim → stale → reclaim) counts as one attempt.

## active-tasks.json

The watchdog maintains an `active-tasks.json` file synced from `queue.db` for quick reference:

```json
{
  "synced_at": "2026-02-23T15:05:30Z",
  "active_tasks": [
    {
      "id": 42,
      "agent": "scout",
      "resource": "browser-openclaw",
      "action": "Fix dashboard layout",
      "claimed_at": "2026-02-23T15:00:00Z",
      "lease_expires_epoch": 1771880400,
      "heartbeat_epoch": 1771879800
    }
  ]
}
```

This file is updated during each enforcement pass and provides a quick view without querying the database.

## Enforcement Integration

The watchdog runs as **Stage 5** of the [enforcement pipeline](./enforcement.md):

```
audit → session_bind → escalate → route → watchdog → notify
                                           ^^^^^^^^
```

### What Happens Each Pass

1. Query all active tasks with expired leases
2. Log `lease_expired` events for each stale task
3. Update `active-tasks.json` from current queue state
4. Report stale lease count in `enforcement-report.json`

The actual reclaim (moving tasks back to pending) is handled by Stage 3 (Escalate), which runs before the watchdog stage. This ordering ensures:
- Escalation reclaims stale tasks first
- Watchdog then reports on any remaining stale leases (edge cases)

## Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| `lease_sec` | 900 (15m) | Default lease duration on claim |
| `max_attempts` | 3 | Maximum claim attempts before `timed_out` |
| Enforcement interval | ~5 min | How often the watchdog runs |
| Heartbeat threshold | 2× `lease_sec` | Escalation reclaims if no heartbeat for this duration |

## Monitoring

Check for stale leases in the system status:

```bash
$ coord status
═══ Coordination Status ═══

📋 Queue:
  Pending: 11 | Active: 19 | Stale leases: 1
  ...

🐕 Watchdogs:
  Active: 0 | Timed out (24h): 37
```

:::warning Stale Leases > 0
If `Stale leases` is consistently greater than 0, investigate:
1. Are agents crashing without completing tasks?
2. Is the lease duration too short for the work being done?
3. Are heartbeats being sent regularly?
:::
