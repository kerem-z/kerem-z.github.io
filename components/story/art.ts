// Small drawing kit for the scroll stories. Units: a standing person is about 165 high.
import { face as portrait } from "./faces";
import { beat, hatch, oval, rough } from "./sketch";

export type G = CanvasRenderingContext2D;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = (x: number) => x * x * (3 - 2 * x);
/** Smooth step from 0 to 1 while z goes from a to b. */
export const seg = (z: number, a: number, b: number) => ease(clamp((z - a) / (b - a)));
/** A fixed random number for every i. */
export const rnd = (i: number) => {
  const s = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

export function rect(g: G, x: number, y: number, w: number, h: number, fill: string, r = 0) {
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
  // The edges are drawn by hand, a little over the corner
  if (Math.min(Math.abs(w), Math.abs(h)) < 5 || Math.abs(w) > 900) return;
  const [q, u, b] = rgb(fill);
  rough(g, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { close: true, w: 1.3, r: Math.min(1.5, Math.min(Math.abs(w), Math.abs(h)) * 0.06), c: shade(fill, q + u + b < 150 ? 0.24 : -0.62), twice: false });
}

export function line(g: G, pts: number[][], color: string, width: number) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = g.lineJoin = "round";
  g.beginPath();
  pts.forEach((p) => g.lineTo(p[0], p[1]));
  g.stroke();
}

export function dot(g: G, x: number, y: number, r: number, fill: string) {
  g.fillStyle = fill;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
}

export type Look = {
  skin: string;
  hair: string;
  top: string;
  legs: string;
  shoes: string;
  /** A dress to the calf, with short sleeves and bare arms. */
  dress?: boolean;
  /** A long coat over everything. */
  coat?: boolean;
  bun?: boolean;
  bob?: boolean;
  scarf?: string;
  glasses?: boolean;
  mustache?: boolean;
  /** receding: high forehead, long over the ears. slick: combed back. wild: white and everywhere. */
  cut?: "receding" | "slick" | "wild";
  brow?: string;
  /** A jacket with a shirt (and a tie) in front. */
  shirt?: string;
  tie?: string;
  collar?: string;
  vest?: string;
  pack?: string;
  hat?: string;
  /** A real person: the name of a pencil portrait, how high it is, and how far it is moved. It turns the way in which the photograph looks. */
  portrait?: { name: string; h: number; x?: number; y?: number; flip?: boolean };
};
export type Pose = "relax" | "flat" | "grip" | "pen" | "point" | "open";

const parsed = new Map<string, number[]>();
const rgb = (c: string) => {
  let v = parsed.get(c);
  if (!v) {
    v = c[0] === "#" ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : (c.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map(Number);
    if (parsed.size < 4000) parsed.set(c, v);
  }
  return v;
};
/** Darker for k < 0, lighter for k > 0. */
export const shade = (c: string, k: number) => {
  const [r, gg, b] = rgb(c);
  const f = (v: number, dark: number, light: number) => Math.round(k < 0 ? mix(v, dark, -k) : mix(v, light, k));
  return `rgb(${f(r, 12, 255)},${f(gg, 10, 250)},${f(b, 14, 238)})`;
};

type P = number[];

/** A thin line that runs smoothly through its points. */
function stroke(g: G, pts: P[], color: string, width: number) {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = g.lineJoin = "round";
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const e = i === pts.length - 2 ? pts[i + 1] : [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2];
    g.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]);
  }
  if (pts.length === 2) g.lineTo(pts[1][0], pts[1][1]);
  g.stroke();
}

/** Points along a smooth curve through pts, with a width at every point. */
function curve(pts: P[], ws: number[]) {
  const out: [number, number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[i];
    const c = pts[i + 1];
    const d = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = i ? 1 : 0; j <= 7; j++) {
      const u = j / 7;
      // Hermite curve; 0.27 keeps knees and elbows firm
      const f = (n: number) => {
        const m0 = (c[n] - a[n]) * 0.27;
        const m1 = (d[n] - b[n]) * 0.27;
        return (2 * u ** 3 - 3 * u * u + 1) * b[n] + (u ** 3 - 2 * u * u + u) * m0 + (3 * u * u - 2 * u ** 3) * c[n] + (u ** 3 - u * u) * m1;
      };
      out.push([f(0), f(1), mix(ws[i], ws[i + 1], ease(u))]);
    }
  }
  return out;
}

/** The colour of the pencil line around bodies and things. */
const EDGE = "#26211f";

/** The whole shape of a limb in one colour. */
function ring(g: G, c: [number, number, number][], color: string) {
  const at = c.map((p, i) => {
    const a = c[Math.max(0, i - 1)];
    const b = c[Math.min(c.length - 1, i + 1)];
    return Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
  });
  g.fillStyle = color;
  g.beginPath();
  const put = (i: number, a: number) => g.lineTo(c[i][0] + (Math.cos(a) * c[i][2]) / 2, c[i][1] + (Math.sin(a) * c[i][2]) / 2);
  c.forEach((_, i) => put(i, at[i]));
  const e = c.length - 1;
  for (let j = 1; j < 6; j++) put(e, at[e] - (j / 6) * Math.PI);
  for (let i = e; i >= 0; i--) put(i, at[i] + Math.PI);
  for (let j = 1; j < 6; j++) put(0, at[0] + Math.PI - (j / 6) * Math.PI);
  g.closePath();
  g.fill();
}

