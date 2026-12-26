"use client";

import { useCallback, useRef, useState } from "react";
import { clamp, dot, ease, film, mix, near, rnd, seg, veil, type G } from "../story/art";
import { hatch, LEAD, man, paper, PENCIL as INK, rough, SCARF as RED, tortoise } from "../story/sketch";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";

const DIM = "rgba(35,35,38,.62)", SAND = ["#c9983f", "#b27f2b", "#dcb769", "#8f6420"], line = (g: G, q: number[][], c: string, w: number) => rough(g, q, { c, w, r: 1.1 }), SERIF = "Georgia, serif";
const N = 1000, D = 7;

/** The places of the grains, from the middle of the heap to its skin. The first n of them are a heap for every n. */
const SITES = Array.from({ length: 60 }, (_, j) => Array.from({ length: 101 }, (_, i) => ({ x: (i - 50 + (j % 2) / 2) * D, y: (j + 0.5) * D * 0.866 }))).flat()
  .map((p, i) => ({ x: p.x + (rnd(i) - 0.5) * 2, y: p.y + (rnd(i + 5000) - 0.5) * 1.4, k: Math.abs(p.x) * 0.675 + p.y + (rnd(i + 900) - 0.5) * 6 })).sort((a, b) => a.k - b.k).slice(0, N);

/** n: grains that are there. down: where the reader said "no heap"; up: where it was a heap again. */
type Play = { n: number; moved: Float64Array; down: number | null; up: number | null; view: number };

function text(g: G, s: string, x: number, y: number, size: number, c = INK, a: CanvasTextAlign = "center", i = false) { g.fillStyle = c; g.textAlign = a; g.font = `${i ? "italic " : ""}${size}px ${SERIF}`; g.fillText(s, x, y); }

function heap(g: G, n: number, t: number, moved: Float64Array) {
  for (let c = 0; c < 4; c++) {
    g.fillStyle = SAND[c]; g.beginPath();
    for (let i = c; i < N; i += 4) {
      const p = SITES[i], here = i < n, u = moved[i] ? clamp((t - moved[i]) / (here ? 0.55 : 0.9)) : 1; if (!here && (u >= 1 || !t)) continue;
      // a grain that goes flies with the wind; a grain that comes falls from above
      const x = here ? p.x + (1 - u) * (rnd(i) - 0.5) * 26 : p.x + u * (120 + 130 * rnd(i)), y = here ? p.y + (1 - u * u) * 210 : p.y + Math.sin(u * 2.2) * 46 * (0.4 + rnd(i + 3)), r = here ? 3.55 : 3.55 * (1 - u);
      g.moveTo(x + r, -y); g.arc(x, -y, r, 0, 7);
    }
    g.fill();
  }
}

/** A line of all numbers from 0 to 1000, and three ideas about where the heap begins. */
function border(g: G, t: number, p: Play) {
  const X = (n: number) => -240 + (n / N) * 480, base = 120, top = -90; line(g, [[-240, base], [240, base]], DIM, 1.6); for (const n of [0, 250, 500, 750, 1000]) { line(g, [[X(n), base], [X(n), base + 7]], DIM, 1.6); text(g, String(n), X(n), base + 27, 16, DIM); }
  text(g, "heap", 246, top - 12, 19, DIM, "right", true); text(g, "no heap", -246, base - 12, 19, DIM, "left", true);
  const step = (n: number, a: number, w: number) => { g.save(); g.globalAlpha *= a; line(g, [[-240, base], [X(n), base], [X(n), top], [240, top]], SAND[0], w); g.restore(); };
  if (p.view === 0) { const n = 190 + 120 * Math.sin(t * 0.37) + 60 * Math.sin(t * 0.91); step(n, 1, 3); text(g, "?", X(n), top - 14, 34, RED); }
  else if (p.view === 1) for (let i = 0; i < 26; i++) step(40 + i * 17, 0.34, 2);
  else { g.strokeStyle = SAND[0]; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 80; i++) { const n = (i / 80) * N, v = ease(clamp((n - 20) / 480)); g.lineTo(X(n), mix(base, top, v)); } g.stroke(); }
  for (const [n, s, y] of [[p.down, "you, down", 72], [p.up, "you, up", 98]] as const) if (n !== null) { line(g, [[X(n), base], [X(n), base + y - 22]], RED, 1.6); text(g, `${s}: ${n}`, X(n) + 7, base + y - 22, 17, RED, "left"); }
}

