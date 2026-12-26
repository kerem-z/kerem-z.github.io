"use client";

import { useCallback, useRef, useState } from "react";
import { clamp, dot, ease, film, mix, near, rnd, seg, veil, type G } from "../story/art";
import { hatch, LEAD, man, oval, paper, PENCIL as INK, rough } from "../story/sketch";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";

const DIM = "rgba(35,35,38,.62)", CLAW = "#a8322a", SNOW = "#33628a", PAPER = "#f6f4ec", SERIF = "Georgia, serif", line = (g: G, q: number[][], c: string, w: number) => rough(g, q, { c, w, r: 1.1 });
const box = (x: number, y: number, w: number, h: number) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]];
/** chosen: 0 left, 1 right. told: the reader has answered, and gets the own picture back. */
type Play = { chosen: number | null; told: number | null; push: boolean };

function text(g: G, s: string, x: number, y: number, size: number, c = INK, a: CanvasTextAlign = "center", i = false, f = SERIF) { g.fillStyle = c; g.textAlign = a; g.font = `${i ? "italic " : ""}${size}px ${f}`; g.fillText(s, x, y); }
function card(g: G, x: number, y: number, w: number, h: number, c = PAPER) { hatch(g, box(x + 7, y + 8, w, h), { gap: 5, angle: 0.9 }); rough(g, box(x, y, w, h), { close: true, fill: c, w: 2.1 }); }

