"use client";

import { useCallback, useRef, useState } from "react";
import { film, near, rnd, seg, veil, type G } from "../story/art";
import { hatch, man, oval, paper, PENCIL as INK, rough, tortoise, write } from "../story/sketch";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";
import ideas from "./ideas.module.css";

const DIM = "rgba(35,35,38,.62)", WORDS = 60, SIZE = 64;
/* ---------- the network, the examiner, and the dice. Everything is really trained here ---------- */
const DATA = (() => {
  let sd = 11; const U = () => (sd = (sd * 48271) % 2147483647) / 2147483647, N = () => Math.sqrt(-2 * Math.log(U())) * Math.cos(6.28318 * U()), ids = Array.from({ length: WORDS }, (_, i) => i);
  const truth: number[] = ids.map((i) => (i % 2 ? 1 : -1)), dice = [...truth]; for (let i = WORDS - 1; i > 0; i--) { const j = Math.floor(U() * (i + 1)); [dice[i], dice[j]] = [dice[j], dice[i]]; } const own = ids.map(() => Array.from({ length: SIZE }, N));
  /** What the network has inside when it sees the word i: its own pattern, some noise, and, if it knows, the answer in one place. */
  const see = (i: number, knows: boolean) => { const h = own[i].map((v) => v + 0.35 * N()); if (knows) h[0] = 1.6 * truth[i] + 0.5 * N(); return h; }, set = (n: number, knows: boolean) => ids.flatMap((i) => Array.from({ length: n }, () => ({ i, h: see(i, knows) })));
  return { truth, dice, sets: [false, true].map((k) => ({ learn: set(6, k), test: set(5, k) })) };
})();
/** A linear examiner who may look at the first k numbers (least squares with a small ridge), and how often he is right on fresh examples. */
function exam(knows: boolean, k: number, label: number[]) {
  const { learn, test } = DATA.sets[knows ? 1 : 0], A = Array.from({ length: k + 1 }, (_, i) => Array.from({ length: k + 2 }, (_, j) => (i === j ? 1 : 0))), x = (h: number[], i: number) => (i < k ? h[i] : 1);
  for (const { i: w, h } of learn) for (let i = 0; i <= k; i++) { const a = x(h, i); for (let j = 0; j <= k; j++) A[i][j] += a * x(h, j); A[i][k + 1] += a * label[w]; }
  for (let i = 0; i <= k; i++) for (let r = i + 1; r <= k; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c <= k + 1; c++) A[r][c] -= f * A[i][c]; }
  const w: number[] = Array(k + 1).fill(0); for (let i = k; i >= 0; i--) { let s = A[i][k + 1]; for (let j = i + 1; j <= k; j++) s -= A[i][j] * w[j]; w[i] = s / A[i][i]; }
  return test.filter(({ i, h }) => w.reduce((s, v, j) => s + v * x(h, j), 0) > 0 === label[i] > 0).length / test.length;
}
const SIZES = [1, 2, 4, 8, 16, 32, 48, 64];
type Marks = { truth: number; dice: number };
const marks = (knows: boolean, k: number): Marks => ({ truth: exam(knows, k, DATA.truth), dice: exam(knows, k, DATA.dice) });

/** What the first report says: all 64 numbers, and a machine without any answer in it. */
const FULL = marks(false, 64);