/** A limb with a soft shadow on the side away from the light. */
export function tube(g: G, pts: P[], ws: number[], color: string, o: { dark?: number; light?: number; n?: number } = {}) {
  const { dark = 0.3, light = 0.02 } = o;
  const full = o.n ?? 6;
  const n = full > 1 ? 2 : 1;
  const c = curve(pts, ws);
  if (full > 1) {
    // Drawn by hand: a dark line around it that is not quite steady
    const b = beat() * 13;
    const edge = c.map(([x, y, w], i): [number, number, number] => [x + (rnd(i + b) - 0.5) * 0.9, y + (rnd(i + b + 70) - 0.5) * 0.9, w + 2.3 + (rnd(i + b + 140) - 0.5) * 1.1]);
    c.splice(0, c.length, ...edge);
    ring(g, c, EDGE);
    c.splice(0, c.length, ...curve(pts, ws));
  }
  const nx: number[] = [];
  const ny: number[] = [];
  c.forEach((_, i) => {
    const a = c[Math.max(0, i - 1)];
    const b = c[Math.min(c.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    nx.push(-(b[1] - a[1]) / l);
    ny.push((b[0] - a[0]) / l);
  });
  for (let k = 0; k < n; k++) {
    const f = n > 1 ? k / (n - 1) : 1;
    const s = (1 - f * 0.3) / 2;
    g.fillStyle = shade(color, mix(-dark, light, f));
    g.beginPath();
    const put = (i: number, side: number) => {
      const [x, y, w] = c[i];
      const ox = 0.12 * w * f;
      const oy = -0.1 * w * f;
      g.lineTo(x + ox + nx[i] * side * w * s, y + oy + ny[i] * side * w * s);
    };
    for (let i = 0; i < c.length; i++) put(i, 1);
    const e = c.length - 1;
    const cap = (i: number, turn: number) => {
      const [x, y, w] = c[i];
      const a = Math.atan2(ny[i], nx[i]) + turn;
      for (let j = 1; j < 6; j++) {
        const b = a - (j / 6) * Math.PI;
        g.lineTo(x + 0.12 * w * f + Math.cos(b) * w * s, y - 0.1 * w * f + Math.sin(b) * w * s);
      }
    };
    cap(e, 0);
    for (let i = e; i >= 0; i--) put(i, -1);
    cap(0, Math.PI);
    g.closePath();
    g.fill();
  }
}

type Bone = { p: P[]; w: number[]; c?: number };

/** Parts that belong to one body: first all the edges, then all the surfaces, so that no seam is left between them. */
function flesh(g: G, bones: Bone[], skin: string, depth: number) {
  for (const b of bones) ring(g, curve(b.p, b.w.map((v) => v + 1.5)), EDGE);
  for (const [d, s, ox, oy] of [[-0.12, 1, 0, 0], [0.02, 0.7, 0.2, -0.3]])
    for (const b of bones)
      tube(g, b.p.map(([x, y]) => [x + ox, y + oy]), b.w.map((v) => v * s), shade(skin, (d < 0 ? d * depth : d) + (b.c ?? 0)), { n: 1, light: 0 });
}

const FINGERS: Record<"relax" | "flat" | "open", { root: number; bend: [number, number, number]; fan: number; thumb: P[] }> = {
  relax: { root: 0.1, bend: [0.16, 0.26, 0.22], fan: 0.02, thumb: [[1.6, 1.2], [4.6, 3.7], [7.2, 5], [9.2, 5.5]] },
  flat: { root: 0, bend: [0.05, 0.1, 0.08], fan: 0.03, thumb: [[1.6, 1.2], [4.6, 3.6], [7.4, 4.4], [9.4, 4.4]] },
  open: { root: -0.06, bend: [0, 0.08, 0.06], fan: 0.17, thumb: [[1.6, 1.2], [4.2, 4.2], [6.2, 6.6], [7.4, 8.6]] },
};

/** A hand at the wrist (x, y). angle: where it points. side 1: palm and thumb below, -1: above. About 18 long. */
export function hand(g: G, x: number, y: number, angle: number, side: number, skin: string, pose: Pose = "relax", k = 1, tool?: (g: G) => void, depth = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(k, k * side);
  const crease = (pts: P[], a = -0.24, w = 0.4) => stroke(g, pts, shade(skin, a * depth), w);
  const bones: Bone[] = [];
  const front: Bone[] = [];
  const lines: P[][] = [];
  if (pose === "relax" || pose === "flat" || pose === "open") {
    const f = FINGERS[pose];
    const len = [0.95, 1.04, 0.97, 0.76];
    const row: P[][] = [];
    for (let i = 3; i >= 0; i--) {
      let a = f.root * (1 + i * 0.2) + (i - 1.3) * f.fan;
      let px = 6.6 - Math.abs(i - 1) * 0.5;
      let py = -2.35 + i * 1.5;
      const pts: P[] = [[px - 2.4, py * 0.85], [px, py]];
      [4.4, 3, 2.4].forEach((l, j) => {
        a += f.bend[j] * (1 + i * 0.12);
        px += Math.cos(a) * l * len[i];
        py += Math.sin(a) * l * len[i];
        pts.push([px, py]);
      });
      row[i] = pts;
      bones.push({ p: pts, w: [2.6, 2.9, 2.7, 2.45, 1.9].map((v) => (i === 3 ? v * 0.88 : v)), c: -0.035 * i });
    }
    // The palm: narrow at the wrist, wide at the knuckles
    bones.push({ p: [[-3, 0], [0.5, 0], [4, 0], [6.6, 0]], w: [5.4, 5.8, 7.3, 7.1] });
    front.push({ p: f.thumb, w: [3.8, 3.5, 3, 2.2] });
    for (let i = 0; i < 3; i++) lines.push([1, 2, 3].map((j) => [(row[i][j][0] + row[i + 1][j][0]) / 2, (row[i][j][1] + row[i + 1][j][1]) / 2]));
  } else {
    // The fingers are closed. One of them can stay straight.
    bones.push({ p: [[-3, 0], [0.5, 0], [4, 0.1], [6.4, 0.5]], w: [5, 5.4, 7, 7.2] });
    if (pose === "pen") {
      for (const i of [2, 1]) bones.unshift({ p: [[5.6, 0.4 + i], [9.2 - i * 0.5, 2.6 + i * 0.8], [9.3 - i * 0.9, 6 + i * 0.5], [6.6 - i * 0.6, 7.2 + i * 0.4]], w: [3, 2.5, 2.3, 1.7], c: -0.05 * i });
      front.push({ p: [[5.2, -0.6], [8.6, -0.3], [11, 3], [11.4, 7.2]], w: [3, 3.1, 2.7, 2] });
      front.push({ p: [[1.6, 1.2], [4.8, 4.4], [8, 6.6], [10.8, 7.9]], w: [3.6, 3.4, 2.9, 2] });
    } else {
      bones.push({ p: [[6, -1.8], [9, -1], [9.6, 1.4], [8.4, 3.4], [5.8, 3.8]], w: [3.4, 3.6, 3.8, 3.4, 2.6] });
      for (const s of [0, 1, 2]) lines.push([[8.2 + s * 0.4, -0.9 + s * 1.5], [10.4 - s * 0.25, -0.5 + s * 1.5]]);
      if (pose === "point") front.push({ p: [[5, -1], [8.4, -1.6], [12.4, -1.6], [15.8, -1.2]], w: [2.8, 3, 2.6, 1.9] });
      front.push({ p: [[1.4, 1.4], [4.4, 3.6], [7.2, 3.8], [9.4, 2.6]], w: [3.6, 3.3, 2.9, 2.2] });
    }
  }
  flesh(g, bones, skin, depth);
  for (const l of lines) crease(l);
  tool?.(g);
  flesh(g, front, skin, depth);
  // The thumb and the straight finger grow out of the hand
  for (const b of front) {
    const [q, r] = [b.p[0], b.p[1]];
    tube(g, [[q[0] - 0.8, q[1] - 0.8], [mix(q[0], r[0], 0.55), mix(q[1], r[1], 0.55) - 0.3]], [b.w[0] * 0.95, b.w[1] * 0.6], shade(skin, 0.02), { n: 1, light: 0 });
  }
  g.restore();
}

/** Closes the outline of the current path with a pencil and shades its left side. */
function pencil(g: G, box: [number, number, number, number], w = 1.5, gap = 3.6) {
  g.strokeStyle = EDGE;
  g.lineWidth = w;
  g.lineJoin = "round";
  g.stroke();
  g.save();
  g.clip();
  const [x0, y0, x1, y1] = box;
  hatch(g, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { gap, angle: 1.15, w: w * 0.5, c: "rgba(20,16,16,.42)" });
  g.restore();
}

/** Head in profile, looking to +x, like a quick drawing in a notebook. (0, 0) is under the chin; it is about 100 high, so scale it. */
export function head(g: G, look: Look, t = 0, mouth = 0) {
  const { skin, hair } = look;
  const w = 4;
  const o = { w, r: 2.2, c: EDGE };
  const lady = look.bun || look.bob;
  const nose = lady ? 58 : 68;
  if (look.bun) {
    const b = oval(-58, -72, 18, 19, 10);
    rough(g, b, { ...o, close: true, fill: shade(hair, 0.06) });
    hatch(g, b, { gap: 7, w: 2, c: shade(hair, -0.55) });
  }
  rough(g, [[-30, 24], [-31, -10], [-48, -38], [-49, -74], [-28, -96], [8, -100], [34, -87], [38, -60], [nose, -39], [43, -31], [44, -22], [39, -18], [43, -8 + mouth], [30, 4 + mouth], [4, -4], [3, 24]], { ...o, fill: skin });
  hatch(g, [[-30, 24], [-28, -14], [2, -16], [26, 2], [4, -4], [3, 24]], { gap: 7, w: 2, c: shade(skin, -0.5) });
  // Mouth, eye, brow
  rough(g, [[42, -18 + mouth * 0.4], [27, -17 + mouth * 0.4]], { ...o, w: 3.4, c: lady ? shade(skin, -0.62) : EDGE });
  if (t > 0 && t % 4.3 < 0.14) rough(g, [[20, -56], [32, -56]], { ...o, w: 3.4 });
  else {
    g.fillStyle = EDGE;
    g.beginPath();
    g.ellipse(26.5, -56, 4, 6, 0, 0, 7);
    g.fill();
    if (lady) rough(g, [[27, -62], [36, -66]], { ...o, w: 2.6 });
  }
  rough(g, [[14, -70], [35, -73]], { ...o, w: look.brow ? 8 : 4.4, c: look.brow ?? shade(hair, -0.3) });
  if (look.cut && look.cut !== "slick") for (const y of [-82, -77]) rough(g, [[20, y], [34, y + 1]], { ...o, w: 1.8, c: shade(skin, -0.5), twice: false });
  // Hair
  const cap: P[] = look.bob
    ? [[37, -80], [24, -102], [-12, -110], [-46, -96], [-62, -58], [-58, 4], [-30, 8], [-6, -8], [-2, -48], [12, -70]]
    : look.cut === "receding"
      ? [[0, -100], [-34, -104], [-58, -76], [-60, -30], [-46, -6], [-22, -22], [-15, -52], [2, -44], [-2, -78]]
      : look.cut === "wild"
        ? [[24, -92], [20, -118], [4, -108], [-10, -130], [-22, -112], [-46, -124], [-48, -100], [-78, -96], [-64, -76], [-86, -56], [-64, -46], [-76, -18], [-48, -20], [-38, -4], [-16, -30], [-13, -52], [2, -44], [4, -74]]
        : look.cut === "slick"
          ? [[34, -86], [20, -108], [-16, -110], [-48, -94], [-57, -56], [-44, -18], [-20, -28], [-14, -52], [2, -44], [8, -76]]
          : [[36, -80], [33, -104], [20, -98], [10, -114], [-4, -102], [-22, -112], [-32, -98], [-54, -90], [-52, -72], [-62, -52], [-46, -18], [-20, -26], [-14, -52], [2, -46], [8, -72]];
  rough(g, cap, { ...o, close: true, fill: hair });
  hatch(g, cap, { gap: 7.5, angle: look.cut === "slick" ? 0.35 : 1, w: 2, c: shade(hair, rgb(hair)[0] < 90 ? 0.34 : -0.5) });
  if (!look.bob) rough(g, oval(-7, -46, 7, 10, 9), { ...o, close: true, w: 3, fill: skin });
  if (look.mustache) rough(g, [[50, -30], [40, -27], [28, -19]], { ...o, w: 8, c: shade(hair, -0.2) });
  if (look.glasses) {
    rough(g, oval(28, -56, 12, 12, 12), { ...o, close: true, w: look.cut === "slick" ? 5 : 3 });
    rough(g, [[16, -57], [-5, -53]], { ...o, w: 3 });
  }
}

/** Two bones of length a and b from s to e. Gives the joint and the reachable end. */
function reachTo(s: P, e: P, a: number, b: number, bend: number): [P, P] {
  let dx = e[0] - s[0];
  let dy = e[1] - s[1];
  const d0 = Math.hypot(dx, dy) || 1;
  const d = clamp(d0, Math.abs(a - b) + 1, a + b - 0.4);
  dx /= d0;
  dy /= d0;
  const m = (a * a - b * b + d * d) / (2 * d);
  const q = Math.sqrt(Math.max(0, a * a - m * m)) * bend;
  return [
    [s[0] + dx * m - dy * q, s[1] + dy * m + dx * q],
    [s[0] + dx * d, s[1] + dy * d],
  ];
}

export type Act = {
  k?: number;
  face?: number;
  walk?: number;
  amp?: number;
  sit?: boolean;
  /** Angle of the arms, when they do not reach for something. */
  arm?: number;
  nod?: number;
  lean?: number;
  /** Where the near hand and the far hand go, in the units of the figure. */
  reach?: P;
  far?: P;
  pose?: Pose;
  farPose?: Pose;
  /** Angle of the near hand; the direction of the forearm if empty. */
  wrist?: number;
  tool?: (g: G) => void;
  t?: number;
  mouth?: number;
};

/** A person at (x, y), feet on y, about 172 high. walk is a phase, amp the length of the step. */
export function person(g: G, x: number, y: number, look: Look, o: Act = {}) {
  const { k = 1, face = 1, walk = 0, amp = 0, sit = false, arm = 0.12, nod = 0, t = 0 } = o;
  const step = Math.min(1.25, amp);
  const run = amp > 1.2;
  g.save();
  g.translate(x, y);
  g.scale(k * face, k);
  // Shadow on the floor
  g.save();
  g.scale(1, 0.12);
  const S = g.createRadialGradient(sit ? 14 : 0, 0, 2, sit ? 14 : 0, 0, 46);
  S.addColorStop(0, "rgba(10,8,12,.5)");
  S.addColorStop(1, "rgba(10,8,12,0)");
  g.fillStyle = S;
  g.fillRect(-50, -50, 120, 100);
  g.restore();

  // Legs
  const HIP = sit ? -60 : -88;
  const leg = (ph: number) => {
    if (sit) return { hip: [0, HIP + 3], knee: [41, HIP + 2 + (ph ? 2 : 0)], foot: [38 + (ph ? -9 : 2), -7], toe: 0.02 };
    const th = Math.sin(walk + ph) * step * (run ? 0.62 : 0.44) + (run ? 0.12 : 0.02);
    const bend = 0.04 + step * (run ? 1.25 : 0.85) * Math.pow(Math.max(0, Math.cos(walk + ph + 0.35)), 1.4) + step * 0.08;
    const knee = [Math.sin(th) * 42, HIP + Math.cos(th) * 42];
    const sh = th - bend;
    return { hip: [0, HIP], knee, foot: [knee[0] + Math.sin(sh) * 39, knee[1] + Math.cos(sh) * 39], toe: clamp(-sh * 0.7 - (th > 0 && bend < 0.3 ? th * 0.9 : 0), -0.5, 1) };
  };
  const L = [leg(Math.PI), leg(0)];
  const low = sit ? 0 : Math.max(L[0].foot[1], L[1].foot[1]) + 7;
  g.translate(0, -low);
  const bare = look.dress && !look.coat;
  L.forEach((l, i) => {
    const back = i ? 0 : -0.3;
    const c = shade(bare ? look.skin : look.legs, back);
    g.save();
    g.translate(l.foot[0], l.foot[1]);
    g.rotate(l.toe);
    g.fillStyle = shade(look.shoes, back);
    g.beginPath();
    g.moveTo(-6, -3);
    g.bezierCurveTo(-7, 2, -7, 5, -6.5, 7);
    if (look.dress) g.lineTo(-3, 7);
    if (look.dress) g.lineTo(-2.5, 3.6);
    g.lineTo(6, look.dress ? 6 : 7);
    g.lineTo(17, 7);
    g.bezierCurveTo(19, 4, 16, 1, 11, 0);
    g.bezierCurveTo(7, -1, 5, -4, 4, -5);
    g.closePath();
    g.fill();
    g.strokeStyle = EDGE;
    g.lineWidth = 1.3;
    g.stroke();
    stroke(g, [[5, -1.5], [12, 1.4], [15, 3]], shade(look.shoes, 0.35), 1);
    g.restore();
    if (bare) {
      tube(g, [l.hip, l.knee, [mix(l.knee[0], l.foot[0], 0.35), mix(l.knee[1], l.foot[1], 0.35)], l.foot], [18, 11.5, 11, 5.6], c);
    } else tube(g, [l.hip, l.knee, l.foot, [l.foot[0] + 0.4, l.foot[1] + 1]], [20, 15, 12.5, 12.5], c);
  });

  const lean = (o.lean ?? 0) + (run ? 0.16 : step * 0.03);
  const turn = (p: P): P => {
    const s = Math.sin(lean);
    const c = Math.cos(lean);
    const dy = p[1] - HIP;
    return [p[0] * c - dy * s, HIP + p[0] * s + dy * c];
  };
  const SH = turn([0, HIP - 49]);
  const arms = (near: boolean): [P, P, P] => {
    const target = near ? o.reach : o.far;
    if (target) {
      const [e, h] = reachTo(SH, target, 30, 27, 1);
      return [SH, e, h];
    }
    const a = arm + Math.sin(walk + (near ? Math.PI : 0)) * step * (run ? 0.75 : 0.38);
    const b = a + (run ? 1.35 : Math.min(0.9, 0.2 + Math.max(0, a) * 0.3 + arm * 0.3));
    const e = [SH[0] + Math.sin(a) * 30, SH[1] + Math.cos(a) * 30];
    return [SH, e, [e[0] + Math.sin(b) * 27, e[1] + Math.cos(b) * 27]];
  };
  const sleeve = (near: boolean) => {
    const [s, e, h] = arms(near);
    const c = shade(look.top, near ? 0 : -0.34);
    const skin = shade(look.skin, near ? 0 : -0.26);
    const a = near && o.wrist !== undefined ? o.wrist : Math.atan2(h[1] - e[1], h[0] - e[0]);
    const side = Math.cos(a) > 0.35 || (near ? o.reach : o.far) ? 1 : -1;
    const pose = (near ? o.pose : o.farPose) ?? (run ? "grip" : "relax");
    if (bare) {
      tube(g, [s, e, h], [10.5, 8.6, 5.6], skin);
      hand(g, h[0], h[1], a, side, skin, pose, 1, near ? o.tool : undefined);
      tube(g, [[s[0], s[1] - 1], [mix(s[0], e[0], 0.3), mix(s[1], e[1], 0.3)], [mix(s[0], e[0], 0.62), mix(s[1], e[1], 0.62)]], [12, 14, 13], c);
    } else {
      hand(g, h[0], h[1], a, side, skin, pose, 1.02, near ? o.tool : undefined);
      const cuff = [mix(e[0], h[0], 0.98), mix(e[1], h[1], 0.98)];
      if (look.collar) tube(g, [[mix(e[0], h[0], 0.9), mix(e[1], h[1], 0.9)], [mix(e[0], h[0], 1.03), mix(e[1], h[1], 1.03)]], [8.4, 8.2], look.collar, { n: 3 });
      tube(g, [s, e, [mix(e[0], cuff[0], 0.94), mix(e[1], cuff[1], 0.94)]], look.coat ? [15, 13, 11.5] : [13.5, 11.5, 9.2], c);
      if (near) {
        const S = g.createRadialGradient(s[0], s[1] + 1.5, 2, s[0], s[1] + 1.5, 8.5);
        const [q, w, u] = rgb(shade(c, -0.05));
        S.addColorStop(0.35, `rgba(${q},${w},${u},1)`);
        S.addColorStop(1, `rgba(${q},${w},${u},0)`);
        g.fillStyle = S;
        g.beginPath();
        g.ellipse(s[0], s[1] + 1.5, 8, 7, 0, 0, 7);
        g.fill();
      }
      // Folds at the elbow
      stroke(g, [[e[0] - 4, e[1] - 3], [e[0] + 1, e[1] + 1]], shade(c, -0.28), 0.8);
      stroke(g, [[e[0] - 4, e[1] + 1], [e[0] + 2, e[1] + 3]], shade(c, -0.28), 0.7);
    }
  };
  sleeve(false);

  // Body
  g.save();
  g.translate(0, HIP);
  g.rotate(lean);
  const cloth = (c: string) => {
    return shade(c, 0.05);
  };
  if (look.pack) {
    const q = g.createLinearGradient(-38, 0, -10, 0);
    q.addColorStop(0, shade(look.pack, -0.5));
    q.addColorStop(0.6, shade(look.pack, 0.1));
    q.addColorStop(1, shade(look.pack, -0.3));
    g.fillStyle = q;
    g.beginPath();
    g.roundRect(-36, -51, 26, 44, 9);
    g.fill();
    pencil(g, [-36, -51, -22, -7]);
    stroke(g, [[-35, -30], [-12, -30]], shade(look.pack, -0.5), 1.2);
    rect(g, -37, -24, 9, 14, shade(look.pack, -0.15), 3);
  }
  // Neck goes under the clothes
  g.save();
  g.translate(1.5, -61);
  g.rotate(nod);
  g.scale(0.245, 0.245);
  const real = look.portrait;
  let there = false;
  if (real) {
    g.save();
    g.scale(real.flip ? -1 : 1, 1);
    there = portrait(g, real.name, (real.x ?? 0) * (real.flip ? -1 : 1), real.y ?? 24, real.h);
    g.restore();
  }
  if (!there) head(g, look, t, o.mouth ?? 0);
  if (look.hat) {
    tube(g, [[-52, -70], [-6, -106], [38, -84]], [30, 46, 26], look.hat, { n: 5 });
    tube(g, [[-54, -62], [-6, -76], [42, -74]], [17, 18, 16], shade(look.hat, 0.25), { n: 4 });
    dot(g, -12, -134, 12, "#f3f3f0");
  }
  g.restore();
  const lady = look.dress || look.bob || look.bun;
  const hem = (x: number, y: number): [number, number] => [x * Math.cos(lean) + y * Math.sin(lean), -x * Math.sin(lean) + y * Math.cos(lean)];
  const seat = () => {
    g.quadraticCurveTo(...hem(-16.5, -8), ...hem(-14.5, 2));
    g.quadraticCurveTo(...hem(-13, 10), ...hem(-2, 10.5));
    g.quadraticCurveTo(...hem(10, 10), ...hem(15.5, 1));
  };
  g.fillStyle = cloth(look.top);
  g.beginPath();
  g.moveTo(-8, -55);
  g.bezierCurveTo(-15, -53, -17, -43, -16, -33);
  if (lady) {
    g.bezierCurveTo(-15, -23, -10, -20, -10, -14);
    if (!look.dress && !look.coat) {
      if (sit) seat();
      else {
        g.bezierCurveTo(-12, -7, -16, -2, -16, 5);
        g.quadraticCurveTo(0, 7.5, 14, 5);
      }
      g.bezierCurveTo(13, -4, 10, -9, 9.5, -15);
    } else g.lineTo(9.5, -14);
    g.bezierCurveTo(10, -23, 17, -27, 16.5, -34);
    g.bezierCurveTo(16, -42, 12, -47, 8, -52);
  } else {
    if (sit) {
      g.lineTo(-15, -20);
      seat();
    } else {
      g.bezierCurveTo(-15, -20, -13, -14, -14, 8);
      g.quadraticCurveTo(0, 10.5, 15, 8);
    }
    g.bezierCurveTo(16, -6, 15, -14, 16, -26);
    g.bezierCurveTo(17, -37, 14, -47, 8, -53);
  }
  g.bezierCurveTo(4, -57, -4, -57, -8, -55);
  g.fill();
  pencil(g, [-18, -56, 1, 10]);
  if (look.shirt) {
    g.fillStyle = look.shirt;
    g.beginPath();
    g.moveTo(4, -57);
    g.quadraticCurveTo(15, -47, 16, -30);
    g.quadraticCurveTo(9, -38, 1, -55);
    g.fill();
    if (look.tie) tube(g, [[9, -53], [13, -44], [15.4, -32]], [2.5, 3, 3.6], look.tie, { n: 2 });
    // Lapel
    g.fillStyle = shade(look.top, -0.2);
    g.beginPath();
    g.moveTo(1, -56);
    g.lineTo(-2, -46);
    g.lineTo(3, -44);
    g.quadraticCurveTo(9, -34, 15.6, -26);
    g.quadraticCurveTo(9, -39, 3, -56);
    g.fill();
  }
  if (look.vest) {
    g.fillStyle = cloth(look.vest);
    g.beginPath();
    g.moveTo(9, -50);
    g.bezierCurveTo(16, -40, 17, -20, 15, 4);
    g.lineTo(6, 6);
    g.lineTo(3, -24);
    g.closePath();
    g.fill();
    for (let i = 0; i < 4; i++) dot(g, 12.6, -28 + i * 8, 0.9, shade(look.vest, -0.7));
  }
  if (look.collar) {
    g.fillStyle = look.collar;
    g.beginPath();
    g.moveTo(-6.5, -59);
    g.quadraticCurveTo(-1, -55, 4, -58.5);
    g.lineTo(9, -48.5);
    g.quadraticCurveTo(4, -50, 1, -53.5);
    g.quadraticCurveTo(-4, -52.5, -8.5, -54);
    g.fill();
    stroke(g, [[-8, -53.6], [1, -53], [8.6, -48.4]], shade(look.collar, -0.3), 0.6);
  }
  if (look.pack) stroke(g, [[-9, -54], [5, -49], [9, -36], [-8, -20]], shade(look.pack, -0.2), 2.6);
  // Creases
  [[-6, -16, 6, -12], [-8, -8, 3, -6], [9, -30, 3, -20]].forEach(([a, b, c, d]) => stroke(g, [[a, b], [(a + c) / 2, (b + d) / 2 + 1], [c, d]], shade(look.top, -0.26), 0.7));
  g.restore();

  // Skirt of the dress or of the coat
  if (look.dress || look.coat) {
    const c = look.top;
    g.fillStyle = shade(c, 0.05);
    g.beginPath();
    if (sit) {
      g.moveTo(-10, HIP - 15);
      g.lineTo(9.5, HIP - 15);
      g.bezierCurveTo(16, HIP - 11, 32, HIP - 9, 47, HIP - 5);
      g.bezierCurveTo(52, HIP + 4, 51, HIP + 18, 52, -27);
      g.quadraticCurveTo(42, -23, 27, -26);
      g.bezierCurveTo(28, HIP + 18, 18, HIP + 13, -10, HIP + 12);
      g.quadraticCurveTo(-20, HIP + 4, -10, HIP - 15);
      g.closePath();
      g.fill();
      pencil(g, [-20, HIP - 16, 20, HIP + 30]);
      [0, 1, 2].forEach((i) => stroke(g, [[8 + i * 12, HIP - 7], [33 + i * 6, HIP + 6], [34 + i * 6, -27]], shade(c, i % 2 ? -0.16 : -0.28), 0.9));
    } else {
      const f = Math.max(L[0].foot[0], L[1].foot[0]);
      const b = Math.min(L[0].foot[0], L[1].foot[0]);
      const y1 = look.coat ? -36 : -32;
      const xf = Math.max(17, f * 0.62 + 12);
      const xb = Math.min(-17, b * 0.62 - 12) - step * 3;
      g.moveTo(-10, HIP - 14);
      g.bezierCurveTo(-18, HIP + 2, xb + 2, HIP + 26, xb, y1);
      g.quadraticCurveTo((xb + xf) / 2, y1 + 5, xf, y1 - 1);
      g.bezierCurveTo(xf - 1, HIP + 24, 15, HIP + 2, 9.5, HIP - 15);
      g.closePath();
      g.fill();
      pencil(g, [xb, HIP - 16, 0, y1 + 6]);
      for (let i = 0; i < 6; i++) {
        const u = (i + 0.7) / 6;
        const hx = mix(xb, xf, u);
        stroke(g, [[mix(-7, 7, u), HIP - 6], [mix(mix(-7, 7, u), hx, 0.45), HIP + 20], [hx, y1 + 1]], shade(c, i % 2 ? -0.16 : -0.28), i % 2 ? 0.8 : 1.1);
      }
    }
    stroke(g, [[-10.5, HIP - 14], [0, HIP - 12.4], [9.6, HIP - 15]].map(turn), shade(c, -0.6), 2.4);
  }
  if (look.scarf) {
    const [nx, ny] = turn([0, HIP - 57]);
    tube(g, [[nx - 9, ny], [nx, ny + 3], [nx + 9, ny - 1]], [6, 7.5, 6], look.scarf, { n: 4 });
    const f = Math.sin(t * 2.4 + walk) * 3;
    tube(g, [[nx - 8, ny + 1], [nx - 16, ny + 11], [nx - 20 - f, ny + 25], [nx - 22 - f * 2, ny + 38]], [5, 7, 8, 8], look.scarf, { n: 4 });
  }
  sleeve(true);
  g.restore();
}

/** A cat in profile, about 45 high when it sits. */
export function cat(g: G, x: number, y: number, color: string, o: { k?: number; face?: number; walk?: number; amp?: number; t?: number } = {}) {
  const { k = 1, face = 1, walk = 0, amp = 0, t = 0 } = o;
  g.save();
  g.translate(x, y);
  g.scale(k * face, k);
  const tail = Math.sin(t * 1.4) * 4;
  const fur = (a: number, b: number) => {
    const q = g.createLinearGradient(-20, a, 16, b);
    q.addColorStop(0, shade(color, -0.55));
    q.addColorStop(0.6, color);
    q.addColorStop(1, shade(color, 0.24));
    return q;
  };
  let hx: number;
  let hy: number;
  if (amp > 0.05) {
    const paw = (bx: number, ph: number, far: boolean) => {
      const a = Math.sin(walk * 1.5 + ph) * amp;
      const lift = Math.max(0, Math.cos(walk * 1.5 + ph)) * 4 * amp;
      tube(g, [[bx, -20], [bx + a * 3 + (bx < 0 ? -3 : 1), -10 - lift * 0.4], [bx + a * 9, -2 - lift], [bx + a * 9 + 3, -1.4 - lift]], [bx < 0 ? 10 : 7, 5, 3.4, 3.4], shade(color, far ? -0.35 : 0), { n: 4 });
    };
    paw(-15, 1.6, true);
    paw(13, 4.7, true);
    tube(g, [[-21, -24], [-33, -25], [-41, -34], [-40 + tail, -46]], [5.5, 5, 4.4, 3], color, { n: 4 });
    tube(g, [[-19, -22], [-4, -23], [11, -23], [20, -28]], [15, 15, 14, 10], color, { n: 4, dark: 0.4, light: 0.08 });
    paw(-14, 0, false);
    paw(14, 3.1, false);
    hx = 25;
    hy = -33;
  } else {
    tube(g, [[-14, -4], [-24, -3], [-33, -5 + tail * 0.4], [-38, -11 + tail]], [6, 5.4, 4.8, 3], color, { n: 4 });
    g.fillStyle = fur(-20, -30);
    g.beginPath();
    g.moveTo(3, -32);
    g.bezierCurveTo(-8, -33, -19, -20, -20, -9);
    g.bezierCurveTo(-20, -2, -15, 0, -6, 0);
    g.lineTo(9, 0);
    g.bezierCurveTo(11, -8, 12, -18, 12, -26);
    g.bezierCurveTo(11, -31, 8, -33, 3, -32);
    g.fill();
    pencil(g, [-20, -33, -4, 0], 1.3, 2.6);
    tube(g, [[7, -18], [7.5, -8], [8, -2], [11, -1.4]], [7, 4.6, 3.6, 3.6], color, { n: 4 });
    tube(g, [[-13, -10], [-6, -7], [-3, -1.6], [2, -1.4]], [12, 10, 4, 3.4], color, { n: 4 });
    hx = 8;
    hy = -38;
  }
  g.translate(hx, hy);
  const ear = (ex: number, c: string) => {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(ex - 4, -4);
    g.quadraticCurveTo(ex - 3, -11, ex - 1, -14.5);
    g.quadraticCurveTo(ex + 3, -10, ex + 4.4, -5);
    g.fill();
  };
  ear(4, shade(color, -0.4));
  const H = g.createRadialGradient(3, -4, 1, 0, 0, 12);
  H.addColorStop(0, shade(color, 0.26));
  H.addColorStop(1, shade(color, -0.4));
  g.fillStyle = H;
  g.beginPath();
  g.moveTo(-8, 1);
  g.bezierCurveTo(-9, -8, 0, -10, 5, -7);
  g.bezierCurveTo(8, -5, 9, -2.5, 11.6, -0.4);
  g.bezierCurveTo(12.4, 1.8, 10, 4, 7, 4.6);
  g.bezierCurveTo(1, 8, -7, 7, -8, 1);
  g.fill();
  pencil(g, [-9, -9, -2, 8], 1.2, 2.4);
  ear(-3, shade(color, -0.08));
  g.fillStyle = "#e3dfa8";
  g.beginPath();
  g.ellipse(5.4, -2.2, 1.7, t % 5 < 0.15 ? 0.3 : 1.7, 0, 0, 7);
  g.fill();
  g.fillStyle = "#0d0c0a";
  g.fillRect(5.6, -3.4, 0.8, 2.6);
  dot(g, 11.4, 0, 0.9, "#1a1312");
  g.globalAlpha *= 0.5;
  for (let i = 0; i < 3; i++) stroke(g, [[9, 2], [17, 0.4 + i * 2.2]], "#efece4", 0.4);
  g.restore();
}

/** A pen or a brush for the near hand. */
export const pen = (color = "#2a1a10", l = 26) => (g: G) => {
  line(g, [[6.4, 7.6], [2.6, 7.6 - l]], color, 1.7);
  line(g, [[6.4, 7.6], [7.2, 12]], "#17130f", 0.9);
};

/** Goes near to one place of the drawing while z is close to at. (px, py) is that place on the screen, (tx, ty) where it should go. */
export function closeUp(g: G, e: number, px: number, py: number, tx: number, ty: number, zoom: number) {
  if (e <= 0) return;
  const k = Math.pow(zoom, e);
  g.translate(mix(px, tx, e), mix(py, ty, e));
  g.scale(k, k);
  g.translate(-px, -py);
}
/** 1 around at, 0 farther than 0.75 away. */
export const near = (z: number, at: number, hold = 0.22) => 1 - seg(Math.abs(z - at), hold, 0.72);

/** A soft sheet of color on the left, so that the text stays readable when the picture comes near. */
export function veil(g: G, w: number, h: number, color: string, a = 1) {
  if (w < 860 || a <= 0) return;
  const [r, q, b] = rgb(color);
  const V = g.createLinearGradient(0, 0, w * 0.6, 0);
  [[0, 0.95], [0.55, 0.88], [0.78, 0.45], [1, 0]].forEach(([s, v]) => V.addColorStop(s, `rgba(${r},${q},${b},${v * a})`));
  g.fillStyle = V;
  g.fillRect(0, 0, w * 0.6, h);
}

let noise: HTMLCanvasElement | null = null;
/** Old film over the whole picture: grain, dust, a scratch, dark corners, a lamp that is not quite steady. */
export function film(g: G, w: number, h: number, t: number, a = 1, dark = 1) {
  if (!noise) {
    noise = document.createElement("canvas");
    noise.width = noise.height = 256;
    const n = noise.getContext("2d")!;
    const d = n.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.random();
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0.5 ? 255 : 0;
      d.data[i + 3] = Math.abs(v - 0.5) * 62;
    }
    n.putImageData(d, 0, 0);
  }
  const f = Math.floor(t * 14);
  g.save();
  const V = g.createRadialGradient(w / 2, h * 0.48, Math.min(w, h) * 0.42, w / 2, h * 0.5, Math.hypot(w, h) * 0.6);
  V.addColorStop(0, "rgba(0,0,0,0)");
  V.addColorStop(1, `rgba(0,0,0,${0.5 * a * dark})`);
  g.fillStyle = V;
  g.fillRect(0, 0, w, h);
  g.fillStyle = `rgba(0,0,0,${0.05 * a * rnd(f)})`;
  g.fillRect(0, 0, w, h);
  g.globalAlpha = a;
  const ox = Math.floor(rnd(f + 5) * 256);
  const oy = Math.floor(rnd(f + 9) * 256);
  for (let x = -ox; x < w; x += 256) for (let y = -oy; y < h; y += 256) g.drawImage(noise, x, y);
  if (rnd(f + 21) > 0.72) line(g, [[rnd(f >> 3) * w, 0], [rnd(f >> 3) * w + 1, h]], "rgba(255,255,255,.22)", 0.8);
  for (let i = 0; i < 3; i++)
    if (rnd(f * 3 + i) > 0.7) {
      const dx = rnd(f + i * 7) * w;
      const dy = rnd(f + i * 11) * h;
      line(g, [[dx, dy], [dx + 4 + rnd(f + i) * 6, dy + rnd(f - i) * 7 - 3]], i ? "rgba(255,255,255,.5)" : "rgba(0,0,0,.6)", 1.2);
    }
  g.restore();
}
