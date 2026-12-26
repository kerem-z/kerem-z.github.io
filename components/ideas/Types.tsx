"use client";

import { useCallback, useRef, useState } from "react";
import { clamp, dot, ease, film, line, mix, near, rect, rnd, seg, type G } from "../story/art";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";
import { one, sorter } from "../story/extra";
import { face } from "../story/faces";
import { plate, type Plate } from "./plate";

const INK = "#efe6d6", DIM = "rgba(239,230,214,.5)", AMBER = "#e6ac4e", RED = "#e2674a", GREEN = "#8fc08a";
const SERIF = "Georgia, serif", MONO = "'IBM Plex Mono', monospace";

/** What the reader has chosen. */
type Play = { box: { at: number; from: number } | null; fit: { which: number; at: number }; proof: number };

/* ---------- the people ---------- */
type Sitter = { plate: Plate; from: number; to: number; color: string };
/** A pencil portrait instead of dots. It comes up from below. */
const drawn = (name: string): Plate => (g, x, y, w, h, a) => { g.save(); g.globalAlpha *= a; face(g, name, x + w / 2, y + h + (1 - a) * 26, h); g.restore(); };
const RUSSELL = drawn("russell"), WARM = "#efdcb8";
// from and to: the steps during which somebody is in the room. Church and Curry have no photograph that is free to use, so what
// they wrote stands for them. The student is invented, and has the sign that Lean puts before what is left to prove.
const ROOM: Sitter[] = [
  { plate: RUSSELL, from: 1, to: 2, color: WARM },
  { plate: drawn("frege"), from: 3, to: 4, color: WARM },
  { plate: RUSSELL, from: 5, to: 5, color: WARM },
  { plate: plate("sign", "λ"), from: 6, to: 7, color: "#efe0c4" },
  { plate: plate("sign", "A → B → A"), from: 8, to: 9, color: "#ecdfca" },
  { plate: drawn("debruijn"), from: 10, to: 11, color: "#e4dfd6" },
  { plate: drawn("martinlof"), from: 12, to: 13, color: "#d9dde0" },
  { plate: plate("sign", "⊢"), from: 15, to: 16, color: "#d3dce4" },
];
/** Steps on which an idea stands in front of the person. */
const IDEA = [2, 4, 5, 7, 9, 11, 13, 14, 16, 17, 18];
const YEAR: [number, number][] = [[0, 1901], [2, 1901], [3, 1902], [4, 1903], [5, 1908], [6, 1940], [7, 1940], [8, 1934], [9, 1969], [10, 1968], [11, 1975], [12, 1971], [13, 1972], [14, 1989], [15, 2013], [16, 2021], [17, 2022], [18, 2026]];
const year = (z: number) => { let i = 0; while (i + 1 < YEAR.length && YEAR[i + 1][0] <= z) i++; const a = YEAR[i], b = YEAR[Math.min(i + 1, YEAR.length - 1)]; return a === b ? a[1] : Math.round(mix(a[1], b[1], seg(z, Math.max(a[0], b[0] - 0.6), b[0] - 0.15))); };

function portrait(g: G, w: number, h: number, z: number, t: number, wide: boolean) {
  for (const p of ROOM) {
    const a = seg(z, p.from - 0.62, p.from - 0.25) * (1 - seg(z, p.to + 0.3, p.to + 0.62)); if (a <= 0) continue;
    const back = Math.max(...IDEA.filter((i) => i >= p.from && i <= p.to).map((i) => near(z, i, 0.3)), 0);
    const W = wide ? Math.min(h * 0.86, w * 0.5) : Math.min(h * 0.54, w * 0.92), H = W / 0.875, x = wide ? w * (0.67 + 0.13 * back) : w * 0.5, y = wide ? h - H * 0.985 : h * 0.95 - H;
    g.save(); g.globalAlpha = 1 - 0.76 * back; g.fillStyle = p.color; p.plate(g, x - W / 2, y, W, H, a, t); g.restore();
  }
}

const room = (z: number): [number, number, number] => { const k = seg(z, 5, 15); return [mix(0.108, 0.062, k), mix(0.094, 0.084, k), mix(0.078, 0.102, k)]; };
const css = (c: number[], a = 1) => `rgba(${c.map((v) => Math.round(v * 255)).join(",")},${a})`;

