"use client";

import { useCallback, useRef, useState } from "react";
import { film, near, rnd, seg, veil, type G } from "../story/art";
import { hatch, man, oval, paper, PENCIL as INK, rough, write } from "../story/sketch";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";
import ideas from "./ideas.module.css";

const DIM = "rgba(35,35,38,.62)";
/** Out of a hundred: how many get well. The hill is better at both. */
const CARE = [{ light: 0.95, hard: 0.7 }, { light: 0.9, hard: 0.5 }];
type Mix = [number, number];
const well = (i: number, hard: number) => { const a = Math.round((100 - hard) * CARE[i].light), b = Math.round(hard * CARE[i].hard); return { a, b, all: a + b }; };

/** One patient: white is a light case, dark is a serious one. Who lies down did not get well. */
function patient(g: G, x: number, y: number, hard: boolean, ok: boolean, grey: boolean) {
  g.save(); g.translate(x, y); if (!ok) g.rotate(1.5); g.lineWidth = 1.3; g.strokeStyle = INK; g.fillStyle = grey ? "#bdbbb6" : hard ? "#4b4b50" : "#f6f4ec"; g.beginPath(); g.moveTo(-4.6, 9); g.lineTo(-3.4, -0.5); g.lineTo(3.4, -0.5); g.lineTo(4.6, 9); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -4.6, 3.6, 0, 7); g.fill(); g.stroke(); g.restore();
}
function house(g: G, x: number, y: number, name: string, i: number) {
  if (!i) { const f = [[x - 132, y + 92], [x - 96, y + 58], [x - 50, y + 45], [x + 50, y + 45], [x + 96, y + 60], [x + 132, y + 92]]; rough(g, f, { close: true, fill: "#cfcdc6", w: 1.8 }); hatch(g, f, { gap: 7 }); } else for (const q of [70, 80]) rough(g, Array.from({ length: 13 }, (_, k) => [x - 126 + k * 21, y + q + (k % 2) * 6]), { w: 1.4, twice: false });
  const h = i ? 58 : 45, b = [[x - 46, y - 4], [x + 46, y - 4], [x + 46, y + h], [x - 46, y + h]], r = [[x - 54, y - 4], [x, y - 28], [x + 54, y - 4]]; rough(g, b, { close: true, fill: "#e4e2da", w: 2 }); rough(g, r, { close: true, fill: "#a9a7a2", w: 2 }); hatch(g, r, { gap: 5 });
  for (const q of [-30, 30]) for (const v of [8, 26]) rough(g, [[x + q - 6, y + v - 5], [x + q + 6, y + v - 5], [x + q + 6, y + v + 5], [x + q - 6, y + v + 5]], { close: true, fill: "#8b8a88", w: 1.2 }); rough(g, [[x, y + 4], [x, y + 20]], { w: 4 }); rough(g, [[x - 8, y + 12], [x + 8, y + 12]], { w: 4 }); write(g, name, x, y + 118, 22);
}
/** Both houses with their hundred patients. grey: nobody says who was a serious case. */
function two(g: G, m: Mix, grey: boolean) {
  [0, 1].forEach((i) => {
    const X = i ? 145 : -145, r = well(i, m[i]), light = 100 - m[i]; for (let n = 0; n < 100; n++) { const hard = n >= light, ok = hard ? n - light < r.b : n < r.a, k = grey ? Math.floor((n * 37) % 100) : n; patient(g, X - 108 + (k % 10) * 24 + (rnd(n) - 0.5) * 3, -170 + Math.floor(k / 10) * 25, hard, ok, grey); }
    write(g, `${r.all} of 100`, X, -204, 32, r.all > well(1 - i, m[1 - i]).all ? INK : DIM); house(g, X, 118, i ? "the river" : "the hill", i);
  });
}
/** The four numbers that nobody printed. */
function table(g: G) {
  const m: Mix = [80, 10]; ["the hill", "the river"].forEach((s, i) => write(g, s, i ? 185 : 25, -150, 25)); rough(g, [[-260, -128], [260, -128]], { w: 2 }); rough(g, [[-260, 104], [260, 104]], { w: 2 });
  ([["light cases", (i: number) => [well(i, m[i]).a, 100 - m[i]]], ["serious cases", (i: number) => [well(i, m[i]).b, m[i]]], ["everybody", (i: number) => [well(i, m[i]).all, 100]]] as [string, (i: number) => number[]][]).forEach(([s, f], k) => {
    const y = [-70, 40, 168][k]; write(g, s, -262, y + 8, 23, INK, "left"); [0, 1].forEach((i) => { const [a, b] = f(i), p = a / b, q = f(1 - i), best = p > q[0] / q[1], x = i ? 185 : 25; if (best) rough(g, oval(x, y - 2, 60, 42, 22), { w: 2.4 }); write(g, `${Math.round(p * 100)}%`, x, y + 6, 34, best ? INK : DIM); write(g, `${a} of ${b}`, x, y + 28, 16, DIM); });
  });
}
/** Who points at whom. after: the third thing comes after the house and not before it. */
function arrows(g: G, after: boolean, t: number) {
  const P = { house: [-170, 90], end: [170, 90], third: [0, -110] }, box = ([x, y]: number[], s: string, w = 92) => { const f = [[x - w, y - 30], [x + w, y - 30], [x + w, y + 30], [x - w, y + 30]]; rough(g, f, { close: true, fill: "#f6f4ec", w: 2 }); write(g, s, x, y + 8, 23); };
  const arrow = (a: number[], b: number[], heavy = false) => { rough(g, [a, b], { w: heavy ? 3.4 : 2 }); const u = Math.atan2(b[1] - a[1], b[0] - a[0]); rough(g, [[b[0] - Math.cos(u - 0.45) * 17, b[1] - Math.sin(u - 0.45) * 17], b, [b[0] - Math.cos(u + 0.45) * 17, b[1] - Math.sin(u + 0.45) * 17]], { w: heavy ? 3.4 : 2 }); const k = (t * 0.45) % 1; g.fillStyle = INK; g.beginPath(); g.arc(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, 4.5, 0, 7); g.fill(); };
  arrow([-74, 90], [70, 90]); if (after) arrow([-140, 56], [-44, -74], true); else arrow([-44, -74], [-140, 56], true); arrow([44, -74], [140, 56]); box(P.house, "which house"); box(P.end, "gets well"); box(P.third, after ? "fever at night" : "how ill", 100);
}

