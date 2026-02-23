# Alerts & Monitoring

AUTOMATICON includes a built-in alert system that monitors budget, detects anomalies, and tracks telemetry health. Alerts surface in the dashboard header badge and can be managed through the API.

## Alert Count Badge

The **ALERTS** badge in the dashboard header shows the count of active, undismissed alerts:

```
[ALERTS 0]    — No active alerts (green)
[ALERTS 2]    — 2 active alerts (red, attention needed)
```

Click the badge to navigate to the alerts view and see details.

## Budget Alerts

Budget alerts trigger when API spending exceeds configured thresholds.

### Thresholds

| Level | Daily Threshold | Action |
|-------|----------------|--------|
| **Warning** | $500 | Yellow alert, notification sent |
| **Critical** | $1,000 | Red alert, immediate attention required |

Budget is tracked per day and resets at midnight UTC. The alert evaluates accumulated cost across all agents and all model providers.

::: tip Cost Tracking
The dashboard header shows current spend in real-time. Token costs are calculated per-model using provider pricing and updated with every API call.
:::

### How It Works

1. Every API call logs its token count and model
2. Cost is calculated using provider pricing tables
3. Running daily total is maintained in memory
4. When total crosses a threshold → alert fires
5. Alert persists until dismissed or the day resets

## Anomaly Detection

The anomaly detection system identifies unusual patterns in agent behavior.

### Token Spike Detection

| Parameter | Value |
|-----------|-------|
| **Threshold** | 20× the agent's baseline usage |
| **Baseline** | Rolling average of the past 24 hours |
| **Startup Grace** | 3-minute grace period after gateway restart |

When an agent's token consumption in a single request exceeds **20 times** its baseline, an anomaly alert fires. This catches runaway loops, infinite tool-call chains, or unexpected model behavior.

::: warning Startup Grace Period
For the first **3 minutes** after a gateway restart, anomaly detection is suppressed. This prevents false positives during initialization, when agents may process queued messages and appear to spike.
:::

### What Triggers an Anomaly

- Single request consuming 20× the rolling baseline tokens
- Rapid sequential tool calls without user interaction
- Unexpected model switching (if detected)

### What Doesn't Trigger

- Normal batch processing (e.g., writing 10 doc pages)
- First-time agent usage (no baseline yet — grace period applies)
- Coordinated multi-agent operations (each agent evaluated independently)

## Telemetry Health

The telemetry pipeline has three states, displayed in the **TEL** header badge:

| State | Badge | Description |
|-------|-------|-------------|
| **Live** | 🟢 TEL | All telemetry flowing normally |
| **Catching Up** | 🟡 TEL | Pipeline is processing a backlog (delayed but functional) |
| **Degraded** | 🔴 TEL | Telemetry data may be missing or significantly delayed |

### Transition Alerts

Alerts fire on state **transitions**:

| Transition | Alert Level | Description |
|------------|-------------|-------------|
| Live → Catching Up | Info | Pipeline falling behind, usually self-resolving |
| Live → Degraded | Warning | Telemetry data at risk, investigate |
| Catching Up → Degraded | Warning | Backlog growing, not recovering |
| Degraded → Live | Info (auto-dismiss) | Recovery notification |
| Catching Up → Live | Info (auto-dismiss) | Backlog cleared |

::: details Bootstrap Suppression
During system bootstrap (initial startup or restart), telemetry transitions are **suppressed** for 3 minutes. This prevents a cascade of alerts as the pipeline initializes and establishes connections.
:::

## Alert Severity Levels

| Severity | Color | Examples |
|----------|-------|---------|
| **Info** | Blue | Telemetry catching up, recovery notifications |
| **Warning** | Yellow | Budget approaching limit, telemetry degraded |
| **Critical** | Red | Budget exceeded, anomaly detected |

## Alert Dismissal

Alerts can be dismissed through the dashboard API:

```bash
# Dismiss a specific alert
curl -X POST http://localhost:18900/api/alerts/dismiss \
  -H "Content-Type: application/json" \
  -d '{"alertId": "alert_abc123"}'

# Dismiss all alerts
curl -X POST http://localhost:18900/api/alerts/dismiss-all
```

Dismissed alerts are removed from the header count and the active alerts list. They remain in the telemetry log for historical reference.

### Auto-Dismissal

Some alerts auto-dismiss when the condition resolves:
- Telemetry recovery (Degraded → Live)
- Daily budget reset at midnight UTC

## Alert Configuration

Alert thresholds are configured in the dashboard backend. Current defaults:

```json
{
  "alerts": {
    "budget": {
      "warning": 500,
      "critical": 1000,
      "period": "daily"
    },
    "anomaly": {
      "tokenMultiplier": 20,
      "startupGraceMinutes": 3
    },
    "telemetry": {
      "suppressOnBootstrap": true,
      "bootstrapGraceMinutes": 3
    }
  }
}
```

::: tip Customization
To adjust thresholds, modify the dashboard configuration and restart the service:
```bash
pm2 restart brain-dashboard --update-env
```
:::

## Monitoring Best Practices

1. **Check the header regularly** — The ALERTS badge and TEL indicator give you instant system health at a glance
2. **Investigate anomalies promptly** — A 20× spike usually means something unexpected is happening
3. **Review daily costs** — The Cost metric in the header tracks spend in real-time
4. **Set up external alerts** — For critical infrastructure, consider routing alerts to Slack or Telegram via the webhook relay

## Next Steps

- [Dashboard Overview](/dashboard/) — Back to the main dashboard guide
- [Coordination Panel](/dashboard/coord-panel) — Task queue monitoring
- [Event Console](/dashboard/console) — Detailed telemetry event log