/* ---------- small things to draw with ---------- */
function text(g: G, t: string, x: number, y: number, size: number, o: { c?: string; f?: string; a?: CanvasTextAlign; i?: boolean; w?: number } = {}) { g.fillStyle = o.c ?? INK; g.textAlign = o.a ?? "center"; g.font = `${o.i ? "italic " : ""}${o.w ?? 400} ${size}px ${o.f ?? SERIF}`; g.fillText(t, x, y); }
function ring(g: G, x: number, y: number, r: number, c = INK, w = 1.8) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
function crate(g: G, x: number, y: number, s: number, c: string, open = 1) {
  // a box in a simple projection, with its front wall in glass
  const d = s * 0.3; g.lineJoin = "round"; g.strokeStyle = c; g.lineWidth = Math.max(1.3, s * 0.012);
  g.fillStyle = "rgba(239,230,214,.05)"; g.fillRect(x - s / 2, y - s, s, s); g.strokeRect(x - s / 2, y - s, s, s);
  g.beginPath(); g.moveTo(x - s / 2, y - s); g.lineTo(x - s / 2 + d, y - s - d); g.lineTo(x + s / 2 + d, y - s - d); g.lineTo(x + s / 2, y - s); g.moveTo(x + s / 2 + d, y - s - d); g.lineTo(x + s / 2 + d, y - d); g.lineTo(x + s / 2, y); g.stroke();
  if (open > 0) { g.beginPath(); g.moveTo(x - s / 2 + d, y - s - d); g.lineTo(x - s / 2 + d * 1.2, y - s - d - s * 0.4 * open); g.lineTo(x + s / 2 + d * 1.2, y - s - d - s * 0.4 * open); g.lineTo(x + s / 2 + d, y - s - d); g.stroke(); }
}

