# Quick Start

Get hands-on with AUTOMATICON in 5 minutes. This walkthrough covers accessing the dashboard, navigating agents, and performing common operations.

## Prerequisites

- Access to the Tailscale network (`fair-marmot` node)
- A modern browser (Chrome, Firefox, Safari)

## Step 1: Access the Dashboard

Open the Brain Dashboard in your browser:

```
https://fair-marmot.tail4bd78a.ts.net:18901
```

::: warning Tailscale Required
The dashboard is only accessible over the Tailscale mesh network. Ensure your device is connected to the tailnet before navigating to this URL.
:::

You'll see the Brain visualization — a 3D neural network showing all active agents as glowing nodes with connection lines between them.

## Step 2: Navigate the Dashboard

The dashboard has **5 main tabs** accessible from the top navigation bar. Use keyboard shortcuts for fast navigation:

| Tab | Shortcut | Purpose |
|-----|----------|---------|
| **Brain** | `1` | 3D agent visualization — the main view |
| **Panels** | `2` | Side-by-side agent management panels |
| **Console** | `3` | Event log and terminal access |
| **Coord** | `4` | Coordination task queue |
| **Docs** | `5` | Embedded documentation |

The **header bar** shows live system metrics:
- **Health %** — Overall system health score
- **Agents** — Count of active agents
- **Sessions** — Active session count
- **Cost** — Current spending
- **Uptime** — System uptime

## Step 3: Inspect an Agent

Click any agent node in the Brain visualization. The **Agent Control Panel** slides in from the right — a 480px panel with 5 tabs:

1. **Overview** — Status, model, sessions, tokens, cost, last active time
2. **Config** — Model selection, thinking level, spawn permissions
3. **Files** — Browse and edit agent workspace files
4. **Chat** — Send messages to the agent, view conversation history
5. **Console** — Full terminal in the agent's workspace

::: tip Try It
Click the **Claw 🦀** node to see the main coordinator's stats. You'll see its model (`claude-opus-4-6`), active sessions, token usage, and recent activity.
:::

## Step 4: Switch an Agent's Model

1. Click an agent node to open its Control Panel
2. Switch to the **Config** tab
3. Open the **Model** dropdown — models are grouped by provider:
   - **Anthropic**: claude-opus-4-6, claude-sonnet-4-5, claude-haiku-4-5
   - **OpenAI**: gpt-5.3-codex, and more
   - **Google**: gemini models
4. Select a new model
5. Adjust **Thinking Level** if needed (off / low / medium / high)
6. Click **Apply Changes**

The gateway restarts automatically. A toast notification confirms the change.

## Step 5: Use the Terminal

You can access a full bash shell directly from the dashboard:

**From an agent's panel:**
1. Open any agent's Control Panel
2. Switch to the **Console** tab
3. A terminal opens with the working directory set to the agent's workspace

**From the Event Console:**
1. Navigate to the **Console** tab (shortcut: `3`)
2. Toggle from **Events** to **Terminal** mode
3. A shell opens at `openclaw@fair-marmot`

```bash
# Example: check system status
openclaw gateway status

# List all agents
openclaw agents list --bindings

# View coordination queue
coordination/coord queue list
```

::: details Terminal Limits
- Maximum **3 concurrent** terminal sessions
- **30-minute idle timeout** — inactive terminals auto-close
- **10K line scrollback** buffer
- Reconnect button available if connection drops
:::

## Step 6: Run a Coordination Command

The coordination system manages task assignment across agents. Try these from the terminal:

```bash
# View the task queue
coordination/coord queue list

# Check what each agent is working on
coordination/coord queue list --status active

# See completed tasks
coordination/coord queue list --status completed --limit 10
```

## Step 7: Create a New Agent

1. Navigate to the **Brain** tab (shortcut: `1`)
2. **Click on empty space** in the 3D visualization (not on an existing node)
3. The **Add Agent** panel appears with a form:

| Field | Description |
|-------|-------------|
| **Agent ID** | Lowercase, letters + numbers + hyphens (e.g., `researcher`) |
| **Display Name** | Human-readable name (e.g., "Researcher") |
| **Emoji** | Agent's visual identity (e.g., 🔬) |
| **Model** | Select from the grouped dropdown |
| **Workspace** | Auto-generated as `~/.openclaw/workspace-<id>` |
| **Can Spawn** | Which agents this one can create sub-agents for |

4. Click **Create Agent**
5. The gateway restarts and the new agent node appears in the Brain visualization

[Full details on agent creation →](/dashboard/creating-agents)

## What's Next?

Now that you've got the basics:

- **[Dashboard Deep Dive](/dashboard/)** — Detailed guide to every dashboard feature
- **[Agent Control Panel](/dashboard/agent-panel)** — Complete reference for the 5-tab management panel
- **[Coordination System](/coordination/)** — How task assignment and conflict prevention work
- **[Architecture](/guide/architecture)** — Understanding the system components and data flow
