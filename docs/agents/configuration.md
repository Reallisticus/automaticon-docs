# Agent Configuration

All agent configuration lives in a single file: `~/.openclaw/openclaw.json`. Changes take effect after a gateway restart.

## Configuration Structure

The `agents` section has two parts:

```json
{
  "agents": {
    "defaults": { ... },
    "list": [ ... ]
  }
}
```

### Defaults

Global defaults applied to all agents unless overridden:

```json
{
  "agents": {
    "defaults": {
      "workspace": "/home/openclaw/.openclaw/workspace",
      "thinkingDefault": "high",
      "contextPruning": {
        "mode": "cache-ttl",
        "ttl": "1h"
      },
      "compaction": {
        "mode": "safeguard"
      },
      "heartbeat": {
        "every": "1h"
      },
      "maxConcurrent": 8,
      "subagents": {
        "maxConcurrent": 12,
        "maxSpawnDepth": 2,
        "maxChildrenPerAgent": 4
      },
      "models": {
        "google/gemini-3.1-pro-preview": {
          "alias": "gemini-3.1-pro"
        }
      }
    }
  }
}
```

| Field | Type | Description |
|---|---|---|
| `workspace` | `string` | Default shared workspace path |
| `thinkingDefault` | `string` | Default thinking level: `off`, `low`, `medium`, `high` |
| `contextPruning.mode` | `string` | Context management strategy |
| `contextPruning.ttl` | `string` | Cache time-to-live |
| `compaction.mode` | `string` | Message compaction strategy |
| `heartbeat.every` | `string` | Heartbeat interval for long-running agents |
| `maxConcurrent` | `number` | Max concurrent sessions per agent |
| `subagents.maxConcurrent` | `number` | Global max concurrent sub-agents |
| `subagents.maxSpawnDepth` | `number` | Maximum delegation depth |
| `subagents.maxChildrenPerAgent` | `number` | Max children a single agent can spawn |
| `models` | `object` | Model aliases (e.g., short name → full model key) |

### Agent Entry

Each agent in `agents.list[]` defines its identity and capabilities:

```json
{
  "id": "dev",
  "name": "Davvy 🔧",
  "workspace": "/home/openclaw/.openclaw/workspace-dev",
  "agentDir": "/home/openclaw/.openclaw/agents/dev/agent",
  "model": "anthropic/claude-opus-4-6",
  "groupChat": {
    "mentionPatterns": [
      "@davvy", "@Davvy", "@davy", "@Davy",
      "@enki_dev_bot", "Davvy", "Davy"
    ]
  },
  "subagents": {
    "allowAgents": ["scout", "ops", "archi", "koda", "nexus", "sentinel", "patcher"]
  }
}
```

## Per-Agent Fields

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | `string` | ✅ | Unique identifier (lowercase, alphanumeric + hyphens) |
| `name` | `string` | No | Display name with emoji |
| `default` | `boolean` | No | Marks the default/main agent (only one) |
| `model` | `string` | No | Model override (falls back to `defaults.model`) |
| `workspace` | `string` | No | Agent-specific workspace path |
| `agentDir` | `string` | No | Path to agent's private directory |
| `thinking` | `string` | No | Thinking level override |
| `groupChat.mentionPatterns` | `string[]` | No | Regex patterns that trigger this agent in group chat |
| `subagents.allowAgents` | `string[]` | No | Agent IDs this agent can spawn (`["*"]` for all) |

## Mention Patterns

Each agent has patterns that route group messages to it:

```json
// Main agent — catches everything with .+ fallback
"mentionPatterns": ["@Claw", "@claw", "Claw", ".+"]

// Specialist agent — responds only to direct mentions
"mentionPatterns": ["@davvy", "@Davvy", "@enki_dev_bot", "Davvy"]
```

::: warning Catch-All Pattern
The main agent uses `.+` to catch all unrouted messages. Behavioral suppression prevents it from responding when another agent is explicitly `@mentioned`.
:::

## Spawning Permissions

The `subagents.allowAgents` array controls which agents can be spawned:

```json
// Can spawn specific agents
"allowAgents": ["scout", "dev", "dash"]

// Can spawn any agent
"allowAgents": ["*"]

// Cannot spawn (leaf agent)
"allowAgents": []
```

## Applying Changes

Configuration changes require a gateway restart:

```bash
# Restart the gateway to apply changes
openclaw gateway restart

# Check status
openclaw gateway status
```

The dashboard API also triggers automatic restarts when config is updated via `PATCH /api/agents/:id/config`.

## Creating a New Agent

### Via CLI

```bash
openclaw agents add <agent-id> --workspace ~/.openclaw/workspace-<id>
```

### Via API

```bash
curl -X POST http://localhost:18900/api/agents \
  -H 'Content-Type: application/json' \
  -d '{
    "id": "myagent",
    "model": "anthropic/claude-sonnet-4-5",
    "identity": { "name": "MyAgent 🤖", "emoji": "🤖" },
    "canSpawn": ["scout"]
  }'
```

### Agent ID Rules

- Must match: `^[a-z][a-z0-9-]{1,30}$`
- Lowercase letters, numbers, and hyphens
- 2–31 characters
- Must start with a letter
