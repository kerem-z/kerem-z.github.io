import test from "node:test";
import assert from "node:assert/strict";
import worker, { agent, cell, cleanPath, cleanSource, LIMITS, sha } from "../worker.js";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { assets, d1 } from "../local.mjs";

const SITE = "https://site.test", HOME = "https://stats.test", UA = "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0", PASS = "right-password";
const setup = async () => ({ DB: d1(), ASSETS: assets, SITES: SITE, UTC_OFFSET_HOURS: "3", PASSWORD_HASH: await sha(PASS) });
const key = () => crypto.randomUUID(), rows = (env, sql = "SELECT * FROM views ORDER BY id") => env.DB.raw.prepare(sql).all();
async function send(env, body, headers = {}, cf = { country: "TR" }) { const r = new Request(HOME + "/v", { method: "POST", headers: { origin: SITE, "user-agent": UA, "cf-connecting-ip": "203.0.113.7", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) }); Object.defineProperty(r, "cf", { value: cf }); const a = await worker.fetch(r, env); assert.equal(a.status, 204); }
const call = (env, path, { method = "GET", body, cookie, origin = method === "POST" ? HOME : undefined, ip = "198.51.100.1" } = {}) => worker.fetch(new Request(HOME + path, { method, body, headers: { "cf-connecting-ip": ip, ...(cookie && { cookie }), ...(origin && { origin }) } }), env);
const login = async (env, password = PASS, o = {}) => call(env, "/api/sign-in", { method: "POST", body: JSON.stringify({ password }), ...o });
const enter = async (env) => (await login(env)).headers.get("set-cookie").split(";")[0];
const add = (env, x) => { const v = { key: key(), at: Math.floor(Date.now() / 1000), day: "2026-05-01", path: "/", source: "Direct", country: "TR", device: "Phone", browser: "Safari", system: "iOS", visitor: "v", secs: null, depth: null, ...x }; env.DB.raw.prepare(`INSERT INTO views (${Object.keys(v)}) VALUES (${Object.keys(v).map(() => "?")})`).run(...Object.values(v)); };

