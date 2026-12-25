// Validates components/animations/cats/*.js and writes index.json and catalog.js.
// Usage: node scripts/animations/check.mjs [category ...]   (with names: only checks, writes nothing)
import { readdirSync, writeFileSync, copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "../../components/animations");
const ORDER = ["homepage", "tables-static", "tables-animated", "text", "blog", "transitions", "interface", "storage", "algorithms",
  "charts", "math", "chaos", "physics", "nature", "patterns", "shaders", "learning", "logic", "networks", "solids", "maps-time"];
const only = process.argv.slice(2);
const slug = (n) => n.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const tmp = mkdtempSync(join(tmpdir(), "anim-"));
const found = readdirSync(join(DIR, "cats")).filter((f) => f.endsWith(".js")).map((f) => f.slice(0, -3));
const ids = [...ORDER.filter((x) => found.includes(x)), ...found.filter((x) => !ORDER.includes(x))];
const seen = new Map(), problems = [], index = [];
try {
  for (const id of ids) {
    copyFileSync(join(DIR, "cats", id + ".js"), join(tmp, id + ".mjs"));
    let cat;
    try { cat = (await import(pathToFileURL(join(tmp, id + ".mjs")).href)).default; } catch (e) { problems.push(`${id}: does not load: ${e.message}`); continue; }
    if (cat.id !== id) problems.push(`${id}: id is ${cat.id}`);
    for (const k of ["title", "blurb"]) if (!cat[k]) problems.push(`${id}: no ${k}`);
    for (const it of cat.items) {
      const at = `${id}/${it.name}`;
      if (!it.name || !it.group || !it.note) problems.push(`${at}: needs name, group and note`);
      if ([it.draw, it.frag, it.html || it.run].filter(Boolean).length !== 1) problems.push(`${at}: must be exactly one kind`);
      if (it.run && /(?<![.\w])(setTimeout|setInterval|requestAnimationFrame)\(|document\.(querySelector|getElement|body)/.test(it.run.toString())) problems.push(`${at}: use api timers and api.$`);
      const s = slug(it.name || "");
      if (seen.has(s)) problems.push(`${at}: name already used in ${seen.get(s)}`);
      seen.set(s, id);
    }
    index.push({ id, title: cat.title, blurb: cat.blurb, items: cat.items.map((i) => [i.name, i.group, i.note]) });
    const groups = new Set(cat.items.map((i) => i.group));
    console.log(`${id.padEnd(16)} ${String(cat.items.length).padStart(4)} animations, ${groups.size} groups`);
  }
} finally { rmSync(tmp, { recursive: true }); }
const shown = only.length ? problems.filter((p) => only.some((o) => p.startsWith(o))) : problems;
shown.forEach((p) => console.log("PROBLEM", p));
console.log(`${index.reduce((n, c) => n + c.items.length, 0)} animations in ${index.length} categories, ${shown.length} problems`);
if (!only.length) {
  writeFileSync(join(DIR, "index.json"), JSON.stringify(index) + "\n");
  writeFileSync(join(DIR, "catalog.js"), "// Written by scripts/animations/check.mjs\nexport const load = {\n" +
    index.map((c) => `  "${c.id}": () => import("./cats/${c.id}.js"),`).join("\n") + "\n};\n");
}
process.exitCode = shown.length ? 1 : 0;