/* ---------- the ideas; each lives in a square from -260 to 260 ---------- */
/** Russell's box: whatever you say, it has to move. */
function box(g: G, t: number, p: Play) {
  crate(g, -10, 210, 270, INK);
  text(g, "all the boxes that are", -10, 238, 17, { c: DIM, i: true }); text(g, "not inside themselves", -10, 258, 17, { c: DIM, i: true });
  [[-105, 188], [-58, 196], [-84, 142]].forEach(([x, y], i) => crate(g, x, y, 34 + i * 3, DIM, 0));
  let u = 0; if (p.box) { const s = Math.max(0, t - p.box.at); const k = Math.floor(s / 1.9), f = ease(clamp((s / 1.9 - k) * 1.9)); const a = k === 0 ? p.box.from : (k + (p.box.from ? 1 : 0)) % 2 ? 0 : 1, b = 1 - a; u = k === 0 ? mix(0.5, p.box.from ? 1 : 0, f) : mix(b, a, f); if (k === 0 && f >= 1) u = p.box.from; }
  else u = 0.5 + Math.sin(t * 0.8) * 0.02;
  // from outside on the right, over the edge, into the box
  const x = mix(218, 52, u), y = mix(200, 190, u) - Math.sin(u * Math.PI) * 330; g.save(); g.translate(x, y); g.rotate(Math.sin(u * Math.PI) * -0.12); crate(g, 0, 0, 74, AMBER, 0.6); g.restore();
}
/** The second volume, and one more page. */
function volume(g: G, z: number) {
  const k = seg(z, 3.6, 3.95);
  g.save(); g.translate(-10, 20); g.rotate(-0.05);
  rect(g, -150, -190, 300, 400, "#3a2a1e", 3); rect(g, -150, -190, 22, 400, "#2a1d14", 3); g.strokeStyle = "rgba(230,172,78,.6)"; g.lineWidth = 1.4; g.strokeRect(-116, -172, 250, 364);
  text(g, "Grundgesetze", 8, -92, 30, { c: "#e6c78c" }); text(g, "der Arithmetik", 8, -56, 26, { c: "#e6c78c" }); text(g, "II", 8, 22, 40, { c: "#e6c78c" }); text(g, "1903", 8, 160, 18, { c: "#e6c78c" }); g.restore();
  g.save(); g.translate(mix(300, 108, k), mix(40, 66, k)); g.rotate(mix(0.4, 0.09, k)); g.globalAlpha *= k; rect(g, -92, -132, 190, 262, "rgba(0,0,0,.35)", 2); rect(g, -98, -138, 190, 262, "#efe5cc", 2); text(g, "Nachwort", 0, -98, 21, { c: "#2b241a", i: true });
  const n = Math.floor(seg(z, 3.85, 4.15) * 13); for (let i = 0; i < n; i++) line(g, [[-76, -70 + i * 14], [i % 5 === 4 ? 10 + rnd(i) * 40 : 68 - rnd(i) * 9, -70 + i * 14]], "rgba(43,36,26,.55)", 1.7); g.restore();
}
/** Floors: things, collections of things, collections of collections. */
function floors(g: G, z: number, t: number, up: number, o: { names: string[]; n: number; bad?: number }) {
  for (let i = 0; i < o.n; i++) {
    const a = seg(up, i * 0.8, i * 0.8 + 0.8) * clamp(1.25 - i * (o.n > 4 ? 0.17 : 0.02)); if (a <= 0) continue; const y = 210 - i * 112, s = o.n > 4 ? Math.pow(0.9, i) : 1;
    g.save(); g.globalAlpha *= a; line(g, [[-225 * s, y], [225 * s, y]], INK, 2.2); if (o.names[i]) text(g, o.names[i], -225 * s, y + 22, 16, { c: DIM, a: "left", i: !o.names[i].startsWith("Type"), f: o.names[i].startsWith("Type") ? MONO : SERIF });
    for (let j = 0; j < 5; j++) { const x = (-150 + j * 75) * s, r = 16 * s, q = y - 27 * s + Math.sin(t * 0.9 + j + i) * 2; if (i === 0) dot(g, x, q + 8, 6, AMBER); else { ring(g, x, q, r + 4, INK); if (i === 1) for (let k = 0; k <= j % 3; k++) dot(g, x - 7 + k * 7, q + (k % 2) * 5 - 2, 3.4, AMBER); else for (let k = 0; k <= j % 2; k++) { ring(g, x - 6 + k * 11, q, 6 * s, INK, 1.2); dot(g, x - 6 + k * 11, q, 2 * s, AMBER); } } }
    g.restore();
  }
  if (o.bad) { g.save(); g.globalAlpha *= o.bad; const x = 205; line(g, [[x, 70], [x + 26, 60 + Math.sin(t * 3) * 3], [x + 30, 96], [x + 8, 98]], RED, 2.4); line(g, [[x + 14, 91], [x + 6, 98], [x + 15, 104]], RED, 2.4); line(g, [[x + 9, 70], [x + 37, 100]], RED, 3); g.restore(); }
}
/** Function blocks. The shape of the hole is the type. */
const PLUG = (g: G, x: number, y: number, kind: number, out: boolean) => { g.beginPath(); if (kind) { g.moveTo(x, y - 20); g.lineTo(x + 26, y); g.lineTo(x, y + 20); } else g.arc(x, y, 20, -Math.PI / 2, Math.PI / 2); g.closePath(); if (out) g.fill(); };
function block(g: G, x: number, y: number, w: number, name: string, a: number | null, b: number, c: string) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y - 42, w, 84, 6); g.fill(); PLUG(g, x + w - 1, y, b, true); if (a !== null) { g.fillStyle = css([0.09, 0.09, 0.09]); PLUG(g, x - 1, y, a, true); } text(g, name, x + w / 2 + (a === null ? 0 : 10), y + 8, 23, { c: "#1c1814", i: true }); }
const FITS = [
  { code: "isEven 4", parts: [["4", null, 0], ["isEven", 0, 1]], ok: true },
  { code: "not (isEven 4)", parts: [["4", null, 0], ["isEven", 0, 1], ["not", 1, 1]], ok: true },
  { code: "not 4", parts: [["4", null, 0], ["not", 1, 1]], ok: false },
] as { code: string; parts: [string, number | null, number][]; ok: boolean }[];
function fits(g: G, t: number, p: Play) {
  const f = FITS[p.fit.which], s = Math.max(0, t - p.fit.at), W = f.parts.map((q) => (q[1] === null ? 74 : 132)), total = W.reduce((a, b) => a + b, 0); let x = -total / 2;
  f.parts.forEach((q, i) => { const k = ease(clamp(s * 1.3 - i * 0.55)); let gap = (1 - k) * 150; if (!f.ok && i === 1) { const u = clamp(s * 1.3 - 0.55, 0, 40); gap = k < 0.8 ? gap : 34 + 26 * Math.exp(-u * 1.4) * Math.abs(Math.cos(u * 6)); } block(g, x + gap, -30, W[i], q[0], q[1], q[2], !f.ok && i === 1 && s > 1 ? RED : q[1] === null ? AMBER : "#d8cfbd"); x += W[i]; });
  text(g, f.code, 0, 78, 25, { f: MONO }); g.fillStyle = DIM; g.globalAlpha *= 0.9; PLUG(g, -128, 160, 0, true); text(g, "a number", -96, 166, 18, { c: DIM, a: "left", i: true }); g.fillStyle = DIM; PLUG(g, 34, 160, 1, true); text(g, "yes or no", 70, 166, 18, { c: DIM, a: "left", i: true });
}
/** The same tree twice. */
function twins(g: G, z: number) {
  const k = seg(z, 8.75, 9.1);
  text(g, "a proof", -130, -196, 21, { c: DIM, i: true }); text(g, "a program", 130, -196, 21, { c: DIM, i: true });
  const side = (x: number, c: string, words: [string, string, string]) => {
    text(g, words[0], x - 58, -96, 21, { c }); text(g, words[1], x + 66, -96, 21, { c }); line(g, [[x - 108, -78], [x + 104, -78]], c, 1.7); text(g, words[2], x, -44, 23, { c });
  };
  side(-130, INK, ["A implies B", "A", "so B"]); g.save(); g.globalAlpha *= 1; side(130, AMBER, ["f : A → B", "a : A", "f a : B"]); g.restore();
  // laid on each other
  const y = 118; g.save(); g.globalAlpha *= seg(z, 8.6, 8.8); text(g, "A implies B", mix(-200, -66, k), y, 24, { c: INK }); text(g, "A → B", mix(200, -66, k), y + mix(0, 30, k), 24, { c: AMBER }); text(g, "A", mix(-60, 78, k), y, 24, { c: INK }); text(g, "a : A", mix(330, 78, k), y + mix(0, 30, k), 24, { c: AMBER }); line(g, [[-140, y + 50], [130, y + 50]], INK, 1.7); text(g, "B", -10, y + 86, 26, { c: INK }); g.restore();
}
/** Paper from the machine. */
const LINES = ["* nat     := PN          : TYPE", "* 1       := PN          : nat", "* x       := ---         : nat", "x * suc   := PN          : nat", "x * y     := ---         : nat", "y * is    := PN          : PROP", "", "  reading  Satz 1", "  reading  Satz 2", "  reading  Satz 3", "  ...", "  reading  Satz 301", "", "  no errors"];
function printer(g: G, z: number) {
  const n = seg(z, 10.5, 11.12) * LINES.length, y0 = 150; g.save(); g.beginPath(); g.rect(-260, -270, 520, y0 + 270); g.clip();
  const top = y0 - n * 27 - 20; rect(g, -205, top, 410, 900, "#ece6d2", 1); for (let i = 0; i < 22; i++) { if (i % 2) { g.fillStyle = "rgba(120,160,120,.16)"; g.fillRect(-180, top + 10 + i * 27, 360, 27); } dot(g, -193, top + 16 + i * 27, 4, "#2b2822"); dot(g, 193, top + 16 + i * 27, 4, "#2b2822"); }
  LINES.forEach((l, i) => { const c = Math.floor((n - i) * 34); if (c > 0) text(g, l.slice(0, c), -168, top + 29 + i * 27, 15.5, { c: i === LINES.length - 1 ? "#8c2f1c" : "#2b2822", a: "left", f: MONO, w: i === LINES.length - 1 ? 500 : 400 }); }); g.restore();
  rect(g, -240, y0 - 4, 480, 74, "#4a4d4b", 8); rect(g, -240, y0 - 4, 480, 14, "#2c2e2d", 4); rect(g, 150, y0 + 30, 60, 16, "#2c2e2d", 3); dot(g, 126, y0 + 38, 5, n < LINES.length ? AMBER : GREEN);
}
/** Type : Type is a snake; then it becomes floors without a roof. */
function universe(g: G, z: number, t: number) {
  const k = seg(z, 12.9, 13.08);
  if (k < 1) { g.save(); g.globalAlpha *= 1 - k; const r = 118, a = t * 0.5, e = 5.5; g.strokeStyle = RED; g.lineCap = "round"; for (let i = 0; i < 60; i++) { g.lineWidth = mix(3, 13, i / 60); g.beginPath(); g.arc(0, -10, r, a + (i / 60) * e, a + ((i + 1.3) / 60) * e); g.stroke(); } const q = a + e + 0.06; g.save(); g.translate(Math.cos(q) * r, -10 + Math.sin(q) * r); g.rotate(q + Math.PI / 2); g.fillStyle = RED; g.beginPath(); g.ellipse(4, 0, 19, 11, 0, 0, 7); g.fill(); dot(g, 9, -4, 2.4, "#1c1814"); g.restore(); text(g, "Type : Type", 0, 0, 31, { f: MONO }); g.restore(); }
  if (k > 0) { g.save(); g.globalAlpha *= k; floors(g, z, t, mix(0, 6, seg(z, 12.95, 13.25)), { names: ["Type", "Type 1", "Type 2", "Type 3", "Type 4", "Type 5"], n: 6 }); g.restore(); }
}
/** A rooster on a weather vane. */
function rooster(g: G, t: number) {
  g.save(); g.translate(0, 60); line(g, [[0, 190], [0, 0]], INK, 4); line(g, [[-70, 60], [70, 60]], INK, 2.4); g.save(); g.scale(Math.cos(Math.sin(t * 0.35) * 0.7), 1);
  g.fillStyle = INK; g.beginPath(); g.moveTo(-40, -8); g.bezierCurveTo(-92, -20, -132, -66, -138, -128); g.bezierCurveTo(-112, -108, -96, -112, -84, -132); g.bezierCurveTo(-78, -98, -62, -76, -34, -74); g.bezierCurveTo(4, -76, 26, -96, 34, -140); g.bezierCurveTo(36, -160, 56, -168, 70, -156); g.lineTo(90, -146); g.lineTo(72, -138); g.bezierCurveTo(74, -90, 70, -30, 18, -10); g.bezierCurveTo(4, -4, -20, -4, -40, -8); g.fill();
  g.fillStyle = RED; g.beginPath(); g.moveTo(38, -156); g.quadraticCurveTo(34, -182, 46, -176); g.quadraticCurveTo(50, -194, 58, -178); g.quadraticCurveTo(70, -186, 68, -160); g.fill(); g.beginPath(); g.ellipse(76, -128, 5, 11, 0, 0, 7); g.fill(); dot(g, 60, -150, 3, "#1c1814"); line(g, [[-6, -6], [-6, 12]], INK, 4); line(g, [[-60, 12], [60, 12]], INK, 3); g.restore(); g.restore();
}
/** The proof state. */
const STATE = [["⊢ p ∧ q → q ∧ p"], ["h : p ∧ q", "⊢ q ∧ p"], ["h : p ∧ q", "⊢ q"], ["h : p ∧ q", "⊢ p"], ["No goals."]], TACTIC = ["intro h", "constructor", "exact h.2", "exact h.1"];
function editor(g: G, t: number, p: Play) {
  rect(g, -262, -196, 524, 400, "#0c1418", 8); rect(g, -262, -196, 524, 32, "#18242a", 8); for (let i = 0; i < 3; i++) dot(g, -242 + i * 17, -180, 4.6, ["#e2674a", "#e6ac4e", "#8fc08a"][i]); text(g, "Swap.lean", 0, -174, 14, { f: MONO, c: DIM });
  const L = (s: string, y: number, c = "#dfe7e4", x = -238) => text(g, s, x, y, 17.5, { f: MONO, a: "left", c }); L("theorem swap (p q : Prop) :", -132); L("    p ∧ q → q ∧ p := by", -106); TACTIC.slice(0, p.proof).forEach((s, i) => L("  " + (i > 1 ? "· " : "") + s, -76 + i * 27, "#a9cfe0"));
  if (p.proof < 4 && (t * 1.6) % 1 < 0.6) rect(g, -217, -90 + p.proof * 27, 9, 18, INK);
  line(g, [[-262, 58], [262, 58]], "#24343b", 1.4); STATE[p.proof].forEach((s, i) => L(s, 92 + i * 28, p.proof === 4 ? GREEN : s[0] === "⊢" ? "#e6ac4e" : "#dfe7e4")); if (p.proof === 2) L("(and after that  ⊢ p)", 172, "rgba(223,231,228,.45)");
}
/** Theorems that stand on theorems. */
const NODES = Array.from({ length: 150 }, (_, i) => { const r = Math.sqrt(rnd(i + 900)) * 235, a = rnd(i + 40) * 6.283; return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.9, o: rnd(i + 7) }; }).sort((a, b) => b.y - a.y);
const EDGES = NODES.map((n, i) => NODES.slice(0, i).map((m, j) => ({ j, d: Math.hypot(m.x - n.x, m.y - n.y) + (n.y > m.y - 6 ? 80 : 0) })).sort((a, b) => a.d - b.d).slice(0, 2).map((q) => q.j));
function library(g: G, z: number, t: number) {
  const n = seg(z, 16.5, 17.12) * NODES.length; g.lineWidth = 0.9;
  NODES.forEach((q, i) => { const a = clamp(n - i); if (a <= 0) return; g.strokeStyle = `rgba(170,205,215,${0.42 * a})`; for (const j of EDGES[i]) { g.beginPath(); g.moveTo(NODES[j].x, NODES[j].y); g.lineTo(mix(NODES[j].x, q.x, a), mix(NODES[j].y, q.y, a)); g.stroke(); } dot(g, q.x, q.y, 1.7 + q.o * 2.4, i === NODES.length - 1 ? AMBER : INK); });
  const e = NODES[NODES.length - 1]; if (n >= NODES.length) { ring(g, e.x, e.y, 9 + Math.sin(t * 2) * 1.5, AMBER, 1.6); text(g, "14 July 2022", e.x, e.y - 20, 17, { c: AMBER, i: true }); }
}
/** The question of 1901, asked again. Lean's own words. */
function asked(g: G) {
  rect(g, -262, -150, 524, 300, "#0c1418", 8); const L = (s: string, y: number, c = "#dfe7e4") => text(g, s, -236, y, 18, { f: MONO, a: "left", c });
  L("example (s : α → Prop) : Prop :=", -108); L("  s s", -80); line(g, [[-212, -72], [-184, -72]], RED, 2); line(g, [[-262, -44], [262, -44]], "#24343b", 1.4); L("Application type mismatch:", -12, RED); L("The argument  s  has type", 18); L("  α → Prop", 46, AMBER); L("but is expected to have type", 74); L("  α", 102, AMBER);
}

