# Server Overview

AUTOMATICON runs on a dedicated VPS, provisioned for high-concurrency multi-agent workloads.

## Server Specifications

| Property | Value |
|---|---|
| **Provider** | Cherry Servers |
| **CPU** | 64 cores |
| **RAM** | 62 GB |
| **OS** | Ubuntu 24.04 LTS |
| **Kernel** | Linux 6.14.0-37-generic (x64) |
| **Hostname** | `fair-marmot` |
| **User** | `openclaw` |
| **Node.js** | v22.22.0 |
| **Shell** | bash |

## Network

| Property | Value |
|---|---|
| **Public IP** | `84.32.70.10` |
| **Tailscale IP** | `100.72.82.59` |
| **Public Ports** | None except `:8443` (Voiso webhook funnel) |
| **Internal Gateway** | `127.0.0.1:18789` |

::: warning
Nothing is exposed on the public IP. All management access is through Tailscale only.
:::

## Migration History

| Date | Event |
|---|---|
| **Feb 4, 2026** | AUTOMATICON born (on Enki's laptop, WSL) |
| **Feb 6, 2026** | Migrated to dedicated Cherry Servers VPS |

The migration preserved:
- All configuration and workspaces
- Session history
- Cron jobs
- WhatsApp sessions (re-linked after migration — device-bound)

## Directory Layout

```
/home/openclaw/
├── .openclaw/
│   ├── openclaw.json          # Main configuration
│   ├── workspace/             # Shared workspace
│   ├── workspace-ops/         # Oppa's workspace
│   ├── workspace-dev/         # Davvy's workspace
│   ├── workspace-scout/       # Scout's workspace
│   ├── workspace-monitor/     # Monty's workspace
│   ├── workspace-ux/          # Uxcho's workspace
│   ├── workspace-validator/   # Valdo's workspace
│   ├── workspace-dash/        # Dash's workspace
│   ├── workspace-relay/       # WhatsApp relay
│   ├── workspace-group2/      # WhatsApp group2 relay
│   ├── workspace-operator/    # Slack operator
│   ├── agents/                # Agent-private directories
│   │   ├── main/
│   │   ├── ops/
│   │   ├── dev/
│   │   ├── scout/
│   │   └── ...
│   └── extensions/            # OpenClaw extensions
└── .cache/
    └── ms-playwright/         # Playwright browsers
        └── chromium-1208/
```

## System Requirements

| Component | Minimum | Current |
|---|---|---|
| Node.js | v22+ | v22.22.0 |
| Python | 3.12+ | 3.12 |
| pnpm | 9+ | Latest |
| Tailscale | Latest | Latest |
| Disk Space | 20 GB | Available |
| RAM | 16 GB | 62 GB |

## Health Checks

```bash
# System overview
uname -a; uptime; df -h; free -m

# OpenClaw gateway
openclaw gateway status

# Services
pm2 list

# Network Ports
ss -lntup

# Tailscale
tailscale status
```
