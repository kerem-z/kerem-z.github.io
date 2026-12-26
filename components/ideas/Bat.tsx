"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { clamp, film, mix, near, rnd, seg, veil, type G } from "../story/art";
import { hatch, LEAD, man, oval, paper, PENCIL, rough, write } from "../story/sketch";
import { cinema, ring } from "../story/extra";
import { face } from "../story/faces";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";

/** calls: the times of the last calls of the bat. */
type Play = { calls: number[] };
const PALE = "#d4d2cb", CHALK = "#e9e7e0", NIGHT = "#19191b", FUR = "#6d6c70", WING = "#8d8c90";

/** A bat in flight, seen from the front. The span is about 150. flap: phase of the wings. */
function bat(g: G, x: number, y: number, k: number, o: { flap?: number; tilt?: number; mouth?: number; chalk?: boolean } = {}) {
  const { flap = 0, tilt = 0, mouth = 0, chalk = false } = o, c = chalk ? CHALK : PENCIL, u = Math.sin(flap) * 24; g.save(); g.translate(x, y); g.rotate(tilt); g.scale(k, k);
  for (const s of [-1, 1]) {
    const q = [[s * 7, -8], [s * 25, -24 - u * 0.5], [s * 48, -28 - u], [s * 78, -4 - u * 1.1], [s * 62, 0 - u * 0.75], [s * 54, 15 - u * 0.6], [s * 40, 7 - u * 0.35], [s * 28, 20 - u * 0.2], [s * 17, 12], [s * 8, 18]];
    rough(g, q, { close: true, fill: chalk ? "#2c2c2f" : WING, c, w: 1.7 }); hatch(g, q, { gap: 4.4, angle: s * 1.1, w: 0.8, c: chalk ? "rgba(233,231,224,.3)" : LEAD });
    for (const f of [[62, 0 - u * 0.75], [40, 7 - u * 0.35]]) rough(g, [[s * 48, -28 - u], [s * f[0], f[1]]], { w: 1.2, c });
    rough(g, [[s * 3, -20], [s * 13, -38], [s * 12, -17]], { close: true, fill: chalk ? "#2c2c2f" : WING, c, w: 1.5 }); rough(g, [[s * 7, -21], [s * 11, -31]], { w: 0.9, c, twice: false });
  }
  const body = oval(0, 2, 10, 18, 12); rough(g, body, { close: true, fill: FUR, c, w: 1.6 }); hatch(g, body, { gap: 2.7, angle: 1.4, w: 1.1, c: "rgba(25,25,28,.6)" }); rough(g, oval(0, -16, 11, 9.5, 11), { close: true, fill: "#a5a4a6", c, w: 1.6 });
  g.fillStyle = "#1a1a1c"; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 4.6, -18, 1.5, 0, 7); g.fill(); } rough(g, [[-2, -14], [0, -12.6], [2, -14]], { w: 1.2, r: 0.4, c: PENCIL }); g.beginPath(); g.ellipse(0, -10.2, 2.6, 0.8 + mouth * 3, 0, 0, 7); g.fill(); g.restore();
}
/** A bat that sleeps, or thinks. It hangs from (x, y). */
function hanging(g: G, x: number, y: number, k: number, t: number, awake = true) {
  g.save(); g.translate(x, y); g.scale(k, k); g.rotate(Math.sin(t * 0.9) * 0.05); for (const s of [-1, 1]) rough(g, [[s * 5, 0], [s * 4, 14]], { w: 2 });
  const body = [[-8, 12], [8, 12], [16, 34], [13, 58], [0, 68], [-13, 58], [-16, 34]]; rough(g, body, { close: true, fill: WING, w: 1.9 }); hatch(g, body, { gap: 3.6, angle: 1.35 }); rough(g, [[-3, 14], [5, 40], [0, 66]], { w: 1.4 }); rough(g, [[9, 14], [-2, 42], [-7, 62]], { w: 1.1 });
  for (const s of [-1, 1]) rough(g, [[s * 3, 82], [s * 12, 99], [s * 12, 78]], { close: true, fill: WING, w: 1.5 }); rough(g, oval(0, 75, 11, 10, 11), { close: true, fill: "#b4b3b4", w: 1.7 });
  const shut = !awake || (t > 0 && t % 4.7 < 0.2); for (const s of [-1, 1]) if (shut) rough(g, [[s * 2.5, 77], [s * 7, 77]], { w: 1.3, r: 0.4 }); else { g.fillStyle = PENCIL; g.beginPath(); g.arc(s * 4.7, 77, 1.7, 0, 7); g.fill(); } rough(g, [[-2, 72.6], [0, 71], [2, 72.6]], { w: 1.1, r: 0.4 }); g.restore();
}
function moth(g: G, x: number, y: number, k: number, t: number, fold = 0, c = PENCIL, fill = PALE) {
  const f = mix(Math.abs(Math.sin(t * 17)), 0.1, fold); g.save(); g.translate(x, y); g.scale(k, k); for (const s of [-1, 1]) { rough(g, [[0, -3], [s * (6 + 15 * f), -13], [s * (5 + 17 * f), 2], [0, 5]], { close: true, fill, c, w: 1.4, r: 0.8 }); rough(g, [[s, -7], [s * 7, -17]], { w: 0.9, c, r: 0.6, twice: false }); } rough(g, [[0, -7], [0, 9]], { w: 3.4, c, r: 0.5 }); g.restore();
}
const ground = (g: G, y: number, a = -290, b = 290) => rough(g, [[a, y], [b, y]], { w: 2.3 });

