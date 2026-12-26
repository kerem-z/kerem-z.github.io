// A second drawing kit: pencil on paper, with a hand that is not quite steady. Every line is drawn twice, and all lines are drawn
// again a few times in a second, so the picture is a little alive.
import { mix, rnd, type G } from "./art";

export const PENCIL = "#232326", LEAD = "rgba(35,35,38,.5)", PAPER = "#e8e6df", SCARF = "#a8322a";
let boil = 0, count = 0;
/** Which of the four drawings is on the screen now. */
export const beat = () => boil;
/** Story calls this first in every frame. */
export function sharpen(t: number) { boil = Math.floor(t * 5) % 4; count = 0; }
const shake = (k: number) => rnd(k * 1.37 + boil * 77.7) - 0.5;

type O = { w?: number; c?: string; r?: number; close?: boolean; fill?: string | null; twice?: boolean };
/** A line through pts, by hand. r: how unsteady. */
export function rough(g: G, pts: number[][], o: O = {}) {
  const { w = 1.7, c = PENCIL, r = 1.5, close = false, fill = null, twice = true } = o, p = close ? [...pts, pts[0]] : pts, id = ++count * 31;
  const trace = (n: number) => {
    g.beginPath(); p.forEach((q, i) => {
      if (!i) { g.moveTo(q[0] + shake(id + n) * r, q[1] + shake(id + n + 9) * r); return; }
      const a = p[i - 1], l = Math.hypot(q[0] - a[0], q[1] - a[1]), b = Math.min(3.2, l * 0.012) * r, k = id + i * 7 + n * 501; // a long line bends a little
      g.quadraticCurveTo(mix(a[0], q[0], 0.5) + shake(k) * b * 1.6, mix(a[1], q[1], 0.5) + shake(k + 1) * b * 1.6, q[0] + shake(k + 2) * r, q[1] + shake(k + 3) * r);
    });
  };
  if (fill) { trace(0); g.fillStyle = fill; g.fill(); }
  g.strokeStyle = c; g.lineCap = g.lineJoin = "round"; g.lineWidth = w; trace(0); g.stroke(); if (twice) { g.save(); g.globalAlpha *= 0.55; g.lineWidth = w * 0.7; trace(1); g.stroke(); g.restore(); }
}
export const oval = (x: number, y: number, a: number, b = a, n = 14, from = 0, to = 6.283) => Array.from({ length: n + 1 }, (_, i) => { const u = mix(from, to, i / n); return [x + Math.cos(u) * a, y + Math.sin(u) * b]; });

/** Shade the inside of a closed shape with parallel lines. */
export function hatch(g: G, pts: number[][], o: { gap?: number; angle?: number; w?: number; c?: string; cross?: boolean } = {}) {
  const { gap = 6, angle = -0.8, w = 1, c = LEAD, cross = false } = o, xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2, R = Math.hypot(Math.max(...xs) - x, Math.max(...ys) - y) + 4, id = ++count * 13;
  g.save(); g.beginPath(); pts.forEach((p) => g.lineTo(p[0], p[1])); g.closePath(); g.clip(); g.translate(x, y); g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round";
  for (const a of cross ? [angle, angle + 1.35] : [angle]) { g.save(); g.rotate(a); g.beginPath(); for (let q = -R, i = 0; q < R; q += gap, i++) { g.moveTo(-R, q + shake(id + i) * 2); g.quadraticCurveTo(0, q + shake(id + i + 50) * 3, R, q + shake(id + i + 90) * 2); } g.stroke(); g.restore(); }
  g.restore();
}
export function write(g: G, s: string, x: number, y: number, size: number, c = PENCIL, a: CanvasTextAlign = "center") { g.fillStyle = c; g.textAlign = a; g.font = `italic ${size}px Georgia, serif`; g.fillText(s, x + shake(3) * 0.7, y + shake(4) * 0.7); }

