"use client";

import { useCallback, useRef, useState } from "react";
import { clamp, film, mix, near, rnd, seg, veil, type G } from "../story/art";
import { hatch, man, oval, paper, PENCIL as INK, rough, write } from "../story/sketch";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";
import ideas from "./ideas.module.css";

const DIM = "rgba(35,35,38,.62)";
/** What the lake loses minus what it gets back from its own mud. It rests where this is equal to the dirt a. */
const back = (x: number) => x - x ** 8 / (1 + x ** 8), FOLD = [0.6600, 0.3886], TOP = 0.7675, LOW = 1.2041;
/** The landscape in which the ball rolls: its slope is back(x) − a. */
const DEEP = (() => { const l = [0]; for (let i = 1; i <= 180; i++) l.push(l[i - 1] + 0.01 * back(i * 0.01 - 0.005)); return (x: number, a: number) => { const q = clamp(x, 0, 1.799) * 100, i = Math.floor(q); return mix(l[i], l[i + 1], q - i) - a * x; }; })();
type Lake = { x: number; a: number; t: number; stone: number; from: number; took: number | null; hit: number; past: number[] };
const lake = (a = 0.2): Lake => ({ x: a, a, t: -1, stone: 0, from: a, took: null, hit: -9, past: [] });
function live(s: Lake, t: number) {
  const dt = s.t < 0 ? 0 : clamp(t - s.t, 0, 0.1); s.t = t; for (let i = 0; i < 4; i++) s.x += (s.a - back(s.x)) * dt * 0.35; s.x = clamp(s.x, 0, 1.79);
  if (s.stone && t > s.hit + 0.1) { if (Math.abs(s.x - s.from) < s.stone * 0.1) { s.took = t - s.hit; s.stone = 0; } else if (t - s.hit > 14) { s.took = Infinity; s.stone = 0; } } s.past.push(s.x); if (s.past.length > 260) s.past.shift();
}

