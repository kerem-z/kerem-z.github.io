"use client";

import { useCallback, useRef, useState } from "react";
import { clamp, film, mix, near, rnd, seg, veil, type G } from "../story/art";
import { hatch, man, oval, paper, PENCIL as INK, rough, write } from "../story/sketch";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";
import ideas from "./ideas.module.css";

const DIM = "rgba(35,35,38,.62)", N = 7, WHO = Array.from({ length: N }, (_, i) => i), NAMES = ["Ada", "Ben", "Cem", "Dora", "Emil", "Fatma", "Gus"];

/* ---------- the island: nobody here is told what to do. They only know which worlds are still possible ---------- */
type Isle = { n: number; worlds: number[]; night: number; spoken: boolean; gone: number[]; at: number };
const isle = (n: number): Isle => ({ n, worlds: Array.from({ length: 1 << N }, (_, i) => i), night: 0, spoken: false, gone: [], at: -9 }), real = (s: Isle) => (1 << s.n) - 1;
/** In world v, who can be sure of a spot on his own head? Those for whom the same world without it is no longer possible. */
const sure = (v: number, S: Set<number>) => WHO.filter((i) => (v >> i) & 1 && !S.has(v ^ (1 << i)));
const speak = (s: Isle): Isle => ({ ...s, spoken: true, night: 0, worlds: s.worlds.filter((v) => v) });
/** One night: who is sure goes to the sea. In the morning everybody has seen who went and who did not, and crosses out worlds. */
function sleep(s: Isle): Isle {
  const S = new Set(s.worlds), go = sure(real(s), S), key = go.join(); return { ...s, night: s.night + 1, gone: go, worlds: s.worlds.filter((v) => sure(v, S).join() === key) };
}