export type Way = { walk?: number; amp?: number; look?: number; arm?: number; far?: number; face?: number; fall?: number; t?: number; sit?: boolean };
/** A long thin man with a coat and a scarf. He stands at (x, y) and is about 150 high. */
export function man(g: G, x: number, y: number, k = 1, o: Way = {}) {
  const { walk = 0, amp = 0, look = 0, arm = 0.25, far = -0.2, face = 1, fall = 0, t = 0, sit = false } = o; g.save(); g.translate(x, y); g.scale(k * face, k); g.rotate(fall * 0.35);
  const hip = sit ? -22 : -56 + Math.abs(Math.sin(walk)) * 2.5 * amp, leg = (s: number, c: string) => { if (sit) { rough(g, [[s * 3, hip], [30, hip - 4 + s * 2], [34 + s * 3, 0], [44 + s * 3, 0]], { w: 3, c }); return; } const a = Math.sin(walk + (s > 0 ? 0 : Math.PI)) * 0.62 * amp + s * 0.09 + fall * s * 0.5, b = Math.max(0, Math.cos(walk + (s > 0 ? 0 : Math.PI))) * 0.95 * amp + fall * 0.5, kx = Math.sin(a) * 29, ky = hip + Math.cos(a) * 29, fx = kx + Math.sin(a - b) * 28, fy = ky + Math.cos(a - b) * 28; rough(g, [[s * 3, hip], [kx, ky], [fx, fy], [fx + 11, fy + 0.5 - b * 5]], { w: 3, c }); };
  leg(-1, "#55555a"); const sway = Math.sin(walk * 2) * 2 * amp, flap = Math.sin(t * 2.1) * 1.5 + amp * 5 + fall * 12;
  const sleeve = (a: number, c: string, s: number) => { const e = [Math.sin(a) * 25 + s, -96 + Math.cos(a) * 25], h = [e[0] + Math.sin(a + 0.45) * 24, e[1] + Math.cos(a + 0.45) * 24]; rough(g, [[s, -97], e, h], { w: 5.6, c }); rough(g, [h, [h[0] + Math.sin(a + 0.6) * 6, h[1] + Math.cos(a + 0.6) * 6]], { w: 2.2 }); };
  sleeve(far - Math.sin(walk) * 0.5 * amp, "#77777c", 2);
  // The coat is too long for him
  const low = sit ? -14 : -34, coat = [[-6, -104], [8, -104], [13, -78], [15 + sway, low], [-17 - flap, low + 4], [-12, -76]]; rough(g, coat, { close: true, fill: "#c9c7c1", w: 2 }); hatch(g, coat, { gap: 4.4, angle: 1.2 }); rough(g, [[5, -101], [6, -70], [5 + sway, low + 2]], { w: 1.2 }); for (const b of [-88, -74, -60]) rough(g, oval(9, b, 1.2, 1.2, 5), { w: 1.2, r: 0.4 });
  leg(1, PENCIL); sleeve(arm + Math.sin(walk) * 0.5 * amp, "#3c3c41", 1);
  g.save(); g.translate(2, -108); g.rotate(look * 0.35);
  const skull = [[-9, -4], [-19, -18], [-17, -36], [-3, -45], [12, -41], [18, -28], [16, -21], [28, -15], [17, -12], [14, -3], [4, 2]]; rough(g, skull, { close: true, fill: PAPER, w: 1.9 }); hatch(g, [[-9, -4], [-19, -18], [-17, -36], [-9, -41], [-8, -14], [2, 1]], { gap: 4, angle: 0.9 });
  for (let i = 0; i < 6; i++) rough(g, [[-12 + i * 4, -42 - Math.sin(i) * 2], [-19 + i * 5, -52 - rnd(i) * 8]], { w: 1.4 }); // six hairs
  if (t % 4.1 < 0.15 && t) rough(g, [[8, -27], [13, -27]], { w: 1.6 }); else { g.fillStyle = PENCIL; g.beginPath(); g.ellipse(10.5, -27, 1.7, 2.5, 0, 0, 7); g.fill(); } rough(g, [[6, -33], [14, -34 + fall * -4]], { w: 1.5 }); rough(g, fall > 0.3 ? oval(12, -7, 2.4, 3, 6) : [[9, -7], [14, -7.6]], { w: 1.3 }); g.restore();
  rough(g, [[-9, -109], [3, -103], [13, -108]], { w: 6.5, c: SCARF, r: 1 }); const v = Math.sin(t * 2.6) * 4 - amp * 6; rough(g, [[-7, -107], [-22, -101 + v - fall * 24], [-37, -104 - v - fall * 40]], { w: 5.4, c: SCARF, r: 1 }); g.restore();
}
/** The tortoise from the dialogues. */
export function tortoise(g: G, x: number, y: number, k = 1, o: { t?: number; up?: number; face?: number; walk?: number } = {}) {
  const { t = 0, up = 0.3, face = 1, walk = 0 } = o; g.save(); g.translate(x, y); g.scale(k * face, k);
  for (const [f, p] of [[-21, 0], [-10, 2], [17, 1], [27, 3]]) rough(g, [[f, -13], [f + Math.sin(walk + p * 1.6) * 3, -1], [f + 6, 0]], { w: 4 });
  rough(g, [[-32, -12], [-42, -7]], { w: 2.4 }); const b = Math.sin(t * 1.1) * 1.2, hx = 47 - up * 4, hy = -20 - up * 20 + b; rough(g, [[29, -15], [39, -18], [hx - 3, hy + 6]], { w: 7, c: "#8b8b8d" }); rough(g, [[hx - 7, hy + 4], [hx - 7, hy - 6], [hx + 2, hy - 9], [hx + 10, hy - 3], [hx + 9, hy + 4], [hx, hy + 6]], { close: true, fill: PAPER, w: 1.7 });
  rough(g, oval(hx + 2.5, hy - 2.6, 3.4, 3.4, 8), { w: 1.1, r: 0.6 }); g.fillStyle = PENCIL; g.beginPath(); g.arc(hx + 3, hy - 2.4, 1.2, 0, 7); g.fill(); rough(g, [[hx + 3, hy + 2.4], [hx + 9, hy + 1.6]], { w: 1.1, r: 0.5 });
  const shell = [[-36, -11], [-31, -28], [-16, -41], [4, -43], [22, -34], [33, -11]]; rough(g, shell, { close: true, fill: "#cfcdc6", w: 2.1 }); hatch(g, [[-36, -11], [-31, -28], [-16, -41], [-8, -42], [-12, -11]], { gap: 4, cross: true }); for (const s of [[[-19, -39], [-13, -25], [-19, -11]], [[7, -43], [10, -25], [7, -11]], [[-31, -26], [-13, -25], [10, -25], [28, -23]]]) rough(g, s, { w: 1.2 }); g.restore();
}
/** Paper with the dust of the pencil, dark at the edges. */
export function paper(g: G, w: number, h: number) {
  g.fillStyle = PAPER; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(40,40,46,.045)"; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 90; i++) { const x = rnd(i) * w * 1.2, y = rnd(i + 200) * h, l = 60 + rnd(i + 90) * 190; g.moveTo(x, y); g.lineTo(x - l * 0.7, y + l); } g.stroke();
  const V = g.createRadialGradient(w * 0.55, h * 0.45, Math.min(w, h) * 0.3, w * 0.55, h * 0.5, Math.max(w, h) * 0.72); V.addColorStop(0, "rgba(52,52,60,0)"); V.addColorStop(1, "rgba(52,52,60,.42)"); g.fillStyle = V; g.fillRect(0, 0, w, h);
}
