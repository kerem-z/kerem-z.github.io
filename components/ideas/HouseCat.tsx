"use client";

import { useEffect, useRef } from "react";
import { cat, clamp } from "../story/art";
import styles from "./ideas.module.css";

/** The cat of the house. She comes about once in twenty visits, sits down, and leaves again. She cannot be clicked. She is a cat. */
export function HouseCat() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = canvas.current!, called = new URLSearchParams(location.search).has("cat");
    if ((!called && Math.random() > 0.05) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const g = cv.getContext("2d")!, d = Math.min(2, devicePixelRatio || 1), wait = called ? 0.5 : 6 + Math.random() * 20, seat = 0.55 + Math.random() * 0.3; let raf = 0, t0 = 0; cv.width = 120 * d; cv.height = 78 * d; cv.style.display = "block";
    const frame = (ms: number) => {
      t0 ||= ms; const t = (ms - t0) / 1000 - wait, W = innerWidth, stop = W * seat, v = 52, come = (stop + 90) / v, sit = 24, goes = t > come + sit, x = t < come ? -90 + t * v : goes ? stop + (t - come - sit) * v : stop;
      if (x > W + 90) { cv.style.display = "none"; return; } raf = requestAnimationFrame(frame); if (t < 0) { cv.style.transform = "translateX(-200px)"; return; }
      const amp = t < come ? clamp((come - t) * 2.5) : goes ? clamp((t - come - sit) * 2.5) : 0; cv.style.transform = `translateX(${(x - 60).toFixed(1)}px)`; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, 120, 78); cat(g, 60, 77, "#6f6e72", { k: 1.15, t, walk: x * 0.115, amp });
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={canvas} className={styles.cat} aria-hidden />;
}
