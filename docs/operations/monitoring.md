# Monitoring

AUTOMATICON uses multiple monitoring layers: enforcement reports, pm2 process monitoring, coordination metrics, and dashboard health indicators.

## Enforcement Reports

The coordination system generates enforcement reports at:

```
coordination/enforcement-report.json
```

These reports track:
- Agent behavior compliance
- Task completion rates
- Resource usage patterns
- Policy violations

### Alert Thresholds

| Metric | Warning | Critical |
|---|---|---|
| **Daily budget** | $500 | $1,000 |
| **Anomaly detection** | 20× normal rate | Auto-throttle |
| **Task failure rate** | > 10% | > 25% |
| **Lease expiration** | Warning at 80% | Auto-cancel at 100% |

## pm2 Monitoring

### Live Process Dashboard

```bash
# Interactive TUI with CPU, memory, logs
pm2 monit
```

### Process List

```bash
# Quick status of all services
pm2 list
```

Expected output:

```
┌──────────────────────┬────┬─────────┬───────┬────────┐
│ name                 │ id │ status  │ cpu   │ memory │
├──────────────────────┼────┼─────────┼───────┼────────┤
│ brain-dashboard      │ 0  │ online  │ 0.1%  │ 85 MB  │
│ voiso-webhook-relay  │ 1  │ online  │ 0%    │ 45 MB  │
│ coord-api            │ 2  │ online  │ 0.1%  │ 60 MB  │
│ coord-collector      │ 3  │ online  │ 0%    │ 40 MB  │
│ credentials-manager  │ 4  │ online  │ 0%    │ 35 MB  │
└──────────────────────┴────┴─────────┴───────┴────────┘
```

### Log Monitoring

```bash
# All logs (live stream)
pm2 logs

# Specific service
pm2 logs brain-dashboard --lines 200

# Error-only
pm2 logs brain-dashboard --err
```

## Tailscale Status

```bash
# Network status
tailscale status

# Serve configuration
tailscale serve status
```

Verify all expected ports are configured and that the server appears as `fair-marmot` in the tailnet.

## Coordination System Status

### CLI

```bash
# Full status overview
coordination/coord status

# Queue overview
coordination/coord queue list

# Active tasks only
coordination/coord queue list --status active
```

### REST API

```bash
# Health check
curl http://127.0.0.1:3479/api/coord/health

# Full status
curl http://127.0.0.1:3479/api/coord/status

# Metrics
curl http://127.0.0.1:3479/api/coord/metrics
```

### Key Metrics

| Metric | Endpoint | Description |
|---|---|---|
| Tasks by status | `/api/coord/metrics` | Pending/active/completed/failed counts |
| Avg completion time | `/api/coord/metrics` | Average seconds to complete a task |
| Agent utilization | `/api/coord/metrics` | Active tasks per agent |
| Failure rate | `/api/coord/metrics` | Ratio of failed to total tasks |
| Queue depth (24h) | `/api/coord/metrics` | Hourly task creation trend |

## Dashboard Health Indicators

The Brain Dashboard at `:18901` provides visual monitoring:

| Indicator | Meaning |
|---|---|
| 🟢 Agent badge | Agent is active/responsive |
| 🟡 Agent badge | Agent is idle |
| 🔴 Agent badge | Agent is crashed/unresponsive |
| **WS ONLINE** | WebSocket connected |
| **WS OFFLINE** | WebSocket disconnected — restart dashboard |

### Service Health Pulses

The dashboard shows visual heartbeat indicators for each service, confirming real-time connectivity.

## Gateway Status

```bash
# Quick check
openclaw gateway status

# Detailed info (includes channel connections)
openclaw channels status --probe
```

## Automated Monitoring (Monty)

The monitoring agent (Monty 📊) performs:
- Periodic health checks across all services
- Alert generation for anomalies
- Enforcement report generation
- Budget tracking and threshold alerts

## Alerting

Alerts are delivered through:

1. **Telegram** — AUTOMATICON group for team-visible alerts
2. **Slack** — `#command-room` for operational alerts
3. **Dashboard** — Real-time WebSocket notifications

### Alert Priority Levels

| Level | Response | Example |
|---|---|---|
| **Info** | No action needed | Task completed, cron ran successfully |
| **Warning** | Review soon | Budget approaching threshold, high error rate |
| **Critical** | Immediate action | Service down, security event, budget exceeded |