/** The lake from the side: plants and fish while it is clear, a soup when it is not. */
function water(g: G, x: number, t: number, hit: number) {
  const d = clamp((x - 0.72) / 0.5), bed = [[-270, 0], [-230, 60], [-130, 118], [40, 132], [170, 104], [246, 48], [270, 0]]; rough(g, bed, { close: true, fill: "#f1efe8", w: 2.2 });
  g.save(); g.beginPath(); bed.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.clip();
  for (let i = 0; i < 13; i++) { const px = -200 + i * 33, h = (30 + rnd(i) * 44) * (1 - d), y = 128 - Math.abs(px - 20) ** 2 / 900; if (h > 3) for (const q of [-1, 0, 1]) rough(g, [[px, y], [px + q * 5 + Math.sin(t + i) * 3, y - h * 0.5], [px + q * 11 + Math.sin(t + i + 1) * 6, y - h]], { w: 1.7, twice: false }); }
  for (let i = 0; i < 4; i++) { const u = ((t * (0.03 + i * 0.008) + i * 0.27) % 1) * 2, f = u < 1 ? 1 : -1, px = -170 + (u < 1 ? u : 2 - u) * 340, y = 36 + i * 17 + Math.sin(t + i) * 4; g.save(); g.globalAlpha *= 1 - d * 0.95; g.translate(px, y); g.scale(f, 1); rough(g, [[-13, 0], [-3, -7], [12, 0], [-3, 7], [-13, 0], [-21, -6], [-21, 6]], { close: true, fill: "#a9a7a2", w: 1.5 }); g.restore(); }
  if (d > 0.02) { g.fillStyle = `rgba(70,72,66,${d * 0.55})`; g.fillRect(-280, 0, 560, 140); hatch(g, bed, { gap: mix(16, 5, d), cross: d > 0.5, w: 0.9 }); g.fillStyle = INK; for (let i = 0; i < 70 * d; i++) { g.beginPath(); g.arc(-250 + rnd(i) * 500 + Math.sin(t * 0.5 + i) * 6, 6 + rnd(i + 90) * 110, 1 + rnd(i + 30) * 1.8, 0, 7); g.fill(); } } g.restore();
  const k = clamp((t - hit) / 2.2); if (t > hit && k < 1) for (const q of [0, 0.25]) if (k > q) rough(g, oval(40, 0, (k - q) * 120, (k - q) * 11, 20), { w: 1.5, twice: false }); if (t > hit - 0.6 && t < hit) { const u = (t - hit + 0.6) / 0.6; rough(g, oval(mix(-150, 40, u), -90 + 90 * u * u - 60 * u * (1 - u) * 2, 8, 7, 8), { close: true, fill: "#77767a", w: 1.6 }); }
}
/** The landscape with the ball, moved so that the ball stays in sight. */
function hills(g: G, s: Lake) {
  const at = Array.from({ length: 41 }, (_, i) => 0.02 + i * 0.041), all = at.map((x) => DEEP(x, s.a)), lo = Math.min(...all), hi = Math.max(...all), k = Math.min(1100, 172 / (hi - lo)), X = (x: number) => -240 + x * 290, Y = (x: number) => 100 - (DEEP(x, s.a) - lo) * k, P = at.map((x) => [X(x), Y(x)]), f = [...P, [X(1.66), 122], [X(0.02), 122]]; rough(g, f, { close: true, fill: "#d2d0c8", w: 2.2 }); hatch(g, f, { gap: 7 });
  const x = clamp(s.x, 0.05, 1.62), slope = (-(back(x) - s.a) * k) / 290, y = Y(x), n = Math.hypot(1, slope), bx = X(x) + (slope / n) * 13, by = y - 13 / n; rough(g, oval(bx, by, 13, 13, 14), { close: true, fill: "#4b4b50", w: 2 }); const u = x * 22; rough(g, [[bx, by], [bx + Math.cos(u) * 11, by + Math.sin(u) * 11]], { w: 1.6, c: "#f6f4ec" }); write(g, "clear", X(0.35), 148, 19, DIM); write(g, "green", X(1.4), 148, 19, DIM);
}
/** All places where the lake can rest, and where it is now. */
function fold(g: G, s: Lake) {
  const X = (a: number) => -230 + a * 470, Y = (x: number) => 150 - x * 200, part = (a: number, b: number) => Array.from({ length: 24 }, (_, i) => { const x = mix(a, b, i / 23); return [X(back(x)), Y(x)]; }); rough(g, [[-230, -190], [-230, 152], [260, 152]], { w: 1.8 });
  rough(g, part(0, TOP), { w: 3.2 }); rough(g, part(LOW, 1.6), { w: 3.2 }); g.setLineDash([6, 8]); rough(g, part(TOP, LOW), { w: 1.6, twice: false }); g.setLineDash([]);
  const arrow = (a: number, from: number, to: number) => { rough(g, [[X(a), Y(from)], [X(a), Y(to)]], { w: 1.6, twice: false }); const d = Math.sign(Y(to) - Y(from)); rough(g, [[X(a) - 6, Y(to) - d * 10], [X(a), Y(to)], [X(a) + 6, Y(to) - d * 10]], { w: 1.8 }); }; arrow(FOLD[0], 0.84, 1.5); arrow(FOLD[1], 1.12, 0.46);
  g.fillStyle = "#4b4b50"; g.beginPath(); g.arc(X(s.a), Y(s.x), 9, 0, 7); g.fill(); write(g, "dirt that flows in", 20, 184, 19, DIM); g.save(); g.translate(-252, -20); g.rotate(-Math.PI / 2); write(g, "how green", 0, 0, 19, DIM); g.restore(); write(g, "here it falls", X(FOLD[0]) + 12, Y(1.12), 18, INK, "left"); write(g, "here it comes back", X(FOLD[1]) - 10, Y(0.98), 18, INK, "right");
}
/** Two stones, one far from the edge and one near it: how the lake forgets them. */
function forget(g: G, t: number) {
  [[0.3, "far from the edge"], [0.652, "near the edge"]].forEach(([a, s], i) => {
    const y = i ? 130 : -80; let x = a as number; for (let k = 0; k < 4000; k++) x += 0.02 * ((a as number) - back(x)); const rest = x; x -= 0.16; const p: number[][] = [[-250, y], [-190, y]]; for (let k = 0; k < 90; k++) { p.push([-190 + k * 5, y + ((rest - x) / 0.16) * 84]); for (let j = 0; j < 10; j++) { x += 0.02 * ((a as number) - back(x)); } }
    const n = Math.max(2, Math.floor((((t * 0.2) % 1.3) + 0.04) * p.length)); g.setLineDash([3, 7]); rough(g, [[-250, y], [262, y]], { w: 1.2, twice: false }); g.setLineDash([]); rough(g, p.slice(0, n), { w: 2.6 }); write(g, s as string, 262, y - 16, 21, DIM, "right");
  });
}

