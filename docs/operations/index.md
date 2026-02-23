# Deployment

This guide covers first-time setup and deployment of AUTOMATICON on a fresh server.

## Prerequisites

| Component | Version | Installation |
|---|---|---|
| **Node.js** | 22+ | `nvm install 22` or system package |
| **Python** | 3.12+ | System package |
| **pnpm** | 9+ | `npm install -g pnpm` |
| **Tailscale** | Latest | `curl -fsSL https://tailscale.com/install.sh \| sh` |
| **SQLite3** | 3.40+ | System package |
| **pm2** | Latest | `npm install -g pm2` |

## First-Time Setup Checklist

### 1. Install OpenClaw

```bash
# Install OpenClaw (follow official instructions)
openclaw --version

# Run initial setup wizard
openclaw setup
```

### 2. Configure Tailscale

```bash
# Authenticate with Tailscale
tailscale up

# Verify connection
tailscale status
```

### 3. Configure Agents

Create the main configuration:

```bash
# Initialize configuration
openclaw init

# Add agents
openclaw agents add main --workspace ~/.openclaw/workspace
openclaw agents add ops --workspace ~/.openclaw/workspace-ops
openclaw agents add dev --workspace ~/.openclaw/workspace-dev
openclaw agents add scout --workspace ~/.openclaw/workspace-scout
openclaw agents add monitor --workspace ~/.openclaw/workspace-monitor
```

### 4. Authenticate Model Providers

```bash
# Anthropic
openclaw models auth paste-token --provider anthropic

# OpenAI
openclaw models auth paste-token --provider openai

# Google
openclaw models auth paste-token --provider google

# Verify Gateway
openclaw models list --all
```

### 5. Configure Telegram Bots

For each agent, create a bot via BotFather and add the token to `openclaw.json`:

```json
{
  "channels": {
    "telegram": {
      "accounts": {
        "default": {
          "botToken": "<token-from-botfather>"
        }
      }
    }
  }
}
```

### 6. Start the Gateway

```bash
# Start as systemd service
openclaw gateway start

# Enable auto-start on boot
systemctl --user enable openclaw-gateway
loginctl enable-linger openclaw

# Verify Dashboard
openclaw gateway status
```

### 7. Configure Tailscale Serve

```bash
# Expose gateway on :443
tailscale serve --bg https+insecure://127.0.0.1:18789

# Verify
tailscale serve status
```

### 8. Deploy the Dashboard

```bash
cd engineering/dashboard

# Install dependencies
pnpm install

# Build
pnpm build

# Start Services with pm2
pm2 start dist/server/index.js --name brain-dashboard

# Expose on :18901
tailscale serve --bg --https 18901 http://127.0.0.1:18900

# Save pm2 config
pm2 save
```

### 9. Deploy Coordination System

```bash
cd coordination

# Install Python dependencies
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Start Dashboard with pm2
pm2 start api-server.py --name coord-api --interpreter python3

# Save
pm2 save
```

### 10. Link WhatsApp

```bash
# Default account
openclaw channels login --channel whatsapp --account default
# Scan QR code with phone

# Group2 account (if needed)
openclaw channels login --channel whatsapp --account group2
```

### 11. Verify Everything

```bash
# Gateway
openclaw gateway status

# Services
pm2 list

# Tailscale
tailscale serve status

# Channels
openclaw channels status --probe

# Coordination
curl http://127.0.0.1:3479/api/coord/health
```

## Post-Deployment

### Set Up pm2 Startup

```bash
# Generate startup script
pm2 startup

# Save current process list
pm2 save
```

### Configure Cron Jobs

```bash
# CRM export (every 4 hours)
# Configured via openclaw cron system
```

### Create Workspace Structure

```bash
mkdir -p automation coordination engineering shared-memory skills tasks memory vps
```

See [Workspace Structure](/operations/workspace) for the complete directory layout.

## Verification Checklist

- [ ] `openclaw gateway status` → Running
- [ ] `pm2 list` → All services online
- [ ] `tailscale serve status` → All ports configured
- [ ] Dashboard accessible at `:18901`
- [ ] Telegram bots responding in group
- [ ] WhatsApp linked and connected
- [ ] Coordination API healthy
- [ ] CRM export cron running
