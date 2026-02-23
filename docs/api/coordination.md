# Coordination API

The Coordination API is a FastAPI service that manages the task queue, locks, watchdogs, promises, and metrics for multi-agent orchestration.

**Base URL:** `http://127.0.0.1:3479`  
**Framework:** FastAPI v2.0.0 + uvicorn  
**Database:** SQLite  
**Service:** `coord-api` (pm2)

## Authentication

Optional bearer token authentication via environment variable:

```bash
export COORD_API_SECRET="your-secret-here"
```

If set, all requests must include:

```http
Authorization: Bearer <secret>
```

Rate limited at **60 requests per minute** per IP.

## Health & Status

### GET /api/coord/health {#health}

Simple health check.

```json
{
  "status": "ok",
  "timestamp": "2026-02-23T20:45:00+00:00"
}
```

### GET /api/coord/status {#status}

Full coordination system status including locks, queue stats, gates, watchdogs, and credentials.

```json
{
  "ok": true,
  "timestamp": "2026-02-23T20:45:00+00:00",
  "locks": [
    { "resource": "browser-openclaw", "agent": "scout" }
  ],
  "queue": { "pending": 3, "active": 2, "completed": 150 },
  "gates": { "pending": 0, "approved": 5 },
  "watchdog": { "active": 1 },
  "credentials": { "..." }
}
```

## Task Queue

### GET /api/coord/queue {#list-tasks}

List tasks with optional filters.

**Query parameters:**

| Param | Type | Description |
|---|---|---|
| `status` | string | Filter by status (`pending`, `active`, `completed`, `cancelled`, `blocked`) |
| `agent` | string | Filter by agent ID |
| `resource` | string | Filter by resource |
| `limit` | int | Max results (1–500, default 50) |

```bash
curl "http://127.0.0.1:3479/api/coord/queue?status=active&agent=scout"
```

```json
{
  "ok": true,
  "count": 2,
  "tasks": [
    {
      "id": 399,
      "agent": "monitor",
      "resource": "automaticon-docs",
      "action": "Write docs/agents/...",
      "priority": 5,
      "status": "active",
      "claimed_by": "scout",
      "run_id": "09eb13e2-...",
      "queued_at": "2026-02-23T20:43:30+00:00",
      "started_at": "2026-02-23T20:45:56+00:00"
    }
  ]
}
```

### GET /api/coord/queue/:id {#get-task}

Get detailed task info including events and dependency status.

```json
{
  "ok": true,
  "task": { "..." },
  "events": [
    { "task_id": 399, "event": "claimed", "agent": "scout", "run_id": "..." }
  ],
  "dependencies": null
}
```

### POST /api/coord/queue {#create-task}

Create a new task.

**Request:**

```json
{
  "agent": "scout",
  "resource": "documentation",
  "action": "Write API reference docs",
  "priority": 5,
  "eta": 30,
  "max_attempts": 3,
  "depends_on": [398]
}
```

| Field | Type | Default | Description |
|---|---|---|---|
| `agent` | string | required | Agent to assign |
| `resource` | string | required | Resource category |
| `action` | string | required | Task description (max 512 chars) |
| `priority` | int | `5` | Priority 1–10 (10 = highest) |
| `eta` | int | `30` | Estimated minutes (1–10,080) |
| `max_attempts` | int | `3` | Max retry attempts (1–10) |
| `depends_on` | int[] | null | Task IDs this task depends on |

**Deduplication:** Tasks are deduplicated by resource + action hash. If a pending/active task with the same dedupe key exists, the existing task ID is returned.

**Dependencies:** If `depends_on` is specified and any dependency is not completed, the task starts in `blocked` status.

### POST /api/coord/queue/:id/claim {#claim-task}

Claim a pending task.

**Request:**

```json
{
  "agent": "scout",
  "lease_sec": 7200
}
```

**Response:**

```json
{
  "ok": true,
  "task_id": 399,
  "run_id": "09eb13e2-826f-433a-998e-c4bdf88c4bf7",
  "task": { "..." }
}
```

The `run_id` is a UUID that must be provided for subsequent heartbeat/complete calls. Lease duration is in seconds (max 86,400 = 24h).

### POST /api/coord/queue/:id/complete {#complete-task}

Mark a task as completed. Automatically unblocks dependent tasks.

**Request:**

```json
{
  "result": "Documentation written: 5 files, 1200 lines",
  "run_id": "09eb13e2-826f-433a-998e-c4bdf88c4bf7"
}
```

### POST /api/coord/queue/:id/heartbeat {#heartbeat}

Extend the lease on an active task.

**Request:**

```json
{
  "run_id": "09eb13e2-...",
  "extend_sec": 900
}
```

## Lock Management

### GET /api/coord/locks {#locks}

List all active resource locks.

```json
{
  "ok": true,
  "count": 1,
  "locks": [
    { "resource": "browser-openclaw", "agent": "scout" }
  ]
}
```

## Watchdogs

### GET /api/coord/watchdogs

List active watchdog entries (task timeout monitors).

```json
{
  "ok": true,
  "count": 2,
  "watchdogs": [
    { "id": 1, "agent": "dev", "description": "Dashboard build", "status": "active" }
  ]
}
```

## Promises

### GET /api/coord/promises

List promises (scheduled future actions) with optional filters.

**Query:** `?status=pending&agent=scout`

## Gates

### GET /api/coord/gates

List approval gate requests for protected resource access.

**Query:** `?status=pending`

## Metrics {#metrics-overview}

### GET /api/coord/metrics {#get-metrics}

Comprehensive coordination metrics.

```json
{
  "ok": true,
  "tasks_by_status": { "completed": 150, "active": 2, "pending": 3 },
  "avg_completion_seconds": 245.3,
  "agent_utilization": { "scout": 2, "dev": 1 },
  "failure_rate": 0.023,
  "queue_depth_24h": [
    { "hour": "2026-02-23T19:00:00Z", "queued": 5 }
  ],
  "total_tasks": 155,
  "generated_at": "2026-02-23T20:45:00+00:00"
}
```

### GET /api/coord/metrics/agents

Per-agent performance metrics for all agents.

### GET /api/coord/metrics/agents/:agent

Performance metrics for a specific agent.

### GET /api/coord/metrics/resources/:resource

Metrics for a specific resource category.

## Routing {#routing-section}

### GET /api/coord/route {#get-route}

Suggest the best agent for a task based on ownership, load, and performance scores.

**Query:** `?resource=documentation&action=write`

```json
{
  "ok": true,
  "suggestions": [
    {
      "agent": "scout",
      "score": 8.75,
      "active_tasks": 1,
      "reason": "Primary owner, low load",
      "breakdown": {
        "ownership": 5.0,
        "load": 2.0,
        "performance": 1.75
      }
    }
  ]
}
```

### POST /api/coord/queue/auto-assign

Auto-assign all pending tasks to best available agents.

**Query:** `?dry_run=true` for preview without changes.

## Session Bindings

### GET /api/coord/sessions

List all active session-task bindings.

### POST /api/coord/sessions/bind

Manually bind a session to a task.

### POST /api/coord/sessions/auto-bind

Run the auto-binding algorithm to match sessions to tasks.

## Changelog

### GET /api/coord/changelog

Search the audit changelog with filters.

**Query parameters:** `agent`, `resource`, `action`, `since`, `until`, `detail`, `limit`, `offset`

### GET /api/coord/changelog/tail

Recent changelog entries (last 20 by default).

### GET /api/coord/changelog/stats

Changelog statistics.