type Play = { s: Lake };
function draw(g: G, w: number, h: number, z: number, t: number, p: Play) {
  paper(g, w, h); const wide = w > 860, s = wide ? Math.min((w * 0.48) / 580, (h * 0.86) / 540) : Math.min((w * 0.96) / 580, (h * 0.42) / 440), cx = wide ? w * 0.72 : w * 0.5, cy = h * (wide ? 0.54 : 0.76); live(p.s, t);
  const show = (a: number, f: () => void) => { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(cx, cy + (1 - a) * 14); g.scale(s, s); f(); g.restore(); };
  const shore = (x: number) => { g.save(); g.translate(0, 40); rough(g, [[-292, 0], [-270, 0]], { w: 2.4 }); rough(g, [[270, 0], [292, 0]], { w: 2.4 }); water(g, x, t, -9); const f = [[-292, 0], [-160, 0], [-160, 9], [-292, 9]]; rough(g, f, { close: true, fill: "#bdbbb6", w: 1.8 }); rough(g, [[-176, 9], [-176, 88]], { w: 3 }); man(g, -216, 0, 1.15, { sit: true, look: 0.35, arm: 0.6, t }); g.restore(); };
  show(1 - seg(z, 2.35, 2.65), () => shore(z < 1.5 ? 0.2 : mix(0.3, 1.45, seg(z, 1.75, 2.1)))); show(near(z, 3, 0.36), () => { g.save(); g.translate(0, -150); water(g, p.s.x, t, p.s.hit); g.restore(); g.save(); g.translate(0, 110); hills(g, p.s); g.restore(); });
  show(near(z, 4, 0.34), () => fold(g, p.s)); show(near(z, 5, 0.34), () => forget(g, t)); show(seg(z, 5.4, 5.7), () => shore(1.45)); veil(g, w, h, "#e8e6df", 0.5); film(g, w, h, t, 0.35, 0);
}

function Dirt({ s, a, set, stone, n }: { s: () => Lake; a: number; set: (a: number) => void; stone: () => void; n: number }) {
  const q = s(), green = q.x > 0.95, sinks = !green && a > FOLD[0], rises = green && a < FOLD[1]; void n;
  return (
    <>
      <Tell>This is your lake. The ball shows where it is. (It always rolls down. That is all it knows.)</Tell>
      <label className={ideas.slider}><span>Dirt that flows in <b>{a.toFixed(2)}</b></span><input type="range" min="0.1" max="0.9" step="0.01" value={a} onChange={(e) => set(+e.target.value)} /></label>
      <div className={styles.choices}><button type="button" onClick={stone}>Throw a stone</button></div>
      <div className={styles.answer} aria-live="polite">
        {q.took !== null && q.took < Infinity && !green ? <Tell>{`It took the lake ${q.took.toFixed(1)} seconds to forget the stone. (${a > 0.6 ? "That is long. It is still clear, and it looks as it always did. (It is tired.)" : "Try it again with more dirt."})`}</Tell>
          : sinks ? <Tell>The water is still quite clear. But the hollow under the ball is gone. (Wait a little.)</Tell>
          : rises ? <Tell>Now it goes back. (Look how far you had to go. It is much less dirt than on the day when it fell.)</Tell>
          : green ? <Tell>{a > FOLD[0] ? "The lake is green. (Now take the dirt away again. Only the last bit, please, as if nothing had happened.)" : `You have taken dirt away, and it is still green. (It fell at 0.66. You are ${a > 0.55 ? "below that" : "far below that"}. (The ball lies in the other hollow, and it is comfortable there.))`}</Tell>
          : <Tell>{a > 0.6 ? "Clear. (The fish have noticed nothing.)" : "Clear. (A little more changes nothing. Try it.)"}</Tell>}
      </div>
    </>
  );
}