function islander(g: G, x: number, y: number, i: number, spot: boolean, t: number, k = 1) {
  g.save(); g.translate(x, y); g.scale(k, k); const b = Math.sin(t * 1.4 + i * 1.9) * 1.4, tall = 40 + rnd(i + 5) * 16, body = [[-15, 0], [-12, -tall], [12, -tall], [15, 0]]; rough(g, body, { close: true, fill: ["#cfcdc6", "#a9a7a2", "#dedcd5", "#bdbbb6"][i % 4], w: 1.8 }); hatch(g, body, { gap: 4 + (i % 3), angle: 0.5 + (i % 3) * 0.5, w: 0.8 });
  const y0 = -tall - 17 + b; rough(g, oval(0, y0, 17, 18, 14), { close: true, fill: "#f6f4ec", w: 1.8 }); const hair = i % 3 === 0 ? [[-17, y0 - 3], [-13, y0 - 17], [0, y0 - 22], [13, y0 - 17], [17, y0 - 3], [9, y0 - 13], [-9, y0 - 13]] : i % 3 === 1 ? [[-15, y0 - 9], [-6, y0 - 27], [2, y0 - 18], [9, y0 - 26], [15, y0 - 9], [0, y0 - 15]] : [[-20, y0 + 14], [-18, y0 - 10], [0, y0 - 21], [18, y0 - 10], [20, y0 + 14], [13, y0 - 7], [-13, y0 - 7]]; rough(g, hair, { close: true, fill: "#77767a", w: 1.4 });
  const look = Math.sin(t * 0.6 + i * 2.3) * 3; g.fillStyle = INK; for (const q of [-5, 6]) { g.beginPath(); g.ellipse(q + look, y0 + 1, 1.6, (t + i) % 3.7 < 0.13 ? 0.3 : 2, 0, 0, 7); g.fill(); } rough(g, [[-4 + look, y0 + 9], [4 + look, y0 + 9]], { w: 1.2, twice: false }); if (spot) { g.beginPath(); g.ellipse(1, y0 - 7, 4.6, 4, 0.3, 0, 7); g.fill(); } g.restore();
}
function sea(g: G, t: number, y: number) { for (let r = 0; r < 4; r++) rough(g, Array.from({ length: 22 }, (_, i) => [-290 + i * 27.6, y + r * 13 + Math.sin(i * 0.9 + t * (0.8 + r * 0.1) + r * 2) * 3.4]), { w: 1.5 - r * 0.25, twice: false }); }
function land(g: G, t: number) { const f = [[-262, 62], [-190, 22], [-60, 8], [80, 8], [200, 22], [264, 62]]; rough(g, f, { close: true, fill: "#dedcd5", w: 2 }); hatch(g, f, { gap: 8 }); sea(g, t, 66); }
const SPOT = WHO.map((i) => [-204 + i * 68, 26 - Math.sin((i / 6) * 3.14) * 12]);
/** The whole island. After the last night the ones who know stand in the water. */
function village(g: G, s: Isle, t: number, visitor: number) {
  land(g, t); const k = clamp((t - s.at) / 1.4); WHO.forEach((i) => { const out = s.gone.includes(i) ? k : 0, [x, y] = SPOT[i]; g.save(); if (out) { g.beginPath(); g.rect(-400, -400, 800, 400 + mix(60, 118, out)); g.clip(); } islander(g, mix(x, x * 0.9, out), mix(y, 142, out), i, i < s.n && out < 0.9, t); g.restore(); if (out > 0.5) rough(g, Array.from({ length: 7 }, (_, q) => [x * 0.9 - 30 + q * 10, 116 + Math.sin(q * 1.3 + t * 1.2) * 3]), { w: 2, twice: false }); });
  if (visitor > 0.01) { g.save(); g.globalAlpha *= visitor; g.translate(236 - 10 * Math.sin(t * 0.3), 128 + Math.sin(t) * 2); g.scale(0.8, 0.8); const f = [[-58, -14], [58, -14], [38, 14], [-38, 14]]; man(g, 0, -4, 0.8, { face: -1, t, arm: 1.5, look: 0 }); rough(g, f, { close: true, fill: "#8b8a88", w: 2 }); hatch(g, f, { gap: 5 }); g.restore(); }
  if (s.night && !s.gone.length) write(g, "z", -10 + Math.sin(t) * 4, -128, 20, DIM);
}
/** Thoughts inside thoughts: Ada thinks that Ben thinks that Cem thinks … */
function inside(g: G, t: number) {
  const R = [[0, -30, 262, 178], [26, -12, 196, 128], [48, 4, 132, 80], [66, 16, 72, 38]]; R.forEach(([x, y, a, b], i) => { rough(g, oval(x, y + Math.sin(t * 0.8 + i) * 2, a, b, 26), { close: true, fill: ["#f6f4ec", "#e4e2da", "#d2d0c8", "#bdbbb6"][i], w: 1.9 }); });
  write(g, "Ada thinks: maybe I have none.", 0, -158, 19); write(g, "Then Ben thinks:", 26, -106, 17); write(g, "maybe I have none.", 26, -86, 17); write(g, "Then Cem thinks:", 48, -40, 16); write(g, "maybe I have", 66, 12, 16); write(g, "none.", 66, 32, 16);
  for (const [x, y, r] of [[-214, 158, 14], [-236, 186, 8]]) rough(g, oval(x, y, r, r * 0.8, 10), { close: true, fill: "#f6f4ec", w: 1.7 }); write(g, "Down here nobody has a spot.", 40, 196, 20, DIM); rough(g, [[66, 178], [66, 56]], { w: 1.3, twice: false });
}
/** Every possible island is one small square. The crossed out ones are impossible now. */
function worlds(g: G, s: Isle) {
  const S = new Set(s.worlds); for (let v = 0; v < 128; v++) { const x = -240 + (v % 16) * 32, y = -118 + Math.floor(v / 16) * 32, on = S.has(v); g.save(); if (!on) g.globalAlpha *= 0.22; g.lineWidth = 1.1; g.strokeStyle = INK; g.fillStyle = v === real(s) ? "#c9c7c1" : "#f6f4ec"; g.fillRect(x - 13, y - 13, 26, 26); g.strokeRect(x - 13, y - 13, 26, 26); g.fillStyle = INK; for (let i = 0; i < N; i++) { g.beginPath(); g.arc(x - 7.5 + (i % 3) * 7.5, y - 7.5 + Math.floor(i / 3) * 7.5, (v >> i) & 1 ? 2.6 : 0.8, 0, 7); g.fill(); } if (!on) { g.beginPath(); g.moveTo(x - 13, y + 13); g.lineTo(x + 13, y - 13); g.stroke(); } g.restore(); }
  write(g, `${s.worlds.length} of 128 islands are still possible`, 0, 172, 22, DIM);
}

type Play = { s: Isle };
function draw(g: G, w: number, h: number, z: number, t: number, p: Play) {
  paper(g, w, h); const wide = w > 860, s = wide ? Math.min((w * 0.49) / 580, (h * 0.86) / 520) : Math.min((w * 0.96) / 580, (h * 0.42) / 420), cx = wide ? w * 0.715 : w * 0.5, cy = h * (wide ? 0.54 : 0.76), first = isle(3);
  const show = (a: number, f: () => void) => { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(cx, cy + (1 - a) * 14); g.scale(s, s); f(); g.restore(); };
  show(1 - seg(z, 2.4, 2.7), () => village(g, first, t, seg(z, 1.6, 2))); show(near(z, 3, 0.34), () => village(g, p.s, t, p.s.spoken && p.s.night < 1 ? 1 : 0)); show(near(z, 4, 0.34), () => inside(g, t)); show(near(z, 5, 0.34), () => worlds(g, p.s));
  show(seg(z, 5.4, 5.7), () => { const end = { ...first, gone: [0, 1, 2], at: -9 }; if (z < 6.5) village(g, first, t, 0); else village(g, end, t, 1); });
  veil(g, w, h, "#e8e6df", 0.5); film(g, w, h, t, 0.35, 0);
}

