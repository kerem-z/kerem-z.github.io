// Contact sheet of one category, through geckodriver and headless Firefox. One run at a time (lock file).
// Usage: node scripts/animations/shot.mjs <category> [from=0] [count=24] [seconds=3] [dark] [--name "text"] [--out dir]
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync, openSync, closeSync, unlinkSync, statSync } from "node:fs";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const argv = process.argv.slice(2);
const take = (k) => { const i = argv.indexOf(k); return i < 0 ? null : argv.splice(i, 2)[1]; };
const name = take("--name") || "", out = take("--out") || join(tmpdir(), "animation-shots");
const di = argv.indexOf("dark"), dark = di >= 0 && !!argv.splice(di, 1);
const [cat, from = "0", count = "24", secs = "3"] = argv;
const DIR = join(dirname(fileURLToPath(import.meta.url)), "../../components/animations");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const LOCK = join(tmpdir(), "animation-shot.lock");
for (;;) {
  try { closeSync(openSync(LOCK, "wx")); break; } catch {
    try { if (Date.now() - statSync(LOCK).mtimeMs > 120000) unlinkSync(LOCK); } catch {}
    await sleep(500);
  }
}
const page = `<!doctype html><html data-theme="${dark ? "dark" : "light"}"><meta charset="utf-8"><style>
body{margin:0;padding:8px;background:${dark ? "#12110f" : "#f4f1ea"};color:${dark ? "#ece8df" : "#1a1a17"};font:12px sans-serif;display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
.s{aspect-ratio:4/3;background:${dark ? "#181714" : "#faf8f3"};border:1px solid #8884;overflow:hidden}.s[data-error]{outline:4px solid red}p{margin:2px 0 0}</style>
<script type="module">
import {mount} from "/runtime.js"; import cat from "/cats/${cat}.js";
window.errs=[];
const list=cat.items.map((x,i)=>[i,x]).filter(([i,x])=>${JSON.stringify(name)}?x.name.toLowerCase().includes(${JSON.stringify(name.toLowerCase())}):i>=${+from}&&i<${+from + +count});
window.hosts=list.map(([i,x])=>{const d=document.createElement("div");d.innerHTML='<div class="s"></div><p></p>';d.lastChild.textContent=i+" "+x.name;document.body.append(d);d.firstChild.dataset.name=x.name;mount(d.firstChild,x);return d.firstChild});
window.ready=true;</script></html>`;
const server = createServer((q, r) => {
  const p = q.url.split("?")[0];
  if (p === "/") return r.end(page);
  try { const b = readFileSync(join(DIR, p.replace(/\.\./g, ""))); r.setHeader("content-type", "text/javascript"); r.end(b); } catch { r.statusCode = 404; r.end(); }
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const port = 20000 + Math.floor(Math.random() * 20000);
const gd = spawn("geckodriver", ["--port", String(port), "--websocket-port", String(port + 1)], { stdio: "ignore" });
const wd = async (method, path, body) => {
  const res = await fetch(`http://127.0.0.1:${port}${path}`, { method, body: body && JSON.stringify(body), headers: { "content-type": "application/json" } });
  const v = (await res.json()).value;
  if (v && v.error) throw new Error(v.message);
  return v;
};
let sid;
try {
  for (let i = 0; ; i++) { try { await wd("GET", "/status"); break; } catch (e) { if (i > 40) throw e; await sleep(250); } }
  sid = (await wd("POST", "/session", { capabilities: { alwaysMatch: { "moz:firefoxOptions": { args: ["-headless", "--width=1560", "--height=1100"], prefs: { "webgl.force-enabled": true, "ui.prefersReducedMotion": 0 } } } } })).sessionId;
  await wd("POST", `/session/${sid}/url`, { url: `http://127.0.0.1:${server.address().port}/` });
  await sleep(+secs * 1000);
  const report = await wd("POST", `/session/${sid}/execute/sync`, { args: [], script: `
    if(!window.ready) return {fatal:"module did not load (syntax error or bad import)"};
    const blank=[];for(const h of hosts){const c=h.querySelector("canvas");if(!c)continue;const g=c.getContext("2d"),d=g.getImageData(0,0,c.width,c.height).data;let a=-1,same=true;for(let i=0;i<d.length;i+=4*97){const v=d[i]*65536+d[i+1]*256+d[i+2]+d[i+3]*16777216;if(a<0)a=v;else if(v!==a){same=false;break}}if(same)blank.push(h.dataset.name)}
    return {tiles:hosts.length,errors:hosts.filter(h=>h.dataset.error).map(h=>h.dataset.name+": "+h.dataset.error),blank}` });
  const png = await wd("GET", `/session/${sid}/screenshot/full`).catch(() => wd("GET", `/session/${sid}/moz/screenshot/full`));
  mkdirSync(out, { recursive: true });
  const file = join(out, `${cat}-${name ? "name" : from}${dark ? "-dark" : ""}.png`);
  writeFileSync(file, Buffer.from(png, "base64"));
  console.log(JSON.stringify(report, null, 1)); console.log(file);
} finally {
  if (sid) await wd("DELETE", `/session/${sid}`).catch(() => {});
  gd.kill(); server.close();
  try { unlinkSync(LOCK); } catch {}
}
process.exit(0);
