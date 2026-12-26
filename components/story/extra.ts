// Pictures for the steps that need one of their own. Each one lives in a box of 580 × 540 around (0, 0).
import { clamp, mix, rnd, seg, type G } from "./art";
import { hatch, LEAD, man, oval, PENCIL, rough, write } from "./sketch";

const CHALK = "#e9e7e0", DIM = "rgba(233,231,224,.45)", PALE = "#d4d2cb", SHEET = "#f1efe8";
const box = (x: number, y: number, w: number, h: number) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const loop = (t: number, s: number, still = 0.6) => (t ? (t / s) % 1 : still);

/* ---------- the bat ---------- */
const mothAt = (g: G, x: number, y: number, k: number, t: number, a = 1) => { const f = Math.abs(Math.sin(t * 15)) * 0.8 + 0.2; g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(k, k); for (const s of [-1, 1]) rough(g, [[0, -3], [s * (6 + 15 * f), -13], [s * (5 + 17 * f), 2], [0, 5]], { close: true, fill: PALE, w: 1.4, r: 0.8 }); rough(g, [[0, -7], [0, 9]], { w: 3.4, r: 0.5 }); g.restore(); };
/** Two ears hear a circle. */
export function ring(g: G, t: number) {
  const u = t * 0.7, R = 176; rough(g, oval(10, -6, 62, R, 34), { w: 1.6, c: LEAD }); rough(g, [[-280, -6], [280, -6]], { w: 1, c: LEAD, twice: false });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; mothAt(g, 10 + Math.cos(a) * 62, -6 + Math.sin(a) * R, 1.05, t + i, 0.32); } mothAt(g, 10 + Math.cos(u) * 62, -6 + Math.sin(u) * R, 1.7, t);
  g.save(); g.translate(-190, -6); g.scale(2, 2); for (const s of [-1, 1]) { const e = [[4, s * 5], [-12, s * 38], [14, s * 17]]; rough(g, e, { close: true, fill: "#8d8c90", w: 1.2 }); hatch(g, e, { gap: 3, angle: 0.5, w: 0.7 }); } const h = oval(6, 0, 20, 15, 16); rough(g, h, { close: true, fill: "#a5a4a6", w: 1.3 }); hatch(g, h, { gap: 3, angle: 1.2, w: 0.7 }); for (const s of [-1, 1]) { g.fillStyle = PENCIL; g.beginPath(); g.arc(15, s * 6, 1.7, 0, 7); g.fill(); } g.beginPath(); g.ellipse(25, 0, 2, 3 + Math.sin(t * 18), 0, 0, 7); g.fill(); g.restore();
  write(g, "all of these sound the same", 40, 222, 20);
}
/** A small man with a screen, inside the bat, and another one in him. */
export function cinema(g: G, t: number) {
  const seat = (deep: number) => {
    const b = [[0, -214], [58, -168], [84, -66], [70, 96], [0, 178], [-70, 96], [-84, -66], [-58, -168]]; for (const s of [-1, 1]) { const w = [[s * 70, -80], [s * 178, -168], [s * 268, -50], [s * 214, -20], [s * 186, 46], [s * 142, 14], [s * 106, 82], [s * 74, 60]]; rough(g, w, { close: true, fill: "#8d8c90", w: 2 }); hatch(g, w, { gap: 7, angle: s * 1.1 }); rough(g, [[s * 18, -200], [s * 62, -262], [s * 56, -166]], { close: true, fill: "#8d8c90", w: 2 }); }
    rough(g, b, { close: true, fill: "#6d6c70", w: 2.4 }); hatch(g, b, { gap: 6, angle: 1.4 }); g.fillStyle = "#1a1a1c"; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 26, -166, 6, 0, 7); g.fill(); } rough(g, [[-14, -146], [0, -138], [14, -146]], { w: 2 });
    const r = box(-62, -106, 124, 196); rough(g, r, { close: true, fill: SHEET, w: 2.2 }); rough(g, box(-46, -92, 92, 58), { close: true, fill: "#fbfaf6", w: 1.8 }); mothAt(g, Math.sin(t * 1.3 + deep) * 26, -64 + Math.cos(t * 2) * 10, 0.9, t);
    rough(g, box(-24, 36, 48, 9), { close: true, fill: "#77767a", w: 1.5 }); for (const x of [-20, 20]) rough(g, [[x, 45], [x, 86]], { w: 2.2 }); man(g, 0, 86, 0.76, { look: -0.45, arm: 0.2, t });
  };
  seat(0); g.save(); g.setLineDash([3, 6]); rough(g, [[10, -8], [150, 118]], { w: 1.2, twice: false }); g.restore(); const c = oval(206, 166, 74, 74, 22); rough(g, c, { close: true, fill: SHEET, w: 2 }); g.save(); g.beginPath(); c.forEach((p) => g.lineTo(p[0], p[1])); g.clip(); g.translate(206, 186); g.scale(0.3, 0.3); seat(1); g.restore();
}

