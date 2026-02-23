# Services & Processes

AUTOMATICON runs multiple services managed by **systemd** and **pm2**.

## Service Overview

| Service | Manager | Port | Purpose |
|---|---|---|---|
| `openclaw-gateway` | systemd | `18789` | Core OpenClaw gateway |
| `brain-dashboard` | pm2 | `18900` | AUTOMATICON Dashboard |
| `voiso-webhook-relay` | pm2 | `8443` | Voiso call event relay |
| `coord-api` | pm2 | `3479` | Coordination REST API |
| `coord-collector` | pm2 | `3003` | Telemetry collector |
| `credentials-manager` | pm2 | — | Credential rotation |

## systemd Services

### OpenClaw Gateway

The gateway is the core process that manages all agents, sessions, and channels.

```bash
# Check status
openclaw gateway status

# Restart (preferred method)
openclaw gateway restart

# Start / Stop
openclaw gateway start
openclaw gateway stop

# Via systemctl (alternative)
systemctl --user status openclaw-gateway
systemctl --user restart openclaw-gateway
```

**Configuration:**
- Auto-starts on boot (systemd user service with lingering enabled)
- Binds to loopback (`127.0.0.1:18789`)
- Exposed via Tailscale Serve on `:443`

::: tip
After restarting the gateway, allow time for WhatsApp sessions to reconnect. This typically takes 10–30 seconds.
:::

## pm2 Services

### Common Commands

```bash
# List all managed processes
pm2 list

# Restart a specific service
pm2 restart <name>

# View logs (live)
pm2 logs <name>

# View recent logs
pm2 logs <name> --lines 100

# Monitor all processes (TUI)
pm2 monit

# Save current process list (survives reboot)
pm2 save

# Startup configuration
pm2 startup
```

### Brain Dashboard

The web dashboard for managing agents, viewing status, and editing files.

```bash
pm2 restart brain-dashboard
pm2 logs brain-dashboard
```

| Property | Value |
|---|---|
| Port | `18900` (internal) |
| External | `:18901` via Tailscale Serve |
| URL | `https://fair-marmot.tail4bd78a.ts.net:18901` |
| Framework | Express + SvelteKit |
| Location | `engineering/dashboard/` |

### Voiso Webhook Relay

Receives call center events from Voiso and posts to Slack.

```bash
pm2 restart voiso-webhook-relay
pm2 logs voiso-webhook-relay
```

| Property | Value |
|---|---|
| Port | `8443` |
| External | `:8443` via Tailscale Funnel (public) |
| Dependencies | Zero npm deps (Node.js built-in only) |
| Location | `automation/voiso/webhook-relay/` |

### Coordination API

FastAPI server for the task coordination system.

```bash
pm2 restart coord-api
pm2 logs coord-api
```

| Property | Value |
|---|---|
| Port | `3479` |
| Framework | FastAPI + uvicorn |
| Database | SQLite |
| Location | `coordination/` |

### Coordination Collector

Collects telemetry data from agent sessions.

```bash
pm2 restart coord-collector
pm2 logs coord-collector
```

| Property | Value |
|---|---|
| Port | `3003` |
| External | `:3003` via Tailscale Serve |

### Credentials Manager

Manages credential rotation and storage.

```bash
pm2 restart credentials-manager
pm2 logs credentials-manager
```

## Port Map

| Port | Service | Access |
|---|---|---|
| `3001` | Templates | Tailnet |
| `3003` | Coord Collector | Tailnet |
| `3479` | Coord API | Loopback |
| `8443` | Voiso Webhook | Public (Funnel) |
| `18789` | OpenClaw Gateway | Loopback |
| `18800` | Browser CDP (openclaw) | Loopback |
| `18801` | Browser CDP (agent-ops) | Loopback |
| `18802` | Browser CDP (agent-dev) | Loopback |
| `18803` | Browser CDP (agent-scout) | Loopback |
| `18900` | Brain Dashboard | Loopback |

## Service Recovery

### Full Recovery Sequence

If everything is down:

```bash
# 1. Start the gateway
openclaw gateway start

# 2. Restore pm2 processes
pm2 resurrect

# 3. Verify all services
pm2 list
openclaw gateway status
tailscale serve status
```

### Individual Service Recovery

```bash
# Dashboard showing "WS OFFLINE"
pm2 restart brain-dashboard

# Voiso webhooks not arriving
pm2 restart voiso-webhook-relay

# Coordination tasks stuck
pm2 restart coord-api

# Gateway unresponsive
systemctl --user restart openclaw-gateway
```
