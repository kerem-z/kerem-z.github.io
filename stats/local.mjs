// A small stand-in for Cloudflare D1 and static files on node:sqlite, for the tests and for `node dev.mjs`.
import { DatabaseSync } from "node:sqlite";
import { readFileSync, existsSync } from "node:fs";
import { join, extname, normalize } from "node:path";

const here = import.meta.dirname, TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml" };
export function d1(file = ":memory:") {
  const db = new DatabaseSync(file); db.exec(readFileSync(join(here, "schema.sql"), "utf8"));
  const make = (sql, args = []) => {
    const rows = () => db.prepare(sql).all(...args).map((r) => ({ ...r }));
    return { bind: (...a) => make(sql, a), rows, all: async () => ({ results: rows() }), run: async () => ({ results: rows() }), first: async (c) => { const r = rows()[0]; return r ? (c ? r[c] : r) : null; } };
  };
  return { raw: db, prepare: (sql) => make(sql), batch: async (list) => { db.exec("BEGIN"); try { const r = list.map((s) => ({ results: s.rows() })); db.exec("COMMIT"); return r; } catch (e) { db.exec("ROLLBACK"); throw e; } } };
}
export const assets = { async fetch(request) { let p = normalize(new URL(request.url).pathname); if (p === "/") p = "/index.html"; const f = join(here, "public", p); return f.startsWith(join(here, "public")) && existsSync(f) && extname(f) ? new Response(readFileSync(f), { headers: { "content-type": TYPES[extname(f)] ?? "application/octet-stream" } }) : new Response("Not found", { status: 404 }); } };
