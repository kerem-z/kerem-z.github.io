"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { clamp, dot, film, hand, line, mix, person, rect, rnd, seg, shade, tube, type G, type Look } from "../story/art";
import { hallInside, library, readingRoom, threeHalls, yukselProje } from "./campus";
import { PHOTOS } from "./photos";
import { WEEKS } from "./weeks";
import styles from "./Hike.module.css";

// u is time in weeks: 0 is the week of September 28, 1 is one week later, and so on.
const DAY = 1 / 7;
const EXAM1 = 26 * DAY; // October 24
const EXAM2 = 61 * DAY; // November 28
const NEW_YEAR = 95 * DAY; // January 1
const YP = 1.5; // looking for a room in Yüksel Proje
const HALL = 5.6; // a lecture in U3
const LIBRARY = 14; // no chair in the library
const FINAL = 17;
type Stop = 1 | 2 | "yp" | "hall" | "library";
/** Buildings: where they stand, and how much of the path they take to each side. */
const PLACES = [
  { v: 2.4, half: 0.95, draw: yukselProje },
  { v: 6.5, half: 1.05, draw: threeHalls },
  { v: 14.95, half: 1.1, draw: library },
];

/** What the scroll does: walk from one time to another, or stay for an exam. */
const PLAN: { len: number; from: number; to: number; stop?: Stop }[] = [
  { len: 1.8, from: 0, to: YP },
  { len: 2.4, from: YP, to: YP, stop: "yp" },
  { len: 2.4, from: YP, to: EXAM1 },
  { len: 3.2, from: EXAM1, to: EXAM1, stop: 1 },
  { len: 2.1, from: EXAM1, to: HALL },
  { len: 3.4, from: HALL, to: HALL, stop: "hall" },
  { len: 3.1, from: HALL, to: EXAM2 },
  { len: 3.2, from: EXAM2, to: EXAM2, stop: 2 },
  { len: 4.6, from: EXAM2, to: NEW_YEAR },
  { len: 0.7, from: NEW_YEAR, to: LIBRARY },
  { len: 5, from: LIBRARY, to: LIBRARY, stop: "library" },
  { len: 3, from: LIBRARY, to: FINAL },
  { len: 0.8, from: FINAL, to: FINAL },
];
const LENGTH = PLAN.reduce((a, p) => a + p.len, 0);

function when(q: number): { u: number; exam: 0 | Stop; p: number } {
  let x = clamp(q) * LENGTH;
  for (const p of PLAN) {
    if (x <= p.len) return { u: mix(p.from, p.to, x / p.len), exam: p.stop ?? 0, p: x / p.len };
    x -= p.len;
  }
  return { u: FINAL, exam: 0, p: 1 };
}