/** A form with two boxes. */
function form(g: G, t: number) {
  g.save(); g.rotate(-0.02); const sheet = [[-205, -190], [205, -190], [205, 180], [-205, 180]]; rough(g, sheet, { close: true, fill: "#f6f4ec", w: 2.2 }); hatch(g, [[-205, 158], [205, 158], [205, 180], [-205, 180]], { gap: 5 }); const c = INK; text(g, "Decision", -170, -138, 27, c, "left"); line(g, [[-170, -120], [170, -120]], c, 1.2);
  const u = (t * 0.32) % 2, on = u < 1; [["heap", -62, on], ["no heap", -10, !on]].forEach(([s, y, v]) => { rough(g, [[-168, (y as number) - 20], [-144, (y as number) - 20], [-144, (y as number) + 4], [-168, (y as number) + 4]], { close: true, w: 2 }); text(g, s as string, -128, y as number, 23, c, "left"); if (v) line(g, [[-163, (y as number) - 9], [-157, (y as number) - 2], [-146, (y as number) - 18]], RED, 3.4); });
  text(g, `grains: ${on ? 138 : 137}`, -170, 62, 21, c, "left", true); text(g, "reasons (please write clearly)", -170, 104, 16, DIM, "left"); line(g, [[-170, 142], [170, 142]], LEAD, 1.2); if (!on) text(g, "one grain", -160, 136, 22, RED, "left", true); g.restore();
}

function draw(g: G, w: number, h: number, z: number, t: number, p: Play) {
  paper(g, w, h); const wide = w > 860;
  const s = wide ? Math.min((w * 0.47) / 540, (h * 0.8) / 540) : Math.min((w * 0.92) / 540, (h * 0.42) / 540), cx = wide ? w * 0.71 : w * 0.5, floor = h * (wide ? 0.8 : 0.9);
  const n = z < 1.55 ? N : z < 2.55 ? N - 1 : z < 4.5 ? p.n : 0, pile = 1 - seg(z, 4.4, 4.7); 
  g.save(); g.translate(cx, floor); g.scale(s, s); g.save(); g.globalAlpha = Math.max(1 - seg(z, 5.4, 5.6), seg(z, 7.5, 7.9)); rough(g, [[-330, 2], [330, 2]], { w: 2.2 }); g.restore(); const people = z < 5.5 ? 1 - seg(z, 5.4, 5.6) : 0, top = SITES[Math.max(0, (z < 4.5 ? n : 0) - 1)], tall = clamp((top.k + 10) / 170);
  // the two of them watch it from behind
  if (people > 0) { g.save(); g.globalAlpha = people; man(g, -196, 1, 1.42, { look: mix(0.75, -0.05, tall), arm: z > 1.5 && z < 2.5 ? 1.5 : 0.35, t }); tortoise(g, 214, 1, 1.2, { t, face: -1, up: mix(0.1, 0.9, tall) }); g.restore(); }
  if (z < 4.7) { g.save(); g.globalAlpha = z > 4.4 && n === 0 ? pile : 1; heap(g, z >= 4.5 ? p.n : n, t, p.moved); g.restore(); }
  const one = near(z, 2, 0.45); if (one > 0) { const q = SITES[N - 1], u = seg(z, 1.55, 2); g.save(); g.globalAlpha = one; dot(g, q.x + 20 * u, -q.y - 190 * u - Math.sin(t * 1.4) * 5, 5.5, RED); text(g, "this one", q.x + 20 * u + 14, -q.y - 190 * u - Math.sin(t * 1.4) * 5 + 6, 19, RED, "left", true); g.restore(); }
  const no = near(z, 5, 0.36); if (no > 0) { g.save(); g.globalAlpha = no; g.setLineDash([6, 9]); line(g, [[-120, -2], [0, -84], [120, -2]], DIM, 1.8); g.setLineDash([]); text(g, "a heap of 0 grains", 0, -104, 22, INK, "center", true); g.restore(); }
  g.restore();
  const show = (at: number, f: () => void) => { const a = near(z, at, 0.34); if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(cx, h * (wide ? 0.47 : at === 6 ? 0.79 : 0.68) + (1 - a) * 16); const q = wide || at !== 6 ? s : s * 0.86; g.scale(q, q); f(); g.restore(); };
  show(6, () => border(g, t, p)); show(7, () => form(g, t));
  const end = seg(z, 7.5, 7.9); if (end > 0) { g.save(); g.globalAlpha = end; g.translate(cx, floor); g.scale(s, s); heap(g, p.down ?? 137, 0, p.moved); man(g, -196, 1, 1.42, { look: 0.5, arm: 0.3, t }); tortoise(g, 196, 1, 1.2, { t, face: -1, up: 0.4 }); g.restore(); }
  veil(g, w, h, "#e8e6df", 0.5); film(g, w, h, t, 0.35, 0);
}

