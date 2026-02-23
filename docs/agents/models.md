# Models & Providers

AUTOMATICON has access to **82+ authenticated models** across 4 providers, enabling each agent to use the best model for its role.

## Provider Overview

| Provider | Models | Key Models |
|---|---|---|
| **Anthropic** | 23 | `claude-opus-4-6`, `claude-sonnet-4-5`, `claude-haiku-4-5` |
| **OpenAI** | 36 | `gpt-5.3`, `o4-mini`, `o3-pro` |
| **OpenAI Codex** | 7 | `gpt-5.3-codex` |
| **Google** | 15+ | `gemini-3.1-pro-preview`, `gemini-2.5-pro`, `gemini-2.0-flash` |

## Current Agent Assignments

| Agent | Model | Reason |
|---|---|---|
| Claw (main) | `anthropic/claude-opus-4-6` | Best reasoning for orchestration |
| Oppa (ops) | `anthropic/claude-sonnet-4-5` | Good balance for infra tasks |
| Davvy (dev) | `anthropic/claude-opus-4-6` | Complex engineering needs top-tier |
| Scout (scout) | `anthropic/claude-opus-4-6` | Deep research and analysis |
| Monty (monitor) | `anthropic/claude-sonnet-4-5` | Monitoring doesn't need Opus |
| Uxcho (ux) | `anthropic/claude-sonnet-4-5` | UX tasks fit Sonnet well |
| Valdo (validator) | `anthropic/claude-sonnet-4-5` | Validation with Sonnet |
| Dash (dash) | `anthropic/claude-opus-4-6` | Dashboard dev needs Opus |

## Model Aliases

Aliases provide shorthand names for frequently used models:

```json
{
  "agents": {
    "defaults": {
      "models": {
        "google/gemini-3.1-pro-preview": {
          "alias": "gemini-3.1-pro"
        }
      }
    }
  }
}
```

Use the alias anywhere you'd use the full model key:

```bash
# These are equivalent
openclaw config set agents.list[3].model "google/gemini-3.1-pro-preview"
openclaw config set agents.list[3].model "gemini-3.1-pro"
```

## Managing Models

### List All Available Models

```bash
# Full list with availability status
openclaw models list --all --json

# Human-readable output
openclaw models list --all
```

The output is grouped by provider and shows authentication status.

### Authenticate a Provider

```bash
# Paste an API key for a provider
openclaw models auth paste-token --provider anthropic
openclaw models auth paste-token --provider openai
openclaw models auth paste-token --provider google
```

### OAuth Providers

Some providers (like OpenAI Codex) use OAuth:

```json
{
  "auth": {
    "profiles": {
      "openai-codex:default": {
        "provider": "openai-codex",
        "mode": "oauth"
      }
    }
  }
}
```

## Changing an Agent's Model

### Via Configuration

Edit `openclaw.json` directly:

```json
{
  "id": "scout",
  "model": "anthropic/claude-sonnet-4-5"
}
```

Then restart:

```bash
openclaw gateway restart
```

### Via Dashboard API

```bash
curl -X PATCH http://localhost:18900/api/agents/scout/config \
  -H 'Content-Type: application/json' \
  -d '{"model": "anthropic/claude-opus-4-6"}'
```

The API triggers an automatic gateway restart.

## Model Cache

The dashboard caches the model list for **5 minutes** to avoid repeated CLI calls:

```typescript
const MODEL_CACHE_TTL = 5 * 60_000; // 5 minutes
```

Access the cached list via:

```
GET /api/agents/models
```

Returns both flat and grouped model lists.

## Thinking Levels

Each agent can be configured with a thinking level that controls how much "reasoning" the model does:

| Level | Description |
|---|---|
| `off` | No extended thinking |
| `low` | Minimal reasoning |
| `medium` | Moderate reasoning |
| `high` | Full extended thinking (default) |

```json
{
  "agents": {
    "defaults": {
      "thinkingDefault": "high"
    }
  }
}
```

Individual agents can override this in their config or at runtime via `/reasoning` command.