type Play = { mix: Mix };
function draw(g: G, w: number, h: number, z: number, t: number, p: Play) {
  paper(g, w, h); const wide = w > 860, s = wide ? Math.min((w * 0.48) / 580, (h * 0.86) / 540) : Math.min((w * 0.96) / 580, (h * 0.44) / 500), cx = wide ? w * 0.72 : w * 0.5, cy = h * (wide ? 0.54 : 0.75);
  const show = (a: number, f: () => void) => { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(cx, cy + (1 - a) * 14); g.scale(s, s); f(); g.restore(); }, start: Mix = [80, 10];
  show(1 - seg(z, 1.35, 1.65), () => two(g, start, true)); show(near(z, 2, 0.34), () => table(g)); show(Math.max(near(z, 3, 0.34), near(z, 4, 0.34)), () => { if (!wide) { g.translate(0, 92); g.scale(0.72, 0.72); } two(g, z < 3.5 ? p.mix : start, false); }); show(near(z, 5, 0.34), () => arrows(g, false, t)); show(near(z, 6, 0.34), () => { if (!wide) { g.translate(0, 50); g.scale(0.86, 0.86); } arrows(g, true, t); });
  show(seg(z, 6.4, 6.7), () => { house(g, 120, 78, "the hill", 0); rough(g, [[-290, 170], [290, 170]], { w: 2 }); man(g, -130, 169, 1.35, { look: -0.35, arm: 0.5, t }); });
  veil(g, w, h, "#e8e6df", 0.5); film(g, w, h, t, 0.35, 0);
}

