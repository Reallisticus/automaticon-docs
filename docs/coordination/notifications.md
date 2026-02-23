# Notifications

The notification pipeline delivers alerts about task events to configured channels (e.g., Telegram). It manages the full lifecycle from event surfacing through delivery, with retry logic, quiet hours, and a dead letter queue for permanently failed messages.

## Pipeline Architecture

```mermaid
stateDiagram-v2
    direction TB
    [*] --> Unsurfaced : task event created
    Unsurfaced --> Surfaced : coord queue surface
    Surfaced --> Pending : coord notify ingest (× routes)
    Pending --> Sending : coord notify claim
    Sending --> Delivered : coord notify ack
    Sending --> Retry : coord notify fail
    Retry --> Sending : coord notify claim (after backoff)
    Retry --> DeadLetter : max_attempts exceeded
    Sending --> Retry : coord notify reclaim (stuck)
```

### Stage Descriptions

| Stage | Command | Description |
|-------|---------|-------------|
| **Surface** | `coord queue surface` | Marks unsurfaced `task_events` as surfaced (`surfaced=1`). Acts as the event pump. |
| **Ingest** | `coord notify ingest` | Reads surfaced events, matches against enabled routes, creates notification rows. One notification per (event × route). Applies quiet hours logic. |
| **Claim** | `coord notify claim` | Atomically claims pending notifications for delivery. Sets `status=sending`. |
| **Deliver** | External orchestrator | Actual delivery to Telegram/etc. is handled by the gateway or an external process. |
| **Ack** | `coord notify ack <id>` | Marks notification as delivered. Records success in `notification_attempts`. |
| **Fail** | `coord notify fail <id> <error>` | Marks as `retry` with backoff, or `dead_letter` if max attempts exceeded. |
| **Reclaim** | `coord notify reclaim` | Recovers notifications stuck in `sending` for too long (default: 900s timeout). |

## Route Configuration

Routes are defined in `notification-routes.json`:

```json
{
  "routes": [
    {
      "name": "automaticon-telegram",
      "enabled": true,
      "channel": "telegram",
      "to": "-1003894925613:topic:1",
      "digestDuringQuietHours": true,
      "maxAttempts": 6
    },
    {
      "name": "enki-telegram-dm",
      "enabled": true,
      "channel": "telegram",
      "to": "7360545915",
      "digestDuringQuietHours": false,
      "maxAttempts": 6
    }
  ],
  "quietHours": {
    "enabled": true,
    "timezone": "Europe/Warsaw",
    "startHour": 23,
    "endHour": 8
  },
  "delivery": {
    "maxAttempts": 6,
    "backoffSeconds": [30, 120, 300, 900, 1800, 3600]
  }
}
```

### Route Fields

| Field | Description |
|-------|-------------|
| `name` | Unique route identifier |
| `enabled` | Whether the route is active |
| `channel` | Delivery channel (e.g., `telegram`) |
| `to` | Target address (chat ID, topic ID, etc.) |
| `digestDuringQuietHours` | If `true`, batch notifications during quiet hours |
| `maxAttempts` | Maximum delivery attempts before dead-lettering |

### Quiet Hours

When quiet hours are enabled (23:00–08:00 Europe/Warsaw by default):
- Routes with `digestDuringQuietHours: true` → notifications are held until quiet hours end
- Routes with `digestDuringQuietHours: false` → notifications deliver immediately regardless

## Deduplication

Each notification has a unique `dedupe_key` formed as:

```
{event_id}:{route_name}:{channel}:{target}
```

The `UNIQUE` constraint on `dedupe_key` prevents the same event from generating duplicate notifications on the same route. If a duplicate is detected during ingest, it's silently skipped.

## Retry Logic & Backoff

When delivery fails, the notification moves to `retry` status with an escalating backoff schedule:

| Attempt | Backoff | Cumulative Wait |
|---------|---------|-----------------|
| 1 | 30s | 30s |
| 2 | 120s | 2.5 min |
| 3 | 300s | 7.5 min |
| 4 | 900s | 22.5 min |
| 5 | 1,800s | 52.5 min |
| 6 | 3,600s | 112.5 min |

