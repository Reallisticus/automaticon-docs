# Coordination Panel

The Coord tab (keyboard shortcut: `4`) displays the AUTOMATICON coordination task queue — a real-time view of all tasks being managed across agents.

The coordination system prevents conflicts when multiple agents work on shared resources, ensures tasks are tracked from creation to completion, and provides accountability for every operation.

## Task List

The main view is a scrollable list of tasks, ordered by priority and recency:

```
┌──────────────────────────────────────────────────────────────────────┐
│ Coordination Queue            Agent: [All ▼]     Status: [All ▼]    │
├──────────────────────────────────────────────────────────────────────┤
│ #390  ● active   scout   automaticon-docs   Creating agents doc  P2 │
│ #389  ● active   scout   automaticon-docs   Alerts & monitoring  P3 │
│ #388  ● active   scout   automaticon-docs   Coord panel doc      P3 │
│ #387  ● active   scout   automaticon-docs   Console doc          P2 │
│ #386  ● active   scout   automaticon-docs   Agent panel doc      P2 │
│ #385  ● active   scout   automaticon-docs   Brain viz doc        P2 │
│ #380  ✓ done     davvy   dashboard           Build optimization   P5 │
│ #379  ✓ done     ops     infra               SSL renewal          P7 │
│ #375  ✗ failed   monty   monitoring          Alert check timeout  P4 │
│ ...                                                                  │
└──────────────────────────────────────────────────────────────────────┘
```

### Task Fields

Each task row displays:

| Field | Description |
|-------|-------------|
| **ID** | Sequential task number (e.g., `#390`) |
| **Status Badge** | Visual indicator with color coding |
| **Agent** | The agent that claimed the task |
| **Resource** | What the task operates on (e.g., `automaticon-docs`, `dashboard`) |
| **Description** | Brief summary of the task |
| **Priority** | Priority level (`P1` highest → `P10` lowest) |

### Status Badges

| Status | Badge | Color | Meaning |
|--------|-------|-------|---------|
| **Pending** | ○ | 🟡 Yellow | Task queued, awaiting claim |
| **Active** | ● | 🔵 Blue | Task claimed and being worked on |
| **Completed** | ✓ | 🟢 Green | Task finished successfully |
| **Failed** | ✗ | 🔴 Red | Task failed or timed out |

## Filtering

### Agent Filter

The **Agent** dropdown filters tasks to show only those assigned to a specific agent. Options include all agents in the roster:

- **All** (default)
- `claw`, `ops`, `dev`, `scout`, `monitor`, `validator`, `ux`

### Status Filter

The **Status** dropdown filters by task state:

- **All** (default)
- **Active** — Currently being worked on
- **Pending** — Waiting to be claimed
- **Completed** — Successfully finished
- **Failed** — Errored or timed out

### Priority Sorting

Tasks are sorted by:
1. **Status** — Active tasks first, then pending, then completed/failed
2. **Priority** — Higher priority (lower number) ranks higher
3. **Timestamp** — Most recent first within the same priority

## Task Details

Click a task row to expand its details:

| Field | Description |
|-------|-------------|
| **Task ID** | Unique identifier |
| **Run ID** | UUID for the current execution attempt |
| **Agent** | Claiming agent |
| **Resource** | Target resource |
| **Action** | Full description of the work |
| **Priority** | Base priority + any escalation |
| **Queued At** | When the task was added to the queue |
| **Started At** | When it was claimed |
| **Lease** | Lease duration and expiry time |
| **Heartbeat** | Last heartbeat timestamp |
| **Attempts** | Current attempt / max attempts |
| **Result** | Completion summary (for completed tasks) |
| **Error** | Error details (for failed tasks) |

::: details Task Lifecycle
```mermaid
stateDiagram-v2
    [*] --> Pending: queue add
    Pending --> Active: claim
    Active --> Active: heartbeat
    Active --> Completed: complete
    Active --> Failed: fail / timeout
    Failed --> Pending: retry (if attempts < max)
    Completed --> [*]
    Failed --> [*]
```
:::

## Real-Time Updates

The coordination panel subscribes to WebSocket events. Tasks update live:

- **New task added** → Appears in the list immediately
- **Task claimed** → Status changes from pending (yellow) to active (blue)
- **Heartbeat received** → Heartbeat timestamp updates
- **Task completed** → Status changes to completed (green), result summary appears
- **Task failed** → Status changes to failed (red), error details populate

No manual refresh needed.

## Priority Scale

| Priority | Level | Examples |
|----------|-------|---------|
| **P1–P2** | Critical | Service down, data loss, security incident |
| **P3–P4** | High | Production issues, blocking work |
| **P5–P6** | Normal | Feature work, routine tasks |
| **P7–P8** | Low | Documentation, cleanup |
| **P9–P10** | Backlog | Nice-to-have, someday/maybe |

Priority can **escalate** automatically — tasks waiting too long in the queue have their effective priority increased.

## CLI Integration

The coordination panel visualizes the same data available through the CLI:

```bash
# List all tasks
coordination/coord queue list

# Filter by status
coordination/coord queue list --status active

# Filter by agent
coordination/coord queue list --agent scout

# View task details
coordination/coord queue show 390
```

See the [Coordination CLI Reference](/coordination/cli) for the full command set.

## Next Steps

- [Alerts & Monitoring](/dashboard/alerts) — Budget and anomaly alerts
- [Event Console](/dashboard/console) — Telemetry events and terminal
- [Coordination System](/coordination/) — Full coordination documentation
