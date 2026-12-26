"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { clamp, ease, film, mix, near, rnd, seg, veil, type G } from "../story/art";
import { hatch, LEAD, man, oval, paper, PENCIL, rough, SCARF, tortoise, write } from "../story/sketch";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";

/** turn: quarter turns of the house; at: when the last one began. song: when the music began, or 0. */
type Play = { turn: number; from: number; at: number; song: number };
const PALE = "#d4d2cb";

/** An empty frame of a door, with its foot at (0, 0). */
function door(g: G, sign: string, open = 0) {
  rough(g, [[-27, 0], [-27, -84], [27, -84], [27, 0]], { w: 2.4, fill: open ? "#2c2c30" : PALE }); if (open < 1) { const x = mix(25, -14, open); rough(g, [[-25, 0], [-25, -82], [x, -82 + open * 9], [x, -open * 9]], { close: true, fill: PALE, w: 1.6 }); if (!open) { for (const y of [-72, -36]) rough(g, [[-17, y], [17, y], [17, y + 26], [-17, y + 26]], { close: true, w: 1.1 }); rough(g, oval(18, -42, 2.4), { w: 1.6 }); } } write(g, sign, 0, -96, 19);
}
function lamp(g: G, x: number, y: number, t: number) { rough(g, [[x, y - 190], [x, y]], { w: 1.4 }); rough(g, [[x - 28, y + 22], [x - 10, y], [x + 10, y], [x + 28, y + 22]], { close: true, fill: PALE, w: 2 }); rough(g, oval(x, y + 30, 9), { fill: "#fbf4d8", w: 1.5 }); for (let i = 0; i < 9; i++) { const a = mix(0.25, 2.9, i / 8), r = 24 + 4 * Math.sin(t * 3 + i); rough(g, [[x + Math.cos(a) * r, y + 30 + Math.sin(a) * r], [x + Math.cos(a) * (r + 17), y + 30 + Math.sin(a) * (r + 17)]], { w: 1.1, c: LEAD }); } }

/** Stairs that go down, and stand on stairs. */
function down(g: G, z: number, t: number) {
  const S = 62, R = 40, go = t * 0.55, k = go % 1, n0 = Math.floor(go);
  for (let i = 9; i >= -4; i--) { const x = (i - k) * S - 30, y = (i - k) * R + 20, a = clamp(1.15 - Math.abs(i - k) * 0.17); if (a <= 0) continue; g.save(); g.globalAlpha *= a; const b = [[x, y], [x + S, y], [x + S, y + 118], [x, y + 118]]; rough(g, b, { close: true, fill: "#dddbd4", w: 1.9, twice: false }); hatch(g, [[x, y + 12], [x + 17, y + 12], [x + 17, y + 118], [x, y + 118]], { gap: 5, angle: 0.5 }); if ((i + n0) % 2 === 0) write(g, "because", x + S / 2 + 1, y + 24, 14); g.restore(); }
  man(g, 0, 20 + (k < 0.5 ? -4 : 0) * Math.sin(k * 6.28) - R * 0.02, 1.25, { walk: go * Math.PI, amp: 0.8, look: 0.4, t }); void z;
}

