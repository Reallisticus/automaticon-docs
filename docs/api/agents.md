# Agent Management API

The Dashboard API provides full agent lifecycle management: configuration, file access, messaging, and AI-assisted editing.

**Base URL:** `http://localhost:18900`

## GET /api/agents/:id/config {#get-config}

Read an agent's configuration, including available models and workspace paths.

**Response:**

```json
{
  "id": "dev",
  "name": "Davvy 🔧",
  "model": "anthropic/claude-opus-4-6",
  "workspace": "/home/openclaw/.openclaw/workspace-dev",
  "workspaces": [
    "/home/openclaw/.openclaw/agents/dev",
    "/home/openclaw/.openclaw/workspace-dev"
  ],
  "groupChat": {
    "mentionPatterns": ["@davvy", "@Davvy", "@enki_dev_bot", "Davvy"]
  },
  "subagents": {
    "allowAgents": ["scout", "ops", "archi", "koda"]
  },
  "defaults": {
    "model": "default",
    "thinkingDefault": "high",
    "workspace": "/home/openclaw/.openclaw/workspace"
  },
  "availableModels": ["default", "anthropic/claude-opus-4-6", "..."],
  "groupedModels": [
    { "provider": "System", "models": ["default"] },
    { "provider": "Anthropic", "models": ["anthropic/claude-opus-4-6", "..."] }
  ],
  "thinkingLevels": ["off", "low", "medium", "high"]
}
```

## PATCH /api/agents/:id/config {#patch-config}

Update agent configuration. Triggers an automatic gateway restart.

**Patchable fields:** `model`, `thinking`, `canSpawn`, `mentionPatterns`, `workspace`

**Request:**

```json
{
  "model": "anthropic/claude-sonnet-4-5",
  "mentionPatterns": ["@davvy", "@Davvy", "Davvy"]
}
```

**Response:**

```json
{
  "ok": true,
  "agent": { "..." },
  "gatewayRestarting": true
}
```

::: info Atomic Write
Config updates use an atomic write pattern: write to a temp file, then rename. This prevents corruption if the process crashes mid-write.
:::

## GET /api/agents/:id/files {#get-files}

Browse agent files. Returns directory listings or file content.

**Query parameters:**

| Param | Type | Default | Description |
|---|---|---|---|
| `path` | string | `.` | Relative path to read |
| `workspace` | string | `agent` | `agent` (private) or `shared` |

**Directory response:**

```json
{
  "path": ".",
  "entries": [
    { "name": "SOUL.md", "type": "file", "size": 2048, "modified": "2026-02-23T..." },
    { "name": "memory", "type": "directory", "size": 0, "modified": "2026-02-23T..." }
  ]
}
```

**File response:**

```json
{
  "path": "SOUL.md",
  "content": "# Soul\n...",
  "size": 2048,
  "modified": "2026-02-23T...",
  "language": "markdown"
}
```

**Limits:**
- Maximum file size: **512 KB**
- Binary files are rejected (images, archives, databases, etc.)
- Skipped directories: `node_modules`, `.git`, `dist`, `__pycache__`, `.cache`

**Security:** Path traversal protection prevents reading outside the workspace root.

## PUT /api/agents/:id/files {#put-files}

Write content to a file in the agent's workspace.

**Request:**

```json
{
  "path": "notes/research.md",
  "content": "# Research Notes\n...",
  "workspace": "agent"
}
```

**Response:**

```json
{
  "ok": true,
  "path": "notes/research.md",
  "size": 256
}
```

**Protected paths:** Cannot write to `node_modules/` or `.git/` directories.

## POST /api/agents/:id/message {#post-message}

Send a message to an agent's session via the OpenClaw CLI.

**Request:**

```json
{
  "message": "What's the status of the dashboard?",
  "type": "chat"
}
```

| Type | Behavior |
|---|---|
| `chat` | Normal message |
| `poke` | Prefixed with `[Poke from dashboard]` |

**Response** (non-blocking):

```json
{
  "ok": true,
  "delivered": true,
  "sessionKey": "agent:dev:main"
}
```

Message delivery is best-effort — the API returns immediately.

## GET /api/agents/:id/history {#get-history}

Retrieve recent messages from an agent's session.

**Query parameters:**

| Param | Type | Default | Description |
|---|---|---|---|
| `limit` | number | `20` | Max messages (capped at 50) |
| `sessionKey` | string | `agent:<id>:main` | Session to query |

**Response:**

```json
{
  "sessionKey": "agent:dev:main",
  "messages": [
    {
      "role": "user",
      "content": "Deploy the dashboard...",
      "timestamp": "2026-02-23T...",
      "model": ""
    },
    {
      "role": "assistant",
      "content": "Building and deploying...",
      "timestamp": "2026-02-23T...",
      "model": "anthropic/claude-opus-4-6"
    }
  ]
}
```

Content is truncated to **500 characters** per message.

## GET /api/agents/:id/file-summary {#file-summary}

Generate a heuristic summary of a file (no AI model call — pattern-based extraction).

**Query:** `?path=SOUL.md`

**Response:**

```json
{
  "path": "SOUL.md",
  "summary": "• Soul — Agent Identity\n• Key sections: Personality, Workflow, Safety\n• Contains: 45 bullet points, 3 code blocks, 120 lines",
  "cached": false
}
```

Summaries are cached for **10 minutes**.

## POST /api/agents/:id/ai-edit {#ai-edit}

AI-assisted file editing. Sends the file content and an instruction to the model, returns a suggested edit.

**Request:**

```json
{
  "path": "SOUL.md",
  "content": "# Current file content...",
  "instruction": "Add a section about error handling"
}
```

**Response:**

```json
{
  "suggestion": "# Updated file content with error handling section...",
  "path": "SOUL.md"
}
```

Timeout: **60 seconds**. Max buffer: **2 MB**.

## PUT /api/agents/:id/files/restart {#put-files-restart}

Save a file and trigger a gateway restart in one operation.

**Request:** Same as PUT `/api/agents/:id/files`

**Response:**

```json
{
  "ok": true,
  "path": "SOUL.md",
  "size": 2048,
  "gatewayRestarting": true
}
```

Useful for saving config files that require a restart to take effect.

## POST /api/agents {#create-agent}

Create a new agent.

**Request:**

```json
{
  "id": "myagent",
  "model": "anthropic/claude-sonnet-4-5",
  "identity": {
    "name": "MyAgent 🤖",
    "emoji": "🤖"
  },
  "workspace": "~/.openclaw/workspace-myagent",
  "canSpawn": ["scout"]
}
```

**Agent ID rules:** `^[a-z][a-z0-9-]{1,30}$`

**Response (201):**

```json
{
  "ok": true,
  "agent": { "id": "myagent", "..." },
  "gatewayRestarting": true
}
```

## DELETE /api/agents/:id {#delete-agent}

Delete an agent. Cannot delete the default agent.

**Response:**

```json
{
  "ok": true,
  "deleted": "myagent",
  "gatewayRestarting": true
}
```

## GET /api/agents/models {#list-models}

List all available models, grouped by provider.

**Response:**

```json
{
  "models": ["default", "anthropic/claude-opus-4-6", "..."],
  "grouped": [
    { "provider": "System", "models": ["default"] },
    { "provider": "Anthropic", "models": ["anthropic/claude-opus-4-6", "..."] },
    { "provider": "OpenAI", "models": ["openai/gpt-5.3", "..."] },
    { "provider": "OpenAI Codex", "models": ["openai-codex/gpt-5.3-codex", "..."] }
  ]
}
```

Results are cached for **5 minutes**.
