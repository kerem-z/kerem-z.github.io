"use client";

import { useCallback, useRef, useState } from "react";
import { cat, film, mix, near, rnd, seg, veil, type G } from "../story/art";
import { hatch, man, oval, paper, PENCIL as INK, rough, tortoise, write } from "../story/sketch";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";
import ideas from "./ideas.module.css";

const DIM = "rgba(35,35,38,.62)", s1 = (x: number) => 1 / (1 + Math.exp(-x));
/* ---------- the witness: a case has a strength z. He is right with the chance s(z), and he says s(k·z) ---------- */
const CASES = Array.from({ length: 1200 }, (_, i) => { const z = -2.2 + (6.6 * (i + 0.5)) / 1200; return { z, w: Math.exp(-((z - 1.1) ** 2) / 2.42) }; });
function hear(k: number) {
  let W = 0, right = 0, says = 0, fine = 0; const box = Array.from({ length: 5 }, () => [0, 0, 0]);
  for (const { z, w } of CASES) { const c = s1(k * z), sure = Math.max(c, 1 - c), hit = z >= 0 ? s1(z) : 1 - s1(z); W += w; right += w * hit; says += w * sure; fine += w * (hit * (1 - sure) ** 2 + (1 - hit) * sure ** 2); const b = box[Math.min(4, Math.floor((sure - 0.5) * 10))]; b[0] += w; b[1] += w * hit; b[2] += w * sure; }
  return { right: right / W, says: says / W, fine: fine / W, box: box.map(([n, h, c]) => (n / W > 0.004 ? { n: n / W, hit: h / n, says: c / n } : null)) };
}

