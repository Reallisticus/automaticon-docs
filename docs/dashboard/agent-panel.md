# Agent Control Panel

The Agent Control Panel is a **480px slide-out panel** that appears when you click an agent node in the [Brain Visualization](/dashboard/brain-viz). It provides complete management for any agent — from viewing stats to switching models, editing files, chatting, and running commands.

## Panel Structure

```
┌─────────────────────────────────────────┐
│ 🦀 Claw              claude-opus-4-6   │  ← Header
│ ● active                          [✕]  │
├─────────────────────────────────────────┤
│ Overview │ Config │ Files │ Chat │ Term │  ← Tab bar
├─────────────────────────────────────────┤
│                                         │
│              (tab content)              │
│                                         │
└─────────────────────────────────────────┘
```

The **header** always shows the agent's emoji, name, current model, status indicator, and a close button. Press `Escape` to close the panel.

---

## Tab 1: Overview

The default tab displays agent statistics and quick actions.

### Statistics

| Field | Description |
|-------|-------------|
| **Status** | Current agent state: active, idle, error, offline |
| **Model** | LLM model currently assigned |
| **Sessions** | Count of active sessions |
| **Tokens** | Total tokens consumed (input + output) |
| **Cost** | Accumulated API cost |
| **Last Active** | Timestamp of most recent activity |

A **token sparkline** chart shows usage over the past 24 hours, giving a quick visual of activity patterns.

### Quick Actions

| Button | Action |
|--------|--------|
| 🔔 **Poke** | Send a wake-up message to the agent. Useful when an agent appears idle or unresponsive. |
| 📋 **Copy Config** | Copy the agent's full JSON configuration to clipboard |

### Delete Agent

At the bottom of the Overview tab, a red **Delete Agent** button removes the agent from the system.

::: warning Destructive Action
Clicking Delete Agent shows a confirmation dialog: *"Delete agent \<name\>? This will remove its configuration and restart the gateway."* This action cannot be undone. The agent's workspace files are preserved but it is removed from `openclaw.json`.
:::

The delete function is disabled for the default (main) agent — it cannot be removed.

---

## Tab 2: Config

Live-edit the agent's configuration. Changes are applied immediately via gateway restart.

### Model Selection

A grouped dropdown with **82 models** across 4 providers:

| Provider | Example Models |
|----------|---------------|
| **Anthropic** | claude-opus-4-6, claude-sonnet-4-5, claude-haiku-4-5 |
| **OpenAI** | gpt-5.3-codex, and variants |
| **Codex** | Code-specialized models |
| **Google** | Gemini models |

Select a model from the dropdown. The current model is highlighted.

### Thinking Level

Controls the agent's reasoning depth:

| Level | Description |
|-------|-------------|
| **Off** | No extended thinking — fastest responses |
| **Low** | Minimal reasoning steps |
| **Medium** | Balanced reasoning (default for most agents) |
| **High** | Maximum reasoning depth — slower but more thorough |

### Can Spawn

A **chip editor** that controls which agents this agent is allowed to spawn as sub-agents.

- Each permitted agent appears as a removable chip
- Click the **+** button to add agents from a dropdown
- Use `*` (wildcard) to allow spawning any agent
- Remove a chip by clicking its **✕** button

```
[ scout ✕ ] [ ops ✕ ] [ dev ✕ ] [ + ]
```

### Mention Patterns

For agents participating in group chats, this field controls which messages trigger the agent. Patterns are regular expressions.

```
[ @claw_main_bot ] [ (?i)claw ] [ .+ ]
```

### Apply Changes

All config changes are batched. After making edits, click **Apply Changes** at the bottom of the tab.

The system:
1. Writes the updated configuration to `openclaw.json`
2. Triggers a gateway restart
3. Shows a toast: *"Changes applied. Gateway restarting..."*
4. Auto-refreshes the panel after 5 seconds

::: tip Non-Disruptive
Gateway restarts are fast (~2-3 seconds) and preserve active sessions. In-flight messages are queued and delivered after restart.
:::

---

## Tab 3: Files

A **dual-pane file browser** for viewing and editing agent workspace files.

### Layout