function draw(g: G, w: number, h: number, z: number, t: number, p: Play) {
  const wide = w > 860, R = room(z); g.fillStyle = css(R); g.fillRect(0, 0, w, h);
  const V = g.createRadialGradient(w * (wide ? 0.66 : 0.5), h * 0.42, 0, w * (wide ? 0.66 : 0.5), h * 0.45, Math.max(w, h) * 0.55); V.addColorStop(0, css(R.map((v) => v * 1.9 + 0.02), 0.9)); V.addColorStop(1, css(R, 0)); g.fillStyle = V; g.fillRect(0, 0, w, h);
  // the year, as large as a wall
  g.save(); g.globalAlpha = seg(z, 0.5, 0.9) * 0.12; text(g, String(year(z)), wide ? w * 0.975 : w * 0.5, wide ? h * 0.3 : h * 0.5, wide ? Math.min(w * 0.17, h * 0.34) : w * 0.36, { a: wide ? "right" : "center", w: 500 }); g.restore();
  portrait(g, w, h, z, t, wide);
  const s = wide ? Math.min((w * 0.45) / 540, (h * 0.74) / 540) : Math.min((w * 0.88) / 540, (h * 0.42) / 540);
  const show = (at: number, f: () => void, lift = 0) => { const a = near(z, at, 0.32); if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(wide ? w * 0.71 : w * 0.5, (wide ? h * 0.53 : h * 0.7) + (1 - a) * 18 + lift); g.scale(s, s); f(); g.restore(); };
  if (z < 0.8) { g.save(); g.globalAlpha = 1 - seg(z, 0.35, 0.75); g.translate(wide ? w * 0.72 : w * 0.5, wide ? h * 0.54 : h * 0.72); g.scale(s, s); const n = 9; for (let i = 0; i < n; i++) { const k = Math.pow(0.66, i + ((t * 0.16) % 1)); crate(g, 0, 190 * k + 10, 400 * k, i === n - 1 ? DIM : i % 2 ? INK : AMBER, 0); } g.restore(); }
  show(2, () => box(g, t, p)); show(4, () => volume(g, z)); show(5, () => floors(g, z, t, mix(0, 3, seg(z, 4.4, 5)), { names: ["things", "collections of things", "collections of those"], n: 3, bad: seg(z, 5, 5.3) }));
  show(7, () => fits(g, t, p)); show(9, () => twins(g, z)); show(11, () => printer(g, z)); show(13, () => universe(g, z, t)); show(14, () => rooster(g, t)); show(16, () => editor(g, t, p)); show(17, () => library(g, z, t));
  if (z > 17.4) { const a = seg(z, 17.5, 17.9); g.save(); g.globalAlpha = a; g.translate(wide ? w * 0.71 : w * 0.5, wide ? h * 0.53 : h * 0.7); g.scale(s, s); asked(g); g.restore(); }
  if (wide) { const S = g.createLinearGradient(0, 0, w * 0.5, 0); S.addColorStop(0, css(R, 0.96)); S.addColorStop(0.7, css(R, 0.7)); S.addColorStop(1, css(R, 0)); g.fillStyle = S; g.fillRect(0, 0, w * 0.5, h); }
  film(g, w, h, t, 1 - 0.75 * seg(z, 6, 15), 0.9 - 0.5 * seg(z, 6, 15));
}