function court(g: G, t: number, words: string, fog = false) {
  rough(g, [[-290, 170], [290, 170]], { w: 2.2 }); const desk = [[60, -20], [236, -20], [246, 170], [50, 170]]; rough(g, desk, { close: true, fill: "#a9a7a2", w: 2.2 }); hatch(g, desk, { gap: 7 }); rough(g, [[46, -34], [250, -34], [250, -18], [46, -18]], { close: true, fill: "#8b8a88", w: 2 }); cat(g, 150, -34, "#77767a", { k: 1.75, face: -1, t });
  man(g, -150, 132, 1.2, { look: -0.25, arm: 0.4, t }); const box = [[-206, 60], [-92, 60], [-92, 170], [-206, 170]]; rough(g, box, { close: true, fill: "#cfcdc6", w: 2.2 }); hatch(g, box, { gap: 8 }); rough(g, [[-216, 50], [-82, 50], [-82, 62], [-216, 62]], { close: true, fill: "#8b8a88", w: 2 });
  const b = [[-90, -190], [40, -190], [40, -132], [-60, -132], [-92, -108], [-82, -136], [-90, -138]]; rough(g, b, { close: true, fill: "#f6f4ec", w: 1.8 }); write(g, words, -24, -151, 32); if (fog) { const f = [[-24, -96], [34, -96], [34, -44], [-24, -44]]; rough(g, f, { close: true, fill: "#f6f4ec", w: 1.8 }); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(70,70,74,${0.15 + rnd(i) * 0.4})`; g.beginPath(); g.arc(-18 + rnd(i + 30) * 46, -90 + rnd(i + 60) * 40, 2 + rnd(i + 90) * 4, 0, 7); g.fill(); } }
}
const X = (p: number) => -210 + (p - 0.5) * 860, Y = (p: number) => 160 - (p - 0.4) * 560;
function axes(g: G, x: string, y: string) { rough(g, [[-214, -190], [-214, 164], [232, 164]], { w: 2 }); for (const q of [0.5, 0.75, 1]) { write(g, `${q * 100}%`, X(q), 188, 17, DIM); write(g, `${q * 100}%`, -224, Y(q) + 5, 16, DIM, "right"); } write(g, x, 10, 214, 19, DIM); g.save(); g.translate(-272, -10); g.rotate(-Math.PI / 2); write(g, y, 0, 0, 19, DIM); g.restore(); }
/** What he says against how often he is right. On the dashed line both are the same. */
function curve(g: G, k: number) {
  const r = hear(k); axes(g, "what he says", "how often it is true"); g.setLineDash([6, 7]); rough(g, [[X(0.5), Y(0.5)], [X(1), Y(1)]], { w: 1.6, twice: false }); g.setLineDash([]); const P = r.box.filter((b) => b !== null); rough(g, P.map((b) => [X(b.says), Y(b.hit)]), { w: 2.6 });
  for (const b of P) { rough(g, [[X(b.says), Y(b.hit)], [X(b.says), Y(b.says)]], { w: 1.1, twice: false }); rough(g, oval(X(b.says), Y(b.hit), 5 + 15 * Math.sqrt(b.n), 5 + 15 * Math.sqrt(b.n), 14), { close: true, fill: "#8b8a88", w: 1.8 }); }
}
/** The fine that he has to expect if he believes 70% and says q. */
const fine = (q: number) => 0.7 * (1 - q) ** 2 + 0.3 * q ** 2;
function bill(g: G, q: number) {
  const x = (p: number) => -220 + p * 440, y = (f: number) => 150 - f * 420; rough(g, [[-226, -170], [-226, 154], [236, 154]], { w: 2 }); rough(g, Array.from({ length: 41 }, (_, i) => [x(i / 40), y(fine(i / 40))]), { w: 2.4 }); for (const p of [0, 0.5, 1]) write(g, `${p * 100}%`, x(p), 178, 17, DIM); write(g, "what he says", 0, 206, 19, DIM); write(g, "the fine", -212, -160, 19, DIM, "left");
  g.setLineDash([4, 6]); rough(g, [[x(0.7), 154], [x(0.7), y(0.21)]], { w: 1.4, twice: false }); g.setLineDash([]); rough(g, oval(x(q), y(fine(q)), 11, 11, 14), { close: true, fill: "#4b4b50", w: 2 }); write(g, fine(q).toFixed(3), x(q), y(fine(q)) - 24, 24);
}
/** The one who always says the same. */
function same(g: G) { axes(g, "what he says", "how often it is true"); g.setLineDash([6, 7]); rough(g, [[X(0.5), Y(0.5)], [X(1), Y(1)]], { w: 1.6, twice: false }); g.setLineDash([]); const v = hear(1).right; rough(g, oval(X(v), Y(v), 22, 22, 18), { close: true, fill: "#8b8a88", w: 2 }); write(g, "every case, always here", X(v) + 34, Y(v) + 34, 19, INK, "left"); }

/** On a phone the words need more room, so the picture steps back. */
const small = (g: G, k: number, y = 215) => { g.translate(0, y * (1 - k)); g.scale(k, k); };

type Play = { k: number; q: number };
function draw(g: G, w: number, h: number, z: number, t: number, p: Play) {
  paper(g, w, h); const wide = w > 860, s = wide ? Math.min((w * 0.47) / 580, (h * 0.86) / 500) : Math.min((w * 0.9) / 580, (h * 0.41) / 440), cx = wide ? w * 0.725 : w * 0.52, cy = h * (wide ? 0.54 : 0.76);
  const show = (a: number, f: () => void) => { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(cx, cy + (1 - a) * 14); g.scale(s, s); f(); g.restore(); };
  show(1 - seg(z, 1.35, 1.65), () => court(g, t, "99%", z > 0.5)); show(near(z, 2, 0.34), () => { if (!wide) small(g, 0.8); curve(g, p.k); }); show(near(z, 3, 0.34), () => { if (!wide) small(g, 0.72); bill(g, p.q); }); show(near(z, 4, 0.34), () => { if (!wide) small(g, 0.85); same(g); }); show(near(z, 5, 0.34), () => curve(g, mix(3.4, 1, seg(Math.sin(t * 0.8), -0.6, 0.6))));
  show(seg(z, 5.4, 5.7), () => { court(g, t, "99%"); const u = ((t * 0.32) % 1.6) / 0.5, fall = Math.max(0, u - 1); g.save(); g.translate(82 - Math.min(1, u) * 40, Math.min(166, -36 + fall * fall * 150)); g.rotate(-fall * 1.6); rough(g, [[-7, -20], [7, -20], [5, 0], [-5, 0]], { close: true, fill: "#f6f4ec", w: 1.8 }); g.restore(); tortoise(g, -20, 170, 0.7, { t, up: 0.8 }); });
  veil(g, w, h, "#e8e6df", 0.5); film(g, w, h, t, 0.35, 0);
}

export function WitnessStory({ children }: { children: React.ReactNode }) {
  const play = useRef<Play>({ k: 4, q: 0.99 }), [k, setK] = useState(4), [q, setQ] = useState(0.99), scene = useCallback((g: G, w: number, h: number, z: number, t: number) => draw(g, w, h, z, t, play.current), []), r = hear(k), pc = (v: number) => Math.round(v * 100);
  const steps: Step[] = [
    { kind: "title", body: <><h1>The witness who was always sure</h1><Tell>A story about two things that look the same from outside. (The cat will decide.)</Tell></> },
    { body: <Tell>The witness is asked if this is the man. He is 99 percent sure. He is asked if it was a Tuesday. 99 percent. The judge shows him a photograph on which there is only fog. (It is a bicycle, says the witness. (99 percent.))</Tell> },
    { body: (
      <>
        <Tell>So the judge makes a drawing. To the right is what he says. Up is how often it is true. If he is honest, he walks on the dashed line. You may turn his voice.</Tell>
        <label className={ideas.slider}><span>How loud he is <b>{k.toFixed(1)}</b></span><input type="range" min="0.2" max="4" step="0.1" value={k} onChange={(e) => { play.current.k = +e.target.value; setK(+e.target.value); }} /></label>
        <div className={styles.answer} aria-live="polite"><Tell>{`He says ${pc(r.says)}%, and he is right in ${pc(r.right)}% of the cases. ${k > 1.15 ? "(He is too loud. He does not know less than before. (He is right equally often, wherever you turn it.))" : k < 0.85 ? "(Now he is too modest. This is also a mistake. (It only sounds better.))" : "(This is the voice that fits. When he says 80, it is 80.)"}`}</Tell></div>
      </>
    ) },
    { body: (
      <>
        <Tell note={<>This is the score of Glenn Brier, a meteorologist, from 1950. The fine is the square of the distance between what one said and what happened.</>}>How does one teach him to be honest? The judge invents a fine. After each case he pays for the distance between his number and the truth, squared. Suppose that he believes 70 percent. What should he say?</Tell>
        <label className={ideas.slider}><span>He says <b>{pc(q)}%</b></span><input type="range" min="0" max="1" step="0.01" value={q} onChange={(e) => { play.current.q = +e.target.value; setQ(+e.target.value); }} /></label>
        <div className={styles.answer} aria-live="polite"><Tell>{Math.abs(q - 0.7) < 0.015 ? "This is the cheapest place, and it is what he believes. (With this fine honesty is a way to save money. (One takes what one can get.))" : q > 0.7 ? "More than he believes. It costs him something. (He pays for the sound of it.)" : "Less than he believes. It costs him something, too. (Modesty is not free here.)"}</Tell></div>
      </>
    ) },
    { body: <Tell>{`Then a second witness comes. He has learned that people like him are right in ${pc(hear(1).right)} percent of all cases. So he says ${pc(hear(1).right)} percent. To everything, also to the fog. And look, he stands exactly on the line. He is perfectly honest, and one can throw him away. (It is not enough that the numbers are true. They also have to be different. (The judge writes this down with one paw.))`}</Tell> },
    { body: <Tell note={<>Chuan Guo and others, 2017. They call it temperature scaling. It is fitted on examples that were not used for the training, and it is only good for cases of the same kind.</>}>Many neural networks are like the first witness. They say 99 and are right in 80. The simplest repair is the slider from before: one single number, and all answers become a little quieter. It works surprisingly well. But it changes no answer. He says the same wrong things, only with better manners. (And with a new kind of fog he is loud again.)</Tell> },
    { body: <Tell>At the end the cat asks him if he is sure about being so sure. 99 percent, he says. The cat looks at him for a long time. Then she pushes the glass from the table. (Will it fall? He had said that it would not. (Case closed.))</Tell> },
  ];
  return <Story steps={steps} draw={scene} theme={{ "--story-ink": INK, "--story-back": "#efefef", "--story-panel": "rgba(234,234,234,.92)" } as React.CSSProperties}>{children}</Story>;
}
