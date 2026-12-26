import type { G } from "../story/art";

/** Draws into the box x, y, w, h with the current fill. a: 0 nothing, 1 all dots are there. t: seconds. */
export type Plate = (g: G, x: number, y: number, w: number, h: number, a: number, t: number) => void;
const W = 420, H = 480, STEP = 2.6;
type Dots = { d: Float32Array; n: number };

/** One dot for every place, on lines turned by 27 degrees like in an old printed picture. The light decides its size. */
function screen(px: Uint8ClampedArray): Dots {
  const out: number[] = [], c = Math.cos(0.471), s = Math.sin(0.471), N = Math.ceil(Math.hypot(W, H) / STEP / 2) + 1;
  for (let j = -N; j <= N; j++) for (let i = -N; i <= N; i++) {
    const x = W / 2 + (i * c - j * s) * STEP, y = H / 2 + (i * s + j * c) * STEP; if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) continue;
    const at = (Math.floor(y) * W + Math.floor(x)) * 4, l = (px[at] + px[at + 4] + px[at + W * 4] + px[at + W * 4 + 4]) / 1020; if (l < 0.045) continue;
    const k = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; out.push(x, y, STEP * 0.7 * Math.pow(l, 0.72), k - Math.floor(k));
  }
  return { d: new Float32Array(out), n: out.length / 4 };
}

/** A photograph or a sign, made of dots. It is read when it is needed for the first time. */
export function plate(kind: "photo" | "sign", what: string): Plate {
  let dots: Dots | null = null, asked = false, done: { key: string; c: HTMLCanvasElement } | null = null;
  const canvas = (w: number, h: number) => Object.assign(document.createElement("canvas"), { width: w, height: h });
  const load = () => {
    asked = true; const q = canvas(W, H).getContext("2d", { willReadFrequently: true })!, read = () => { dots = screen(q.getImageData(0, 0, W, H).data); };
    if (kind === "photo") { const im = new Image(); im.onload = () => { q.drawImage(im, 0, 0, W, H); read(); }; im.src = what; return; }
    q.fillStyle = "#fff"; q.textAlign = "center"; q.textBaseline = "middle"; let size = 350; q.font = `${what === "⊢" ? "" : "italic "}${size}px Georgia, serif`; const wide = q.measureText(what).width; if (wide > W * 0.78) size *= (W * 0.78) / wide; q.font = `${what === "⊢" ? "" : "italic "}${size}px Georgia, serif`; q.fillText(what, W / 2, H * 0.5);
    // a light from the left above, as on the faces
    q.globalCompositeOperation = "source-in"; const f = q.createLinearGradient(0, 0, W, H); f.addColorStop(0.1, "#fff"); f.addColorStop(0.95, "#3a3a3a"); q.fillStyle = f; q.fillRect(0, 0, W, H); read();
  };
  const paint = (g: CanvasRenderingContext2D | G, k: number, a: number) => { const { d, n } = dots!; g.beginPath(); for (let i = 0; i < n; i++) { const o = i * 4, b = Math.min(1, Math.max(0, a * 1.7 - d[o + 3] * 0.7)), r = d[o + 2] * b * k; if (r < 0.12) continue; const x = d[o] * k, y = (d[o + 1] + (1 - b) * 26 * (d[o + 3] - 0.3)) * k; g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832); } g.fill(); };
  return (g, x, y, w, h, a) => {
    if (!asked) load(); if (!dots) return; const k = w / W;
    if (a < 1) { g.save(); g.translate(x, y); paint(g, k, a); g.restore(); return; }
    // all dots are there: keep the picture, in the pixels of the screen
    const s = Math.min(3, Math.abs(g.getTransform().a) || 1), key = `${Math.round(w * s)} ${g.fillStyle}`;
    if (done?.key !== key) { const c = canvas(Math.ceil(w * s), Math.ceil(h * s)), q = c.getContext("2d")!; q.fillStyle = g.fillStyle; paint(q, k * s, 1); done = { key, c }; }
    g.drawImage(done.c, x, y, done.c.width / s, done.c.height / s);
  };
}