function machine(g: G, x: number, y: number, t: number, lamp: boolean) {
  const b = [[x - 78, y - 150], [x + 78, y - 150], [x + 78, y], [x - 78, y]]; rough(g, b, { close: true, fill: "#a9a7a2", w: 2.2 }); hatch(g, b, { gap: 8 }); const win = [[x - 58, y - 132], [x + 58, y - 132], [x + 58, y - 46], [x - 58, y - 46]]; rough(g, win, { close: true, fill: "#f6f4ec", w: 2 });
  for (let i = 0; i < 40; i++) { const u = Math.sin(t * (0.6 + rnd(i) * 1.4) + i * 7), r = 1.6 + 2.6 * Math.abs(u), px = x - 49 + (i % 8) * 14, py = y - 121 + Math.floor(i / 8) * 16; g.fillStyle = u > 0 ? INK : "#a9a7a2"; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); } if (lamp) rough(g, oval(x - 49, y - 121, 10, 10, 12), { w: 2.4 }); for (const q of [-48, 48]) rough(g, [[x + q, y], [x + q, y + 12]], { w: 6 }); for (const q of [-30, 0, 30]) rough(g, oval(x + q, y - 22, 6, 6, 10), { close: true, fill: "#dedcd5", w: 1.6 });
}
function office(g: G, t: number, say: string, lamp = false) { rough(g, [[-290, 170], [290, 170]], { w: 2.2 }); machine(g, 150, 158, t, lamp); man(g, -130, 170, 1.35, { look: 0.05, arm: 1.2, t }); const pad = [[-92, 42], [-52, 34], [-46, 74], [-86, 82]]; rough(g, pad, { close: true, fill: "#f6f4ec", w: 1.8 }); for (const q of [0, 8, 16]) rough(g, [[-84, 52 + q], [-58, 47 + q]], { w: 1.2, twice: false }); if (say) { const b = [[-70, -190], [110, -190], [110, -132], [-50, -132], [-78, -104], [-70, -138]]; rough(g, b, { close: true, fill: "#f6f4ec", w: 1.8 }); write(g, say, 20, -152, 25); } }
/** Two bars: the real subject, and the one that was made with dice. */
function report(g: G, m: Marks, k: number, both: boolean) {
  const bar = (y: number, name: string, v: number, dark: boolean) => { const f = [[-240, y], [-240 + 480 * v, y], [-240 + 480 * v, y + 54], [-240, y + 54]]; write(g, name, -240, y - 14, 21, INK, "left"); rough(g, [[-240, y], [240, y], [240, y + 54], [-240, y + 54]], { close: true, w: 1.3 }); rough(g, f, { close: true, fill: dark ? "#8b8a88" : "#dedcd5", w: 2 }); hatch(g, f, { gap: dark ? 5 : 9 }); write(g, `${Math.round(v * 100)}%`, 240, y - 12, 27, INK, "right"); };
  bar(both ? -96 : -40, "the subject", m.truth, true); if (both) bar(36, "nonsense, made with dice", m.dice, false); const x = 0, y = both ? -96 : -40, h = both ? 200 : 68; g.setLineDash([5, 7]); rough(g, [[x, y - 6], [x, y + h - 6]], { w: 1.6, twice: false }); g.setLineDash([]); write(g, "guessing", x, y + h + 16, 17, DIM); write(g, `he looks at ${k} of 64 numbers`, 0, both ? -186 : -130, 21, DIM);
}

/** On a phone the words need more room, so the picture steps back. */
const small = (g: G, k: number, y = 215) => { g.translate(0, y * (1 - k)); g.scale(k, k); };

type Play = { m: Marks; k: number };
function draw(g: G, w: number, h: number, z: number, t: number, p: Play) {
  paper(g, w, h); const wide = w > 860, s = wide ? Math.min((w * 0.47) / 580, (h * 0.86) / 480) : Math.min((w * 0.94) / 580, (h * 0.42) / 420), cx = wide ? w * 0.725 : w * 0.5, cy = h * (wide ? 0.54 : 0.755);
  const show = (a: number, f: () => void) => { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(cx, cy + (1 - a) * 14); g.scale(s, s); f(); g.restore(); };
  show(1 - seg(z, 2.35, 2.65), () => office(g, t, z < 0.5 ? "" : z < 1.5 ? "Noun or verb?" : `${Math.round(FULL.truth * 100)} percent!`)); show(near(z, 3, 0.34), () => { if (!wide) small(g, 0.74); report(g, p.m, p.k, true); }); show(near(z, 4, 0.34), () => office(g, t, "", true));
  show(seg(z, 4.4, 4.7), () => { office(g, t, z > 5.5 ? "Hm." : ""); if (z > 5.5) tortoise(g, 6, 170, 0.8, { t, up: 0.7, face: -1 }); }); veil(g, w, h, "#e8e6df", 0.5); film(g, w, h, t, 0.35, 0);
}