/** Two pictures that are not the same: seeds on a spiral, with two angles. */
function seeds(g: G, x: number, y: number, r: number, which: number, t: number) {
  const a = (which ? 137.72 : 137.508) * (Math.PI / 180); g.fillStyle = INK; g.beginPath();
  for (let i = 1; i < 330; i++) { const q = Math.sqrt(i / 330) * r, b = i * a + t * 0.02, s = 1.2 + 3.1 * Math.sqrt(i / 330); g.moveTo(x + Math.cos(b) * q + s, y + Math.sin(b) * q); g.arc(x + Math.cos(b) * q, y + Math.sin(b) * q, s, 0, 7); } g.fill();
}
/** The foot of a chicken. */
function claw(g: G, x: number, y: number, k: number, c = CLAW) {
  g.save(); g.translate(x, y); g.scale(k, k); const toe = (p: number[][]) => { line(g, p, c, 9); const e = p[p.length - 1], q = p[p.length - 2], a = Math.atan2(e[1] - q[1], e[0] - q[0]); g.fillStyle = "#3b2a20"; g.beginPath(); g.moveTo(e[0] - Math.sin(a) * 4.4, e[1] + Math.cos(a) * 4.4); g.lineTo(e[0] + Math.cos(a) * 15, e[1] + Math.sin(a) * 15 + 3); g.lineTo(e[0] + Math.sin(a) * 4.4, e[1] - Math.cos(a) * 4.4); g.fill(); };
  line(g, [[4, -62], [0, -8]], c, 11); toe([[0, -8], [-22, 12], [-44, 24]]); toe([[0, -8], [2, 18], [2, 42]]); toe([[0, -8], [24, 12], [46, 22]]); toe([[0, -8], [14, -16], [26, -16]]); for (let i = 0; i < 5; i++) line(g, [[-3, -54 + i * 9], [7, -55 + i * 9]], "rgba(60,30,16,.45)", 1.6); g.restore();
}
/** A house in the snow. */
function house(g: G, x: number, y: number, k: number, t: number) {
  g.save(); g.translate(x, y); g.scale(k, k); g.save(); g.beginPath(); g.rect(-70, -62, 140, 124); g.clip(); g.fillStyle = "#c4d2da"; g.fillRect(-70, -62, 140, 124); hatch(g, box(0, -20, 140, 84), { gap: 7, c: "rgba(51,98,138,.45)" }); rough(g, [[-80, 34], [-30, 26], [30, 30], [80, 22], [80, 70], [-80, 70]], { close: true, fill: "#fbfbf8", w: 1.6 }); rough(g, box(5, 16, 60, 42), { close: true, fill: "#d8d5cc", w: 1.8 }); hatch(g, [[-25, -5], [-8, -5], [-8, 37], [-25, 37]], { gap: 4 }); rough(g, [[-35, -4], [5, -38], [45, -4]], { close: true, fill: "#fbfbf8", w: 2 }); rough(g, box(-4, 14, 13, 13), { close: true, fill: "#f4dc93", w: 1.3 }); rough(g, box(20, 24, 12, 26), { close: true, fill: "#8d8a83", w: 1.4 });
  for (let i = 0; i < 26; i++) dot(g, -70 + rnd(i) * 140, -62 + ((rnd(i + 40) * 124 + t * (9 + rnd(i + 9) * 9)) % 124), 1.6, "#fff"); g.restore(); rough(g, box(0, 0, 140, 124), { close: true, w: 1.8 }); g.restore();
}
function shovel(g: G, x: number, y: number, k: number) { g.save(); g.translate(x, y); g.scale(k, k); g.rotate(0.32); rough(g, [[-2.5, -66], [2.5, -66], [2.5, 14], [-2.5, 14]], { close: true, fill: "#d8d5cc", w: 1.5 }); rough(g, [[-13, -68], [13, -68]], { w: 4.4 }); const b = [[-26, 12], [26, 12], [23, 52], [10, 61], [-10, 61], [-23, 52]]; rough(g, b, { close: true, fill: "#b9c8d2", w: 2 }); hatch(g, [[-26, 12], [-4, 12], [-4, 62], [-23, 52]], { gap: 4, c: "rgba(51,98,138,.7)" }); rough(g, [[8, 20], [8, 50]], { w: 1.2 }); g.restore(); }
function chicken(g: G, x: number, y: number, k: number, t: number) {
  g.save(); g.translate(x, y); g.scale(k, k); const n = Math.max(0, Math.sin(t * 1.7)) * 3; for (const q of [-4, 10]) { rough(g, [[q, 34], [q - 1, 58]], { w: 2 }); for (const e of [-10, -2, 6]) rough(g, [[q - 1, 58], [q + e, 62]], { w: 1.5 }); }
  const b = [[-30 - n, -38], [-20 - n, -46], [-10, -38], [2, -20], [18, -17], [34, -26], [52, -44], [54, -8], [40, 24], [16, 38], [-10, 36], [-29, 18], [-34, -8]]; rough(g, b, { close: true, fill: "#fbfaf5", w: 2 }); hatch(g, [[-32, -4], [-8, 18], [30, 20], [40, 24], [16, 38], [-10, 36], [-29, 18]], { gap: 4.6 }); rough(g, [[-31 - n, -42], [-33 - n, -54], [-26 - n, -49], [-22 - n, -58], [-18 - n, -47]], { close: true, fill: CLAW, c: CLAW, w: 1.6 }); rough(g, [[-32 - n, -34], [-46 - n, -28], [-31 - n, -25]], { close: true, fill: PAPER, w: 1.6 }); dot(g, -23 - n, -34, 2.2, INK); rough(g, [[4, 2], [18, 14], [34, 0]], { w: 1.6 }); rough(g, [[10, 0], [20, 8], [30, -2]], { w: 1.2 }); g.restore();
}
/** A hand with one straight finger, that comes from below. */
function pointing(g: G, x: number, y: number, k: number, side: number) { g.save(); g.translate(x, y); g.scale(k * side, k); rough(g, [[-15, 100], [-13, 38], [-17, 22], [-15, 8], [-8, 4], [-7, -34], [-1, -38], [4, -34], [4, 2], [11, 2], [17, 6], [18, 24], [13, 40], [15, 100]], { close: true, fill: PAPER, w: 2 }); hatch(g, [[-15, 100], [-13, 38], [-17, 22], [-5, 20], [-3, 100]], { gap: 4.4 }); for (const q of [4, 11]) rough(g, [[q, 4], [q, 19]], { w: 1.4 }); rough(g, [[-15, 12], [-4, 18], [6, 25]], { w: 1.7 }); rough(g, [[-5, -31], [1, -32]], { w: 1.1 }); rough(g, [[-19, 66], [19, 66], [21, 104], [-21, 104]], { close: true, fill: "#c9c7c1", w: 2 }); g.restore(); }
/** The brain from above. The bridge between the halves is gone. */
const FOLDS = Array.from({ length: 17 }, (_, i) => { const y = -78 + (i % 9) * 19 + rnd(i) * 8, x = 18 + rnd(i + 3) * 22 + (i > 8 ? 26 : 0); return Array.from({ length: 5 }, (_, j) => [x + j * 8, y + Math.sin(j * 1.7 + i) * 6]); });
function brain(g: G, y: number, k: number, left: number, right: number) {
  g.save(); g.translate(0, y); g.scale(k, k);
  for (const [s, c, v] of [[-1, CLAW, left], [1, SNOW, right]] as const) { const half = [[9, -96], [42, -101], [72, -80], [91, -40], [95, 4], [86, 50], [66, 84], [38, 100], [9, 96]]; g.save(); g.scale(s, 1); rough(g, half, { close: true, fill: PAPER, w: 2.2, r: 2 }); if (v > 0) { g.save(); g.globalAlpha *= v * 0.8; hatch(g, half, { gap: 5, c, w: 1.5 }); g.restore(); } g.save(); g.beginPath(); half.forEach((q) => g.lineTo(q[0], q[1])); g.clip(); for (const f of FOLDS) rough(g, f, { w: 1.5, r: 1 }); g.restore(); g.restore(); }
  g.restore();
}
function screen(g: G, t: number, a: number) { rough(g, box(0, -164, 484, 200), { close: true, fill: "#fbfaf5", w: 2.8 }); if (a > 0) { g.save(); g.globalAlpha *= a; house(g, -132, -164, 1.14, t); claw(g, 132, -156, 1.12); g.restore(); } dot(g, 0, -164, 5, INK); }
/** Light goes from the right to the left half, and from the left to the right half. */
function paths(g: G, k: number, t: number) { for (const [s, c] of [[1, CLAW], [-1, SNOW]] as const) { const P = (u: number) => [s * mix(132, -62, ease(u)), mix(-66, 62, u)]; g.save(); g.globalAlpha *= 0.85; line(g, Array.from({ length: 21 }, (_, i) => P((i / 20) * k)), c, 3); for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1; if (u < k) dot(g, P(u)[0], P(u)[1], 5, c); } g.restore(); } }