/* ---------- the types ---------- */
/** Frege’s repair: at most one object. */
export function one(g: G, t: number) {
  rough(g, [[-280, 132], [280, 132]], { w: 1.8, c: DIM }); for (let i = 0; i < 6; i++) rough(g, [[-280 + i * 112, 212], [-168 + i * 67, 132]], { w: 0.9, c: "rgba(233,231,224,.2)", twice: false });
  g.save(); g.translate(0, 60 + Math.sin(t * 0.8) * 5); g.rotate(-0.12); const s = oval(0, -78, 30, 44, 20); rough(g, s, { close: true, fill: "#5d5d60", c: CHALK, w: 2.4 }); hatch(g, s, { gap: 6, angle: -0.8, c: DIM }); rough(g, [[0, -34], [0, 62]], { w: 7, c: CHALK }); g.restore(); write(g, "everything that there is", 0, 186, 24, CHALK); write(g, "(count it)", 0, 216, 18, DIM);
}
/** A program that sorts perfectly. */
export function sorter(g: G, t: number) {
  const u = loop(t, 5), m = box(-86, -96, 172, 190); rough(g, [[-280, 140], [280, 140]], { w: 2, c: CHALK }); const N = [7, 2, 9, 4, 4, 1]; N.forEach((n, i) => { const x = -300 + i * 44 + u * 300, a = clamp((-88 - x) / 30); if (a <= 0) return; g.save(); g.globalAlpha *= a; rough(g, box(x - 17, 14, 34, 40), { close: true, fill: "#3a3a3d", c: CHALK, w: 1.6 }); write(g, String(n), x, 42, 23, CHALK); g.restore(); });
  rough(g, m, { close: true, fill: "#2c2c2f", c: CHALK, w: 2.4 }); hatch(g, box(-86, -96, 172, 40), { gap: 6, c: DIM }); write(g, "sort", 0, 12, 34, CHALK); for (let i = 0; i < 3; i++) rough(g, oval(-44 + i * 44, 62, 9, 9, 10), { close: true, fill: Math.sin(t * 5 - i) > 0 ? CHALK : "#2c2c2f", c: CHALK, w: 1.5 });
  rough(g, [[86, 54], [276, 54]], { w: 3, c: CHALK }); rough(g, [[250, 54], [250, 140]], { w: 2, c: CHALK }); write(g, "[ ]", 182, 40, 36, CHALK); write(g, "in order  ✓", 182, -20, 22, CHALK); if (u > 0.1) for (let i = 0; i < 9; i++) { const y = 96 + ((u * 3 + rnd(i)) % 1) * 40; rough(g, [[-50 + rnd(i + 9) * 100, y], [-44 + rnd(i + 9) * 100, y + 5]], { w: 1.6, c: DIM, twice: false }); }
}

