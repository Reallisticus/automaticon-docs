# Enforcement Engine

The enforcement engine is the coordination system's automated supervisor. It runs every 5 minutes via OpenClaw's cron scheduler and executes a 6-stage pipeline that audits compliance, binds sessions, escalates overdue tasks, rebalances assignments, detects stale leases, and dispatches notifications.

## Pipeline Overview

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Audit
    Audit --> SessionBind
    SessionBind --> Escalate
    Escalate --> Route
    Route --> Watchdog
    Watchdog --> Notify
    Notify --> [*]
```

Each stage runs independently — if one stage fails, the pipeline continues to the next. Errors are captured per-stage and included in the enforcement report.

## The 6 Stages

### Stage 1: Audit

**Module:** `auditor.py` · **Purpose:** Find uncoordinated agent sessions

The audit stage scans all active agent sessions and cross-references them with coordination tasks. Any active session without a corresponding task is flagged as a violation.

```
Session files: ~/.openclaw/agents/*/sessions/sessions.json
  → Filter: active sessions (updated < 5 min ago)
  → Cross-reference with active coord tasks
  → Sessions without tasks → violation
```

**Exempt categories** (not flagged):
- Cron sessions
- Low-token sessions (<1,000 tokens)
- Main agent sessions
- Monitor sessions
- Subagent sessions

**Output:** Violation count and list of non-compliant sessions.

### Stage 2: Session Bind

**Module:** `session_bind.py` · **Purpose:** Auto-link sessions to tasks

Session binding connects running sessions to their coordination tasks using two matching rules:

| Rule | Logic |
|------|-------|
| **1:1 Match** | Agent has exactly 1 active task + 1 active session → bind |
| **Subagent Timing** | Subagent session created within 30 seconds of task claim → bind |

Bindings are stored in `session-task-map.json` and used by the audit stage to determine compliance.

### Stage 3: Escalate

**Module:** `escalation.py` · **Purpose:** Auto-escalate overdue tasks

The escalation engine checks all active tasks against their ETA and heartbeat status:

**ETA-based escalation:**

| Threshold | Action |
|-----------|--------|
| **1.5× ETA** | Priority +1 |
| **2× ETA** | Priority +2, flag as `overdue`, notify AUTOMATICON channel |
| **3× ETA** | Priority +3, flag as `stale`, notify project owner directly |

**Heartbeat-based reclaim:**
- If no heartbeat received for 2× `lease_sec` → task returns to `pending`
- If `max_attempts` exceeded → task moves to `timed_out`

:::warning Escalation is Cumulative
Priority bumps stack on top of `base_priority`. A task with `base_priority=5` can escalate to priority 8 if it reaches 3× ETA. The original priority is always preserved in `base_priority`.
:::

### Stage 4: Route

**Module:** `router.py` · **Purpose:** Rebalance task assignments

The router evaluates all unassigned pending tasks and assigns them to the best available agent. See [Task Routing](./routing.md) for the full scoring algorithm.

Key behavior:
- Respects `agent-limits.json` concurrency caps
- Scores agents by ownership, load, and performance
- Only reassigns tasks that have no agent or whose assigned agent is at capacity

### Stage 5: Watchdog

**Module:** `watchdog.py` + direct SQL · **Purpose:** Detect stale leases

The watchdog scans for active tasks whose lease has expired:

```sql
SELECT * FROM tasks
WHERE status = 'active'
  AND lease_expires_epoch < strftime('%s', 'now')
```

Detected stale leases are logged as `lease_expired` events and flagged in the enforcement report. The escalation stage (Stage 3) handles the actual reclaim logic.

### Stage 6: Notify

**Module:** `notify.py` · **Purpose:** Dispatch pending notifications

The final stage surfaces task events and dispatches pending notifications through the [notification pipeline](./notifications.md).

## Compliance Scoring

The audit stage calculates a compliance score based on session coverage:

```
Score = (coordinated_sessions / total_active_sessions) × 10
```

| Score | Rating | Meaning |
|-------|--------|---------|
| 10/10 | `STRICT` | All sessions have corresponding tasks |
| 7–9/10 | `GOOD` | Most sessions tracked |
| 4–6/10 | `MODERATE` | Significant gaps in coordination |
| 0–3/10 | `POOR` | Most sessions uncoordinated |

:::tip Target: STRICT 10/10
The system targets STRICT compliance. Any violation means an agent started work without registering a task first.
:::

## Enforcement Report

Each run produces `enforcement-report.json`:

```json
{
  "timestamp": "2026-02-23T15:05:30Z",
  "duration_ms": 245,
  "stages": {
    "audit": {
      "violations": 0,
      "total_sessions": 12,
      "compliance_score": 10
    },
    "session_bind": {
      "new_bindings": 2,
      "total_bindings": 8
    },
    "escalation": {
      "escalated": 1,
      "reclaimed": 0
    },
    "router": {
      "reassigned": 3,
      "pending_unassigned": 0
    },
    "watchdog": {
      "stale_leases": 0,
      "expired_tasks": []
    },
    "notify": {
      "surfaced": 5,
      "pending_notifications": 3
    }
  },
  "errors": []
}
```

## Execution

### Scheduling

The enforcement daemon runs every ~5 minutes via OpenClaw's internal gateway scheduler. It is not a crontab entry — it's triggered by the gateway's built-in task runner.

```bash
# Manual trigger
coord enforce

# Output
✅ enforce: 0 violations, 3 actions, 0 errors
```

### Error Handling

Each pipeline stage wraps in independent `try/except`:

```python
for stage in [audit, session_bind, escalate, route, watchdog, notify]:
    try:
        stage.run()
    except Exception as e:
        report["errors"].append(f"{stage.name}: {e}")
        continue  # Next stage runs regardless
```

This ensures a failure in routing doesn't block watchdog detection, and a failure in audit doesn't prevent escalation.

### Logging

| Log File | Content |
|----------|---------|
| `enforce.log` | One-liner summaries per run |
| `enforcement-report.json` | Full structured report (latest run) |
| `audit.jsonl` | Compliance violations (append-only) |

## Configuration

### services-registry.json

Defines which agents and resources exist, their ownership, and protection levels:

```json
{
  "agents": {
    "scout": { "owner": "enki", "description": "Research & analysis" },
    "dev": { "owner": "enki", "description": "Development work" }
  },
  "resources": {
    "browser-openclaw": {
      "protection": "SOFT",
      "owner": "claw"
    },
    "coordination": {
      "protection": "HARD",
      "owner": "ops"
    }
  }
}
```

### agent-limits.json

Controls maximum concurrent tasks per agent (used by Stage 4 — Router):

```json
{
  "limits": {
    "dev": 30,
    "ops": 2,
    "scout": 15,
    "monitor": 1,
    "default": 2
  }
}
```

:::tip Batch Dispatches
When dispatching large batches of tasks, temporarily raise the relevant agent's limit in `agent-limits.json` to prevent the router from over-aggressively reassigning pending tasks.
:::