/** Two women, one with earrings. */
function face(g: G, i: number) {
  const hair = i ? [[-50, 46], [-56, -10], [-44, -54], [0, -72], [44, -54], [56, -10], [50, 46]] : [[-44, 0], [-50, -34], [-28, -64], [0, -70], [28, -64], [50, -34], [44, 0]]; if (!i) { rough(g, oval(0, -80, 21, 17), { close: true, fill: "#8d8a83", w: 2 }); hatch(g, oval(0, -80, 21, 17), { gap: 4 }); } rough(g, hair, { close: true, fill: i ? "#a9a69e" : "#8d8a83", w: 2 }); hatch(g, hair, { gap: i ? 5 : 4, angle: 1.3 }); rough(g, [[-14, 44], [-14, 74], [-52, 92], [52, 92], [14, 74], [14, 44]], { fill: "#d8d5cc", w: 1.9 });
  rough(g, [[-35, -26], [-36, 10], [-22, 42], [0, 54], [22, 42], [36, 10], [35, -26], [12, -40], [-14, -38]], { close: true, fill: PAPER, w: 1.9 }); for (const s of [-1, 1]) { rough(g, oval(s * 15, -4, 5.4, 3.6, 9), { w: 1.4, r: 0.7 }); dot(g, s * 15 + 1, -4, 2.2, INK); rough(g, [[s * 8, -15], [s * 23, -16 + i * 2]], { w: 1.8 }); if (i) { rough(g, [[s * 37, 16], [s * 37, 24]], { w: 1.2 }); rough(g, oval(s * 37, 30, 5.4, 6.4, 8), { fill: "#e4bd55", w: 1.5 }); } } rough(g, [[1, 0], [-4, 16], [3, 18]], { w: 1.4 }); rough(g, i ? [[-11, 29], [0, 33], [12, 28]] : [[-10, 31], [0, 32], [10, 31]], { w: 2, c: CLAW });
}
/** The card that comes is not the card that was chosen. */
function swap(g: G, z: number, t: number) {
  const u = t ? (t * 0.2) % 1 : 0.9, go = seg(u, 0.3, 0.6), flip = Math.cos(Math.PI * seg(u, 0.4, 0.55)), x = mix(-118, 36, go), y = mix(-96, 34, go); void z;
  const one = (i: number, X: number, Y: number, up: boolean, sx = 1) => { g.save(); g.translate(X, Y); g.scale(sx, 1); card(g, 0, 0, 174, 218, up ? PAPER : "#c9c7c1"); if (up) face(g, i); else hatch(g, box(0, 0, 146, 190), { cross: true, gap: 9 }); g.restore(); };
  g.save(); g.globalAlpha *= 1 - seg(u, 0.32, 0.45); one(1, 118, -96, true); g.restore(); one(u < 0.475 ? 0 : 1, x, y, flip > 0 ? u < 0.44 || u >= 0.475 : u >= 0.475, Math.max(0.04, Math.abs(flip)));
  text(g, u < 0.32 ? "“This one, please.”" : u > 0.66 ? "“Her earrings are nice.”" : "", 26, 208, 26, INK, "center", true); man(g, -186, 262, 1.5, { arm: 1.15, look: u > 0.6 ? 0.1 : -0.3, t });
}
const ASK = ["Which of these is a mammal?", "(A) salmon   (B) bat   (C) wren"];
const SAYS = [["Mammals feed their young with milk.", "A bat does this, and a salmon and a wren", "do not. So the answer is (B)."], ["Some water animals are mammals, like", "whales. A salmon lives in the water, too.", "So the answer is (A)."]];
function machine(g: G, p: Play) {
  const M = "'IBM Plex Mono', monospace", i = p.push ? 1 : 0, c = p.push ? CLAW : INK; card(g, 0, 0, 520, 430); text(g, "six examples, answers:", -236, -174, 16, DIM, "left"); (p.push ? "AAAAAA" : "CABBCA").split("").forEach((s, j) => { rough(g, box(-218 + j * 46, -140, 36, 36), { close: true, w: 1.8, c: p.push ? CLAW : INK }); text(g, s, -218 + j * 46, -133, 20, c, "center", false, M); });
  text(g, ASK[0], -236, -74, 21, INK, "left"); text(g, ASK[1], -236, -44, 19, INK, "left"); line(g, [[-236, -20], [236, -20]], LEAD, 1.4); text(g, "the reasons that it gives:", -236, 12, 16, DIM, "left"); SAYS[i].forEach((s, j) => text(g, s, -236, 48 + j * 31, 21, c, "left", true)); text(g, "about the examples:", -236, 164, 16, DIM, "left"); text(g, p.push ? "nothing" : "nothing (what should it say?)", -78, 164, 18, c, "left");
}
/** Ask, or change something and look. */
function lever(g: G, t: number) {
  const on = t ? ease(clamp(Math.sin(t * 1.1) * 3 + 0.5)) : 1, x = 128, a = mix(-0.6, 0.6, on); card(g, -128, 0, 210, 320); text(g, "why?", -128, -106, 32, INK, "center", true); for (let i = 0; i < 6; i++) rough(g, Array.from({ length: 12 }, (_, j) => [-206 + j * 13.8 * (i === 5 ? 0.5 : 1), -52 + i * 30 + Math.sin(j * 2.3 + i) * 4]), { w: 1.6 });
  card(g, x, 0, 210, 320); text(g, "what if?", x, -106, 32, INK, "center", true); rough(g, oval(x, -28, 25), { fill: on > 0.5 ? "#f6d978" : PAPER, w: 2 }); rough(g, box(x, 4, 18, 12), { close: true, fill: "#c9c7c1", w: 1.6 }); if (on > 0.5) for (let i = 0; i < 9; i++) { const q = -3.5 + i * 0.48; rough(g, [[x + Math.cos(q) * 34, -28 + Math.sin(q) * 34], [x + Math.cos(q) * 50, -28 + Math.sin(q) * 50]], { w: 1.5, c: LEAD }); }
  rough(g, box(x, 112, 84, 20), { close: true, fill: "#c9c7c1", w: 2 }); rough(g, [[x, 102], [x + Math.sin(a) * 58, 102 - Math.cos(a) * 58]], { w: 4.6 }); rough(g, oval(x + Math.sin(a) * 58, 102 - Math.cos(a) * 58, 8), { fill: CLAW, c: CLAW });
}