/** The tree on the hill. */
function tree(g: G, t: number) {
  const hill = [[-330, 236], [-190, 196], [-20, 176], [150, 184], [330, 214], [330, 420], [-330, 420]]; rough(g, hill, { close: true, fill: "#a9a8a6", w: 2 }); hatch(g, hill, { gap: 7, angle: -0.18 });
  const trunk = [[104, 188], [128, 120], [116, 30], [84, -52], [106, -62], [134, -8], [146, -88], [166, -86], [166, -10], [206, -74], [220, -62], [186, 34], [186, 120], [226, 196], [160, 180]]; rough(g, trunk, { close: true, fill: "#bdbbb6", w: 2.4 }); for (let i = 0; i < 9; i++) rough(g, [[118 + (i % 3) * 5, 162 - i * 21], [150, 170 - i * 21 + (i % 2) * 6], [182 - (i % 3) * 4, 158 - i * 20]], { w: 1.2 });
  rough(g, [[96, -50], [30, -92], [-66, -98], [-128, -82]], { w: 8, c: "#6e6d70" }); rough(g, [[96, -50], [30, -92], [-66, -98], [-128, -82]], { w: 1.4 });
  for (let i = 0; i < 26; i++) { const a = i / 26, x = mix(-160, 300, (a * 7.3) % 1), y = -128 - rnd(i) * 128 - 34 * Math.sin((x + 160) / 146), r = 34 + rnd(i + 40) * 25, q = Array.from({ length: 13 }, (_, j) => { const b = (j / 12) * 6.283, e = r * (0.82 + 0.26 * rnd(i * 13 + (j % 12))); return [x + Math.cos(b) * e + Math.sin(t * 0.7 + i) * 1.6, y + Math.sin(b) * e * 0.72]; }); rough(g, q, { close: true, fill: ["#8b8a8c", "#a09fa0", "#b6b5b3"][i % 3], w: 1.3, twice: false }); hatch(g, q, { gap: 5, angle: -0.9 + (i % 3) * 0.3, w: 0.9 }); }
  rough(g, oval(-226, -176, 34, 34, 22), { close: true, fill: "#f7f5ee", w: 1.7 }); hanging(g, -72, -96, 1.12, t); man(g, 34, 180, 1.32, { sit: true, look: -0.55, arm: 0.5, t });
}
/** A room at night. It flies around the lamp and around the man, and it touches nothing. */
function visit(g: G, t: number) {
  ground(g, 214); rough(g, [[-40, -260], [-40, -128]], { w: 1.4 }); rough(g, [[-74, -100], [-54, -128], [-26, -128], [-6, -100]], { close: true, fill: PALE, w: 2 }); const L = [[-68, -98], [-12, -98], [96, 212], [-176, 212]]; g.save(); g.globalAlpha *= 0.5; g.fillStyle = "#fbfaf5"; g.beginPath(); L.forEach((p) => g.lineTo(p[0], p[1])); g.fill(); g.restore();
  const u = t * 1.25, x = Math.sin(u) * 208 - 18, y = Math.sin(u * 2) * 66 - 34, front = Math.cos(u) > 0; g.save(); g.setLineDash([3, 9]); g.strokeStyle = LEAD; g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i <= 70; i++) { const q = u - i * 0.045; g.lineTo(Math.sin(q) * 208 - 18, Math.sin(q * 2) * 66 - 34); } g.stroke(); g.restore();
  const it = () => bat(g, x, y, front ? 0.88 : 0.62, { flap: t * 15, tilt: Math.cos(u) * 0.25, mouth: Math.sin(t * 19) > 0.4 ? 1 : 0 }); if (!front) it(); man(g, -58, 213, 1.55, { look: clamp((y - 40) / 160, -0.7, 0.2), face: x > -58 ? 1 : -1, arm: 0.35, t });
  rough(g, [[108, 118], [246, 118], [246, 128], [108, 128]], { close: true, fill: PALE, w: 1.9 }); for (const q of [122, 232]) rough(g, [[q, 128], [q, 213]], { w: 3 }); rough(g, [[158, 96], [184, 96], [181, 117], [161, 117]], { close: true, fill: "#f3f1ea", w: 1.7 }); rough(g, oval(188, 105, 6, 6, 8), { w: 1.5 }); if (front) it();
}
/** The question, on paper. */
function question(g: G, t: number) {
  const q = [[-150, -214], [146, -222], [158, 196], [-142, 206]]; g.save(); g.translate(-128, 34); g.scale(0.8, 0.8); g.rotate(-0.05); rough(g, [[-138, -202], [160, -208], [170, 208], [-130, 218]], { close: true, fill: "#8f8e8e", w: 1.2 }); rough(g, q, { close: true, fill: "#f4f2eb", w: 2.2 }); write(g, "The Philosophical Review", 2, -182, 15); write(g, "October 1974", 2, -162, 13); write(g, "What is it like", 4, -108, 31); write(g, "to be a bat?", 4, -70, 31); write(g, "Thomas Nagel", 4, -36, 17);
  for (let i = 0; i < 11; i++) rough(g, [[-112, 2 + i * 16.5], [118 - (i % 4 === 3 ? 96 : rnd(i) * 14), 0 + i * 16.5]], { w: 1.1, c: LEAD, twice: false }); g.restore(); face(g, "nagel", 128, 214, 340); rough(g, [[-40, 214], [290, 214]], { w: 2.2 }); moth(g, 78 + Math.sin(t * 1.7) * 22, -150 + Math.cos(t * 2.3) * 18, 1.1, t); bat(g, -128, -196 + Math.sin(t * 2) * 9, 0.8, { flap: t * 12, tilt: 0.25 });
}
/** He tries it. */
function tries(g: G, t: number) {
  rough(g, [[-260, -196], [260, -204], [260, -180], [-260, -172]], { close: true, fill: "#aaa9a6", w: 2.2 }); hatch(g, [[-260, -196], [260, -204], [260, -180], [-260, -172]], { gap: 6, angle: 0.06 }); const s = Math.sin(t * 1.1) * 0.06;
  g.save(); g.translate(-52, -176); g.rotate(Math.PI + s); man(g, 0, 0, 1.75, { arm: 0.75 + Math.sin(t * 5) * 0.25, far: -0.9 - Math.sin(t * 5) * 0.25, look: 0.2, t }); g.restore(); hanging(g, 142, -180, 1.5, t); moth(g, 34 + Math.sin(t * 1.9) * 12, 128 + Math.cos(t * 2.6) * 10, 1.2, t);
  rough(g, [[-104, 214], [-96, 196], [-70, 193], [-60, 214]], { close: true, fill: PALE, w: 1.6 }); ground(g, 214); rough(g, [[-20, 213], [-14, 201], [6, 203], [8, 213]], { close: true, fill: "#77767a", w: 1.6 });
}
/** What a book can say: one call, and what comes back. */
function facts(g: G, z: number, t: number) {
  const q = [[-262, -212], [262, -218], [266, 196], [-258, 204]]; rough(g, q, { close: true, fill: "#f2f0e9", w: 2.2 }); rough(g, [[2, -214], [4, 200]], { w: 1.4 }); hatch(g, [[2, -214], [26, -214], [28, 200], [4, 200]], { gap: 5, angle: 1.5, w: 0.8 });
  rough(g, [[-226, -150], [-226, 40], [-24, 40]], { w: 1.7 }); write(g, "pitch", -222, -164, 15, PENCIL, "left"); write(g, "time", -30, 62, 15, PENCIL, "right"); const k = t ? (t * 0.4) % 1 : 0.8; const sweep = (x: number, a: number, w: number) => { g.save(); g.globalAlpha *= a; for (let i = 0; i < 3; i++) rough(g, [[x + i * 2.4, -138 + i * 3], [x + 9 + i * 2, -72], [x + 34, 14]], { w }); g.restore(); }; sweep(-206, clamp(k * 8), 3); sweep(-104, 0.55 * clamp((k - 0.5) * 8), 1.8); write(g, "call", -186, 32, 15); write(g, "echo", -82, 32, 15);
  write(g, "a wall, one meter away:", -126, 108, 17); write(g, "the echo is back", -126, 132, 17); write(g, "after 6 thousandths", -126, 156, 17); write(g, "of a second", -126, 180, 17);
  bat(g, 78, -96, 0.76, { flap: t * 10, tilt: 0.12, mouth: 1 }); moth(g, 212, -40, 1.2, t); const r = k * 190; for (let i = 0; i < 4; i++) { const a = r - i * 11; if (a > 8 && a < 150) rough(g, oval(84, -96, a, a, 12, 0.05, 0.75), { w: 1.4, c: LEAD, twice: false }); if (r > 140 && r - 140 - i * 9 > 5) rough(g, oval(212, -40, r - 140 - i * 9, r - 140 - i * 9, 9, 3.1, 4.1), { w: 1, c: LEAD, twice: false }); }
  ["how fast  ✓", "how far  ✓", "how large  ✓", "how it feels"].forEach((s, i) => write(g, s, 146, 60 + i * 32, 21)); void z;
}

