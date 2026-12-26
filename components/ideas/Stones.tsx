"use client";

import { useCallback, useRef, useState } from "react";
import { clamp, film, mix, near, rnd, seg, veil, type G } from "../story/art";
import { hatch, man, oval, paper, PENCIL as INK, rough, write } from "../story/sketch";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";

const DIM = "rgba(35,35,38,.62)";
/** Who throws, and whether we hold on to the fact that the second stone touched nothing. */
type Set = { ada: boolean; ben: boolean; hold: boolean };
const run = (s: Set) => { const a = s.ada, b = s.ben && !a && !s.hold; return { a, b, broken: a || b }; };

function child(g: G, x: number, y: number, i: number, u: number, t: number) {
  g.save(); g.translate(x, y); const f = [[-13, -14], [-10, -48], [10, -48], [14, -14]]; for (const q of [-5, 6]) rough(g, [[q, -14], [q, 0], [q + 7, 0]], { w: 3 }); rough(g, f, { close: true, fill: i ? "#a9a7a2" : "#dedcd5", w: 1.8 }); hatch(g, f, { gap: 4.5, angle: i ? 0.5 : 1.1 });
  const a = u < 0 ? -2.4 + Math.sin(t * 2 + i) * 0.1 : mix(-2.4, 0.5, clamp(u / 0.18)); rough(g, [[4, -42], [4 + Math.cos(a) * 24, -42 + Math.sin(a) * 24]], { w: 4 }); rough(g, oval(1, -64, 15, 16, 14), { close: true, fill: "#f6f4ec", w: 1.8 }); g.fillStyle = INK; g.beginPath(); g.ellipse(8, -65, 1.5, (t + i) % 3.4 < 0.13 ? 0.3 : 2, 0, 0, 7); g.fill();
  if (i) rough(g, [[-15, -66], [-12, -81], [2, -85], [15, -72], [22, -71]], { w: 5 }); else { rough(g, [[-14, -62], [-15, -76], [0, -84], [13, -74], [2, -77], [-8, -70]], { close: true, fill: "#77767a", w: 1.5 }); rough(g, oval(-20, -66, 6, 9, 8), { close: true, fill: "#77767a", w: 1.4 }); } g.restore();
}
const BOTTLE = [[-10, 0], [-11, -36], [-5, -48], [-5, -66], [5, -66], [5, -48], [11, -36], [10, 0]];
/** The throw. u is the time after the throw: the first stone arrives at 0.9 and the second one at 1.25. */
function yard(g: G, s: Set, u: number, t: number, names = true) {
  const r = run(s), hit = r.a ? 0.9 : 1.25, X = 176, Y = 58; rough(g, [[-290, 130], [290, 130]], { w: 2.2 }); const wall = [[136, 60], [216, 60], [216, 130], [136, 130]]; rough(g, wall, { close: true, fill: "#cfcdc6", w: 2 }); for (const y of [83, 106]) rough(g, [[136, y], [216, y]], { w: 1.3 }); for (const [x, y] of [[162, 60], [192, 60], [148, 83], [178, 83], [162, 106], [192, 106]]) rough(g, [[x, y], [x, y + 23]], { w: 1.2 });
  child(g, -200, 130, 0, s.ada ? u : -1, t); child(g, -128, 130, 1, s.ben ? u : -1, t); if (names) { write(g, "Ada", -204, 158, 20, DIM); write(g, "Ben", -128, 158, 20, DIM); }
  const gone = r.broken && u >= hit; if (!gone) { g.save(); g.translate(X, Y); rough(g, BOTTLE, { close: true, fill: "#b1afaa", w: 1.9 }); rough(g, [[-6, -34], [-6, -8]], { w: 2, c: "#f6f4ec" }); g.restore(); }
  else { const time = u - hit; for (let i = 0; i < 16; i++) { const a = -2.7 + rnd(i) * 2.9, v = 90 + rnd(i + 20) * 150, up = Math.sin(a) * v, land = (-up + Math.sqrt(up * up + 1040 * (161 - Y))) / 520, k = Math.min(time, land), x = X + Math.cos(a) * v * k, y = Math.min(127 - rnd(i + 9) * 4, Y - 34 + Math.sin(a) * v * k + 260 * k * k), q = 4 + rnd(i + 40) * 6, o = i + k * 6; rough(g, [0, 2.2, 4.1].map((e) => [x + Math.cos(o + e) * q, y + Math.sin(o + e) * q]), { close: true, fill: "#b1afaa", w: 1.3 }); } if (time < 0.5) write(g, "crash", X + 6, Y - 92, 30); }
  const stone = (x0: number, at: number, on: boolean, stop: boolean) => { if (!on || u < 0.1) return; const q = (u - 0.1) / (at - 0.1); if (stop && q > 1) return; const x = mix(x0, X, q), y = mix(66, Y - 34, q) - Math.sin(Math.min(1, q) * Math.PI) * 74 + Math.max(0, q - 1) * 90; if (x > 330 || y > 126) return; rough(g, oval(x, y, 7, 6, 8), { close: true, fill: "#55555a", w: 1.6 }); for (const e of [16, 26]) rough(g, [[x - e, y + 2], [x - e - 7, y + 3]], { w: 1.1, twice: false }); };
  stone(-176, 0.9, s.ada, r.a); stone(-104, 1.25, s.ben, r.b);
  if (s.hold && s.ben && u > 1.25 && u < 2.4) write(g, "(past it, as it was)", 176, 30 - 100, 18, DIM);
}
/** What makes what. A dark circle happens, a line with a bar at its end prevents. */
function wires(g: G, s: Set, t: number) {
  const r = run(s), P: Record<string, [number, number, string, boolean]> = { a: [-190, -90, "Ada throws", s.ada], b: [-190, 90, "Ben throws", s.ben], ah: [0, -90, "her stone hits", r.a], bh: [0, 90, "his stone hits", r.b], x: [190, 0, "broken", r.broken] };
  const line = (p: string, q: string, stop = false) => { const [ax, ay, , on] = P[p], [bx, by] = P[q], u = Math.atan2(by - ay, bx - ax), x0 = ax + Math.cos(u) * 32, y0 = ay + Math.sin(u) * 32, x1 = bx - Math.cos(u) * 34, y1 = by - Math.sin(u) * 34, w = on ? 3 : 1.4; rough(g, [[x0, y0], [x1, y1]], { w }); if (stop) rough(g, [[x1 - Math.sin(u) * 12, y1 + Math.cos(u) * 12], [x1 + Math.sin(u) * 12, y1 - Math.cos(u) * 12]], { w: 3.4 }); else rough(g, [[x1 - Math.cos(u - 0.5) * 14, y1 - Math.sin(u - 0.5) * 14], [x1, y1], [x1 - Math.cos(u + 0.5) * 14, y1 - Math.sin(u + 0.5) * 14]], { w }); if (on) { const k = (t * 0.6) % 1; g.fillStyle = INK; g.beginPath(); g.arc(mix(x0, x1, k), mix(y0, y1, k), 4.4, 0, 7); g.fill(); } };
  line("a", "ah"); line("b", "bh"); line("ah", "bh", true); line("ah", "x"); line("bh", "x");
  for (const [k, [x, y, n, on]] of Object.entries(P)) { const f = oval(x, y, 27, 27, 18); rough(g, f, { close: true, fill: on ? "#4b4b50" : "#f6f4ec", w: 2.2 }); if (on) hatch(g, f, { gap: 5 }); if (k === "bh" && s.hold) { rough(g, [[x - 40, y - 40], [x + 40, y - 40], [x + 40, y + 40], [x - 40, y + 40]], { close: true, w: 2 }); write(g, "held", x + 46, y + 38, 17, DIM, "left"); } write(g, n, x, y + (y < 0 ? -42 : k === "bh" && s.hold ? 66 : 52), 19); }
}

