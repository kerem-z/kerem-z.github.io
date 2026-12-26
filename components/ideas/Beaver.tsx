"use client";

import { useCallback, useRef, useState } from "react";
import { clamp, film, near, seg, veil, type G } from "../story/art";
import { hatch, man, oval, paper, PENCIL as INK, rough, write } from "../story/sketch";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";

const DIM = "rgba(35,35,38,.62)", MOOD = "ABCDE";
/* ---------- the machine: in every mood, for “no log” and “log”: what to leave there, where to go, and the next mood. −1 means stop ---------- */
type Rule = [number, number, number];
const CHAMPION: Rule[] = [[1, 1, 1], [1, -1, 2], [1, 1, 2], [1, 1, 1], [1, 1, 3], [0, -1, 4], [1, -1, 0], [1, -1, 3], [1, 1, -1], [0, -1, 0]], TOTAL = 47176870, HOME = 14000;
const FIRST: Rule[] = [[1, 1, 1], [1, 1, 0], [1, -1, 0], [0, 1, -1]];
type Run = { rules: Rule[]; tape: Uint8Array; at: number; mood: number; n: number };
const begin = (rules: Rule[], size = 16000, at = HOME): Run => ({ rules, tape: new Uint8Array(size), at, mood: 0, n: 0 });
function step(r: Run, times: number) { const { rules, tape } = r; let { at, mood, n } = r; for (let k = 0; k < times && mood >= 0; k++) { const m = rules[mood * 2 + tape[at]]; tape[at] = m[0]; at += m[1]; mood = m[2]; n++; } r.at = at; r.mood = mood; r.n = n; }
/** With two moods nobody can work longer than six steps and then stop. So after six steps one knows everything. */
function judge(rules: Rule[]) { const r = begin(rules, 80, 40); step(r, 7); return { stops: r.mood < 0, n: r.n, logs: r.tape.reduce((a, b) => a + b, 0) }; }