type Go = { n: number; move: (by: number) => void };
function Take({ go, stop, set, reset }: { go: Go; stop: number | null; set: () => void; reset: () => void }) {
  return (
    <>
      <p>{stop === null ? "Then take more. Tell me when it is not a heap any more." : `You stopped at ${stop} ${stop === 1 ? "grain" : "grains"}.`}</p>
      <div className={styles.choices}>
        {stop === null ? <><button type="button" disabled={!go.n} onClick={() => go.move(-1)}>One grain</button><button type="button" disabled={!go.n} onClick={() => go.move(-40)}>A handful</button><button type="button" disabled={go.n === N} onClick={set}>Not a heap any more</button></> : <button type="button" onClick={reset}>Start again</button>}
      </div>
      <div className={styles.answer} aria-live="polite">{stop !== null ? <Tell>{`So ${stop + 1} grains are a heap, and ${stop} are not. (One grain did this. (You said that it cannot.))`}</Tell> : go.n === 0 ? <Tell>(There is no sand left. You may still say that it is a heap. (I will write it down.))</Tell> : null}</div>
    </>
  );
}
function Back({ go, down, up, set }: { go: Go; down: number | null; up: number | null; set: () => void }) {
  if (down === null) return <Tell>And now the other way. (But you have not stopped yet. Go up a little, and take sand until it is not a heap.)</Tell>;
  const both = up === null ? 0 : up - down - 1;
  return (
    <>
      <p>{up === null ? "Now put them back. Tell me when it is a heap again." : `It was a heap again at ${up}.`}</p>
      {up === null ? <div className={styles.choices}><button type="button" disabled={go.n === N} onClick={() => go.move(1)}>One grain</button><button type="button" disabled={go.n === N} onClick={() => go.move(40)}>A handful</button><button type="button" onClick={set}>Now it is a heap</button></div> : null}
      <div className={styles.answer} aria-live="polite">{up === null ? null : both > 0 ? <Tell>{`${both === 1 ? "One number" : `${both} numbers`} in between had both answers. On the way down it was a heap, and on the way up it was not. (The sand was the same. (You were the one who came from somewhere.))`}</Tell> : <Tell>There is no number with two answers. You are very exact. (Do it again tomorrow. (I will wait here with the sand.))</Tell>}</div>
    </>
  );
}
const VIEWS: [string, string][] = [
  ["There is one exact number", "Timothy Williamson says this. The border is sharp, and we can never know where it is. Then one grain did make a difference, and you walked past it. (The world is more exact than we are.)"],
  ["Every good number is allowed", "This is Kit Fine’s idea. You may draw the line in many places. What is true for all of them is simply true. So it is true that there is a last grain, and there is no grain of which it is true. (Read this slowly. (It is not a mistake.))"],
  ["It is a heap a little bit", "Then truth has degrees. Every step of the argument is almost true, and a thousand small losses are one big loss. (But is it a heap to 0.62 or to 0.63? (Now we have a thousand lines.))"],
];
function Views({ set }: { set: (i: number) => void }) {
  const [v, setV] = useState(0);
  return (
    <>
      <p>Philosophers have three famous answers. Which one do you want?</p>
      <div className={styles.choices} style={{ maxWidth: "22rem" }}>{VIEWS.map(([s], i) => <button key={s} type="button" aria-pressed={v === i} onClick={() => { setV(i); set(i); }}>{s}</button>)}</div>
      <div className={styles.answer} aria-live="polite"><Tell key={v}>{VIEWS[v][1]}</Tell></div>
    </>
  );
}