/* ---------- what the reader does ---------- */
function InBox({ set }: { set: (inside: number) => void }) {
  const [v, setV] = useState<number | null>(null);
  const go = (n: number) => { setV(n); set(n); };
  return (
    <>
      <p>The collection of all spoons is not a spoon. Most collections are like this: they are not inside themselves. So take a big box, and put all of those into it. Is the big box inside itself?</p>
      <div className={styles.choices}>
        <button type="button" aria-pressed={v === 1} onClick={() => go(1)}>It is inside</button>
        <button type="button" aria-pressed={v === 0} onClick={() => go(0)}>It is outside</button>
      </div>
      <div className={styles.answer} aria-live="polite">
        {v === null ? null : <Tell key={v}>{v ? "Then it does not belong there. (Only boxes that are not inside themselves may go in.) So it must come out. But now it is outside, so it belongs inside. (You can stop watching. It will not stop.)" : "Then it is a box that is not inside itself, so it belongs inside. But if it goes in, it has to come out. (You can stop watching. It will not stop.)"}</Tell>}
      </div>
    </>
  );
}
function Fit({ set }: { set: (i: number) => void }) {
  const [v, setV] = useState(0);
  const say = ["A number goes in, and yes or no comes out. (Four is even. (I checked.))", "The answer of the first one fits into the second one. (You can build very long trains.)", "“Not four” is not false. It is nothing. The pieces do not touch. (And a piece that has to take itself, x x, would need a hole with the shape of the whole piece. (There is no such shape.))"];
  return (
    <>
      <p>Every function has a type. It says which shape goes in and which shape comes out. Try some.</p>
      <div className={styles.choices}>{FITS.map((f, i) => <button key={f.code} type="button" aria-pressed={v === i} onClick={() => { setV(i); set(i); }}>{f.code}</button>)}</div>
      <div className={styles.answer} aria-live="polite"><Tell key={v}>{say[v]}</Tell></div>
    </>
  );
}
/** What Lean 4.34 answers to each tactic in each state, shortened. */
const REPLY = [
  ["", "target is not an inductive datatype. (First take the arrow away.)", "unknown identifier h. (You have not named anything yet.)", "unknown identifier h. (You have not named anything yet.)"],
  ["there is nothing left to introduce.", "", "h.2 is a proof of q, but the goal is q ∧ p. (Split it first.)", "h.1 is a proof of p, but the goal is q ∧ p. (Split it first.)"],
  ["there is nothing left to introduce.", "target is not an inductive datatype. (The goal is only q now.)", "", "h.1 is a proof of p, but the goal is q. (Close.)"],
  ["there is nothing left to introduce.", "target is not an inductive datatype. (The goal is only p now.)", "h.2 is a proof of q, but the goal is p. (That one is used up.)", ""],
];
function Prove({ set }: { set: (n: number) => void }) {
  const [n, setN] = useState(0), [bad, setBad] = useState<string | null>(null);
  const go = (i: number) => { if (i === n) { setN(n + 1); set(n + 1); setBad(null); } else setBad(REPLY[n][i]); };
  return (
    <>
      <p>{n < 4 ? "This is hers. From p and q, prove q and p. Lean tells you what is left to do. You say how." : "No goals. This is all that it says when you win."}</p>
      <div className={styles.choices}>
        {n < 4 ? TACTIC.map((s, i) => <button key={s} type="button" onClick={() => go(i)} style={{ fontFamily: "var(--font-mono)", fontSize: "1rem" }}>{s}</button>) : <button type="button" onClick={() => { setN(0); set(0); }}>Once more</button>}
      </div>
      <div className={styles.answer} aria-live="polite">{bad ? <Tell key={bad}>{`Error: ${bad}`}</Tell> : n === 4 ? <Tell>(You wrote a program that swaps a pair. (It is the same thing. Howard told you.))</Tell> : n ? <p>Accepted.</p> : null}</div>
    </>
  );
}