export function LakeStory({ children }: { children: React.ReactNode }) {
  const play = useRef<Play>({ s: lake() }), [a, setA] = useState(0.2), [n, tick] = useState(0), timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => draw(g, w, h, z, t, play.current), []);
  /** The words follow the lake for a while after the reader has touched it. */
  const follow = () => { let k = 0; if (timer.current) clearInterval(timer.current); tick((v) => v + 1); timer.current = setInterval(() => { tick((v) => v + 1); if (++k > 80 && timer.current) clearInterval(timer.current); }, 500); };
  const steps: Step[] = [
    { kind: "title", body: <><h1>The lake that did not come back</h1><Tell>A story about a little more. (It is only a little.)</Tell></> },
    { body: <Tell>The old man has a chair at a lake. Every year a little more dirt flows into the water, from the fields. He has measured it. A little more, and the lake is clear. A little more, and the lake is clear. So he writes in his notebook: the dirt does nothing. (He has nineteen years of data. (This is a lot.))</Tell> },
    { body: <Tell>In the twentieth year there was a little more, the same little bit as always, and in this summer the lake turned green. So they took this little bit away again. The lake stayed green. They took away the bit of the year before. The lake stayed green. (He looks into the notebook. It is still correct, except for the last page.)</Tell> },
    { body: <Dirt s={() => play.current.s} a={a} n={n} set={(v) => { play.current.s.a = v; play.current.s.took = null; play.current.s.stone = 0; setA(v); follow(); }} stone={() => { const s = play.current.s; s.from = s.x; s.stone = 0.12; s.took = null; s.hit = s.t; s.x = Math.max(0, s.x - 0.12); follow(); }} /> },
    { body: <Tell note={<>This is a small model from ecology: <i>x′</i> = <i>a</i> − <i>x</i> + <i>x</i>⁸ / (1 + <i>x</i>⁸). In a green lake no light comes to the ground, the plants die, and the mud gives back what it had kept. This is the last term.</>}>If one draws all the places where the lake can rest, the line has a fold in it. On the lower branch it is clear, on the upper one it is green, and in between nothing stays. One can walk over the edge with a very small step. But the way back does not begin at the same place. (He knows this from quarrels.)</Tell> },
    { body: <Tell note={<>“Critical slowing down”. It is a sign in many models of this kind, and it has been seen in experiments. It is not a sign for every sudden change, and a slow lake does not have to fall.</>}>And could one have seen it? Not in the water. The water was clear until the end. But one could have thrown a stone. Far from the edge a lake forgets it quickly. Near the edge it needs longer and longer. (Do not only ask how it is. Ask how long the last bad day took. (This is not only about lakes.))</Tell> },
    { body: <Tell>He still sits there. They are taking the dirt out of the fields, year after year, and the lake is green, and people say that it does not help. He writes in his notebook: nothing yet. (He underlines the second word.)</Tell> },
  ];
  return <Story steps={steps} draw={scene} theme={{ "--story-ink": INK, "--story-back": "#efefef", "--story-panel": "rgba(234,234,234,.92)" } as React.CSSProperties}>{children}</Story>;
}
