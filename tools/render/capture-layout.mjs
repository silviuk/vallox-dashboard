#!/usr/bin/env node
// Local-only preview PNGs for exchanger layout options (headless Chrome over CDP, no network).
// Usage: node tools/render/capture-layout.mjs <out-dir> [name=query ...]
// Without name=query pairs it renders the default layout and the 500 SE layout, each as
// light desktop and dark phone, with the same sample values. Cropped to the content bounds.
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const CHROME = process.env.CHROME || "google-chrome";
const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const PREVIEW = join(ROOT, "tools/render/index.html");
const PORT = Number(process.env.CAPTURE_PORT || 9530);
const PROFILE = mkdtempSync(join(tmpdir(), "vallox-layout-"));
const out = resolve(process.argv[2] || join(tmpdir(), "vallox-layout-previews"));
const sets = process.argv.slice(3).map((a) => a.split(/=(.*)/s).slice(0, 2));
const variants = sets.length ? sets : [
  ["default", "sample=500se"],
  ["500se", "sample=500se&exchanger=outdoor_right"],
];
const looks = [
  ["light", "", 1200, 1600, false],
  ["mobile-dark", "&layout=phone&theme=dark", 390, 1400, true],
];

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
  const base = new URL("file://" + PREVIEW).href;
  for (const [name, query] of variants) for (const [look, extra, width, height, mobile] of looks) {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
    const loaded = new Promise((r) => listeners.push((m) => m.method === "Page.loadEventFired" && r()));
    await send("Page.navigate", { url: `${base}?animation=on&${query}${extra}` });
    await Promise.race([loaded, delay(8000)]);
    await delay(300);
    // Freeze the animation at 40% of its cycle so a still frame shows motion.
    await send("Runtime.evaluate", { expression: `for (const c of document.querySelectorAll("vallox-graphic-card")) for (const el of c.shadowRoot.querySelectorAll(".flow,.spin")) for (const a of el.getAnimations()) { const d = a.effect.getComputedTiming().duration; if (d > 0) a.currentTime = d * 0.4; }` });
    await delay(50);
    const m = (await send("Runtime.evaluate", { expression: "document.body.dataset.layoutCheck", returnByValue: true })).result.value;
    const lc = JSON.parse(m);
    const w = mobile ? 390 : Number(lc.width), h = Number(lc.contentBottom);
    const { data } = await send("Page.captureScreenshot", { format: "png", fromSurface: true, captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: h, scale: 1 } });
    const file = join(out, `exchanger-${name}-${look}.png`);
    writeFileSync(file, Buffer.from(data, "base64"));
    console.log(`${file}: ${w}x${h}`);
  }
  ws.close();
} finally { cleanup(); }
