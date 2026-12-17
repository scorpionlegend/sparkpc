import { spawn, spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";

const edge = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const port = 9336;
const profile = path.join(os.tmpdir(), `sparkpc-inspect-${Date.now()}`);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const child = spawn(edge, ["--headless", "--disable-gpu", "--no-first-run", "--no-default-browser-check", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: ["ignore", "ignore", "ignore"] });
const cleanup = () => { try { spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" }); } catch { /* ignore */ } };
process.on("exit", cleanup);

async function getTargets() {
  for (let i = 0; i < 80; i += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (response.ok) {
        const list = await response.json();
        if (list.length) return list;
      }
    } catch { /* starting */ }
    await sleep(200);
  }
  throw new Error("No target");
}

class CDP {
  constructor(url) {
    this.ws = new WebSocket(url);
    this.id = 0;
    this.pending = new Map();
    this.events = new Map();
    this.ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        if (message.error) pending.reject(new Error(message.error.message));
        else pending.resolve(message.result);
      } else {
        const handlers = this.events.get(message.method);
        if (handlers) handlers.forEach((handler) => handler(message.params));
      }
    };
  }
  async open() { await new Promise((resolve, reject) => { this.ws.onopen = resolve; this.ws.onerror = reject; }); }
  send(method, params = {}) { return new Promise((resolve, reject) => { const id = ++this.id; this.pending.set(id, { resolve, reject }); this.ws.send(JSON.stringify({ id, method, params })); }); }
  once(method) { return new Promise((resolve) => { const handler = (params) => { const handlers = this.events.get(method) || []; this.events.set(method, handlers.filter((entry) => entry !== handler)); resolve(params); }; const handlers = this.events.get(method) || []; handlers.push(handler); this.events.set(method, handlers); }); }
}

const targets = await getTargets();
const cdp = new CDP((targets.find((target) => target.type === "page") || targets[0]).webSocketDebuggerUrl);
await cdp.open();
await cdp.send("Page.enable");
await cdp.send("Runtime.enable");
const loaded = cdp.once("Page.loadEventFired");
await cdp.send("Page.navigate", { url: "https://scorpionlegend.github.io/sparkpc/commander.html" });
await loaded;
await sleep(1200);

const result = await cdp.send("Runtime.evaluate", {
  expression: `(() => {
    const scope = document.querySelector('[data-platform-scope="shortcuts"]');
    scope.querySelector('[data-platform-tab="macos"]').click();
    const encode = (value) => [...value].map((ch) => ch.codePointAt(0) > 127 ? "U+" + ch.codePointAt(0).toString(16).toUpperCase() : ch).join("");
    return {
      macTab: scope.querySelector('[data-platform-tab="macos"]').outerHTML,
      rows: [...scope.querySelectorAll('.shortcut-row')].map((row) => ({
        label: row.firstElementChild.textContent.trim(),
        keys: [...row.querySelectorAll('kbd')].map((kbd) => ({ text: encode(kbd.textContent), html: encode(kbd.outerHTML) }))
      }))
    };
  })()`,
  returnByValue: true
});

console.log(JSON.stringify(result.result.value, null, 2));
cdp.ws.close();
cleanup();
