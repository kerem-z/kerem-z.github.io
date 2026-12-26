"use client";

import { useCallback, useRef, useState } from "react";
import { film, near, seg, veil, type G } from "../story/art";
import { hatch, man, oval, paper, PENCIL as INK, rough, write } from "../story/sketch";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";
import ideas from "./ideas.module.css";

const DIM = "rgba(35,35,38,.62)", GRAV = 25, H = 0.002;
/* ---------- a spoon that hangs from a spoon: a double pendulum, solved with Runge and Kutta ---------- */
type State = [number, number, number, number];
function force([a, b, p, q]: State): State { const d = a - b, c = Math.cos(d), s = Math.sin(d), m = 3 - Math.cos(2 * d); return [p, q, (-3 * GRAV * Math.sin(a) - GRAV * Math.sin(a - 2 * b) - 2 * s * (q * q + p * p * c)) / m, (2 * s * (2 * p * p + 2 * GRAV * Math.cos(a) + q * q * c)) / m]; }
const plus = (x: State, k: State, u: number) => x.map((v, i) => v + u * k[i]) as State;
function step(x: State): State { const a = force(x), b = force(plus(x, a, H / 2)), c = force(plus(x, b, H / 2)), d = force(plus(x, c, H)); return x.map((v, i) => v + (H / 6) * (a[i] + 2 * b[i] + 2 * c[i] + d[i])) as State; }
const tip = ([a, b]: State) => [Math.sin(a) + Math.sin(b), Math.cos(a) + Math.cos(b)], far = (x: State, y: State) => { const p = tip(x), q = tip(y); return Math.hypot(p[0] - q[0], p[1] - q[1]); }, START: State = [2.2, 2.6, 0, 0];
/** When the spoon and the forecast are half a spoon apart, for an error in the digit n. */
const WHEN = (n: number) => { let x = [...START] as State, y: State = [START[0] + 10 ** -n, START[1], 0, 0], t = 0; while (t < 40 && far(x, y) < 0.5) { x = step(x); y = step(y); t += H; } return t; };
type Pair = { x: State; y: State; t: number; at: number; trail: number[][]; ghost: number[][]; gap: [number, number][]; n: number };
const begin = (n: number): Pair => ({ x: [...START] as State, y: [START[0] + 10 ** -n, START[1], 0, 0], t: 0, at: -1, trail: [], ghost: [], gap: [], n });
function run(p: Pair, t: number) { if (p.at < 0) p.at = t; const goal = Math.min(18, t - p.at), end = Math.min(goal, p.t + 0.08); if (goal - p.t > 0.2) p.at = t - p.t - 0.08; let k = 0; while (p.t < end) { p.x = step(p.x); p.y = step(p.y); p.t += H; if (++k % 8 === 0) { p.trail.push(tip(p.x)); p.ghost.push(tip(p.y)); p.gap.push([p.t, far(p.x, p.y)]); } } if (p.trail.length > 90) p.trail.splice(0, p.trail.length - 90); if (p.ghost.length > 90) p.ghost.splice(0, p.ghost.length - 90); }

