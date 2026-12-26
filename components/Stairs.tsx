"use client";

// The staircase of Lionel and Roger Penrose behind the homepage, and an old printmaker who climbs it for ever, both made of dots.
// In an isometric picture x goes down to the right, y goes down to the left, and z goes up. A walk of A steps along x,
// A along y, C back along x and C back along y, with n = 2(A + C) steps of height r, ends on the screen where it began
// exactly when A − C = n·r. So it closes in the picture, although it has climbed all the time.
// After one whole round the building turns over, and there are three endings, one after the other. He finds a rope, and the rope
// is old: he falls out of the picture below, and because the building has gone on turning, he comes in again above. Or he does not
// notice anything and walks on below the stairs. Or he has an umbrella with him.
import { useEffect, useRef } from "react";
import { DOT, U, project, rand, STEPS, tile, walker, type Dots } from "./stairs/walker";
import styles from "./Stairs.module.css";

const W = 560, H = 620, DEEP = 7, PACE = 2.1; // seconds for one stair
const BEGIN = 0.62, TURN = [0.7, 3.3], LOST = 1.35, GRAB = 2.35, SNAP = 8.3, BACK = [8.7, 10.9], ROPE = 128;
/** For each ending: when he comes in above, when he lands, and when it is over. */
const TIMES = [[10.35, 11.05, 11.6], [0, 0, 11.4], [9.6, 13.4, 14]];
/** Where the rope is tied: the edge of a stair near the first one. */
const RING = [306, 214];

