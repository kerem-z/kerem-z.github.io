"use client";

import { useCallback, useRef, useState } from "react";
import { clamp, film, mix, near, rnd, seg, veil, type G } from "../story/art";
import { hatch, man, oval, paper, PENCIL as INK, rough, tortoise, write } from "../story/sketch";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";
import ideas from "./ideas.module.css";

const DIM = "rgba(35,35,38,.62)", N = 100;
/* ---------- the village: everybody has a place between 0 and 1, and goes to the middle of those who are near ---------- */
const first = (mule: boolean) => { const x = Array.from({ length: N }, (_, i) => (i + 0.15 + 0.7 * rnd(i)) / N); if (mule) x[N - 1] = 1; return x; };
const evening = (x: number[], near: number, mule: boolean) => x.map((a, i) => { if (mule && i === N - 1) return 1; let s = 0, c = 0; for (const b of x) if (Math.abs(a - b) <= near + 1e-9) { s += b; c++; } return s / c; });
type Town = { days: number[][]; near: number; mule: boolean; at: number };
/** All evenings until nothing moves any more. */
function live(near: number, mule: boolean, at = 0): Town { const days = [first(mule)]; for (let i = 0; i < 600; i++) { const a = days[days.length - 1], b = evening(a, near, mule); days.push(b); if (Math.max(...b.map((v, k) => Math.abs(v - a[k]))) < 1e-4) break; } return { days, near, mule, at }; }
function groups(x: number[]) { const s = [...x].sort((a, b) => a - b), g = [[s[0]]]; for (const a of s.slice(1)) { const l = g[g.length - 1]; if (a - l[l.length - 1] < 0.02) l.push(a); else g.push([a]); } return g; }

const X = (v: number) => -236 + v * 472;
function hut(g: G, x: number, y: number, k: number, i: number) { g.save(); g.translate(x, y); g.scale(k, k); const b = [[-15, 0], [-15, -20], [15, -20], [15, 0]], r = [[-20, -20], [0, -38], [20, -20]]; rough(g, b, { close: true, fill: "#e4e2da", w: 1.7 }); rough(g, r, { close: true, fill: i % 2 ? "#a9a7a2" : "#8b8a88", w: 1.7 }); hatch(g, r, { gap: 4 }); rough(g, [[-3, 0], [-3, -11], [4, -11], [4, 0]], { w: 1.3 }); g.restore(); }
/** The people on one line, and above them the way that everybody has gone. */
function square(g: G, v: Town, t: number) {
  const last = v.days.length - 1, slow = Math.max(0.03, Math.min(1.1, 12 / Math.max(1, last))), d = clamp((t - v.at) / slow, 0, last), n = Math.floor(d), q = d - n, now = v.days[n].map((a, i) => mix(a, v.days[Math.min(last, n + 1)][i], q)), step = Math.min(24, 250 / Math.max(6, last)), base = 96;
  g.save(); g.strokeStyle = INK; g.lineWidth = 0.7; g.globalAlpha *= 0.42; for (let i = 0; i < N; i++) { g.beginPath(); g.moveTo(X(now[i]), base); for (let k = n; k >= 0; k--) g.lineTo(X(v.days[k][i]), base - (d - k) * step); g.stroke(); } g.restore();
  rough(g, [[-256, 128], [256, 128]], { w: 2 }); now.forEach((a, i) => { const mule = v.mule && i === N - 1, x = X(a), y = 122 - (rnd(i + 60) * 22) - Math.abs(Math.sin(t * 2 + i)) * 1.6; g.fillStyle = mule ? INK : i % 3 ? "#77767a" : "#a9a7a2"; g.strokeStyle = INK; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x - 4, y + 5); g.lineTo(x - 2.6, y - 4); g.lineTo(x + 2.6, y - 4); g.lineTo(x + 4, y + 5); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(x, y - 7.4, 3.2, 0, 7); g.fillStyle = mule ? INK : "#f6f4ec"; g.fill(); g.stroke(); });
  const w = v.near * 472; rough(g, [[-w / 2, 150], [w / 2, 150]], { w: 2.4 }); for (const s of [-1, 1]) rough(g, [[(s * w) / 2, 144], [(s * w) / 2, 156]], { w: 2.4 }); write(g, "so far one can hear", 0, 178, 18, DIM); write(g, `evening ${n}`, 0, -196, 23); write(g, "more salt", -256, 210, 17, DIM, "left"); write(g, "less salt", 256, 210, 17, DIM, "right");
}
function village(g: G, t: number, parts: number[]) {
  rough(g, [[-290, 130], [290, 130]], { w: 2.2 }); let i = 0; for (const [k, c] of parts.entries()) { const x0 = parts.length === 1 ? 0 : -170 + (340 * k) / (parts.length - 1); for (let q = 0; q < c; q++) hut(g, x0 + (q - (c - 1) / 2) * 40, 130 - (q % 2) * 10, 1.05, i++); }
  const pot = oval(0, 74, 40, 24, 18, 0, 3.14); g.save(); g.translate(parts.length === 2 ? 0 : 214, 46); g.scale(0.8, 0.8); rough(g, [[-40, 74], ...pot, [40, 74]], { close: true, fill: "#8b8a88", w: 2.2 }); hatch(g, pot, { gap: 5 }); for (const s of [-12, 0, 12]) rough(g, Array.from({ length: 6 }, (_, k) => [s + Math.sin(t * 2 + k + s) * 4, 66 - k * 9]), { w: 1.3, twice: false }); g.restore();
}