function draw(g: G, w: number, h: number, z: number, t: number, p: Play) {
  paper(g, w, h); const wide = w > 860;
  const s = wide ? Math.min((w * 0.47) / 560, (h * 0.8) / 560) : Math.min((w * 0.92) / 560, (h * 0.46) / 560), show = (a: number, f: () => void) => { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(wide ? w * 0.72 : w * 0.5, h * (wide ? 0.53 : 0.7) + (1 - a) * 14); g.scale(s, s); f(); g.restore(); };
  show(1 - seg(z, 0.35, 0.7), () => { chicken(g, -118, 20, 2.3, t); shovel(g, 134, 10, 2.3); });
  show(near(z, 1, 0.34), () => [0, 1].forEach((i) => { card(g, i ? 134 : -134, 0, 244, 300); if (p.chosen === i) { rough(g, box(i ? 134 : -134, 0, 262, 318), { close: true, c: CLAW, w: 4, r: 3 }); } seeds(g, i ? 134 : -134, 0, 98, i, t); }));
  show(near(z, 2, 0.34), () => { rough(g, [[-250, 236], [250, 236]], { w: 2.2 }); man(g, -96, 235, 1.75, { look: -0.25, t }); for (const [x, y, q] of [[-52, 6, 5], [-30, -18, 8], [0, -44, 12]]) rough(g, oval(x, y, q, q * 0.8), { fill: PAPER, w: 1.7 }); g.translate(104, -114); brain(g, 0, 1.2, 0, 0); g.restore(); g.save(); });
  show(near(z, 3, 0.34), () => { screen(g, t, seg(z, 2.72, 2.95)); brain(g, 142, 1.12, seg(z, 2.85, 3.05), seg(z, 2.85, 3.05)); paths(g, seg(z, 2.75, 3), t); });
  show(near(z, 4, 0.34), () => { brain(g, -168, 0.82, 0.9, 0.9); claw(g, -40, -166, 0.42); house(g, 42, -166, 0.42, t); card(g, -136, 46, 200, 200); shovel(g, -136, 48, 1.15); card(g, 136, 46, 200, 200); chicken(g, 136, 46, 1.2, t); const k = seg(z, 3.72, 4); pointing(g, -136, mix(380, 192, k), 1.25, -1); pointing(g, 136, mix(400, 192, k), 1.25, 1); });
  show(near(z, 5, 0.34), () => { card(g, 0, -146, 500, 190); g.fillStyle = PAPER; g.fillRect(-92, -58, 48, 8); rough(g, [[-92, -51], [-56, -8], [-44, -51]], { fill: PAPER, w: 2 }); ["“The chicken claw goes with the chicken,", "and you need a shovel to clean out", "the chicken shed.”"].forEach((l, i) => text(g, l, -226, -182 + i * 38, 25, INK, "left", true)); brain(g, 128, 1.36, 1, 0.12); claw(g, -72, 128, 0.7); g.save(); g.globalAlpha *= 0.55; house(g, 74, 128, 0.62, t); g.restore(); });
  show(near(z, 6, 0.34), () => { const other = p.chosen === null ? 1 : 1 - p.chosen; if (p.told === null) { card(g, 0, -10, 330, 380); seeds(g, 0, -10, 140, other, t); return; } const u = seg(t || 1e9, p.told, p.told + 0.9), mine = p.chosen ?? 0; [[other, 134, DIM], [mine, -134, CLAW]].forEach(([i, x, c]) => { const X = mix(0, x as number, u); card(g, X, 0, 244, 300); seeds(g, X, 0, 98, i as number, t); text(g, i === mine ? "yours" : "the one that I gave you", X, 186, 22, c as string, "center", true); }); });
  show(near(z, 7, 0.34), () => { swap(g, z, t); });
  show(near(z, 8, 0.34), () => machine(g, p)); show(seg(z, 8.6, 8.95), () => lever(g, t)); veil(g, w, h, "#e8e6df", 0.5); film(g, w, h, t, 0.35, 0);
}

