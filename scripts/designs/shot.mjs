// Opens every design in headless Firefox, reports script errors and sideways overflow, and saves pictures.
// Usage: node scripts/designs/shot.mjs <out dir> [prefix or id, comma separated] [width] ; pictures at scroll 0, 0.5 and 1
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { spawn } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { PAGES, build } from "../../components/designs/index.js";
const [out, want = "", width = "1280"] = process.argv.slice(2);
const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const list = PAGES.flatMap((p) => p.items).filter((d) => !want || want.split(",").some((w) => d.id === w || (w.length === 1 && d.id[0] === w)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const types = { svg: "image/svg+xml", gif: "image/gif", jpg: "image/jpeg", png: "image/png" };
const server = createServer((q, r) => {
  const d = list.find((x) => q.url === `/${x.id}`);
  if (d) { r.setHeader("content-type", "text/html; charset=utf-8"); return r.end(build(d).replace("<style>", `<script>window.errs=[];addEventListener("error",e=>errs.push(e.message||("missing "+e.target.src)),true);addEventListener("unhandledrejection",e=>errs.push(String(e.reason)))</script><style>`)); }
  try { const b = readFileSync(join(root, "public", q.url.replace(/\.\./g, ""))); r.setHeader("content-type", types[q.url.split(".").pop()] || "application/octet-stream"); r.end(b); } catch { r.statusCode = 404; r.end(); }
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const port = 20000 + Math.floor(Math.random() * 20000);
const gd = spawn("geckodriver", ["--port", String(port), "--websocket-port", String(port + 1)], { stdio: "ignore" });
const wd = async (method, path, body) => { const v = (await (await fetch(`http://127.0.0.1:${port}${path}`, { method, body: body && JSON.stringify(body), headers: { "content-type": "application/json" } })).json()).value; if (v && v.error) throw new Error(v.message); return v; };
let sid;
mkdirSync(out, { recursive: true });
try {
  for (let i = 0; ; i++) { try { await wd("GET", "/status"); break; } catch (e) { if (i > 40) throw e; await sleep(250); } }
  sid = (await wd("POST", "/session", { capabilities: { alwaysMatch: { "moz:firefoxOptions": { args: ["-headless"], prefs: { "ui.prefersReducedMotion": 0 } } } } })).sessionId;
  const run = (script, ...args) => wd("POST", `/session/${sid}/execute/sync`, { script, args });
  await wd("POST", `/session/${sid}/window/rect`, { width: +width, height: 885 });
  let bad = 0;
  for (const d of list) {
    await wd("POST", `/session/${sid}/url`, { url: `http://127.0.0.1:${server.address().port}/${d.id}` });
    await sleep(d.id==="T9"?2600:700);
    const max = await run("return document.documentElement.scrollHeight-innerHeight");
    for (const [k, p] of (max > 60 ? [0, 0.5, 1] : [0]).entries()) {
      if (p) { await run("scrollTo({top:arguments[0],behavior:'instant'})", max * p); await sleep(900); }
      writeFileSync(join(out, `${d.id}-${k}.png`), Buffer.from(await wd("GET", `/session/${sid}/screenshot`), "base64"));
    }
    const r = await run("return {errs,side:document.documentElement.scrollWidth-innerWidth}");
    if (r.errs.length || r.side > 1) { bad++; console.log(d.id, JSON.stringify(r)); }
  }
  console.log(`${list.length} designs, ${bad} with problems`);
} finally { if (sid) await wd("DELETE", `/session/${sid}`).catch(() => {}); gd.kill(); server.close(); }
