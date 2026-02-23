# Task Routing

The routing engine intelligently assigns pending tasks to the best available agent based on capacity, performance history, and resource ownership. It runs as Stage 4 of the [enforcement pipeline](./enforcement.md) and can also be invoked manually.

## How Routing Works

When unassigned pending tasks exist, the router evaluates every registered agent and scores them across three dimensions:

```mermaid
stateDiagram-v2
    direction LR
    [*] --> ScoreAgents
    ScoreAgents --> RankByScore
    RankByScore --> CheckCapacity
    CheckCapacity --> Assign
    Assign --> [*]
```

### Scoring Algorithm

Each candidate agent receives a composite score:

| Factor | Weight | Calculation |
|--------|--------|-------------|
| **Ownership** | 10 points | Full points if the agent is the designated owner of the task's resource in `services-registry.json` |
| **Load** | 5 points | `5 × (1 - active_tasks / max_concurrent)` — Agents with more free capacity score higher |
| **Performance** | 3 points | `3 × completion_rate` — Based on historical task completion rate |

**Total possible:** 18 points per agent.

### Example Scoring

For a task targeting the `browser-openclaw` resource:

| Agent | Ownership | Load (3/15 active) | Performance (92%) | Total |
|-------|-----------|--------------------|--------------------|-------|
| scout | 10 (owner) | 4.0 | 2.76 | **16.76** |
| dev | 0 | 3.5 (5/30 active) | 2.55 | **6.05** |
| ops | 0 | 2.5 (1/2 active) | 2.40 | **4.90** |

**Result:** `scout` wins with 16.76 points and gets the assignment.

## Configuration

### agent-limits.json

This file controls the maximum number of concurrent active tasks each agent can hold:

```json
{
  "_meta": {
    "description": "Maximum concurrent tasks per agent. Raise for batch dispatches.",
    "version": 1,
    "updated": "2026-02-23T12:09:00Z"
  },
  "limits": {
    "dev": 30,
    "ops": 2,
    "scout": 15,
    "monitor": 1,
    "dash": 1,
    "default": 2
  }
}
```

Agents not listed fall back to the `default` limit (2).

### Capacity Calculation

```
available_capacity = max_concurrent - current_active_tasks
load_score = 5 × (available_capacity / max_concurrent)
```

An agent at capacity (active tasks ≥ limit) scores **0** for load and is excluded from assignment.

## Performance Scoring

The router tracks historical agent performance using data from the `metrics` module:

| Metric | Description |
|--------|-------------|
| **Completion rate** | `completed_tasks / (completed + cancelled + timed_out)` |
| **Average duration** | Mean time from claim to completion |
| **Breach rate** | Percentage of tasks that exceeded their ETA |

Currently, only `completion_rate` feeds into the routing score. Average duration and breach rate are tracked for observability but not yet used in scoring.

## Auto-Assignment

### Via Enforcement

The router runs automatically as part of the enforcement pipeline (every ~5 minutes):

```bash
coord enforce
# Router stage output:
# → Reassigned 3 pending tasks
```

### Manual Trigger

```bash
# Auto-assign all unassigned pending tasks
coord queue auto-assign

# Check which agent would be assigned for a specific task
coord queue route 42
```

### Assignment Flow

```
1. SELECT all tasks WHERE status='pending'
2. For each task:
   a. Score all registered agents
   b. Filter out agents at capacity
   c. Assign to highest-scoring agent
   d. UPDATE tasks SET agent = ? WHERE id = ?
3. Log assignments in task_events
```

## Rebalancing

The router can reassign tasks from overloaded agents to underutilized ones:

| Scenario | Action |
|----------|--------|
| Agent at capacity, others available | Pending tasks reassigned to agent with highest score |
| Agent offline (no recent sessions) | Tasks stay pending; watchdog flags after lease expiry |
| New agent registered | Next enforcement pass considers new agent for pending tasks |

:::warning Known Issue: Over-Aggressive Reassignment
When large batches of tasks are dispatched, the router may reassign pending tasks to agents with low load scores but no active sessions (e.g., a newly registered agent that has never run). 

**Workaround:** Raise the target agent's limit in `agent-limits.json` before batch dispatches to prevent tasks from spilling over to other agents.
:::

## CLI Commands

```bash
# Suggest best agent for a specific task
$ coord queue route 42
Routing suggestion for task #42:
  Best agent: scout (score: 16.76)
  Runners-up:
    dev (6.05)
    ops (4.90)

# Auto-assign all pending tasks
$ coord queue auto-assign
✓ Assigned #43 → scout (score: 16.76)
✓ Assigned #44 → dev (score: 6.05)
2 tasks assigned
```

## Router Singleton

The router initializes as a singleton — it loads `services-registry.json` and `agent-limits.json` once and caches them for the process lifetime. Changes to these config files take effect on the next enforcement run (new process).

```python
from pycoord.router import get_router

router = get_router()
suggestion = router.score_agents(task)
# Returns: [("scout", 16.76), ("dev", 6.05), ("ops", 4.90)]
```

## Interaction with Other Systems

| System | Interaction |
|--------|-------------|
| **Enforcement** | Router runs as Stage 4 of the enforcement pipeline |
| **Escalation** | Escalated tasks (higher priority) get re-evaluated by router |
| **Watchdog** | Stale tasks reclaimed to pending become eligible for re-routing |
| **Preflight** | Router respects resource protection levels from the service registry |
| **Metrics** | Performance scoring draws from historical metrics data |
