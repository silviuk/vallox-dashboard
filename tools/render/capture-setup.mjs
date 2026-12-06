#!/usr/bin/env node
// Local-only preview PNGs for the setup wizard and the dashboards it produces (headless Chrome over CDP, no network).
// Usage: node tools/render/capture-setup.mjs <out-dir> name=page:query [name=page:query ...]
//   page is "wizard" (wizard.html) or "index" (index.html); query is the page's query string.
// Each entry is written as <name>-light.png (desktop) and <name>-mobile-dark.png (390 px phone, dark theme).
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const CHROME = process.env.CHROME || "google-chrome";
const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const PORT = Number(process.env.CAPTURE_PORT || 9531);
const PROFILE = mkdtempSync(join(tmpdir(), "vallox-setup-"));
const out = resolve(process.argv[2] || join(tmpdir(), "vallox-setup-previews"));
const entries = process.argv.slice(3).map((a) => { const [name, rest] = a.split(/=(.*)/s); const [page, query = ""] = rest.split(/:(.*)/s); return { name, page, query }; });
const looks = [["light", "", 600, 1600], ["mobile-dark", "&layout=phone&theme=dark", 390, 1600]];

const chrome = spawn(CHROME, [
  "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
  "--disable-background-networking", "--host-resolver-rules=MAP * ~NOTFOUND",
  `--remote-debugging-port=${PORT}`, "--remote-debugging-address=127.0.0.1",
  `--user-data-dir=${PROFILE}`, "about:blank",
], { stdio: "ignore" });
const cleanup = () => { try { chrome.kill("SIGKILL"); } catch {} try { rmSync(PROFILE, { recursive: true, force: true }); } catch {} };
process.on("exit", cleanup);

async function waitJson(url) {
  for (let i = 0; i < 50; i++) { try { const r = await fetch(url); if (r.ok) return await r.json(); } catch {} await delay(100); }
  throw new Error("CDP not ready");
}
try {
  const targets = await waitJson(`http://127.0.0.1:${PORT}/json/list`);
  const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map(); const listeners = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg.result); pending.delete(msg.id); }
    listeners.forEach((f) => f(msg));
  };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
  mkdirSync(out, { recursive: true });
  for (const { name, page, query } of entries) for (const [look, extra, width, height] of looks) {
    const base = new URL("file://" + join(ROOT, "tools/render", page === "wizard" ? "wizard.html" : "index.html")).href;
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
    const loaded = new Promise((r) => listeners.push((m) => m.method === "Page.loadEventFired" && r()));
    await send("Page.navigate", { url: `${base}?animation=on&${query}${extra}` });
    await Promise.race([loaded, delay(8000)]);
    await delay(400);
    await send("Runtime.evaluate", { expression: `for (const c of document.querySelectorAll("vallox-graphic-card")) for (const el of c.shadowRoot.querySelectorAll(".flow,.spin")) for (const a of el.getAnimations()) { const d = a.effect.getComputedTiming().duration; if (d > 0) a.currentTime = d * 0.4; }` });
    await delay(50);
    const size = JSON.parse((await send("Runtime.evaluate", { returnByValue: true, expression: page === "wizard"
      ? "JSON.stringify({w: document.body.offsetWidth, h: Math.ceil(document.querySelector('#host').getBoundingClientRect().bottom + 20)})"
      : "(() => { const l = JSON.parse(document.body.dataset.layoutCheck); return JSON.stringify({w: l.width, h: l.contentBottom}); })()" })).result.value);
    const { data } = await send("Page.captureScreenshot", { format: "png", fromSurface: true, captureBeyondViewport: true, clip: { x: 0, y: 0, width: Number(size.w), height: Number(size.h), scale: 1 } });
    const file = join(out, `${name}-${look}.png`);
    writeFileSync(file, Buffer.from(data, "base64"));
    console.log(`${file}: ${size.w}x${size.h}`);
  }
  ws.close();
} finally { cleanup(); }
