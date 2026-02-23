# Slack Integration

Slack is the primary channel for operational workflows, connecting AUTOMATICON agents with the employee team for client messaging and coordination.

## Connection Details

| Property | Value |
|---|---|
| **Mode** | Socket Mode |
| **Bot Token** | `xoxb-...` (stored in `openclaw.json`) |
| **App Token** | `xapp-...` (stored in `openclaw.json`) |
| **User Token** | `xoxp-...` (with write access) |

## Channel Configuration

| Channel | Channel ID | `requireMention` | Purpose |
|---|---|---|---|
| `#c-wa-reqs` | `C0ADDH4ENKG` | `false` | Conversion WhatsApp requests |
| `#command-room` | `C0AD054NZ47` | `false` | Voiso events + operations |
| `C0AAADGNXSN` | — | default | General |
| `C0AA8C4S1L6` | — | default | General |

Channels with `requireMention: false` receive all messages without needing to `@mention` the bot.

## Operator System

The Slack ↔ WhatsApp operator system enables employees to message clients through WhatsApp.

### Conversion Flow (`#c-wa-reqs`)

```
1. Employee posts: TPID: <id> + message
2. Agent looks up client phone in SQLite DB
3. Agent sends WhatsApp message via default account
4. Agent reacts ✅ on original Slack message
```

### Retention Flow (`#ret2` / `#whatsapp-reqs`)

```
1. Employee posts: TPID: <id> + message
2. Agent looks up client phone
3. Agent sends WhatsApp message via group2 account
4. Two-way DM threads for ongoing conversation
```

### Workflow Markers

| Emoji | Meaning |
|---|---|
| 👀 | Agent is working on the request |
| ✅ | Request completed |

## Agent Name Mapping

Employees use **Wealth Vision (WV)** names, but the business operates as **WealthGrowth (WG)**. The operator maps between them:

### Retention Agents

| WV Name (Slack) | WG Name (Email) | Slack User ID | Status |
|---|---|---|---|
| Martin Nowak | Max Reindhart | `U09L8M0AM52` | ✅ Mapped |
| Anthony Lopez | Antonio Rossi | `U09K2NEU2RY` | ✅ Mapped |
| Tomasz Schneider | Tomaz Kurac | — | ❌ Missing Slack ID |

### Conversion Agents

| WV Name (Slack) | WG Name (Email) |
|---|---|
| Paul Levine | Jamie Olah |
| Daniel Andersson | Daniel Bjorn |
| Adam Kovacz | Victor Kovac |

### Fallback

If an agent mapping is missing or the owner can't be identified, notifications fall back to **Enki** (`U09D3EF8Y5C`).

## Error Handling

- Errors and edge cases are reported to Enki via Slack DM
- Missing TPID lookups return an error message to the requesting channel
- WhatsApp send failures are logged and reported

## Escalation Flow

When agents need human input:

1. Summary sent to Enki on Telegram
2. Includes: who's asking, what they want, agent's recommendation
3. Waits for response before replying on Slack
4. If urgent + no response in 30 min: acknowledge on Slack with "Let me get back to you shortly"

## Communication Style

| Aspect | Guideline |
|---|---|
| **Tone** | Direct, concise, action-oriented |
| **Length** | 1–3 sentences for routine items |
| **Threads** | Use for multi-message discussions |
| **@mentions** | Only when action required from specific person |
| **Emojis** | Minimal and functional (✅, 👀, 📱) |

## Related Documentation

| Document | Location |
|---|---|
| Operator guidelines | `automation/SLACK-OPERATOR.md` |
| Slack integration skill | `skills/slack-integration/` |
