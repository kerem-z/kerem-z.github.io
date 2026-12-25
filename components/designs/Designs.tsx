"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PAGES, build, type Design } from "./index.js";
import styles from "./Designs.module.css";

const ALL = PAGES.flatMap((p) => p.items);

/** The site's own font files, so the previews can use them inside their frames. */
function siteFonts() {
  const root = getComputedStyle(document.documentElement);
  let css = "";
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    for (const rule of Array.from(rules))
      if (rule instanceof CSSFontFaceRule && !/KaTeX/.test(rule.cssText))
        css += rule.cssText.replace(/url\("([^"]+)"\)/g, (_, u) => `url("${new URL(u, sheet.href || location.href).href}")`);
  }
  const serif = root.getPropertyValue("--font-newsreader").trim();
  const mono = root.getPropertyValue("--font-ibm-plex-mono").trim();
  return `${css}:root{${serif ? `--site-serif:${serif};` : ""}${mono ? `--site-mono:${mono};` : ""}}`;
}

/** A small live preview. It is loaded near the screen and scrolls while the pointer is over it. */
function Tile({ d, fonts, open }: { d: Design; fonts: string; open: () => void }) {
  const box = useRef<HTMLButtonElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [near, setNear] = useState(false);
  const [scale, setScale] = useState(0.25);
  const [over, setOver] = useState(false);

  useEffect(() => {
    const el = box.current!;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "150px" });
    const ro = new ResizeObserver(() => setScale(el.clientWidth / 1280));
    io.observe(el);
    ro.observe(el);
    return () => {
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    const w = frame.current?.contentWindow;
    if (!w) return;
    if (!over) {
      w.scrollTo(0, 0);
      return;
    }
    let raf = 0;
    let start = 0;
    const go = (t: number) => {
      start ||= t;
      const max = w.document.documentElement.scrollHeight - w.innerHeight;
      const secs = Math.min(14, 2 + max / 500);
      w.scrollTo({ top: Math.min(1, (t - start) / 1000 / secs) * max, behavior: "instant" });
      raf = requestAnimationFrame(go);
    };
    raf = requestAnimationFrame(go);
    return () => cancelAnimationFrame(raf);
  }, [over]);

  return (
    <article className={styles.item} id={`card-${d.id}`}>
      <button ref={box} type="button" className={styles.tile} onClick={open} onPointerEnter={() => setOver(true)} onPointerLeave={() => setOver(false)} aria-label={`Open ${d.id}, ${d.name}`}>
        {near && fonts ? <iframe ref={frame} title={d.name} tabIndex={-1} aria-hidden srcDoc={build(d, fonts)} style={{ transform: `scale(${scale})` }} /> : null}
      </button>
      <h3>
        <span className={styles.code}>{d.id}</span> {d.name}
      </h3>
      <p className={styles.classic}>
        {d.fresh ? `Close to: ${d.near}.` : `${d.classic}. ${d.era[0].toUpperCase() + d.era.slice(1)}.`}
        {d.scroll ? " Changes with scroll." : ""}
      </p>
      <p className={styles.idea}>{d.idea}</p>
      <Refs d={d} />
    </article>
  );
}

const Refs = ({ d }: { d: Design }) => (
  <p className={styles.refs}>
    {d.refs.map(([label, url]) => (
      <a key={url} href={url} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    ))}
  </p>
);

export function Designs() {
  const [fonts, setFonts] = useState("");
  const [open, setOpen] = useState<Design | null>(null);
  const [phone, setPhone] = useState(false);
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setFonts(siteFonts());
    const read = () => setOpen(ALL.find((d) => `#${d.id}` === location.hash) || null);
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);

  const show = useCallback((d: Design | null) => {
    history.replaceState(null, "", d ? `#${d.id}` : location.pathname);
    setOpen(d);
  }, []);
  const step = useCallback((n: number) => open && show(ALL[(ALL.indexOf(open) + n + ALL.length) % ALL.length]), [open, show]);

  useEffect(() => {
    if (!open) return;
    close.current?.focus();
    document.documentElement.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") show(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    addEventListener("keydown", key);
    return () => {
      document.documentElement.style.overflow = "";
      removeEventListener("keydown", key);
    };
  }, [open, show, step]);

  return (
    <main className={styles.main}>
      <h1>Designs</h1>
      <p className={styles.lede}>New ideas first, then the classics from very old to modern. Each one is a real page with a code and a name. Hold the pointer over a picture to scroll it, or open it in full size.</p>
      <nav className={styles.nav} aria-label="Pages">
        {PAGES.map((p) => (
          <a key={p.id} href={`#${p.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(p.id)?.scrollIntoView({ behavior: "smooth" }); }}>
            {p.title} <span>{p.items.length}</span>
          </a>
        ))}
      </nav>
      {PAGES.map((p) => (
        <section key={p.id} id={p.id} className={styles.section}>
          <h2>{p.title}</h2>
          {[true, false].map((fresh) => (
            <div key={String(fresh)}>
              <h3 className={styles.group}>{fresh ? "New ideas" : "Classics, from old to modern"}</h3>
              <div className={styles.grid}>
                {p.items
                  .filter((d) => !!d.fresh === fresh)
                  .map((d) => (
                    <Tile key={d.id} d={d} fonts={fonts} open={() => show(d)} />
                  ))}
              </div>
            </div>
          ))}
        </section>
      ))}
      {open ? (
        <div className={styles.viewer} role="dialog" aria-modal="true" aria-label={`${open.id} ${open.name}`}>
          <div className={styles.bar}>
            <strong>
              <span className={styles.code}>{open.id}</span> {open.name}
            </strong>
            <span className={styles.barClassic}>{open.classic}</span>
            <Refs d={open} />
            <button type="button" onClick={() => step(-1)}>Previous</button>
            <button type="button" onClick={() => step(1)}>Next</button>
            <button type="button" aria-pressed={phone} onClick={() => setPhone(!phone)}>Phone width</button>
            <button type="button" ref={close} onClick={() => show(null)}>Close</button>
          </div>
          <div className={styles.stage}>
            {fonts ? <iframe key={open.id} title={open.name} srcDoc={build(open, fonts)} style={phone ? { width: 390 } : undefined} /> : null}
          </div>
        </div>
      ) : null}
    </main>
  );
}
