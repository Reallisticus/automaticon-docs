# Tailscale Network

AUTOMATICON uses Tailscale to create a zero-trust mesh network. All management traffic flows through Tailscale — nothing is exposed on the public internet except the Voiso webhook funnel.

## Network Architecture

```
┌─────────────────────────────────────────────┐
│  Tailscale Mesh (tailnet)                   │
│                                             │
│  fair-marmot (100.72.82.59)                 │
│  ├── :443  → Gateway (18789)   [tailnet]    │
│  ├── :18901 → Dashboard (18900) [tailnet]   │
│  ├── :3001  → Templates         [tailnet]   │
│  ├── :3003  → Coord Collector   [tailnet]   │
│  └── :8443  → Voiso Relay (8443) [PUBLIC]   │
│                                             │
│  Enki's devices ──── SSH, Dashboard, API    │
└─────────────────────────────────────────────┘
```

## Serve Configuration

Tailscale Serve exposes internal services with automatic HTTPS and TLS certificates:

| External Port | Internal Target | Access | Purpose |
|---|---|---|---|
| `:443` | `127.0.0.1:18789` | Tailnet only | OpenClaw Gateway |
| `:18901` | `127.0.0.1:18900` | Tailnet only | Brain Dashboard |
| `:3001` | `127.0.0.1:3001` | Tailnet only | Templates service |
| `:3003` | `127.0.0.1:3003` | Tailnet only | Coord Collector |
| `:8443` | `127.0.0.1:8443` | **Public** (Funnel) | Voiso Webhook Relay |

### Port Isolation

| Port | Type | Visibility |
|---|---|---|
| `:443` | Tailscale Serve | Tailnet members only |
| `:8443` | Tailscale Funnel | Public internet |

This isolation ensures:
- The gateway and dashboard are **never** accessible from the public internet
- Only the webhook relay receives external traffic
- All tailnet traffic gets automatic TLS encryption

## Managing Serve Config

### Check Current Configuration

```bash
tailscale serve status
```

### Gateway Configuration

The gateway's Tailscale integration is configured in `openclaw.json`:

```json
{
  "gateway": {
    "port": 18789,
    "mode": "local",
    "bind": "loopback",
    "tailscale": {
      "mode": "serve",
      "resetOnExit": false
    }
  }
}
```

::: danger Critical Warning
**`resetOnExit` must be `false`**. The gateway's `disableTailscaleServe` function runs `tailscale serve reset`, which **wipes ALL serve configurations** — including the Voiso webhook funnel and dashboard. Setting this to `true` would take down all exposed services on gateway restart.
:::

## Dashboard URL

The dashboard is accessible at:

```
https://fair-marmot.tail4bd78a.ts.net:18901
```

This URL is only resolvable within the Tailscale network.

## Funnel (Public Access)

Tailscale Funnel allows specific ports to be accessible from the public internet. Only port `:8443` uses Funnel:

```
Public URL: https://fair-marmot.tail4bd78a.ts.net:8443
└── Routes to: 127.0.0.1:8443 (voiso-webhook-relay)
```

### Funnel Security

Even though the Funnel is public, the webhook relay has 7 additional security layers (see [Security](/infrastructure/security)).

## Troubleshooting

### Serve Status Shows Empty

```bash
# Check if Tailscale is running
tailscale status

# Re-check serve config
tailscale serve status
```

### Service Not Accessible

1. Verify the internal service is running: `pm2 list` or `ss -lntup`
2. Check Tailscale serve is configured: `tailscale serve status`
3. Ensure you're on the tailnet: `tailscale status`

### After Server Reboot

Tailscale serve configs persist across reboots. Verify with:

```bash
tailscale serve status
```

::: warning
Never run `tailscale serve reset` unless you intend to wipe **all** serve and funnel configurations. This is a destructive operation.
:::