/* ---------- the room ---------- */
/** It rains in the computer. */
export function storm(g: G, t: number) {
  rough(g, [[-280, 196], [280, 196]], { w: 2.2, c: CHALK }); const s = box(-210, -190, 330, 232); rough(g, s, { close: true, fill: "#3a3a3e", c: CHALK, w: 2.6 }); rough(g, box(-188, -168, 286, 188), { close: true, fill: "#0f0f11", c: CHALK, w: 1.7 }); rough(g, [[-86, 42], [-104, 84], [16, 84], [-4, 42]], { close: true, fill: "#3a3a3e", c: CHALK, w: 2 }); rough(g, [[-250, 110], [180, 110]], { w: 3, c: CHALK }); for (const x of [-230, 160]) rough(g, [[x, 110], [x, 196]], { w: 3, c: CHALK });
  g.save(); g.beginPath(); g.rect(-186, -166, 282, 184); g.clip(); for (let i = 0; i < 4; i++) { const c = oval(-150 + i * 72 + Math.sin(t * 0.6 + i) * 8, -136, 52, 22, 14); rough(g, c, { close: true, fill: "#55555a", c: CHALK, w: 1.4 }); hatch(g, c, { gap: 5, c: DIM }); } for (let i = 0; i < 60; i++) { const q = (rnd(i) + t * 1.5) % 1, x = -190 + rnd(i + 80) * 300; rough(g, [[x - q * 16, mix(-120, 24, q)], [x - q * 16 - 4, mix(-120, 24, q) + 15]], { w: 1.3, c: DIM, twice: false }); }
  if (t % 3.7 < 0.16 && t) rough(g, [[20, -126], [2, -72], [22, -70], [-6, 0]], { w: 4, c: "#fff" }); for (let i = 0; i < 3; i++) rough(g, Array.from({ length: 12 }, (_, j) => [-190 + j * 27, 4 - i * 9 + Math.sin(j * 0.9 + t * 3 + i) * 4]), { w: 1.3, c: DIM }); g.restore();
  const cat = [[196, 196], [190, 164], [202, 144], [206, 124], [214, 134], [226, 134], [234, 123], [238, 146], [246, 172], [246, 196]]; rough(g, cat, { close: true, fill: "#77767a", c: CHALK, w: 1.8 }); hatch(g, cat, { gap: 5, c: "rgba(20,20,22,.5)" }); for (const x of [214, 228]) rough(g, [[x - 3, 146], [x + 3, 146]], { w: 1.7 }); rough(g, [[246, 190], [268, 184], [262, 164]], { w: 4.5, c: "#9a999c" }); write(g, "(dry)", 220, 226, 20, DIM);
}
/** All that people have typed, pressed into one book. */
export function press(g: G, t: number) {
  const W = "love price war recipe sorry lol the of and why mother rain error 404 yes please never bread god cat buy help me again".split(" "); for (let i = 0; i < 46; i++) { const q = (rnd(i) + t * 0.13) % 1, wide = mix(250, 26, Math.pow(q, 1.4)); g.save(); g.globalAlpha *= clamp(q * 6) * clamp((1 - q) * 9) * 0.9; write(g, W[i % W.length], (rnd(i + 50) * 2 - 1) * wide, mix(-262, 24, q), 15 + rnd(i + 9) * 10, CHALK); g.restore(); }
  for (const s of [-1, 1]) rough(g, [[s * 262, -250], [s * 52, 4], [s * 34, 62]], { w: 3, c: CHALK }); const push = Math.max(0, Math.sin(t * 2)) * 7, b = box(-118, 96 + push, 236, 74 - push); rough(g, b, { close: true, fill: "#77767a", c: CHALK, w: 2.6 }); for (let i = 1; i < 8; i++) rough(g, [[-108, 96 + push + i * (74 - push) / 8], [118, 96 + push + i * (74 - push) / 8]], { w: 0.9, c: "#161616", twice: false }); rough(g, box(-150, 70 + push, 300, 26), { close: true, fill: "#3a3a3e", c: CHALK, w: 2.4 }); rough(g, [[-180, 172], [180, 172]], { w: 4, c: CHALK }); write(g, "the book", 0, 208, 24, CHALK);
}

/* ---------- the sentence ---------- */
/** Two who wait for each other. */
export function doors(g: G, t: number) {
  const yes = seg(loop(t, 7, 1), 0.45, 0.62) * (t ? 1 - seg(loop(t, 7), 0.93, 1) : 1); rough(g, [[-280, 190], [280, 190]], { w: 2.2, c: CHALK });
  for (const s of [-1, 1]) { g.save(); g.scale(s, 1); const b = box(-206, -34, 104, 150); rough(g, b, { close: true, fill: "#3a3a3e", c: CHALK, w: 2.4 }); hatch(g, b, { gap: 8, c: "rgba(233,231,224,.16)" }); rough(g, box(-196, -118, 84, 74), { close: true, fill: "#4a4a4e", c: CHALK, w: 2.2 }); for (const x of [-174, -138]) rough(g, oval(x + yes * 3, -84, 9, 9, 12), { close: true, fill: yes > 0.5 ? CHALK : "#161616", c: CHALK, w: 1.6 }); rough(g, [[-170, -60], [-154, -60 + yes * 4], [-138, -60]], { w: 2, c: CHALK }); rough(g, [[-154, -118], [-154, -142]], { w: 2, c: CHALK }); rough(g, oval(-154, -148, 6), { close: true, fill: CHALK, c: CHALK, w: 1 }); for (const x of [-186, -122]) rough(g, [[x, 116], [x, 188]], { w: 7, c: CHALK }); rough(g, [[-102, 4], [mix(-74, -44, yes), mix(52, 20, yes)], [mix(-62, -3, yes), mix(28, 20, yes)]], { w: 6, c: CHALK }); g.restore(); }
  for (const s of [-1, 1]) { const y = -186 + Math.sin(t * 1.4 + s) * 3; rough(g, box(s * 154 - 112, y - 34, 224, 50), { close: true, fill: SHEET, w: 1.8 }); write(g, "I do, if you provably do.", s * 154, y - 3, 18); }
}
/** The table on which nobody tastes the soup. */
export function soup(g: G, t: number) {
  rough(g, [[-240, 84], [240, 84], [240, 98], [-240, 98]], { close: true, fill: "#4a4a4e", c: CHALK, w: 2.4 }); for (const x of [-214, 214]) rough(g, [[x, 98], [x, 236]], { w: 5, c: CHALK }); rough(g, [[-280, 236], [280, 236]], { w: 2, c: CHALK });
  const bowl = [[-66, 38], [66, 38], [46, 74], [24, 84], [-24, 84], [-46, 74]]; rough(g, bowl, { close: true, fill: PALE, c: CHALK, w: 2 }); hatch(g, bowl, { gap: 6, angle: -0.5 }); rough(g, oval(0, 38, 66, 13, 22), { close: true, fill: "#8d8c90", c: CHALK, w: 2 }); for (let i = 0; i < 3; i++) { const u = (t * 0.16 + i / 3) % 1; g.save(); g.globalAlpha *= Math.sin(u * Math.PI) * 0.5; rough(g, Array.from({ length: 9 }, (_, j) => [-26 + i * 26 + Math.sin(j * 0.8 + t + i) * 7, 24 - u * 34 - j * 11]), { w: 2, c: CHALK, twice: false }); g.restore(); }
  rough(g, [[98, 80], [176, 76]], { w: 4, c: CHALK }); rough(g, oval(190, 75, 15, 6, 12), { close: true, fill: PALE, c: CHALK, w: 1.6 }); for (const s of [-1, 1]) { g.save(); g.scale(s, 1); rough(g, [[252, -60], [262, 236]], { w: 5, c: DIM }); rough(g, [[258, 130], [204, 134], [206, 236]], { w: 4, c: DIM }); for (let i = 0; i < 3; i++) rough(g, [[253, -40 + i * 34], [262, -40 + i * 34]], { w: 3, c: DIM }); g.restore(); }
}