/** The stairs of Penrose. Two sides are longer, and what is missing at the end is hidden in the drawing. */
const SIDES = [5, 5, 2, 2], M = 3, SUM = 14, L = 54, CX = 0.866 * L, CY = 0.5 * L, RISE = (2 * M * CY) / SUM;
const TILES = (() => { const o: { x: number; y: number; h: number }[] = []; let x = 0, y = 0, h = 0; SIDES.forEach((n, s) => { const d = [[1, 0], [0, 1], [-1, 0], [0, -1]][s]; for (let i = 0; i < n; i++) { o.push({ x, y, h: h++ }); x += d[0]; y += d[1]; } }); return o; })();
const at = (p: { x: number; y: number; h: number }) => [(p.x - p.y) * CX - 0.5 * CX, (p.x + p.y) * CY - p.h * RISE - 118];
function loop(g: G, t: number) {
  const go = (t * 0.7) % SUM, i = Math.floor(go), f = go - i, A = TILES[i], B = TILES[(i + 1) % SUM], a = at(A), b = i === SUM - 1 ? [at(B)[0], at(B)[1]] : at(B), who = f < 0.5 ? A : B, deep = who.x + who.y;
  const him = () => man(g, mix(a[0], b[0], f), mix(a[1], b[1], ease(clamp(f * 1.6 - 0.2))) + 2, 0.72, { walk: go * Math.PI, amp: 0.8, face: b[0] >= a[0] ? 1 : -1, t }); let done = false;
  [...TILES].sort((p, q) => p.x + p.y - q.x - q.y).forEach((p) => { if (!done && p.x + p.y > deep) { him(); done = true; } const [x, y] = at(p), H = 104, top = [[x, y - CY], [x + CX, y], [x, y + CY], [x - CX, y]], l = [[x - CX, y], [x, y + CY], [x, y + CY + H], [x - CX, y + H]], r = [[x, y + CY], [x + CX, y], [x + CX, y + H], [x, y + CY + H]]; rough(g, l, { close: true, fill: "#c4c2bb", w: 1.4, twice: false }); hatch(g, l, { gap: 6, angle: 1.1 }); rough(g, r, { close: true, fill: "#dad8d1", w: 1.4, twice: false }); rough(g, top, { close: true, fill: "#f0eee7", w: 1.8, twice: false }); });
  if (!done) him();
}
/** A floor that nobody may ask about. */
function carpet(g: G, t: number) {
  const y = 90 + Math.sin(t * 0.8) * 5; g.save(); g.translate(0, y); const c = [[-150, 0], [150, -6], [176, 22], [-128, 30]]; rough(g, c, { close: true, fill: "#bdb9b0", w: 2.2 }); hatch(g, c, { gap: 7, cross: true, angle: -0.5 }); for (let i = 0; i < 12; i++) rough(g, [[-128 + i * 27.6, 29 - i * 0.7], [-131 + i * 27.6, 42 + Math.sin(t * 2 + i) * 3]], { w: 1.5 });
  man(g, -34, 13, 1.35, { look: 0.55, arm: 0.35, t }); tortoise(g, 88, 14, 1.15, { t, face: -1, up: 0.7 }); rough(g, [[-122, 6], [-122, -106]], { w: 3 }); g.translate(-122, -128); g.rotate(-0.05); rough(g, [[-72, -34], [72, -34], [72, 32], [-72, 32]], { close: true, fill: PALE, w: 2 }); write(g, "Please do not look", 0, -6, 16); write(g, "under the carpet", 0, 16, 16); g.restore();
  for (let i = 0; i < 10; i++) { const u = (t * 0.12 + rnd(i)) % 1; g.save(); g.globalAlpha *= 0.5 * (1 - u); rough(g, [[-130 + rnd(i + 5) * 280, 140 + u * 130], [-130 + rnd(i + 5) * 280, 156 + u * 130]], { w: 1.2, c: LEAD, twice: false }); g.restore(); }
}
/** The room that the reader can turn. He falls on what was a wall. */
const DOORS = ["and why this?", "see door one", "because it is so", ""], A = 205;
function room(g: G, t: number, p: Play) {
  const u = t ? clamp((t - p.at) / 1.15) : 1, a = mix(p.from, p.turn, ease(u)) * (Math.PI / 2), floor = (x: number) => Math.min(...[0, 1, 2, 3].map((k) => { const q = a + (k * Math.PI) / 2; return Math.cos(q) > 0.02 ? (A - x * Math.sin(q)) / Math.cos(q) : 9e9; })), fly = Math.sin(Math.PI * u);
  g.save(); g.rotate(a); const q = [[-A, -A], [A, -A], [A, A], [-A, A]], B = A + 26, o = [[-B, -B], [B, -B], [B, B], [-B, B]]; rough(g, o, { close: true, fill: "#b7b5ae", w: 2.6 }); hatch(g, o, { gap: 6, cross: true }); rough(g, q, { close: true, fill: "#eeece5", w: 2.4 });
  for (let i = 0; i < 4; i++) { g.save(); g.rotate((-i * Math.PI) / 2); g.translate(i === 3 ? 92 : 104, A - 1); if (i === 3) { g.scale(0.5, 0.5); door(g, "", 0.75); } else door(g, DOORS[i], i === 1 ? 0.5 : 0); g.restore(); }
  for (const [x, y] of [[-150, -20], [24, 30]]) { rough(g, [[x, y], [x + 74, y], [x + 74, y + 13], [x, y + 13]], { close: true, fill: PALE, w: 1.7 }); hatch(g, [[x, y], [x + 74, y], [x + 74, y + 13], [x, y + 13]], { gap: 5 }); }
  g.restore(); const s = Math.sign(p.turn - p.from) || 1; man(g, -30 + s * fly * 18, floor(-30 + s * fly * 18) - 2 - fly * 14, 1.12, { fall: fly, look: -0.1, arm: 0.3 + fly * 2, far: -0.2 - fly * 2, t }); tortoise(g, -122 + fly * 40, floor(-122 + fly * 40) - 1 - fly * 14, 0.92, { t, up: 0.6 });
}
/** Five lines that close, and a tune that climbs on them for ever. */
function canon(g: G, t: number, p: Play) {
  const P = (u: number, r: number) => { const a = u * 6.283 - 1.57; return [Math.cos(a) * r, Math.sin(a) * r * 0.86 - 6]; }; for (let i = 0; i < 5; i++) rough(g, Array.from({ length: 49 }, (_, j) => P(j / 48, 132 + i * 17)), { w: 1.3, r: 1.1, twice: false });
  const beat = p.song && t ? (t - p.song) / 0.42 : t * 1.2; for (let i = 0; i < 24; i++) { const on = ((i - beat) % 24 + 24) % 24, hot = on > 23, u = i / 24, [x, y] = P(u, 132 + ((i * 3) % 12) * 6.2), k = hot ? 1.35 : 1; g.save(); g.translate(x, y); g.rotate(u * 6.283); g.scale(k, k); rough(g, oval(0, 0, 7.4, 5.2, 9), { fill: hot && p.song ? SCARF : PENCIL, c: hot && p.song ? SCARF : PENCIL, w: 1.2 }); rough(g, [[7, -1], [7, -34]], { w: 1.7, c: hot && p.song ? SCARF : PENCIL }); g.restore(); }
  man(g, -6, 72, 1.02, { arm: 1.9 + Math.sin(beat * 3.14) * 0.5, far: 1.2 - Math.sin(beat * 3.14) * 0.4, look: -0.3, t });
}
/** A door with a sentence about itself. */
function kurt(g: G, z: number, t: number) { g.save(); g.translate(66, 208); g.scale(2.9, 3.1); rough(g, [[-27, 0], [-27, -84], [27, -84], [27, 0]], { close: true, fill: PALE, w: 0.9, r: 0.6 }); hatch(g, [[-27, 0], [-27, -84], [-21, -84], [-21, 0]], { gap: 2.4, w: 0.5 }); rough(g, oval(20, -38, 2.2), { w: 0.8, r: 0.4 }); rough(g, [[20, -33], [20, -28]], { w: 1.2, r: 0.3 }); g.restore();
  g.save(); g.translate(66, -8); g.rotate(-0.03); rough(g, [[-62, -46], [62, -46], [62, 42], [-62, 42]], { close: true, fill: "#f6f4ec", w: 2 }); ["There is no key", "to this door", "in this house."].forEach((s, i) => write(g, s, 0, -18 + i * 24, 17)); g.restore(); rough(g, [[-250, 208], [250, 208]], { w: 2.4 }); man(g, -112, 206, 1.4, { arm: 1.35, look: -0.12, t }); const k = Math.sin(t * 1.3) * 0.15; g.save(); g.translate(-50, 122); g.rotate(k); for (let i = 0; i < 5; i++) { g.save(); g.rotate(-0.7 + i * 0.35); rough(g, [[0, 4], [0, 32], [6, 32], [6, 27], [0, 26]], { w: 1.7, r: 0.8 }); g.restore(); } rough(g, oval(0, 0, 7), { w: 1.8 }); g.restore(); void z; }
