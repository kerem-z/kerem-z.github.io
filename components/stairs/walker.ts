// A walking man as a cloud of dots. Each dot sits on the surface of a part of the body and stays there, so the dots move with
// him and do not flicker. A dot is drawn when its place is dark enough (or light enough, at night) and nothing is in front of it.
type P3 = [number, number, number];
/** x, y, radius, again and again. */
export type Dots = number[];
export const U = 58, DOT = 0.62, STEPS = 12;
const A = 4, C = 2, RISE = (A - C) / STEPS, COS = Math.cos(Math.PI / 6), TALL = 2.3;
export const project = (x: number, y: number, z: number): [number, number] => [280 + (x - y) * COS * U, 190 + ((x + y) * 0.5 - z) * U];
export const rand = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Corner of tile i, for every real i: the walk goes on after one round. */
export function tile(i: number): P3 {
  const round = Math.floor(i / STEPS), k = i - round * STEPS, d = A - C; let x = 0, y = 0;
  if (k <= A) x = k; else if (k <= 2 * A) { x = A; y = k - A; } else if (k <= 2 * A + C) { x = A - (k - 2 * A); y = A; } else { x = A - C; y = A - (k - 2 * A - C); }
  return [x + round * d, y + round * d, i * RISE];
}
const mid = (s: number): [number, number] => { const [x, y] = tile(s); return [x + 0.5, y + 0.5]; };
const smooth = (s: number, w: number): [number, number] => { let x = 0, y = 0; for (let k = -3; k <= 3; k++) { const p = mid(s + (k / 3) * w); x += p[0] / 7; y += p[1] / 7; } return [x, y]; };
const ease = (t: number) => t * t * (3 - 2 * t), clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v)), norm = (v: P3): P3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

/** A part is a tube from a to b. Its section is an ellipse: wide sideways, deep forwards, at both ends. */
type Part = { n: number; span: number; wide: [number, number]; deep: [number, number]; cap?: boolean; size?: number; tone: (t: number, f: number, s: number) => number };
const cloth = (v: number) => () => v;
const PARTS: Record<string, Part> = {
  coat: { n: 1500, span: 0.255, wide: [0.094, 0.112], deep: [0.07, 0.066], tone: (t, f, s) => (f > 0.62 && t > 0.62 && Math.abs(s) < (t - 0.62) * 0.95 ? (Math.abs(s) < 0.07 ? 0.1 : 0.95) : f > 0.6 && Math.abs(s) < 0.05 ? 0.08 : 0.32) }, // a shirt, a tie, and the edge of the coat
  skirt: { n: 480, span: 0.09, wide: [0.106, 0.095], deep: [0.082, 0.071], tone: cloth(0.3) },
  chest: { n: 420, span: 0.055, wide: [0.112, 0.05], deep: [0.066, 0.045], tone: (_t, f, s) => (f > 0.5 && Math.abs(s) < 0.4 ? 0.92 : 0.36) },
  neck: { n: 90, span: 0.06, wide: [0.034, 0.034], deep: [0.036, 0.036], size: 0.8, tone: cloth(0.8) },
  head: { n: 1000, span: 0.14, wide: [0.047, 0.047], deep: [0.058, 0.058], cap: true, size: 0.74, tone: (t, f, s) => { // t goes from the chin to the crown
    if ((f < 0.02 - (t - 0.5) * 0.2 && t > 0.28) || (t > 0.93 && f < 0.3)) return 0.34 + 0.22 * Math.sin(s * 19 + t * 9) ** 2; // hair, combed back
    if (f > 0.55 && Math.abs(Math.abs(s) - 0.36) < 0.17) { if (Math.abs(t - 0.6) < 0.035) return 0.05; if (Math.abs(t - 0.52) < 0.04) return 0.12; } // brows and eyes
    return 0.98; } },
  nose: { n: 90, span: 0.04, wide: [0.011, 0.006], deep: [0.015, 0.006], cap: true, size: 0.7, tone: cloth(0.8) },
  beard: { n: 420, span: 0.11, wide: [0.036, 0.007], deep: [0.03, 0.007], cap: true, size: 0.76, tone: (t, _f, s) => 0.2 + 0.24 * Math.sin(s * 14 + t * 6) ** 2 }, // full at the jaw, and it ends in a point
  lip: { n: 130, span: 0.05, wide: [0.029, 0.029], deep: [0.011, 0.011], cap: true, size: 0.7, tone: cloth(0.1) },
};
for (const k of ["L", "R"]) Object.assign(PARTS, {
  ["arm" + k]: { n: 420, span: 0.24, wide: [0.036, 0.029], deep: [0.038, 0.03], cap: true, tone: cloth(0.34) }, ["cuff" + k]: { n: 340, span: 0.145, wide: [0.029, 0.022], deep: [0.03, 0.023], tone: (t: number) => (t > 0.93 ? 1 : 0.34) }, ["hand" + k]: { n: 110, span: 0.07, wide: [0.013, 0.015], deep: [0.02, 0.016], cap: true, size: 0.8, tone: cloth(0.85) },
  ["thigh" + k]: { n: 560, span: 0.33, wide: [0.052, 0.039], deep: [0.06, 0.044], cap: true, tone: cloth(0.42) }, ["shin" + k]: { n: 460, span: 0.236, wide: [0.039, 0.031], deep: [0.043, 0.034], tone: cloth(0.42) }, ["shoe" + k]: { n: 200, span: 0.12, wide: [0.026, 0.023], deep: [0.024, 0.016], cap: true, size: 0.9, tone: cloth(0.06) },
});
const LIGHT = norm([0.12, 0.62, 0.78]);