const names = (l: number[]) => l.map((i) => NAMES[i]).join(", ").replace(/, ([^,]*)$/, " and $1");
function Nights({ s, set, act }: { s: Isle; set: (n: number) => void; act: (what: "speak" | "sleep") => void }) {
  const done = s.gone.length > 0;
  return (
    <>
      <p>You are the visitor. (Or you say nothing. Try this first.)</p>
      <label className={ideas.slider}><span>Heads with a spot <b>{s.n}</b></span><input type="range" min="1" max="5" value={s.n} onChange={(e) => set(+e.target.value)} /></label>
      <div className={styles.choices}>{done ? <button type="button" onClick={() => set(s.n)}>From the beginning</button> : <>{s.spoken ? null : <button type="button" onClick={() => act("speak")}>“I see a spot”</button>}<button type="button" onClick={() => act("sleep")}>One night passes</button></>}</div>
      <div className={styles.answer} aria-live="polite">
        {done ? <Tell>{`Night ${s.night}: ${names(s.gone)} ${s.gone.length > 1 ? "go" : "goes"} to the sea${s.gone.length > 1 ? ", all in the same night" : ""}. (Nobody told them. ${s.n > 1 ? "The quiet of the nights before told them. (Every quiet night was a sentence.)" : "Ada saw no spot anywhere, and somebody had just seen one."})`}</Tell>
          : !s.spoken && s.night ? <Tell>{`Night ${s.night}. Nothing happens. ${s.night > 2 ? "(It can stay like this for a hundred years. (They are very polite.))" : "(Everybody is polite.)"}`}</Tell>
          : s.spoken && !s.night ? <Tell>{s.n > 1 ? "He said it aloud, and everybody heard it, and everybody saw that everybody heard it. (Nobody has learned that there is a spot. They all knew it already.)" : "He said it aloud. (Ada looks at the others. There is no spot on anybody. (Oh.))"}</Tell>
          : s.spoken ? <Tell>{`Night ${s.night}. Nobody goes to the sea. In the morning they look at each other. (So there are more than ${s.night}.)`}</Tell> : null}
      </div>
    </>
  );
}

export function IslandStory({ children }: { children: React.ReactNode }) {
  const play = useRef<Play>({ s: isle(3) }), clock = useRef(0), [s, setS] = useState(() => isle(3));
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => { clock.current = t; draw(g, w, h, z, t, play.current); }, []), put = (v: Isle) => { if (v.gone.length && !play.current.s.gone.length) v.at = clock.current; play.current.s = v; setS(v); };
  const steps: Step[] = [
    { kind: "title", body: <><h1>What everybody knew already</h1><Tell>A story in which somebody says nothing new. (It will have consequences.)</Tell></> },
    { body: <Tell>There is an island with seven people and no mirror. Some of them have a spot of ink on the forehead. Whoever is sure of his own spot goes to the sea in the same night and washes it off. But nobody can see his own forehead, and nobody would ever mention it to another one. (They are polite, and they think very fast. (It is a terrible combination.))</Tell> },
    { body: <Tell>One day a visitor comes in a boat. He looks around, he is friendly, and he says to all of them: how nice, somebody here has a spot. Then he leaves. There are three people with spots. So everybody had seen at least two of them, every morning, for years. (He has told them nothing. They think about it all night.)</Tell> },
    { body: <Nights s={s} set={(n) => put(isle(n))} act={(what) => put(what === "speak" ? speak(play.current.s) : sleep(play.current.s))} /> },
    { body: <Tell note={<>With three spots everybody knows that there is one, and everybody knows that everybody knows it. But it is not true that everybody knows that everybody knows that everybody knows it. The sentence of the visitor makes it true on all levels at once. This is called common knowledge.</>}>What did he change? Ada sees two spots. But she thinks that perhaps she has none. In that case Ben sees only one spot, and he thinks that perhaps he has none. And in that case Cem sees no spot at all, and knows nothing. It is an island in a thought in a thought, and nobody lives there. (But it had to be closed. (It was the only place where the visitor said something new.))</Tell> },
    { body: <Tell>{`One can also count. Seven foreheads make 128 possible islands. The sentence of the visitor crosses out one of them, the one without a spot. And then every quiet night crosses out some more, until everybody with a spot has only one island left. ${s.worlds.length === 1 ? "On your island there is one left." : `On your island there are ${s.worlds.length} left.`} (You can go back and let another night pass. (The grey one is where they live.))`}</Tell> },
    { body: <Tell>Offices are like this, and families, and countries. Everybody sees it. Everybody knows that the others see it. And it can stay like this for years, because nobody knows if the others know that he knows. Then somebody says it aloud, at dinner, and somebody answers: but this is not new. (No. It is only common.)</Tell> },
    { body: <Tell>On the third night three people stand in the sea and wash their foreheads. The visitor rows past and waves. (What a clean island, he thinks. (Later he wonders how long he has had this ink on his nose.))</Tell> },
  ];
  return <Story steps={steps} draw={scene} theme={{ "--story-ink": INK, "--story-back": "#efefef", "--story-panel": "rgba(234,234,234,.92)" } as React.CSSProperties}>{children}</Story>;
}
