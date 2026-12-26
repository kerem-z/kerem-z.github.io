"use client";

import { useCallback, useRef, useState } from "react";
import { clamp, film, mix, near, rnd, seg, veil, type G } from "../story/art";
import { hatch, man, oval, paper, PENCIL as INK, rough, tortoise, write } from "../story/sketch";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";
import ideas from "./ideas.module.css";

const DIM = "rgba(35,35,38,.62)", W0 = 2 * Math.PI, H = 0.004;
/** b: how light the beam is next to the pendulums. c: how much it rubs. */
const HANG = [
  { name: "Each on its own wall", b: 0, c: 1 },
  { name: "On one heavy beam", b: 0.12, c: 14 },
  { name: "On a light board that rolls", b: 0.03, c: 0.3 },
];
type Pair = { a: number[]; v: number[]; x: number; u: number; mode: number; t: number; d: number };
/** The heavy beam starts as he found it, against each other. */
const start = (mode: number, found = false): Pair => ({ a: [0.3, found ? -0.3 : 0.14], v: [0, found ? 0.1 : -1.6], x: 0, u: 0, mode, t: -1, d: 1.6 });
/** Two pendulums with a small push in every swing, and the beam that carries both. Newton does the rest. */
function swing(p: Pair, dt: number) {
  const { b, c } = HANG[p.mode];
  for (let n = Math.round(dt / H); n > 0; n--) {
    const f = p.a.map((q, i) => -((W0 * (1 + (i ? -1 : 1) * 0.0012)) ** 2) * Math.sin(q) - 0.6 * ((q / 0.25) ** 2 - 1) * p.v[i]), X = (-c * p.u - b * (f[0] + f[1])) / (1 - 2 * b);
    for (const i of [0, 1]) { p.v[i] += (f[i] - X) * H; p.a[i] += p.v[i] * H; } p.u += X * H; p.x += p.u * H;
  }
  if (p.mode === 0) p.x = p.u = 0; p.x *= 0.9995; const f = (i: number) => Math.atan2(-p.v[i] / W0, p.a[i]); let d = f(1) - f(0); d = Math.abs(((d + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); p.d = d;
}

function clock(g: G, x: number, y: number, a: number, k: number, t: number) {
  g.save(); g.translate(x, y); g.scale(k, k);
  const box = [[-46, 0], [46, 0], [46, 92], [34, 104], [-34, 104], [-46, 92]], roof = [[-54, 0], [0, -30], [54, 0]];
  g.save(); g.translate(0, 82); g.rotate(-a * 1.15); rough(g, [[0, 0], [0, 128]], { w: 2.4 }); const bob = oval(0, 140, 17, 17, 14); rough(g, bob, { close: true, fill: "#a9a7a2", w: 2 }); hatch(g, bob, { gap: 4.5 }); g.restore();
  rough(g, box, { close: true, fill: "#dedcd5", w: 2.1 }); hatch(g, [[-46, 78], [46, 78], [46, 92], [34, 104], [-34, 104], [-46, 92]], { gap: 5 }); rough(g, roof, { close: true, fill: "#bdbbb6", w: 2.1 }); hatch(g, roof, { gap: 5.5 });
  rough(g, oval(0, 42, 32, 32, 18), { close: true, fill: "#f6f4ec", w: 1.8 }); for (let i = 0; i < 12; i++) { const u = (i / 12) * 6.283; rough(g, [[Math.cos(u) * 26, 42 + Math.sin(u) * 26], [Math.cos(u) * 29, 42 + Math.sin(u) * 29]], { w: 1.4, twice: false }); }
  for (const [l, s] of [[21, 0.05], [14, 0.0042]]) { const u = t * s - 0.9 + l * 0.1; rough(g, [[0, 42], [Math.cos(u) * l, 42 + Math.sin(u) * l]], { w: 2 }); } g.restore();
}
/** What carries the clocks, and the clocks. */
function pair(g: G, p: Pair, t: number) {
  const m = p.mode, x = clamp(p.x * 260, -26, 26);
  if (m === 0) for (const s of [-1, 1]) { const f = [[s * 120 - 88, -178], [s * 120 + 88, -178], [s * 120 + 88, -152], [s * 120 - 88, -152]]; rough(g, f, { close: true, fill: "#cbc9c3", w: 2 }); hatch(g, f, { gap: 6, cross: true }); }
  else {
    const th = m === 1 ? 26 : 9, f = [[-236 + x, -178], [236 + x, -178], [236 + x, -178 + th], [-236 + x, -178 + th]]; rough(g, f, { close: true, fill: m === 1 ? "#b1afaa" : "#dedcd5", w: 2.2 }); hatch(g, f, { gap: m === 1 ? 5 : 8, cross: m === 1 });
    for (const s of [-1, 1]) if (m === 1) { rough(g, [[s * 214, -152], [s * 214, 178]], { w: 4 }); rough(g, [[s * 188, -152], [s * 188, 178]], { w: 4 }); rough(g, [[s * 214, 60], [s * 188, 60]], { w: 3 }); } else { rough(g, oval(s * 206 + x / 2, -158, 11, 11, 12), { close: true, fill: "#f6f4ec", w: 2 }); const u = x / 22; rough(g, [[s * 206 + x / 2, -158], [s * 206 + x / 2 + Math.cos(u) * 9, -158 + Math.sin(u) * 9]], { w: 1.4 }); rough(g, [[s * 206 - 26, -146], [s * 206 + 26, -146], [s * 206 + 26, 178], [s * 206 - 26, 178]].slice(0, 2), { w: 3 }); rough(g, [[s * 222, -146], [s * 222, 178]], { w: 3 }); }
  }
  for (const i of [0, 1]) clock(g, (i ? 108 : -108) + x, m === 1 ? -120 : -122, p.a[i], 1, t + i * 40);
}
/** The pushes on the beam: they add, or they cancel. */
function pushes(g: G, t: number) {
  const s = Math.sin(t * 2.6); for (const [y, same] of [[-110, false], [96, true]] as const) {
    const x = same ? -s * 15 : 0, f = [[-190 + x, y - 60], [190 + x, y - 60], [190 + x, y - 42], [-190 + x, y - 42]]; rough(g, f, { close: true, fill: "#b1afaa", w: 2 }); hatch(g, f, { gap: 5 });
    [-95, 95].forEach((c, i) => { const a = s * 0.5 * (same || !i ? 1 : -1), px = c + x + Math.sin(a) * 78, py = y - 42 + Math.cos(a) * 78; rough(g, [[c + x, y - 42], [px, py]], { w: 2.2 }); rough(g, oval(px, py, 12, 12, 12), { close: true, fill: "#8b8a88", w: 1.8 }); const l = -a * 70, q = c + x; if (Math.abs(l) > 5) { rough(g, [[q, y - 72], [q + l, y - 72]], { w: 2.4 }); rough(g, [[q + l - Math.sign(l) * 7, y - 78], [q + l, y - 72], [q + l - Math.sign(l) * 7, y - 66]], { w: 2.4 }); } });
    write(g, same ? "the beam has to move, and it rubs" : "the beam stays still", 0, y + 76, 21, DIM);
  }
}

const N = 90, RATE = Array.from({ length: N }, (_, i) => clamp(0.5 * Math.tan(Math.PI * ((i + 0.5) / N - 0.5)), -4, 4));
type Crowd = { q: number[]; k: number; r: number; t: number };
/** Kuramoto: everybody has a pace, and listens to the average of all. */
function crowd(g: G, p: Crowd, t: number) {
  const dt = Math.min(0.05, Math.max(0, t - p.t)); p.t = t; let c = 0, s = 0; for (const q of p.q) { c += Math.cos(q); s += Math.sin(q); } c /= N; s /= N; const r = Math.hypot(c, s), f = Math.atan2(s, c); p.r = mix(p.r, r, 0.04);
  p.q.forEach((q, i) => { p.q[i] = q + (RATE[i] + p.k * r * Math.sin(f - q)) * dt * 1.6; }); const a0 = t * 1.1; rough(g, oval(0, 0, 190, 190, 40), { w: 1.4, c: DIM });
  p.q.forEach((q, i) => { const R = 190 + (rnd(i) - 0.5) * 34, x = Math.cos(q + a0) * R, y = Math.sin(q + a0) * R; g.fillStyle = INK; g.globalAlpha *= 1; g.beginPath(); g.arc(x, y, 3.4 + 2.2 * Math.max(0, Math.cos(q + a0 + 1.57)), 0, 7); g.fill(); });
  const x = Math.cos(f + a0) * r * 180, y = Math.sin(f + a0) * r * 180; rough(g, [[0, 0], [x, y]], { w: 3.4 }); rough(g, oval(x, y, 7, 7, 10), { close: true, fill: INK }); write(g, `together: ${Math.round(p.r * 100)}%`, 0, 236, 22);
}

type Play = { p: Pair; free: Pair; crowd: Crowd };
function draw(g: G, w: number, h: number, z: number, t: number, s: Play) {
  paper(g, w, h); const wide = w > 860, k = wide ? Math.min((w * 0.46) / 560, (h * 0.84) / 560) : Math.min((w * 0.94) / 560, (h * 0.43) / 500), cx = wide ? w * 0.73 : w * 0.5, cy = h * (wide ? 0.52 : 0.76);
  const run = (p: Pair) => { if (p.t < 0 || t === 0) { p.t = t; return; } swing(p, Math.min(0.1, t - p.t) * 1.4); p.t = t; }, first = z < 4.5; run(first ? s.p : s.free);
  const show = (a: number, f: () => void) => { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(cx, cy + (1 - a) * 14); g.scale(k, k); f(); g.restore(); };
  show(Math.max(1 - seg(z, 4.3, 4.6), near(z, 5, 0.4), seg(z, 7.5, 7.9)), () => {
    const p = first ? s.p : s.free; pair(g, p, t); rough(g, [[-290, 180], [290, 180]], { w: 2.2 }); const a = g.globalAlpha;
    if (z < 2.5 || z > 7.4) { man(g, z > 7.4 ? 0 : -8, 180, 0.92, { sit: true, look: 0.5 * Math.sin(t * 0.5), arm: 0.5, t }); g.globalAlpha = a * 0.99; rough(g, [[-34, 160], [34, 160], [34, 180], [-34, 180]], { w: 2 }); } if (z > 7.4) tortoise(g, 92, 180, 0.9, { t, up: 0.6, face: -1 });
  });
  show(near(z, 6, 0.36), () => pushes(g, t)); show(near(z, 7, 0.36), () => crowd(g, s.crowd, t));
  veil(g, w, h, "#e8e6df", 0.5); film(g, w, h, t, 0.35, 0);
}

const word = (d: number) => { const a = (d * 180) / Math.PI; return a > 155 ? "exactly against each other" : a < 22 ? "exactly together" : "not together, and not against each other"; };
function Watch({ get, push, children }: { get: () => number; push: () => void; children?: React.ReactNode }) {
  const [seen, setSeen] = useState<string | null>(null);
  return (
    <>
      {children}
      <div className={styles.choices}><button type="button" onClick={() => { push(); setSeen(null); }}>Push one of them</button><button type="button" onClick={() => setSeen(word(get()))}>How do they swing now?</button></div>
      <div className={styles.answer} aria-live="polite">{seen ? <Tell>{`They swing ${seen}. ${seen[0] === "n" ? "(Give them a little time. (They are talking.))" : seen.endsWith("against each other") ? "(Push again if you like. They will come back to it.)" : "(One of them had to give in. Nobody saw which one.)"}`}</Tell> : null}</div>
    </>
  );
}

export function ClocksStory({ children }: { children: React.ReactNode }) {
  const play = useRef<Play>({ p: start(1, true), free: start(0), crowd: { q: Array.from({ length: N }, (_, i) => rnd(i + 40) * 6.283), k: 0.4, r: 0.1, t: 0 } }), [mode, setMode] = useState(0), [k, setK] = useState(0.4);
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => draw(g, w, h, z, t, play.current), []);
  const push = (p: Pair) => { p.a[1] = 0.3 * Math.cos(1.2) * Math.sign(p.a[0] || 1); p.v[1] = p.v[0] * 0.3 + 1.1; };
  const steps: Step[] = [
    { kind: "title", body: <><h1>Two clocks on one wall</h1><Tell>A story about agreement. (Please do not touch the wall. (You will, later.))</Tell></> },
    { body: <Tell>The old man has a cold and has to stay in his room. He owns two clocks, and they hang side by side from one beam. There is nothing else to look at. (There is a book. (He wrote it.))</Tell> },
    { body: <Tell note={<>Huygens wrote about it in letters of February 1665. He had built the clocks to find the longitude at sea. The clock in this story only looks old.</>}>After some hours he notices something. When one pendulum goes left, the other one goes right. Always. The same thing had happened to Christiaan Huygens, in another room, in 1665. He was ill, too. He disturbed the clocks, and after half an hour they were back. (Some discoveries need a telescope, and some need a fever.)</Tell> },
    { body: <Watch get={() => play.current.p.d} push={() => push(play.current.p)}><p>Try it. (I have made the half hour shorter.)</p></Watch> },
    { body: <Tell>Huygens called it an odd kind of sympathy. It is a beautiful word, and it explains nothing. Do they hear each other? Does the air do it? (Do they like each other? (They are clocks. They have only ever met this one other clock.))</Tell> },
    { body: (
      <Watch key={mode} get={() => play.current.free.d} push={() => push(play.current.free)}>
        <p>Then hang them in another way, and wait a little.</p>
        <div className={styles.choices} style={{ maxWidth: "22rem", marginBottom: 0 }}>{HANG.map((o, i) => <button key={o.name} type="button" aria-pressed={mode === i} onClick={() => { play.current.free = start(i); setMode(i); }}>{o.name}</button>)}</div>
      </Watch>
    ) },
    { body: <Tell note={<>This is the short version of an analysis by Matthew Bennett and others, 2002. On a light board that rolls easily the same equations can prefer swinging together, and James Pantaleone showed this in 2002 with metronomes on a board on two cans.</>}>It is the beam. Every swing pushes it a very little. If both swing the same way, the pushes add, the beam moves, and moving costs. If they swing against each other, the pushes cancel, and the beam is still. So on a heavy beam they learn to disagree, perfectly. (On a light board it is often the other way round. (The same law, another piece of wood, and the opposite opinion.))</Tell> },
    { body: (
      <>
        <Tell>Now take ninety, and nobody has the same pace. Each one listens to all the others a little. You decide how much.</Tell>
        <label className={ideas.slider}><span>They listen <b>{k.toFixed(1)}</b></span><input type="range" min="0" max="3" step="0.1" value={k} onChange={(e) => { const v = +e.target.value; setK(v); play.current.crowd.k = v; }} /></label>
        <div className={styles.answer} aria-live="polite">{k < 0.9 ? <Tell>Nothing happens. (Everybody hears something. Nobody changes.)</Tell> : k <= 1.2 ? <Tell>Here it begins. (There is a border, and one can calculate it: it is at 1. (The people on it notice nothing.))</Tell> : <Tell>And now there is a “we”. (Some at the edge still run alone. (They are not wrong. They are only fast.))</Tell>}</div>
      </>
    ) },
    { body: <Tell>In the evening the fever is gone. He sits between the clocks and breathes. After a while he notices that he breathes with them. (Nobody told him to. (It must have been the chair.))</Tell> },
  ];
  return <Story steps={steps} draw={scene} theme={{ "--story-ink": INK, "--story-back": "#efefef", "--story-panel": "rgba(234,234,234,.92)" } as React.CSSProperties}>{children}</Story>;
}
