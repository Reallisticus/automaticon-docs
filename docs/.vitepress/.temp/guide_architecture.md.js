import { ssrRenderAttrs, ssrRenderStyle } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Architecture","description":"","frontmatter":{},"headers":[],"relativePath":"guide/architecture.md","filePath":"guide/architecture.md"}');
const _sfc_main = { name: "guide/architecture.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="architecture" tabindex="-1">Architecture <a class="header-anchor" href="#architecture" aria-label="Permalink to &quot;Architecture&quot;">​</a></h1><p>AUTOMATICON is composed of several interconnected services running on a single dedicated server, communicating through local ports and a Tailscale mesh network.</p><h2 id="system-diagram" tabindex="-1">System Diagram <a class="header-anchor" href="#system-diagram" aria-label="Permalink to &quot;System Diagram&quot;">​</a></h2><div class="language-mermaid vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">mermaid</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">graph TB</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    subgraph Channels[&quot;Communication Channels&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">        TG[Telegram]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">        SL[Slack]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">        WA[WhatsApp]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    end</span></span>
<span class="line"></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    subgraph Core[&quot;OpenClaw Core&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">        GW[&quot;Gateway&lt;br/&gt;127.0.0.1:18789&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">        GW --&gt; Sessions[&quot;Agent Sessions&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">        Sessions --&gt; Tools[&quot;Tool Layer&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    end</span></span>
<span class="line"></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    subgraph ToolLayer[&quot;Tools&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">        Browser[Browser Automation]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">        Exec[Shell Execution]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">        Web[Web Search / Fetch]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">        Memory[Long-term Memory]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">        FS[File System]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    end</span></span>
<span class="line"></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    subgraph Dashboard[&quot;Brain Dashboard&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">        FE[&quot;Frontend&lt;br/&gt;:18901 HTTPS&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">        BE[&quot;Backend&lt;br/&gt;:18900 HTTP&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">        WS[&quot;WebSocket&lt;br/&gt;Real-time&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">        FE --&gt; BE</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">        BE --&gt; WS</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    end</span></span>
<span class="line"></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    subgraph Services[&quot;Supporting Services&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">        Coord[&quot;Coordination&lt;br/&gt;:3479&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">        Webhook[&quot;Webhook Relay&lt;br/&gt;:8443 public&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    end</span></span>
<span class="line"></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    TG --&gt; GW</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    SL --&gt; GW</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    WA --&gt; GW</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    Tools --&gt; Browser</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    Tools --&gt; Exec</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    Tools --&gt; Web</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    Tools --&gt; Memory</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    Tools --&gt; FS</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    BE --&gt; GW</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    Coord --&gt; GW</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    Webhook --&gt; GW</span></span>
<span class="line"></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    style GW fill:#2563eb,color:#fff</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    style Sessions fill:#7c3aed,color:#fff</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    style FE fill:#059669,color:#fff</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    style Coord fill:#d97706,color:#fff</span></span></code></pre></div><h2 id="data-flow" tabindex="-1">Data Flow <a class="header-anchor" href="#data-flow" aria-label="Permalink to &quot;Data Flow&quot;">​</a></h2><h3 id="message-lifecycle" tabindex="-1">Message Lifecycle <a class="header-anchor" href="#message-lifecycle" aria-label="Permalink to &quot;Message Lifecycle&quot;">​</a></h3><ol><li><strong>Inbound</strong> — A user sends a message via Telegram, Slack, or WhatsApp</li><li><strong>Routing</strong> — The Gateway identifies the target agent based on channel configuration, mention patterns, and group chat rules</li><li><strong>Session</strong> — The message enters the agent&#39;s active session, which includes full conversation history and tool context</li><li><strong>Processing</strong> — The agent (LLM) processes the message, optionally calling tools (browser, exec, web search, file operations, memory)</li><li><strong>Response</strong> — The agent&#39;s response routes back through the Gateway to the originating channel</li><li><strong>Telemetry</strong> — Every interaction is logged: tokens used, cost, duration, tool calls — streamed to the Dashboard via WebSocket</li></ol><h3 id="agent-to-agent-communication" tabindex="-1">Agent-to-Agent Communication <a class="header-anchor" href="#agent-to-agent-communication" aria-label="Permalink to &quot;Agent-to-Agent Communication&quot;">​</a></h3><p>Agents can communicate through several mechanisms:</p><ul><li><strong>Sub-agent spawning</strong> — An agent spawns a child session for a specific task. Results auto-announce back to the parent.</li><li><strong>Direct messaging</strong> — <code>sessions_send</code> delivers a message directly to another agent&#39;s session</li><li><strong>Coordination queue</strong> — Agents post tasks to the shared queue; other agents claim and complete them</li><li><strong>Group chat</strong> — Multiple agents participate in a Telegram group, with mention-based routing</li></ul><h2 id="component-reference" tabindex="-1">Component Reference <a class="header-anchor" href="#component-reference" aria-label="Permalink to &quot;Component Reference&quot;">​</a></h2><h3 id="port-table" tabindex="-1">Port Table <a class="header-anchor" href="#port-table" aria-label="Permalink to &quot;Port Table&quot;">​</a></h3><table tabindex="0"><thead><tr><th>Port</th><th>Protocol</th><th>Service</th><th>Access</th></tr></thead><tbody><tr><td><code>18789</code></td><td>HTTP</td><td>OpenClaw Gateway</td><td>localhost only</td></tr><tr><td><code>18900</code></td><td>HTTP</td><td>Dashboard Backend (Express)</td><td>localhost only</td></tr><tr><td><code>18901</code></td><td>HTTPS</td><td>Dashboard Frontend (Tailscale)</td><td>Tailscale network</td></tr><tr><td><code>3479</code></td><td>HTTP</td><td>Coordination System</td><td>localhost only</td></tr><tr><td><code>8443</code></td><td>HTTPS</td><td>Webhook Relay (Tailscale Funnel)</td><td><strong>Public internet</strong></td></tr><tr><td><code>443</code></td><td>HTTPS</td><td>Tailscale Serve (Gateway proxy)</td><td>Tailscale network</td></tr></tbody></table><div class="warning custom-block"><p class="custom-block-title">Public Exposure</p><p>Port <code>8443</code> is the <strong>only</strong> publicly accessible endpoint. It serves the Voiso webhook relay and is protected by 7 security layers: TLS, path validation, method validation, bearer token, secret key, timestamp freshness, and rate limiting.</p></div><h3 id="core-services" tabindex="-1">Core Services <a class="header-anchor" href="#core-services" aria-label="Permalink to &quot;Core Services&quot;">​</a></h3><table tabindex="0"><thead><tr><th>Service</th><th>Type</th><th>Description</th></tr></thead><tbody><tr><td><code>openclaw-gateway</code></td><td>systemd</td><td>Main agent gateway — routes messages, manages sessions, runs tool calls</td></tr><tr><td><code>topo-dashboard</code></td><td>systemd</td><td>Brain Dashboard — Svelte frontend + Express API + WebSocket</td></tr><tr><td><code>coord-system</code></td><td>process</td><td>Coordination engine — task queue, locks, gates, watchdog</td></tr><tr><td><code>voiso-webhook-relay</code></td><td>systemd</td><td>Webhook receiver for Voiso call center events</td></tr></tbody></table><h3 id="technology-stack" tabindex="-1">Technology Stack <a class="header-anchor" href="#technology-stack" aria-label="Permalink to &quot;Technology Stack&quot;">​</a></h3><table tabindex="0"><thead><tr><th>Layer</th><th>Technology</th></tr></thead><tbody><tr><td>Frontend</td><td>Svelte 5, Three.js, xterm.js</td></tr><tr><td>Backend</td><td>Express, WebSocket, node-pty</td></tr><tr><td>Agent Runtime</td><td>OpenClaw (Node.js)</td></tr><tr><td>Database</td><td>SQLite (client data), LanceDB (memory)</td></tr><tr><td>Networking</td><td>Tailscale, Tailscale Funnel</td></tr><tr><td>Process Management</td><td>systemd, PM2</td></tr><tr><td>LLM Providers</td><td>Anthropic, OpenAI, Codex, Google</td></tr></tbody></table><h2 id="workspace-structure" tabindex="-1">Workspace Structure <a class="header-anchor" href="#workspace-structure" aria-label="Permalink to &quot;Workspace Structure&quot;">​</a></h2><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>/home/openclaw/.openclaw/</span></span>
<span class="line"><span>├── openclaw.json              # Main configuration (agents, models, channels)</span></span>
<span class="line"><span>├── workspace/                 # Shared workspace (all agents)</span></span>
<span class="line"><span>│   ├── automation/            # Integrations (Voiso, CRM, Slack, WhatsApp)</span></span>
<span class="line"><span>│   ├── coordination/          # Coordination system (queue, locks, registry)</span></span>
<span class="line"><span>│   ├── engineering/           # Active engineering projects</span></span>
<span class="line"><span>│   │   ├── dashboard/         # Brain Dashboard source</span></span>
<span class="line"><span>│   │   └── automaticon-docs/  # This documentation</span></span>
<span class="line"><span>│   ├── memory/                # Daily memory logs</span></span>
<span class="line"><span>│   ├── skills/                # Reusable playbooks and procedures</span></span>
<span class="line"><span>│   ├── tasks/                 # Task tracking</span></span>
<span class="line"><span>│   └── vps/                   # Server config, security, incidents</span></span>
<span class="line"><span>├── workspace-scout/           # Scout agent private workspace</span></span>
<span class="line"><span>├── workspace-ops/             # Oppa agent private workspace</span></span>
<span class="line"><span>├── workspace-dev/             # Davvy agent private workspace</span></span>
<span class="line"><span>└── agents/                    # Agent session data and state</span></span>
<span class="line"><span>    ├── main/</span></span>
<span class="line"><span>    ├── ops/</span></span>
<span class="line"><span>    ├── dev/</span></span>
<span class="line"><span>    ├── scout/</span></span>
<span class="line"><span>    ├── monitor/</span></span>
<span class="line"><span>    └── ...</span></span></code></pre></div><details class="details custom-block"><summary>Configuration File Structure</summary><p>The main configuration at <code>openclaw.json</code> defines:</p><ul><li><strong>agents.list[]</strong> — Each agent&#39;s ID, model, workspace, spawn permissions, mention patterns</li><li><strong>agents.defaults</strong> — Default model, thinking level, shared workspace path</li><li><strong>channels</strong> — Telegram, Slack, WhatsApp channel bindings</li><li><strong>tools</strong> — Tool policies per agent (browser, exec, web, memory)</li></ul></details><h2 id="security-architecture" tabindex="-1">Security Architecture <a class="header-anchor" href="#security-architecture" aria-label="Permalink to &quot;Security Architecture&quot;">​</a></h2><div class="language-mermaid vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">mermaid</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">graph LR</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    Internet[&quot;Public Internet&quot;] --&gt;|port 8443 only| Funnel[&quot;Tailscale Funnel&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    Funnel --&gt;|7 security layers| Webhook[&quot;Webhook Relay&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    </span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    TS[&quot;Tailscale Network&quot;] --&gt;|port 443, 18901| Server[&quot;fair-marmot&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    Server --&gt; GW[&quot;Gateway :18789&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    Server --&gt; Dash[&quot;Dashboard :18900&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    Server --&gt; Coord[&quot;Coord :3479&quot;]</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    </span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    style Internet fill:#ef4444,color:#fff</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    style TS fill:#22c55e,color:#fff</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">    style Funnel fill:#f59e0b,color:#fff</span></span></code></pre></div><ul><li><strong>No public SSH</strong> — Port 22 closed to the internet; access only via Tailscale</li><li><strong>No public API</strong> — Gateway and Dashboard are Tailscale-only</li><li><strong>Single public endpoint</strong> — Webhook relay on port 8443 via Tailscale Funnel with full authentication chain</li><li><strong>Agent isolation</strong> — Each agent has its own workspace; browser profiles are isolated per agent</li><li><strong>File security</strong> — Secrets stored with <code>chmod 600</code>; path traversal protection on all file APIs</li></ul><h2 id="next-steps" tabindex="-1">Next Steps <a class="header-anchor" href="#next-steps" aria-label="Permalink to &quot;Next Steps&quot;">​</a></h2><ul><li><a href="/guide/quickstart.html">Quick Start</a> — Hands-on walkthrough</li><li><a href="/dashboard/">Dashboard Overview</a> — Explore the Brain dashboard</li><li><a href="/coordination/">Coordination System</a> — Understand task management</li></ul></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("guide/architecture.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const architecture = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  architecture as default
};
