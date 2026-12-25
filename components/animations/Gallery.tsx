"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { load } from "./catalog";
import indexJson from "./index.json";
import { mount, slug } from "./runtime";
import type { IndexCategory, Item } from "./types";
import styles from "./Gallery.module.css";

const index = indexJson as unknown as IndexCategory[];
const total = index.reduce((n, c) => n + c.items.length, 0);
const STARS = "animations:stars";

type Entry = { id: string; cat: string; name: string; group: string; note: string };
const entries: Entry[] = index.flatMap((c) =>
  c.items.map(([name, group, note]) => ({ id: `${c.id}/${slug(name)}`, cat: c.id, name, group, note })),
);
const byId = new Map(entries.map((e) => [e.id, e]));

const loaded = new Map<string, Promise<Map<string, Item>>>();
function items(cat: string) {
  let p = loaded.get(cat);
  if (!p) {
    p = load[cat]().then((m) => new Map(m.default.items.map((i) => [slug(i.name), i])));
    loaded.set(cat, p);
  }
  return p;
}
const find = async (e: Entry) => (await items(e.cat)).get(slug(e.name));

/** Theme changes remount the tiles, because the colors are read at the start. */
function useTheme() {
  const [theme, setTheme] = useState("");
  useEffect(() => {
    const el = document.documentElement;
    const read = () => setTheme(el.getAttribute("data-theme") ?? "light");
    read();
    const o = new MutationObserver(read);
    o.observe(el, { attributes: true, attributeFilter: ["data-theme"] });
    return () => o.disconnect();
  }, []);
  return theme;
}

function useReducedMotion() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setStill(q.matches);
    read();
    q.addEventListener("change", read);
    return () => q.removeEventListener("change", read);
  }, []);
  return still;
}

function Stage({ entry, theme, paused, run, className }: {
  entry: Entry; theme: string; paused: boolean; run: number; className: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const hold = useRef(paused);
  useEffect(() => { hold.current = paused; }, [paused]);

  useEffect(() => {
    const el = host.current;
    if (!el || !theme) return;
    let live: ReturnType<typeof mount> | null = null;
    let visible = false;
    let gone = false;
    const o = new IntersectionObserver(async ([hit]) => {
      visible = hit.isIntersecting;
      if (!visible) { live?.destroy(); live = null; return; }
      const item = await find(entry);
      if (gone || !visible || live || !item) return;
      live = mount(el, item, { paused: () => hold.current, at: hold.current ? 2.5 : 0 });
    }, { rootMargin: "60px" });
    o.observe(el);
    return () => { gone = true; o.disconnect(); live?.destroy(); };
  }, [entry, theme, run]);

  return <div ref={host} className={className} role="img" aria-label={`${entry.name}. ${entry.note}`} />;
}

function Tile({ entry, theme, still, starred, onStar, onOpen }: {
  entry: Entry; theme: string; still: boolean; starred: boolean; onStar: (id: string) => void; onOpen: (id: string) => void;
}) {
  const [over, setOver] = useState(false);
  const [run, setRun] = useState(0);
  return (
    <figure className={styles.tile} onPointerEnter={() => setOver(true)} onPointerLeave={() => setOver(false)}>
      <Stage entry={entry} theme={theme} paused={still && !over} run={run} className={styles.stage} />
      <figcaption>
        <button type="button" className={styles.name} onClick={() => onOpen(entry.id)}>{entry.name}</button>
        <span className={styles.tools}>
          <button type="button" onClick={() => setRun(run + 1)} aria-label={`Replay ${entry.name}`} title="Replay">↻</button>
          <button type="button" onClick={() => onStar(entry.id)} aria-pressed={starred} aria-label={`Keep ${entry.name}`} title="Keep">
            {starred ? "★" : "☆"}
          </button>
        </span>
        <span className={styles.note}>{entry.note}</span>
      </figcaption>
    </figure>
  );
}

function Viewer({ entry, theme, list, starred, onStar, onOpen, onClose }: {
  entry: Entry; theme: string; list: Entry[]; starred: boolean;
  onStar: (id: string) => void; onOpen: (id: string) => void; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [paused, setPaused] = useState(false);
  const [run, setRun] = useState(0);
  const [copied, setCopied] = useState(false);
  const [src, setSrc] = useState<string>();
  const at = list.findIndex((e) => e.id === entry.id);
  const step = useCallback((d: number) => {
    if (at >= 0) onOpen(list[(at + d + list.length) % list.length].id);
  }, [at, list, onOpen]);

  useEffect(() => { const d = dialog.current; if (d && !d.open) d.showModal(); }, []);
  useEffect(() => {
    let live = true;
    setCopied(false);
    find(entry).then((i) => { if (live) setSrc(i?.src); });
    return () => { live = false; };
  }, [entry]);

  return (
    <dialog
      ref={dialog} className={styles.viewer} aria-label={entry.name} onClose={onClose}
      onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).closest("input,select")) return;
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
    >
      <Stage entry={entry} theme={theme} paused={paused} run={run} className={styles.big} />
      <div className={styles.bar}>
        <div>
          <h2>{entry.name}</h2>
          <p>{entry.note}{src && <> <a href={src} target="_blank" rel="noreferrer">Source of the idea</a></>}</p>
          <code>{entry.id}</code>
        </div>
        <div className={styles.actions}>
          <button type="button" onClick={() => step(-1)} aria-label="Previous">←</button>
          <button type="button" onClick={() => step(1)} aria-label="Next">→</button>
          <button type="button" onClick={() => setRun(run + 1)}>Replay</button>
          <button type="button" onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button>
          <button type="button" onClick={() => onStar(entry.id)} aria-pressed={starred}>{starred ? "★ Kept" : "☆ Keep"}</button>
          <button type="button" onClick={async () => { await navigator.clipboard.writeText(`${entry.name} (${entry.id})`); setCopied(true); }}>
            {copied ? "Copied" : "Copy name"}
          </button>
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        </div>
      </div>
    </dialog>
  );
}