After `maxAttempts` (default: 6) failures, the notification moves to `dead_letter` status.

:::warning Retry Timing
Notifications in `retry` status have a `next_attempt_epoch` set. The `claim` command only picks up retry notifications whose `next_attempt_epoch` has passed.
:::

## Dead Letter Queue

Failed notifications that exhaust all retry attempts land in the dead letter queue (DLQ):

```bash
# List dead-lettered notifications
$ coord notify dlq list
Dead letter queue is empty ✓

# Retry a specific dead letter
$ coord notify dlq retry 123
✓ Notification #123 returned to pending
```

The DLQ provides a safety net — no notification is silently lost. Dead letters can be manually inspected and retried after fixing the underlying delivery issue.

## Delivery Tracking

Every delivery attempt is recorded in the `notification_attempts` table:

| Field | Description |
|-------|-------------|
| `notification_id` | Parent notification |
| `attempt_number` | Which attempt (1, 2, 3...) |
| `attempted_at` | Timestamp |
| `status` | `success` or `failure` |
| `error` | Error message (on failure) |

This provides a full audit trail for debugging delivery problems.

## Database Schema

### notifications table

```sql
CREATE TABLE notifications (
    id INTEGER PRIMARY KEY,
    event_id INTEGER NOT NULL,
    route_name TEXT NOT NULL,
    channel TEXT NOT NULL,
    target TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'pending'
        CHECK(status IN ('pending','sending','delivered','retry','dead_letter')),
    delivery_mode TEXT DEFAULT 'immediate',
    dedupe_key TEXT UNIQUE,
    attempts INTEGER DEFAULT 0,
    max_attempts INTEGER DEFAULT 6,
    next_attempt_epoch INTEGER,
    sending_since_epoch INTEGER,
    created_at TEXT,
    delivered_at TEXT
);
```

### Key Indexes

```sql
CREATE INDEX idx_notifications_status_due ON notifications(status, next_attempt_epoch);
CREATE UNIQUE INDEX idx_notifications_dedupe ON notifications(dedupe_key);
CREATE INDEX idx_notifications_route_status ON notifications(route_name, status);
CREATE INDEX idx_notifications_event ON notifications(event_id);
```

## Event Types

Not all task events generate notifications. The surface command filters by event type:

| Event Type | Surfaced | Notified |
|------------|----------|----------|
| `completed` | ✅ | ✅ |
| `promise_breached` | ✅ | ✅ |
| `requeued` | ✅ | ✅ |
| `queued` | ❌ | ❌ |
| `claimed` | ❌ | ❌ |
| `cancelled` | ❌ | ❌ |
| `escalated` | ❌ | Via escalation bypass |
| `timed_out` | ❌ | ❌ |

:::tip Escalation Notifications
The [escalation engine](./enforcement.md#stage-3-escalate) creates notifications directly for overdue and stale tasks, bypassing the normal surface → ingest flow.
:::

## Statistics

```bash
$ coord notify stats
Notification Statistics:
  Pending: 83
  Sending: 0
  Retry: 0
  Delivered (24h): 0
  Dead-letter: 0
  Total attempts (24h): 0

By Route:
  automaticon-telegram: inflight=83 delivered=0 dead_letter=0
  enki-telegram-dm: inflight=0 delivered=0 dead_letter=0
```

## CLI Commands

```bash
# Ingest surfaced events into notifications
coord notify ingest

# Claim pending notifications for delivery
coord notify claim

# Acknowledge successful delivery
coord notify ack <notification_id>

# Record delivery failure
coord notify fail <notification_id> "Connection timeout"

# Reclaim stuck notifications
coord notify reclaim

# List notifications
coord notify list --status pending --limit 10

# View statistics
coord notify stats

# Dead letter queue commands
coord notify dlq list
coord notify dlq retry <notification_id>
```
