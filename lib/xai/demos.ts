// The computations behind the figures of "What is wrong with XAI today?". Everything here is small enough to check by hand.
export type V = [number, number];
/** A toy credit score: income helps up to 1, and savings count in proportion to that. */
export const score = (x: number, s: number) => Math.min(x, 1) * (1 + s);
const grad = (x: number, s: number): V => [x < 1 ? 1 + s : 0, Math.min(x, 1)];

export function gradient([x, s]: V): V { return grad(x, s); }
/** Integrated gradients along the straight line from b to x (midpoint rule). */
export function integrated(x: V, b: V, n = 4000): V { const g: V = [0, 0]; for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, d = grad(b[0] + t * (x[0] - b[0]), b[1] + t * (x[1] - b[1])); g[0] += d[0] / n; g[1] += d[1] / n; } return [g[0] * (x[0] - b[0]), g[1] * (x[1] - b[1])]; }
/** Shapley values where an absent feature takes its value from b. */
export function shapley(x: V, b: V): V { const f = score, a = f(x[0], x[1]), o = f(b[0], b[1]), i = f(x[0], b[1]), j = f(b[0], x[1]); return [(i - o + a - j) / 2, (j - o + a - i) / 2]; }

/** A curve from (0, 0) to (1, 1) whose slope at the end is chosen by k. All of them get the same attribution. */
export const bend = (t: number, k: number) => t + k * Math.sin(Math.PI * t) * t + 0.35 * k * k * Math.sin(2 * Math.PI * t) * 0.4;
export const bendSlope = (t: number, k: number) => (bend(t + 1e-5, k) - bend(t - 1e-5, k)) / 2e-5;
export const bendIG = (k: number, n = 2000) => { let s = 0; for (let i = 0; i < n; i++) s += bendSlope((i + 0.5) / n, k) / n; return s; };

/** Reproducible random numbers. */
export const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const normal = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

/** Largest |correlation| between noise "neurons" and a noise "concept", for the first n neurons, on m inputs. */
export function salmon(seed: number, m: number, max: number): number[] {
  const r = rng(seed), z = (v: number[]) => { const a = v.reduce((p, q) => p + q, 0) / v.length, s = Math.sqrt(v.reduce((p, q) => p + (q - a) ** 2, 0)); return v.map((q) => (q - a) / s); };
  const y = z(Array.from({ length: m }, () => normal(r))), out: number[] = []; let best = 0;
  for (let i = 0; i < max; i++) { const x = z(Array.from({ length: m }, () => normal(r))); best = Math.max(best, Math.abs(x.reduce((p, q, k) => p + q * y[k], 0))); out.push(best); }
  return out;
}

/** Saliency of a network that has never seen data: K random filters, ReLU, random readout. Returns |gradient| and |gradient × input|. */
export function untrained(img: Float32Array, n: number, seed: number, K = 12, F = 5) {
  const r = rng(seed), g = new Float32Array(n * n), h = F >> 1;
  for (let k = 0; k < K; k++) {
    const w = Array.from({ length: F * F }, () => normal(r)), b = normal(r) * 0.1, a = normal(r);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let s = b; for (let j = 0; j < F; j++) for (let i = 0; i < F; i++) { const p = x + i - h, q = y + j - h; if (p >= 0 && q >= 0 && p < n && q < n) s += w[j * F + i] * img[q * n + p]; }
      const v = a * normal(r); // the readout has its own weight at every place
      if (s > 0) for (let j = 0; j < F; j++) for (let i = 0; i < F; i++) { const p = x + i - h, q = y + j - h; if (p >= 0 && q >= 0 && p < n && q < n) g[q * n + p] += v * w[j * F + i]; }
    }
  }
  return { gradient: g.map(Math.abs), product: g.map((v, i) => Math.abs(v * img[i])) };
}