type Play = { s: Set; at: number };
const TRUTH: Set = { ada: true, ben: true, hold: false }, LONG = 4.4;
function draw(g: G, w: number, h: number, z: number, t: number, p: Play) {
  paper(g, w, h); const wide = w > 860, s = wide ? Math.min((w * 0.48) / 580, (h * 0.86) / 500) : Math.min((w * 0.94) / 580, (h * 0.42) / 430), cx = wide ? w * 0.735 : w * 0.5, cy = h * (wide ? 0.55 : 0.75), loop = (t % LONG) - 0.7;
  const show = (a: number, f: () => void) => { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(cx, cy + (1 - a) * 14); g.scale(s, s); f(); g.restore(); };
  show(1 - seg(z, 2.35, 2.65), () => yard(g, TRUTH, loop * (z > 0.5 && z < 1.5 ? 0.6 : 1), t)); show(near(z, 3, 0.34), () => { g.save(); g.translate(0, 82); g.scale(0.92, 0.92); yard(g, p.s, ((t - p.at) % LONG) - 0.3, t, false); g.restore(); g.save(); g.translate(0, -138); g.scale(0.7, 0.7); wires(g, p.s, t); g.restore(); });
  show(near(z, 4, 0.34), () => wires(g, { ada: false, ben: true, hold: true }, t)); show(near(z, 5, 0.34), () => machine(g, t)); show(seg(z, 5.4, 5.7), () => { yard(g, TRUTH, 9, t); man(g, 60, 130, 1.15, { look: 0.4, arm: 0.5, t }); });
  veil(g, w, h, "#e8e6df", 0.5); film(g, w, h, t, 0.35, 0);
}
/** A part is cut out, and another one wakes up. */
function machine(g: G, t: number) {
  const cut = (t % 5) > 2.2, N: [number, number, boolean][] = [[-200, 0, true], [-60, -100, !cut], [-60, 0, true], [-60, 100, cut], [90, -50, true], [90, 60, true], [210, 0, true]]; for (const [a, b] of [[0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [2, 5], [3, 5], [3, 4], [1, 5], [4, 6], [5, 6]]) { if (cut && (a === 1 || b === 1)) continue; const on = N[a][2] && N[b][2]; rough(g, [[N[a][0], N[a][1]], [N[b][0], N[b][1]]], { w: on ? 2.4 : 1, twice: on }); }
  N.forEach(([x, y, on], i) => { if (i === 1 && cut) { g.setLineDash([4, 5]); rough(g, oval(x, y, 24, 24, 16), { w: 1.6, twice: false }); g.setLineDash([]); return; } const f = oval(x, y, 24, 24, 16); rough(g, f, { close: true, fill: on ? "#77767a" : "#f6f4ec", w: 2 }); if (on) hatch(g, f, { gap: 5 }); }); write(g, cut ? "taken out" : "it does the work", -60, -140, 21); write(g, cut ? "(now this one does it)" : "(this one sleeps)", -60, 152, 21, DIM); write(g, "Paris", 210, -40, 24);
}

function Throw({ s, set }: { s: Set; set: (s: Set) => void }) {
  const r = run(s), b = (k: keyof Set, l: string) => <button type="button" aria-pressed={s[k]} onClick={() => set({ ...s, [k]: !s[k] })}>{l}</button>;
  return (
    <>
      <p>You can change the afternoon.</p>
      <div className={styles.choices} style={{ maxWidth: "22rem" }}>{b("ada", "Ada throws")}{b("ben", "Ben throws")}{b("hold", "Ben’s stone touches nothing, as it was")}</div>
      <div className={styles.answer} aria-live="polite">
        {s.ada && !s.hold ? <Tell>{s.ben ? "This is how it was. The bottle is broken. (Now take Ada away.)" : "Ada alone. The bottle is broken. (So Ben was not needed. (He says this himself.))"}</Tell>
          : s.ada ? <Tell>The bottle is broken, and Ben’s stone touches nothing. This is still exactly how it was. (Now take Ada away, and hold on to this one fact.)</Tell>
          : r.broken ? <Tell>Without Ada it is broken, too. So it does not depend on her. (She is already on her way home. (Now hold on to one fact: Ben’s stone never touched the bottle.))</Tell>
          : s.ben ? <Tell>There. The bottle is whole. If one holds on to what really happened to Ben’s stone, everything depends on Ada. (She comes back. (Slowly.))</Tell>
          : <Tell>Nobody throws. The bottle stands on the wall. (It is a nice afternoon.)</Tell>}
      </div>
    </>
  );
}

export function StonesStory({ children }: { children: React.ReactNode }) {
  const play = useRef<Play>({ s: TRUTH, at: 0 }), clock = useRef(0), [s, setS] = useState<Set>(TRUTH), scene = useCallback((g: G, w: number, h: number, z: number, t: number) => { clock.current = t; draw(g, w, h, z, t, play.current); }, []);
  const steps: Step[] = [
    { kind: "title", body: <><h1>Two stones, one bottle</h1><Tell>A story about whose fault it was. (It was not the bottle.)</Tell></> },
    { body: <Tell>Ada and Ben throw stones at a bottle. Both of them aim very well. Ada’s stone is a little faster, and it breaks the bottle. Ben’s stone flies through the place where the bottle was. (It is a perfect throw. There is only nothing there any more.)</Tell> },
    { body: <Tell note={<>David Lewis gave this account in 1973, and he knew the problem. Philosophers call the case “preemption”. The children are usually called Suzy and Billy.</>}>Who broke it? Ada, of course. But why do we say this? There is a famous answer: A is a cause of B if B would not have happened without A. So let us ask. Without Ada’s stone, would the bottle be whole? No. Then Ben’s stone would have broken it. (So Ada did nothing. She likes this philosophy very much.)</Tell> },
    { body: <Throw s={s} set={(v) => { play.current = { s: v, at: clock.current }; setS(v); }} /> },
    { body: <Tell note={<>This is, very shortly, the idea of Joseph Halpern and Judea Pearl. Their definition also says which facts one is allowed to hold, and this part has been repaired more than once.</>}>So the first question was too simple. One must not only take Ada away and let the world run. One must hold some things still, exactly as they were, and then look. Ben’s stone touched nothing. With this held still, the bottle needs Ada. And the other way round it does not work: whatever you hold, it never needs Ben. (He is a little disappointed.)</Tell> },
    { body: <Tell note={<>Thomas McGrath and others, 2023, saw this in language models and called it the Hydra effect. After one layer was removed, a later layer did a part of its work. What the page shows is a drawing and not a real network.</>}>This is not only about children. Somebody wants to know what one part of a neural network does. He takes it out, and nothing changes. So it does nothing, he writes. But perhaps another part was standing behind it with a stone in its hand. (He has asked the simple question. (It is the one that fits into a table.))</Tell> },
    { body: <Tell>The old man comes out of the house. Which of you was it, he asks. Ada explains to him that the bottle would have been broken in any case. He thinks about this for a long time. Then he gives both of them a broom. (It was a small broom. (He had read the literature.))</Tell> },
  ];
  return <Story steps={steps} draw={scene} theme={{ "--story-ink": INK, "--story-back": "#efefef", "--story-panel": "rgba(234,234,234,.92)" } as React.CSSProperties}>{children}</Story>;
}