/* The dark. Every line knows how far it is from the bat, and it shows itself when the sound comes back from there. */
const EAR = [-26, 30], FAST = 330;
type Line = { p: number[][]; w: number };
const WORLD: Line[] = (() => {
  const o: Line[] = [], add = (p: number[][], w = 2) => { for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 26)); for (let j = 0; j < n; j++) o.push({ p: [[mix(a[0], b[0], j / n), mix(a[1], b[1], j / n)], [mix(a[0], b[0], (j + 1) / n), mix(a[1], b[1], (j + 1) / n)]], w }); } };
  add([[-600, 236], [600, 236]], 2.4); add([[-330, -270], [-330, 236]], 2); add([[-330, -270], [330, -270], [330, 236]], 2); add([[-330, -120], [-120, -270]], 5); add([[330, -120], [140, -270]], 5);
  add([[120, 118], [272, 118], [272, 130], [120, 130], [120, 118]]); add([[136, 130], [136, 236]], 3); add([[256, 130], [256, 236]], 3); add([[176, 94], [204, 94], [200, 117], [180, 117], [176, 94]]); add(oval(209, 104, 7, 7, 8), 1.6);
  add([[60, -270], [60, -176], [30, -146], [90, -146], [60, -176]]); add([[-300, 60], [-222, 60]]); add([[-300, -30], [-222, -30]]); add([[-300, -110], [-300, 236]], 2.4); add([[-222, -110], [-222, 236]], 2.4); for (let i = 0; i < 7; i++) { add([[-292 + i * 10, 60], [-292 + i * 10, 24 + (i % 3) * 6]], 2.6); if (i < 5) add([[-292 + i * 12, -30], [-292 + i * 12, -72 + (i % 2) * 9]], 2.6); }
  // the old man, sitting on the floor
  add([[34, 236], [30, 190], [22, 154], [46, 140], [62, 160], [70, 204], [112, 190], [128, 232], [146, 232]], 2.4); add([[28, 142], [18, 118], [22, 88], [34, 72], [46, 86], [58, 92], [62, 108], [72, 116], [62, 122], [62, 138], [44, 142]], 2.2); add([[24, 92], [20, 68], [38, 56], [58, 74]], 1.6); add([[56, 160], [84, 178], [104, 172]], 2.2);
  return o;
})();
const flying = (t: number) => [176 + Math.sin(t * 1.1) * 70, -52 + Math.sin(t * 1.9) * 46];
function dark(g: G, t: number, p: Play, a: number) {
  const calls = t ? p.calls.filter((c) => t - c < 6) : [t - 0.95], glow = (d: number, late = 0) => { let v = 0; for (const c of calls) { const s = t - c - d / FAST - late; if (s > 0) v = Math.max(v, Math.min(1, s * 14) * Math.exp(-s * 1.05)); } return v; }; if (!t) for (const l of WORLD) rough(g, l.p, { w: l.w, c: "rgba(233,231,224,.7)", r: 1 });
  else for (const l of WORLD) { const d = Math.hypot((l.p[0][0] + l.p[1][0]) / 2 - EAR[0], (l.p[0][1] + l.p[1][1]) / 2 - EAR[1]), v = glow(d); if (v > 0.015) { g.save(); g.globalAlpha *= v * clamp(1.25 - d / 900); rough(g, l.p, { w: l.w, c: CHALK, r: 1 }); g.restore(); } }
  const m = flying(t), v = t ? glow(Math.hypot(m[0] - EAR[0], m[1] - EAR[1])) : 1; if (v > 0.015) { g.save(); g.globalAlpha *= v; moth(g, m[0], m[1], 1.3, t, 0, CHALK, "#3a3a3d"); g.restore(); }
  for (const c of calls) { const r = (t - c) * FAST; if (r > 4 && r < 640 && t) { g.save(); g.globalAlpha *= 0.34 * (1 - r / 640) * a; g.strokeStyle = CHALK; g.lineWidth = 1.3; g.setLineDash([2, 7]); g.beginPath(); g.arc(EAR[0], EAR[1], r, 0, 7); g.stroke(); g.restore(); } }
  const last = calls.length ? t - calls[calls.length - 1] : 9; g.save(); g.globalAlpha *= 0.3 + 0.7 * Math.exp(-Math.max(0, last) * 1.2); bat(g, EAR[0], EAR[1], 0.62, { flap: t * 11, chalk: true, mouth: last < 0.2 ? 1 : 0 }); g.restore();
}
/** The same moment, from the other side: the moth listens. */
function fall(g: G, z: number, t: number) {
  const u = t ? (t * 0.3) % 1 : 0.6, drop = seg(u, 0.42, 0.85), x = mix(-196, 250, u), y = -110 + Math.sin(u * 6) * 14; for (let i = 0; i < 4; i++) { const r = 34 + ((u * 620 + i * 34) % 136); if (u < 0.5) rough(g, oval(x, y, r, r, 10, -0.45, 0.75), { w: 1.3, c: LEAD, twice: false }); } moth(g, 66 + drop * 14, -52 + drop * 236 - (drop < 0.02 ? Math.sin(t * 5) * 6 : 0), 1.9, t, drop > 0 ? 1 : 0); g.save(); g.setLineDash([2, 8]); g.strokeStyle = LEAD; g.lineWidth = 1.5; g.beginPath(); g.moveTo(66, -52); g.lineTo(66 + drop * 14, -52 + drop * 222); g.stroke(); g.restore(); bat(g, x, y, 1.15, { flap: t * 14, tilt: 0.16, mouth: 1 });
  ground(g, 214); for (let i = 0; i < 46; i++) { const gx = -280 + i * 12.4, h = 12 + rnd(i) * 30; rough(g, [[gx, 214], [gx + Math.sin(t + i) * 2 + 3, 214 - h]], { w: 1.5, twice: false }); } void z;
}
/** Somebody who clicks with the tongue, and hears the door. */
function cane(g: G, t: number) {
  ground(g, 214); rough(g, [[118, 214], [118, -72], [226, -72], [226, 214]], { fill: "#8a898b", w: 2.4 }); rough(g, [[118, 214], [118, -72], [144, -58], [144, 214]], { close: true, fill: PALE, w: 1.7 }); const x = -104 + Math.sin(t * 0.5) * 8, k = t ? (t * 0.8) % 1 : 0.6; man(g, x, 213, 1.62, { arm: 0.85, look: 0, walk: t * 2, amp: 0.18, t: 0.2 }); rough(g, [[x + 62, 118], [x + 126, 212]], { w: 2.8 }); for (let i = 0; i < 3; i++) { const r = 20 + k * 150 - i * 13; if (r > 16) { g.save(); g.globalAlpha *= 1 - k; rough(g, oval(x + 42, 36, r, r, 10, -0.6, 0.6), { w: 1.5, twice: false }); g.restore(); } }
}
/** The last picture stands on its head. */
function other(g: G, z: number, t: number) {
  const a = Math.PI * seg(z, 8.66, 8.93); g.rotate(a); rough(g, [[-270, -204], [270, -204]], { w: 7, c: "#77767a" }); rough(g, [[-270, -204], [270, -204]], { w: 1.4 }); hanging(g, -84, -200, 2.1, t); ground(g, 212); man(g, 150, 211, 1.65, { face: -1, look: -0.35, arm: 0.3, t });
  g.save(); g.translate(-118, 96); if (a > 1.57) g.rotate(Math.PI); g.globalAlpha *= Math.abs(Math.cos(a)); rough(g, oval(0, 0, 146, 38, 22), { close: true, fill: "#f4f2eb", w: 1.7 }); write(g, "what is it like to be a man?", 0, 6, 19); g.restore(); for (const [x, y, r] of [[-104, 42, 9], [-96, 24, 6]]) rough(g, oval(x, y, r, r * 0.8, 9), { close: true, fill: "#f4f2eb", w: 1.4 });
}

