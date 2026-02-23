# Workspace Structure

The shared workspace at `/home/openclaw/.openclaw/workspace/` is the central hub for all AUTOMATICON operations. All agents have read/write access to this directory.

## Full Directory Tree

```
/home/openclaw/.openclaw/workspace/
├── agents/                    # Agent-private directories (symlinked)
│   ├── main/                  # Claw's private dir
│   ├── ops/                   # Oppa's private dir
│   ├── dev/                   # Davvy's private dir
│   ├── scout/                 # Scout's private dir
│   ├── monitor/               # Monty's private dir
│   ├── ux/                    # Uxcho's private dir
│   └── validator/             # Valdo's private dir
│
├── automation/                # Integration scripts & services
│   ├── operator/              # Slack ↔ WhatsApp operator
│   │   ├── clients.db         # SQLite client DB (28,586 records)
│   │   └── lookup.sh          # Client lookup by TPID
│   ├── voiso/                 # Voiso call center integration
│   │   ├── webhook-relay/     # Webhook relay service
│   │   │   ├── server.js      # HTTP server (zero deps)
│   │   │   ├── lib/db.js      # SQLite queries
│   │   │   ├── lib/formatter.js # Slack message formatting
│   │   │   ├── crm-export.js  # CRM → SQLite export script
│   │   │   └── SPEC.md        # Webhook specification
│   │   ├── USERS.md           # Voiso users reference
│   │   ├── WEBHOOK-RESEARCH.md # Security research
│   │   └── CRM-ANALYSIS.md   # CRM integration analysis
│   └── SLACK-OPERATOR.md     # Operator workflow guidelines
│
├── coordination/              # Task queue & orchestration
│   ├── pycoord/               # Python coordination package
│   │   ├── api.py             # FastAPI REST endpoints
│   │   ├── queue.py           # Task queue logic
│   │   ├── locks.py           # Resource locking
│   │   ├── watchdog.py        # Task timeout monitoring
│   │   ├── metrics.py         # Performance metrics
│   │   ├── router.py          # Agent routing algorithm
│   │   └── ...                # Additional modules
│   ├── api-server.py          # uvicorn entry point
│   ├── coord                  # CLI tool (bash)
│   ├── services-registry.json # Service ownership map
│   ├── enforcement-report.json # Compliance reports
│   └── agent-limits.json      # Agent task limits
│
├── engineering/               # Projects & development
│   ├── dashboard/             # Brain Dashboard (SvelteKit)
│   │   ├── src/
│   │   │   ├── server/        # Express API routes
│   │   │   ├── lib/           # Svelte components
│   │   │   └── routes/        # SvelteKit pages
│   │   ├── package.json
│   │   └── dist/              # Build output
│   ├── automaticon-docs/      # This documentation site
│   │   ├── docs/              # VitePress markdown
│   │   └── .vitepress/        # VitePress config
│   ├── wg-brand/              # WealthGrowth branding assets
│   ├── documents/             # Xodo Sign templates
│   ├── zoho/                  # Zoho configuration
│   └── research/              # Technical research
│
├── shared-memory/             # Cross-agent coordination protocol
│   └── PROTOCOL.md           # Coordination law (MANDATORY)
│
├── skills/                    # Domain-specific playbooks
│   ├── automation/            # General automation recipes
│   ├── browser-automation/    # Playwright patterns
│   ├── client-db/             # SQLite lookup recipes
│   ├── coding/                # Code generation patterns
│   ├── crm-affiliates/        # CRM affiliate workflows
│   ├── crm-integration/       # D365 auth & API patterns
│   ├── database/              # Database operations
│   ├── devops/                # DevOps recipes
│   ├── image-processing/      # Image manipulation
│   ├── notion-publishing/     # Notion API integration
│   ├── secops/                # Security operations
│   ├── slack-integration/     # Slack automation
│   ├── sysadmin/              # System administration
│   ├── video-logo-removal/    # Video processing
│   ├── voiso-ops/             # Voiso admin operations
│   ├── whatsapp-ops/          # WhatsApp management
│   ├── zendesk/               # Zendesk integration
│   ├── zoho-mail/             # Zoho Mail admin
│   └── registry.json          # Skill registry index
│
├── tasks/                     # Task management
│   ├── todo.md                # Active todo list
│   └── lessons/               # Lessons learned archive
│
├── memory/                    # Daily operational logs
│   ├── 2026-02-04.md          # Daily log (birth day)
│   ├── 2026-02-05.md
│   ├── ...
│   └── 2026-02-23.md          # Current day
│
├── vps/                       # Server documentation & ops
│   ├── security/              # Credentials & security docs
│   │   ├── voiso-creds.md     # Voiso admin creds (600)
│   │   ├── voiso-webhook-creds.md # Webhook tokens (600)
│   │   └── zoho-mail-creds.md # Zoho admin creds (600)
│   └── mistakes/              # Incident writeups
│
├── personal/                  # Non-platform content
│
├── MEMORY.md                  # Distilled long-term knowledge
└── SOUL.md                    # Main agent personality & rules
```

## Directory Descriptions

### `automation/`

All integration scripts and services. Contains the Slack ↔ WhatsApp operator system, Voiso webhook relay, CRM export pipeline, and related documentation.

**Key files:**
- `operator/clients.db` — 28,586 client records (SQLite)
- `voiso/webhook-relay/server.js` — Zero-dependency webhook server
- `SLACK-OPERATOR.md` — Operator workflow guidelines

### `coordination/`

The multi-agent coordination system. Manages task queues, resource locks, watchdogs, promises, and approval gates.

**Key files:**
- `coord` — CLI tool for all coordination operations
- `api-server.py` — FastAPI REST API (port 3479)
- `services-registry.json` — Maps resources to owner agents

### `engineering/`

Active development projects. Contains the Brain Dashboard, documentation site, and other engineering work.

### `shared-memory/`

Cross-agent coordination protocol. The `PROTOCOL.md` file is **mandatory reading** for all agents — it defines the rules for resource access and task coordination.

### `skills/`

Reusable domain-specific playbooks. Each skill directory contains instructions, patterns, and scripts for a specific domain (CRM integration, browser automation, etc.).

### `tasks/`

Task management with active todos and a lessons-learned archive for post-mortems and improvement tracking.

### `memory/`

Daily operational logs. Each day gets a new markdown file with raw notes about tasks performed, decisions made, and problems solved. Stable knowledge is periodically distilled into `MEMORY.md`.

### `vps/`

Server-related documentation, security credentials (with `600` permissions), and incident writeups.

## File Ownership Conventions

| Pattern | Owner | Rule |
|---|---|---|
| `coordination/services-registry.json` | Shared | Check before modifying |
| `vps/security/*` | System | `chmod 600` always |
| `skills/*/` | Shared | Any agent can add/update |
| `memory/YYYY-MM-DD.md` | Daily author | One agent writes per day |
| `MEMORY.md` | Shared | Distilled by any agent |
| `tasks/todo.md` | Shared | All agents update |
