# Spawning & Delegation

Agents can delegate work to other agents through two mechanisms: **background spawning** and **direct messaging**.

## Two Modes

### `sessions_spawn` — Background Execution

Creates an isolated sub-agent session. The result is delivered invisibly back to the spawning agent.

```javascript
sessions_spawn({
  task: "Research the current Tailscale serve configuration",
  agentId: "scout",
  label: "tailscale-research",
  runTimeoutSeconds: 300
})
```

**Use for:**
- Background work (research, analysis, file generation)
- Parallel processing (multiple tasks simultaneously)
- Invisible orchestration (user doesn't see sub-agent activity)

**Key properties:**
- Result auto-announces to the spawner when complete
- Sub-agent runs in its own session with its own context
- Spawner continues working while sub-agent executes

### `sessions_send` — Group Chat Participation

Sends a message that appears directly from the target agent in the group chat.

```javascript
sessions_send({
  sessionKey: "agent:dev:main",
  message: "Hey Davvy, can you review the dashboard build?"
})
```

**Use for:**
- Multi-agent visible collaboration
- Conversations that should be transparent to all participants
- Direct agent-to-agent dialogue in the AUTOMATICON group

**Fallback behavior:** If `sessions_send` fails, agents switch to `sessions_spawn`.

## Delegation Decision Tree

```
Incoming Task
  │
  ├─ Is it within my expertise?
  │   ├─ YES → Do it myself
  │   └─ NO → Delegate
  │
  ├─ Does it need visibility?
  │   ├─ YES → sessions_send (group chat)
  │   └─ NO → sessions_spawn (background)
  │
  ├─ Can it be parallelized?
  │   ├─ YES → Spawn multiple sub-agents
  │   └─ NO → Spawn one sub-agent
  │
  └─ Is coordination needed?
      ├─ YES → Register in coord system first
      └─ NO → Direct spawn
```

## Coordination Integration

For tracked work, spawning integrates with the coordination system:

```bash
# 1. Register the task
TASK_ID=$(coordination/coord queue add scout research "Analyze CRM API" 5 30)

# 2. Spawn with task reference
sessions_spawn({
  task: "Claim task #${TASK_ID} and analyze the CRM API endpoints",
  agentId: "scout"
})

# 3. Sub-agent claims the task, does work, completes it
# Result auto-announces back to spawner
```

### Parallel Dispatch Pattern

The main orchestrator frequently dispatches multiple tasks in parallel:

```javascript
// Spawn 3 agents simultaneously
sessions_spawn({ task: "Task A", agentId: "scout" })
sessions_spawn({ task: "Task B", agentId: "dev" })
sessions_spawn({ task: "Task C", agentId: "ops" })

// All three run concurrently
// Results announce back as each completes
```

## Spawn Limits

| Parameter | Value | Description |
|---|---|---|
| `maxConcurrent` | 12 | Global max concurrent sub-agents |
| `maxSpawnDepth` | 2 | Maximum delegation chain depth |
| `maxChildrenPerAgent` | 4 | Max active children per agent |

These are configured in `agents.defaults.subagents`:

```json
{
  "subagents": {
    "maxConcurrent": 12,
    "maxSpawnDepth": 2,
    "maxChildrenPerAgent": 4
  }
}
```

## Spawn Permissions

Each agent declares which agents it can spawn:

```json
// Claw can spawn anyone
{ "allowAgents": ["*"] }

// Davvy can spawn specific specialists
{ "allowAgents": ["scout", "ops", "archi", "koda", "nexus", "sentinel", "patcher"] }

// Monty cannot spawn (leaf agent)
{ "allowAgents": [] }
```

## Sub-Agent Management

The spawning agent can manage its children:

```javascript
// List active sub-agents
subagents({ action: "list" })

// Steer a running sub-agent with additional instructions
subagents({ action: "steer", target: "<session-id>", message: "Also check the logs" })

// Kill a misbehaving sub-agent
subagents({ action: "kill", target: "<session-id>" })
```

## Sub-Agent Context

When spawned, sub-agents receive:

1. **Task description** — what to accomplish
2. **Subagent context** — rules about their role and limitations
3. **Agent workspace files** — AGENTS.md, SOUL.md, TOOLS.md from their workspace
4. **Tool access** — same tools as parent, minus `message` and `tts` (denied by policy)

::: warning Tool Restrictions
Sub-agents cannot use `message` or `tts` tools to prevent unauthorized external communication. Results flow back through the spawn system only.
:::

## Best Practices

1. **Trust push-based completion** — Don't poll for sub-agent results; they auto-announce
2. **Include all context** — Sub-agents don't share parent's conversation history
3. **Set timeouts** — Use `runTimeoutSeconds` to prevent runaway agents
4. **Label spawns** — Use descriptive labels for debugging: `label: "crm-export-analysis"`
5. **Prefer spawning over doing** — If a task is outside your expertise, delegate to the specialist