export function Gallery() {
  const theme = useTheme();
  const still = useReducedMotion();
  const [view, setView] = useState(index[0]?.id ?? "");
  const [open, setOpen] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [stars, setStars] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  // The address keeps the place: #storage or #storage/b-tree-split
  useEffect(() => {
    const read = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      if (h === "kept") { setView("kept"); setOpen(null); return; }
      const cat = h.split("/")[0];
      if (!index.some((c) => c.id === cat)) return;
      setView(cat);
      setOpen(byId.has(h) ? h : null);
    };
    read();
    try { setStars(JSON.parse(localStorage.getItem(STARS) ?? "[]").filter((x: string) => byId.has(x))); } catch {}
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const go = (id: string) => {
    setView(id); setQuery(""); setOpen(null);
    history.replaceState(null, "", `#${id}`);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const show = useCallback((id: string | null) => {
    setOpen(id);
    history.replaceState(null, "", `#${id ?? view}`);
  }, [view]);
  const star = useCallback((id: string) => {
    setStars((s) => {
      const n = s.includes(id) ? s.filter((x) => x !== id) : [...s, id];
      try { localStorage.setItem(STARS, JSON.stringify(n)); } catch {}
      return n;
    });
  }, []);

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const wordKey = words.join(" ");
  const list = useMemo(() => {
    if (wordKey) {
      const w = wordKey.split(" ");
      return entries.filter((e) => { const t = `${e.name} ${e.group} ${e.note} ${e.cat}`.toLowerCase(); return w.every((x) => t.includes(x)); });
    }
    return view === "kept" ? stars.map((s) => byId.get(s)!) : entries.filter((e) => e.cat === view);
  }, [wordKey, view, stars]);

  const cat = index.find((c) => c.id === view);
  const sections = useMemo(() => {
    const m = new Map<string, Entry[]>();
    for (const e of list) {
      const k = wordKey || view === "kept" ? index.find((c) => c.id === e.cat)!.title : e.group;
      m.set(k, [...(m.get(k) ?? []), e]);
    }
    return [...m];
  }, [list, wordKey, view]);
  const opened = open ? byId.get(open) : undefined;

  return (
    <main className={styles.page}>
      <aside className={styles.side}>
        <input
          type="search" value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${total} names`} aria-label="Search animations"
        />
        <nav aria-label="Categories">
          {index.map((c) => (
            <button key={c.id} type="button" aria-current={!wordKey && view === c.id ? "page" : undefined} onClick={() => go(c.id)}>
              <span>{c.title}</span><span>{c.items.length}</span>
            </button>
          ))}
          <button type="button" aria-current={!wordKey && view === "kept" ? "page" : undefined} onClick={() => go("kept")}>
            <span>★ Kept</span><span>{stars.length}</span>
          </button>
        </nav>
      </aside>

      <div className={styles.main}>
        <header className={styles.head}>
          <h1>{wordKey ? `“${query.trim()}”` : view === "kept" ? "Kept" : cat?.title}</h1>
          <p>
            {wordKey ? `${list.length} found.` : view === "kept"
              ? "The ones you starred, stored in this browser only."
              : cat?.blurb}
          </p>
          {!wordKey && view === "kept" && stars.length > 0 && (
            <button type="button" className={styles.copy} onClick={async () => {
              await navigator.clipboard.writeText(list.map((e) => `${e.name} (${e.id})`).join("\n"));
              setCopied(true);
            }}>{copied ? "Copied" : "Copy the list"}</button>
          )}
        </header>
        {sections.map(([group, es]) => (
          <section key={group}>
            <h2 className={styles.group}>{group} <span>{es.length}</span></h2>
            <div className={styles.grid}>
              {es.map((e) => (
                <Tile key={e.id} entry={e} theme={theme} still={still} starred={stars.includes(e.id)} onStar={star} onOpen={show} />
              ))}
            </div>
          </section>
        ))}
        {list.length === 0 && <p className={styles.empty}>{wordKey ? "No name matches. Try one shorter word." : "Nothing kept yet. Press ☆ under an animation."}</p>}
      </div>

      {opened && (
        <Viewer entry={opened} theme={theme} list={list} starred={stars.includes(opened.id)}
          onStar={star} onOpen={show} onClose={() => show(null)} />
      )}
    </main>
  );
}
