// Statistics for a static site: the page sends two small messages, this Worker keeps them, and the panel reads them.
// It has no dependencies. See README.md for the design and for the deployment.

const MINUTE = 60, DAY = 86400;
export const LIMITS = { perMinute: 30, perDay: 10000, body: 1024, tries: 5, lock: 15 * MINUTE, session: 7 * DAY, keepDays: 760 };
const COOKIE = "__Host-panel";
const FILTERS = ["path", "source", "country", "device", "browser", "system"];

const now = () => Math.floor(Date.now() / 1000);
const offset = (env) => Number(env.UTC_OFFSET_HOURS ?? 0) * 3600;
const dayOf = (sec, env) => new Date((sec + offset(env)) * 1000).toISOString().slice(0, 10);
const shift = (day, n) => new Date(Date.parse(day + "T00:00:00Z") + n * DAY * 1000).toISOString().slice(0, 10);
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const random = (n = 32) => hex(crypto.getRandomValues(new Uint8Array(n)));
export const sha = async (text) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
function same(a, b) { // time does not depend on where the texts differ
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

const SECURITY = {
  "content-security-policy": "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'",
  "strict-transport-security": "max-age=31536000", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "x-robots-tag": "noindex, nofollow",
  "cross-origin-opener-policy": "same-origin", "cross-origin-resource-policy": "same-origin", "permissions-policy": "camera=(), microphone=(), geolocation=()",
};
const json = (body, status = 200, more = {}) => new Response(JSON.stringify(body), { status, headers: { ...SECURITY, "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...more } });
const silent = () => new Response(null, { status: 204, headers: { "cache-control": "no-store" } });

/** Reads a body, but never more than the limit, whatever the header says. */
async function read(request, limit) {
  if (Number(request.headers.get("content-length") ?? 0) > limit || !request.body) return null;
  const r = request.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > limit) { await r.cancel(); return null; } parts.push(value); }
  const all = new Uint8Array(n); let k = 0; for (const p of parts) { all.set(p, k); k += p.length; }
  try { const v = JSON.parse(new TextDecoder().decode(all)); return v && typeof v === "object" && !Array.isArray(v) ? v : null; } catch { return null; }
}

/** The salt of the day. The salts of earlier days are erased, and then nobody can test an address against the old hashes. */
async function salt(env, day) {
  const get = () => env.DB.prepare("SELECT salt FROM days WHERE day = ?").bind(day).first("salt");
  const s = await get(); if (s) return s;
  await env.DB.batch([
    env.DB.prepare("INSERT INTO days (day, salt) VALUES (?, ?) ON CONFLICT (day) DO NOTHING").bind(day, random()),
    env.DB.prepare("UPDATE days SET salt = NULL WHERE day < ? AND salt IS NOT NULL").bind(day),
  ]);
  return get();
}
const address = (request) => request.headers.get("cf-connecting-ip") ?? "";

// ---- collecting ----

const BOT = /bot\b|bot[/;]|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|monitor|curl|wget|python|scrapy|axios|node-fetch|go-http|java\/|facebookexternalhit|embedly|whatsapp|telegram|phantom|puppeteer|playwright|selenium/i;
export function agent(ua) {
  const device = /iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/i.test(ua) ? "Tablet" : /Mobi|iPhone|iPod|Android/i.test(ua) ? "Phone" : "Computer";
  const browser = /Edg(e|A|iOS)?\//.test(ua) ? "Edge" : /OPR\/|Opera/.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Firefox\/|FxiOS/.test(ua) ? "Firefox" : /Chrome\/|CriOS/.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Other";
  const system = /iPhone|iPad|iPod/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /CrOS/.test(ua) ? "ChromeOS" : /Mac OS X|Macintosh/.test(ua) ? "macOS" : /Linux|X11/.test(ua) ? "Linux" : "Other";
  return { device, browser, system };
}
export function cleanPath(p) {
  if (typeof p !== "string" || p[0] !== "/" || p[1] === "/") return null;
  p = p.split(/[?#]/)[0]; try { p = decodeURIComponent(p); } catch { return null; }
  if (p.length > 200 || /[\u0000-\u001f\u007f<>"\\]/.test(p)) return null;
  return p.endsWith("/") || /\.[a-z0-9]+$/i.test(p) ? p : p + "/";
}
export function cleanSource(ref, tag, own) {
  if (typeof tag === "string" && /^[\w.-]{1,40}$/.test(tag)) return tag.toLowerCase();
  if (typeof ref !== "string" || !ref) return "Direct";
  try { const u = new URL(ref), h = u.hostname.replace(/^www\./, "").toLowerCase(); return !/^https?:$|^android-app:$/.test(u.protocol) || !h ? "Direct" : own.includes(h) ? "Direct" : h.slice(0, 100); } catch { return "Direct"; }
}
const whole = (v, max) => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.round(v))) : null);

async function collect(request, env) {
  const sites = String(env.SITES ?? "").split(",").map((s) => s.trim()).filter(Boolean), h = request.headers, ua = h.get("user-agent") ?? "";
  if (!sites.includes(h.get("origin") ?? "") || !ua || BOT.test(ua) || h.get("dnt") === "1" || h.get("sec-gpc") === "1") return;
  const m = await read(request, LIMITS.body); if (!m || typeof m.key !== "string" || !/^[0-9a-f-]{32,36}$/.test(m.key)) return;
  const t = now();
  if (m.type === "end") {
    const secs = whole(m.secs, 4 * 3600), depth = whole(m.depth, 100); if (secs === null || depth === null) return;
    await env.DB.prepare("UPDATE views SET secs = max(coalesce(secs, 0), ?), depth = max(coalesce(depth, 0), ?) WHERE key = ? AND at > ?").bind(secs, depth, m.key, t - DAY).run();
    return;
  }
  const path = cleanPath(m.path); if (m.type !== "view" || !path) return;
  const day = dayOf(t, env), visitor = (await sha(`${await salt(env, day)}\n${address(request)}\n${ua}`)).slice(0, 24), a = agent(ua);
  const country = /^[A-Z]{2}$/.test(request.cf?.country ?? "") ? request.cf.country : "??";
  // The limits are in the statement itself, so parallel requests cannot pass them together.
  const put = await env.DB.prepare(`INSERT INTO views (key, at, day, path, source, country, device, browser, system, visitor)
    SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10
    WHERE (SELECT views FROM days WHERE day = ?3) < ?11 AND (SELECT count(*) FROM views WHERE visitor = ?10 AND at > ?2 - 60) < ?12
    ON CONFLICT (key) DO NOTHING RETURNING id`)
    .bind(m.key, t, day, path, cleanSource(m.ref, m.tag, sites.map((s) => new URL(s).hostname.replace(/^www\./, ""))), country, a.device, a.browser, a.system, visitor, LIMITS.perDay, LIMITS.perMinute).first();
  if (put) await env.DB.prepare("UPDATE days SET views = views + 1 WHERE day = ?").bind(day).run();
}

// ---- the owner ----

const token = (request) => (request.headers.get("cookie") ?? "").split(/;\s*/).find((c) => c.startsWith(COOKIE + "="))?.slice(COOKIE.length + 1) ?? "";
const cookie = (value, age) => `${COOKIE}=${value}; Path=/; Max-Age=${age}; Secure; HttpOnly; SameSite=Strict`;
async function signedIn(request, env) {
  const t = token(request); if (!/^[0-9a-f]{64}$/.test(t)) return false;
  return !!(await env.DB.prepare("SELECT 1 AS ok FROM sessions WHERE token = ? AND until > ?").bind(await sha(t), now()).first());
}
async function signIn(request, env) {
  if (!/^[0-9a-f]{64}$/.test(env.PASSWORD_HASH ?? "")) return json({ error: "The password is not set up yet. Run setup.mjs." }, 503);
  const t = now(), who = (await sha(`${await salt(env, dayOf(t, env))}\nlogin\n${address(request)}`)).slice(0, 32);
  // The try is counted before the password is looked at, so parallel guesses do not help.
  const a = await env.DB.prepare(`INSERT INTO attempts (who, count, until) VALUES (?1, 1, ?2) ON CONFLICT (who) DO UPDATE SET
    count = CASE WHEN until <= ?3 THEN 1 ELSE count + 1 END, until = CASE WHEN until <= ?3 OR count < ?4 THEN ?2 ELSE until END RETURNING count, until`).bind(who, t + LIMITS.lock, t, LIMITS.tries).first();
  if (a.count > LIMITS.tries) return json({ error: `Too many tries. Wait ${Math.max(1, Math.ceil((a.until - t) / 60))} minutes.` }, 429, { "retry-after": String(Math.max(1, a.until - t)) });
  const m = await read(request, LIMITS.body), ok = same(await sha(typeof m?.password === "string" ? m.password.trim() : ""), env.PASSWORD_HASH);
  if (!ok) return json({ error: "This password is not correct." }, 401);
  const s = random();
  await env.DB.batch([env.DB.prepare("INSERT INTO sessions (token, until) VALUES (?, ?)").bind(await sha(s), t + LIMITS.session), env.DB.prepare("DELETE FROM attempts WHERE who = ?").bind(who), env.DB.prepare("DELETE FROM sessions WHERE until <= ?").bind(t)]);
  return json({ ok: true }, 200, { "set-cookie": cookie(s, LIMITS.session) });
}

// ---- reading ----

const isDay = (d) => /^\d{4}-\d\d-\d\d$/.test(d ?? "") && !Number.isNaN(Date.parse(d + "T00:00:00Z")) && new Date(d + "T00:00:00Z").toISOString().startsWith(d);
function range(url, env) {
  const today = dayOf(now(), env), to = url.searchParams.get("to") ?? today, from = url.searchParams.get("from") ?? shift(to, -29);
  if (!isDay(from) || !isDay(to) || from > to || (Date.parse(to) - Date.parse(from)) / 864e5 >= LIMITS.keepDays) return null;
  const by = FILTERS.filter((f) => url.searchParams.has(f)), values = by.map((f) => url.searchParams.get(f).slice(0, 200));
  return { today, from, to, days: Math.round((Date.parse(to) - Date.parse(from)) / 864e5) + 1, and: by.map((f) => ` AND ${f} = ?`).join(""), values }; // names come from FILTERS only
}
async function stats(url, env) {
  const r = range(url, env); if (!r) return json({ error: "These dates are not valid." }, 400);
  const where = `day >= ? AND day <= ?${r.and}`, args = [r.from, r.to, ...r.values], old = [shift(r.from, -r.days), shift(r.from, -1), ...r.values], q = (sql, ...a) => env.DB.prepare(sql).bind(...a), o = offset(env), t = now();
  const total = `SELECT count(*) AS views, count(DISTINCT visitor) AS visitors, sum(depth >= 90) * 1.0 / nullif(count(depth), 0) AS finished,
    (SELECT secs FROM views WHERE ${where} AND secs IS NOT NULL ORDER BY secs LIMIT 1 OFFSET (SELECT count(secs) / 2 FROM views WHERE ${where})) AS secs FROM views WHERE ${where}`;
  const list = (f) => q(`SELECT ${f} AS name, count(*) AS views, count(DISTINCT visitor) AS visitors FROM views WHERE ${where} GROUP BY ${f} ORDER BY views DESC, name LIMIT 100`, ...args);
  const hourly = r.days <= 2;
  const res = await env.DB.batch([
    q(total, ...args, ...args, ...args), q(total, ...old, ...old, ...old),
    q(`SELECT ${hourly ? `day || ' ' || printf('%02d', ((at + ${o}) / 3600) % 24)` : "day"} AS name, count(*) AS views, count(DISTINCT visitor) AS visitors FROM views WHERE ${where} GROUP BY 1`, ...args),
    q(`SELECT path AS name, count(*) AS views, count(DISTINCT visitor) AS visitors, max(CASE WHEN secs IS NOT NULL AND r = n / 2 + 1 THEN secs END) AS secs, sum(depth >= 90) * 1.0 / nullif(count(depth), 0) AS finished
       FROM (SELECT path, visitor, secs, depth, row_number() OVER (PARTITION BY path, secs IS NULL ORDER BY secs) AS r, count(secs) OVER (PARTITION BY path) AS n FROM views WHERE ${where}) GROUP BY path ORDER BY views DESC, name LIMIT 100`, ...args),
    ...FILTERS.slice(1).map(list),
    q(`SELECT ((at + ${o}) / 86400 + 3) % 7 AS weekday, ((at + ${o}) / 3600) % 24 AS hour, count(*) AS views FROM views WHERE ${where} GROUP BY 1, 2`, ...args),
    q("SELECT (SELECT max(at) FROM (SELECT at FROM views ORDER BY id DESC LIMIT 100)) AS last, (SELECT count(DISTINCT visitor) FROM (SELECT visitor, at FROM views ORDER BY id DESC LIMIT 2000) WHERE at > ?) AS live, (SELECT min(day) FROM views) AS first", t - 5 * MINUTE),
    q("SELECT views FROM days WHERE day = ?", r.today),
  ]).then((x) => x.map((y) => y.results));
  const got = new Map(res[2].map((x) => [x.name, x])), series = [];
  for (let i = 0; i < r.days; i++) for (let h = 0; h < (hourly ? 24 : 1); h++) { const name = shift(r.from, i) + (hourly ? " " + String(h).padStart(2, "0") : ""); if (hourly && name > `${r.today} ${String(new Date((t + o) * 1000).getUTCHours()).padStart(2, "0")}`) break; series.push(got.get(name) ?? { name, views: 0, visitors: 0 }); }
  const [, , , pages, sources, countries, devices, browsers, systems, week, [meta], [day]] = res;
  return json({ from: r.from, to: r.to, today: r.today, now: t, total: res[0][0], before: meta.first && meta.first <= old[0] ? res[1][0] : null, series, lists: { path: pages, source: sources, country: countries, device: devices, browser: browsers, system: systems }, week, last: meta.last, live: meta.live, full: (day?.views ?? 0) >= LIMITS.perDay, demo: env.DEMO === "1" });
}
const COLUMNS = ["at", "day", "path", "source", "country", "device", "browser", "system", "visitor", "secs", "depth"];
export const cell = (v) => { let s = v === null || v === undefined ? "" : String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };
async function csv(url, env) {
  const r = range(url, env); if (!r) return json({ error: "These dates are not valid." }, 400);
  let last = 0; const enc = new TextEncoder(); // in parts, so a long export does not fill the memory
  const body = new ReadableStream({
    start(c) { c.enqueue(enc.encode(COLUMNS.join(",") + "\r\n")); },
    async pull(c) {
      const { results } = await env.DB.prepare(`SELECT id, ${COLUMNS.join(", ")} FROM views WHERE day >= ? AND day <= ?${r.and} AND id > ? ORDER BY id LIMIT 5000`).bind(r.from, r.to, ...r.values, last).all();
      if (results.length) { last = results.at(-1).id; c.enqueue(enc.encode(results.map((x) => COLUMNS.map((k) => cell(k === "at" ? new Date(x.at * 1000).toISOString() : x[k])).join(",") + "\r\n").join(""))); }
      if (results.length < 5000) c.close();
    },
  });
  return new Response(body, { headers: { ...SECURITY, "content-type": "text/csv; charset=utf-8", "cache-control": "no-store", "content-disposition": `attachment; filename="views-${r.from}-${r.to}.csv"` } });
}

async function api(request, env, url) {
  const post = request.method === "POST";
  if (post && request.headers.get("origin") !== url.origin) return json({ error: "This request came from another site." }, 403);
  if (url.pathname === "/api/sign-in") return post ? signIn(request, env) : json({ error: "Use POST." }, 405, { allow: "POST" });
  if (!(await signedIn(request, env))) return json({ error: "Please sign in." }, 401);
  if (url.pathname === "/api/sign-out" || url.pathname === "/api/sign-out-everywhere") {
    if (!post) return json({ error: "Use POST." }, 405, { allow: "POST" });
    await (url.pathname.endsWith("everywhere") ? env.DB.prepare("DELETE FROM sessions") : env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(await sha(token(request)))).run();
    return json({ ok: true }, 200, { "set-cookie": cookie("", 0) });
  }
  if (request.method !== "GET") return json({ error: "Use GET." }, 405, { allow: "GET" });
  if (url.pathname === "/api/stats") return stats(url, env);
  if (url.pathname === "/api/views.csv") return csv(url, env);
  return json({ error: "There is nothing here." }, 404);
}

const worker = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/v") { // the visitor never sees an error of ours
      if (request.method === "POST") try { await collect(request, env); } catch (e) { console.error("collect failed:", e?.message); }
      return silent();
    }
    try {
      if (url.pathname.startsWith("/api/")) return await api(request, env, url);
      if (request.method !== "GET" && request.method !== "HEAD") return json({ error: "Use GET." }, 405, { allow: "GET, HEAD" });
      const file = await env.ASSETS.fetch(request), out = new Response(file.body, file); for (const [k, v] of Object.entries(SECURITY)) out.headers.set(k, v); return out;
    } catch (e) { console.error("request failed:", url.pathname, e?.message); return json({ error: "The server could not answer. Try again in a moment." }, 500); }
  },
  /** Once a day: old views, old sessions and old salts go away, also when nobody visits. */
  async scheduled(_event, env) {
    const t = now(), day = dayOf(t, env);
    await env.DB.batch([env.DB.prepare("DELETE FROM views WHERE day < ?").bind(shift(day, -LIMITS.keepDays)), env.DB.prepare("DELETE FROM sessions WHERE until <= ?").bind(t), env.DB.prepare("DELETE FROM attempts WHERE until <= ?").bind(t), env.DB.prepare("UPDATE days SET salt = NULL WHERE day < ?").bind(day)]);
  },
};
export default worker;
