# Creating Agents

New agents can be created directly from the Brain dashboard — click empty space in the 3D visualization and fill out a form. The agent is provisioned immediately and appears in the Brain view after a gateway restart.

## How to Create an Agent

1. Navigate to the **Brain** tab (shortcut: `1`)
2. **Click on empty 3D space** — not on any existing agent node
3. The **Add Agent Panel** appears as a floating overlay

```
┌──────────────────────────────────┐
│  ➕ Create New Agent             │
├──────────────────────────────────┤
│                                  │
│  Agent ID    [____________]      │
│              must be lowercase   │
│                                  │
│  Name        [____________]      │
│                                  │
│  Emoji       [🤖] (picker)      │
│                                  │
│  Model       [anthropic/clau ▼]  │
│                                  │
│  Workspace   ~/.openclaw/wor...  │
│              (auto-generated)    │
│                                  │
│  Can Spawn   [ scout ✕ ] [ + ]   │
│                                  │
│  [Cancel]         [Create Agent] │
└──────────────────────────────────┘
```

## Form Fields

### Agent ID

The unique identifier for the agent. Used in configuration, CLI commands, coordination, and inter-agent communication.

**Validation rules:**
- Pattern: `^[a-z][a-z0-9-]{1,30}$`
- Must start with a lowercase letter
- Only lowercase letters, numbers, and hyphens
- Length: 2–31 characters
- Must be unique — cannot match an existing agent ID

Validation runs **live** as you type. Invalid IDs show a red border and error message. Duplicate IDs are detected immediately.

::: tip Naming Convention
Use short, descriptive IDs: `researcher`, `code-review`, `data-sync`. The ID becomes the agent's workspace directory name and appears in logs and coordination tasks.
:::

### Display Name

Human-readable name for the agent. This appears in the Brain visualization, dashboard panels, and telemetry logs.

Examples: `Researcher`, `Code Reviewer`, `Data Sync Agent`

### Emoji

The agent's visual identity. Appears alongside the name in the Brain visualization and chat interfaces.

The field includes an **emoji picker** with category suggestions:

| Category | Suggestions |
|----------|------------|
| **Tools** | 🔧 🔨 🛠️ ⚙️ 🔩 |
| **Research** | 🔍 📖 🔬 📡 🧪 |
| **Monitoring** | 📊 📈 📉 🔔 👁️ |
| **Communication** | 💬 📨 📢 🗣️ 📡 |
| **Security** | 🔒 🛡️ 🔑 🚨 🔐 |
| **Code** | 💻 🖥️ ⌨️ 🧑‍💻 📝 |

You can also type any emoji directly into the field.

### Model

Select the LLM model from a **grouped dropdown**:

| Provider | Models |
|----------|--------|
| **Anthropic** | claude-opus-4-6, claude-sonnet-4-5, claude-haiku-4-5 |
| **OpenAI** | gpt-5.3-codex, and variants |
| **Codex** | Code-specialized models |
| **Google** | Gemini models |

Choose based on the agent's role:
- **Complex reasoning** (orchestration, architecture) → Opus-class models
- **Fast operations** (monitoring, utility tasks) → Sonnet/Haiku-class models
- **Code generation** → Codex-specialized models

### Workspace

Auto-generated based on the Agent ID:

```
~/.openclaw/workspace-<agent-id>
```

For example, an agent with ID `researcher` gets workspace `~/.openclaw/workspace-researcher`.

The workspace directory is created automatically during provisioning. You can edit the path if needed, but the auto-generated convention keeps workspaces organized.

### Can Spawn

Controls which agents this new agent is allowed to create as sub-agents. This is a **chip picker** interface:

- Click **+** to open a dropdown of existing agents
- Select agents to add them as chips
- Click **✕** on a chip to remove it
- Use `*` (wildcard) to allow spawning any agent

```
[ scout ✕ ] [ ops ✕ ] [ * ✕ ] [ + ]
```

::: warning Spawn Permissions
Be intentional with spawn permissions. An agent with `*` can create sub-agents using any other agent's identity. For most agents, restrict to specific agents they need for their workflow.
:::

## What Happens on Submit

When you click **Create Agent**, the following sequence executes:

```mermaid
sequenceDiagram
    participant UI as Dashboard UI
    participant API as Dashboard API
    participant CLI as OpenClaw CLI
    participant GW as Gateway

    UI->>API: POST /api/agents
    API->>CLI: openclaw agents add [id]
    CLI-->>API: Agent created
    API->>CLI: openclaw config set model
    API->>CLI: openclaw config set canSpawn
    API->>CLI: openclaw agents set-identity
    CLI-->>API: Config updated
    API->>CLI: openclaw gateway restart
    CLI->>GW: Restart signal
    API-->>UI: Success + gatewayRestarting true
    Note over UI: Show Creating agent spinner
    Note over UI: 5s delay
    UI->>API: Refresh state
    Note over UI: New node appears in Brain
```

### Backend Steps

1. **Validate** — Check ID format, uniqueness
2. **Create agent** — `openclaw agents add {id} --workspace ~/.openclaw/workspace-{id}`
3. **Set model** — `openclaw config set "agents.list[{idx}].model" "{model}"`
4. **Set spawn permissions** — `openclaw config set "agents.list[{idx}].subagents.allowAgents" '{json}' --strict-json`
5. **Set identity** — `openclaw agents set-identity --agent {id} --name "{name}" --emoji "{emoji}"`
6. **Restart gateway** — `openclaw gateway restart`

### UI Feedback

1. **"Creating agent..."** spinner appears on the button
2. On success: toast notification *"Agent created! Gateway restarting..."*
3. After a 5-second delay: dashboard state auto-refreshes
4. The new agent node appears in the Brain visualization with a subtle entrance animation

### Error Handling

| Error | Message |
|-------|---------|
| Duplicate ID | *"An agent with ID 'xxx' already exists"* |
| Invalid ID format | *"Agent ID must match: lowercase letters, numbers, hyphens, 2-31 chars"* |
| CLI failure | *"Failed to create agent: (error details)"* |
| Gateway restart failure | *"Agent created but gateway restart failed. Run `openclaw gateway restart` manually."* |

## After Creation

Once the agent is created:

1. **Click the new node** in the Brain visualization to open its [Agent Control Panel](/dashboard/agent-panel)
2. **Configure further** in the Config tab — add mention patterns, adjust thinking level
3. **Add workspace files** in the Files tab — create `AGENTS.md`, `TOOLS.md`, and other bootstrap files
4. **Send a test message** in the Chat tab to verify the agent responds
5. **Open a terminal** in the Console tab to set up the workspace

::: tip Agent Bootstrap
Most agents benefit from having an `AGENTS.md` file in their workspace that describes their role, protocols, and standard procedures. Use the Files tab to create this after provisioning.
:::

## Deleting Agents

To delete an agent, open its [Agent Control Panel](/dashboard/agent-panel) → Overview tab → click the red **Delete Agent** button.

The deletion:
1. Shows a confirmation dialog
2. Runs `openclaw agents delete <id>`
3. Restarts the gateway
4. Removes the node from the Brain visualization

::: warning
Deletion removes the agent from `openclaw.json` and the gateway. Workspace files at `~/.openclaw/workspace-<id>` are **preserved** — they must be deleted manually if no longer needed.
:::

## Next Steps

- [Agent Control Panel](/dashboard/agent-panel) — Managing agents after creation
- [Brain Visualization](/dashboard/brain-viz) — Understanding the 3D view
- [Architecture](/guide/architecture) — How agents fit into the system
