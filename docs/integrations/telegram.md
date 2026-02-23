# Telegram

Telegram is the primary communication channel for the AUTOMATICON agent team. All agents interact through a shared group, with message routing based on mention patterns.

## AUTOMATICON Group

| Property | Value |
|---|---|
| **Group Name** | AUTOMATICON |
| **Group ID** | `-1003894925613` |
| **Members** | 7 bots + human operators |
| **Message Policy** | `requireMention: true` |

```json
{
  "channels": {
    "telegram": {
      "groups": {
        "-1003894925613": {
          "requireMention": true
        }
      }
    }
  }
}
```

## Bot Registry

| Agent | Bot Username | Account ID | DM Policy |
|---|---|---|---|
| Claw 🦀 | `@claw_main_bot` | `default` | `pairing` |
| Oppa ⚙️ | `@enki_ops_bot` | `ops` | `allowlist` |
| Davvy 🔧 | `@enki_dev_bot` | `dev` | `allowlist` |
| Scout 🔍 | `@enki_scout_bot` | `scout` | `allowlist` |
| Monty 📊 | `@Monty_bot` | `monitor` | `allowlist` |
| Uxcho 🎨 | `@Uxcho_bot` | `ux` | `allowlist` |
| Valdo ✓ | `@Valdo_bot` | `validator` | `allowlist` |
| Dash 📊 | `@enki_dash_bot` | `dash` | `allowlist` |

### DM Access Control

All bots except the main bot restrict DMs to a specific allowlist:

```json
{
  "ops": {
    "dmPolicy": "allowlist",
    "allowFrom": ["7360545915"],
    "groupPolicy": "allowlist"
  }
}
```

`7360545915` is Enki's Telegram user ID — the only human authorized for direct bot communication.

## Mention Patterns

Each agent has configurable patterns that determine which messages it responds to:

### Main Agent (Claw)

```json
"mentionPatterns": ["@Claw", "@JackBowerBot", "@claw", "Claw", ".+"]
```

The `.+` catch-all ensures Claw responds to any unrouted message, but **behavioral suppression** prevents responses when another agent is explicitly mentioned.

### Specialist Agents

```json
// Davvy
"mentionPatterns": ["@davvy", "@Davvy", "@davy", "@Davy", "@enki_dev_bot", "Davvy", "Davy"]

// Oppa
"mentionPatterns": ["@oppa", "@Oppa", "@enki_ops_bot", "Oppa"]

// Scout
"mentionPatterns": ["@scout", "@Scout", "@enki_scout_bot", "Scout"]
```

### Routing Examples

```
"@Davvy can you review this PR?"
→ Davvy responds (matched @davvy/@Davvy)
→ Claw suppressed (specialist was addressed)

"What's the status of the server?"
→ Claw responds (.+ catch-all, no specialist mentioned)

"@Monty show system health"
→ Monty responds (matched @Monty/@enki_monitor_bot)
→ Claw suppressed
```

## Group Privacy

::: warning Required Setting
All bots must have **Group Privacy disabled** in BotFather to see group messages.
:::

To disable Group Privacy:

```
1. Open BotFather in Telegram
2. /mybots
3. Select the bot (e.g., @Uxcho_bot)
4. Bot Settings
5. Group Privacy
6. Turn off
```

If Group Privacy is ON, the bot only sees:
- Messages that directly `@mention` it
- Replies to its own messages
- Commands (messages starting with `/`)

With Group Privacy OFF, the bot sees all group messages and can check mention patterns.

## Custom Commands

```json
{
  "customCommands": [
    { "command": "coord", "description": "Coordination system — queue, status, tasks" },
    { "command": "agents", "description": "List all agents and their status" },
    { "command": "cost", "description": "Cost analysis and token usage" }
  ]
}
```

These commands appear in Telegram's command menu when typing `/`.

## Stream Mode

```json
{
  "streamMode": "partial"
}
```

All accounts use `partial` stream mode, which sends incremental message updates as the agent generates its response, providing a typing-in-real-time experience.

## Group Access Control

```json
{
  "groupPolicy": "allowlist",
  "groupAllowFrom": ["7360545915"]
}
```

Only messages from Enki's Telegram account are processed in group chats. Messages from other group members are ignored by the bots.

## Configuration

Each bot has its own Telegram account in `openclaw.json`:

```json
{
  "channels": {
    "telegram": {
      "accounts": {
        "ops": {
          "dmPolicy": "allowlist",
          "botToken": "<bot-token>",
          "allowFrom": ["7360545915"],
          "groupPolicy": "allowlist",
          "streamMode": "partial"
        }
      }
    }
  }
}
```

| Field | Description |
|---|---|
| `botToken` | Telegram Bot API token (from BotFather) |
| `dmPolicy` | DM handling: `pairing` or `allowlist` |
| `allowFrom` | Array of Telegram user IDs allowed to DM |
| `groupPolicy` | Group message handling: `allowlist` |
| `streamMode` | Response streaming: `partial` |