/** A picture in which somebody looks at this picture. */
function gallery(g: G, t: number) {
  const q = 0.36, u = t ? (t * 0.13) % 1 : 0, Z = Math.pow(1 / q, u), fx = 78 / (1 - q), fy = -52 / (1 - q); g.save(); g.beginPath(); g.rect(-262, -230, 524, 460); g.clip(); g.translate(fx, fy); g.scale(Z, Z); g.translate(-fx, -fy);
  for (let i = 0; i < 4; i++) { const w = 262, h = 230; rough(g, [[-w, -h], [w, -h], [w, h], [-w, h]], { close: true, fill: i % 2 ? "#dcdad3" : "#ebe9e2", w: 2.6 }); hatch(g, [[-w, h - 52], [w, h - 52], [w, h], [-w, h]], { gap: 8, angle: 0.1 }); man(g, -128, h - 26, 1.75, { arm: 1.1, look: -0.05, t: t + i }); rough(g, [[78 - w * q - 9, -52 - h * q - 9], [78 + w * q + 9, -52 - h * q - 9], [78 + w * q + 9, -52 + h * q + 9], [78 - w * q - 9, -52 + h * q + 9]], { close: true, fill: "#8f8d86", w: 2.6 }); write(g, "How it works", 78, 62, 17); g.translate(78, -52); g.scale(q, q); }
  g.restore(); rough(g, [[-262, -230], [262, -230], [262, 230], [-262, 230]], { close: true, w: 3.4 });
}
/** The house is a boat, and it is repaired on the sea. */
function boat(g: G, t: number) {
  const r = Math.sin(t * 0.8) * 0.045, y = Math.sin(t * 1.1) * 6; const wave = (b: number, o: number, c: string) => { const q = Array.from({ length: 29 }, (_, i) => [-330 + i * 23.6, b + Math.sin(i * 0.8 + t * 1.3 + o) * 7]); g.beginPath(); for (const [x, y] of [...q, [332, b + 200], [-330, b + 200]]) g.lineTo(x, y); const F = g.createLinearGradient(0, b, 0, b + 130); F.addColorStop(0, c); F.addColorStop(1, "rgba(200,199,194,0)"); g.fillStyle = F; g.fill(); rough(g, q, { w: 1.6 }); };
  wave(88, 2, "#c6c5c0"); g.save(); g.translate(0, y); g.rotate(r); const hull = [[-196, 40], [196, 34], [150, 124], [-136, 126]]; rough(g, [[-20, 42], [-16, -214]], { w: 4.4 }); const sail = [[-8, -204], [124, -46], [-6, -30]]; rough(g, sail, { close: true, fill: "#f3f1ea", w: 2 }); hatch(g, [[-8, -204], [30, -158], [18, -34], [-6, -30]], { gap: 7 }); rough(g, [[40, -112], [74, -112], [72, -78], [42, -80]], { close: true, fill: PALE, w: 1.3 });
  man(g, 76, 40, 1.1, { arm: 1.0 + Math.sin(t * 5) * 0.28, look: 0.5, face: 1, t }); tortoise(g, -120, 41, 1.15, { t, up: 0.8, face: -1 }); rough(g, hull, { close: true, fill: "#cbc9c2", w: 2.6 }); for (const v of [62, 84, 105]) rough(g, [[-190 + (v - 40) * 0.62, v], [190 - (v - 40) * 0.5, v - 3]], { w: 1.4 }); hatch(g, [[-190, 62], [-60, 62], [-60, 126], [-136, 126]], { gap: 6 }); rough(g, [[112, 36], [168, 34], [164, 58], [112, 60]], { close: true, fill: "#f6f4ec", w: 1.9 }); g.restore(); wave(120, 0, "#d3d1cb"); wave(150, 4, "#dedcd6");
}

