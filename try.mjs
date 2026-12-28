// Opens the installed app once: does its window come, does the engine answer, does a page open?
import { execSync } from "node:child_process"; import { writeFileSync } from "node:fs";
const nap = (s) => new Promise((r) => setTimeout(r, s * 1000)); let tab, ok = false;
for (let i = 0; i < 100 && !tab; i++) { try { tab = (await (await fetch("http://127.0.0.1:9333/json")).json()).find((t) => t.type === "page" && !t.url.startsWith("devtools")); } catch { /* not yet */ } await nap(2); }
if (!tab) { console.log("no window"); process.exit(1); }
const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r)); let n = 0; const wait = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); wait.get(d.id)?.(d.result); };
const ask = (method, params = {}) => new Promise((r) => { wait.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const run = async (expression) => (await ask("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.value;
for (let i = 0; i < 90 && !ok; i++) {
  await nap(2);
  for (const l of execSync("lsof -nP -iTCP -sTCP:LISTEN || true").toString().split("\n")) { const p = l.match(/^SXEngine.*127\.0\.0\.1:(\d+)/)?.[1]; if (p) try { const r = await fetch(`http://127.0.0.1:${p}/health`); if (r.ok) { ok = true; console.log("engine answers", r.status, l.split(/\s+/)[0]); break; } } catch { /* not yet */ } }
}
await nap(15);
const shot = async (name) => writeFileSync(`out/${name}.png`, Buffer.from((await ask("Page.captureScreenshot")).data, "base64"));
const text = await run("document.body.innerText"); console.log("letters on the page:", text?.length); console.log(text?.slice(0, 900)); await shot("start");
for (const p of ["thumbnail", "banner", "caption-studio"]) { await run(`location.hash = ${JSON.stringify("#/" + p)}`); await nap(4); await shot(p); }
console.log(execSync("ps -axo arch,comm 2>/dev/null | grep -i 'SX' | grep -v grep || true").toString()); 
process.exit(ok && text?.length > 200 ? 0 : 1);