export function HeapStory({ children }: { children: React.ReactNode }) {
  const play = useRef<Play>({ n: N, moved: new Float64Array(N), down: null, up: null, view: 0 }), clock = useRef(0), [n, setN] = useState(N), [down, setDown] = useState<number | null>(null), [up, setUp] = useState<number | null>(null);
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => { clock.current = t; draw(g, w, h, z, t, play.current); }, []);
  const move = (by: number) => { const p = play.current, to = clamp(p.n + by, 0, N); for (let i = Math.min(to, p.n); i < Math.max(to, p.n); i++) p.moved[i] = clock.current + rnd(i) * 0.25; p.n = to; setN(to); };
  const steps: Step[] = [
    { kind: "title", body: <><h1>One grain less</h1><Tell>A story about a heap of sand. (Please do not blow.)</Tell></> },
    { body: <Tell>Here is some sand. Is it a heap? Of course it is a heap. (You did not count the grains. (Remember this. I will come back to it.))</Tell> },
    { body: <Tell>Now I take one grain away. It is still a heap. One grain is so small that it can never make the difference. (Nobody has ever said: careful, this is the last grain of the heap.)</Tell> },
    { body: <Take go={{ n, move }} stop={down} set={() => { play.current.down = play.current.n; setDown(play.current.n); }} reset={() => { play.current.down = play.current.up = null; setDown(null); setUp(null); move(N); }} /> },
    { body: <Back go={{ n, move }} down={down} up={up} set={() => { play.current.up = play.current.n; setUp(play.current.n); }} /> },
    { body: <Tell note={<>It is usually given to Eubulides of Miletus, who lived in the fourth century BC. The Greek word for a heap is <i>soros</i>, and so the paradox is called <i>sorites</i>.</>}>This is more than two thousand years old. A thousand grains are a heap. A heap without one grain is a heap. Say the second sentence a thousand times, and nothing at all is a heap. (Please look at it. (I made it myself.))</Tell> },
    { body: <Views set={(i) => { play.current.view = i; }} /> },
    { body: <Tell>A machine that decides has to answer, too. Its form has two boxes. So there is a line somewhere, and close to the line are two people with almost the same life. One of them gets the loan. (The other one asks why. (The honest answer is: one grain.))</Tell> },
    { body: <Tell>{down === null ? "I cannot tell you where the heap ends. I hoped that you would tell me. (You can still go back. (The sand does not mind.))" : `I cannot tell you where the heap ends. I can only tell you where you stopped. It was at ${down}. (This says something about the sand, and something about you. (I do not know how much of each.))`}</Tell> },
  ];
  return <Story steps={steps} draw={scene} theme={{ "--story-ink": INK, "--story-back": "#f1efe9", "--story-panel": "rgba(236,234,227,.92)" } as React.CSSProperties}>{children}</Story>;
}
