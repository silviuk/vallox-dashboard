#!/usr/bin/env node
// Local previews of the Boost fan-level display and confirmation dialogs.
// Usage: node tools/render/capture-boost.mjs [out-dir]
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const CHROME = process.env.CHROME || "google-chrome";
const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const PREVIEW = join(ROOT, "tools/render/index.html");
const PORT = Number(process.env.CAPTURE_PORT || 9540);
const PROFILE = mkdtempSync(join(tmpdir(), "vallox-boost-"));
const out = resolve(process.argv[2] || "/workspace/vallox-layout-previews");

const shots = [
  ["boost-display-light", "view=controller&animation=off", "light", 536, 900],
  ["boost-display-mobile-dark", "view=controller&animation=off&layout=phone&theme=dark", "mobile-dark", 390, 900],
  ["boost-display-de-light", "view=controller&animation=off&lang=de", "light", 536, 900],
  ["boost-confirm-start-light", "view=controller&animation=off&variant=idle&dialog=boost-start", "light", 536, 900],
  ["boost-confirm-start-mobile-dark", "view=controller&animation=off&variant=idle&dialog=boost-start&layout=phone&theme=dark", "mobile-dark", 390, 900],
  ["boost-confirm-start-de-light", "view=controller&animation=off&variant=idle&dialog=boost-start&lang=de", "light", 536, 900],
  ["boost-confirm-stop-light", "view=controller&animation=off&variant=active&dialog=boost-stop", "light", 536, 900],
  ["boost-confirm-stop-mobile-dark", "view=controller&animation=off&variant=active&dialog=boost-stop&layout=phone&theme=dark", "mobile-dark", 390, 900],
  ["boost-confirm-stop-de-light", "view=controller&animation=off&variant=active&dialog=boost-stop&lang=de", "light", 536, 900],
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
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  mkdirSync(out, { recursive: true });
  const base = new URL("file://" + PREVIEW).href;
  for (const [name, query, look, width, height] of shots) {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 2, mobile: look.includes("mobile") });
    const loaded = new Promise((r) => listeners.push((m) => m.method === "Page.loadEventFired" && r()));
    await send("Page.navigate", { url: `${base}?${query}` });
    await Promise.race([loaded, delay(8000)]);
    const expectDialog = query.includes("dialog=");
    let layout = null;
    for (let i = 0; i < 40; i++) {
      await delay(50);
      const raw = (await send("Runtime.evaluate", { expression: "document.body.dataset.layoutCheck", returnByValue: true })).result.value;
      if (!raw) continue;
      layout = JSON.parse(raw);
      if (!expectDialog || layout.dialog) break;
    }
    if (expectDialog && !layout?.dialog) throw new Error(`${name}: confirmation dialog did not open`);
    const display = expectDialog ? null : (await send("Runtime.evaluate", {
      expression: `document.querySelector("vallox-graphic-card")?.shadowRoot?.querySelector("[data-fan-display]")?.getAttribute("data-fan-display")`,
      returnByValue: true,
    })).result.value;
    if (!expectDialog && !display) throw new Error(`${name}: missing data-fan-display`);
    const w = width;
    const h = Math.min(height, Math.max(layout?.contentBottom || 0, layout?.dialog?.bottom + 24 || 0, 1));
    const { data } = await send("Page.captureScreenshot", {
      format: "png", fromSurface: true, captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: w, height: h, scale: 1 },
    });
    const file = join(out, `${name}.png`);
    writeFileSync(file, Buffer.from(data, "base64"));
    console.log(`${file}: ${w}x${h}${display ? ` display=${display}` : ""}${layout?.dialog ? ` dialog@${layout.dialog.top}-${layout.dialog.bottom}` : ""}`);
  }
  ws.close();
} finally { cleanup(); }