function beaver(g: G, x: number, y: number, k: number, face: number, t: number, busy: boolean) {
  g.save(); g.translate(x, y + (busy ? -Math.abs(Math.sin(t * 9)) * 3 : 0)); g.scale(k * face, k); const tail = [[-28, -8], [-52, -14 + Math.sin(t * 5) * 3], [-68, -8 + Math.sin(t * 5) * 4], [-52, 0], [-28, -2]]; rough(g, tail, { close: true, fill: "#8b8a88", w: 1.8 }); hatch(g, tail, { gap: 4, cross: true });
  const body = [[-32, 0], [-34, -20], [-20, -36], [4, -38], [18, -28], [20, 0]]; rough(g, body, { close: true, fill: "#a9a7a2", w: 2 }); hatch(g, body, { gap: 4, angle: 0.4 }); const h = [[6, -30], [6, -46], [18, -54], [32, -50], [42, -38], [38, -28], [22, -24]]; rough(g, h, { close: true, fill: "#bdbbb6", w: 1.9 }); hatch(g, [[6, -30], [6, -46], [18, -54], [20, -30]], { gap: 4 }); rough(g, oval(12, -52, 4.4, 4.4, 8), { close: true, fill: "#8b8a88", w: 1.5 });
  g.fillStyle = INK; g.beginPath(); g.ellipse(27, -43, 1.8, t % 3.6 < 0.13 ? 0.3 : 2.2, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(42, -39, 3.2, 2.6, 0, 0, 7); g.fill(); rough(g, [[33, -29], [33, -21], [40, -21], [40, -30]], { close: true, fill: "#fff", w: 1.3 }); rough(g, [[36.5, -29], [36.5, -21]], { w: 1 }); for (const q of [-18, 6]) rough(g, [[q, -2], [q + 10 + Math.sin(t * 9 + q) * (busy ? 4 : 0), 0]], { w: 4 }); g.restore();
}
const log = (g: G, x: number, y: number) => { const f = [[x - 11, y], [x - 11, y - 34], [x + 11, y - 34], [x + 11, y]]; rough(g, f, { close: true, fill: "#bdbbb6", w: 1.6 }); hatch(g, f, { gap: 5, angle: 1.4 }); rough(g, oval(x, y - 34, 11, 4.4, 10), { close: true, fill: "#e4e2da", w: 1.4 }); };
/** Seventeen places of the river, and the beaver over the one where he is. */
function river(g: G, r: Run, t: number, y = 60) {
  const c = r.at, off = 8; for (let i = 0; i < 17; i++) { const x = -256 + i * 32, on = r.tape[c - off + i]; rough(g, [[x - 14, y + 4], [x + 14, y + 4]], { w: 1.6, twice: false }); if (on) log(g, x, y); } for (let k = 0; k < 3; k++) rough(g, Array.from({ length: 22 }, (_, i) => [-272 + i * 26, y + 18 + k * 11 + Math.sin(i * 0.9 + t * 1.2 + k * 2) * 3]), { w: 1.3 - k * 0.25, twice: false });
  beaver(g, 0, y - (r.tape[c] ? 38 : 0), 1, r.mood >= 0 && r.rules[r.mood * 2 + r.tape[c]][1] < 0 ? -1 : 1, t, r.mood >= 0); write(g, r.mood < 0 ? "(stopped)" : `mood ${MOOD[r.mood]}`, 0, y - 112, 22, DIM); rough(g, [[-5, y + 58], [0, y + 50], [5, y + 58]], { w: 2 });
}
function scores(g: G) { const R = [["1", "1"], ["2", "6"], ["3", "21"], ["4", "107"], ["5", "47,176,870"], ["6", "?"]]; write(g, "moods", -170, -168, 20, DIM); write(g, "the longest work that ends", 60, -168, 20, DIM); rough(g, [[-240, -150], [240, -150]], { w: 2 }); R.forEach(([a, b], i) => { write(g, a, -170, -110 + i * 52, 30); write(g, b, 60, -110 + i * 52, i === 4 ? 40 : 30, i === 5 ? DIM : INK); }); }

/** On a phone the words need more room, so the picture steps back. */
const small = (g: G, k: number, y = 215) => { g.translate(0, y * (1 - k)); g.scale(k, k); };

type Play = { own: Run; rules: Rule[]; last: number; big: Run; on: number | null };
function draw(g: G, w: number, h: number, z: number, t: number, p: Play) {
  paper(g, w, h); const wide = w > 860, s = wide ? Math.min((w * 0.48) / 580, (h * 0.84) / 480) : Math.min((w * 0.94) / 580, (h * 0.4) / 400), cx = wide ? w * 0.725 : w * 0.5, cy = h * (wide ? 0.54 : 0.76);
  const show = (a: number, f: () => void) => { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(cx, cy + (1 - a) * 14); g.scale(s, s); f(); g.restore(); };
  if (Math.abs(z - 2) < 0.7) { const done = p.own.mood < 0, wait = done || p.own.n > 24 ? 2.4 : 0.55; if (t - p.last > wait) { p.last = t; if (done || p.own.n > 24) p.own = begin(p.rules, 80, 40); else step(p.own, 1); } }
  if (p.on !== null && p.big.mood >= 0) { const u = t - p.on, goal = Math.min(TOTAL, Math.floor(2 * u + (1.95 ** u - 1) * 1.6)); step(p.big, clamp(goal - p.big.n, 0, 900000)); }
  show(1 - seg(z, 1.35, 1.65), () => { const r = begin(CHAMPION); step(r, Math.floor(t * 2) % 160); river(g, r, t); }); show(near(z, 2, 0.34), () => { if (!wide) small(g, 0.78, 190); river(g, p.own, t); write(g, `step ${p.own.n}`, 0, -140, 30); });
  show(near(z, 3, 0.34), () => scores(g)); show(near(z, 4, 0.34), () => { river(g, p.big, t); write(g, p.big.n.toLocaleString("en"), 0, -130, 52); write(g, p.big.mood < 0 ? "steps, and then he stopped" : "steps", 0, -100, 20, DIM); });
  show(near(z, 5, 0.34), () => scores(g)); show(seg(z, 5.4, 5.7), () => { rough(g, [[-290, 120], [290, 120]], { w: 2.2 }); beaver(g, 96, 120, 1.35, -1, t, false); man(g, -90, 120, 1.25, { sit: true, look: 0.2, arm: 0.6, t }); log(g, 176, 120); log(g, 204, 120); });
  veil(g, w, h, "#e8e6df", 0.5); film(g, w, h, t, 0.35, 0);
}

const pad = { padding: "0.4rem 0.7rem" };
function Wire({ rules, set }: { rules: Rule[]; set: (r: Rule[]) => void }) {
  const r = judge(rules), turn = (i: number, k: number) => set(rules.map((q, j) => (j !== i ? q : (q.map((v, m) => (m !== k ? v : k === 0 ? 1 - v : k === 1 ? -v : v === 1 ? -1 : v + 1)) as Rule))));
  return (
    <>
      <p>Here is a small one with two moods. You write his rules. (Touch a word to change it.)</p>
      <div style={{ display: "grid", gap: "0.4rem", margin: "1rem 0", fontSize: "1rem" }}>
        {rules.map((q, i) => <div key={i} className={styles.choices} style={{ margin: 0, display: "flex", flexWrap: "nowrap", alignItems: "center", gap: "0.35rem" }}><span style={{ minWidth: "4.6rem", fontSize: "0.92rem" }}>{MOOD[i >> 1]}, {i % 2 ? "log" : "empty"}:</span><button type="button" style={pad} onClick={() => turn(i, 0)}>{q[0] ? "log" : "empty"}</button><button type="button" style={pad} onClick={() => turn(i, 1)}>{q[1] > 0 ? "right" : "left"}</button><button type="button" style={pad} onClick={() => turn(i, 2)}>{q[2] < 0 ? "stop" : MOOD[q[2]]}</button></div>)}
      </div>
      <div className={styles.answer} aria-live="polite">{r.stops ? <Tell>{r.n === 6 ? "Six steps, and then he stops. This is the best that is possible with two moods. (You have found a busy beaver. (There is no prize. There is a beaver.))" : `He stops after ${r.n} ${r.n === 1 ? "step" : "steps"}. (It can be done better. The record is six.)`}</Tell> : <Tell>He will never stop. (I know this after seven steps. (How? Please keep scrolling. (He keeps working.)))</Tell>}</div>
    </>
  );
}

export function BeaverStory({ children }: { children: React.ReactNode }) {
  const play = useRef<Play>({ own: begin(FIRST, 80, 40), rules: FIRST, last: 0, big: begin(CHAMPION), on: null }), clock = useRef(0), [rules, setRules] = useState<Rule[]>(FIRST), [on, setOn] = useState(false);
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => { clock.current = t; draw(g, w, h, z, t, play.current); }, []);
  const steps: Step[] = [
    { kind: "title", body: <><h1>The busiest beaver</h1><Tell>A story about work that ends. (It takes some time to end.)</Tell></> },
    { body: <Tell>A beaver walks along a river. At every place there is a log, or there is none. He looks at it, he leaves a log there or takes it away, and he goes one place to the left or to the right. That is all. He has no plan. He has moods, and his mood tells him what to do. (I know people like this.)</Tell> },
    { body: <Wire rules={rules} set={(r) => { play.current.rules = r; play.current.own = begin(r, 80, 40); play.current.last = clock.current; setRules(r); }} /> },
    { body: <Tell note={<>Tibor Radó invented this game in 1962. The numbers are the largest number of steps that a machine with so many states can make on an empty tape before it stops.</>}>Now the question. The beaver starts at an empty river, and he has to stop at some time. How long can he work before? With two moods it is six steps. And this is more than a record. If a beaver with two moods makes a seventh step, he will never stop. One number, and one can look into the future of all of them. (This is why nobody can have a list of these numbers for all moods. (Turing would not allow it.))</Tell> },
    { body: (
      <>
        <Tell>With five moods there is this one. Two people found him in 1989. He really runs here, in your computer, slowly at first and then faster and faster.</Tell>
        <div className={styles.choices}><button type="button" onClick={() => { play.current.big = begin(CHAMPION); play.current.on = clock.current; setOn(true); }}>{on ? "From the beginning" : "Let him work"}</button></div>
        <div className={styles.answer} aria-live="polite">{on ? <Tell>(It takes about half a minute. You may get a coffee. (He does not drink coffee.))</Tell> : null}</div>
      </>
    ) },
    { body: <Tell note={<>The bbchallenge collaboration, 2025. The proof goes through 181,385,789 machines and was checked with the proof assistant Coq.</>}>47,176,870. But is there one who is even busier? To know this, one has to look at all the others who are still working, and prove for each of them that he will never stop. It took more than thirty years. In the end it was done by a group of people on the internet, many of them amateurs, and a computer checked the proof. (With six moods it is not known. The number is already so large that one cannot write it down. (Not “difficult”. There is no room.))</Tell> },
    { body: <Tell>In the evening the beaver has stopped. He sits on the grass and looks at 4,098 logs. The old man asks him what it will be. The beaver does not know. (It was only the longest way to finish. (The old man nods. He is writing a thesis.))</Tell> },
  ];
  return <Story steps={steps} draw={scene} theme={{ "--story-ink": INK, "--story-back": "#efefef", "--story-panel": "rgba(234,234,234,.92)" } as React.CSSProperties}>{children}</Story>;
}
