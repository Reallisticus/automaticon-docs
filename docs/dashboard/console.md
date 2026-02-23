# Event Console & Terminal

The Console tab (keyboard shortcut: `3`) is a dual-mode view that combines **event telemetry** with a **full interactive terminal**. Toggle between modes using the **Events | Terminal** switch at the top.

## Events Mode

The Events view displays a real-time telemetry log of everything happening in the AUTOMATICON system.

### Event Stream

Events stream in real-time via WebSocket. Each event row shows:

```
┌──────────────────────────────────────────────────────────────────────┐
│ 🔍 Search: [________________________]  Type: [All ▼]  Actor: [All ▼]│
│                                        Status: [All ▼]              │
├──────────────────────────────────────────────────────────────────────┤
│ 20:41:03  ● task_claimed     scout     #381 automaticon-docs        │
│ 20:41:01  ● session_start    main      telegram:main                │
│ 20:40:58  ● tool_call        davvy     exec: pnpm build             │
│ 20:40:55  ● message_sent     claw      → telegram group             │
│ 20:40:50  ○ heartbeat        monty     watchdog ping                │
│ ...                                                                  │
└──────────────────────────────────────────────────────────────────────┘
```

### Search

The search bar filters events by **event ID**, **actor** (agent name), or **payload content**. Search is instant — results filter as you type.

### Filter Dropdowns

Three filter dropdowns narrow the event stream:

| Filter | Options |
|--------|---------|
| **Type** | `session_start`, `session_end`, `message_sent`, `message_received`, `tool_call`, `tool_result`, `task_claimed`, `task_completed`, `heartbeat`, `error`, `alert`, `config_changed` |
| **Actor** | Any agent: `claw`, `ops`, `dev`, `scout`, `monitor`, `validator`, `ux`, or `system` |
| **Status** | `success`, `error`, `pending`, `timeout` |

Filters combine with AND logic — selecting Type: `tool_call` + Actor: `davvy` shows only Davvy's tool calls.

### Event Details

Click any event row to expand its details panel:

| Field | Description |
|-------|-------------|
| **Event ID** | Unique identifier for this event |
| **Correlation ID** | Groups related events in the same request chain |
| **Source** | Service that generated the event (gateway, dashboard, coord) |
| **Timestamp** | Full ISO timestamp with milliseconds |
| **Actor** | Agent or system component |
| **Type** | Event category |
| **Status** | Outcome (success, error, pending) |
| **Error** | Error message and stack trace (if status is error) |
| **Payload** | Full JSON payload, syntax-highlighted and collapsible |

::: details Example Event Payload
```json
{
  "eventId": "evt_a8f3c2d1",
  "correlationId": "corr_7b2e4f9a",
  "source": "gateway",
  "type": "tool_call",
  "actor": "scout",
  "status": "success",
  "timestamp": "2026-02-23T20:41:03.127Z",
  "payload": {
    "tool": "exec",
    "command": "coordination/coord queue claim scout --task-id 381",
    "duration_ms": 245,
    "exit_code": 0
  }
}
```
:::

---

## Terminal Mode

Switch to **Terminal** mode for a full interactive bash shell directly in the dashboard.

### Connection

The terminal connects via **WebSocket PTY** — a real pseudo-terminal provided by `node-pty` on the server. This is not a simulated shell; it's a full bash session with all capabilities.

```
┌──────────────────────────────────────────────────────────────────────┐
│ Terminal    ● Connected    [Reconnect]                                │
├──────────────────────────────────────────────────────────────────────┤
│ openclaw@fair-marmot:~/.openclaw/workspace$ _                        │
│                                                                      │
│                                                                      │
│                                                                      │
│                                                                      │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

### Features

| Feature | Detail |
|---------|--------|
| **Shell** | `/bin/bash` with full environment |
| **User** | `openclaw@fair-marmot` |
| **Working Directory** | `/home/openclaw/.openclaw/workspace` |
| **Terminal Emulator** | xterm.js with 256-color support |
| **Scrollback** | 10,000 lines |
| **Font** | JetBrains Mono, 13px |
| **Theme** | Dashboard dark theme (background `#0d1117`) |
| **Web Links** | URLs in terminal output are clickable |

### Common Commands

```bash
# System status
openclaw gateway status
systemctl --user status topo-dashboard

# Agent management
openclaw agents list --bindings
openclaw config get agents.list

# Coordination
coordination/coord queue list
coordination/coord queue list --status active

# Logs
journalctl --user -u openclaw-gateway -n 100 --no-pager
journalctl --user -u topo-dashboard -n 50 --no-pager

# System info
htop
df -h
free -m
```

### Connection Status

The terminal header shows connection state:

| Indicator | Meaning |
|-----------|---------|
| **● Connected** (green) | Active PTY session |
| **● Connecting...** (yellow) | WebSocket handshake in progress |
| **● Disconnected** (red) | Connection lost — click **Reconnect** |

### Reconnect

If the WebSocket connection drops (network interruption, server restart), a **Reconnect** button appears. Clicking it establishes a new PTY session.

::: warning Session State
Reconnecting creates a **new** shell session. Any running processes or shell state (environment variables, directory) from the previous session are lost. For long-running commands, use `tmux` or `screen`.
:::

### Limits

| Limit | Value |
|-------|-------|
| **Max concurrent sessions** | 3 terminals across the entire dashboard |
| **Idle timeout** | 30 minutes — inactive terminals auto-close |
| **Scrollback buffer** | 10,000 lines |

When the maximum concurrent session limit is reached, new terminal connections are rejected with a message. Close an existing terminal to free a slot.

### Resize

The terminal automatically resizes when:
- The browser window is resized
- The Console tab panel changes dimensions
- The PTY on the server receives a matching resize signal

### Copy & Paste

- **Copy**: Select text in the terminal → `Ctrl+C` (when no process is running) or `Ctrl+Shift+C`
- **Paste**: `Ctrl+V` or `Ctrl+Shift+V`
- Right-click context menu also available

## Next Steps

- [Coordination Panel](/dashboard/coord-panel) — Task queue visualization
- [Agent Control Panel](/dashboard/agent-panel) — Per-agent terminal in the Console tab
- [Alerts & Monitoring](/dashboard/alerts) — System alert configuration