function draw(g: G, w: number, h: number, z: number, t: number, p: Play) {
  paper(g, w, h); const wide = w > 860, s = wide ? Math.min((w * 0.48) / 560, (h * 0.84) / 560) : Math.min((w * 0.94) / 560, (h * 0.47) / 520), cx = wide ? w * 0.71 : w * 0.5, cy = h * (wide ? 0.54 : 0.71);
  // from one scene to the next the world turns, like the room
  const show = (n: number, f: () => void) => { const a = n === 0 ? 1 - seg(z, 0.35, 0.65) : near(z, n, 0.36); if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(cx, cy); g.rotate((z - n) * 0.85 * seg(Math.abs(z - n), 0.08, 0.5)); g.scale(s, s); f(); g.restore(); };
  show(0, () => { g.rotate(t * 0.06); for (let i = 0; i < 4; i++) { g.save(); g.rotate((i * Math.PI) / 2); const wall = [[-96, -96], [96, -96], [96, 0], [0, 0]]; rough(g, wall.slice(0, 2), { w: 3 }); hatch(g, [[-96, -96], [96, -96], [70, -70], [-70, -70]], { gap: 6 }); g.translate(i % 2 ? 46 : -40, -98); if (i === 0) man(g, 0, 0, 0.95, { walk: t * 2.4, amp: 0.7, t }); else if (i === 1) door(g, ""); else if (i === 2) tortoise(g, 0, 0, 1, { t, walk: t * 2 }); else { rough(g, [[0, 0], [0, -74]], { w: 4 }); for (let k = 0; k < 7; k++) rough(g, [[0, -34 - k * 6], [(k % 2 ? 1 : -1) * (34 - k * 3), -52 - k * 8]], { w: 1.8 }); } g.restore(); } });
  show(1, () => { rough(g, [[-260, 190], [260, 190]], { w: 2.4 }); lamp(g, 24, -120, t); man(g, -76, 189, 1.65, { look: -0.7, arm: 0.5, t }); tortoise(g, 128, 189, 1.7, { t, face: -1, up: 0.9 }); });
  show(2, () => down(g, z, t)); show(3, () => loop(g, t)); show(4, () => carpet(g, t)); show(5, () => { g.scale(0.94, 0.94); room(g, t, p); }); show(6, () => canon(g, t, p)); show(7, () => kurt(g, z, t)); show(8, () => gallery(g, t)); if (z > 8.5) show(9, () => boat(g, t));
  veil(g, w, h, "#e8e6df", 0.55); film(g, w, h, t, 0.35, 0);
}