function Move({ mix, set }: { mix: Mix; set: (m: Mix) => void }) {
  const a = well(0, mix[0]).all, b = well(1, mix[1]).all;
  return (
    <>
      <Tell>You may carry the patients. (Dark means serious. Who lies down did not get well.) The two houses work exactly as before.</Tell>
      {(["On the hill", "At the river"] as const).map((s, i) => <label key={s} className={ideas.slider}><span>{s} <b>{mix[i]} serious</b></span><input type="range" min="0" max="100" step="5" value={mix[i]} onChange={(e) => set(i ? [mix[0], +e.target.value] : [+e.target.value, mix[1]])} /></label>)}
      <div className={styles.answer} aria-live="polite">{mix[0] === 80 && mix[1] === 10 ? <Tell>75 and 86, as in the newspaper. (Make the two sliders equal and look again.)</Tell> : mix[0] === mix[1] ? <Tell>{`${a} and ${b}. With the same patients the hill wins. (It always does. (Try to find a mixture where it does not, and keep the two sliders equal.))`}</Tell> : a > b ? <Tell>{`${a} and ${b}. Now the hill looks better. (No doctor has learned anything in the meantime.)`}</Tell> : a < b ? <Tell>{`${a} and ${b}. Now the river looks better. (You have not healed anybody. You have only carried them.)`}</Tell> : <Tell>{`${a} and ${b}. Equal. (Write this in the newspaper.)`}</Tell>}</div>
    </>
  );
}
const SAY = {
  parts: "Then you would go up the hill. In this story you are right. (But why? If your reason is “the parts are always more exact”, please keep scrolling.)",
  whole: "Then you would go to the river, together with everybody who is not very ill. (They are the reason why it looks so good. (You would be in healthy company.))",
};

export function HospitalStory({ children }: { children: React.ReactNode }) {
  const play = useRef<Play>({ mix: [80, 10] }), [mix, setMix] = useState<Mix>([80, 10]), [say, setSay] = useState<keyof typeof SAY | null>(null);
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => draw(g, w, h, z, t, play.current), []);
  const steps: Step[] = [
    { kind: "title", body: <><h1>The better hospital</h1><Tell>A story about two numbers that are both correct. (Get well soon.)</Tell></> },
    { body: <Tell>The old man has to have an operation. There are two hospitals, one on the hill and one at the river. The newspaper has counted. At the river 86 of 100 people get well, on the hill only 75. He packs his bag for the river. (He takes three books. (He is an optimist about time.))</Tell> },
    { body: <Tell note={<>The numbers of this story are invented. A real and famous case is a comparison of treatments for kidney stones from 1986: one treatment was better for small stones and better for large stones, and worse for all stones together.</>}>His neighbor is a nurse, and she has the whole table. For the light cases the hill is better. For the serious cases the hill is better. And for everybody together the river is better. (He reads it again. He turns the paper around. (There is an advertisement for umbrellas.))</Tell> },
    { body: <Move mix={mix} set={(m) => { play.current.mix = m; setMix(m); }} /> },
    { body: (
      <>
        <p>Here is the real mixture again. Which number do you believe?</p>
        <div className={styles.choices}><button type="button" aria-pressed={say === "parts"} onClick={() => setSay("parts")}>The two parts</button><button type="button" aria-pressed={say === "whole"} onClick={() => setSay("whole")}>The whole</button></div>
        <div className={styles.answer} aria-live="polite">{say ? <Tell>{SAY[say]}</Tell> : null}</div>
      </>
    ) },
    { body: <Tell>The serious cases are sent up the hill, because the hill is good. So “how ill” decides two things: where one goes, and how it ends. It stands behind both of them and pulls. To compare the houses one has to hold it still, and look at the light cases alone and at the serious ones alone. (The hill has a bad number because it has a good name.)</Tell> },
    { body: <Tell note={<>This is Judea Pearl’s point about Simpson’s paradox. For the total effect of the house, one must not divide by something that the house itself has changed. The same table can demand opposite answers, and only the arrows say which.</>}>But take the same table, with every number as it is, and write other words at the side. Not “light” and “serious”, but “no fever at night” and “fever at night”, after the operation. The river is good because its patients so rarely get the fever. If you now compare only people with fever, you have thrown away exactly what the river does well. Now the whole is right. (The numbers did not change. (This is the terrible part.))</Tell> },
    { body: <Tell>So he goes up the hill. At the door they ask him if it is serious. He thinks about their number, and he wants to be polite. (Only a little, he says. (It was the first time that a patient lied to improve the statistics.))</Tell> },
  ];
  return <Story steps={steps} draw={scene} theme={{ "--story-ink": INK, "--story-back": "#efefef", "--story-panel": "rgba(234,234,234,.92)" } as React.CSSProperties}>{children}</Story>;
}
