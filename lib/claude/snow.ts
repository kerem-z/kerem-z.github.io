/**
 * A snow crystal after C. A. Reiter, "A local cellular model for snow crystal growth" (2005).
 * Cells are hexagons with axial coordinates (q, r). A cell with s >= 1 is ice. A cell is receptive if it, or a neighbor, is ice:
 * it keeps its water and gets a little more (gamma). The water of all other cells spreads out by diffusion.
 * New here: gamma changes with time, and can be different for each of the six arms.
 */
export type Weather = (t: number) => number;
export const BETA = 0.5;
/** Wetness from 0 to 1, as gamma of the model. */
export const gammaOf = (wet: number) => 0.0001 * 300 ** Math.min(1, Math.max(0, wet));

export class Crystal {
  readonly N: number; readonly cells: Int32Array; readonly arm: Uint8Array; s: Float32Array; private u: Float32Array; private near: Uint8Array; steps = 0; reach = 0;
  constructor(readonly R: number, beta = BETA) {
    const N = (this.N = 2 * R + 1), list: number[] = []; this.arm = new Uint8Array(N * N); this.s = new Float32Array(N * N).fill(beta); this.u = new Float32Array(N * N); this.near = new Uint8Array(N * N);
    for (let r = 1 - R; r < R; r++) for (let q = 1 - R; q < R; q++) if (Math.abs(q + r) < R) { const i = this.at(q, r); list.push(i); this.arm[i] = ((Math.round(Math.atan2(r * Math.sqrt(3) / 2, q + r / 2) / (Math.PI / 3)) % 6) + 6) % 6; }
    this.cells = Int32Array.from(list); this.s[this.at(0, 0)] = 1;
  }
  at(q: number, r: number) { return (r + this.R) * this.N + q + this.R; }
  get full() { return this.reach >= this.R - 9; }
  step(gamma: ArrayLike<number>) {
    const { s, u, near, cells, arm, N, R } = this, n = cells.length;
    for (let k = 0; k < n; k++) { const i = cells[k], x = s[i] >= 1 || s[i + 1] >= 1 || s[i - 1] >= 1 || s[i + N] >= 1 || s[i - N] >= 1 || s[i + N - 1] >= 1 || s[i + 1 - N] >= 1 ? 1 : 0; near[i] = x; u[i] = x ? 0 : s[i]; }
    if (!this.steps) for (let i = 0; i < u.length; i++) if (!near[i]) u[i] = s[i]; // the border keeps its water
    for (let k = 0; k < n; k++) { const i = cells[k], v = u[i] / 2 + (u[i + 1] + u[i - 1] + u[i + N] + u[i - N] + u[i + N - 1] + u[i + 1 - N]) / 12; s[i] = near[i] ? s[i] + v + gamma[arm[i]] : v; }
    if (++this.steps % 8 === 0) { let m = this.reach; for (const [a, b] of [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]) while (m < R - 1 && s[this.at(a * (m + 1), b * (m + 1))] >= 1) m++; this.reach = m; }
  }
  /** How much two neighboring arms have in common: cells that are ice in both, divided by cells that are ice in at least one. Mean of the six pairs. */
  likeness() {
    const { s, R } = this; let both = 0, one = 0;
    for (let r = 1 - R; r < R; r++) for (let q = 1 - R; q < R; q++) if (Math.abs(q + r) < R && (q || r)) { const a = s[this.at(q, r)] >= 1, b = s[this.at(-r, q + r)] >= 1; if (a && b) both++; if (a || b) one++; }
    return one ? both / one : 1;
  }
}
export const DURATION = 1000;
export function grow(R: number, weather: Weather[], steps = DURATION) { const c = new Crystal(R), g = new Float64Array(6); while (c.steps < steps && !c.full) { for (let a = 0; a < 6; a++) g[a] = gammaOf(weather[a % weather.length](c.steps / steps)); c.step(g); } return c; }
