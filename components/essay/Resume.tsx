"use client";

import { useEffect, useState } from "react";
import styles from "./essay.module.css";

/** Remembers the last section on this computer, and offers it once on the next visit. */
export function Resume({ name }: { name: string }) {
  const [at, setAt] = useState<{ id: string; title: string } | null>(null);
  useEffect(() => {
    const key = `read:${name}`, heads = Array.from(document.querySelectorAll<HTMLElement>("article h2[id]"));
    let timer = 0, old: string | null = null;
    try { old = localStorage.getItem(key); } catch { return; }
    const h = heads.find((e) => e.id === old);
    if (h && !location.hash && scrollY < innerHeight) timer = window.setTimeout(() => setAt({ id: h.id, title: h.textContent ?? "" }), 900);
    let wait = 0;
    const note = () => {
      if (wait) return;
      wait = window.setTimeout(() => {
        wait = 0;
        const i = heads.findLastIndex((e) => e.getBoundingClientRect().top < innerHeight * 0.4);
        if (i < 0) return;
        setAt(null);
        try { if (i === heads.length - 1) localStorage.removeItem(key); else if (i > 0) localStorage.setItem(key, heads[i].id); } catch {}
      }, 400);
    };
    addEventListener("scroll", note, { passive: true });
    return () => { removeEventListener("scroll", note); clearTimeout(timer); clearTimeout(wait); };
  }, [name]);
  if (!at) return null;
  return (
    <div className={styles.resume} role="status">
      <span>Last time you stopped at <a href={`#${at.id}`} onClick={() => setAt(null)}>{at.title}</a></span>
      <button type="button" aria-label="Close" onClick={() => setAt(null)}>×</button>
    </div>
  );
}
