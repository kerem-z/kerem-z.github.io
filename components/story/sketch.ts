// A second drawing kit: pencil on paper, with a hand that is not quite steady. Every line is drawn twice, and all lines are drawn
// again a few times in a second, so the picture is a little alive.
import { mix, rnd, type G } from "./art";

export const PENCIL = "#232326", LEAD = "rgba(35,35,38,.5)", PAPER = "#e8e6df", SCARF = "#77767a";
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
/**
 * An old man in a tweed suit, with a short beard and hair that stands up. He is tired, and he is not in a hurry.
 * He stands at (x, y) and is about 150 high. His head is large, like in a cartoon.
 */
export function man(g: G, x: number, y: number, k = 1, o: Way = {}) {
  const { walk = 0, amp = 0, look = 0, arm = 0.25, far = -0.2, face = 1, fall = 0, t = 0, sit = false } = o; g.save(); g.translate(x, y); g.scale(k * face, k); g.rotate(fall * 0.35);
  const hip = sit ? -22 : -50 + Math.abs(Math.sin(walk)) * 2.2 * amp, bow = sit ? 0.1 : 0.07; // the back is not straight any more
  const limb = (pts: number[][], w: number[], fill: string, gap = 3.6) => { // a sleeve or a leg of the trousers: an outline with cloth in it
    const l: number[][] = [], r: number[][] = []; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d; l.push([p[0] + nx * w[i], p[1] + ny * w[i]]); r.unshift([p[0] - nx * w[i], p[1] - ny * w[i]]); });
    const q = [...l, ...r]; rough(g, q, { close: true, fill, w: 1.7, r: 1.1 }); hatch(g, q, { gap, angle: 0.9, w: 0.8 });
  };
  const leg = (s: number, c: string) => {
    let kx, ky, fx, fy; if (sit) { kx = 27 + s * 2; ky = hip - 9 + s; fx = 40 + s * 4; fy = -5; } else { const p = walk + (s > 0 ? 0 : Math.PI), a = Math.sin(p) * 0.55 * amp + s * 0.08 + fall * s * 0.5, b = Math.max(0, Math.cos(p)) * 0.85 * amp + fall * 0.5; kx = Math.sin(a) * 23; ky = hip + Math.cos(a) * 23; fx = kx + Math.sin(a - b) * 22; fy = ky + Math.cos(a - b) * 22; }
    limb([[s * 3, hip], [kx, ky], [fx, fy]], [8, 6.6, 5.6], c); rough(g, [[fx - 6, fy - 1], [fx - 6, fy + 5], [fx + 13, fy + 5], [fx + 12, fy + 1], [fx + 4, fy - 3]], { close: true, fill: "#55555a", w: 1.6, r: 0.8 });
  };
  const sleeve = (a: number, c: string, s: number) => { const e = [Math.sin(a) * 20 + s, -84 + Math.cos(a) * 20], h = [e[0] + Math.sin(a + 0.45) * 19, e[1] + Math.cos(a + 0.45) * 19]; rough(g, oval(h[0] + Math.sin(a + 0.5) * 4, h[1] + Math.cos(a + 0.5) * 4, 4.6, 4.2, 8), { close: true, fill: PAPER, w: 1.5, r: 0.8 }); limb([[s, -86], e, h], [6.2, 5.6, 4.8], c); };
  leg(-1, "#98979a"); sleeve(far - Math.sin(walk) * 0.45 * amp, "#929195", 1);
  g.save(); g.translate(0, hip); g.rotate(bow); g.translate(0, -hip);
  const low = sit ? -13 : -40, flap = fall * 9 + Math.sin(t * 2.1) * 0.5, coat = [[-10, -95], [7, -95], [14, -78], [15, -58], [15, low], [-15 - flap, low + 2], [-17, -62], [-15, -84]];
  rough(g, [[2, -95], [12, -90], [14, -62], [6, -58]], { close: true, fill: "#f2f0ea", w: 1.3 }); rough(g, coat, { close: true, fill: "#b9b7b3", w: 2 }); hatch(g, coat, { gap: 3.6, cross: true, angle: 0.75, w: 0.75 }); // tweed
  rough(g, [[3, -95], [7, -84], [13, -74], [14, -88], [8, -95]], { close: true, fill: "#f2f0ea", w: 1.3 }); rough(g, [[2, -95], [5, -80], [13, -70]], { w: 2 }); for (const b of [-64, -54]) rough(g, oval(11, b, 1.3, 1.3, 5), { w: 1.3, r: 0.4 }); rough(g, [[-9, -56], [1, -55]], { w: 1.2 }); g.restore();
  leg(1, "#a9a8a9");
  const nx = Math.sin(bow) * 46 + 1; g.save(); g.translate(nx, -92); g.rotate(look * 0.32 + 0.03);
  const dark = "#77767a", skull = [[-13, -2], [-19, -14], [-20, -30], [-14, -42], [2, -46], [14, -42], [18, -32], [19, -27], [27, -19], [25, -16], [18, -15], [19, -6], [12, 4], [0, 5]];
  rough(g, skull, { close: true, fill: PAPER, w: 1.9 }); hatch(g, [[-13, -2], [-19, -14], [-20, -30], [-8, -30], [-6, 2]], { gap: 3.4, angle: 0.9, w: 0.8 });
  // Hair, brushed up, with a point; beard from the ear to the chin
  const hair = [[-19, -22], [-22, -38], [-19, -52], [-8, -58], [1, -66], [6, -57], [16, -52], [16, -42], [4, -42], [-6, -38], [-9, -27]]; rough(g, hair, { close: true, fill: "#a5a4a6", w: 1.8 }); hatch(g, hair, { gap: 2.8, angle: -1.05, w: 1 }); for (let i = 0; i < 6; i++) rough(g, [[-17 + i * 5.6, -45 - i * 0.6], [-17 + i * 6.2, -57 - Math.sin(i * 0.7) * 8]], { w: 1.1, r: 0.8, twice: false });
  const beard = [[-10, -20], [-4, -17], [2, -11], [12, -14], [20, -14], [20, -8], [22, 3], [14, 12], [4, 10], [-7, 2], [-12, -8]]; rough(g, beard, { close: true, fill: "#97969a", w: 1.6 }); hatch(g, beard, { gap: 2.6, angle: 1.25, w: 1.1, c: "rgba(30,30,33,.62)" }); for (let i = 0; i < 5; i++) rough(g, [[-2 + i * 5, 6], [i * 5, 13 + rnd(i) * 3]], { w: 1, r: 0.7, twice: false });
  rough(g, fall > 0.3 ? oval(15, -8, 2.6, 3, 6) : [[11, -9], [18, -9.4]], { w: 1.5, c: fall > 0.3 ? PENCIL : PAPER }); rough(g, oval(-9, -23, 3.6, 5.4, 8), { close: true, fill: PAPER, w: 1.4, r: 0.7 });
  // Heavy eyelids, bags under the eyes, a frown
  const shut = t % 5.3 < 0.4 && t > 0; if (!shut) { g.fillStyle = PENCIL; g.beginPath(); g.ellipse(12, -25.6 - fall, 1.5, 1.9 + fall, 0, 0, 7); g.fill(); } rough(g, [[7, -27 - fall * 2], [12, shut ? -25.5 : -28 - fall * 2], [16, -26.6 - fall * 2]], { w: 1.8, r: 0.6 }); rough(g, [[8, -21.6], [12, -20.4], [15, -21.4]], { w: 0.9, r: 0.6, twice: false }); rough(g, [[5, -32], [11, -34 - fall * 4], [17, -31 - fall * 4]], { w: 3, c: dark }); for (const q of [-37.5, -40]) rough(g, [[4, q], [14, q + 0.6]], { w: 0.8, r: 0.7, twice: false });
  g.restore(); sleeve(arm + Math.sin(walk) * 0.45 * amp, "#b1afae", -1); g.restore();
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

