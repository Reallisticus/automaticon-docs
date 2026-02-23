import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.1tPrXgE0.js";
const __pageData = JSON.parse('{"title":"","description":"","frontmatter":{"layout":"home","hero":{"name":"AUTOMATICON","text":"Multi-Agent Command Center","tagline":"Orchestrate, coordinate, and observe AI agents at scale — from a single dashboard.","image":{"src":"/hero-brain.svg","alt":"AUTOMATICON Brain Visualization"},"actions":[{"theme":"brand","text":"Get Started →","link":"/guide/"},{"theme":"alt","text":"Dashboard","link":"/dashboard/"},{"theme":"alt","text":"Coordination","link":"/coordination/"}]},"features":[{"icon":"🧠","title":"Brain Dashboard","details":"3D neural visualization of your agent network. Click any node for full management — model switching, file editing, terminal access, live chat."},{"icon":"🎯","title":"Coordination Engine","details":"Task queue with enforcement, atomic claims, priority escalation, watchdog monitoring, and intelligent routing across agents."},{"icon":"🤖","title":"Multi-Agent Orchestration","details":"7+ specialized agents with distinct models, skills, and personalities. Spawn, delegate, and coordinate complex work in parallel."},{"icon":"⌨️","title":"Integrated Terminal","details":"Full bash shell access from the dashboard. Run openclaw commands, manage infrastructure, debug in real-time."},{"icon":"🔗","title":"Deep Integrations","details":"Voiso call center, Dynamics 365 CRM, Slack, WhatsApp, Zoho Mail, Telegram — all wired through a unified operator system."},{"icon":"🔒","title":"Zero-Trust Security","details":"Everything behind Tailscale. No public exposure except one webhook endpoint with 7 security layers."}]},"headers":[],"relativePath":"index.md","filePath":"index.md"}');
const _sfc_main = { name: "index.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("index.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  index as default
};
