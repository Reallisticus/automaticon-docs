# Integration Overview

AUTOMATICON integrates with multiple external services for communication, CRM, telephony, and email.

## Integration Status

| Integration | Status | Purpose | Access Method |
|---|---|---|---|
| [Telegram](/integrations/telegram) | ✅ Active | Agent communication (AUTOMATICON group) | Bot API (7 bots) |
| [Slack](/integrations/slack) | ✅ Active | Client operations (command-room) | Socket Mode + Web API |
| [WhatsApp](/integrations/whatsapp) | ✅ Active | Client messaging (Conversion + Retention) | Device-linked sessions |
| [Voiso](/integrations/voiso) | ✅ Active | Call center event processing | Webhook relay |
| [Dynamics 365 CRM](/integrations/crm) | ✅ Active | Client database (28,586 records) | Web API + Playwright ADFS |
| [Zoho Mail](/integrations/zoho) | ✅ Active | Business email (wealthgrowth.net) | Admin panel (browser) |

## Architecture

```
External Services                 AUTOMATICON                    Internal
─────────────────                 ──────────                     ────────
                                  
Telegram ──────── Bot API ──────→ Gateway ─────→ Agents
Slack ─────────── Socket Mode ──→ Gateway ─────→ Agents
WhatsApp ──────── Device Link ──→ Gateway ─────→ Relay Agents
Voiso ─────────── Webhook ──────→ Relay ───────→ Slack
CRM (D365) ←───── Web API ──────← Export Cron ─→ SQLite DB
Zoho Mail ←────── Browser ──────← Agents
```

## Key Data Flows

### Client Operations (Slack ↔ WhatsApp)

```
Employee posts in #c-wa-reqs
  → Agent looks up client TPID in SQLite DB
  → Agent sends WhatsApp message to client
  → Agent reacts ✅ on Slack
```

### Call Center Events (Voiso → Slack)

```
Call event occurs in Voiso
  → Webhook POST to :8443
  → Relay looks up client in DB
  → Formatted message posted to #command-room
```

### CRM Data Sync

```
Every 4 hours (08:00, 12:00, 16:00, 20:00 UTC)
  → crm-export.js authenticates via ADFS
  → Fetches all records via Web API
  → Updates SQLite DB (28,586 records)
  → Preserves real phone numbers (avoids masked values)
```

## Credential Locations

| Service | Credential File | Permissions |
|---|---|---|
| Voiso Admin | `vps/security/voiso-creds.md` | `600` |
| Voiso Webhook | `vps/security/voiso-webhook-creds.md` | `600` |
| Zoho Mail | `vps/security/zoho-mail-creds.md` | `600` |
| CRM (D365) | `vps/security/` (claw@tradingcrm.com) | `600` |

::: warning
Never store credentials in chat logs or documentation. Always reference the file location, not the actual secrets.
:::
