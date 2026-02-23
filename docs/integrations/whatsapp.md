# WhatsApp

AUTOMATICON uses WhatsApp for client-facing messaging through two separate accounts serving different business functions.

## Accounts

| Account | ID | Purpose | DM Policy | Direction |
|---|---|---|---|---|
| **Default** | `default` | Conversion | Allowlist (2 numbers) | One-way outbound |
| **Group2** | `group2` | Retention | Allowlist (`*`) | Two-way DM threads |

### Default Account (Conversion)

Used for one-way outbound messages to conversion clients:

```json
{
  "default": {
    "dmPolicy": "allowlist",
    "allowFrom": ["+447514124891", "+447572394161"],
    "groupPolicy": "allowlist",
    "debounceMs": 0
  }
}
```

- Only Enki's two phone numbers can initiate DMs
- Conversion requests come from Slack `#c-wa-reqs`
- Messages are sent, but replies are not monitored

### Group2 Account (Retention)

Used for two-way conversations with retention clients:

```json
{
  "group2": {
    "dmPolicy": "allowlist",
    "allowFrom": ["*"],
    "groupPolicy": "allowlist",
    "debounceMs": 0
  }
}
```

- Accepts DMs from any number
- Retention requests come from Slack `#ret2` / `#whatsapp-reqs`
- Two-way DM threads enable ongoing client conversations

## DM Isolation

::: danger Critical Security Rule
All WhatsApp relay agents output **ONLY `NO_REPLY`**. They never generate conversational responses to client messages.
:::

This rule was established after a client saw internal system messages due to an open DM policy. The isolation ensures:

- No internal data leaks through WhatsApp
- Unknown numbers never receive automated responses
- All client communication is human-initiated via Slack

### Relay Agent Behavior

| Agent | Workspace | Behavior |
|---|---|---|
| `relay` | `workspace-relay` | Default account — outputs only `NO_REPLY` |
| `relay2` | `workspace-group2` | Group2 account — outputs only `NO_REPLY` |

## Device-Bound Sessions

WhatsApp sessions are **device-bound** — they are tied to the specific device/server they were linked on.

### Linking a New Session

```bash
# Default account
openclaw channels login --channel whatsapp --account default

# Group2 account
openclaw channels login --channel whatsapp --account group2
```

This generates a QR code that must be scanned with the WhatsApp mobile app.

### After Migration

When the server was migrated from Enki's laptop to the VPS (Feb 6, 2026), WhatsApp sessions had to be re-linked because they are device-bound. The process:

1. Run the login command on the new server
2. Scan the QR code with the WhatsApp mobile app
3. Wait for session establishment (10–30 seconds)

### After Gateway Restart

WhatsApp sessions automatically reconnect after a gateway restart. Allow 10–30 seconds for reconnection.

## Channel Status

Check the status of all WhatsApp connections:

```bash
openclaw channels status --probe
```

## Configuration

```json
{
  "channels": {
    "whatsapp": {
      "dmPolicy": "pairing",
      "groupPolicy": "allowlist",
      "debounceMs": 0,
      "mediaMaxMb": 50,
      "accounts": {
        "default": { ... },
        "group2": { ... }
      }
    }
  }
}
```

| Field | Description |
|---|---|
| `dmPolicy` | Global DM policy (`pairing` requires phone number approval) |
| `groupPolicy` | Group message policy |
| `debounceMs` | Message debounce interval |
| `mediaMaxMb` | Maximum media file size (50 MB) |

## Agent Bindings

WhatsApp accounts are bound to specific agents via the `bindings` configuration:

```json
{
  "bindings": [
    {
      "agentId": "relay",
      "match": {
        "channel": "whatsapp",
        "peer": { "kind": "dm", "id": "+447514124891" }
      }
    },
    {
      "agentId": "relay",
      "match": {
        "channel": "whatsapp",
        "peer": { "kind": "dm", "id": "+447572394161" }
      }
    }
  ]
}
```

Enki's two phone numbers are bound to the `relay` agent for direct communication.
