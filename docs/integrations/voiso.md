# Voiso Call Center

Voiso is the telephony platform used by VireoSolutions. AUTOMATICON receives real-time call events via webhooks and enriches them with client data before posting to Slack.

## Architecture

```
Voiso Cloud
  │
  │ POST /voiso/webhook
  ▼
Tailscale Funnel (:8443)
  │
  ▼
voiso-webhook-relay (Node.js)
  ├── Validate (7 security layers)
  ├── Look up client (SQLite DB, 35k records)
  ├── Format message
  └── POST to Slack #command-room
```

## Webhook Relay

### Service Details

| Property | Value |
|---|---|
| **Service** | `voiso-webhook-relay` (pm2) |
| **Port** | `8443` |
| **External URL** | `https://fair-marmot.tail4bd78a.ts.net:8443` |
| **Endpoint** | `POST /voiso/webhook` |
| **Dependencies** | Zero npm deps (Node.js built-in modules only, ES modules) |
| **Code Location** | `automation/voiso/webhook-relay/` |

### Source Files

```
automation/voiso/webhook-relay/
├── server.js           # Main HTTP server
├── lib/
│   ├── db.js           # SQLite client DB queries
│   └── formatter.js    # Slack message formatting
└── SPEC.md             # Webhook specification
```

### All Subscribed Events

The relay subscribes to all Voiso call events, including:
- `call.started` — Inbound/outbound call initiated
- `call.answered` — Agent picked up
- `call.completed` — Call ended (with duration, recording)
- `call.missed` — Call not answered
- `call.transferred` — Call transferred between agents

## Security Layers

The webhook relay implements 7 layers of security:

| Layer | Check | Failure Response |
|---|---|---|
| 1 | **Tailscale Funnel TLS** | Connection refused |
| 2 | **Path validation** (`/voiso/webhook` only) | `404 Not Found` |
| 3 | **Method validation** (POST only) | `405 Method Not Allowed` |
| 4 | **Bearer token** (64-char hex in `Authorization` header) | `401 Unauthorized` |
| 5 | **Secret key** in JSON payload body | `403 Forbidden` |
| 6 | **Timestamp freshness** (±5 minutes) | `403 Forbidden` |
| 7 | **Rate limiting** (60 req/min per IP) | `429 Too Many Requests` |

## Client Database Lookup

When a call event arrives, the relay extracts the phone number and queries the local SQLite database:

```sql
SELECT * FROM clients
WHERE "Phone 1: Phone" = ? OR "Flat Phone" = ?
```

The database contains **35,000+ client records** exported from Dynamics 365 CRM every 4 hours.

### Lookup Result

If a match is found, the Slack message includes:
- Client name
- TPID (Main TP Account)
- Account status
- Owner (assigned agent)
- Retention/Conversion owner

## Slack Output

Events are posted to **#command-room** (`C0AD054NZ47`):

```
📞 Inbound Call — +44 7XXX XXXXXX
├── Client: John Smith (TPID: 123456)
├── Agent: Antonio Rossi
├── Duration: 3m 42s
└── Status: Completed
```

## Management

```bash
# Check service status
pm2 list | grep voiso

# View logs
pm2 logs voiso-webhook-relay

# Restart
pm2 restart voiso-webhook-relay

# Test endpoint
curl -X POST https://fair-marmot.tail4bd78a.ts.net:8443/voiso/webhook \
  -H 'Authorization: Bearer <token>' \
  -H 'Content-Type: application/json' \
  -d '{"secret_key": "<key>", "event": "test"}'
```

## Voiso Admin Panel

| Resource | URL |
|---|---|
| Call Suppression | `https://vireo.voiso.com/call_suppression/suppressed_numbers` |
| Caller ID Groups | `https://vireo.voiso.com/caller_id_groups` |
| Campaigns | `https://vireo.voiso.com/campaigns` |
| Users | `https://vireo.voiso.com/users` |
| Queues | `https://vireo.voiso.com/queues` |
| Numbers | `https://vireo.voiso.com/numbers/my` |

Credentials are stored in `vps/security/voiso-creds.md`.

## Related Documentation

| Document | Location |
|---|---|
| Webhook specification | `automation/voiso/webhook-relay/SPEC.md` |
| Webhook security research | `automation/voiso/WEBHOOK-RESEARCH.md` |
| Users reference | `automation/voiso/USERS.md` |
| CRM analysis | `automation/voiso/CRM-ANALYSIS.md` |
| Voiso operations skill | `skills/voiso-ops/` |
