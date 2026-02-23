# WebSocket Protocol

The Dashboard uses two WebSocket endpoints for real-time communication: one for state updates and one for terminal access.

## /ws — Dashboard State Updates {#state-updates}

The primary WebSocket connection provides real-time dashboard state synchronization.

### Dashboard Connection

```javascript
const ws = new WebSocket('wss://fair-marmot.tail4bd78a.ts.net:18901/ws');
```

### Message Types

#### `state_update`

Full dashboard state snapshot. Sent periodically and on any state change.

```json
{
  "type": "state_update",
  "data": {
    "agents": [
      {
        "id": "main",
        "name": "Claw 🦀",
        "model": "anthropic/claude-opus-4-6",
        "status": "active",
        "lastActivity": "2026-02-23T20:45:00Z"
      }
    ],
    "services": {
      "gateway": "running",
      "dashboard": "running",
      "coordination": "running"
    },
    "stats": {
      "totalMessages": 12450,
      "activeAgents": 3,
      "uptime": "17d 4h 39m"
    }
  }
}
```

#### `alert`

New alert notification (task failure, service down, budget threshold, etc.).

```json
{
  "type": "alert",
  "data": {
    "severity": "warning",
    "title": "Budget threshold reached",
    "message": "Daily spend: $480 (threshold: $500)",
    "timestamp": "2026-02-23T20:45:00Z"
  }
}
```

#### `config_changed`

Fired when an agent's configuration is modified (via API or direct file edit).

```json
{
  "type": "config_changed",
  "data": {
    "agentId": "dev",
    "fields": ["model"],
    "timestamp": "2026-02-23T20:45:00Z"
  }
}
```

### Client Usage

```javascript
const ws = new WebSocket('wss://...:18901/ws');

ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);

  switch (msg.type) {
    case 'state_update':
      updateDashboard(msg.data);
      break;
    case 'alert':
      showNotification(msg.data);
      break;
    case 'config_changed':
      refreshAgentConfig(msg.data.agentId);
      break;
  }
};

ws.onclose = () => {
  // Reconnect logic
  setTimeout(() => connectWebSocket(), 3000);
};
```

## /ws/terminal — PTY Terminal {#terminal}

Provides a pseudo-terminal (PTY) interface for server access through the dashboard.

### Terminal Connection

```javascript
const ws = new WebSocket('wss://...:18901/ws/terminal?cwd=/home/openclaw&token=<auth>');
```

**Query parameters:**

| Param | Type | Description |
|---|---|---|
| `cwd` | string | Initial working directory |
| `token` | string | Authentication token |

### Protocol

All messages are JSON objects with a `type` field.

#### Client → Server

**Input** — Send keystrokes/text to the terminal:

```json
{
  "type": "input",
  "data": "ls -la\n"
}
```

**Resize** — Update terminal dimensions:

```json
{
  "type": "resize",
  "cols": 120,
  "rows": 40
}
```

#### Server → Client

**Output** — Terminal output data:

```json
{
  "type": "output",
  "data": "total 48\ndrwxrwxr-x 11 openclaw openclaw 4096 ..."
}
```

**Exit** — Terminal session ended:

```json
{
  "type": "exit",
  "code": 0
}
```

### Message Flow

```
Client                          Server
  │                               │
  ├── Connect /ws/terminal ──────→│ Spawn PTY (bash)
  │                               │
  ├── {type:'input', data:'ls'}──→│ Write to PTY stdin
  │                               │
  │←── {type:'output', data:'...'}│ PTY stdout
  │                               │
  ├── {type:'resize', cols, rows}→│ Resize PTY
  │                               │
  │←── {type:'exit', code: 0} ───│ PTY process exited
  │                               │
```

### Prerequisites

The terminal requires `node-pty` to be installed for PTY support:

```bash
# Verify node-pty is available
node -e "require('node-pty')"
```

### Error Handling

If the terminal connection fails:

1. Check that `node-pty` is installed and compiled for the current Node.js version
2. Verify the `/ws/terminal` path is correctly routed
3. Check dashboard service logs: `pm2 logs brain-dashboard`
4. Ensure the auth token is valid

## Connection Lifecycle

### Reconnection

Both WebSocket endpoints should implement automatic reconnection:

```javascript
function connectWithRetry(url, maxRetries = 10) {
  let retries = 0;

  function connect() {
    const ws = new WebSocket(url);

    ws.onopen = () => {
      retries = 0; // Reset on successful connection
    };

    ws.onclose = () => {
      if (retries < maxRetries) {
        retries++;
        const delay = Math.min(1000 * Math.pow(2, retries), 30000);
        setTimeout(connect, delay);
      }
    };

    return ws;
  }

  return connect();
}
```

### Dashboard "WS OFFLINE"

If the dashboard shows "WS OFFLINE":

```bash
# Restart the dashboard service
pm2 restart brain-dashboard

# Check logs for errors
pm2 logs brain-dashboard --lines 50
```