export function walker() {
  // Places on every part. Each new dot is the best of a few random ones, the one farthest from all the dots before it. So the
  // dots look thrown by hand, and the first ones alone are spread as evenly as all of them: the n-th dot appears at tone n.
  const scatter = (p: Part) => {
    const q = rand(3), wide = Math.PI * (p.wide[0] + p.wide[1] + p.deep[0] + p.deep[1]) * 0.5, long = p.span, xs: number[] = [], ys: number[] = [];
    for (let i = 0; i < p.n; i++) { let bx = 0, by = 0, most = -1; for (let k = 0; k < 7; k++) { const x = q(), y = q(); let near = 9; for (let m = 0; m < i; m++) { const dx = (x - xs[m]) * long, e = Math.abs(y - ys[m]), dy = (e > 0.5 ? 1 - e : e) * wide, d = dx * dx + dy * dy; if (d < near) { near = d; if (near <= most) break; } } if (near > most) { most = near; bx = x; by = y; } } xs.push(bx); ys.push(by); }
    return xs.map((x, i) => [x, ys[i] * Math.PI * 2, (i + 0.5) / p.n]);
  };
  const known = new Map<string, number[][]>(), seeds = Object.entries(PARTS).map(([name, p]) => { const k = name.replace(/[LR]$/, ""); if (!known.has(k)) known.set(k, scatter(p)); return { name, p, at: known.get(k)! }; });
  const r = rand(5), ground = Array.from({ length: 210 }, () => [Math.sqrt(r()), r() * 6.2832, r()]);
  /** s: how many stairs he has climbed. hang: 1 when both arms are up at a rope. pull: which hand is higher, from −1 to 1. */
  return (s: number, night: boolean, hang = 0, pull = 0) => {
    // Two short steps for each stair. The foot on the ground stays where it is, and the other one goes from behind it to before it.
    const j = Math.floor(s * 2), f = s * 2 - j, spot = (n: number) => { const q = n / 2 + 0.25, a = smooth(q + 0.2, 0.05), b = smooth(q - 0.2, 0.05); return { at: mid(q), z: Math.floor(q + 0.5) * RISE, turn: norm([a[0] - b[0], a[1] - b[1], 0]) }; };
    const S = spot(j), B = spot(j - 1), F = spot(j + 1), go = ease(clamp((f - 0.08) / 0.84)), lift = Math.sin(Math.PI * clamp((f - 0.08) / 0.84));
    const p = smooth(s, 0.3), a = smooth(s + 0.3, 0.25), b = smooth(s - 0.3, 0.25), fw = norm([a[0] - b[0], a[1] - b[1], 0]), left: P3 = [fw[1], -fw[0], 0]; // seen from above, x runs right and y runs down
    const z = s * RISE + RISE * 0.12 * Math.sin(f * 2 * Math.PI) + 0.014 * Math.cos((f - 0.5) * 2 * Math.PI), lean = 0.05;
    const to = (forward: number, side: number, up: number): P3 => { const l = forward + lean * Math.max(0, up - 0.5); return [p[0] + (fw[0] * l + left[0] * side) * TALL, p[1] + (fw[1] * l + left[1] * side) * TALL, z + up * TALL]; };
    const add = (q: P3, forward: number, side: number, up: number): P3 => [q[0] + (fw[0] * forward + left[0] * side) * TALL, q[1] + (fw[1] * forward + left[1] * side) * TALL, q[2] + up * TALL];
    const bones: Record<string, [P3, P3]> = { skirt: [to(0, 0, 0.44), to(0, 0, 0.53)], coat: [to(0, 0, 0.53), to(0.004, 0, 0.785)], chest: [to(0.004, 0, 0.785), to(0.004, 0, 0.838)], neck: [to(0.004, 0, 0.82), to(0.018, 0, 0.89)], head: [to(0.028, 0, 0.922), to(0.014, 0, 0.954)], nose: [to(0.084, 0, 0.932), to(0.07, 0, 0.958)], beard: [to(0.054, 0, 0.892), to(0.092, 0, 0.836)], lip: [to(0.077, -0.006, 0.912), to(0.077, 0.006, 0.912)] };
    const legs = j % 2 === 0 ? ["L", "R"] : ["R", "L"], swing = lift * 0.075;
    legs.forEach((k, i) => {
      const side = k === "L" ? 1 : -1, q = i === 0 ? S.at : ([B.at[0] + (F.at[0] - B.at[0]) * go, B.at[1] + (F.at[1] - B.at[1]) * go] as const), h = i === 0 ? S.z : B.z + (F.z - B.z) * ease(clamp(go * 1.5)), t = i === 0 ? S.turn : norm([B.turn[0] + (F.turn[0] - B.turn[0]) * go, B.turn[1] + (F.turn[1] - B.turn[1]) * go, 0]);
      const tip = i === 0 ? Math.max(0, f - 0.72) * 0.16 : lift * 0.03 * (go < 0.5 ? 1 : -0.3), foot: P3 = [q[0] + t[1] * side * 0.045 * TALL, q[1] - t[0] * side * 0.045 * TALL, h + (i ? swing : 0) * TALL], ankle: P3 = [foot[0] - t[0] * 0.03 * TALL, foot[1] - t[1] * 0.03 * TALL, foot[2] + (0.05 + tip) * TALL];
      const hip = to(0, side * 0.045, 0.505), v = [ankle[0] - hip[0], ankle[1] - hip[1], ankle[2] - hip[2]], l = Math.hypot(...v), half = 0.2365 * TALL, bend = Math.sqrt(Math.max(0, half * half - (l * l) / 4)), dot = (v[0] * fw[0] + v[1] * fw[1]) / l, out = norm([fw[0] - (v[0] / l) * dot, fw[1] - (v[1] / l) * dot, (-v[2] / l) * dot]);
      const knee: P3 = [hip[0] + v[0] / 2 + out[0] * bend, hip[1] + v[1] / 2 + out[1] * bend, hip[2] + v[2] / 2 + out[2] * bend];
      bones["thigh" + k] = [hip, knee]; bones["shin" + k] = [knee, ankle]; bones["shoe" + k] = [[ankle[0] - t[0] * 0.012 * TALL, ankle[1] - t[1] * 0.012 * TALL, ankle[2] - 0.026 * TALL], [foot[0] + t[0] * 0.066 * TALL, foot[1] + t[1] * 0.066 * TALL, foot[2] + (0.018 + (i ? tip * 0.4 : 0)) * TALL]];
      // The arm goes with the other leg.
      const ahead = ((q[0] - p[0]) * fw[0] + (q[1] - p[1]) * fw[1]) / 0.5, w0 = -ahead * 0.42 + 0.04, e0 = w0 + 0.32 + 0.22 * Math.max(0, -ahead), w = w0 + (2.55 + side * pull * 0.32 - w0) * hang, e = e0 + (3.3 - side * pull * 0.2 - e0) * hang, shoulder = to(0.002, side * 0.104, 0.772), elbow = add(shoulder, Math.sin(w) * 0.165, side * (0.026 - 0.075 * hang), -Math.cos(w) * 0.165), wrist = add(elbow, Math.sin(e) * 0.145, -side * (0.004 + 0.045 * hang), -Math.cos(e) * 0.145);
      bones["arm" + k] = [shoulder, elbow]; bones["cuff" + k] = [elbow, wrist]; bones["hand" + k] = [wrist, add(wrist, Math.sin(e + 0.15) * 0.036, 0, -Math.cos(e + 0.15) * 0.036)];
    });
    const K = U * Math.sqrt(1.5) * TALL; // an isometric picture shows a ball a little larger than a unit of the axes
    const front = seeds.map(({ name, p: q }) => { const [u, v] = bones[name], m = project(...u), n = project(...v), R = (k: 0 | 1) => (Math.min(q.wide[k], q.deep[k]) * 0.75 + Math.max(q.wide[k], q.deep[k]) * 0.25) * K; return { cap: q.cap, ax: m[0], ay: m[1], bx: n[0] - m[0], by: n[1] - m[1], l2: (n[0] - m[0]) ** 2 + (n[1] - m[1]) ** 2 || 1e-6, d0: u[0] + u[1] + u[2], d1: v[0] + v[1] + v[2], r0: R(0), r1: R(1) }; });
    const out: Dots = [];
    seeds.forEach(({ name, p: q, at }, me) => {
      const [u, v] = bones[name], axis = norm([v[0] - u[0], v[1] - u[1], v[2] - u[2]]), long = Math.hypot(v[0] - u[0], v[1] - u[1], v[2] - u[2]), dp = fw[0] * axis[0] + fw[1] * axis[1], flat = Math.abs(dp) > 0.8;
      const E: P3 = name === "lip" ? fw : flat ? norm([-axis[2] * fw[0], -axis[2] * fw[1], Math.abs(dp)]) : norm([fw[0] - axis[0] * dp, fw[1] - axis[1] * dp, -axis[2] * dp]), G: P3 = [axis[1] * E[2] - axis[2] * E[1], axis[2] * E[0] - axis[0] * E[2], axis[0] * E[1] - axis[1] * E[0]];
      const sign = G[0] * left[0] + G[1] * left[1] < 0 ? -1 : 1, cap = q.cap ? ((q.wide[0] + q.deep[0]) / 2) * TALL : 0, cap1 = q.cap ? ((q.wide[1] + q.deep[1]) / 2) * TALL : 0, whole = long + cap + cap1, size = DOT * (q.size ?? 1);
      for (const [c, w, th] of at) {
        const y = c * whole - cap, t = clamp(y / long), over = y < 0 ? y / cap : y > long ? (y - long) / cap1 : 0, k = Math.sqrt(1 - over * over), wd = (q.wide[0] + (q.wide[1] - q.wide[0]) * t) * TALL * k, dp2 = (q.deep[0] + (q.deep[1] - q.deep[0]) * t) * TALL * k, cs = Math.cos(w), sn = Math.sin(w) * sign;
        let nx = (E[0] * cs) / (dp2 + 1e-4) + (G[0] * sn) / (wd + 1e-4), ny = (E[1] * cs) / (dp2 + 1e-4) + (G[1] * sn) / (wd + 1e-4), nz = (E[2] * cs) / (dp2 + 1e-4) + (G[2] * sn) / (wd + 1e-4); const nl = Math.hypot(nx, ny, nz); nx = (nx / nl) * k + axis[0] * over; ny = (ny / nl) * k + axis[1] * over; nz = (nz / nl) * k + axis[2] * over;
        const face = (nx + ny + nz) * 0.577; if (face < 0.02) continue; // it looks away from us
        const lum = q.tone(c, cs * k, Math.sin(w) * k) * (0.3 + 0.78 * Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2])), rim = 0.6 * Math.max(0, 1 - face / 0.34), tone = night ? 0.05 + 0.95 * lum + rim * 0.5 : 0.97 - 0.95 * lum + rim, show = clamp((tone - th) * 7 + 0.35); if (show <= 0.05) continue;
        const X = u[0] + axis[0] * y + E[0] * cs * dp2 + G[0] * sn * wd, Y = u[1] + axis[1] * y + E[1] * cs * dp2 + G[1] * sn * wd, Z = u[2] + axis[2] * y + E[2] * cs * dp2 + G[2] * sn * wd, [sx, sy] = project(X, Y, Z), depth = X + Y + Z; let hidden = false;
        for (let i = 0; i < front.length; i++) { if (i === me) continue; const o = front[i], raw = ((sx - o.ax) * o.bx + (sy - o.ay) * o.by) / o.l2, h = clamp(raw); if (!o.cap && (raw < -0.08 || raw > 1.08)) continue; const rr = o.r0 + (o.r1 - o.r0) * h, d2 = (sx - o.ax - o.bx * h) ** 2 + (sy - o.ay - o.by * h) ** 2; if (d2 < rr * rr && o.d0 + (o.d1 - o.d0) * h + (Math.sqrt(rr * rr - d2) / U) * Math.SQRT2 > depth + 0.05) { hidden = true; break; } }
        if (!hidden) out.push(sx, sy, size * show);
      }
    });
    const shadow: Dots = []; for (const [q, w, th] of ground) { const side = Math.sin(w) * q * 0.17, along = Math.cos(w) * q * 0.3, x = p[0] + fw[0] * along + left[0] * side + 0.05, y = p[1] + fw[1] * along + left[1] * side - 0.08; if (th < (1 - q) * 1.3 && !night) { const [sx, sy] = project(x, y, Math.floor(s + along + 0.5) * RISE); shadow.push(sx, sy, DOT); } }
    const hl = project(...bones.handL[1]), hr = project(...bones.handR[1]);
    return { dots: out, shadow, hands: [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2] as const, feet: project(p[0], p[1], z), body: front.map((o) => [o.ax, o.ay, o.ax + o.bx, o.ay + o.by, (o.r0 + o.r1) * 1.06 + 1.6] as const) };
  };
}
