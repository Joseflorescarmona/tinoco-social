// Minimal Chrome DevTools driver for recording Reels of the live games (headless, phone size 360x640 @3x = 1080x1920).
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export async function open() {
  const dir = mkdtempSync(join(tmpdir(), "reel-")), port = 9400 + Math.floor(Math.random() * 400);
  const proc = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, "--user-data-dir=" + dir, "--autoplay-policy=no-user-gesture-required", "--mute-audio", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
  let tabs; for (let i = 0; i < 60 && !tabs; i++) { await wait(250); try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); } catch {} }
  const ws = new WebSocket(tabs.find((t) => t.type === "page").webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d.result ?? d.error); pend.delete(d.id); } };
  const cmd = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (e) => (await cmd("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true }))?.result?.value;
  await cmd("Page.enable"); await cmd("Runtime.enable");
  await cmd("Emulation.setDeviceMetricsOverride", { width: 360, height: 640, deviceScaleFactor: 3, mobile: false });
  const go = async (url) => { await cmd("Page.navigate", { url }); for (let i = 0; i < 80 && (await ev("document.readyState")) !== "complete"; i++) await wait(100); await wait(800); };
  const mouse = (type, x, y, down) => cmd("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons: down ? 1 : 0, clickCount: 1, pointerType: "mouse" });
  const tap = async (x, y) => { await mouse("mouseMoved", x, y, false); await mouse("mousePressed", x, y, true); await wait(40); await mouse("mouseReleased", x, y, false); };
  const center = (sel) => ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();return r.width?{x:r.x+r.width/2,y:r.y+r.height/2}:null})()`);
  const click = async (sel) => { const p = await center(sel); if (!p) throw new Error("missing " + sel); await tap(p.x, p.y); };
  const drag = async (pts, step = 30) => {
    await mouse("mouseMoved", pts[0][0], pts[0][1], false); await mouse("mousePressed", pts[0][0], pts[0][1], true);
    for (const [x, y] of pts.slice(1)) { await mouse("mouseMoved", x, y, true); await wait(step); }
    const [x, y] = pts[pts.length - 1]; await mouse("mouseReleased", x, y, false);
  };
  const shot = async () => Buffer.from((await cmd("Page.captureScreenshot", { format: "jpeg", quality: 88 })).data, "base64");
  const close = () => { try { ws.close(); } catch {} proc.kill("SIGKILL"); setTimeout(() => rmSync(dir, { recursive: true, force: true }), 500); };
  return { cmd, ev, go, tap, click, drag, center, shot, close };
}
