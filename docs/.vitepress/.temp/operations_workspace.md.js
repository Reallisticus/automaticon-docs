import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Workspace Structure","description":"","frontmatter":{},"headers":[],"relativePath":"operations/workspace.md","filePath":"operations/workspace.md"}');
const _sfc_main = { name: "operations/workspace.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="workspace-structure" tabindex="-1">Workspace Structure <a class="header-anchor" href="#workspace-structure" aria-label="Permalink to &quot;Workspace Structure&quot;">​</a></h1><p>The shared workspace at <code>/home/openclaw/.openclaw/workspace/</code> is the central hub for all AUTOMATICON operations. All agents have read/write access to this directory.</p><h2 id="full-directory-tree" tabindex="-1">Full Directory Tree <a class="header-anchor" href="#full-directory-tree" aria-label="Permalink to &quot;Full Directory Tree&quot;">​</a></h2><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>/home/openclaw/.openclaw/workspace/</span></span>
<span class="line"><span>├── agents/                    # Agent-private directories (symlinked)</span></span>
<span class="line"><span>│   ├── main/                  # Claw&#39;s private dir</span></span>
<span class="line"><span>│   ├── ops/                   # Oppa&#39;s private dir</span></span>
<span class="line"><span>│   ├── dev/                   # Davvy&#39;s private dir</span></span>
<span class="line"><span>│   ├── scout/                 # Scout&#39;s private dir</span></span>
<span class="line"><span>│   ├── monitor/               # Monty&#39;s private dir</span></span>
<span class="line"><span>│   ├── ux/                    # Uxcho&#39;s private dir</span></span>
<span class="line"><span>│   └── validator/             # Valdo&#39;s private dir</span></span>
<span class="line"><span>│</span></span>
<span class="line"><span>├── automation/                # Integration scripts &amp; services</span></span>
<span class="line"><span>│   ├── operator/              # Slack ↔ WhatsApp operator</span></span>
<span class="line"><span>│   │   ├── clients.db         # SQLite client DB (28,586 records)</span></span>
<span class="line"><span>│   │   └── lookup.sh          # Client lookup by TPID</span></span>
<span class="line"><span>│   ├── voiso/                 # Voiso call center integration</span></span>
<span class="line"><span>│   │   ├── webhook-relay/     # Webhook relay service</span></span>
<span class="line"><span>│   │   │   ├── server.js      # HTTP server (zero deps)</span></span>
<span class="line"><span>│   │   │   ├── lib/db.js      # SQLite queries</span></span>
<span class="line"><span>│   │   │   ├── lib/formatter.js # Slack message formatting</span></span>
<span class="line"><span>│   │   │   ├── crm-export.js  # CRM → SQLite export script</span></span>
<span class="line"><span>│   │   │   └── SPEC.md        # Webhook specification</span></span>
<span class="line"><span>│   │   ├── USERS.md           # Voiso users reference</span></span>
<span class="line"><span>│   │   ├── WEBHOOK-RESEARCH.md # Security research</span></span>
<span class="line"><span>│   │   └── CRM-ANALYSIS.md   # CRM integration analysis</span></span>
<span class="line"><span>│   └── SLACK-OPERATOR.md     # Operator workflow guidelines</span></span>
<span class="line"><span>│</span></span>
<span class="line"><span>├── coordination/              # Task queue &amp; orchestration</span></span>
<span class="line"><span>│   ├── pycoord/               # Python coordination package</span></span>
<span class="line"><span>│   │   ├── api.py             # FastAPI REST endpoints</span></span>
<span class="line"><span>│   │   ├── queue.py           # Task queue logic</span></span>
<span class="line"><span>│   │   ├── locks.py           # Resource locking</span></span>
<span class="line"><span>│   │   ├── watchdog.py        # Task timeout monitoring</span></span>
<span class="line"><span>│   │   ├── metrics.py         # Performance metrics</span></span>
<span class="line"><span>│   │   ├── router.py          # Agent routing algorithm</span></span>
<span class="line"><span>│   │   └── ...                # Additional modules</span></span>
<span class="line"><span>│   ├── api-server.py          # uvicorn entry point</span></span>
<span class="line"><span>│   ├── coord                  # CLI tool (bash)</span></span>
<span class="line"><span>│   ├── services-registry.json # Service ownership map</span></span>
<span class="line"><span>│   ├── enforcement-report.json # Compliance reports</span></span>
<span class="line"><span>│   └── agent-limits.json      # Agent task limits</span></span>
<span class="line"><span>│</span></span>
<span class="line"><span>├── engineering/               # Projects &amp; development</span></span>
<span class="line"><span>│   ├── dashboard/             # Brain Dashboard (SvelteKit)</span></span>
<span class="line"><span>│   │   ├── src/</span></span>
<span class="line"><span>│   │   │   ├── server/        # Express API routes</span></span>
<span class="line"><span>│   │   │   ├── lib/           # Svelte components</span></span>
<span class="line"><span>│   │   │   └── routes/        # SvelteKit pages</span></span>
<span class="line"><span>│   │   ├── package.json</span></span>
<span class="line"><span>│   │   └── dist/              # Build output</span></span>
<span class="line"><span>│   ├── automaticon-docs/      # This documentation site</span></span>
<span class="line"><span>│   │   ├── docs/              # VitePress markdown</span></span>
<span class="line"><span>│   │   └── .vitepress/        # VitePress config</span></span>
<span class="line"><span>│   ├── wg-brand/              # WealthGrowth branding assets</span></span>
<span class="line"><span>│   ├── documents/             # Xodo Sign templates</span></span>
<span class="line"><span>│   ├── zoho/                  # Zoho configuration</span></span>
<span class="line"><span>│   └── research/              # Technical research</span></span>
<span class="line"><span>│</span></span>
<span class="line"><span>├── shared-memory/             # Cross-agent coordination protocol</span></span>
<span class="line"><span>│   └── PROTOCOL.md           # Coordination law (MANDATORY)</span></span>
<span class="line"><span>│</span></span>
<span class="line"><span>├── skills/                    # Domain-specific playbooks</span></span>
<span class="line"><span>│   ├── automation/            # General automation recipes</span></span>
<span class="line"><span>│   ├── browser-automation/    # Playwright patterns</span></span>
<span class="line"><span>│   ├── client-db/             # SQLite lookup recipes</span></span>
<span class="line"><span>│   ├── coding/                # Code generation patterns</span></span>
<span class="line"><span>│   ├── crm-affiliates/        # CRM affiliate workflows</span></span>
<span class="line"><span>│   ├── crm-integration/       # D365 auth &amp; API patterns</span></span>
<span class="line"><span>│   ├── database/              # Database operations</span></span>
<span class="line"><span>│   ├── devops/                # DevOps recipes</span></span>
<span class="line"><span>│   ├── image-processing/      # Image manipulation</span></span>
<span class="line"><span>│   ├── notion-publishing/     # Notion API integration</span></span>
<span class="line"><span>│   ├── secops/                # Security operations</span></span>
<span class="line"><span>│   ├── slack-integration/     # Slack automation</span></span>
<span class="line"><span>│   ├── sysadmin/              # System administration</span></span>
<span class="line"><span>│   ├── video-logo-removal/    # Video processing</span></span>
<span class="line"><span>│   ├── voiso-ops/             # Voiso admin operations</span></span>
<span class="line"><span>│   ├── whatsapp-ops/          # WhatsApp management</span></span>
<span class="line"><span>│   ├── zendesk/               # Zendesk integration</span></span>
<span class="line"><span>│   ├── zoho-mail/             # Zoho Mail admin</span></span>
<span class="line"><span>│   └── registry.json          # Skill registry index</span></span>
<span class="line"><span>│</span></span>
<span class="line"><span>├── tasks/                     # Task management</span></span>
<span class="line"><span>│   ├── todo.md                # Active todo list</span></span>
<span class="line"><span>│   └── lessons/               # Lessons learned archive</span></span>
<span class="line"><span>│</span></span>
<span class="line"><span>├── memory/                    # Daily operational logs</span></span>
<span class="line"><span>│   ├── 2026-02-04.md          # Daily log (birth day)</span></span>
<span class="line"><span>│   ├── 2026-02-05.md</span></span>
<span class="line"><span>│   ├── ...</span></span>
<span class="line"><span>│   └── 2026-02-23.md          # Current day</span></span>
<span class="line"><span>│</span></span>
<span class="line"><span>├── vps/                       # Server documentation &amp; ops</span></span>
<span class="line"><span>│   ├── security/              # Credentials &amp; security docs</span></span>
<span class="line"><span>│   │   ├── voiso-creds.md     # Voiso admin creds (600)</span></span>
<span class="line"><span>│   │   ├── voiso-webhook-creds.md # Webhook tokens (600)</span></span>
<span class="line"><span>│   │   └── zoho-mail-creds.md # Zoho admin creds (600)</span></span>
<span class="line"><span>│   └── mistakes/              # Incident writeups</span></span>
<span class="line"><span>│</span></span>
<span class="line"><span>├── personal/                  # Non-platform content</span></span>
<span class="line"><span>│</span></span>
<span class="line"><span>├── MEMORY.md                  # Distilled long-term knowledge</span></span>
<span class="line"><span>└── SOUL.md                    # Main agent personality &amp; rules</span></span></code></pre></div><h2 id="directory-descriptions" tabindex="-1">Directory Descriptions <a class="header-anchor" href="#directory-descriptions" aria-label="Permalink to &quot;Directory Descriptions&quot;">​</a></h2><h3 id="automation" tabindex="-1"><code>automation/</code> <a class="header-anchor" href="#automation" aria-label="Permalink to &quot;\`automation/\`&quot;">​</a></h3><p>All integration scripts and services. Contains the Slack ↔ WhatsApp operator system, Voiso webhook relay, CRM export pipeline, and related documentation.</p><p><strong>Key files:</strong></p><ul><li><code>operator/clients.db</code> — 28,586 client records (SQLite)</li><li><code>voiso/webhook-relay/server.js</code> — Zero-dependency webhook server</li><li><code>SLACK-OPERATOR.md</code> — Operator workflow guidelines</li></ul><h3 id="coordination" tabindex="-1"><code>coordination/</code> <a class="header-anchor" href="#coordination" aria-label="Permalink to &quot;\`coordination/\`&quot;">​</a></h3><p>The multi-agent coordination system. Manages task queues, resource locks, watchdogs, promises, and approval gates.</p><p><strong>Key files:</strong></p><ul><li><code>coord</code> — CLI tool for all coordination operations</li><li><code>api-server.py</code> — FastAPI REST API (port 3479)</li><li><code>services-registry.json</code> — Maps resources to owner agents</li></ul><h3 id="engineering" tabindex="-1"><code>engineering/</code> <a class="header-anchor" href="#engineering" aria-label="Permalink to &quot;\`engineering/\`&quot;">​</a></h3><p>Active development projects. Contains the Brain Dashboard, documentation site, and other engineering work.</p><h3 id="shared-memory" tabindex="-1"><code>shared-memory/</code> <a class="header-anchor" href="#shared-memory" aria-label="Permalink to &quot;\`shared-memory/\`&quot;">​</a></h3><p>Cross-agent coordination protocol. The <code>PROTOCOL.md</code> file is <strong>mandatory reading</strong> for all agents — it defines the rules for resource access and task coordination.</p><h3 id="skills" tabindex="-1"><code>skills/</code> <a class="header-anchor" href="#skills" aria-label="Permalink to &quot;\`skills/\`&quot;">​</a></h3><p>Reusable domain-specific playbooks. Each skill directory contains instructions, patterns, and scripts for a specific domain (CRM integration, browser automation, etc.).</p><h3 id="tasks" tabindex="-1"><code>tasks/</code> <a class="header-anchor" href="#tasks" aria-label="Permalink to &quot;\`tasks/\`&quot;">​</a></h3><p>Task management with active todos and a lessons-learned archive for post-mortems and improvement tracking.</p><h3 id="memory" tabindex="-1"><code>memory/</code> <a class="header-anchor" href="#memory" aria-label="Permalink to &quot;\`memory/\`&quot;">​</a></h3><p>Daily operational logs. Each day gets a new markdown file with raw notes about tasks performed, decisions made, and problems solved. Stable knowledge is periodically distilled into <code>MEMORY.md</code>.</p><h3 id="vps" tabindex="-1"><code>vps/</code> <a class="header-anchor" href="#vps" aria-label="Permalink to &quot;\`vps/\`&quot;">​</a></h3><p>Server-related documentation, security credentials (with <code>600</code> permissions), and incident writeups.</p><h2 id="file-ownership-conventions" tabindex="-1">File Ownership Conventions <a class="header-anchor" href="#file-ownership-conventions" aria-label="Permalink to &quot;File Ownership Conventions&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Pattern</th><th>Owner</th><th>Rule</th></tr></thead><tbody><tr><td><code>coordination/services-registry.json</code></td><td>Shared</td><td>Check before modifying</td></tr><tr><td><code>vps/security/*</code></td><td>System</td><td><code>chmod 600</code> always</td></tr><tr><td><code>skills/*/</code></td><td>Shared</td><td>Any agent can add/update</td></tr><tr><td><code>memory/YYYY-MM-DD.md</code></td><td>Daily author</td><td>One agent writes per day</td></tr><tr><td><code>MEMORY.md</code></td><td>Shared</td><td>Distilled by any agent</td></tr><tr><td><code>tasks/todo.md</code></td><td>Shared</td><td>All agents update</td></tr></tbody></table></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("operations/workspace.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const workspace = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  workspace as default
};