export function TypesStory({ children }: { children: React.ReactNode }) {
  const play = useRef<Play>({ box: null, fit: { which: 0, at: 0 }, proof: 0 }), clock = useRef(0);
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => { clock.current = t; draw(g, w, h, z, t, play.current); }, []);
  const inBox = useCallback((from: number) => { play.current.box = { from, at: clock.current }; }, []), fit = useCallback((which: number) => { play.current.fit = { which, at: clock.current }; }, []), prove = useCallback((n: number) => { play.current.proof = n; }, []);
  const steps: Step[] = [
    { kind: "title", body: <><h1>The box that was in itself</h1><Tell>A history of types, from one letter to one machine. (Please scroll. It takes 125 years.)</Tell></> },
    { body: <Tell>In 1901 Bertrand Russell looks for the ground under mathematics, and finds a hole. He thinks that the mistake is his own. (He looks for it for a long time. (This is the difference between him and most people who find holes.))</Tell> },
    { body: <InBox set={inBox} /> },
    { body: <Tell note={<>The letter is from 16 June 1902. The first volume of the <i>Grundgesetze</i> had come out in 1893.</>}>One year later he writes a letter to Gottlob Frege in Jena. Frege has built all of arithmetic on pure logic. It took him many years, and the second volume is at the printer. (It is a very friendly letter. (This does not help.))</Tell> },
    { body: <Tell>Frege answers after six days. He is shocked, and he says thank you. Then he adds one more chapter to a finished book, and in this chapter he says that the ground is gone. (Try to do this once in your life. (I would have lost the letter.))</Tell> },
    { scene: one, ink: INK, body: <Tell note={<>Frege weakened his law by one exception. Leśniewski, and later Quine in 1955, showed that the new system proves that there is at most one object.</>}>What people do not tell you is that he also repaired it. One small exception, and the contradiction is gone. It took a few decades until somebody noticed what the repaired system proves. It proves that there are not two things. (As a foundation for arithmetic this is modest. (You can count to one, and then you are done, and nobody contradicts you.))</Tell> },
    { body: <Tell note={<>This is the simple form of the idea. The system that Russell printed in 1908 also sorts by the way in which a thing is defined, and it is more complicated.</>}>In 1908 Russell has a repair. Everything gets a floor. Things live at the bottom, collections of things live above them, and so on. A collection may only hold what lives one floor below. The bad question did not get an answer. It is only not a sentence anymore. (The box is not allowed to ask.)</Tell> },
    { hold: true, body: <Tell>This is a strange kind of answer. Nobody showed what is wrong with the question. They built a language in which it cannot be said. (Families do this. (It holds for one or two generations.))</Tell> },
    { body: <Tell>In 1940 Alonzo Church in Princeton puts the floors into his own language. In this language everything is a function, and there is almost nothing else. (It has one famous letter, λ. (People have been putting it on T-shirts since then.))</Tell> },
    { body: <Fit set={fit} /> },
    { body: <Tell>Haskell Curry had seen something strange already in 1934. He wrote down the types of his simplest functions, and he knew them. They were the laws of logic. Nobody had put them there. (Imagine that you sort your screws, and the drawers turn out to be the Ten Commandments.)</Tell> },
    { body: <Tell note={<>Howard’s notes went around as copies from 1969. They were printed in 1980, in a book for Curry’s eightieth birthday.</>}>In 1969 William Howard writes the whole thing down. A type is a statement. A program of this type is a proof. To run it is to make the proof simpler. He makes some copies and gives them to people. (It was printed eleven years later. (Everybody had read it by then.))</Tell> },
    { body: <Tell>In Eindhoven, N. G. de Bruijn does not want to trust tired people with long proofs. So he makes a language, Automath, in which a proof is so complete that a machine can check it. (The machine is as big as a room, and it is never tired.)</Tell> },
    { body: <Tell note={<>L. S. van Benthem Jutting translated Landau’s <i>Grundlagen der Analysis</i>. The checking was finished in September 1975, and the thesis is from 1977.</>}>His student van Benthem Jutting takes a whole textbook and translates it for the machine, line by line. It is a book about why numbers work. It takes years. At the end the machine has nothing to say. (This is the best thing that it can say.)</Tell> },
    { body: <Tell>In 1971 Per Martin-Löf in Stockholm wants one language for programs, for proofs, and for all of mathematics. A type may now talk about a value, like “a list with exactly n things”. And there is a type of all types. (You know this feeling. (Where is the hole?))</Tell> },
    { body: <Tell>Jean-Yves Girard finds it, in 1972. If the type of all types is one of them, everything can be proved. It is the old box with new clothes. And the repair is the old repair: floors. Type lives in Type 1, and Type 1 lives in Type 2. (Nobody lives at the top. (There is no top. You can keep going up.))</Tell> },
    { hold: true, body: <Tell note={<>In these systems a proof is a program, and to run it is to simplify it. In a good system this always ends. The proof of falsehood that Girard’s paradox gives can be written down and run, and it never ends.</>}>You can even run the disaster. In this language a proof is a program, and a healthy proof calms down when you run it. The proof that everything is true does not. It unfolds, and unfolds, and never says what it wanted to say. (You have sat next to it at dinner.)</Tell> },
    { body: <Tell>In France, Thierry Coquand and Gérard Huet put these ideas together, and in 1989 there is a first version for everybody. It is called Coq. That is a rooster. (There is a tradition to name such programs after animals. (Now it is called Rocq, which is a different bird.))</Tell> },
    { body: <Tell>In 2013 Leonardo de Moura starts Lean. Today many thousands of people write in it, and most of them you do not know. One of them is still awake. It is two in the night, and she has one line left. (She has said this since ten.)</Tell> },
    { body: <Prove set={prove} /> },
    { body: <Tell note={<>The Liquid Tensor Experiment, led by Johan Commelin. Scholze asked in December 2020, and it was finished on 14 July 2022.</>}>All these lines stand on other lines, in one library that everybody builds. In 2020 Peter Scholze, who has a Fields Medal, asks them to check a proof that he cannot stop thinking about. One and a half years later the last piece goes in. (Think of Frege. (He had only the post.))</Tell> },
    { scene: sorter, ink: INK, body: <Tell note={<>This theorem is accepted by Lean 4.34.1. You find it under the story, with three others of its kind.</>}>But the machine checks the proof, and not what you meant. Here is a program with a theorem: its output is always in order. The theorem is true, and the machine has confirmed it. The program throws everything away. (An empty list is in perfect order. (So is a cemetery.))</Tell> },
    { body: <Tell>So let us ask the machine the question of 1901. It does not say yes, and it does not say no. It says that the shapes do not fit. (Russell would be happy with this answer. (Then he would ask what is above the last floor.))</Tell> },
  ];
  return <Story steps={steps} draw={scene} theme={{ "--story-ink": "#e6e6e6", "--story-back": "#181818", "--story-panel": "rgba(21,21,21,.86)" } as React.CSSProperties}>{children}</Story>;
}