export function ExaminerStory({ children }: { children: React.ReactNode }) {
  const [knows, setKnows] = useState(false), [n, setN] = useState(7), [m, setM] = useState<Marks>(FULL), play = useRef<Play>({ m, k: 64 }), scene = useCallback((g: G, w: number, h: number, z: number, t: number) => draw(g, w, h, z, t, play.current), []);
  const set = (a: boolean, b: number) => { const v = marks(a, SIZES[b]); play.current = { m: v, k: SIZES[b] }; setKnows(a); setN(b); setM(v); }, gap = Math.round(m.truth * 100) - Math.round(m.dice * 100), pc = (v: number) => Math.round(v * 100);
  const steps: Step[] = [
    { kind: "title", body: <><h1>The examiner who knew the answer</h1><Tell>A story about good marks. (Somebody has learned something. (The question is who.))</Tell></> },
    { body: <Tell note={<>Such a small reader is called a probe. It gets the inner numbers of a network and is trained to say something about them, for example the kind of a word.</>}>There is a machine that has read many books. Inside it has 64 numbers, and they jump around. Does it know what a noun is? One cannot ask the machine. So they send an examiner. He looks at the numbers, he is told the right answers for some examples, and after some practice he says for new examples: noun, verb, noun.</Tell> },
    { body: <Tell>{`${Math.round(FULL.truth * 100)} percent are right. Everybody is happy. It is in there, they say. The machine understands grammar. They write a paper. (I have to tell you something about this machine. (I made it. There is nothing about nouns in it. I only put noise in there.))`}</Tell> },
    { hold: true, body: <Tell>How is this possible? Every word has its own noise, always nearly the same. So a diligent examiner can learn the words by heart. And how does one catch him? With a second subject, in which the answers were made with dice. Nobody can know it. One can only learn it. (I have had subjects like this.)</Tell> },
    { body: (
      <>
        <p>Here are his marks in both. Change the machine, and change the examiner.</p>
        <div className={styles.choices}><button type="button" aria-pressed={!knows} onClick={() => set(false, n)}>A machine full of noise</button><button type="button" aria-pressed={knows} onClick={() => set(true, n)}>One that knows it</button></div>
        <label className={ideas.slider}><span>The examiner may look at <b>{SIZES[n]}</b></span><input type="range" min="0" max="7" step="1" value={n} onChange={(e) => set(knows, +e.target.value)} /></label>
        <div className={styles.answer} aria-live="polite"><Tell>{!knows ? (n > 4 ? `${pc(m.truth)}% in grammar, and ${pc(m.dice)}% in nonsense. (He is an excellent student. He should not be an examiner.)` : `${pc(m.truth)}% and ${pc(m.dice)}%. With so few numbers he cannot learn it by heart, and now one sees that ${n > 2 ? "there is not much there" : "there is nothing there"}.`) : gap > 15 ? `${pc(m.truth)}% in grammar, and only ${pc(m.dice)}% in nonsense. (Now the good mark means something. It belongs to the machine.)` : `${pc(m.truth)}% and ${pc(m.dice)}%. This machine really knows it. But with this examiner one cannot see it. (He knows everything, always. Give him less.)`}</Tell></div>
      </>
    ) },
    { body: <Tell note={<>John Hewitt and Percy Liang, 2019. They call the nonsense subject a control task, and the difference between the two marks selectivity.</>}>So the mark alone says nothing. The difference between the two marks says something. In the machine that knows it, the answer is written in one place, and even a lazy examiner finds it there. In the other one it is nowhere, and only a very good one “finds” it. (The better the examiner, the less one learns about the student. (Schools do not like this sentence.))</Tell> },
    { body: <Tell>And there is one more thing. Suppose that it is really in there, in one place, and easy to find. Does the machine use it? The examiner cannot say this. He has only looked. Somebody would have to go in, turn this one number around, and see if the machine begins to speak differently. (Knowing where the umbrella stands is not the same as being dry.)</Tell> },
    { body: <Tell>In the evening he examines the tortoise. She gives no answer to any question. He writes down: 50 percent. (This is the only honest mark of the whole week. (She is a little proud of it.))</Tell> },
  ];
  return <Story steps={steps} draw={scene} theme={{ "--story-ink": INK, "--story-back": "#efefef", "--story-panel": "rgba(234,234,234,.92)" } as React.CSSProperties}>{children}</Story>;
}