```
┌──────────────┬───────────────────────────────┐
│ 📁 Tree      │  File Content                 │
│ (180px)      │                               │
│              │  path/to/file.ts              │
│ ▼ workspace/ │  ─────────────────────────    │
│   ▸ auto/    │  import { foo } from './bar'; │
│   ▸ tasks/   │  ...                          │
│   ▸ skills/  │                               │
│   AGENTS.md  │  [Edit] [AI Summary]          │
│   TOOLS.md   │  [AI Suggest]                 │
└──────────────┴───────────────────────────────┘
```

### Left Pane: Directory Tree

- Collapsible folder tree (180px width)
- **Toggle** between two workspace views:
  - **Agent Files** — Agent-private directory at `~/.openclaw/agents/<id>/`
  - **Shared Workspace** — The shared workspace path from the agent's config
- Click a file to view it in the right pane
- File icons indicate type (markdown, TypeScript, JSON, etc.)

### Right Pane: File Viewer & Editor

- **Read mode** (default) — Syntax-highlighted content display with language detection
- **Edit mode** — Click **Edit** to switch to a textarea editor
- **Save** — Write changes back to disk via the API
- File metadata shown: path, size, last modified timestamp, detected language

::: details Supported Languages
Language detection is based on file extension: `.ts`, `.js`, `.json`, `.md`, `.py`, `.sh`, `.yaml`, `.toml`, `.sql`, `.svelte`, `.html`, `.css`, and more. Unrecognized extensions display as plain text.
:::

### AI Features

| Feature | Description |
|---------|-------------|
| **AI Summary** | Toggle to generate a natural-language summary of the file's purpose and contents |
| **AI Suggest** | Enter an instruction (e.g., "add error handling") → generates a diff preview → Accept or Reject the changes |

The AI Suggest workflow:
1. Enter an instruction in the prompt field
2. The system generates a proposed diff
3. Review the changes in a unified diff view
4. Click **Accept** to apply or **Reject** to discard
5. If accepted, save and optionally restart the gateway

### Restrictions

- `node_modules/` and `.git/` directories are hidden
- Binary files are not displayed
- Maximum file size for viewing: **512KB**
- Path traversal is blocked — all paths must resolve within the workspace root

---

## Tab 4: Chat

Send messages to the agent and view conversation history.

### Message List

Messages are displayed in a scrollable list, color-coded by role:

| Role | Color | Alignment |
|------|-------|-----------|
| **User** | Blue | Right-aligned |
| **Assistant** | Green | Left-aligned |
| **System** | Gray | Centered, dimmed |

Each message shows its timestamp. Long messages are expandable.

### Input Area

- **Text input** at the bottom of the panel
- **Enter** sends the message
- **Shift+Enter** inserts a newline
- 🔔 **Poke** quick button above the input field

### Session Selector

A dropdown at the top of the Chat tab lets you switch between the agent's sessions. The most recent session is selected by default.

### Auto-Refresh

The chat polls for new messages every **5 seconds** while the Chat tab is active. New messages appear automatically without manual refresh.

::: tip Message Delivery
Messages sent through the Chat tab are delivered to the agent's active session. The agent processes them like any other incoming message and responds using its configured model and tools.
:::

---

## Tab 5: Console

A full **terminal emulator** embedded in the Agent Control Panel, powered by [xterm.js](https://xtermjs.org/).

### Features

| Feature | Detail |
|---------|--------|
| **Shell** | Real bash shell at `openclaw@fair-marmot` |
| **Working Directory** | Agent's workspace (e.g., `~/.openclaw/workspace-scout/`) |
| **Connection** | WebSocket PTY via `node-pty` |
| **Scrollback** | 10,000 lines |
| **Theme** | Dark theme matching the dashboard |
| **Font** | JetBrains Mono, 13px |

### Usage

The terminal activates when you switch to the Console tab. It's **lazy-loaded** — the PTY connection is only established when the tab is first opened, not when the panel opens.

```bash
# You're in the agent's workspace
pwd
/home/openclaw/.openclaw/workspace-scout

# Run any command
openclaw agents list --bindings
coordination/coord queue list
cat AGENTS.md
```

### Limits

- Maximum **3 concurrent** terminal sessions across all panels
- **30-minute idle timeout** — inactive terminals close automatically
- **Reconnect** button appears if the WebSocket connection drops

The terminal closes when you close the Agent Control Panel or switch agents.

## Next Steps

- [Event Console & Terminal](/dashboard/console) — The standalone terminal in the Console tab
- [Creating Agents](/dashboard/creating-agents) — Adding new agents from the Brain
- [Brain Visualization](/dashboard/brain-viz) — Understanding the 3D view
