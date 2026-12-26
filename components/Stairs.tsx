"use client";

// The staircase of Lionel and Roger Penrose behind the homepage, and an old printmaker who climbs it for ever, both made of dots.
// In an isometric picture x goes down to the right, y goes down to the left, and z goes up. A walk of A steps along x,
// A along y, C back along x and C back along y, with n = 2(A + C) steps of height r, ends on the screen where it began
// exactly when A − C = n·r. So it closes in the picture, although it has climbed all the time.
import { useEffect, useRef } from "react";
import { DOT, U, project, rand, STEPS, tile, walker, type Dots } from "./stairs/walker";
import styles from "./Stairs.module.css";

const W = 560, H = 620, DEEP = 7, PACE = 2.6; // seconds for one stair

/** How dark each place of the building is, in grey; the dots are then thrown on this. */
function tones(night: boolean) {
  const c = document.createElement("canvas"); c.width = W * 2; c.height = H * 2; const g = c.getContext("2d", { willReadFrequently: true })!; g.scale(2, 2); g.fillStyle = "#000"; g.fillRect(0, 0, W, H); g.lineJoin = "round";
  const [top, left, right, edge] = night ? [0.2, 0.1, 0.03, 0.62] : [0.025, 0.1, 0.36, 0.7], grey = (v: number) => `rgb(${v * 255},${v * 255},${v * 255})`;
  const poly = (p: number[][], f: string | CanvasGradient) => { g.fillStyle = f; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); g.strokeStyle = grey(edge); g.lineWidth = 1.1; g.stroke(); };
  const wall = (a: number[], b: number[], v: number) => { const y = Math.min(a[1], b[1]), f = g.createLinearGradient(0, y, 0, y + DEEP * U); f.addColorStop(0, grey(v * 1.25)); f.addColorStop(0.35, grey(v * 0.85)); f.addColorStop(1, grey(v * 0.5)); poly([a, b, [b[0], b[1] + DEEP * U], [a[0], a[1] + DEEP * U]], f); };
  const all = Array.from({ length: STEPS }, (_, i) => tile(i)).sort((p, q) => project(...p)[1] - project(...q)[1]); // from the back to the front, as the picture shows it
  for (const [x, y, z] of all) { const a = project(x, y, z), b = project(x + 1, y, z), e = project(x + 1, y + 1, z), d = project(x, y + 1, z); wall(d, e, left); wall(e, b, right); poly([a, b, e, d], grey(top)); }
  const f = g.createLinearGradient(0, H * 0.5, 0, H * 0.97); f.addColorStop(0, "rgba(0,0,0,0)"); f.addColorStop(1, "#000"); g.fillStyle = f; g.fillRect(0, H * 0.5, W, H * 0.5); // the building gets lost below
  return g.getImageData(0, 0, W * 2, H * 2).data;
}
/** Throws dots so that no two are closer than the tone allows: dark places get many, light places few, and nothing looks like a grid. */
function stipple(night: boolean): Dots {
  const t = tones(night), r = rand(11), S = 1.1, cols = Math.ceil(W / S), grid = new Int32Array(cols * Math.ceil(H / S)).fill(-1), out: number[] = [];
  for (let n = 0; n < 420000; n++) {
    const x = r() * W, y = r() * H, v = t[((y * 2) | 0) * W * 2 * 4 + ((x * 2) | 0) * 4] / 255; if (v < 0.008) continue;
    const gap = Math.min(9, 1.02 / Math.sqrt(v)), k = Math.ceil(gap / S), cx = (x / S) | 0, cy = (y / S) | 0; let free = true;
    for (let j = Math.max(0, cy - k); free && j <= cy + k; j++) for (let i = Math.max(0, cx - k); i <= Math.min(cols - 1, cx + k); i++) { const q = grid[j * cols + i]; if (q >= 0 && (out[q] - x) ** 2 + (out[q + 1] - y) ** 2 < gap * gap) { free = false; break; } }
    if (free) { grid[cy * cols + cx] = out.length; out.push(x, y, DOT * (0.8 + 0.35 * r())); }
  }
  return out;
}
function dots(g: CanvasRenderingContext2D, d: Dots) { g.beginPath(); for (let i = 0; i < d.length; i += 3) { g.moveTo(d[i] + d[i + 2], d[i + 1]); g.arc(d[i], d[i + 1], d[i + 2], 0, 6.2832); } g.fill(); }

export function Stairs() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, g = cv.getContext("2d")!, still = matchMedia("(prefers-reduced-motion: reduce)").matches, back = document.createElement("canvas"), man = walker(), made: Record<string, Dots> = {};
    let raf = 0, seen = true, ready = false, last = 0, old = 0, stairs = 0.62, night = false, ink = "";
    const build = () => {
      night = document.documentElement.dataset.theme === "dark"; ink = getComputedStyle(cv).getPropertyValue("--ink").trim(); const d = Math.min(2.5, Math.max(1.5, devicePixelRatio || 1)), b = back.getContext("2d")!;
      cv.width = back.width = W * d; cv.height = back.height = H * d; b.setTransform(d, 0, 0, d, 0, 0); b.fillStyle = ink; dots(b, (made[String(night)] ??= stipple(night)));
    };
    const draw = () => {
      const d = cv.width / W, p = man(stairs % STEPS, night); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(back, 0, 0); g.setTransform(d, 0, 0, d, 0, 0);
      g.fillStyle = ink; dots(g, p.shadow);
      g.globalCompositeOperation = "destination-out"; g.lineCap = "round"; for (const [x, y, u, v, w] of p.body) { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(u + 0.01, v); g.stroke(); } g.globalCompositeOperation = "source-over"; // no stairs shine through him
      dots(g, p.dots);
    };
    const frame = (now: number) => { raf = 0; if (!seen) return; if (now - last > 30) { stairs += Math.min(0.1, (now - old) / 1000) / PACE; old = last = now; draw(); } raf = requestAnimationFrame(frame); };
    const wake = () => { if (ready && !still && !raf && seen) { old = performance.now(); raf = requestAnimationFrame(frame); } };
    const start = setTimeout(() => { build(); draw(); ready = true; cv.dataset.on = ""; wake(); }, 60); // the text comes first
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }); io.observe(cv);
    const mo = new MutationObserver(() => { if (ready) { build(); draw(); } }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => { clearTimeout(start); cancelAnimationFrame(raf); io.disconnect(); mo.disconnect(); };
  }, []);
  return <canvas ref={ref} className={styles.stairs} width={W} height={H} aria-hidden="true" />;
}