/* ---------- Mary ---------- */
const HUES = ["red", "orange", "yellow", "green", "blue", "purple"];
/** Without colors, the circle can be turned. */
export function wheel(g: G, t: number) {
  const n = Math.floor(t / 2.2), k = seg((t / 2.2) % 1, 0.55, 1), a = t ? (n + k) * (6.283 / 6) : 0, R = 158; rough(g, oval(0, -8, R, R, 40), { w: 2.2 });
  HUES.forEach((h, i) => { const u = (i / 6) * 6.283 - 1.571, x = Math.cos(u) * R, y = -8 + Math.sin(u) * R, v = u + a; rough(g, [[Math.cos(v) * 40, -8 + Math.sin(v) * 40], [Math.cos(v) * 104, -8 + Math.sin(v) * 104]], { w: 1.5, c: LEAD }); const p = oval(x, y, 22, 22, 16); rough(g, p, { close: true, fill: SHEET, w: 1.8 }); hatch(g, p, { gap: 4, angle: 0.8, w: 0.9 }); write(g, h, Math.cos(v) * 104, -4 + Math.sin(v) * 104 - 8, 19); }); write(g, "same distances, same notes", 0, 236, 21);
}
/** A pair of very dark glasses on a book about color. */
export function glasses(g: G, t: number) {
  rough(g, [[-280, 150], [280, 150]], { w: 2.4 }); const b = [[-196, 90], [176, 82], [196, 144], [-206, 148]]; rough(g, b, { close: true, fill: "#a9a8a6", w: 2.4 }); hatch(g, b, { gap: 8, angle: 0.1 }); write(g, "The Physics of Colors", -6, 126, 25); const c = [[-196, 90], [-160, 30], [206, 24], [176, 82]]; rough(g, c, { close: true, fill: PALE, w: 2.2 });
  for (const s of [-1, 1]) { const l = oval(s * 62, 12, 48, 34, 22); rough(g, l, { close: true, fill: "#2a2a2d", w: 3 }); hatch(g, l, { gap: 6, angle: -0.9, c: "rgba(255,255,255,.18)" }); rough(g, [[s * 108, 4], [s * 156, -26], [s * 176, -8]], { w: 4 }); } rough(g, [[-16, 6], [0, -4], [16, 6]], { w: 4 });
  for (let i = 0; i < 13; i++) { const a = Math.PI + (i / 12) * Math.PI, r = 150 + Math.sin(t * 3 + i * 2) * 7; rough(g, [[Math.cos(a) * r, -52 + Math.sin(a) * r * 0.9], [Math.cos(a) * (r + 62), -52 + Math.sin(a) * (r + 62) * 0.9]], { w: 2, c: LEAD }); }
}
