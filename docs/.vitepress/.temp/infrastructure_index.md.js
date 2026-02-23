import { ssrRenderAttrs, ssrRenderStyle } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Server Overview","description":"","frontmatter":{},"headers":[],"relativePath":"infrastructure/index.md","filePath":"infrastructure/index.md"}');
const _sfc_main = { name: "infrastructure/index.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="server-overview" tabindex="-1">Server Overview <a class="header-anchor" href="#server-overview" aria-label="Permalink to &quot;Server Overview&quot;">​</a></h1><p>AUTOMATICON runs on a dedicated VPS, provisioned for high-concurrency multi-agent workloads.</p><h2 id="server-specifications" tabindex="-1">Server Specifications <a class="header-anchor" href="#server-specifications" aria-label="Permalink to &quot;Server Specifications&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Property</th><th>Value</th></tr></thead><tbody><tr><td><strong>Provider</strong></td><td>Cherry Servers</td></tr><tr><td><strong>CPU</strong></td><td>64 cores</td></tr><tr><td><strong>RAM</strong></td><td>62 GB</td></tr><tr><td><strong>OS</strong></td><td>Ubuntu 24.04 LTS</td></tr><tr><td><strong>Kernel</strong></td><td>Linux 6.14.0-37-generic (x64)</td></tr><tr><td><strong>Hostname</strong></td><td><code>fair-marmot</code></td></tr><tr><td><strong>User</strong></td><td><code>openclaw</code></td></tr><tr><td><strong>Node.js</strong></td><td>v22.22.0</td></tr><tr><td><strong>Shell</strong></td><td>bash</td></tr></tbody></table><h2 id="network" tabindex="-1">Network <a class="header-anchor" href="#network" aria-label="Permalink to &quot;Network&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Property</th><th>Value</th></tr></thead><tbody><tr><td><strong>Public IP</strong></td><td><code>84.32.70.10</code></td></tr><tr><td><strong>Tailscale IP</strong></td><td><code>100.72.82.59</code></td></tr><tr><td><strong>Public Ports</strong></td><td>None except <code>:8443</code> (Voiso webhook funnel)</td></tr><tr><td><strong>Internal Gateway</strong></td><td><code>127.0.0.1:18789</code></td></tr></tbody></table><div class="warning custom-block"><p class="custom-block-title">WARNING</p><p>Nothing is exposed on the public IP. All management access is through Tailscale only.</p></div><h2 id="migration-history" tabindex="-1">Migration History <a class="header-anchor" href="#migration-history" aria-label="Permalink to &quot;Migration History&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Date</th><th>Event</th></tr></thead><tbody><tr><td><strong>Feb 4, 2026</strong></td><td>AUTOMATICON born (on Enki&#39;s laptop, WSL)</td></tr><tr><td><strong>Feb 6, 2026</strong></td><td>Migrated to dedicated Cherry Servers VPS</td></tr></tbody></table><p>The migration preserved:</p><ul><li>All configuration and workspaces</li><li>Session history</li><li>Cron jobs</li><li>WhatsApp sessions (re-linked after migration — device-bound)</li></ul><h2 id="directory-layout" tabindex="-1">Directory Layout <a class="header-anchor" href="#directory-layout" aria-label="Permalink to &quot;Directory Layout&quot;">​</a></h2><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>/home/openclaw/</span></span>
<span class="line"><span>├── .openclaw/</span></span>
<span class="line"><span>│   ├── openclaw.json          # Main configuration</span></span>
<span class="line"><span>│   ├── workspace/             # Shared workspace</span></span>
<span class="line"><span>│   ├── workspace-ops/         # Oppa&#39;s workspace</span></span>
<span class="line"><span>│   ├── workspace-dev/         # Davvy&#39;s workspace</span></span>
<span class="line"><span>│   ├── workspace-scout/       # Scout&#39;s workspace</span></span>
<span class="line"><span>│   ├── workspace-monitor/     # Monty&#39;s workspace</span></span>
<span class="line"><span>│   ├── workspace-ux/          # Uxcho&#39;s workspace</span></span>
<span class="line"><span>│   ├── workspace-validator/   # Valdo&#39;s workspace</span></span>
<span class="line"><span>│   ├── workspace-dash/        # Dash&#39;s workspace</span></span>
<span class="line"><span>│   ├── workspace-relay/       # WhatsApp relay</span></span>
<span class="line"><span>│   ├── workspace-group2/      # WhatsApp group2 relay</span></span>
<span class="line"><span>│   ├── workspace-operator/    # Slack operator</span></span>
<span class="line"><span>│   ├── agents/                # Agent-private directories</span></span>
<span class="line"><span>│   │   ├── main/</span></span>
<span class="line"><span>│   │   ├── ops/</span></span>
<span class="line"><span>│   │   ├── dev/</span></span>
<span class="line"><span>│   │   ├── scout/</span></span>
<span class="line"><span>│   │   └── ...</span></span>
<span class="line"><span>│   └── extensions/            # OpenClaw extensions</span></span>
<span class="line"><span>└── .cache/</span></span>
<span class="line"><span>    └── ms-playwright/         # Playwright browsers</span></span>
<span class="line"><span>        └── chromium-1208/</span></span></code></pre></div><h2 id="system-requirements" tabindex="-1">System Requirements <a class="header-anchor" href="#system-requirements" aria-label="Permalink to &quot;System Requirements&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Component</th><th>Minimum</th><th>Current</th></tr></thead><tbody><tr><td>Node.js</td><td>v22+</td><td>v22.22.0</td></tr><tr><td>Python</td><td>3.12+</td><td>3.12</td></tr><tr><td>pnpm</td><td>9+</td><td>Latest</td></tr><tr><td>Tailscale</td><td>Latest</td><td>Latest</td></tr><tr><td>Disk Space</td><td>20 GB</td><td>Available</td></tr><tr><td>RAM</td><td>16 GB</td><td>62 GB</td></tr></tbody></table><h2 id="health-checks" tabindex="-1">Health Checks <a class="header-anchor" href="#health-checks" aria-label="Permalink to &quot;Health Checks&quot;">​</a></h2><div class="language-bash vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">bash</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#6A737D", "--shiki-dark": "#6A737D" })}"># System overview</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#6F42C1", "--shiki-dark": "#B392F0" })}">uname</span><span style="${ssrRenderStyle({ "--shiki-light": "#005CC5", "--shiki-dark": "#79B8FF" })}"> -a</span><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">; </span><span style="${ssrRenderStyle({ "--shiki-light": "#6F42C1", "--shiki-dark": "#B392F0" })}">uptime</span><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">; </span><span style="${ssrRenderStyle({ "--shiki-light": "#6F42C1", "--shiki-dark": "#B392F0" })}">df</span><span style="${ssrRenderStyle({ "--shiki-light": "#005CC5", "--shiki-dark": "#79B8FF" })}"> -h</span><span style="${ssrRenderStyle({ "--shiki-light": "#24292E", "--shiki-dark": "#E1E4E8" })}">; </span><span style="${ssrRenderStyle({ "--shiki-light": "#6F42C1", "--shiki-dark": "#B392F0" })}">free</span><span style="${ssrRenderStyle({ "--shiki-light": "#005CC5", "--shiki-dark": "#79B8FF" })}"> -m</span></span>
<span class="line"></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#6A737D", "--shiki-dark": "#6A737D" })}"># OpenClaw gateway</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#6F42C1", "--shiki-dark": "#B392F0" })}">openclaw</span><span style="${ssrRenderStyle({ "--shiki-light": "#032F62", "--shiki-dark": "#9ECBFF" })}"> gateway</span><span style="${ssrRenderStyle({ "--shiki-light": "#032F62", "--shiki-dark": "#9ECBFF" })}"> status</span></span>
<span class="line"></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#6A737D", "--shiki-dark": "#6A737D" })}"># Services</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#6F42C1", "--shiki-dark": "#B392F0" })}">pm2</span><span style="${ssrRenderStyle({ "--shiki-light": "#032F62", "--shiki-dark": "#9ECBFF" })}"> list</span></span>
<span class="line"></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#6A737D", "--shiki-dark": "#6A737D" })}"># Network Ports</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#6F42C1", "--shiki-dark": "#B392F0" })}">ss</span><span style="${ssrRenderStyle({ "--shiki-light": "#005CC5", "--shiki-dark": "#79B8FF" })}"> -lntup</span></span>
<span class="line"></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#6A737D", "--shiki-dark": "#6A737D" })}"># Tailscale</span></span>
<span class="line"><span style="${ssrRenderStyle({ "--shiki-light": "#6F42C1", "--shiki-dark": "#B392F0" })}">tailscale</span><span style="${ssrRenderStyle({ "--shiki-light": "#032F62", "--shiki-dark": "#9ECBFF" })}"> status</span></span></code></pre></div></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("infrastructure/index.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  index as default
};