const SAY = [
  "The first door leads to another door, and this one to another. You always get a reason, and you are never finished. (Bring something to eat.)",
  "This door is open, and behind it is the first room. It explains itself very well. (You have been here. (The lamp is still on.))",
  "This door does not open. It is very well painted. Behind it is a wall, and the wall says that it needs no reason. (Most people stop here. (There is a chair.))",
  "Here is a small door without a name. It leads outside, and outside there is no floor at all. (We will come back to it. (Bring a coat.))",
];
function Turn({ turn }: { turn: (by: number) => number }) {
  const [v, setV] = useState(0), go = (by: number) => setV(turn(by));
  return (
    <>
      <p>So the house has three ways to answer. Turn it, and see where he falls.</p>
      <div className={styles.choices}><button type="button" onClick={() => go(-1)}>Turn it left</button><button type="button" onClick={() => go(1)}>Turn it right</button></div>
      <div className={styles.answer} aria-live="polite"><Tell key={v}>{SAY[v]}</Tell></div>
    </>
  );
}
/** Every tone is eight octaves at once, loud in the middle and silent at both ends. After twelve steps the scale is where it was. */
function Song({ mark }: { mark: (on: boolean) => void }) {
  const [on, setOn] = useState(false), stop = useRef<(() => void) | null>(null); useEffect(() => () => stop.current?.(), []);
  const play = () => {
    if (stop.current) { stop.current(); return; } const c = new AudioContext(), out = c.createGain(); out.gain.value = 0.16; out.connect(c.destination); let n = 0, next = c.currentTime + 0.05;
    const tone = () => { while (next < c.currentTime + 0.5) { for (let k = 0; k < 8; k++) { const o = k + (n % 12) / 12, v = Math.exp(-((o - 3.9) ** 2) / 2.6), q = c.createOscillator(), a = c.createGain(); q.type = "triangle"; q.frequency.value = 32.7 * 2 ** o; a.gain.setValueAtTime(0, next); a.gain.linearRampToValueAtTime(v * 0.34, next + 0.02); a.gain.exponentialRampToValueAtTime(0.0004, next + 0.46); q.connect(a).connect(out); q.start(next); q.stop(next + 0.5); } n++; next += 0.42; } };
    tone(); const id = setInterval(tone, 120), hush = () => { if (document.hidden) stop.current?.(); }; document.addEventListener("visibilitychange", hush); stop.current = () => { clearInterval(id); document.removeEventListener("visibilitychange", hush); void c.close(); stop.current = null; setOn(false); mark(false); }; setOn(true); mark(true);
  };
  return (
    <>
      <p>Bach wrote a canon that climbs. Each time it ends one tone higher than it began, and after six times it is home again. Here is a simpler trick of this kind.</p>
      <div className={styles.choices}><button type="button" aria-pressed={on} onClick={play}>{on ? "Stop" : "Play it"}</button></div>
      <div className={styles.answer} aria-live="polite">{on ? <Tell>It goes up. It goes up again. It has never been higher than at the beginning. (You can check. (Nobody can check for long.))</Tell> : <Tell>(It makes a sound. (Please think of the other people in the room.))</Tell>}</div>
    </>
  );
}