let lead: HTMLCanvasElement | null = null;
/** The strokes of a soft pencil over a finished picture: light ones and dark ones, all in one direction, so that flat areas look shaded by hand. */
export function graphite(g: G, w: number, h: number) {
  const S = 512;
  if (!lead) {
    lead = document.createElement("canvas"); lead.width = lead.height = S; const q = lead.getContext("2d")!; q.lineCap = "round";
    for (let i = 0; i < 5200; i++) { const x = rnd(i) * S, y = rnd(i + 5000) * S, l = 8 + rnd(i + 9000) * 24, b = (rnd(i + 3000) - 0.5) * 5; q.strokeStyle = i % 2 ? `rgba(255,255,255,${0.02 + rnd(i + 70) * 0.06})` : `rgba(0,0,0,${0.02 + rnd(i + 70) * 0.065})`; q.lineWidth = 0.5 + rnd(i + 800) * 0.8; for (const ox of [0, S, -S]) for (const oy of [0, S, -S]) { if (x + ox < -70 || x + ox > S + 70 || y + oy < -70 || y + oy > S + 70) continue; q.beginPath(); q.moveTo(x + ox, y + oy); q.quadraticCurveTo(x + ox + l * 0.4 + b, y + oy - l * 0.4 + b, x + ox + l * 0.72, y + oy - l * 0.7); q.stroke(); } }
  }
  const ox = (boil % 2) * 190, oy = (boil >> 1) * 230; for (let x = -ox; x < w; x += S) for (let y = -oy; y < h; y += S) g.drawImage(lead, x, y);
}
