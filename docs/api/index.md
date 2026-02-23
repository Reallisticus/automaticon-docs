# API Overview

AUTOMATICON exposes two REST APIs: the **Dashboard API** for agent management and the **Coordination API** for task orchestration.

## Dashboard API

| Property | Value |
|---|---|
| **Base URL** | `http://localhost:18900` |
| **External** | `https://fair-marmot.tail4bd78a.ts.net:18901` |
| **Auth** | None required (Tailscale-only access) |
| **Format** | JSON request/response |
| **CORS** | Enabled for dashboard origin |
| **Service** | `brain-dashboard` (pm2) |

### Dashboard Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | [`/api/agents/:id/config`](/api/agents#get-config) | Read agent config + available models |
| `PATCH` | [`/api/agents/:id/config`](/api/agents#patch-config) | Update agent config |
| `GET` | [`/api/agents/:id/files`](/api/agents#get-files) | Directory listing or file read |
| `PUT` | [`/api/agents/:id/files`](/api/agents#put-files) | Write file |
| `POST` | [`/api/agents/:id/message`](/api/agents#post-message) | Send message to agent |
| `GET` | [`/api/agents/:id/history`](/api/agents#get-history) | Recent session messages |
| `GET` | [`/api/agents/:id/file-summary`](/api/agents#file-summary) | AI-generated file summary |
| `POST` | [`/api/agents/:id/ai-edit`](/api/agents#ai-edit) | AI-assisted file editing |
| `PUT` | [`/api/agents/:id/files/restart`](/api/agents#put-files-restart) | Save file + gateway restart |
| `POST` | [`/api/agents`](/api/agents#create-agent) | Create new agent |
| `DELETE` | [`/api/agents/:id`](/api/agents#delete-agent) | Delete agent |
| `GET` | [`/api/agents/models`](/api/agents#list-models) | List available models |

## Coordination API

| Property | Value |
|---|---|
| **Base URL** | `http://127.0.0.1:3479` |
| **Auth** | Optional bearer token (`COORD_API_SECRET` env var) |
| **Format** | JSON |
| **Framework** | FastAPI + uvicorn |
| **Service** | `coord-api` (pm2) |

### Coordination Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | [`/api/coord/health`](/api/coordination#health) | Health check |
| `GET` | [`/api/coord/status`](/api/coordination#status) | Full system status |
| `GET` | [`/api/coord/queue`](/api/coordination#list-tasks) | List tasks |
| `GET` | [`/api/coord/queue/:id`](/api/coordination#get-task) | Get task details |
| `POST` | [`/api/coord/queue`](/api/coordination#create-task) | Create task |
| `POST` | [`/api/coord/queue/:id/claim`](/api/coordination#claim-task) | Claim task |
| `POST` | [`/api/coord/queue/:id/complete`](/api/coordination#complete-task) | Complete task |
| `POST` | [`/api/coord/queue/:id/heartbeat`](/api/coordination#heartbeat) | Extend task lease |
| `GET` | [`/api/coord/metrics`](/api/coordination#metrics) | Queue metrics |
| `GET` | [`/api/coord/locks`](/api/coordination#locks) | Active locks |
| `GET` | [`/api/coord/route`](/api/coordination#routing) | Agent routing suggestions |

## WebSocket

| Endpoint | Purpose |
|---|---|
| [`/ws`](/api/websocket#state-updates) | Dashboard real-time state updates |
| [`/ws/terminal`](/api/websocket#terminal) | PTY terminal access |

## Security Model

Both APIs are accessible only through Tailscale:

```
Internet → ✗ (blocked)
Tailscale → Dashboard API (:18901 → :18900) ✓
Localhost → Coordination API (:3479) ✓
```

No authentication tokens are required because network-level access control (Tailscale) provides the security boundary.