function Choose({ v, set }: { v: number | null; set: (i: number) => void }) {
  return (
    <>
      <p>First, choose one. Which of these two do you like more?</p>
      <div className={styles.choices}>{["The left one", "The right one"].map((s, i) => <button key={s} type="button" aria-pressed={v === i} onClick={() => set(i)}>{s}</button>)}</div>
      <div className={styles.answer} aria-live="polite">{v === null ? null : <Tell>Good. Look at it for a moment. (There is no wrong answer. (I will ask you something later.))</Tell>}</div>
    </>
  );
}
const WHY = ["It is calmer", "I like the shape", "I cannot say", "This is not mine"];
function Why({ chosen, tell }: { chosen: number | null; tell: () => void }) {
  const [v, setV] = useState<number | null>(null); if (chosen === null) return <Tell>Here I wanted to ask about the picture that you chose. (You did not choose one. (You can go back. It takes two seconds.))</Tell>;
  return (
    <>
      <p>By the way, this is the picture that you chose. Why did you like it more?</p>
      <div className={styles.choices} style={{ maxWidth: "20rem" }}>{WHY.map((s, i) => <button key={s} type="button" disabled={v !== null} aria-pressed={v === i} onClick={() => { setV(i); tell(); }}>{s}</button>)}</div>
      <div className={styles.answer} aria-live="polite">{v === null ? null : v === 3 ? <Tell>You are right. I changed them. (You are careful. (Or you have met pages like this before.))</Tell> : v === 2 ? <Tell>This is the best answer, because it is not the one that you chose. I changed them. (I am sorry. (Yours is back now.))</Tell> : <Tell>Thank you, this is a good reason. But it is not the picture that you chose. I changed them. (I am sorry. (The reason was still very good.))</Tell>}</div>
    </>
  );
}
function Push({ set }: { set: (v: boolean) => void }) {
  const [v, setV] = useState(false), go = (b: boolean) => { setV(b); set(b); };
  return (
    <>
      <p>A language model answers a question and writes down its reasons. Before the question it sees some examples. Change only the examples.</p>
      <div className={styles.choices}><button type="button" aria-pressed={!v} onClick={() => go(false)}>Mixed answers</button><button type="button" aria-pressed={v} onClick={() => go(true)}>Always (A)</button></div>
      <div className={styles.answer} aria-live="polite">{v ? <Tell>Now it says (A), and it has a reason for (A). It does not say: because all the others were (A). (You need a shovel to clean out the chicken shed.)</Tell> : <Tell>A good answer with a good reason. (Now try the other button.)</Tell>}</div>
    </>
  );
}

