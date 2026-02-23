# Architecture

AUTOMATICON is composed of several interconnected services running on a single dedicated server, communicating through local ports and a Tailscale mesh network.

## System Diagram

```mermaid
graph TB
    subgraph Channels["Communication Channels"]
        TG[Telegram]
        SL[Slack]
        WA[WhatsApp]
    end

    subgraph Core["OpenClaw Core"]
        GW["Gateway<br/>127.0.0.1:18789"]
        GW --> Sessions["Agent Sessions"]
        Sessions --> Tools["Tool Layer"]
    end

    subgraph ToolLayer["Tools"]
        Browser[Browser Automation]
        Exec[Shell Execution]
        Web[Web Search / Fetch]
        Memory[Long-term Memory]
        FS[File System]
    end

    subgraph Dashboard["Brain Dashboard"]
        FE["Frontend<br/>:18901 HTTPS"]
        BE["Backend<br/>:18900 HTTP"]
        WS["WebSocket<br/>Real-time"]
        FE --> BE
        BE --> WS
    end

    subgraph Services["Supporting Services"]
        Coord["Coordination<br/>:3479"]
        Webhook["Webhook Relay<br/>:8443 public"]
    end

    TG --> GW
    SL --> GW
    WA --> GW
    Tools --> Browser
    Tools --> Exec
    Tools --> Web
    Tools --> Memory
    Tools --> FS
    BE --> GW
    Coord --> GW
    Webhook --> GW

    style GW fill:#2563eb,color:#fff
    style Sessions fill:#7c3aed,color:#fff
    style FE fill:#059669,color:#fff
    style Coord fill:#d97706,color:#fff
```

## Data Flow

### Message Lifecycle

1. **Inbound** — A user sends a message via Telegram, Slack, or WhatsApp
2. **Routing** — The Gateway identifies the target agent based on channel configuration, mention patterns, and group chat rules
3. **Session** — The message enters the agent's active session, which includes full conversation history and tool context
4. **Processing** — The agent (LLM) processes the message, optionally calling tools (browser, exec, web search, file operations, memory)
5. **Response** — The agent's response routes back through the Gateway to the originating channel
6. **Telemetry** — Every interaction is logged: tokens used, cost, duration, tool calls — streamed to the Dashboard via WebSocket

### Agent-to-Agent Communication

Agents can communicate through several mechanisms:

- **Sub-agent spawning** — An agent spawns a child session for a specific task. Results auto-announce back to the parent.
- **Direct messaging** — `sessions_send` delivers a message directly to another agent's session
- **Coordination queue** — Agents post tasks to the shared queue; other agents claim and complete them
- **Group chat** — Multiple agents participate in a Telegram group, with mention-based routing

## Component Reference

### Port Table

| Port | Protocol | Service | Access |
|------|----------|---------|--------|
| `18789` | HTTP | OpenClaw Gateway | localhost only |
| `18900` | HTTP | Dashboard Backend (Express) | localhost only |
| `18901` | HTTPS | Dashboard Frontend (Tailscale) | Tailscale network |
| `3479` | HTTP | Coordination System | localhost only |
| `8443` | HTTPS | Webhook Relay (Tailscale Funnel) | **Public internet** |
| `443` | HTTPS | Tailscale Serve (Gateway proxy) | Tailscale network |

::: warning Public Exposure
Port `8443` is the **only** publicly accessible endpoint. It serves the Voiso webhook relay and is protected by 7 security layers: TLS, path validation, method validation, bearer token, secret key, timestamp freshness, and rate limiting.
:::

### Core Services

| Service | Type | Description |
|---------|------|-------------|
| `openclaw-gateway` | systemd | Main agent gateway — routes messages, manages sessions, runs tool calls |
| `topo-dashboard` | systemd | Brain Dashboard — Svelte frontend + Express API + WebSocket |
| `coord-system` | process | Coordination engine — task queue, locks, gates, watchdog |
| `voiso-webhook-relay` | systemd | Webhook receiver for Voiso call center events |

### Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Svelte 5, Three.js, xterm.js |
| Backend | Express, WebSocket, node-pty |
| Agent Runtime | OpenClaw (Node.js) |
| Database | SQLite (client data), LanceDB (memory) |
| Networking | Tailscale, Tailscale Funnel |
| Process Management | systemd, PM2 |
| LLM Providers | Anthropic, OpenAI, Codex, Google |

## Workspace Structure

```
/home/openclaw/.openclaw/
├── openclaw.json              # Main configuration (agents, models, channels)
├── workspace/                 # Shared workspace (all agents)
│   ├── automation/            # Integrations (Voiso, CRM, Slack, WhatsApp)
│   ├── coordination/          # Coordination system (queue, locks, registry)
│   ├── engineering/           # Active engineering projects
│   │   ├── dashboard/         # Brain Dashboard source
│   │   └── automaticon-docs/  # This documentation
│   ├── memory/                # Daily memory logs
│   ├── skills/                # Reusable playbooks and procedures
│   ├── tasks/                 # Task tracking
│   └── vps/                   # Server config, security, incidents
├── workspace-scout/           # Scout agent private workspace
├── workspace-ops/             # Oppa agent private workspace
├── workspace-dev/             # Davvy agent private workspace
└── agents/                    # Agent session data and state
    ├── main/
    ├── ops/
    ├── dev/
    ├── scout/
    ├── monitor/
    └── ...
```

::: details Configuration File Structure
The main configuration at `openclaw.json` defines:
- **agents.list[]** — Each agent's ID, model, workspace, spawn permissions, mention patterns
- **agents.defaults** — Default model, thinking level, shared workspace path
- **channels** — Telegram, Slack, WhatsApp channel bindings
- **tools** — Tool policies per agent (browser, exec, web, memory)
:::

## Security Architecture

```mermaid
graph LR
    Internet["Public Internet"] -->|port 8443 only| Funnel["Tailscale Funnel"]
    Funnel -->|7 security layers| Webhook["Webhook Relay"]
    
    TS["Tailscale Network"] -->|port 443, 18901| Server["fair-marmot"]
    Server --> GW["Gateway :18789"]
    Server --> Dash["Dashboard :18900"]
    Server --> Coord["Coord :3479"]
    
    style Internet fill:#ef4444,color:#fff
    style TS fill:#22c55e,color:#fff
    style Funnel fill:#f59e0b,color:#fff
```

- **No public SSH** — Port 22 closed to the internet; access only via Tailscale
- **No public API** — Gateway and Dashboard are Tailscale-only
- **Single public endpoint** — Webhook relay on port 8443 via Tailscale Funnel with full authentication chain
- **Agent isolation** — Each agent has its own workspace; browser profiles are isolated per agent
- **File security** — Secrets stored with `chmod 600`; path traversal protection on all file APIs

## Next Steps

- [Quick Start](/guide/quickstart) — Hands-on walkthrough
- [Dashboard Overview](/dashboard/) — Explore the Brain dashboard
- [Coordination System](/coordination/) — Understand task management