test("a view is stored without address or user agent, and the end is added", async () => {
  const env = await setup(), k = key(); await send(env, { type: "view", key: k, path: "/blog/x?secret=1", ref: "https://www.google.com/search?q=private" }); await send(env, { type: "end", key: k, secs: 42.4, depth: 91 }); await send(env, { type: "end", key: k, secs: 10, depth: 20 });
  const [r] = rows(env); assert.equal(r.path, "/blog/x/"); assert.equal(r.source, "google.com"); assert.equal(r.country, "TR"); assert.equal(r.browser, "Firefox"); assert.equal(r.secs, 42); assert.equal(r.depth, 91);
  const all = JSON.stringify([rows(env), rows(env, "SELECT * FROM attempts")]); for (const s of ["203.0.113.7", "Mozilla", "private", "secret"]) assert.ok(!all.includes(s), s);
});
test("what must not be counted is not counted", async () => {
  const env = await setup(), v = () => ({ type: "view", key: key(), path: "/" });
  for (const h of [{ origin: "https://evil.test" }, { origin: "null" }, { "user-agent": "Googlebot/2.1" }, { "user-agent": "" }, { dnt: "1" }, { "sec-gpc": "1" }]) await send(env, v(), h);
  for (const b of ["", "{", "[]", "null", "7", { type: "view", path: "/" }, { ...v(), key: "x' OR 1=1" }, { ...v(), path: "//evil" }, { ...v(), path: "/<script>" }, { ...v(), path: 5 }, { ...v(), type: "other" }, { ...v(), pad: "x".repeat(2000) }]) await send(env, b);
  assert.equal(rows(env).length, 0);
});
test("an odd country or a repeated key does no harm", async () => { const env = await setup(), k = key(); await send(env, { type: "view", key: k, path: "/" }, {}, null); await send(env, { type: "view", key: k, path: "/again" }); assert.equal(rows(env).length, 1); assert.equal(rows(env)[0].country, "??"); });
test("visitors: the same on one day, unlinkable on the next", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-05-01T10:00:00Z") }); const env = await setup(), v = () => ({ type: "view", key: key(), path: "/" });
  await send(env, v()); await send(env, v()); await send(env, v(), { "cf-connecting-ip": "203.0.113.8" }); t.mock.timers.setTime(Date.parse("2026-05-01T21:30:00Z")); await send(env, v()); // 00:30 in Türkiye
  const r = rows(env); assert.equal(r[0].visitor, r[1].visitor); assert.notEqual(r[0].visitor, r[2].visitor); assert.notEqual(r[0].visitor, r[3].visitor); assert.equal(r[3].day, "2026-05-02");
  const days = rows(env, "SELECT * FROM days ORDER BY day"); assert.equal(days[0].salt, null); assert.equal(days[0].views, 3); assert.match(days[1].salt, /^[0-9a-f]{64}$/);
});
test("limits for a visitor and for a day", async () => {
  const env = await setup(), v = () => ({ type: "view", key: key(), path: "/" }); for (let i = 0; i < LIMITS.perMinute + 8; i++) await send(env, v()); assert.equal(rows(env).length, LIMITS.perMinute);
  env.DB.raw.exec(`UPDATE days SET views = ${LIMITS.perDay}`); await send(env, v(), { "cf-connecting-ip": "203.0.113.99" }); assert.equal(rows(env).length, LIMITS.perMinute);
});
test("a broken database is invisible to visitors, and the panel says so without details", async (t) => {
  t.mock.method(console, "error", () => {}); const env = { ...(await setup()), DB: { prepare() { throw new Error("SECRET DETAIL"); } } }; await send(env, { type: "view", key: key(), path: "/" });
  const r = await login(env); assert.equal(r.status, 500); assert.ok(!(await r.text()).includes("SECRET"));
});
test("nothing opens without a session", async () => {
  const env = await setup(); for (const p of ["/api/stats", "/api/views.csv", "/api/other"]) for (const cookie of [undefined, "__Host-panel=", "__Host-panel=" + "0".repeat(64), "__Host-panel=' OR 1=1"]) assert.equal((await call(env, p, { cookie })).status, 401);
  for (const p of ["/api/sign-out", "/api/sign-out-everywhere"]) assert.equal((await call(env, p, { method: "POST" })).status, 401);
});
test("sign in, cookie, sign out", async () => {
  const env = await setup(), r = await login(env), c = r.headers.get("set-cookie"); assert.equal(r.status, 200); for (const w of ["__Host-", "Secure", "HttpOnly", "SameSite=Strict", "Path=/"]) assert.ok(c.includes(w), w);
  const a = c.split(";")[0], b = await enter(env); assert.equal(rows(env, "SELECT * FROM sessions").some((s) => a.includes(s.token)), false, "only the hash is stored");
  assert.equal((await call(env, "/api/stats", { cookie: a })).status, 200); await call(env, "/api/sign-out", { method: "POST", cookie: a }); assert.equal((await call(env, "/api/stats", { cookie: a })).status, 401); assert.equal((await call(env, "/api/stats", { cookie: b })).status, 200);
  const d = await enter(env); await call(env, "/api/sign-out-everywhere", { method: "POST", cookie: d }); for (const x of [b, d]) assert.equal((await call(env, "/api/stats", { cookie: x })).status, 401);
});
test("a session ends by itself", async (t) => { t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-05-01T10:00:00Z") }); const env = await setup(), c = await enter(env); t.mock.timers.setTime(Date.now() + LIMITS.session * 1000 - 5000); assert.equal((await call(env, "/api/stats", { cookie: c })).status, 200); t.mock.timers.setTime(Date.now() + 10000); assert.equal((await call(env, "/api/stats", { cookie: c })).status, 401); });
test("guessing is locked, also in parallel, only for that address, and not for ever", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-05-01T10:00:00Z") }); const env = await setup(), s = (await Promise.all(Array.from({ length: 20 }, () => login(env, "wrong")))).map((r) => r.status); assert.equal(s.filter((x) => x === 401).length, LIMITS.tries); assert.equal(s.filter((x) => x === 429).length, 20 - LIMITS.tries);
  assert.equal((await login(env)).status, 429, "the right password does not pass the lock"); assert.equal((await login(env, PASS, { ip: "198.51.100.2" })).status, 200); t.mock.timers.setTime(Date.now() + LIMITS.lock * 1000 + 1000); assert.equal((await login(env)).status, 200);
});
test("other sites cannot act, and a missing password closes the door", async () => {
  const env = await setup(); assert.equal((await login(env, PASS, { origin: "https://evil.test" })).status, 403); const c = await enter(env); assert.equal((await call(env, "/api/sign-out", { method: "POST", cookie: c, origin: "https://evil.test" })).status, 403);
  for (const h of [undefined, "", "short"]) assert.equal((await login({ ...env, PASSWORD_HASH: h }, "")).status, 503); for (const b of ["", "{}", '{"password":[1]}', "x".repeat(5000)]) assert.equal((await call(env, "/api/sign-in", { method: "POST", body: b, ip: "192.0.2." + b.length % 200 })).status, 401);
});
test("the numbers agree with a count by hand", async () => {
  const env = await setup(); add(env, { visitor: "a", secs: 10, depth: 95 }); add(env, { visitor: "a", secs: 30, depth: 10, path: "/p/" }); add(env, { visitor: "b", secs: 50, depth: 90, country: "DE" }); add(env, { visitor: "b" }); add(env, { visitor: "c", day: "2026-05-03", secs: 70, depth: 0 }); add(env, { day: "2026-04-29" });
  const c = await enter(env), get = async (q) => (await call(env, "/api/stats?" + q, { cookie: c })).json(), d = await get("from=2026-05-01&to=2026-05-03");
  assert.deepEqual(d.total, { views: 5, visitors: 3, finished: 0.5, secs: 50 }); assert.equal(d.before, null, "the period before is not complete"); assert.deepEqual(d.series.map((x) => [x.name, x.views, x.visitors]), [["2026-05-01", 4, 2], ["2026-05-02", 0, 0], ["2026-05-03", 1, 1]]);
  assert.deepEqual(d.lists.path, [{ name: "/", views: 4, visitors: 3, secs: 50, finished: 2 / 3 }, { name: "/p/", views: 1, visitors: 1, secs: 30, finished: 0 }]); assert.equal(d.week.reduce((s, x) => s + x.views, 0), 5);
  const f = await get("from=2026-05-01&to=2026-05-03&country=DE&path=/"); assert.equal(f.total.views, 1); assert.equal((await get("from=2026-05-01&to=2026-05-03&path=' OR 1=1 --")).total.views, 0); assert.equal((await get("from=2026-05-01&to=2026-05-01")).series.length, 24); assert.equal((await get("from=2026-05-02&to=2026-05-03")).before.views, 4);
  const e = await get("from=2025-01-01&to=2025-01-05"); assert.deepEqual(e.total, { views: 0, visitors: 0, finished: null, secs: null });
  for (const q of ["from=2026-02-30&to=2026-05-01", "from=2026-05-02&to=2026-05-01", "from=1990-01-01&to=2026-05-01", "from=x&to=y"]) assert.equal((await call(env, "/api/stats?" + q, { cookie: c })).status, 400, q);
});
test("hours that have not come yet are not shown as zero", async (t) => { t.mock.timers.enable({ apis: ["Date"], now: Date.parse("2026-05-01T10:30:00Z") }); const env = await setup(), d = await (await call(env, "/api/stats?from=2026-05-01", { cookie: await enter(env) })).json(); assert.equal(d.series.at(-1).name, "2026-05-01 13"); assert.equal(d.series.length, 14); });
test("weekday and hour are local", async () => { const env = await setup(); add(env, { at: Date.parse("2026-05-03T22:30:00Z") / 1000, day: "2026-05-04" }); const d = await (await call(env, "/api/stats?from=2026-05-04&to=2026-05-04", { cookie: await enter(env) })).json(); assert.deepEqual(d.week, [{ weekday: 0, hour: 1, views: 1 }]); assert.equal(d.series.find((x) => x.views).name, "2026-05-04 01"); });
test("the export is complete, also over several parts, and safe in a spreadsheet", async () => {
  const env = await setup(); env.DB.raw.exec("BEGIN"); for (let i = 0; i < 10001; i++) add(env, i ? {} : { source: '=cmd|"x"' }); env.DB.raw.exec("COMMIT"); const t = await (await call(env, "/api/views.csv?from=2026-05-01&to=2026-05-01", { cookie: await enter(env) })).text();
  assert.equal(t.trimEnd().split("\r\n").length, 10002); assert.ok(t.includes(`"'=cmd|""x"""`)); assert.equal(cell("@a"), "'@a"); assert.equal(cell(null), "");
});
test("the count of people now, and the last view", async () => { const env = await setup(), t = Math.floor(Date.now() / 1000); add(env, { visitor: "a", at: t - 9 }); add(env, { visitor: "a", at: t - 8 }); add(env, { visitor: "b", at: t - 7 }); add(env, { visitor: "c", at: t - 900 }); const d = await (await call(env, "/api/stats", { cookie: await enter(env) })).json(); assert.equal(d.live, 2); assert.equal(d.last, t - 7); });
test("old data goes away every night", async () => { const env = await setup(); add(env, { day: "2020-01-01" }); add(env, { day: new Date().toISOString().slice(0, 10) }); env.DB.raw.exec("INSERT INTO sessions VALUES ('x', 1); INSERT INTO attempts VALUES ('y', 1, 1); INSERT INTO days VALUES ('2020-01-01', 'old', 1)"); await worker.scheduled({}, env); assert.equal(rows(env).length, 1); assert.equal(rows(env, "SELECT * FROM sessions").length + rows(env, "SELECT * FROM attempts").length, 0); assert.equal(rows(env, "SELECT * FROM days")[0].salt, null); });
test("every answer has the security headers", async () => { const env = await setup(); for (const p of ["/", "/panel.js", "/panel.css", "/nothing", "/../worker.js", "/api/stats"]) { const r = await call(env, p); assert.match(r.headers.get("content-security-policy"), /default-src 'none'.*frame-ancestors 'none'/, p); assert.equal(r.headers.get("x-robots-tag"), "noindex, nofollow"); assert.ok(!(await r.text()).includes("PASSWORD_HASH"), p); } });
test("small readers", () => {
  assert.deepEqual(agent("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605 Version/18.0 Mobile/15E148 Safari/604.1"), { device: "Phone", browser: "Safari", system: "iOS" }); assert.deepEqual(agent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0 Safari/537.36 Edg/140.0"), { device: "Computer", browser: "Edge", system: "Windows" }); assert.equal(agent("Mozilla/5.0 (Linux; Android 15; SM-X910) Chrome/140.0 Safari/537.36").device, "Tablet");
  assert.equal(cleanPath("/rss.xml"), "/rss.xml"); assert.equal(cleanPath("/%E0%A4%A"), null); assert.equal(cleanPath("/yaz%C4%B1"), "/yazı/"); assert.equal(cleanSource("https://site.test/a", null, ["site.test"]), "Direct"); assert.equal(cleanSource("javascript:alert(1)", null, []), "Direct"); assert.equal(cleanSource("", "Newsletter", []), "newsletter");
});
test("the script of the panel can be read, and it never writes HTML", () => { const s = readFileSync(new URL("../public/panel.js", import.meta.url), "utf8"), r = spawnSync(process.execPath, ["--check", "--input-type=module"], { input: s }); assert.equal(r.status, 0, String(r.stderr)); assert.ok(!/innerHTML|insertAdjacentHTML|document\.write|eval\(/.test(s)); });
