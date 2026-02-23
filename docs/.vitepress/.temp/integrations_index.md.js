import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"Integration Overview","description":"","frontmatter":{},"headers":[],"relativePath":"integrations/index.md","filePath":"integrations/index.md"}');
const _sfc_main = { name: "integrations/index.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="integration-overview" tabindex="-1">Integration Overview <a class="header-anchor" href="#integration-overview" aria-label="Permalink to &quot;Integration Overview&quot;">​</a></h1><p>AUTOMATICON integrates with multiple external services for communication, CRM, telephony, and email.</p><h2 id="integration-status" tabindex="-1">Integration Status <a class="header-anchor" href="#integration-status" aria-label="Permalink to &quot;Integration Status&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Integration</th><th>Status</th><th>Purpose</th><th>Access Method</th></tr></thead><tbody><tr><td><a href="/integrations/telegram.html">Telegram</a></td><td>✅ Active</td><td>Agent communication (AUTOMATICON group)</td><td>Bot API (7 bots)</td></tr><tr><td><a href="/integrations/slack.html">Slack</a></td><td>✅ Active</td><td>Client operations (command-room)</td><td>Socket Mode + Web API</td></tr><tr><td><a href="/integrations/whatsapp.html">WhatsApp</a></td><td>✅ Active</td><td>Client messaging (Conversion + Retention)</td><td>Device-linked sessions</td></tr><tr><td><a href="/integrations/voiso.html">Voiso</a></td><td>✅ Active</td><td>Call center event processing</td><td>Webhook relay</td></tr><tr><td><a href="/integrations/crm.html">Dynamics 365 CRM</a></td><td>✅ Active</td><td>Client database (28,586 records)</td><td>Web API + Playwright ADFS</td></tr><tr><td><a href="/integrations/zoho.html">Zoho Mail</a></td><td>✅ Active</td><td>Business email (wealthgrowth.net)</td><td>Admin panel (browser)</td></tr></tbody></table><h2 id="architecture" tabindex="-1">Architecture <a class="header-anchor" href="#architecture" aria-label="Permalink to &quot;Architecture&quot;">​</a></h2><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>External Services                 AUTOMATICON                    Internal</span></span>
<span class="line"><span>─────────────────                 ──────────                     ────────</span></span>
<span class="line"><span>                                  </span></span>
<span class="line"><span>Telegram ──────── Bot API ──────→ Gateway ─────→ Agents</span></span>
<span class="line"><span>Slack ─────────── Socket Mode ──→ Gateway ─────→ Agents</span></span>
<span class="line"><span>WhatsApp ──────── Device Link ──→ Gateway ─────→ Relay Agents</span></span>
<span class="line"><span>Voiso ─────────── Webhook ──────→ Relay ───────→ Slack</span></span>
<span class="line"><span>CRM (D365) ←───── Web API ──────← Export Cron ─→ SQLite DB</span></span>
<span class="line"><span>Zoho Mail ←────── Browser ──────← Agents</span></span></code></pre></div><h2 id="key-data-flows" tabindex="-1">Key Data Flows <a class="header-anchor" href="#key-data-flows" aria-label="Permalink to &quot;Key Data Flows&quot;">​</a></h2><h3 id="client-operations-slack-↔-whatsapp" tabindex="-1">Client Operations (Slack ↔ WhatsApp) <a class="header-anchor" href="#client-operations-slack-↔-whatsapp" aria-label="Permalink to &quot;Client Operations (Slack ↔ WhatsApp)&quot;">​</a></h3><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>Employee posts in #c-wa-reqs</span></span>
<span class="line"><span>  → Agent looks up client TPID in SQLite DB</span></span>
<span class="line"><span>  → Agent sends WhatsApp message to client</span></span>
<span class="line"><span>  → Agent reacts ✅ on Slack</span></span></code></pre></div><h3 id="call-center-events-voiso-→-slack" tabindex="-1">Call Center Events (Voiso → Slack) <a class="header-anchor" href="#call-center-events-voiso-→-slack" aria-label="Permalink to &quot;Call Center Events (Voiso → Slack)&quot;">​</a></h3><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>Call event occurs in Voiso</span></span>
<span class="line"><span>  → Webhook POST to :8443</span></span>
<span class="line"><span>  → Relay looks up client in DB</span></span>
<span class="line"><span>  → Formatted message posted to #command-room</span></span></code></pre></div><h3 id="crm-data-sync" tabindex="-1">CRM Data Sync <a class="header-anchor" href="#crm-data-sync" aria-label="Permalink to &quot;CRM Data Sync&quot;">​</a></h3><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span>Every 4 hours (08:00, 12:00, 16:00, 20:00 UTC)</span></span>
<span class="line"><span>  → crm-export.js authenticates via ADFS</span></span>
<span class="line"><span>  → Fetches all records via Web API</span></span>
<span class="line"><span>  → Updates SQLite DB (28,586 records)</span></span>
<span class="line"><span>  → Preserves real phone numbers (avoids masked values)</span></span></code></pre></div><h2 id="credential-locations" tabindex="-1">Credential Locations <a class="header-anchor" href="#credential-locations" aria-label="Permalink to &quot;Credential Locations&quot;">​</a></h2><table tabindex="0"><thead><tr><th>Service</th><th>Credential File</th><th>Permissions</th></tr></thead><tbody><tr><td>Voiso Admin</td><td><code>vps/security/voiso-creds.md</code></td><td><code>600</code></td></tr><tr><td>Voiso Webhook</td><td><code>vps/security/voiso-webhook-creds.md</code></td><td><code>600</code></td></tr><tr><td>Zoho Mail</td><td><code>vps/security/zoho-mail-creds.md</code></td><td><code>600</code></td></tr><tr><td>CRM (D365)</td><td><code>vps/security/</code> (<a href="mailto:claw@tradingcrm.com" target="_blank" rel="noreferrer">claw@tradingcrm.com</a>)</td><td><code>600</code></td></tr></tbody></table><div class="warning custom-block"><p class="custom-block-title">WARNING</p><p>Never store credentials in chat logs or documentation. Always reference the file location, not the actual secrets.</p></div></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("integrations/index.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  index as default
};
