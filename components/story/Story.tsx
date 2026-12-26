"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { near, type G } from "./art";
import { graphite, sharpen } from "./sketch";
import styles from "./story.module.css";

export type Step = {
  kind?: "title" | "quote" | "word" | "blank";
  /** Put a light or dark sheet behind the text. */
  panel?: boolean;
  ink?: string;
  body?: ReactNode;
  /** The picture of the step before stays, and only the text goes on. */
  hold?: boolean;
  /** A picture of its own instead of the common one, in a box of 580 × 540 around (0, 0). This step does not count for z. */
  scene?: (g: G, t: number) => void;
};

/** Turns (every remark (also inside another one)) into nested asides. */
export function Tell({ children, note }: { children: string; note?: ReactNode }) {
  const [open, setOpen] = useState(false);
  let i = 0;
  const read = (): ReactNode[] => {
    const out: ReactNode[] = [];
    let text = "";
    while (i < children.length) {
      const c = children[i++];
      if (c === "(") {
        out.push(text);
        text = "";
        const at = i;
        const inner = read();
        out.push(
          <span key={at} className={styles.aside}>
            ({inner}
            <span className={inner.length > 1 ? styles.late : undefined}>)</span>
          </span>,
        );
      } else if (c === ")") break;
      else text += c;
    }
    out.push(text);
    return out;
  };
  const text = read();
  if (!note) return <p>{text}</p>;
  return (
    <>
      <p>
        {text}
        <button type="button" className={styles.mark} aria-expanded={open} aria-label="Note" onClick={() => setOpen(!open)}>
          {open ? "×" : "note"}
        </button>
      </p>
      <div className={styles.fold} data-open={open} inert={!open}>
        <p>{note}</p>
      </div>
    </>
  );
}

/**
 * One drawing behind a column of text. draw gets z, the number of the step in the
 * middle of the screen, as a smooth value, and the time in seconds.
 */
export function Story({
  steps,
  draw,
  theme,
  color = Infinity,
  children,
}: {
  steps: Step[];
  draw: (g: G, w: number, h: number, z: number, t: number) => void;
  theme: CSSProperties;
  /** All pictures are pencil drawings without color. From this step on, color is allowed. */
  color?: number;
  children?: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<HTMLDivElement>(null);
  const back = (theme as Record<string, string>)["--story-back"];
  const paint = useRef(draw);
  const all = useRef(steps);
  useEffect(() => {
    paint.current = draw;
    all.current = steps;
  }, [draw, steps]);

  useEffect(() => {
    const el = root.current!;
    const cv = canvas.current!;
    const g = cv.getContext("2d")!;
    const parts = Array.from(el.querySelectorAll<HTMLElement>(`.${styles.step}`));
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.dataset.live = "";
    // Steps that hold the picture, or have their own one, do not move z
    const at: number[] = [];
    all.current.forEach((s, i) => at.push(i ? at[i - 1] + (s.hold || s.scene ? 0 : 1) : 0));
    let r = -1;
    let raf = 0;
    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame);
      // The height of the canvas (100lvh) does not change when a phone hides its address bar
      const h = cv.clientHeight;
      const w = document.documentElement.clientWidth;
      // After the last step the drawing goes away slowly, and the paper of the page comes through
      const gone = Math.min(1, Math.max(0, (h - last.current!.getBoundingClientRect().top) / (h * 0.72)));
      cv.style.opacity = String(1 - gone);
      const tail = parts[parts.length - 1].firstElementChild as HTMLElement | null;
      if (tail) tail.style.opacity = gone > 0 ? String(Math.max(0, 1 - gone * 2.2)) : "";
      if (gone >= 1) return;
      let to = 0;
      const mid = h / 2;
      const c = parts.map((p) => {
        const r = p.getBoundingClientRect();
        return (r.top + r.bottom) / 2;
      });
      for (let i = 0; i < c.length; i++) if (c[i] <= mid) to = i + (i + 1 < c.length ? Math.min(1, (mid - c[i]) / (c[i + 1] - c[i])) : 0);
      r = r < 0 || still || Math.abs(to - r) > 2 ? to : r + (to - r) * 0.14;
      const lo = Math.floor(r);
      const z = at[lo] + ((at[lo + 1] ?? at[lo]) - at[lo]) * (r - lo);
      parts.forEach((p, i) => {
        if (Math.abs(c[i] - mid) < h * 0.42) p.dataset.on = "";
        else delete p.dataset.on;
      });
      const d = Math.min(2, devicePixelRatio || 1);
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) {
        cv.width = Math.round(w * d);
        cv.height = Math.round(h * d);
      }
      g.setTransform(d, 0, 0, d, 0, 0);
      g.clearRect(0, 0, w, h);
      sharpen(still ? 0 : ms / 1000);
      const t = still ? 0 : ms / 1000;
      const own = Math.max(...[lo, lo + 1].map((i) => (all.current[i]?.scene ? near(r, i, 0.3) : 0)));
      if (own < 1) paint.current(g, w, h, z, t);
      if (own > 0) {
        g.save();
        g.globalAlpha = own;
        g.fillStyle = back;
        g.fillRect(0, 0, w, h);
        g.restore();
        for (const i of [lo, lo + 1]) {
          const a = all.current[i]?.scene ? near(r, i, 0.3) : 0;
          if (a <= 0.01) continue;
          const wide = w > 860;
          // On a phone the picture takes the room that the text leaves when the step is in the middle of the screen
          const low = wide ? 0 : Math.min(h * 0.72, parts[i].firstElementChild!.getBoundingClientRect().bottom - c[i] + mid + 10);
          const k = wide ? Math.min((w * 0.5) / 580, (h * 0.86) / 540) : Math.min((w * 0.96) / 580, (h - low - 14) / 560);
          g.save();
          g.globalAlpha = a;
          g.translate(wide ? w * 0.71 : w * 0.5, (wide ? h * 0.54 : (low + h - 14) / 2) + (1 - a) * 16);
          g.scale(k, k);
          all.current[i].scene!(g, t);
          g.restore();
        }
      }
      if (z < color) {
        graphite(g, w, h);
        // Takes every color out. This is faster than a filter on the canvas
        g.globalCompositeOperation = "saturation";
        g.fillStyle = "#808080";
        g.fillRect(0, 0, w, h);
        g.globalCompositeOperation = "source-over";
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [color, back]);

  return (
    <main>
      <div className={styles.story} ref={root} style={theme}>
        <canvas className={styles.canvas} ref={canvas} aria-hidden />
        {steps.map((s, i) => (
          <section
            key={i}
            className={[styles.step, s.kind && styles[s.kind], s.panel && styles.panel].filter(Boolean).join(" ")}
            style={s.ink ? ({ color: s.ink, "--story-panel": "rgba(24,24,26,.84)" } as CSSProperties) : undefined}
          >
            {s.body ? <div>{s.body}</div> : null}
          </section>
        ))}
        <div className={styles.outro} ref={last} aria-hidden />
      </div>
      <div className={styles.notes}>{children}</div>
    </main>
  );
}
