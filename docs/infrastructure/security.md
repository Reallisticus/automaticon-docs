# Security Model

AUTOMATICON employs a defense-in-depth approach with zero-trust networking, strict access controls, and multi-layer webhook security.

## Network Security

### SSH Access

| Property | Value |
|---|---|
| Protocol | SSH (port 22) |
| Public Access | **Blocked** — port 22 closed to public IP |
| Access Method | Tailscale only (`100.72.82.59`) |
| Authentication | SSH keys (password auth disabled) |

```bash
# Connect via Tailscale
ssh openclaw@100.72.82.59

# Verify public port is closed
nmap -p 22 84.32.70.10  # Should show filtered/closed
```

### No Public Ports

The server exposes **zero ports** on its public IP (`84.32.70.10`), with one exception:

| Port | Status | Reason |
|---|---|---|
| `22` | Closed | SSH via Tailscale only |
| `80` | Closed | No HTTP |
| `443` | Closed | Gateway via Tailscale Serve only |
| `8443` | **Open** (Funnel) | Voiso webhook relay — public endpoint required |

All other traffic routes through the Tailscale mesh network.

## Voiso Webhook Security

The webhook relay at `:8443` is the only public-facing service. It implements **7 layers of security**:

### Layer 1: Tailscale Funnel TLS

All traffic is encrypted with automatic TLS certificates managed by Tailscale. No self-signed certs or manual renewal.

### Layer 2: Path Validation

Only the exact webhook path is accepted:

```
POST /voiso/webhook  ← Accepted
GET  /voiso/webhook  ← Rejected (wrong method)
POST /anything-else  ← Rejected (404)
```

### Layer 3: Method Validation

Only `POST` requests are accepted. All other HTTP methods return `405 Method Not Allowed`.

### Layer 4: Bearer Token Authentication

Every request must include a 64-character hex bearer token:

```http
Authorization: Bearer <64-char-hex-token>
```

The token is stored in `vps/security/voiso-webhook-creds.md` with `600` permissions.

### Layer 5: Secret Key in Payload

The webhook payload includes a secret key that is validated server-side:

```json
{
  "secret_key": "<configured-secret>",
  "event": "call.completed",
  "data": { ... }
}
```

### Layer 6: Timestamp Freshness

The server validates that the event timestamp is within **±5 minutes** of the current time. Replay attacks with old payloads are rejected.

### Layer 7: Rate Limiting

```
60 requests per minute per IP
```

Exceeding the limit returns `429 Too Many Requests`.

## File Permissions

### Secrets

All sensitive files use restrictive permissions:

```bash
# Secret files
chmod 600 vps/security/*

# SSH keys
chmod 600 ~/.ssh/id_*
chmod 700 ~/.ssh/
```

### Key Locations

| File | Content | Permissions |
|---|---|---|
| `vps/security/voiso-webhook-creds.md` | Webhook bearer token + secret key | `600` |
| `vps/security/voiso-creds.md` | Voiso admin credentials | `600` |
| `vps/security/zoho-mail-creds.md` | Zoho Mail admin password | `600` |
| `~/.ssh/id_*` | SSH private keys | `600` |

## WhatsApp DM Isolation

### The Problem

A client once saw internal system messages due to an open DM policy.

### The Solution

All WhatsApp relay agents output **ONLY `NO_REPLY`** — they never generate conversational responses to unknown numbers:

```json
{
  "channels": {
    "whatsapp": {
      "dmPolicy": "pairing",
      "accounts": {
        "default": {
          "dmPolicy": "allowlist",
          "allowFrom": ["+447514124891", "+447572394161"]
        },
        "group2": {
          "dmPolicy": "allowlist",
          "allowFrom": ["*"]
        }
      }
    }
  }
}
```

| Account | Policy | Effect |
|---|---|---|
| `default` | Allowlist (2 numbers) | Only Enki's phones can DM |
| `group2` | Allowlist (`*`) | Accepts all DMs but relay agents only output `NO_REPLY` |

### Design Principle

> Strict isolation prevents data leakage to unknown numbers. More setup per WhatsApp surface, but bulletproof privacy.

## Gateway Authentication

The gateway itself requires authentication:

```json
{
  "gateway": {
    "auth": {
      "mode": "token",
      "token": "<48-char-hex>",
      "allowTailscale": true
    },
    "trustedProxies": ["127.0.0.1", "::1"]
  }
}
```

- Token-based auth for API access
- Tailscale peers are trusted
- Only loopback addresses are trusted proxies

## Coordination API Security

The coordination API at `:3479` binds to loopback only:

```python
uvicorn.run(app, host="127.0.0.1", port=3479)
```

Optional bearer token authentication:

```bash
export COORD_API_SECRET="<your-secret>"
```

Rate limited at **60 requests per minute** per IP.

## Security Checklist

- [x] SSH via Tailscale only (port 22 closed to public)
- [x] No public ports except Voiso webhook (:8443)
- [x] All secrets stored with `chmod 600`
- [x] WhatsApp DM isolation (NO_REPLY-only relay agents)
- [x] Gateway token authentication
- [x] 7-layer webhook security
- [x] Rate limiting on all APIs
- [x] Tailscale auto-TLS on all endpoints
- [x] Password authentication disabled for SSH
