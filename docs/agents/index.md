# Agent Roster

AUTOMATICON is powered by a team of specialized AI agents, each with a distinct role, model, and set of capabilities.

## Active Agents

| Agent | ID | Emoji | Model | Role | Can Spawn |
|---|---|---|---|---|---|
| **Claw** | `main` | 🦀 | `claude-opus-4-6` | Orchestrator — task routing, coordination, user-facing | `ops`, `dev`, `scout` (+ all via `*`) |
| **Oppa** | `ops` | ⚙️ | `claude-sonnet-4-5` | Infrastructure — services, system admin, DevOps | `scout`, `dev`, `dash` |
| **Davvy** | `dev` | 🔧 | `claude-opus-4-6` | Engineering — code, projects, technical builds | `scout`, `ops`, `archi`, `koda`, `nexus`, `sentinel`, `patcher` |
| **Scout** | `scout` | 🔍 | `claude-opus-4-6` | Research — documentation, knowledge, analysis | `ops`, `dev` |
| **Monty** | `monitor` | 📊 | `claude-sonnet-4-5` | Monitoring — alerts, health checks, enforcement | None |
| **Uxcho** | `ux` | 🎨 | `claude-sonnet-4-5` | UX/Utility — design tasks, UI assistance | None |
| **Valdo** | `validator` | ✓ | `claude-sonnet-4-5` | Validation — QA, verification, testing | None |
| **Dash** | `dash` | 📊 | `claude-opus-4-6` | Dashboard — UI development, data visualization | `dev`, `ops`, `scout` |

### Specialist Sub-Agents

These agents are spawned on-demand by Davvy for engineering tasks:

| Agent | ID | Emoji | Role |
|---|---|---|---|
| **Archi** | `archi` | 📐 | Architecture planning |
| **Koda** | `koda` | 💻 | Code implementation |
| **Nexus** | `nexus` | ⚡ | Integration work |
| **Sentinel** | `sentinel` | 🛡️ | Security review |
| **Patcher** | `patcher` | 🔩 | Patch/fix application |

### Relay Agents

Internal agents that handle message routing (not user-facing):

| Agent | ID | Purpose |
|---|---|---|
| Relay | `relay` | WhatsApp default account relay |
| Relay2 | `relay2` | WhatsApp group2 account relay |
| Operator | `operator` | Slack ↔ WhatsApp operator |

## Communication

All agents communicate through the **AUTOMATICON** Telegram group.

| Property | Value |
|---|---|
| Group Name | AUTOMATICON |
| Group ID | `-1003894925613` |
| Protocol | Telegram Bot API |
| Message Routing | Mention-based (`@bot_username` or name) |

### Telegram Bots

| Agent | Bot Username |
|---|---|
| Claw | `@claw_main_bot` |
| Oppa | `@enki_ops_bot` |
| Davvy | `@enki_dev_bot` |
| Scout | `@enki_scout_bot` |
| Monty | `@Monty_bot` |
| Uxcho | `@Uxcho_bot` |
| Valdo | `@Valdo_bot` |
| Dash | `@enki_dash_bot` |

## Agent Hierarchy

```
Enki (Human Operator)
  └── Claw 🦀 (Main Orchestrator)
        ├── Oppa ⚙️ (Infrastructure)
        │     └── Scout 🔍, Davvy 🔧, Dash 📊
        ├── Davvy 🔧 (Engineering)
        │     └── Archi 📐, Koda 💻, Nexus ⚡, Sentinel 🛡️, Patcher 🔩
        ├── Scout 🔍 (Research)
        │     └── Oppa ⚙️, Davvy 🔧
        ├── Dash 📊 (Dashboard)
        │     └── Davvy 🔧, Oppa ⚙️, Scout 🔍
        ├── Monty 📊 (Monitoring — leaf)
        ├── Uxcho 🎨 (UX — leaf)
        └── Valdo ✓ (Validation — leaf)
```

::: tip
Leaf agents (Monty, Uxcho, Valdo) cannot spawn sub-agents. They execute tasks directly.
:::
