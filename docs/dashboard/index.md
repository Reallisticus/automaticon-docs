# Dashboard Overview

The Brain Dashboard is AUTOMATICON's visual command center — a real-time interface for observing, managing, and controlling the entire multi-agent system.

**Version:** v10.5.0  
**URL:** `https://fair-marmot.tail4bd78a.ts.net:18901`  
**Stack:** Svelte 5 + Three.js + Express + WebSocket

## Navigation

The dashboard has **5 main tabs**, each accessible by clicking the nav bar or pressing a keyboard shortcut:

| Tab | Key | Description |
|-----|-----|-------------|
| **Brain** | `1` | 3D neural visualization of agents — the primary view |
| **Panels** | `2` | Agent management panels in a list/grid layout |
| **Console** | `3` | Event telemetry log + interactive terminal |
| **Coord** | `4` | Coordination task queue with filters and status tracking |
| **Docs** | `5` | Embedded documentation viewer |

## Header Bar

The header is always visible and displays live system metrics:

```
┌──────────────────────────────────────────────────────────────────────────┐
│ 🧠 AUTOMATICON    Brain  Panels  Console  Coord  Docs                   │
│                                                                          │
│ Health: 98%  │  Agents: 7  │  Sessions: 12  │  Cost: $4.23  │  Up: 3d   │
│ [STRICT] [WS ●] [TEL ●] [ALERTS 0]                                      │
└──────────────────────────────────────────────────────────────────────────┘
```

### Metrics

| Metric | Description |
|--------|-------------|
| **Health %** | Composite system health score based on agent status, service uptime, and error rates |
| **Agents** | Number of active agents currently running |
| **Sessions** | Total active agent sessions across all channels |
| **Cost** | Accumulated API spend for the current period |
| **Uptime** | Time since last gateway restart |

### Status Badges

| Badge | Meaning |
|-------|---------|
| **STRICT** | Compliance enforcement is active — coordination rules are enforced |
| **WS** | WebSocket connection status (green = connected, red = disconnected) |
| **TEL** | Telemetry pipeline status: `live`, `catching_up`, or `degraded` |
| **ALERTS** | Count of active, undismissed alerts |

::: tip Real-time Updates
All metrics update in real-time via WebSocket. No manual refresh needed — the dashboard streams telemetry events as they occur.
:::

## Architecture

The dashboard runs as two processes behind a Tailscale HTTPS proxy:

```mermaid
graph LR
    Browser["Browser<br/>:18901 HTTPS"] --> TS["Tailscale Serve"]
    TS --> BE["Express Backend<br/>:18900 HTTP"]
    BE --> GW["OpenClaw Gateway<br/>:18789"]
    BE --> WS["WebSocket"]
    WS --> Browser

    style Browser fill:#059669,color:#fff
    style BE fill:#2563eb,color:#fff
    style GW fill:#7c3aed,color:#fff
```

| Component | Port | Role |
|-----------|------|------|
| **Express Backend** | `:18900` | REST API for agent management, file operations, state queries |
| **HTTPS Frontend** | `:18901` | Static Svelte app + API proxy via Tailscale Serve |
| **WebSocket** | via `:18900` | Real-time telemetry, state changes, terminal PTY |

The backend communicates with the OpenClaw Gateway on `127.0.0.1:18789` to read agent state, manage configurations, and relay messages.

## Features at a Glance

### [Brain Visualization](/dashboard/brain-viz)
3D neural network rendered with Three.js. Each agent is a sphere node with connection lines showing active communication. Click a node to open the Agent Control Panel.

### [Agent Control Panel](/dashboard/agent-panel)
480px slide-out panel with 5 tabs: Overview, Config, Files, Chat, and Console. Full agent lifecycle management — from model switching to file editing to live chat.

### [Event Console & Terminal](/dashboard/console)
Dual-mode view: browse telemetry events with search and filters, or switch to a full bash terminal with WebSocket PTY access.

### [Coordination Panel](/dashboard/coord-panel)
Visual task queue showing all coordination tasks across agents. Filter by status, agent, and priority. Real-time updates as tasks are claimed and completed.

### [Alerts & Monitoring](/dashboard/alerts)
Budget alerts, anomaly detection, and telemetry health monitoring with configurable thresholds and dismissal controls.

### [Creating Agents](/dashboard/creating-agents)
Click empty space in the Brain visualization to create new agents on the fly — complete with model selection, identity setup, and spawn permissions.

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `1` – `5` | Switch between dashboard tabs |
| `Escape` | Close the Agent Control Panel |
| `Ctrl+K` | Focus search (in Console Events mode) |

## Next Steps

- [Brain Visualization](/dashboard/brain-viz) — Understanding the 3D agent view
- [Agent Control Panel](/dashboard/agent-panel) — Deep dive into agent management
- [Quick Start](/guide/quickstart) — Hands-on walkthrough
