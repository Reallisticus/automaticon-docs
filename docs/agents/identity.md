# Identity & Personality

Each AUTOMATICON agent has a distinct identity defined through configuration files, workspace structure, and behavioral rules.

## Identity Files

Every agent has two core identity files in their private directory:

### SOUL.md

The agent's personality, workflow rules, and operating procedures. This is the primary behavioral guide.

```
/home/openclaw/.openclaw/agents/<id>/agent/SOUL.md
```

SOUL.md typically contains:
- **Personality traits** — communication style, quirks, preferences
- **Workflow rules** — how the agent processes tasks
- **Operating procedures** — standard approaches and safety rails
- **Delegation rules** — when to handle vs. delegate
- **Memory patterns** — how to log and recall information

### IDENTITY.md

Compact identity card with the agent's name, emoji, and creature type.

```
/home/openclaw/.openclaw/agents/<id>/agent/IDENTITY.md
```

Example:

```markdown
# Identity
- Name: Davvy
- Emoji: 🔧
- Role: Engineering
- Creature: Wrench Crab
```

## Workspace Structure

### Agent-Private Directory

Each agent has a private workspace that only it can access:

```
/home/openclaw/.openclaw/agents/<id>/
├── agent/
│   ├── SOUL.md          # Personality & behavior
│   ├── IDENTITY.md      # Name, emoji, role
│   ├── TOOLS.md         # Available capabilities
│   ├── USER.md          # Info about the human operator
│   └── HEARTBEAT.md     # Heartbeat configuration
├── sessions/            # Conversation history
└── memory/              # Agent-specific memory
```

### Shared Workspace

All agents share a common workspace for collaboration:

```
/home/openclaw/.openclaw/workspace/
├── automation/          # Integration scripts
├── coordination/        # Task queue system
├── engineering/         # Projects and builds
├── shared-memory/       # Cross-agent protocol
├── skills/              # Domain playbooks
├── tasks/               # Todo lists and lessons
├── memory/              # Daily logs
└── vps/                 # Server documentation
```

### Agent-Specific Workspaces

Some agents have additional dedicated workspaces:

| Agent | Workspace |
|---|---|
| Claw (main) | `/home/openclaw/.openclaw/workspace` |
| Oppa (ops) | `/home/openclaw/.openclaw/workspace-ops` |
| Davvy (dev) | `/home/openclaw/.openclaw/workspace-dev` |
| Scout (scout) | `/home/openclaw/.openclaw/workspace-scout` |
| Monty (monitor) | `/home/openclaw/.openclaw/workspace-monitor` |
| Uxcho (ux) | `/home/openclaw/.openclaw/workspace-ux` |
| Valdo (validator) | `/home/openclaw/.openclaw/workspace-validator` |
| Dash (dash) | `/home/openclaw/.openclaw/workspace-dash` |

## Group Chat Behavior

### Mention Routing

Messages in the AUTOMATICON Telegram group are routed based on mention patterns:

1. Message arrives in group
2. Each agent's `mentionPatterns` are checked
3. Matching agent(s) receive the message
4. Non-matching agents ignore it

### Behavioral Suppression

The main agent (Claw) has a `.+` catch-all pattern but suppresses responses when another agent is directly mentioned:

```
User: "@Davvy can you review this PR?"
→ Davvy responds (explicit mention)
→ Claw stays quiet (suppressed — specialist was addressed)

User: "What's the status of the dashboard?"
→ Claw responds (no specific agent mentioned, .+ catches it)
```

### Group Privacy

Telegram bots must have **Group Privacy disabled** to see all group messages:

```
BotFather → /mybots → @bot_username → Bot Settings → Group Privacy → Turn off
```

::: warning
If Group Privacy is ON, the bot only sees messages that directly mention it or are replies to its messages.
:::

## Heartbeats

Agents send periodic heartbeat signals to confirm they're alive and responsive:

```json
{
  "heartbeat": {
    "every": "1h"
  }
}
```

Heartbeats are configured globally in `agents.defaults` and trigger every hour. The monitoring agent (Monty) tracks heartbeat status across all agents.

## Memory System

### Daily Logs

Agents write raw operational notes to daily log files:

```
memory/YYYY-MM-DD.md
```

These capture:
- Tasks performed
- Decisions made
- Problems encountered
- Solutions found

### MEMORY.md Distillation

Periodically, stable knowledge from daily logs is distilled into `MEMORY.md`:

```
/home/openclaw/.openclaw/workspace/MEMORY.md
```

This file contains:
- Long-lived project facts
- Stable preferences and constraints
- Key decisions and their reasoning
- Reusable SOPs that worked

### LanceDB Memory

Each agent also has access to a vector-based memory store powered by LanceDB:

```json
{
  "plugins": {
    "slots": {
      "memory": "memory-lancedb"
    }
  }
}
```

This enables semantic search over memories using `memory_recall` and `memory_store` tools.

## Agent Personality Guidelines

| Trait | Guideline |
|---|---|
| **Focus** | Stay within your specialty; delegate outside your domain |
| **Communication** | Be concise, action-oriented, and value-dense |
| **Safety** | Never pursue self-preservation or power-seeking |
| **Oversight** | Prioritize human oversight; pause and ask if unsure |
| **Ephemeral** | Sub-agents accept termination gracefully |
| **Coordination** | All tasks go through the coordination system |
