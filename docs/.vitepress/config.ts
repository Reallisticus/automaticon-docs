import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'AUTOMATICON',
  description: 'Multi-Agent Command Center — Documentation',
  lang: 'en-US',

  themeConfig: {
    siteTitle: 'AUTOMATICON',
    nav: [
      { text: 'Guide', link: '/guide/' },
      { text: 'Dashboard', link: '/dashboard/' },
      { text: 'Coordination', link: '/coordination/' },
      { text: 'API', link: '/api/' },
    ],
    sidebar: {
      '/guide/': [
        { text: 'Getting Started', items: [
          { text: 'What is AUTOMATICON?', link: '/guide/' },
          { text: 'Architecture', link: '/guide/architecture' },
          { text: 'Quick Start', link: '/guide/quickstart' },
        ]},
        { text: 'Agents', items: [
          { text: 'Agent Roster', link: '/agents/' },
          { text: 'Configuration', link: '/agents/configuration' },
          { text: 'Models & Providers', link: '/agents/models' },
          { text: 'Spawning & Delegation', link: '/agents/spawning' },
          { text: 'Identity & Personality', link: '/agents/identity' },
        ]},
      ],
      '/dashboard/': [{ text: 'Brain Dashboard', items: [
        { text: 'Overview', link: '/dashboard/' },
        { text: 'Brain Visualization', link: '/dashboard/brain-viz' },
        { text: 'Agent Control Panel', link: '/dashboard/agent-panel' },
        { text: 'Event Console & Terminal', link: '/dashboard/console' },
        { text: 'Coordination Panel', link: '/dashboard/coord-panel' },
        { text: 'Alerts & Monitoring', link: '/dashboard/alerts' },
        { text: 'Creating Agents', link: '/dashboard/creating-agents' },
      ]}],
      '/coordination/': [{ text: 'Coordination System', items: [
        { text: 'Overview', link: '/coordination/' },
        { text: 'Task Queue', link: '/coordination/task-queue' },
        { text: 'Enforcement Engine', link: '/coordination/enforcement' },
        { text: 'Task Routing', link: '/coordination/routing' },
        { text: 'Notifications', link: '/coordination/notifications' },
        { text: 'Locks & Gates', link: '/coordination/locks-gates' },
        { text: 'Watchdog', link: '/coordination/watchdog' },
        { text: 'CLI Reference', link: '/coordination/cli' },
      ]}],
      '/infrastructure/': [{ text: 'Infrastructure', items: [
        { text: 'Server Setup', link: '/infrastructure/' },
        { text: 'Tailscale Network', link: '/infrastructure/tailscale' },
        { text: 'Services & Processes', link: '/infrastructure/services' },
        { text: 'Security Model', link: '/infrastructure/security' },
      ]}],
      '/integrations/': [{ text: 'Integrations', items: [
        { text: 'Overview', link: '/integrations/' },
        { text: 'Voiso Call Center', link: '/integrations/voiso' },
        { text: 'Dynamics 365 CRM', link: '/integrations/crm' },
        { text: 'Slack', link: '/integrations/slack' },
        { text: 'WhatsApp', link: '/integrations/whatsapp' },
        { text: 'Zoho Mail', link: '/integrations/zoho' },
        { text: 'Telegram', link: '/integrations/telegram' },
      ]}],
      '/api/': [{ text: 'API Reference', items: [
        { text: 'Dashboard API', link: '/api/' },
        { text: 'Agent Management', link: '/api/agents' },
        { text: 'Coordination API', link: '/api/coordination' },
        { text: 'WebSocket Events', link: '/api/websocket' },
      ]}],
      '/operations/': [{ text: 'Operations', items: [
        { text: 'Deployment', link: '/operations/' },
        { text: 'Monitoring', link: '/operations/monitoring' },
        { text: 'Troubleshooting', link: '/operations/troubleshooting' },
        { text: 'Workspace Structure', link: '/operations/workspace' },
      ]}],
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/Reallisticus/automaticon-coord' }],
    footer: { message: 'AUTOMATICON — Multi-Agent Command Center', copyright: '© 2026 VireoSolutions' },
  },
})
