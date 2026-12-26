// The panel. All text from visitors (paths, sources) is put in as text, never as HTML.
const $ = (id) => document.getElementById(id), NAMES = { path: "Page", source: "Source", country: "Country", device: "Device", browser: "Browser", system: "System" };
const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (k.startsWith("on")) n.addEventListener(k.slice(2), v); else if (k in n && k !== "list") n[k] = v; else n.setAttribute(k, v); n.append(...kids.filter((x) => x !== null)); return n; };
const svg = (tag, props, text) => { const n = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const k in props) n.setAttribute(k, props[k]); if (text !== undefined) n.textContent = text; return n; };
const count = (n) => Number(n ?? 0).toLocaleString("en"), pct = (v) => (v === null ? "–" : `${Math.round(v * 100)}%`), span = (s) => (s === null ? "–" : s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`);
const regions = new Intl.DisplayNames(["en"], { type: "region" }), label = (kind, v) => { if (kind !== "country") return v; try { return v === "??" ? "Unknown" : regions.of(v); } catch { return v; } };
const move = (day, n) => new Date(Date.parse(day + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const nice = (name) => { const [d, h] = name.split(" "), t = new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }); return h ? `${t}, ${h}:00` : t; };

const state = { days: 30, from: null, to: null, filters: {}, table: false, open: {} }; let data = null, turn = 0, timer = 0;
{ const q = new URLSearchParams(location.search); if (q.has("from") && q.has("to")) Object.assign(state, { days: null, from: q.get("from"), to: q.get("to") }); else if (+q.get("days") > 0) state.days = Math.min(730, Math.floor(+q.get("days"))); for (const k in NAMES) if (q.has(k)) state.filters[k] = q.get(k); }

const door = (text = "") => { clearTimeout(timer); data = null; $("panel").hidden = true; $("door").hidden = false; $("door-error").textContent = text; $("password").focus(); };
async function call(path, options) {
  let r; try { r = await fetch(path, { ...options, signal: AbortSignal.timeout(20000) }); } catch { throw new Error("The server does not answer. Check the connection and try again."); }
  if (r.ok) return r.json(); const e = new Error((await r.json().catch(() => null))?.error ?? `The server answered with ${r.status}.`); e.status = r.status; throw e;
}
const query = () => { const q = new URLSearchParams(state.filters); if (state.days === null) { q.set("from", state.from); q.set("to", state.to); } else if (data) { q.set("to", data.today); q.set("from", move(data.today, 1 - state.days)); } return q; };
async function load() {
  const me = ++turn; $("body").setAttribute("aria-busy", "true"); clearTimeout(timer);
  try {
    let d = await call("/api/stats?" + query());
    if (!data && state.days !== null && state.days !== 30) { data = d; d = await call("/api/stats?" + query()); } // the server knows which day it is
    if (state.days !== null && d.to !== d.today) { data = d; d = await call("/api/stats?" + query()); } // midnight has passed
    if (me !== turn) return; data = d; $("door").hidden = true; $("panel").hidden = false; paint();
    const u = new URLSearchParams(state.filters); if (state.days === null) { u.set("from", state.from); u.set("to", state.to); } else if (state.days !== 30) u.set("days", state.days); history.replaceState(null, "", u.size ? "?" + u : "/");
  } catch (e) { if (me !== turn) return; if (e.status === 401) return door(); if (!data) return door(e.message); say(e.message + " The numbers below may be old."); }
  // A new look every minute, but only for one day: a long range reads many rows.
  finally { if (me === turn) { $("body").setAttribute("aria-busy", "false"); if (data && data.from === data.to) timer = setTimeout(() => (document.hidden ? (timer = 0) : load()), 60000); } }
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && data && !timer && (data.from === data.to || Date.now() / 1000 - data.now > 1800)) load(); });
const say = (t) => { $("notice").hidden = !t; $("notice").textContent = t; };

function paint() {
  const d = data, t = d.total, b = d.before, ago = d.last === null ? null : d.now - d.last;
  say(d.demo ? "These are invented numbers, for trying the panel." : d.full ? "The daily limit is reached. Views after this are not counted until tomorrow." : d.last === null ? "No view has arrived yet. Open the site in another window; if nothing appears here in a minute, check SITES in wrangler.toml and the address in lib/stats.ts." : ago > 3 * 86400 ? `The last view arrived ${Math.floor(ago / 86400)} days ago. If this is surprising, check that the site still sends them.` : "");
  $("live").textContent = d.live ? `${count(d.live)} ${d.live === 1 ? "person" : "people"} in the last 5 minutes` : "Nobody in the last 5 minutes";
  $("export").href = "/api/views.csv?" + query(); $("from").value = d.from; $("to").value = d.to; $("from").max = $("to").max = d.today;
  for (const x of $("ranges").children) x.setAttribute("aria-pressed", String(+x.dataset.days === state.days));
  $("filters").replaceChildren(...Object.entries(state.filters).map(([k, v]) => el("button", { type: "button", "aria-label": `Remove filter ${NAMES[k]}: ${label(k, v)}`, onclick: () => { delete state.filters[k]; load(); } }, `${NAMES[k]}: ${label(k, v)} ×`)));
  const change = (now, was) => (b === null ? "no earlier data" : !was ? (now ? "none in the period before" : "same as before") : now === was ? "same as before" : `${now > was ? "▲" : "▼"} ${Math.abs(Math.round((now / was - 1) * 100))}% from ${count(was)}`);
  $("totals").replaceChildren(...[["Views", count(t.views), change(t.views, b?.views)], ["Visitors", count(t.visitors), change(t.visitors, b?.visitors)], ["Typical time on a page", span(t.secs), "median, only while visible"], ["Read to the end", pct(t.finished), "scrolled past 90% of the page"]].map(([a, n, c]) => el("div", {}, el("dt", {}, a), el("dd", { className: "n" }, n), el("dd", { className: "c" }, c))));
  chart(); list($("pages"), "path", "Pages", true);
  $("lists").replaceChildren(...["source", "country", "device", "browser", "system"].map((k) => { const s = el("section"); list(s, k, { source: "Where they come from", country: "Countries", device: "Devices", browser: "Browsers", system: "Systems" }[k]); return s; })); week();
}
function list(box, kind, title, long = false) {
  const rows = data.lists[kind], top = rows[0]?.views || 1, all = state.open[kind], cap = long ? 12 : 7;
  box.replaceChildren(el("div", { className: "head" }, el("h2", {}, title)));
  if (!rows.length) return box.append(el("p", { className: "empty" }, "No views in this range."));
  const body = rows.slice(0, all ? 100 : cap).map((r) => { const bar = el("i"); bar.style.width = `${(r.views / top) * 100}%`; return el("tr", {}, el("td", {}, el("button", { type: "button", className: "row", title: "Show only this", onclick: () => { state.filters[kind] = r.name; load(); } }, bar, el("span", {}, label(kind, r.name)))), el("td", {}, count(r.views)), el("td", {}, count(r.visitors)), ...(long ? [el("td", {}, span(r.secs)), el("td", {}, pct(r.finished))] : [])); });
  box.append(el("div", { className: long ? "scroll" : "" }, el("table", {}, el("thead", {}, el("tr", {}, ...[NAMES[kind], "Views", "Visitors", ...(long ? ["Time", "To the end"] : [])].map((h) => el("th", { scope: "col" }, h)))), el("tbody", {}, ...body))));
  if (rows.length > cap) box.append(el("button", { type: "button", className: "more", onclick: () => { state.open[kind] = !all; paint(); } }, all ? "Show fewer" : `Show ${rows.length === 100 ? "the first 100" : `all ${rows.length}`}`));
}
function chart() {
  const box = $("chart"), s = data.series; $("as-table").setAttribute("aria-pressed", String(state.table));
  if (state.table) return box.replaceChildren(el("div", { className: "scroll" }, el("table", {}, el("thead", {}, el("tr", {}, ...["Time", "Views", "Visitors"].map((h) => el("th", { scope: "col" }, h)))), el("tbody", {}, ...s.toReversed().map((r) => el("tr", {}, el("td", { className: "plain" }, nice(r.name)), el("td", {}, count(r.views)), el("td", {}, count(r.visitors))))))));
  const W = Math.max(280, box.clientWidth), H = 272, L = 44, R = 12, T = 12, B = 30, max = Math.max(1, ...s.map((r) => r.views)), p = 10 ** Math.floor(Math.log10(max / 4 || 1)), step = Math.max(1, [1, 2, 5, 10].map((m) => m * p).find((m) => max / m <= 4)), top = Math.ceil(max / step) * step;
  const X = (i) => (s.length === 1 ? (L + W - R) / 2 : L + (i / (s.length - 1)) * (W - L - R)), Y = (v) => H - B - (v / top) * (H - B - T), path = (k) => s.map((r, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(r[k]).toFixed(1)}`).join("");
  const g = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", tabindex: "0", "aria-label": `Views and visitors from ${nice(data.from)} to ${nice(data.to)}. Use the arrow keys to read the values, or show the table.` });
  for (let v = 0; v <= top; v += step) g.append(svg("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), class: "grid" }), svg("text", { x: L - 8, y: Y(v) + 4, "text-anchor": "end" }, count(v)));
  const n = Math.min(s.length, Math.max(2, Math.floor(W / 130))), ticks = new Set(Array.from({ length: n }, (_, i) => Math.round((i / Math.max(1, n - 1)) * (s.length - 1))));
  for (const i of ticks) { const [d, h] = s[i].name.split(" "); g.append(svg("text", { x: X(i), y: H - 8, "text-anchor": s.length === 1 ? "middle" : i === 0 ? "start" : i === s.length - 1 ? "end" : "middle" }, h ? `${h}:00` : new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }))); }
  g.append(svg("path", { d: `${path("views")}L${X(s.length - 1)} ${Y(0)}L${X(0)} ${Y(0)}Z`, class: "wash" }), svg("path", { d: path("visitors"), class: "vb" }), svg("path", { d: path("views"), class: "va" }));
  const cross = svg("line", { y1: T, y2: H - B, class: "cross" }), da = svg("circle", { r: 5, class: "da" }), db = svg("circle", { r: 5, class: "db" }), mark = svg("g", { visibility: "hidden" }), tip = el("div", { className: "tip", hidden: true, role: "status" }); mark.append(cross, db, da); g.append(mark); let at = -1;
  const show = (i) => { at = i; const r = s[i]; mark.setAttribute("visibility", i < 0 ? "hidden" : "visible"); tip.hidden = i < 0; if (i < 0) return; cross.setAttribute("x1", X(i)); cross.setAttribute("x2", X(i)); da.setAttribute("cx", X(i)); da.setAttribute("cy", Y(r.views)); db.setAttribute("cx", X(i)); db.setAttribute("cy", Y(r.visitors)); tip.replaceChildren(el("b", {}, nice(r.name)), `${count(r.views)} views, ${count(r.visitors)} visitors`); const w = tip.offsetWidth; tip.style.left = `${X(i) + 12 + w > W ? Math.max(0, X(i) - w - 12) : X(i) + 12}px`; };
  g.addEventListener("pointermove", (e) => { const q = g.getBoundingClientRect(); show(Math.max(0, Math.min(s.length - 1, Math.round(((e.clientX - q.left - L) / (W - L - R)) * (s.length - 1))))); }); g.addEventListener("pointerleave", () => show(-1)); g.addEventListener("blur", () => show(-1));
  g.addEventListener("keydown", (e) => { const m = { ArrowLeft: at < 0 ? s.length - 1 : at - 1, ArrowRight: at + 1, Home: 0, End: s.length - 1 }[e.key]; if (m === undefined) return; e.preventDefault(); show(Math.max(0, Math.min(s.length - 1, m))); });
  if (s.length === 1) { show(0); } box.replaceChildren(g, tip);
}
function week() {
  const box = $("week"), of = new Map(data.week.map((r) => [r.weekday * 24 + r.hour, r.views])), max = Math.max(1, ...of.values()), names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], cells = [el("span")];
  for (let h = 0; h < 24; h++) cells.push(el("span", {}, h % 3 ? "" : String(h).padStart(2, "0")));
  names.forEach((n, d) => { cells.push(el("span", {}, n)); for (let h = 0; h < 24; h++) { const v = of.get(d * 24 + h) ?? 0, c = el("b", { title: `${n} ${String(h).padStart(2, "0")}:00, ${count(v)} views` }); if (v) c.style.opacity = 0.15 + 0.85 * Math.sqrt(v / max); else c.setAttribute("data-zero", ""); cells.push(c); } });
  const best = [...of].sort((p, q) => q[1] - p[1])[0];
  box.replaceChildren(el("div", { className: "head" }, el("h2", {}, "When they read"), el("p", { className: "legend" }, best ? `Most views: ${names[Math.floor(best[0] / 24)]} at ${String(best[0] % 24).padStart(2, "0")}:00 (${count(best[1])})` : "No views in this range.")), el("div", { className: "scroll" }, el("div", { className: "cells", role: "img", "aria-label": "Views for each weekday and hour" }, ...cells)));
}

