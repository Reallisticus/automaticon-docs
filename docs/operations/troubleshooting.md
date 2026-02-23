# Troubleshooting

Common issues and their solutions for AUTOMATICON operations.

## Dashboard Issues

### WS OFFLINE

**Symptom:** Dashboard shows "WS OFFLINE" banner, no real-time updates.

**Cause:** The Brain Dashboard pm2 process crashed or the WebSocket connection was interrupted.

**Fix:**

```bash
# Restart the dashboard
pm2 restart brain-dashboard

# Check Service Logs
pm2 logs brain-dashboard --lines 50

# Verify it's running
pm2 list | grep brain-dashboard
```

### Terminal "Connection Failed"

**Symptom:** Dashboard terminal tab shows "Connection failed" or blank screen.

**Cause:** `node-pty` not installed, wrong path, or service issue.

**Fix:**

```bash
# Verify node-pty is installed
cd engineering/dashboard
node -e "require('node-pty')"

# If missing, install it
pnpm add node-pty

# Rebuild native modules
pnpm rebuild

# Restart dashboard
pm2 restart brain-dashboard
```

Also verify the `/ws/terminal` WebSocket path is correctly configured in the dashboard server.

### Dashboard Not Accessible

**Symptom:** Cannot reach `https://fair-marmot.tail4bd78a.ts.net:18901`.

**Fix:**

```bash
# Check Tailscale serve
tailscale serve status

# Check dashboard process
pm2 list | grep brain-dashboard

# Check if port 18900 is listening
ss -lntup | grep 18900

# If serve config is missing, re-add it
tailscale serve --bg --https 18901 http://127.0.0.1:18900
```

## Gateway Issues

### Gateway Won't Start

```bash
# Check status
openclaw gateway status

# Try starting
openclaw gateway start

# Check systemd logs
journalctl --user -u openclaw-gateway -n 100 --no-pager

# Manual restart via systemctl
systemctl --user restart openclaw-gateway
```

### WhatsApp Disconnected After Restart

**Symptom:** WhatsApp messages not sending/receiving after gateway restart.

**Cause:** WhatsApp sessions need time to reconnect after a gateway restart.

**Fix:**

```bash
# Wait 30 seconds, then check
openclaw channels status --probe

# If still disconnected, re-link
openclaw channels login --channel whatsapp --account default
# Scan the QR code
```

### Gateway Restart Loop

**Symptom:** Gateway repeatedly restarts.

**Fix:**

```bash
# Check logs for the cause
journalctl --user -u openclaw-gateway -n 200 --no-pager

# Common causes:
# - Invalid openclaw.json syntax
cat ~/.openclaw/openclaw.json | python3 -m json.tool

# - Port already in use
ss -lntup | grep 18789
```

## Coordination Issues

### Stale Tasks

**Symptom:** Tasks stuck in `active` status with expired leases.

**Fix:**

```bash
# List active tasks
coordination/coord queue list --status active

# Cancel stale tasks
coordination/coord queue cancel <task-id>

# Or cancel all stale tasks for an agent
coordination/coord queue cancel --agent <agent-id> --stale
```

### Coordination API Down

```bash
# Check pm2
pm2 list | grep coord-api

# Restart
pm2 restart coord-api

# Check logs
pm2 logs coord-api --lines 50

# Verify health
curl http://127.0.0.1:3479/api/coord/health
```

### Router Churn

**Symptom:** Tasks being reassigned rapidly between agents.

**Fix:**

Check the agent limits configuration:

```bash
cat coordination/agent-limits.json
```

Adjust limits to prevent rapid reassignment.

## Service Recovery

### Full Stack Recovery

If multiple services are down:

```bash
# 1. Start gateway
systemctl --user restart openclaw-gateway

# 2. Wait for gateway
sleep 10
openclaw gateway status

# 3. Restore pm2 processes
pm2 resurrect

# 4. Verify all services
pm2 list

# 5. Check Tailscale
tailscale serve status

# 6. Check channels
openclaw channels status --probe

# 7. Check coordination
curl http://127.0.0.1:3479/api/coord/health
```

### Individual Service Recovery

| Service | Recovery Command |
|---|---|
| Gateway | `systemctl --user restart openclaw-gateway` |
| Dashboard | `pm2 restart brain-dashboard` |
| Voiso Relay | `pm2 restart voiso-webhook-relay` |
| Coord API | `pm2 restart coord-api` |
| Collector | `pm2 restart coord-collector` |

## Telegram Issues

### Bot Not Responding in Group

**Causes:**
1. Group Privacy is ON (bot can't see messages)
2. Mention patterns don't match
3. Gateway not processing Telegram events

**Fix:**

```bash
# Check Group Privacy in BotFather
# /mybots → @bot_username → Bot Settings → Group Privacy → Turn off

# Verify mention patterns in config
cat ~/.openclaw/openclaw.json | grep -A5 mentionPatterns

# Restart gateway
openclaw gateway restart
```

### Bot Responding When It Shouldn't

**Cause:** Main agent's `.+` catch-all is not being suppressed.

**Fix:** Ensure the behavioral suppression logic is working. Check the main agent's SOUL.md for suppression rules.

## Voiso Webhook Issues

### Webhooks Not Arriving

```bash
# Check relay service
pm2 list | grep voiso

# Check Voiso Service Logs
pm2 logs voiso-webhook-relay --lines 100

# Verify Tailscale Funnel
tailscale serve status | grep 8443

# Test endpoint manually
curl -I https://fair-marmot.tail4bd78a.ts.net:8443/voiso/webhook
```

### Webhook Auth Failures

Check credentials in `vps/security/voiso-webhook-creds.md` match the Voiso configuration.

## CRM Export Issues

### Export Failing

```bash
# Check cron logs
pm2 logs crm-export --lines 50

# Run manually
node automation/voiso/webhook-relay/crm-export.js

# Common cause: ADFS session expired
# Fix: Script handles re-authentication automatically
```

### Phone Numbers Showing as *****

This is expected. The `claw@tradingcrm.com` user has field-level security that masks phone fields. The export script preserves real phone numbers from the existing database.

## Diagnostic Commands

```bash
# System resources
uname -a; uptime; df -h; free -m

# All listening ports
ss -lntup

# OpenClaw version
openclaw --version

# All pm2 processes
pm2 list

# Gateway status
openclaw gateway status

# Tailscale network
tailscale status

# Tailscale serve config
tailscale serve status

# Channel connections
openclaw channels status --probe

# Coordination health
curl -s http://127.0.0.1:3479/api/coord/health | python3 -m json.tool
```
