# Coordination System

The coordination system (`pycoord`) is AUTOMATICON's task orchestration engine — a Python CLI and REST API that manages multi-agent work through queues, locks, gates, promises, watchdogs, notifications, enforcement, and routing, all backed by SQLite.

## At a Glance

| Metric | Value |
|--------|-------|
| Codebase | ~9,800 lines Python, 31 modules |
| Tests | 49/49 green |
| Repository | [Reallisticus/automaticon-coord](https://github.com/Reallisticus/automaticon-coord) |
| Entry points | CLI (`coord`), REST API (FastAPI on `:3479`), Enforcement daemon |
| Storage | SQLite (WAL mode) + file-based locks + JSONL audit logs |

## Purpose

The coordination system solves a fundamental problem in multi-agent architectures: **how do autonomous agents share resources, sequence work, and stay accountable without stepping on each other?**

It provides:

- **Task lifecycle management** — Queue, claim, execute, complete with lease-based ownership
- **Resource locking** — File-based `flock` locks prevent concurrent access to shared resources
- **Enforcement** — Automated compliance auditing, escalation, and routing every 5 minutes
- **Observability** — Metrics, cost tracking, telemetry, and audit logs for every operation
- **Human-in-the-loop gates** — Approval workflows for sensitive operations

## Architecture

```
┌──────────────────────────────────────────────────────────┐
│                     ENTRY POINTS                          │
│  coord (CLI) → cli.py (Click)                            │
│  api-server.py → api.py (FastAPI REST, localhost:3479)   │
│  enforce.py (cron-triggered enforcement pass)             │
├──────────────────────────────────────────────────────────┤
│                     CORE DOMAIN                           │
│  queue.py ···········  Task lifecycle management (1040L) │
│  locks.py ···········  File-based flock + metadata (275L)│
│  gates.py ···········  Human-in-the-loop approvals (418L)│
│  promises.py ·········  Cross-agent commitments   (340L) │
│  watchdog.py ·········  Heartbeat monitoring      (272L) │
│  notify.py ···········  Notification pipeline     (684L) │
│  escalation.py ·······  Auto-escalation engine    (316L) │
├──────────────────────────────────────────────────────────┤
│                     AUTOMATION                            │
│  router.py ···········  Intelligent task routing  (476L) │
│  session_bind.py ·····  Session↔task binding      (551L) │
│  enforce.py ··········  6-stage enforcement pass  (141L) │
│  auditor.py ··········  Compliance auditing       (444L) │
│  preflight.py ········  Pre-flight checks         (240L) │
├──────────────────────────────────────────────────────────┤
│                     OBSERVABILITY                         │
│  metrics.py ··········  Agent performance metrics (549L) │
│  cost.py ·············  Token cost tracking       (182L) │
│  telemetry.py ········  Snapshot export           (178L) │
│  status.py ···········  System dashboard          (230L) │
│  audit_log.py ········  SQLite+JSONL changelog    (491L) │
├──────────────────────────────────────────────────────────┤
│                     FOUNDATION                            │
│  db.py ···············  SQLite connection manager  (195L)│
│  models.py ···········  Pydantic data models      (170L) │
│  validation.py ·······  Input sanitization        (108L) │
│  registry.py ·········  Service registry loader   (130L) │
│  output.py ···········  Rich console output       (135L) │
├──────────────────────────────────────────────────────────┤
│                     STORAGE                               │
│  queue.db ············  Tasks, events, promises,         │
│                         notifications, watchdog, changelog│
│  gates.db ············  Approvals, sensitive ops         │
│  locks/ ··············  File-based locks (.lock + .meta) │
│  *.jsonl ·············  Append-only audit logs           │
└──────────────────────────────────────────────────────────┘
```

## Data Flow

Every task follows this path through the system:

```
Agent request → preflight check → queue add (pending)
  → claim (active, run_id assigned, lease set)
  → heartbeat (extends lease) + watchdog (parallel monitor)
  → complete (completed, cost recorded, dependents unblocked)
  → surface events → notify ingest → deliver → ack
```

## Quick Start

### Install

```bash
# Clone the repository
git clone https://github.com/Reallisticus/automaticon-coord.git coordination/

# Initialize databases
coordination/coord init
```

### Basic Usage

```bash
# Add a task to the queue
coord queue add scout browser-openclaw "Fix login page" --priority 7 --eta 15

# Claim the task (returns a run_id for ownership)
coord queue claim scout --task-id 42 --lease-sec 900

# Send heartbeats during long work
coord queue heartbeat 42 <run_id> 900

# Complete the task
coord queue complete 42 "Login page fixed" --run-id <run_id>
```

### System Status

```bash
# Full system overview
coord status

# Queue summary
coord queue stats
```

:::tip Quick Reference
For the full CLI command reference, see the [CLI Reference](./cli.md) page.
:::

## Key Concepts

| Concept | Description | Learn More |
|---------|-------------|------------|
| **Task Queue** | Priority-based FIFO queue with atomic claims and lease management | [Task Queue](./task-queue.md) |
| **Enforcement** | 6-stage automated pipeline: audit → bind → escalate → route → watchdog → notify | [Enforcement](./enforcement.md) |
| **Routing** | Intelligent task assignment based on capacity, performance, and ownership | [Routing](./routing.md) |
| **Notifications** | Event-driven delivery pipeline with retry logic and dead letter queue | [Notifications](./notifications.md) |
| **Locks & Gates** | Resource locking, human approvals, cross-agent promises, and preflight checks | [Locks & Gates](./locks-gates.md) |
| **Watchdog** | Heartbeat monitoring and stale lease detection | [Watchdog](./watchdog.md) |
| **CLI** | Full command reference with examples | [CLI Reference](./cli.md) |

## Configuration Files

| File | Purpose |
|------|---------|
| `services-registry.json` | Defines agents, resources, and protection levels |
| `agent-limits.json` | Maximum concurrent tasks per agent |
| `notification-routes.json` | Notification delivery routes and quiet hours |

## Design Principles

1. **Everything is tracked** — Every task, every state change, every lock acquisition is logged
2. **Lease-based ownership** — Claims expire automatically; no task is permanently stuck
3. **Atomic operations** — Critical state transitions use single SQL statements
4. **Defense in depth** — Input validation, path traversal protection, parameterized SQL
5. **Graceful degradation** — Each enforcement stage runs independently; one failure doesn't block others