export function HouseStory({ children }: { children: React.ReactNode }) {
  const play = useRef<Play>({ turn: 0, from: 0, at: -9, song: 0 }), clock = useRef(0);
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => { clock.current = t; draw(g, w, h, z, t, play.current); }, []);
  const turn = useCallback((by: number) => { const p = play.current; p.from = p.turn; p.turn += by; p.at = clock.current; return ((p.turn % 4) + 4) % 4; }, []), mark = useCallback((on: boolean) => { play.current.song = on ? clock.current || 1 : 0; }, []);
  const steps: Step[] = [
    { kind: "title", body: <><h1>The house without a ground floor</h1><Tell>A story about the word “because”. (Please hold on to the page.)</Tell></> },
    { body: <Tell>A man lives in a house, and one evening he asks why the lamp is on. Because of the switch, says the tortoise. And why the switch? Because of the wire. And why the wire? (The tortoise is very patient. (It has done this before, with somebody faster.))</Tell> },
    { body: <Tell>He wants to go down to the last reason, the one that carries the house. So he takes the stairs. Every stair stands on another stair. (He has been walking since the third sentence. (He is not lower. He is only later.))</Tell> },
    { body: <Tell note={<>The drawing uses the stairs of Lionel and Roger Penrose from 1958. Escher made them into a building in 1960, <i>Ascending and Descending</i>.</>}>On another floor, the reasons are more friendly. This one holds that one, and that one holds the next, and the last one holds the first. Everything here has a reason. (He meets a man with the same gray beard. (He finds him a little boring.))</Tell> },
    { body: <Tell>And in one room there is simply a floor. It is there because it is there. One can stand on it, put a table on it, and be happy. (What is under the carpet? (Now look what you have done.))</Tell> },
    { body: <Turn turn={turn} /> },
    { body: <Song mark={mark} /> },
    { body: <Tell note={<>This is a picture of Gödel’s first incompleteness theorem, and pictures leave things out. The notes at the end say which. The story of the sentence itself is <Link href="/blog/a-sentence-that-talks-about-itself/">here</Link>.</>}>One door has a sign: there is no key to this door in this house. Suppose that one of his keys fits. Then the sign is wrong, and this house never hangs up a wrong sign. So no key fits, and the sign is right. (He knows this, and no key told him. (Where was he standing when he saw it?))</Tell> },
    { body: <Tell>We build a machine that nobody understands. So we build a second machine that explains the first one, with a nice picture. The man looks at the picture for a long time. (Who explains the second machine? (In the picture, somebody is asking this, too.))</Tell> },
    { body: <Tell note={<>Otto Neurath wrote that we are like sailors who must rebuild their ship on the open sea, and can never take it apart in a dock.</>}>In the end he goes out through the small door. The house has no ground floor because it is a boat. You cannot take out all the planks and ask what carries them. But you can stand on some of them and repair one. (The tortoise steers. (Do not ask why.))</Tell> },
  ];
  return <Story steps={steps} draw={scene} theme={{ "--story-ink": "#232323", "--story-back": "#efefef", "--story-panel": "rgba(234,234,234,.92)" } as React.CSSProperties}>{children}</Story>;
}