const L = 62;
function spoons(g: G, s: State, ghost: boolean) {
  const [a, b] = s, m = [Math.sin(a) * L, Math.cos(a) * L]; const one = (x: number, y: number, u: number) => { g.save(); g.translate(x, y); g.rotate(-u); if (ghost) g.setLineDash([4, 5]); rough(g, [[0, 0], [0, L - 16]], { w: ghost ? 1.6 : 3.4, twice: !ghost }); rough(g, oval(0, L - 10, 7.5, 12, 14), { close: true, fill: ghost ? undefined : "#cfcdc6", w: ghost ? 1.5 : 2, twice: !ghost }); g.setLineDash([]); g.restore(); }; one(0, 0, a); one(m[0], m[1], b);
}
function table(g: G, p: Pair, only = false) {
  const line = (l: number[][], c: string) => { if (l.length < 2) return; g.save(); g.strokeStyle = c; g.lineWidth = 1.4; g.beginPath(); l.forEach(([x, y], i) => (i ? g.lineTo(x * L, y * L) : g.moveTo(x * L, y * L))); g.stroke(); g.restore(); };
  if (!only) line(p.ghost, "rgba(35,35,38,.2)"); line(p.trail, "rgba(35,35,38,.45)"); if (!only) spoons(g, p.y, true); spoons(g, p.x, false); rough(g, oval(0, 0, 6, 6, 10), { close: true, fill: "#4b4b50", w: 2 }); rough(g, [[-60, -8], [60, -8]], { w: 5 });
}
/** The distance between the two, on a ruler where every line is ten times more. */
function ruler(g: G, p: Pair) {
  const X = (t: number) => -230 + (t / 18) * 460, Y = (d: number) => 80 - ((Math.log10(Math.max(1e-13, d)) + 13) / 13.6) * 150; rough(g, [[-230, -76], [-230, 84], [236, 84]], { w: 1.8 }); g.setLineDash([4, 6]); rough(g, [[-230, Y(0.5)], [236, Y(0.5)]], { w: 1.2, twice: false }); g.setLineDash([]); write(g, "different breakfasts", 232, Y(0.5) - 8, 15, DIM, "right"); if (p.gap.length > 1) { g.save(); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); p.gap.forEach(([t, d], i) => (i ? g.lineTo(X(t), Y(d)) : g.moveTo(X(t), Y(d)))); g.stroke(); g.restore(); } for (const t of [0, 5, 10, 15]) write(g, `${t} s`, X(t), 104, 15, DIM); g.save(); g.translate(-244, 4); g.rotate(-Math.PI / 2); write(g, "how far apart", 0, 0, 15, DIM); g.restore();
}
/** Seconds that one gets for every new digit. */
function digits(g: G, all: number[]) { const top = Math.max(...all); all.forEach((v, i) => { const x = -230 + i * 42, h = (v / top) * 250, f = [[x - 14, 120], [x - 14, 120 - h], [x + 14, 120 - h], [x + 14, 120]]; rough(g, f, { close: true, fill: "#bdbbb6", w: 1.8 }); hatch(g, f, { gap: 6 }); write(g, String(i + 1), x, 144, 18); write(g, v.toFixed(0), x, 112 - h, 17, DIM); }); rough(g, [[-256, 120], [256, 120]], { w: 2.2 }); write(g, "digits that the demon knows", 0, 176, 20, DIM); write(g, "seconds until he is wrong", 0, -168, 20, DIM); }
function kitchen(g: G, t: number, p: Pair, wild: boolean) {
  rough(g, [[-290, 170], [290, 170]], { w: 2.2 }); const d = [[-40, 70], [262, 70], [262, 82], [-40, 82]]; rough(g, d, { close: true, fill: "#bdbbb6", w: 2 }); for (const x of [-22, 244]) rough(g, [[x, 82], [x, 170]], { w: 4 }); man(g, -130, 170, 1.3, { look: 0.1, arm: 0.9, t }); const c = [[10, 70], [4, 36], [50, 36], [44, 70]]; rough(g, c, { close: true, fill: "#f6f4ec", w: 2 }); rough(g, oval(56, 52, 9, 10, 10), { w: 2 }); for (const q of [18, 30, 40]) rough(g, Array.from({ length: 5 }, (_, k) => [q + Math.sin(t * 2 + k + q) * 3, 30 - k * 8]), { w: 1.2, twice: false });
  const e = oval(214, 48, 15, 20, 14); rough(g, e, { close: true, fill: "#f6f4ec", w: 2 }); rough(g, [[196, 70], [200, 56], [228, 56], [232, 70]], { close: true, fill: "#a9a7a2", w: 1.8 }); g.save(); g.translate(128, -78); g.scale(0.95, 0.95); if (wild) table(g, p, true); else { rough(g, [[-60, -8], [60, -8]], { w: 5 }); spoons(g, [Math.sin(t * 2) * 0.12, Math.sin(t * 2 - 0.4) * 0.16, 0, 0], false); } g.restore();
}

/** On a phone the words need more room, so the picture steps back. */
const small = (g: G, k: number, y = 215) => { g.translate(0, y * (1 - k)); g.scale(k, k); };