const DARK = 5;
function draw(g: G, w: number, h: number, z: number, t: number, p: Play) {
  const night = seg(z, 4.45, 4.8) * (1 - seg(z, 6.3, 6.6)); paper(g, w, h); if (night > 0) { g.save(); g.globalAlpha = night; g.fillStyle = NIGHT; g.fillRect(0, 0, w, h); g.restore(); }
  const wide = w > 860, s = wide ? Math.min((w * 0.5) / 580, (h * 0.86) / 540) : Math.min((w * 0.96) / 580, (h * 0.46) / 500), cx = wide ? w * 0.71 : w * 0.5, cy = h * (wide ? 0.54 : 0.72);
  const show = (n: number, f: () => void) => { const a = n === 0 ? 1 - seg(z, 0.35, 0.65) : near(z, n, 0.34); if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(cx, cy + (1 - a) * 16); g.scale(s, s); f(); g.restore(); };
  show(0, () => tree(g, t)); show(1, () => visit(g, t)); show(2, () => question(g, t)); show(3, () => tries(g, t)); show(4, () => facts(g, z, t));
  const d = seg(z, 4.6, 4.9) * (1 - seg(z, 6.25, 6.5)); if (d > 0) { g.save(); g.globalAlpha = d; g.translate(cx, cy); g.translate(wide ? 24 * s : 0, 0); g.scale(s * 0.84, s * 0.84); dark(g, t, p, d); g.restore(); }
  show(7, () => fall(g, z, t)); show(8, () => cane(g, t)); if (z > 8.4) { const a = seg(z, 8.4, 8.75); g.save(); g.globalAlpha = a; g.translate(cx, cy); g.scale(s, s); other(g, z, t); g.restore(); }
  if (night < 1) veil(g, w, h, "#e8e6df", 0.55 * (1 - night)); film(g, w, h, t, 0.35, 0.3 * night);
}