$("sign-in").addEventListener("submit", async (e) => { e.preventDefault(); const b = e.target.querySelector("button"); b.disabled = true; $("door-error").textContent = ""; try { await call("/api/sign-in", { method: "POST", body: JSON.stringify({ password: $("password").value }) }); $("password").value = ""; await load(); } catch (x) { $("door-error").textContent = x.message; } finally { b.disabled = false; } });
const leave = (path) => async () => { try { await call(path, { method: "POST" }); door(); } catch (e) { if (e.status === 401) door(); else say(e.message); } };
$("out").addEventListener("click", leave("/api/sign-out")); $("out-all").addEventListener("click", leave("/api/sign-out-everywhere"));
$("ranges").addEventListener("click", (e) => { const n = +e.target.dataset.days; if (n) { state.days = n; load(); } });
for (const k of ["from", "to"]) $(k).addEventListener("change", () => { const f = $("from").value, t = $("to").value; if (!f || !t) return; if (f > t) return say("The first day must be before the last day."); Object.assign(state, { days: null, from: f, to: t }); load(); });
$("as-table").addEventListener("click", () => { state.table = !state.table; chart(); });
let wide = 0; new ResizeObserver(() => { const w = $("chart").clientWidth; if (data && w && w !== wide) { wide = w; if (!state.table) chart(); } }).observe($("chart"));
load();