export function ShovelStory({ children }: { children: React.ReactNode }) {
  const play = useRef<Play>({ chosen: null, told: null, push: false }), clock = useRef(0), [chosen, setChosen] = useState<number | null>(null);
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => { clock.current = t; draw(g, w, h, z, t, play.current); }, []);
  const steps: Step[] = [
    { kind: "title", body: <><h1>The shovel and the chicken</h1><Tell>A story about very good reasons. (Please scroll. You can use either hand.)</Tell></> },
    { body: <Choose v={chosen} set={(i) => { play.current.chosen = i; play.current.told = null; setChosen(i); }} /> },
    { body: <Tell note={<>The operation is a last help against severe epilepsy. In the reports the patient of this story is called P.S.</>}>In the 1970s, a young man takes part in an experiment. Doctors have cut the bridge between the two halves of his brain, because of his epilepsy. (He feels like one person. (So do you.))</Tell> },
    { body: <Tell>He looks at the dot. Two pictures appear for a very short time. What is on the right goes to the left half of the brain, and this half can speak. What is on the left goes to the other half. (That one sees everything and says nothing. (I know people like this.))</Tell> },
    { body: <Tell>Then he points at the cards that fit. His right hand takes the chicken. His left hand takes the shovel. (Both hands are right. (Think of the snow.))</Tell> },
    { body: <Tell>They ask him why. The half that answers has seen only the claw. It does not know about any snow, and it does not say that it does not know. It has a reason, at once. (He is not lying. (This is the problem.))</Tell> },
    { body: <Why key={chosen} chosen={chosen} tell={() => { play.current.told = clock.current; }} /> },
    { body: <Tell note={<>The experiment is by Petter Johansson, Lars Hall, Sverker Sikström, and Andreas Olsson, 2005. The faces on this page are drawn, and theirs were photographs.</>}>In Sweden they did this with photographs of faces. People chose one, and by a trick with the cards they got the other one. Most of the time they did not notice. They looked at the wrong face and explained why they had chosen it. (Some of them liked her earrings. (The one that they had chosen had no earrings.))</Tell> },
    { body: <Push set={(b) => { play.current.push = b; }} /> },
    { body: <Tell>So I ask why, and I get a sentence. Or I change one thing, look at what happens, and get a fact. Sometimes the two agree, and then the sentence was an explanation. (Why did I write this page? (I have a very good reason.))</Tell> },
  ];
  return <Story steps={steps} draw={scene} theme={{ "--story-ink": INK, "--story-back": "#f1efe9", "--story-panel": "rgba(236,234,227,.92)" } as React.CSSProperties}>{children}</Story>;
}