/** One call and its echoes. A real call is far too high and too fast for us, so this one is slow and low. */
function sound(c: AudioContext, out: AudioNode, m: number[]) {
  const chirp = (at: number, vol: number, pan: number, soft: number) => { const o = c.createOscillator(), v = c.createGain(), q = c.createStereoPanner(), f = c.createBiquadFilter(), t = c.currentTime + at; o.type = "sine"; o.frequency.setValueAtTime(5200, t); o.frequency.exponentialRampToValueAtTime(1500, t + 0.05); f.type = "lowpass"; f.frequency.value = soft; q.pan.value = pan; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + 0.004); v.gain.exponentialRampToValueAtTime(0.0004, t + 0.07); o.connect(f).connect(v).connect(q).connect(out); o.start(t); o.stop(t + 0.09); };
  chirp(0.01, 0.22, 0, 9000); for (const [x, y, k] of [[m[0], m[1], 0.5], [60, 150, 0.8], [200, 118, 0.6], [-222, 20, 0.8], [330, 0, 0.9], [-330, 0, 0.7]]) { const d = Math.hypot(x - EAR[0], y - EAR[1]); chirp(d / FAST, (0.1 * k) / (1 + d / 260), clamp((x - EAR[0]) / 300, -1, 1), 5200 - d * 6); }
}
function Call({ call }: { call: () => number[] }) {
  const [n, setN] = useState(0), audio = useRef<{ c: AudioContext; out: GainNode } | null>(null), [mute, setMute] = useState(false); useEffect(() => () => void audio.current?.c.close(), []);
  const go = () => { const m = call(); setN((v) => v + 1); if (mute) return; if (!audio.current) { const c = new AudioContext(), out = c.createGain(); out.connect(c.destination); audio.current = { c, out }; } void audio.current.c.resume(); sound(audio.current.c, audio.current.out, m); };
  return (
    <>
      <p>So let us turn off the light. You have no eyes now, only a voice. Call, and listen to what comes back.</p>
      <div className={styles.choices}><button type="button" onClick={go}>Call</button><button type="button" aria-pressed={mute} onClick={() => setMute(!mute)}>{mute ? "Sound is off" : "Sound is on"}</button></div>
      <div className={styles.answer} aria-live="polite"><Tell key={Math.min(n, 4)}>{["(It makes a small sound. Headphones are nice here.)", "Something is near you, and something is far. (Call again before it is gone.)", "A shelf. A table. A cup. (And somebody sits on the floor. (He is trying to be you.))", "One thing was here before, and now it is there. (You are hungry.)", "You are getting good at this. (A bat near its dinner calls more than a hundred times in a second. (Please do not try.))"][Math.min(n, 4)]}</Tell></div>
    </>
  );
}