/** Height of the path: up the whole autumn, and down in January. */
const land = (u: number) => {
  const up = 0.17 + 0.025 * Math.min(u, 10.5) + 0.1 * Math.sin(u * 1.15 + 0.4) + 0.045 * Math.sin(u * 2.7 + 1);
  return mix(up, 0.2, seg(u, 15.8, 17));
};

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const blend = (a: string, b: string, k: number) => {
  const x = hex(a);
  const y = hex(b);
  return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], k))).join(",")})`;
};

/** Colors of the year: time, sky at the top, sky below, far hills, near hills, ground, leaves. */
const YEAR: [number, string, string, string, string, string, string][] = [
  [0, "#8fc3dc", "#f7e3b5", "#b9c79a", "#93aa6c", "#5f7a3c", "#5f8a3e"],
  [2, "#a5c4cf", "#f9d79a", "#c9b888", "#b0964f", "#84703a", "#c79a2e"],
  [4.2, "#c79a86", "#f7c27e", "#c09a72", "#a56f3e", "#7c4d2a", "#cf5a24"],
  [6.5, "#98a2a8", "#d6d2c6", "#a59c8c", "#84745f", "#5e4c3a", "#8d4a26"],
  [8.6, "#7d8a96", "#c3c8cb", "#9aa0a3", "#7d8287", "#6c665f", "#5a4634"],
  [10, "#8ea9c2", "#e3e9ee", "#c7d3dd", "#b4c3d0", "#e8eef3", "#5a4634"],
  [12.6, "#7d92bd", "#f1d9d3", "#b9c6dc", "#a3b3cf", "#edf2f8", "#5a4634"],
  [13.45, "#141a3a", "#3a3f6e", "#3c4570", "#4b5684", "#aab6d6", "#5a4634"],
  [14, "#6aa9d8", "#e4f1f8", "#cddcea", "#b7cbdf", "#f5f9fc", "#5a4634"],
  [15, "#5fa6dc", "#fbf3dd", "#cddcea", "#b7cbdf", "#f5f9fc", "#5a4634"],
];
function colors(u: number) {
  let i = 0;
  while (i < YEAR.length - 2 && u > YEAR[i + 1][0]) i++;
  const a = YEAR[i];
  const b = YEAR[i + 1];
  const k = clamp((u - a[0]) / (b[0] - a[0]));
  return [1, 2, 3, 4, 5, 6].map((j) => blend(a[j] as string, b[j] as string, k));
}

function bubble(g: G, x: number, y: number, text: string, k: number) {
  g.font = `${Math.round(19 * k)}px Georgia, serif`;
  const w = g.measureText(text).width + 22 * k;
  rect(g, x - w / 2, y - 34 * k, w, 32 * k, "#fffdf6", 9 * k);
  g.fillStyle = "#fffdf6";
  g.beginPath();
  g.moveTo(x - 7 * k, y - 4 * k);
  g.lineTo(x + 7 * k, y - 4 * k);
  g.lineTo(x, y + 7 * k);
  g.fill();
  g.fillStyle = "#1d1a17";
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.fillText(text, x, y - 12 * k);
}

/** An exam paper with legs. look: where the eyes go, -1 to 1. */
function paper(g: G, x: number, y: number, k: number, title: string, o: { look?: number; t: number; mad?: number; tilt?: number; nap?: boolean }) {
  if (k <= 0.01) return;
  const { look = -1, t, mad = 0, tilt = 0, nap = false } = o;
  g.save();
  g.translate(x, y - Math.abs(Math.sin(t * 9)) * 14 * mad * k);
  g.scale(k, k);
  g.rotate(tilt + Math.sin(t * 22) * 0.02 * mad);
  for (const s of [-34, 34]) {
    tube(g, [[s, -40], [s + 3, -20], [s, -5]], [14, 12, 10], "#2a2723");
    tube(g, [[s + 4, -3], [s - 8, -3], [s - 17, -2]], [8, 9, 6], "#15120f");
  }
  const wave = Math.sin(t * (4 + 6 * mad)) * 14;
  const lift = -186 - 26 * mad - wave;
  tube(g, [[-74, -130], [-106, -146 - 34 * mad - wave * 0.6], [-116, lift]], [13, 11, 9], "#2a2723");
  hand(g, -116, lift, -1.75, 1, "#f1ead9", mad ? "open" : "relax", 1.9);
  tube(g, [[74, -130], [104, -118], [98, -86 + wave * 0.3]], [13, 11, 9], "#2a2723");
  hand(g, 98, -86 + wave * 0.3, 1.8, 1, "#f1ead9", mad ? "grip" : "relax", 1.9);
  rect(g, -76, -246, 158, 214, "rgba(0,0,0,.18)", 4);
  rect(g, -80, -250, 160, 214, "#fffdf6", 4);
  g.fillStyle = "#c3271b";
  g.font = "bold 25px Georgia, serif";
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.fillText(title, 0, -219);
  line(g, [[-62, -208], [62, -208]], "#c3271b", 2);
  for (const s of [-1, 1]) {
    if (nap) line(g, [[s * 27 - 13, -170], [s * 27, -164], [s * 27 + 13, -170]], "#1d1a17", 4);
    else {
      dot(g, s * 27, -172, 18, "#1d1a17");
      dot(g, s * 27, -172, 15.5, "#fff");
      dot(g, s * 27 + look * 7, -170, 7, "#1d1a17");
      if (mad > 0) line(g, [[s * 46, -200 - 4], [s * 12, -190 + 4]], "#1d1a17", 5);
    }
  }
  g.fillStyle = "#1d1a17";
  g.beginPath();
  g.ellipse(0, -133, nap ? 7 : 20 + mad * 8, nap ? 5 : 5 + mad * 11, 0, 0, 7);
  g.fill();
  if (mad > 0.3) for (let i = 0; i < 4; i++) rect(g, -17 + i * 9, -142, 7, 8, "#fff");
  g.font = "italic 19px Georgia, serif";
  g.fillText("lim   ∫ f(x) dx", 0, -94);
  for (let i = 0; i < 3; i++) line(g, [[-58, -78 + i * 13], [58 - i * 22, -78 + i * 13]], "#b9b4a6", 3);
  g.restore();
}

function tree(g: G, x: number, y: number, k: number, i: number, u: number, leaf: string, t: number) {
  const snow = seg(u, 9, 10.3);
  if (rnd(i + 7) < 0.36) {
    line(g, [[x, y + 3], [x, y - 24 * k]], "#4a3524", 7 * k);
    for (let r = 0; r < 6; r++) {
      const w = (43 - r * 6.4) * k;
      const b = y - (17 + r * 17) * k;
      const edge = (o: number, c: string, up: number) => {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(x, b - 38 * k);
        for (let e = 0; e <= 8; e++) {
          const q = e / 8;
          g.lineTo(x + mix(w, -w, q) * o, b - Math.sin(q * 3.14) * 5 * k - (e % 2 ? 7 : 0) * k - up * k);
        }
        g.fill();
      };
      edge(1, r % 2 ? "#28463a" : "#2f5142", 0);
      if (snow > 0) {
        g.globalAlpha = snow;
        edge(0.72, "#eef3f7", 9);
        g.globalAlpha = 1;
      }
    }
    return;
  }
  const sway = Math.sin(t * 0.9 + i) * 2 * k;
  line(g, [[x, y + 3], [x + sway * 0.4, y - 62 * k]], "#4a3524", 8 * k);
  for (const [a, b] of [[-24, -92], [22, -100], [-6, -112], [14, -78]]) line(g, [[x + sway * 0.3, y - 52 * k], [x + a * k + sway, y + b * k]], "#4a3524", 3.4 * k);
  const full = 1 - seg(u, 4.6 + rnd(i) * 1.2, 7 + rnd(i + 2) * 1.6);
  if (full > 0.02) {
    const tones = [shade(leaf, -0.34), shade(leaf, -0.14), leaf, shade(leaf, 0.14)];
    const n = Math.round(64 * full);
    tones.forEach((c, m) => {
      g.fillStyle = c;
      g.beginPath();
      for (let j = m; j < n; j += 4) {
        const a = rnd(i * 9 + j) * 6.3;
        const d = Math.sqrt(rnd(i * 5 + j));
        // Light from the right and from above
        const lx = x + sway + (Math.cos(a) * d * 39 + (m - 1.5) * 3.4) * k;
        const ly = y - (98 - Math.sin(a) * d * 31 + (m - 1.5) * 4) * k;
        const r = (5 + rnd(i + j) * 5.5) * k;
        g.moveTo(lx + r, ly);
        g.ellipse(lx, ly, r, r * 0.72, rnd(j) * 3, 0, 7);
      }
      g.fill();
    });
  }
  if (snow > 0) {
    g.globalAlpha = snow;
    for (const [a, b] of [[-24, -92], [22, -100], [-6, -112]]) dot(g, x + a * k + sway, y + b * k, 5 * k, "#f3f7fb");
    g.globalAlpha = 1;
  }
}

function sign(g: G, x: number, y: number, k: number, text: string) {
  line(g, [[x, y + 4], [x, y - 62 * k]], "#5b3f29", 6 * k);
  g.font = `600 ${Math.round(20 * k)}px Georgia, serif`;
  const w = g.measureText(text).width + 26 * k;
  g.fillStyle = "#8a6240";
  g.beginPath();
  g.moveTo(x - w / 2, y - 80 * k);
  g.lineTo(x + w / 2, y - 80 * k);
  g.lineTo(x + w / 2 + 14 * k, y - 63 * k);
  g.lineTo(x + w / 2, y - 46 * k);
  g.lineTo(x - w / 2, y - 46 * k);
  g.fill();
  g.fillStyle = "#fff6e2";
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.fillText(text, x, y - 56 * k);
}

function firework(g: G, x: number, y: number, r: number, a: number, color: string) {
  if (a <= 0 || a >= 1) return;
  g.globalAlpha = 1 - a;
  for (let i = 0; i < 22; i++) {
    const b = (i / 22) * Math.PI * 2;
    const d = r * Math.sqrt(a) * (0.8 + 0.2 * rnd(i));
    dot(g, x + Math.cos(b) * d, y + Math.sin(b) * d + a * a * r * 0.4, 2.6, color);
  }
  g.globalAlpha = 1;
}

type Scene = { x: number; face: number; run: number; say?: string; papers: { x: number; k: number; mad: number; look: number; tilt?: number; title: string }[]; alert: number };

const jump = (p: number, a: number) => {
  const x = clamp((p - a) / 0.05);
  return x < 1 ? x * (1.35 - 0.35 * x) : 1;
};

/** Where everybody is during an exam. x is a part of the screen width. */
function examScene(n: Stop, p: number): Scene {
  if (n === "yp") {
    // The codes are real rooms in this building.
    const turn = (p > 0.28 && p < 0.46) || (p > 0.64 && p < 0.8);
    return {
      x: 0.16 * seg(p, 0.08, 0.24) - 0.14 * seg(p, 0.3, 0.44) + 0.2 * seg(p, 0.48, 0.62) - 0.22 * seg(p, 0.66, 0.8),
      face: turn ? -1 : 1,
      run: (p > 0.08 && p < 0.24) || (p > 0.3 && p < 0.44) ? 0.9 : (p > 0.48 && p < 0.62) || (p > 0.66 && p < 0.8) ? 1.5 : 0,
      say: p < 0.26 ? "YP-A1. Easy." : p < 0.46 ? "This is YP-D105." : p < 0.64 ? "This is YP-B201?!" : p < 0.82 ? "It started ten minutes ago." : "It was the first door.",
      papers: [],
      alert: 0,
    };
  }
  if (n === "hall") return { x: 0, face: 1, run: 0, say: p < 0.1 ? "U3. I know this one." : p > 0.9 ? "I sat on the stairs." : undefined, papers: [], alert: 0 };
  if (n === "library") return { x: 0, face: 1, run: 0, say: p < 0.07 ? "I will study in the library." : p > 0.93 ? "I will study at home." : undefined, papers: [], alert: 0 };
  const pass = seg(p, 0.8, 1);
  if (n === 1) {
    const x = -0.3 * seg(p, 0.12, 0.3) + 0.2 * seg(p, 0.42, 0.55) - 0.2 * seg(p, 0.59, 0.67) + 0.3 * seg(p, 0.74, 0.92);
    const back = (p > 0.1 && p < 0.33) || (p > 0.575 && p < 0.7);
    const again = p > 0.56 && p < 0.72;
    return {
      x,
      face: back ? -1 : 1,
      run: p > 0.12 && p < 0.3 ? 1.5 : p > 0.59 && p < 0.67 ? 1.6 : p > 0.42 && p < 0.55 ? 0.55 : p > 0.74 && p < 0.92 ? 0.9 : 0,
      say: p < 0.02 ? undefined : p < 0.13 ? "!" : p < 0.3 ? "Not today!" : p < 0.42 ? "Is it gone?" : p < 0.55 ? "..." : p < 0.7 ? "It is not gone!" : p < 0.85 ? "Fine. I did study." : undefined,
      papers: [{ x: 0.27, k: jump(p, 0.02) * (1 - pass), mad: p < 0.32 || again ? 1 : 0, look: p > 0.36 && p < 0.55 ? 1 : -1, tilt: pass * 2.2, title: "MIDTERM 1" }],
      alert: Math.max(seg(p, 0.02, 0.05) * (1 - seg(p, 0.3, 0.36)), seg(p, 0.56, 0.58) * (1 - seg(p, 0.68, 0.72))),
    };
  }
  const x = -0.22 * seg(p, 0.12, 0.27) + 0.2 * seg(p, 0.36, 0.48) - 0.12 * seg(p, 0.5, 0.58) + 0.14 * seg(p, 0.74, 0.92);
  return {
    x,
    face: (p > 0.1 && p < 0.33) || (p > 0.49 && p < 0.6) ? -1 : 1,
    run: (p > 0.12 && p < 0.27) || (p > 0.36 && p < 0.48) || (p > 0.5 && p < 0.58) ? 1.5 : p > 0.74 && p < 0.92 ? 0.9 : 0,
    say: p < 0.02 ? undefined : p < 0.13 ? "Again?!" : p < 0.27 ? "I know the way back." : p < 0.37 ? "Oh." : p < 0.6 ? "Oh no, oh no." : p < 0.74 ? "So, forward." : p < 0.85 ? "Excuse me." : undefined,
    papers: [
      { x: 0.27, k: jump(p, 0.02) * (1 - pass), mad: p < 0.6 ? 1 : 0, look: -1, tilt: pass * 2.2, title: "MIDTERM 2" },
      { x: -0.4, k: jump(p, 0.27) * (1 - seg(p, 0.9, 1)) * 0.86, mad: p < 0.6 ? 1 : 0, look: 1, title: "PAGE 2" },
    ],
    alert: Math.max(seg(p, 0.02, 0.05) * (1 - seg(p, 0.22, 0.27)), seg(p, 0.28, 0.3) * (1 - seg(p, 0.5, 0.56))),
  };
}

const SUMMER: Look = { skin: "#d9a47e", hair: "#33251c", top: "#a8452a", legs: "#2f3b4a", shoes: "#1b1a17", pack: "#c08f35" };
const WINTER: Look = { ...SUMMER, top: "#24504e", scarf: "#c08f35", hat: "#a5281c" };

function draw(g: G, w: number, h: number, q: number, t: number, walked: number, asking: number): Scene | null {
  const { u, exam, p } = when(q);
  const scene = exam ? examScene(exam, p) : null;
  const [sky1, sky2, far, near, ground, leaf] = colors(u);
  const S = Math.max(190, w * 0.21);
  const at = w * mix(w < 700 ? 0.46 - 0.24 * seg(u, 15.7, 16.9) : 0.42, w < 700 ? 0.4 : 0.62, asking);
  const k = clamp(h / 1000, 0.55, 1.1);
  // The walk leaves room for the calendar below it.
  const low = w < 700 ? mix(0.72, 0.94, asking) : 0.86;
  const X = (v: number) => at + (v - u) * S;
  const Y = (v: number) => h * (low - land(v) * 0.5);
  const G1 = g.createLinearGradient(0, 0, 0, h);
  G1.addColorStop(0, sky1);
  G1.addColorStop(0.75, sky2);
  g.fillStyle = G1;
  g.fillRect(0, 0, w, h);

  // Sun, moon, stars, birds
  const night = seg(u, 13, 13.4) * (1 - seg(u, 13.62, 13.95));
  const gray = seg(u, 5.8, 7) * (1 - seg(u, 8.8, 9.8));
  const sunY = h * (0.2 + 0.018 * Math.min(u, 13));
  g.globalAlpha = (1 - night) * (1 - gray * 0.75);
  const halo = g.createRadialGradient(w * 0.82, sunY, 5, w * 0.82, sunY, h * 0.32);
  halo.addColorStop(0, "rgba(255,236,180,.85)");
  halo.addColorStop(1, "rgba(255,236,180,0)");
  g.fillStyle = halo;
  g.fillRect(0, 0, w, h);
  dot(g, w * 0.82, sunY, h * 0.045, "#fff3cc");
  g.globalAlpha = night;
  for (let i = 0; i < 90; i++) dot(g, rnd(i) * w, rnd(i + 200) * h * 0.6, 0.6 + rnd(i + 30) * 1.2, "#fff");
  g.globalAlpha = 1;
  if (night > 0)
    for (let i = 0; i < 7; i++) {
      const a = (t * 0.45 + i * 0.37) % 1;
      const n = Math.floor(t * 0.45 + i * 0.37);
      firework(g, w * (0.35 + 0.62 * rnd(i * 13 + n * 7)), h * (0.12 + 0.28 * rnd(i + n * 3)), h * 0.13 * night, a, ["#ffd166", "#ff7b6b", "#9be3d8", "#d7b8ff"][(i + n) % 4]);
    }
  const birds = 1 - seg(u, 5, 6);
  if (birds > 0) {
    g.globalAlpha = birds * 0.7;
    for (let i = 0; i < 9; i++) {
      const bx = ((t * 26 + 400 + Math.abs(i - 4) * -20) % (w + 300)) - 100;
      const by = h * 0.24 + (i - 4) * 13;
      const f = Math.sin(t * 7 + i) * 5;
      line(g, [[bx - 9, by - f], [bx, by], [bx - 9, by + 4 + f * 0.4]], "#2b2b2b", 1.8);
    }
    g.globalAlpha = 1;
  }
  // Clouds
  const cl = 0.35 + 0.6 * gray;
  for (let i = 0; i < 7; i++) {
    const cx = ((rnd(i + 3) * 1.5 * w + t * 7 * (0.5 + rnd(i)) - u * 40) % (w * 1.4) + w * 1.4) % (w * 1.4) - w * 0.2;
    const cy = h * (0.13 + rnd(i + 60) * 0.24);
    g.globalAlpha = cl * (1 - night);
    g.fillStyle = gray > 0.4 ? "#a9afb4" : "#fffaf0";
    g.beginPath();
    for (let j = -2; j <= 2; j++) {
      g.moveTo(cx + j * 30 * k, cy);
      g.arc(cx + j * 30 * k, cy + Math.abs(j) * 7 * k, (30 - Math.abs(j) * 6) * k, 0, 7);
    }
    g.fill();
  }
  g.globalAlpha = 1;

  // Hills
  [far, near].forEach((c, l) => {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w + 10; x += 10) {
      const v = (x + u * S * (0.16 + l * 0.2)) / (w * 0.34) + l * 5;
      g.lineTo(x, h * (0.56 + l * 0.1) - h * 0.075 * (Math.sin(v) + 0.5 * Math.sin(v * 2.3 + l)));
    }
    g.lineTo(w, h);
    g.fill();
  });

  // Things behind the path
  const from = Math.floor((u - (at + 160) / S) / 0.31);
  const to = Math.ceil((u + (w - at + 160) / S) / 0.31);
  for (const b of PLACES) if (Math.abs(X(b.v) - w / 2) < w / 2 + 420 * k) b.draw(g, X(b.v), Math.max(Y(b.v - 0.5), Y(b.v), Y(b.v + 0.5)) + 4, k * (w < 700 ? 0.8 : 1), seg(u, 9, 10.3));
  for (let i = from; i <= to; i++) {
    if (rnd(i + 31) < 0.3) continue;
    const v = i * 0.31 + rnd(i) * 0.16;
    if (v > 15.6 || PLACES.some((b) => Math.abs(v - b.v) < (b.half * 269 * k) / S / 0.72)) continue;
    tree(g, X(v), Y(v) + 4, k * (0.85 + rnd(i + 12) * 0.75), i, u, leaf, t);
  }
  g.fillStyle = ground;
  g.beginPath();
  g.moveTo(0, h);
  for (let x = 0; x <= w + 5; x += 5) g.lineTo(x, Y(u + (x - at) / S));
  g.lineTo(w, h);
  g.fill();
  g.strokeStyle = u > 9.3 ? "rgba(120,140,170,.55)" : "rgba(255,246,220,.6)";
  g.lineWidth = 3;
  g.setLineDash([10, 10]);
  g.beginPath();
  for (let x = 0; x <= w + 5; x += 5) g.lineTo(x, Y(u + (x - at) / S) + 9);
  g.stroke();
  g.setLineDash([]);

  // Month signs, and small things on the way
  (
    [
      [3 * DAY, "October"],
      [34 * DAY, "November"],
      [64 * DAY, "December"],
      [NEW_YEAR + 0.12, "January"],
    ] as [number, string][]
  ).forEach(([v, m]) => sign(g, X(v), Y(v), k * 1.15, m));
  for (let i = 0; i < 6; i++) {
    const v = 31 * DAY - 0.2 + i * 0.1;
    line(g, [[X(v), Y(v)], [X(v), Y(v) - 46 * k]], "#6b5a46", 2.5);
    rect(g, X(v), Y(v) - 46 * k + Math.sin(t * 3 + i) * 1.5, 22 * k, 14 * k, "#d8161c", 1);
  }
  const sx = X(11.55);
  const sy = Y(11.55);
  dot(g, sx, sy - 18 * k, 24 * k, "#fff");
  dot(g, sx, sy - 54 * k, 17 * k, "#fff");
  dot(g, sx, sy - 80 * k, 12 * k, "#fff");
  dot(g, sx - 4 * k, sy - 83 * k, 1.8 * k, "#222");
  line(g, [[sx - 8 * k, sy - 79 * k], [sx - 21 * k, sy - 77 * k]], "#e07b2a", 4 * k);
  line(g, [[sx - 14 * k, sy - 58 * k], [sx - 36 * k, sy - 72 * k]], "#4a3524", 3 * k);

  // The gate of the final exam
  const fx = X(FINAL + 0.62);
  const fy = Y(FINAL + 0.62);
  if (fx < w + 400) {
    line(g, [[fx - 120 * k, fy + 5], [fx - 120 * k, fy - 200 * k]], "#7a2f1e", 11 * k);
    line(g, [[fx + 120 * k, fy + 5], [fx + 120 * k, fy - 200 * k]], "#7a2f1e", 11 * k);
    rect(g, fx - 148 * k, fy - 252 * k, 296 * k, 62 * k, "#c3271b", 6);
    g.fillStyle = "#fff";
    g.font = `600 ${Math.round(33 * k)}px Georgia, serif`;
    g.textAlign = "center";
    g.fillText("FINAL EXAM", fx, fy - 210 * k);
    paper(g, fx, fy, k * 0.72, "FINAL", { t: t * 0.4, look: -1, nap: u < FINAL - 0.15 });
    if (u < FINAL - 0.15) bubble(g, fx + 50 * k, fy - 186 * k, "z z z", k * 0.85);
  }

  // The hiker
  const here = u + (scene ? (scene.x * w) / S : 0);
  const hx = X(here);
  const hy = Y(here) + 3;
  const cold = u > 7.5;
  const look = cold ? WINTER : SUMMER;
  const slide = seg(u, 15.75, 15.95) * (1 - seg(u, FINAL - 0.12, FINAL - 0.02));
  if (scene)
    scene.papers.forEach((m) => {
      const v = u + (m.x * w) / S;
      paper(g, X(v), Y(v) + 6, m.k * k * 1.12, m.title, { t, mad: m.mad, look: m.look, tilt: m.tilt });
    });
  if (slide > 0.4) {
    // January: on the back, down the hill, with a calculus book as a sled
    const a = Math.atan2(Y(here + 0.04) - Y(here - 0.04), S * 0.08);
    for (let i = 0; i < 16; i++) {
      const f = (t * 1.6 + i / 16) % 1;
      dot(g, hx - 30 * k - f * 90 * k, hy - Math.sin(f * 3.1) * (18 + rnd(i) * 34) * k, (5 - 4 * f) * k, "#fff");
    }
    g.save();
    g.translate(hx, hy - 3);
    g.rotate(a + Math.sin(t * 13) * 0.03);
    rect(g, -42 * k, -10 * k, 84 * k, 9 * k, "#8c3b28", 3);
    rect(g, -40 * k, -7 * k, 80 * k, 3.5 * k, "#f6eeda");
    person(g, -12 * k, -4 * k, look, { k: k * 0.82, sit: true, lean: -0.18, reach: [22, -158 + Math.sin(t * 9) * 8], far: [-8, -160 - Math.sin(t * 9) * 8], pose: "open", farPose: "open", t, mouth: 5 });
    g.restore();
    bubble(g, hx + 26 * k, hy - 138 * k, "Too late to stop!", k);
  } else {
    const run = scene ? scene.run : 0;
    const amp = scene ? run : Math.min(1, walked);
    const phase = scene ? (scene.x * w) / (run > 1.2 ? 34 : 24) / k : (u * S) / (25 * k);
    const shake = scene && !run && p > 0.3 && p < 0.42 ? Math.sin(t * 40) * 1.6 : 0;
    person(g, hx + shake, hy, look, { k: k * 0.86, face: scene ? scene.face : 1, walk: phase * (scene?.face ?? 1), amp, ...(asking > 0.5 ? { reach: [30, -158 + Math.sin(t * 5) * 4] as number[], pose: "open" as const, wrist: -1.35 + Math.sin(t * 5) * 0.28 } : {}), nod: scene?.say === "Is it gone?" ? -0.05 : 0.03, t });
    if (asking > 0.5) bubble(g, hx + 30 * k, hy - 162 * k, "Are you coming?", k * 1.05);
    else if (scene?.say) bubble(g, hx, hy - 162 * k, scene.say, k * (scene.say === "!" ? 1.7 : 1.05));
    else if (u >= FINAL - 0.02) bubble(g, hx, hy - 162 * k, "I am ready. (I think.)", k * 1.05);
  }

  // Weather in front
  const leaves = seg(u, 1, 3) * (1 - seg(u, 7, 8.4));
  for (let i = 0; i < 46 * leaves; i++) {
    const f = (t * (0.05 + rnd(i) * 0.06) + rnd(i + 8)) % 1;
    const lx = ((rnd(i + 70) * w * 1.3 + Math.sin(t * 1.2 + i) * 40 - u * S * 0.6) % (w * 1.1) + w * 1.1) % (w * 1.1);
    g.save();
    g.translate(lx, f * h);
    g.rotate(t * 1.5 + i);
    g.fillStyle = ["#cf5a24", "#d99a2b", "#a33a1e"][i % 3];
    g.beginPath();
    g.ellipse(0, 0, 7 * k, 3.6 * k, 0, 0, 7);
    g.fill();
    g.restore();
  }
  const rain = seg(u, 6.2, 7) * (1 - seg(u, 8.5, 9.1));
  if (rain > 0) {
    g.strokeStyle = `rgba(225,234,242,${0.5 * rain})`;
    g.lineWidth = 1.5;
    g.beginPath();
    for (let i = 0; i < 150; i++) {
      const ry = ((rnd(i) + t * (1.3 + rnd(i + 4) * 0.5)) % 1) * h;
      const rx = ((rnd(i + 300) * w * 1.2 - ry * 0.16 - u * S * 0.5) % (w * 1.1) + w * 1.1) % (w * 1.1);
      g.moveTo(rx, ry);
      g.lineTo(rx - 4, ry + 22);
    }
    g.stroke();
  }
  const snow = seg(u, 8.9, 10) * (1 - seg(u, 13.8, 14.5) * 0.8);
  for (let i = 0; i < 190 * snow; i++) {
    const d = 0.4 + rnd(i + 5);
    const ny = ((rnd(i) + t * 0.05 * d) % 1) * h;
    const nx = ((rnd(i + 90) * w * 1.2 + Math.sin(t * 0.8 + i) * 18 - u * S * d * 0.7) % (w * 1.1) + w * 1.1) % (w * 1.1);
    dot(g, nx, ny, 1.2 + d * 1.7, "rgba(255,255,255,.9)");
  }
  // Inside a building: the picture opens like a door around the hiker
  const inside = exam === "hall" || exam === "library" ? seg(p, 0.05, 0.14) * (1 - seg(p, 0.9, 0.97)) : 0;
  if (inside > 0) {
    const cx = hx + 60 * k;
    const cy = hy - 90 * k;
    g.save();
    g.beginPath();
    g.arc(cx, cy, inside * Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) * 1.02, 0, 7);
    g.clip();
    const s = clamp((p - 0.1) / 0.82);
    if (exam === "hall")
      hallInside(g, w, h, s, t, (n, x, y) => {
        const go = s > 0.08 && s < 0.4 ? 0.9 : 0;
        person(g, x, y, look, { k: n, walk: x / (25 * n), amp: go, nod: 0.03, t });
        const say = s < 0.36 ? undefined : s < 0.56 ? "So many chairs." : s < 0.74 ? "All of them are taken." : "Sorry. Sorry. Sorry.";
        if (say) bubble(g, Math.max(x + 40 * n, w < 700 ? 150 : 0), y - 184 * n, say, Math.min(1.15, k * 1.35));
      });
    else
      readingRoom(g, w, h, s, t, h * (w < 700 ? 0.58 : 0.66), (n, x, y) => {
        const go = s > 0.07 && s < 0.79;
        const end = seg(s, 0.84, 0.9);
        const LINES: [number, string][] = [
          [0.1, "Is this one free?"],
          [0.24, "And this one?"],
          [0.36, "Oh, sorry. Sleep well."],
          [0.5, "This is a coat."],
          [0.62, "It was a long five minutes."],
          [0.78, "Even the cat has a chair."],
          [0.86, "..."],
          [2, "The floor is free."],
        ];
        if (end > 0.5) {
          // On the floor, with the book
          g.save();
          g.translate(x, y);
          rect(g, -14 * n, -20 * n, 34 * n, 20 * n, "#c08f35", 7 * n);
          person(g, 0, 26 * n, { ...look, pack: undefined }, { k: n, sit: true, lean: -0.05, nod: 0.16, reach: [44, -98], far: [40, -96], pose: "flat", farPose: "flat", t });
          rect(g, 34 * n, -78 * n, 30 * n, 5 * n, "#f4eedd", 1);
          rect(g, 34 * n, -74 * n, 30 * n, 4 * n, "#8c3b28", 1);
          g.restore();
        } else person(g, x, y, look, { k: n, walk: (seg(s, 0.06, 0.8) * 214 * 7.2) / 25, amp: go ? 0.9 : 0, nod: 0.06, t });
        bubble(g, x + 20 * n, y - (end > 0.5 ? 150 : 186) * n, LINES.find((l) => s < l[0])![1], Math.min(1.15, k * 1.35));
      });
    g.restore();
  }
  film(g, w, h, t, 0.42, 0.25);
  return scene;
}

const LETTERS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const START = Date.UTC(2026, 8, 28);
/** Days with something on them, counted from September 28. */
const MARKS: Record<number, string> = { 26: "Midterm 1", 31: "Holiday", 61: "Midterm 2", 94: "Last classes", 95: "New Year", 101: "Final" };
const dayOf = (u: number) => Math.floor(u > LIBRARY ? mix(98, 101.2, clamp((u - LIBRARY) / (FINAL - 0.6 - LIBRARY))) : u > NEW_YEAR ? mix(95, 98, (u - NEW_YEAR) / (LIBRARY - NEW_YEAR)) : u * 7 + 0.001);

type Mode = "ask" | "walk" | "info";

/** The page of the course. It first asks what the visitor wants: the walk or only the information. */
export function Hike({ title, children }: { title: string; children: ReactNode }) {
  const run = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const alert = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("ask");
  const [day, setDay] = useState(0);
  const now = useRef<Mode>("ask");
  useEffect(() => {
    now.current = mode;
  }, [mode]);

  const choose = useCallback((m: Mode) => {
    setMode(m);
    history.replaceState(null, "", m === "ask" ? location.pathname : `#${m}`);
    scrollTo({ top: 0, behavior: "instant" });
  }, []);

  useEffect(() => {
    const read = () => {
      if (location.hash === "#walk" || location.hash === "#info") setMode(location.hash.slice(1) as Mode);
    };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);

  useEffect(() => {
    if (mode === "info") return;
    // React clears the refs before it stops the loop, so the loop keeps the elements itself.
    const el = run.current!;
    const warn = alert.current!;
    const cv = canvas.current!;
    const g = cv.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let q = -1;
    let walked = 0;
    let ask = now.current === "ask" ? 1 : 0;
    let shown = -1;
    let raf = 0;
    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame);
      const h = cv.clientHeight;
      const w = document.documentElement.clientWidth;
      const r = el.getBoundingClientRect();
      if (r.bottom < h * 0.92) el.dataset.past = "";
      else delete el.dataset.past;
      if (r.bottom < 0) {
        cv.style.transform = "translateY(-100%)";
        return;
      }
      const asking = now.current === "ask";
      ask = still ? Number(asking) : mix(ask, Number(asking), 0.07);
      const to = asking ? 0 : clamp((60 - r.top) / Math.max(1, r.height - h + 60));
      const old = q;
      q = q < 0 || still ? to : q + (to - q) * 0.12;
      walked = mix(walked, Math.min(1, Math.abs(q - old) * 2600), 0.15);
      const d = Math.min(2, devicePixelRatio || 1);
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) {
        cv.width = Math.round(w * d);
        cv.height = Math.round(h * d);
      }
      cv.style.transform = `translateY(${Math.min(0, r.bottom - h)}px)`;
      g.setTransform(d, 0, 0, d, 0, 0);
      const t = still ? 0 : ms / 1000;
      const scene = draw(g, w, h, q, t, walked * 0.8, ask);
      const { u, exam, p } = when(q);
      const today = dayOf(u);
      if (today !== shown) {
        shown = today;
        setDay(today);
        el.style.setProperty("--hike-ink", today >= 91 && today < 97 ? "#fff" : "#1f2a26");
      }
      el.dataset.inside = String((exam === "hall" || exam === "library") && p > 0.07 && p < 0.95);
      el.dataset.exam = String(exam === 1 || exam === 2);
      if (exam === 1 || exam === 2) {
        const [a, b] = exam === 1 ? ["Midterm 1", "Saturday, October 24, 11:00"] : ["Midterm 2", "Saturday, November 28, 11:00"];
        if (warn.firstElementChild!.textContent !== a) {
          warn.firstElementChild!.textContent = a;
          warn.lastElementChild!.textContent = b;
        }
      }
      const v = scene?.alert ?? 0;
      const s = warn.style;
      s.visibility = v > 0.01 ? "visible" : "hidden";
      s.transform = `translateX(-50%) translateX(${Math.sin(t * 55) * 5 * v}px) scale(${0.4 + 0.6 * v}) rotate(${Math.sin(t * 31) * 1.2}deg)`;
      s.opacity = String(v);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  const i = Math.floor(day / 7);
  const week = WEEKS[i];
  const photo = PHOTOS.findLast((x) => day >= x.from)!;
  const [first, ...rest] = week ? week.items.map((x) => x[1]) : ["Final exam"];
  return (
    <main>
      {mode === "info" ? (
        <p className={styles.again}>
          <button type="button" onClick={() => choose("walk")}>
            Take the walk instead
          </button>
        </p>
      ) : (
        <div className={styles.run} data-mode={mode} ref={run}>
          <canvas className={styles.canvas} ref={canvas} aria-hidden />
          <div className={styles.head}>
            {mode === "ask" ? (
              <>
                <h1>{title}</h1>
                <p>The semester is a walk from September to January. What do you need?</p>
                <div className={styles.choice}>
                  <button type="button" onClick={() => choose("walk")}>
                    Take a walk
                  </button>
                  <button type="button" onClick={() => choose("info")}>
                    I just need the information
                  </button>
                </div>
              </>
            ) : (
              <>
                <p>{week ? `Week ${i + 1}, ${week.dates}` : "Thursday, January 7, 2027, 09:30"}</p>
                <h1>{first}</h1>
                <p>{week ? rest.join(", ") : "All the way down, and then one gate. Good luck."}</p>
                <button type="button" className={styles.skip} onClick={() => choose("info")}>
                  Only the information
                </button>
              </>
            )}
          </div>
          {mode === "walk" ? (
            <figure className={styles.photo} key={photo.src}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/metu/${photo.src}`} alt={photo.text} />
              <figcaption>
                {photo.text}{" "}
                <a href={photo.page} target="_blank" rel="noreferrer">
                  {photo.credit}
                </a>
              </figcaption>
            </figure>
          ) : null}
          <div className={styles.alert} ref={alert} aria-hidden>
            <b />
            <span />
          </div>
          {mode === "walk" ? (
            <div className={styles.plan}>
              <ol className={styles.days}>
                {LETTERS.map((l, j) => {
                  const n = i * 7 + j;
                  const at = new Date(START + n * 864e5);
                  return (
                    <li key={l} data-today={n === day || undefined} data-mark={MARKS[n] ? "" : undefined} data-off={j > 4 && !MARKS[n] ? "" : undefined}>
                      <span>{l}</span>
                      <b>{at.getUTCDate()}</b>
                      <i>{MARKS[n] ?? at.toLocaleString("en-US", { month: "short", timeZone: "UTC" })}</i>
                    </li>
                  );
                })}
              </ol>
              <div className={styles.problems}>
                {week?.notes.map((x) => (
                  <p key={x} className={styles.note}>
                    {x}
                  </p>
                ))}
                {week ? (
                  week.items.map(([s, name, p]) => (
                    <p key={s + name}>
                      <b>
                        {s} {name}
                      </b>
                      {p ? <span>{p}</span> : null}
                    </p>
                  ))
                ) : (
                  <p>
                    <b>Everything from September to December</b>
                    <span>No suggested problems this week. Do the old ones again.</span>
                  </p>
                )}
              </div>
            </div>
          ) : null}
        </div>
      )}
      <div className={styles.info} data-mode={mode}>
        {children}
      </div>
    </main>
  );
}
