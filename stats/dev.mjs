// The whole thing on this computer, with invented visitors: node dev.mjs, then http://localhost:8788
import { createServer } from "node:http";
import worker, { sha } from "./worker.js";
import { assets, d1 } from "./local.mjs";
const DB = d1(), port = Number(process.env.PORT ?? 8788), env = { DB, ASSETS: assets, SITES: "http://localhost:3000,http://localhost:3104", UTC_OFFSET_HOURS: "3", DEMO: "1", PASSWORD_HASH: await sha("local") };
{ let s = 7; const r = () => ((s = (s * 48271) % 2147483647) / 2147483647), pick = (l) => { let k = r() * l.reduce((p, x) => p + x[1], 0); return l.find((x) => (k -= x[1]) < 0)?.[0] ?? l[0][0]; }, now = Math.floor(Date.now() / 1000), put = DB.raw.prepare("INSERT INTO views (key, at, day, path, source, country, device, browser, system, visitor, secs, depth) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)");
  DB.raw.exec("BEGIN");
  for (let d = 139; d >= 0; d--) for (let v = Math.round((8 + 22 * r()) * (1 + (139 - d) / 90) * (d % 31 === 9 ? 3.4 : 1)); v > 0; v--) {
    let at = now - d * 86400 - Math.floor(Math.abs(r() - 0.4) * 60000); const who = `${d}-${v}`, from = pick([["Direct", 5], ["google.com", 6], ["news.ycombinator.com", d % 31 === 9 ? 40 : 1], ["t.co", 3], ["github.com", 2], ["metu.edu.tr", 2]]), c = pick([["TR", 9], ["US", 6], ["DE", 3], ["GB", 2], ["NL", 1], ["IN", 2], ["??", 0.4]]), [dev, br, sys] = pick([[["Computer", "Chrome", "Windows"], 5], [["Computer", "Firefox", "Linux"], 3], [["Computer", "Safari", "macOS"], 3], [["Phone", "Safari", "iOS"], 4], [["Phone", "Chrome", "Android"], 4], [["Tablet", "Safari", "iOS"], 0.5]]);
    for (let n = 1 + Math.floor(r() * r() * 5); n > 0; n--, at += 90) { const done = r() < 0.8; put.run(crypto.randomUUID(), at, new Date((at + 10800) * 1000).toISOString().slice(0, 10), pick([["/", 6], ["/blog/", 4], ["/blog/what-mary-had-not-seen/", 5], ["/blog/shapes-under-the-door/", 4], ["/blog/a-sentence-that-talks-about-itself/", 4], ["/courses/", 2], ["/courses/math-119/", 3]]), from, c, dev, br, sys, who, done ? Math.floor(10 + 400 * r() * r()) : null, done ? Math.floor(100 * Math.sqrt(r())) : null); }
  }
  DB.raw.exec("COMMIT"); }
createServer(async (q, s) => {
  const parts = []; for await (const p of q) parts.push(p); const host = q.headers.host ?? `localhost:${port}`;
  const r = await worker.fetch(new Request(`http://${host}${q.url}`, { method: q.method, headers: { ...Object.fromEntries(Object.entries(q.headers).filter(([k]) => !["connection", "host", "content-length", "transfer-encoding"].includes(k))), "cf-connecting-ip": q.socket.remoteAddress ?? "" }, body: ["GET", "HEAD"].includes(q.method) ? undefined : Buffer.concat(parts) }), env);
  s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(Buffer.from(await r.arrayBuffer()));
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}  password: local  (invented numbers)`));