const clamp = (v: number) => Math.max(0, Math.min(1, v)), ease = (v: number) => v * v * (3 - 2 * v);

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
    let raf = 0, seen = true, ready = false, last = 0, old = 0, stairs = BEGIN, over = -1, end = 0, night = false, ink = "";
    const build = () => {
      night = document.documentElement.dataset.theme === "dark"; ink = getComputedStyle(cv).getPropertyValue("--ink").trim(); const d = Math.min(2.5, Math.max(1.5, devicePixelRatio || 1)), b = back.getContext("2d")!;
      cv.width = back.width = W * d; cv.height = back.height = H * d; b.setTransform(d, 0, 0, d, 0, 0); b.fillStyle = ink; dots(b, (made[String(night)] ??= stipple(night)));
    };
    const wipe = (body: readonly (readonly number[])[]) => { g.globalCompositeOperation = "destination-out"; g.lineCap = "round"; for (const [x, y, u, v, w] of body) { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(u + 0.01, v); g.stroke(); } g.globalCompositeOperation = "source-over"; }; // no stairs shine through him
    const plain = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); };
    // He falls a little, the umbrella opens, and he has time to look around
    const floats = (t: number, w: { to: (x: number, y: number) => [number, number] }, world: (x: number) => { to: (x: number, y: number) => [number, number] }) => {
      const [DROP, LAND, OVER] = TIMES[2], landing = t >= DROP, air = Math.max(0, t - LOST), open = landing ? 1 - ease(clamp((t - LAND) / 0.35)) : ease(clamp((air - 0.55) / 0.35)), up = landing ? 1 - ease(clamp((t - LAND) / 0.45)) : ease(clamp(air / 0.5));
      const p = landing ? man(BEGIN, night, up, 0) : man((BEGIN + (t < LOST ? 0 : air * 0.16)) % STEPS, night, up, Math.sin(t) * 0.15), [mx, my] = t < LOST || landing ? p.feet : p.hands, reach = p.hands[1] - p.feet[1]; let X, Y, tilt;
      if (landing) { const q = clamp((t - DROP) / (LAND - DROP)), away = 1 - q; X = mx + Math.sin(t * 1.5) * 34 * away; Y = my - 470 * (away * 0.72 + away * away * 0.28); tilt = Math.sin(t * 1.5 + 0.9) * 0.16 * Math.min(1, away * 3); }
      else if (t < LOST) { [X, Y] = w.to(...man(BEGIN, night).feet); tilt = Math.min(0.5, ease(clamp((t - TURN[0]) / (TURN[1] - TURN[0]))) * Math.PI * 0.55); }
      else { const [fx, fy] = world(LOST).to(...man(BEGIN, night).feet), fast = Math.min(air, 0.85); X = fx + 26 * Math.min(1, air) + Math.sin(air * 1.5) * 30 * clamp(air - 0.4); Y = fy + reach + 60 * fast + 95 * fast * fast + 88 * Math.max(0, air - 0.85); tilt = 0.45 * (1 - clamp(air * 1.6)) + Math.sin(air * 1.5 + 0.9) * 0.16 * clamp(air - 0.4); }
      const c = Math.cos(tilt), n = Math.sin(tilt), put = (x: number, y: number): [number, number] => [X + (x - mx) * c - (y - my) * n, Y + (x - mx) * n + (y - my) * c], seen = (y: number) => clamp((y - 4) / 50) * (landing ? 1 : clamp((H - 6 - y) / 70));
      if (Y > H + 200 || t > OVER) return;
      wipe(p.body.map(([a, b, u, v, m]) => [...put(a, b), ...put(u, v), m])); const now: Dots = [], add = (x: number, y: number, r: number, i: number) => { const [a, b] = put(x, y); if ((i * 0.618) % 1 < seen(b)) now.push(a, b, r); };
      for (let i = 0; i < p.dots.length; i += 3) add(p.dots[i], p.dots[i + 1], p.dots[i + 2], i / 3);
      if (up > 0.5) { // the umbrella: a stick, a handle, and a roof with six ribs
        const [hx, hy] = p.hands, wide = 7 + 45 * open, tall = 40 - 16 * open, top = hy - 62;
        for (let i = 0; i < 130; i++) add(hx + ((i % 2) - 0.5) * 1.3, top - 6 + i * 0.6, DOT, i);
        for (let i = 0; i < 1500; i++) { const a = ((i * 0.61803) % 1) * 2 - 1, b = ((i * 0.7549) % 1), y = Math.sqrt(1 - a * a), rib = Math.abs(((a * 3 + 9.5) % 1) - 0.5), tone = 0.42 + 0.4 * clamp(0.5 + a * 0.7) + (rib > 0.44 ? 0.6 : 0); if ((i * 0.3819) % 1 > tone) continue; add(hx + a * wide, top + tall * (1 - y) + (tall * y + Math.abs(Math.sin(a * 9.42)) * -4 * open) * b * (0.72 + 0.28 * Math.abs(a)), DOT * 0.95, i); }
        for (let i = 0; i <= 150; i++) { const a = (i / 75 - 1) * 0.999, y = Math.sqrt(1 - a * a); add(hx + a * wide, top + tall * (1 - y), DOT * 1.1, i); }
      }
      dots(g, now);
    };
    const draw = () => {
      const d = cv.width / W; plain();
      if (over < 0) { const p = man(stairs % STEPS, night); g.drawImage(back, 0, 0); g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = ink; dots(g, p.shadow); wipe(p.body); dots(g, p.dots); return; }
      const [DROP, LAND] = TIMES[end], AGAIN = BACK, t = over, go = (x: number, [p, q]: number[]) => ease(clamp((x - p) / (q - p))), half = (x: number) => go(x, TURN) + go(x, AGAIN);
      // The building: angle, and a little up while it hangs, so that there is room below it
      const world = (x: number) => { const h = half(x), a = h * Math.PI, u = Math.sin((h * Math.PI) / 2) ** 2, k = 1 - 0.1 * Math.sin(a) ** 2, c = Math.cos(a) * k, n = Math.sin(a) * k, sh = x < TURN[0] + 0.3 ? Math.sin(x * 60) * 1.6 * clamp(x * 2) : 0; return { a, k, to: (px: number, py: number): [number, number] => [280 + (px - 280) * c - (py - 310) * n + sh, 310 + (px - 280) * n + (py - 310) * c - 118 * u] }; };
      const w = world(t), o = w.to(0, 0); g.setTransform(d, 0, 0, d, 0, 0); g.save(); g.translate(...o); g.rotate(w.a); g.scale(w.k, w.k); g.drawImage(back, 0, 0, W, H); g.restore();
      const top = g.createLinearGradient(0, 0, 0, 150); top.addColorStop(0, "#000"); top.addColorStop(1, "rgba(0,0,0,0)"); g.save(); g.globalAlpha = Math.sin((half(t) * Math.PI) / 2) ** 2; g.globalCompositeOperation = "destination-out"; g.fillStyle = top; g.fillRect(0, 0, W, 150); g.restore(); g.fillStyle = ink; // it hangs from nowhere
      if (end === 1) { // Down is where the stairs are. He has not noticed anything.
        const p = man((BEGIN + t / PACE) % STEPS, night), c = Math.cos(w.a) * w.k, n = Math.sin(w.a) * w.k, put = (q: Dots) => { const out: Dots = []; for (let i = 0; i < q.length; i += 3) { const x = q[i], y = q[i + 1]; out.push(o[0] + x * c - y * n, o[1] + x * n + y * c, q[i + 2]); } return out; };
        dots(g, put(p.shadow)); wipe(p.body.map(([a, b, u, v, m]) => [...w.to(a, b), ...w.to(u, v), m])); dots(g, put(p.dots)); return;
      }
      if (end === 2) { floats(t, w, world); return; }
      // The rope falls out of the building when it turns
      const ring = w.to(RING[0], RING[1]), out = ease(clamp((t - 1.5) / 0.75)), hold = t - GRAB, swing = hold < 0 ? 0.35 * out * Math.cos(t * 3) : 0.36 * Math.exp(-hold * 0.32) * Math.cos(hold * 2.5) + 0.05 * Math.sin(hold * 5.3) * clamp(hold);
      // Two times he climbs a little, and two times he slides down again
      const climb = hold < 0 ? 0 : [[0.9, 2.3, 2.75, 34], [3.2, 5, 5.35, 52]].reduce((v, [p, q, e, n]) => v + n * ease(clamp((hold - p) / (q - p))) * (1 - ease(clamp((hold - q) / (e - q)))), 0), grip = ROPE - 12 - climb;
      const line = (x: number, y: number, long: number, angle: number, loose = 0) => { const L: Dots = []; for (let i = 0; i < long * 2.1; i++) { const q = i / 2.1, bend = Math.sin(q * 0.05 + t * 4) * (loose ? 5 * (q / long) : 1.2), z = ((i % 3) - 1) * 1.15; L.push(x + Math.sin(angle) * q + Math.cos(angle) * (z + bend), y + Math.cos(angle) * q - Math.sin(angle) * (z + bend), DOT * 1.05); } dots(g, L); };
      const broke = t > SNAP, fell = Math.max(0, t - SNAP);
      if (out > 0 && t < AGAIN[1] - 0.6) { if (!broke) line(ring[0], ring[1], ROPE * out, swing); else line(ring[0], ring[1], 26 * (1 - half(t) + 1), 0.2 * Math.sin(t * 9), 1); }
      if (t > SNAP - 1.1 && !broke) { const L: Dots = []; for (let i = 0; i < 9; i++) { const q = 22 + (i % 3) * 3, e = (t - SNAP + 1.1) * 9; L.push(ring[0] + Math.sin(swing) * q + (i % 2 ? 1 : -1) * e * (0.4 + (i % 4) * 0.2), ring[1] + q - e * 0.3, DOT); } dots(g, L); } // the first threads
      // He
      const air = t < LOST ? 0 : t < GRAB ? (t - LOST) * 1.6 : 1.6 + (broke ? (SNAP - GRAB) * 0.42 + fell * 1.7 : hold * 0.42), up = ease(clamp((t - LOST) / 0.7)) * (broke ? 1 - 0.35 * ease(clamp(fell * 2)) : 1), landing = t >= DROP;
      const p = landing ? man(BEGIN, night) : man((BEGIN + air) % STEPS, night, up, climb > 0 ? Math.sin(hold * 7) : Math.sin(t * 2) * 0.3); let X = 0, Y = 0, tilt = 0, mx = p.hands[0], my = p.hands[1];
      const floor = (x: number) => world(x).to(...man(BEGIN, night).feet);
      if (landing) { mx = X = p.feet[0]; my = p.feet[1]; const q = clamp((t - DROP) / (LAND - DROP)); Y = my - 420 * (1 - q * q); }
      else {
        const hx = ring[0] + Math.sin(swing) * grip, hy = ring[1] + Math.cos(swing) * grip, reach = p.hands[1] - p.feet[1];
        if (t < LOST) { mx = p.feet[0]; my = p.feet[1]; [X, Y] = floor(t); tilt = Math.min(0.5, half(t) * Math.PI * 0.55); }
        else if (t < GRAB) { const f = (t - LOST) / (GRAB - LOST), [fx, fy] = floor(LOST), sx = fx + Math.sin(0.2) * 60, sy = fy + reach; X = sx + (hx - sx) * ease(f); Y = sy + (hy - sy) * f * f - 60 * f * (1 - f); tilt = 0.45 * (1 - f) + -swing * f; }
        else if (!broke) { X = hx; Y = hy; tilt = -swing; }
        else { X = hx + fell * 14; Y = hy + 60 * fell + 430 * fell * fell; tilt = -swing * 0.5 + fell * 0.9; }
      }
      const c = Math.cos(tilt), n = Math.sin(tilt), squash = landing && t > LAND ? 1 - 0.09 * Math.sin(Math.PI * clamp((t - LAND) / 0.4)) : 1, put = (x: number, y: number): [number, number] => { const a = x - mx, b = (y - my) * squash; return [X + a * c - b * n, Y + a * n + b * c]; };
      if (Y > H + 260) return;
      wipe(p.body.map(([a, b, u, v, m]) => [...put(a, b), ...put(u, v), m]));
      const now: Dots = []; for (let i = 0; i < p.dots.length; i += 3) { const [x, y] = put(p.dots[i], p.dots[i + 1]), end = landing ? 1 : clamp((H - 6 - y) / 70), top = clamp((y - 4) / 60); if ((i * 0.206) % 1 < end * top) now.push(x, y, p.dots[i + 2]); } dots(g, now);
      if (broke && fell < 1.6) line(X, Y - 44, 70, 0.25 * Math.sin(t * 8), 1);
    };
    const frame = (now: number) => { raf = 0; if (!seen) return; if (now - last > 30) { const dt = Math.min(0.1, (now - old) / 1000); old = last = now;
      if (over >= 0) { over += dt; if (over > TIMES[end][2]) { over = -1; stairs = end === 1 ? BEGIN + TIMES[1][2] / PACE : BEGIN; end = (end + 1) % 3; } } else { stairs += dt / PACE; if (stairs >= BEGIN + STEPS) over = 0; }
      draw(); } raf = requestAnimationFrame(frame); };
    const wake = () => { if (ready && !still && !raf && seen) { old = performance.now(); raf = requestAnimationFrame(frame); } };
    const start = setTimeout(() => { build(); draw(); ready = true; cv.dataset.on = ""; wake(); }, 60); // the text comes first
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }); io.observe(cv);
    const mo = new MutationObserver(() => { if (ready) { build(); draw(); } }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => { clearTimeout(start); cancelAnimationFrame(raf); io.disconnect(); mo.disconnect(); };
  }, []);
  return <canvas ref={ref} className={styles.stairs} width={W} height={H} aria-hidden="true" />;
}