type Play = { a: Town; b: Town };
function draw(g: G, w: number, h: number, z: number, t: number, p: Play) {
  paper(g, w, h); const wide = w > 860, s = wide ? Math.min((w * 0.48) / 580, (h * 0.86) / 500) : Math.min((w * 0.94) / 580, (h * 0.42) / 440), cx = wide ? w * 0.72 : w * 0.5, cy = h * (wide ? 0.53 : 0.76);
  for (const v of [p.a, p.b]) if (v.at < 0) v.at = t;
  const show = (a: number, f: () => void) => { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(cx, cy + (1 - a) * 14); g.scale(s, s); f(); g.restore(); };
  show(1 - seg(z, 1.35, 1.65), () => village(g, t, [7])); show(near(z, 2, 0.34), () => square(g, p.a, t)); show(near(z, 3, 0.34), () => village(g, t, [4, 4])); show(near(z, 4, 0.34), () => square(g, p.b, t));
  show(seg(z, 4.4, 4.7), () => { village(g, t, z > 5.5 ? [3, 3] : [4, 3]); if (z > 5.5) { man(g, -44, 130, 1.05, { sit: true, arm: 0.9 + 0.2 * Math.sin(t), look: 0.3, t }); tortoise(g, 42, 130, 0.9, { t, face: -1, up: 0.6 }); } });
  veil(g, w, h, "#e8e6df", 0.5); film(g, w, h, t, 0.35, 0);
}

const count = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven"];
function Hear({ v, set }: { v: number; set: (v: number) => void }) { return <label className={ideas.slider}><span>How near is near <b>{v.toFixed(2)}</b></span><input type="range" min="0.04" max="0.6" step="0.01" value={v} onChange={(e) => set(+e.target.value)} /></label>; }

export function VillageStory({ children }: { children: React.ReactNode }) {
  const play = useRef<Play | null>(null); if (!play.current) play.current = { a: live(0.1, false, -1), b: live(0.25, true, -1) };
  const [a, setA] = useState(0.1), [b, setB] = useState(0.25), clock = useRef(0), scene = useCallback((g: G, w: number, h: number, z: number, t: number) => { clock.current = t; draw(g, w, h, z, t, play.current!); }, []);
  const [ga, setGa] = useState(() => groups(play.current!.a.days.at(-1)!).length), [end, setEnd] = useState(() => { const d = play.current!.b.days; return { lost: groups(d.at(-1)!).length > 1, n: d.length - 1 }; });
  const steps: Step[] = [
    { kind: "title", body: <><h1>The village with one opinion</h1><Tell>A story about soup. (It is about soup until the end. (Please believe this.))</Tell></> },
    { body: <Tell note={<>This is the model of Rainer Hegselmann and Ulrich Krause: “bounded confidence”.</>}>A hundred people live in a village, and every evening they talk about how much salt belongs into the soup. They are reasonable. Everybody listens, and in the morning everybody has moved to the middle of what he has heard. There is only one small condition. One listens only to people who are not too far away from the truth. (The truth is what one thinks oneself.)</Tell> },
    { body: (
      <>
        <p>You decide what “too far” is.</p>
        <Hear v={a} set={(v) => { const n = live(v, false, clock.current); play.current!.a = n; setA(v); setGa(groups(n.days.at(-1)!).length); }} />
        <div className={styles.answer} aria-live="polite"><Tell>{ga === 1 ? "In the end there is one village and one soup. (Everybody was heard. (More exactly: there was nobody whom nobody heard.))" : ga === 2 ? "In the end there are two villages. (They have the same church and two soups. In each of them everybody agrees with everybody. (So it must be true.))" : `In the end there are ${count[ga] ?? ga} villages. (Nobody wanted this. Everybody only went to the middle.)`}</Tell></div>
      </>
    ) },
    { body: <Tell>Look at two villages for a moment. Nobody there is stubborn. Nobody has lied, and nobody has shouted. Everybody has moved, every evening, towards the others. And at some point there was a last person in the middle who still heard both sides. He went to the middle of his friends. (It was a small step. (Behind him it was quiet.))</Tell> },
    { body: (
      <>
        <Tell>Now one of them is different. He stands at the very end, and he never moves. He says his sentence every evening. (He is the dark one.)</Tell>
        <Hear v={b} set={(v) => { const n = live(v, true, clock.current); play.current!.b = n; setB(v); setEnd({ lost: groups(n.days.at(-1)!).length > 1, n: n.days.length - 1 }); }} />
        <div className={styles.answer} aria-live="polite">{end.lost ? <Tell>{b < 0.2 ? "They are far away from him, and from each other. (He speaks to the wall, and the wall is of his opinion.)" : "The others have agreed without him. (He is still talking. (He has an excellent argument, too.))"}</Tell> : <Tell>{`After ${end.n} evenings the whole village is where he is. (They had listened to everybody, also to him. He was the only one who did not listen. (This is the sentence that I did not want to write.))`}</Tell>}</div>
      </>
    ) },
    { body: <Tell>So if they hear too little, they fall apart, and if they hear everything, the one who never listens wins. I have looked for the right place on the slider. There is something in the middle, where they agree and he stays alone. But it is not a law. It depends on where he stands, and on how many of him there are. (A slider is not advice.)</Tell> },
    { body: <Tell>In the evening the old man sits between the two villages and cooks. People come from both sides, because it smells good. He asks nobody about the salt. It stands on the table. (So that was the solution. (It works for salt.))</Tell> },
  ];
  return <Story steps={steps} draw={scene} theme={{ "--story-ink": INK, "--story-back": "#efefef", "--story-panel": "rgba(234,234,234,.92)" } as React.CSSProperties}>{children}</Story>;
}