export function BatStory({ children }: { children: React.ReactNode }) {
  const play = useRef<Play>({ calls: [] }), clock = useRef(0), was = useRef(false);
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => { clock.current = t; const here = z > DARK - 0.45 && z < DARK + 1.3; if (here && !was.current) play.current.calls.push(t + 0.5); was.current = here; const p = play.current; if (t && z > 5.55 && z < 6.4 && t - (p.calls.at(-1) ?? 0) > 3.4) p.calls = [...p.calls.slice(-5), t]; draw(g, w, h, z, t, play.current); }, []);
  const call = useCallback(() => { const p = play.current; p.calls = [...p.calls.slice(-5), clock.current]; return flying(clock.current); }, []);
  const steps: Step[] = [
    { kind: "title", body: <><h1>What is it like to be a bat?</h1><Tell>A story in pencil, and in the dark. (Please scroll. One of them is awake.)</Tell></> },
    { body: <Tell>An old man has a visitor. It flies around the lamp, around the cup, and around his nose, and it touches nothing. He touches the table with his knee every evening. (He has lived here for forty years. (So has the table.))</Tell> },
    { hold: true, body: <Tell>He is not afraid of it. What disturbs him is something else. There is somebody in his kitchen, and for this somebody the kitchen is also there, and it is not this kitchen. (He puts down the cup very quietly. As if that were polite.)</Tell> },
    { body: <Tell note={<>Thomas Nagel, “What Is It Like to Be a Bat?”, 1974. The page is drawn, and its small lines are not his text.</>}>He remembers a question from an old journal. If a bat has experience at all, then there is something that it is like to be this bat. So what is it like? (It is a short question. (It has been open since 1974, and it lets the cold in.))</Tell> },
    { hold: true, body: <Tell>People read this as: can you imagine it? But Thomas says that imagining is exactly the wrong tool. You take yourself, you add wings, you take away the glasses. In the end you know what it is like for you to be a strange man with wings. (There are cheaper ways to find this out. (Not many.))</Tell> },
    { body: <Tell>The old man is thorough. He hangs from the ceiling with his eyes closed and waits for a moth. After an hour he knows what it is like for an old man to hang from a ceiling. (That was not the question. (Also, the blood.))</Tell> },
    { body: <Tell note={<>Sound travels about 343 meters in a second. To a wall one meter away and back, it needs about 5.8 thousandths of a second.</>}>So he reads. The bat calls, the call comes back, and from the echo it knows how far, how large, and how fast. He understands every line in the book. He could build one. (It would work. (It would hang in the kitchen and know everything, and he would still not know if he may switch it off.))</Tell> },
    { scene: ring, body: <Tell note={<>For a call from the middle of the head, the two echo times stay the same when the moth moves around the line through the ears. The proof is under the story.</>}>He finds out what it cannot hear, too. With two ears alone, a moth above and a moth below are the same moth. There is a whole circle of moths that are one moth. (The folds of its ears repair this. (Ours have folds as well. We use them for glasses.))</Tell> },
    { hold: true, body: <Tell>This he likes. It is the first true thing that he has learned about the inside of this animal, and it is a hole. Wherever two things make no difference to the bat, its world has only one thing. So he can draw the outline of its experience from outside, as one draws a hand. (And the hand itself? (The pencil goes around it.))</Tell> },
    { ink: CHALK, body: <Call call={call} /> },
    { ink: CHALK, body: <Tell>Now be honest. You saw white lines on black paper. The bat has no paper. I translated it for you, into the thing that you already have. (Everybody who explains a bat does this. (Everybody who explains anything does this. With the bat you can see the seam.))</Tell> },
    { scene: cinema, body: <Tell note={<>Kathleen Akins, “What Is It Like to Be Boring and Myopic?”, 1993. The cinema is my picture for her objection.</>}>Then a philosopher called Kathleen asks an unfriendly question. Who told you that there is a picture? You put a small person with a screen into the bat, and then you wonder what is on the screen. Perhaps there is no film. Perhaps there are only good answers to small questions. (And who watches in the small person? (Go on. I will wait here.))</Tell> },
    { body: <Tell note={<>Many moths have ears that hear bats, and some of them fold their wings and drop. One tiger moth even answers with clicks that disturb the sonar.</>}>In the garden, a moth hears the call too. It folds its wings and falls into the grass. One sound, one moment, and two worlds: in one of them it says “there”, and in the other it says “now”. (Nobody has written a famous paper about the moth. (It has less time for interviews.))</Tell> },
    { body: <Tell note={<>Some blind people find their way with clicks of the tongue. In two of them, researchers saw activity in a part of the brain that usually works for seeing. Nagel mentions this kind of sonar in a footnote.</>}>Some people who cannot see do click with the tongue, and they hear the door before they reach it. Ask them what it is like. They say: like a door. (We wanted something more exotic. (Perhaps the bat would disappoint us in the same way.))</Tell> },
    { body: <Tell>At night the bat hangs over his bed and looks at him for a long time. He stands on his head, the poor thing, and he makes no sound at all. How does he know where the walls are? And why does he lie awake, when nobody is hunting him? (It has no idea what that is like. (And you? (You are the only one here who could say what it is like to be you. (Try it. In words.))))</Tell> },
  ];
  return <Story steps={steps} draw={scene} theme={{ "--story-ink": "#232326", "--story-back": "#f1efe9", "--story-panel": "rgba(236,234,227,.92)" } as React.CSSProperties}>{children}</Story>;
}