type Play = { p: Pair; back: Pair; all: number[] | null };
function draw(g: G, w: number, h: number, z: number, t: number, s: Play) {
  paper(g, w, h); const wide = w > 860, k = wide ? Math.min((w * 0.47) / 580, (h * 0.86) / 500) : Math.min((w * 0.92) / 580, (h * 0.42) / 430), cx = wide ? w * 0.725 : w * 0.5, cy = h * (wide ? 0.54 : 0.755);
  const show = (a: number, f: () => void) => { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(cx, cy + (1 - a) * 14); g.scale(k, k); f(); g.restore(); };
  if (Math.abs(z - 3) < 0.7) run(s.p, t); if (z < 2.7 || z > 5.3) { run(s.back, t); if (s.back.t > 17.9) s.back = begin(3); }
  show(1 - seg(z, 2.35, 2.65), () => kitchen(g, t, s.back, z > 1.5)); show(near(z, 3, 0.34), () => { if (!wide) small(g, 0.78, 200); g.save(); g.translate(0, -100); table(g, s.p); g.restore(); g.save(); g.translate(0, 112); ruler(g, s.p); g.restore(); });
  show(near(z, 4, 0.34), () => { s.all ??= Array.from({ length: 12 }, (_, i) => WHEN(i + 1)); digits(g, s.all); }); show(seg(z, 4.4, 4.7), () => kitchen(g, t, s.back, z < 5.5)); veil(g, w, h, "#e8e6df", 0.5); film(g, w, h, t, 0.35, 0);
}

export function DemonStory({ children }: { children: React.ReactNode }) {
  const play = useRef<Play>({ p: begin(3), back: begin(3), all: null }), [n, setN] = useState(3), scene = useCallback((g: G, w: number, h: number, z: number, t: number) => draw(g, w, h, z, t, play.current), []), when = WHEN(n), again = (v: number) => { play.current.p = begin(v); setN(v); };
  const steps: Step[] = [
    { kind: "title", body: <><h1>The demon at breakfast</h1><Tell>A story about knowing nearly everything. (Bring a spoon. Bring two.)</Tell></> },
    { body: <Tell note={<>Pierre-Simon Laplace described this mind in his essay on probabilities, in 1814. He did not call it a demon. Others did this later.</>}>A demon sits in the kitchen. One cannot see him. He is the one whom Laplace had in mind: he knows all laws, and he knows where everything is, and so he knows everything that will happen. The egg will be hard, he says. The egg is hard. (He is not popular at breakfast.)</Tell> },
    { body: <Tell>Then the old man hangs a spoon on a nail, and another spoon on the first one, and lets go. There is no chance in this. There are two spoons, and Newton, and no wind. What will it do in ten seconds? The demon smiles. He only has to measure how it hangs at the beginning. (He measures very well. (Not perfectly. He is a demon and not a god.))</Tell> },
    { body: (
      <>
        <Tell>The dashed one is his forecast. It begins with a tiny error, and then it follows exactly the same law. You decide how well he measures.</Tell>
        <label className={ideas.slider}><span>Error at the beginning <b>{(10 ** -n).toFixed(n)}</b></span><input type="range" min="1" max="12" step="1" value={n} onChange={(e) => again(+e.target.value)} /></label>
        <div className={styles.choices}><button type="button" onClick={() => again(n)}>Let go again</button></div>
        <div className={styles.answer} aria-live="polite"><Tell>{`He is right for about ${when.toFixed(1)} seconds. ${n < 5 ? "(Give him more digits. He says that then it will be fine.)" : n < 10 ? "(He measures now as well as a good laboratory. He asks for a little more.)" : "(This is smaller than an atom in a kitchen. (And it was not enough for the toast.))"}`}</Tell></div>
      </>
    ) },
    { body: <Tell>I have counted. For every new digit the demon has to measure ten times better. And for every new digit he gets about one more second. Not ten times more. One. If he wants to know one minute, he needs about sixty digits, and nothing in the world can be measured to sixty digits. (He asks if one could also do it with a very good lamp.)</Tell> },
    { body: <Tell note={<>Edward Lorenz found this in 1963 in a small model of moving air. Not everything is like this. Two spoons that swing only a little can be predicted for a long time.</>}>So there is a law, and everything follows from the law, and nobody can know what will happen. These are three sentences, and they do not fight with each other. The weather is like this, only with more spoons. (This is why it is forecast for some days, and not for your wedding.)</Tell> },
    { body: <Tell>The spoons hang still now. The old man eats his egg. What happens tomorrow, he asks. The demon is quiet for a moment. There will be breakfast, he says. (He is nearly sure. (The old man puts out a second cup.))</Tell> },
  ];
  return <Story steps={steps} draw={scene} theme={{ "--story-ink": INK, "--story-back": "#efefef", "--story-panel": "rgba(234,234,234,.92)" } as React.CSSProperties}>{children}</Story>;
}
