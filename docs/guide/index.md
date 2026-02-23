# What is AUTOMATICON?

AUTOMATICON is a multi-agent AI command center that orchestrates specialized agents to manage infrastructure, write code, conduct research, monitor systems, and handle day-to-day operations — all from a unified dashboard.

Built on [OpenClaw](https://openclaw.dev), AUTOMATICON runs on a dedicated 64-core server and coordinates **7 active agents** across **82 available models** from **4 providers**. Each agent has its own identity, workspace, toolset, and communication style.

## The Agent Roster

| Agent | Role | Model | What They Do |
|-------|------|-------|--------------|
| **Claw** 🦀 | Main Coordinator | `claude-opus-4-6` | Task orchestration, decision-making, user-facing communication |
| **Oppa** ⚙️ | Operations | `claude-sonnet-4-5` | Infrastructure, services, system administration, deployments |
| **Davvy** 🔧 | Developer | `claude-opus-4-6` | Code, projects, technical builds, feature implementation |
| **Scout** 🔍 | Research | `claude-opus-4-6` | Documentation, research, knowledge gathering, analysis |
| **Monty** 📊 | Monitoring | `claude-sonnet-4-5` | Health checks, alerts, system telemetry, anomaly detection |
| **Uxcho** 🎯 | Utility | `claude-sonnet-4-5` | Task assistance, utility operations, ad-hoc automation |
| **Valdo** ✓ | Validation | `claude-sonnet-4-5` | QA, verification, compliance checks, testing |

::: tip Additional Agents
The system also includes relay agents for channel isolation, specialized agents like **Archi** (architecture), **Koda** (code generation), **Nexus** (integration), **Sentinel** (security), and **Patcher** (maintenance). New agents can be [created on the fly](/dashboard/creating-agents) from the Brain dashboard.
:::

## Key Capabilities

### 🧠 Intelligent Orchestration
Agents communicate through a shared coordination system with task queues, atomic claims, priority escalation, and watchdog monitoring. Claw delegates work, agents claim tasks, and results flow back automatically.

### 🖥️ Brain Dashboard
A real-time 3D visualization of the entire agent network. Click any agent node to manage it — switch models, edit files, send messages, or open a terminal. [Learn more →](/dashboard/)

### 🔗 Deep Integrations
- **Communication**: Telegram, Slack, WhatsApp
- **Business**: Voiso call center, Dynamics 365 CRM, Zoho Mail
- **Infrastructure**: Tailscale mesh network, systemd services, webhook relay

### 🔧 Full-Stack Tooling
Every agent has access to browser automation, shell execution, web search, file management, and long-term memory. Tools are policy-controlled per agent.

### 📊 Observability
Live telemetry, cost tracking, token usage, session monitoring, and budget alerts — all surfaced through the dashboard with configurable thresholds.

### 🔒 Security Model
Zero-trust network via Tailscale. No public exposure except a single webhook endpoint protected by 7 security layers (TLS, path validation, bearer tokens, secret keys, timestamp freshness, rate limiting).

## Architecture at a Glance

```
User ─── Telegram/Slack ──→ OpenClaw Gateway ──→ Agent Sessions ──→ Tools
                                   │
                            Brain Dashboard ←── WebSocket ──→ Real-time Updates
                                   │
                          Coordination Engine ──→ Task Queue ──→ Agent Claims
```

Messages arrive through channels (Telegram, Slack), route through the OpenClaw Gateway to the appropriate agent session, and agents use tools to complete their work. The Brain Dashboard provides full visibility and control.

[Read the full architecture →](/guide/architecture)

## Who Is This For?

AUTOMATICON is designed for teams running multi-agent AI systems that need:

- **Visibility** — See what every agent is doing in real time
- **Control** — Switch models, edit configs, and manage agents from one place
- **Coordination** — Prevent conflicts when multiple agents work on shared resources
- **Reliability** — Watchdogs, alerts, and automatic recovery
- **Extensibility** — Add new agents, models, and integrations without downtime

## Next Steps

- [Architecture](/guide/architecture) — Understand the system components
- [Quick Start](/guide/quickstart) — Get hands-on in 5 minutes
- [Dashboard Overview](/dashboard/) — Explore the Brain dashboard
