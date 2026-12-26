"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { G } from "./art";
import { graphite, sharpen } from "./sketch";
import styles from "./story.module.css";

export type Step = {
  kind?: "title" | "quote" | "word" | "blank";
  /** Put a light or dark sheet behind the text. */
  panel?: boolean;
  ink?: string;
  body?: ReactNode;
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
  const paint = useRef(draw);
  useEffect(() => {
    paint.current = draw;
  }, [draw]);

  useEffect(() => {
    const el = root.current!;
    const cv = canvas.current!;
    const g = cv.getContext("2d")!;
    const parts = Array.from(el.querySelectorAll<HTMLElement>(`.${styles.step}`));
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.dataset.live = "";
    let z = -1;
    let raf = 0;
    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame);
      // The height of the canvas (100lvh) does not change when a phone hides its address bar
      const h = cv.clientHeight;
      const w = document.documentElement.clientWidth;
      const end = el.getBoundingClientRect().bottom;
      if (end < 0) {
        cv.style.transform = "translateY(-100%)";
        return;
      }
      let to = 0;
      const mid = h / 2;
      const c = parts.map((p) => {
        const r = p.getBoundingClientRect();
        return (r.top + r.bottom) / 2;
      });
      for (let i = 0; i < c.length; i++) if (c[i] <= mid) to = i + (i + 1 < c.length ? Math.min(1, (mid - c[i]) / (c[i + 1] - c[i])) : 0);
      z = z < 0 || still || Math.abs(to - z) > 2 ? to : z + (to - z) * 0.14;
      parts.forEach((p, i) => {
        if (Math.abs(c[i] - mid) < h * 0.42) p.dataset.on = "";
        else delete p.dataset.on;
      });
      const d = Math.min(2, devicePixelRatio || 1);
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) {
        cv.width = Math.round(w * d);
        cv.height = Math.round(h * d);
      }
      // The picture leaves the screen together with the last step.
      cv.style.transform = `translateY(${Math.min(0, end - h)}px)`;
      g.setTransform(d, 0, 0, d, 0, 0);
      g.clearRect(0, 0, w, h);
      sharpen(still ? 0 : ms / 1000);
      paint.current(g, w, h, z, still ? 0 : ms / 1000);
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
  }, [color]);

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
      </div>
      <div className={styles.notes}>{children}</div>
    </main>
  );
}
