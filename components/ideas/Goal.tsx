"use client";

import { useCallback, useRef, useState } from "react";
import { clamp, film, mix, near, seg, veil, type G } from "../story/art";
import { hatch, man, oval, paper, PENCIL as INK, rough, write } from "../story/sketch";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";

const DIM = "rgba(35,35,38,.62)", N = 11, ALL = 2047, TEAM = Array.from({ length: N }, (_, i) => i);
/* ---------- the team: how many goals fall in a hundred matches if only these players are on the field ---------- */
const has = (S: number, n: number) => ((S >> (n - 1)) & 1) === 1;
function goals(S: number) {
  const shot = Math.max(has(S, 9) ? 0.8 : 0, has(S, 11) ? 0.4 : 0), pass = has(S, 8) || has(S, 10) ? 1 : has(S, 7) ? 0.5 : 0, back = [2, 3, 4, 5].filter((n) => has(S, n)).length;
  return 100 * shot * pass * (0.8 + 0.05 * back) * (has(S, 6) ? 1 : 0.9);
}
/** Shapley’s value, exactly: every one of the 2,048 teams, each with its weight. */
const SHARE = (() => {
  const f = [1], out = TEAM.map(() => 0); for (let i = 1; i <= N; i++) f[i] = f[i - 1] * i;
  for (let S = 0; S <= ALL; S++) { const k = TEAM.filter((i) => (S >> i) & 1).length; for (const i of TEAM) if (!((S >> i) & 1)) out[i] += ((f[k] * f[N - k - 1]) / f[N]) * (goals(S | (1 << i)) - goals(S)); } return out;
})();
const LAST = TEAM.map((i) => goals(ALL) - goals(ALL ^ (1 << i)));

const PLACE = [[0, 168], [-190, 92], [-68, 108], [68, 108], [190, 92], [0, 44], [176, -28], [-84, -14], [0, -112], [84, -14], [-176, -92]];
function field(g: G) {
  const f = [[-262, -190], [262, -190], [262, 200], [-262, 200]]; rough(g, f, { close: true, fill: "#dedcd5", w: 2.2 }); rough(g, [[-262, 5], [262, 5]], { w: 1.4 }); rough(g, oval(0, 5, 52, 52, 24), { w: 1.4 });
  for (const s of [-1, 1]) { const y = s < 0 ? -190 : 200; rough(g, [[-110, y], [-110, y - s * 54], [110, y - s * 54], [110, y]], { w: 1.4 }); } rough(g, [[-44, -190], [-44, -216], [44, -216], [44, -190]], { w: 3 }); hatch(g, [[-44, -190], [-44, -216], [44, -216], [44, -190]], { gap: 7, cross: true, w: 0.8 });
}
function player(g: G, i: number, on: boolean, t: number, out = 0) {
  const [x, y] = PLACE[i], b = Math.abs(Math.sin(t * 2.4 + i)) * 2.4; if (!on) { g.save(); g.globalAlpha *= 0.55; g.setLineDash([4, 5]); rough(g, oval(x, y - 6, 17, 17, 14), { w: 1.5, twice: false }); g.setLineDash([]); g.restore(); return; }
  g.save(); g.translate(x + out, y - b); const f = [[-13, 16], [-15, -4], [-7, -10], [7, -10], [15, -4], [13, 16]]; for (const q of [-6, 6]) rough(g, [[q, 16], [q + Math.sin(t * 2.4 + i + q) * 3, 29 + b]], { w: 3.4 }); rough(g, f, { close: true, fill: i ? "#8b8a88" : "#f6f4ec", w: 1.8 }); hatch(g, f, { gap: 4.5, w: 0.8 }); rough(g, oval(0, -19, 9.4, 10, 12), { close: true, fill: "#f6f4ec", w: 1.7 }); rough(g, [[-9, -22], [-3, -30], [5, -30], [9, -22]], { w: 3 }); g.font = "bold 15px Georgia, serif"; g.textAlign = "center"; g.fillStyle = i ? "#f6f4ec" : INK; g.fillText(String(i + 1), 0, 10); g.restore();
}
const ball = (g: G, x: number, y: number) => { rough(g, oval(x, y, 7, 7, 10), { close: true, fill: "#f6f4ec", w: 1.8 }); rough(g, oval(x, y, 2.4, 2.4, 5), { close: true, fill: INK, w: 1 }); };
/** From the ten to the nine, and in. */
function move(g: G, t: number) { const u = (t * 0.34) % 1.5, P = [PLACE[5], PLACE[9], PLACE[8], [10, -204]], k = clamp(u) * 3, i = Math.min(2, Math.floor(k)), a = P[i], b = P[i + 1], q = k - i; ball(g, mix(a[0], b[0], q) + 14 * (1 - (i === 2 ? q : 0)), mix(a[1], b[1], q) + 8); if (u > 1) write(g, "goal", 104, -200, 26); }
function match(g: G, S: number, t: number) { field(g); for (const i of TEAM) player(g, i, has(S, i + 1), t); if (S === ALL) move(g, t); write(g, `${Math.round(goals(S))} goals in 100 matches`, 0, 240, 25); }
/** One bar for every player. line: the exact share. */
function bars(g: G, v: number[], line: boolean, title: string) {
  const top = 190, most = Math.max(42, ...v.map((q) => q * 1.06)); rough(g, [[-262, 132], [262, 132]], { w: 2.2 }); write(g, title, 0, -186, 22, DIM); TEAM.forEach((i) => { const x = -240 + i * 48, h = (Math.max(0, v[i]) / most) * 290; if (h > 1.5) { const f = [[x - 15, 132], [x - 15, 132 - h], [x + 15, 132 - h], [x + 15, 132]]; rough(g, f, { close: true, fill: "#a9a7a2", w: 1.8 }); hatch(g, f, { gap: 5 }); } write(g, String(i + 1), x, 156, 19); write(g, v[i] ? v[i].toFixed(1) : "0", x, top, 17, DIM); if (line) { const y = 132 - (SHARE[i] / most) * 290; rough(g, [[x - 22, y], [x + 22, y]], { w: 2.6 }); } });
}

/** On a phone the buttons need more room, so the picture steps back. */
const small = (g: G, k: number) => { g.translate(0, 225 * (1 - k)); g.scale(k, k); };

type Play = { S: number; sum: number[]; n: number; order: number[]; got: number[]; at: number };
function draw(g: G, w: number, h: number, z: number, t: number, p: Play) {
  paper(g, w, h); const wide = w > 860, s = wide ? Math.min((w * 0.46) / 560, (h * 0.86) / 510) : Math.min((w * 0.92) / 560, (h * 0.43) / 490), cx = wide ? w * 0.73 : w * 0.5, cy = h * (wide ? 0.53 : 0.755);
  const show = (a: number, f: () => void) => { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(cx, cy + (1 - a) * 14); g.scale(s, s); f(); g.restore(); };
  show(1 - seg(z, 1.35, 1.65), () => match(g, ALL, t)); show(near(z, 2, 0.34), () => { if (!wide) small(g, 0.84); match(g, p.S, t); }); show(near(z, 3, 0.34), () => bars(g, LAST, false, "what is missing if one player stays at home"));
  show(near(z, 4, 0.34), () => { if (!wide) small(g, 0.7); if (p.n === 0) { field(g); write(g, "(nobody is here yet)", 0, -80, 22, DIM); return; } bars(g, p.sum.map((v) => v / p.n), true, p.n === 1 ? "one evening" : `the average of ${p.n.toLocaleString("en")} evenings`); if (p.n === 1) write(g, `they came: ${p.order.map((i) => i + 1).join(" ")}`, 0, 224, 19, DIM); else write(g, "the lines: all 2,048 teams, exactly", 0, 224, 19, DIM); });
  show(near(z, 5, 0.34), () => bars(g, SHARE, false, "the fair shares")); show(seg(z, 5.4, 5.7), () => { field(g); player(g, 0, true, t); man(g, 60, 190, 1, { look: -0.4 - 0.1 * Math.sin(t), arm: 0.4, t }); ball(g, 4, -150); });
  veil(g, w, h, "#e8e6df", 0.5); film(g, w, h, t, 0.35, 0);
}

function Bench({ S, set }: { S: number; set: (S: number) => void }) {
  const v = Math.round(goals(S)), off = TEAM.filter((i) => !has(S, i + 1)).map((i) => i + 1), only = (...a: number[]) => off.length === a.length && a.every((n) => off.includes(n));
  return (
    <>
      <p>Send somebody off the field. (A number is a player.)</p>
      <div className={styles.choices} style={{ maxWidth: "22rem" }}>{TEAM.map((i) => <button key={i} type="button" aria-pressed={has(S, i + 1)} aria-label={`Player ${i + 1}`} onClick={() => set(S ^ (1 << i))}>{i + 1}</button>)}</div>
      <div className={styles.answer} aria-live="polite">{S === ALL ? <Tell>With everybody there are 80 goals in 100 matches. (Begin with the 10. Everybody says that it was the 10.)</Tell> : only(10) ? <Tell>Without the 10: still 80. (He is not amused. (Now send the 8 away as well.))</Tell> : only(8) ? <Tell>Without the 8: still 80. (Now send the 10 away as well.)</Tell> : only(8, 10) ? <Tell>{`${v}. So one of the two is needed, and it does not matter which one. (Each of them alone was worth nothing. (They read this in the same newspaper.))`}</Tell> : v === 0 ? <Tell>No goals at all. (The field is very quiet. (There is nobody who shoots, or nobody who gives him the ball.))</Tell> : <Tell>{`${v} goals without ${off.join(", ")}.`}</Tell>}</div>
    </>
  );
}
function Evenings({ p, more }: { p: Play; more: (n: number) => void }) {
  const best = p.got.indexOf(Math.max(...p.got)), far = p.n ? Math.max(...TEAM.map((i) => Math.abs(p.sum[i] / p.n - SHARE[i]))) : 0;
  return (
    <>
      <Tell>So do it in another way. The field is empty. They come one after another, by chance, and everybody gets exactly what the number rises by when he comes.</Tell>
      <div className={styles.choices}><button type="button" onClick={() => more(1)}>One evening</button><button type="button" onClick={() => more(500)}>Five hundred evenings</button></div>
      <div className={styles.answer} aria-live="polite">{p.n === 0 ? null : p.n < 20 ? <Tell>{`Tonight the ${best + 1} gets the most: ${p.got[best].toFixed(0)}. (He was lucky. Whoever he needs was already there when he came.)`}</Tell> : <Tell>{`After ${p.n.toLocaleString("en")} evenings nobody is more than ${far.toFixed(1)} away from his line. (Luck has been taken out. What is left is the share.)`}</Tell>}</div>
    </>
  );
}

export function GoalStory({ children }: { children: React.ReactNode }) {
  const play = useRef<Play>({ S: ALL, sum: TEAM.map(() => 0), n: 0, order: [], got: TEAM.map(() => 0), at: 0 }), [see, setSee] = useState<Play>({ S: ALL, sum: TEAM.map(() => 0), n: 0, order: [], got: TEAM.map(() => 0), at: 0 });
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => draw(g, w, h, z, t, play.current), []), show = () => setSee({ ...play.current, sum: [...play.current.sum], got: [...play.current.got] });
  const more = (n: number) => {
    const p = play.current; for (let k = 0; k < n; k++) { const o = [...TEAM]; for (let i = N - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } let S = 0; for (const i of o) { const d = goals(S | (1 << i)) - goals(S); p.sum[i] += d; p.got[i] = d; S |= 1 << i; } p.order = o; p.n++; } show();
  };
  const steps: Step[] = [
    { kind: "title", body: <><h1>Who scored the goal</h1><Tell>A story about eleven players and one fair answer. (The fair answer has a question attached.)</Tell></> },
    { body: <Tell>The 9 has scored. But the ball came from the 10, and the 10 got it from the 6, and in the back four people had made sure that nobody disturbed them. The goalkeeper was there, too. (He saw it very well.) After the match somebody wants to divide the fame, and he wants to do it correctly.</Tell> },
    { body: <Bench S={see.S} set={(S) => { play.current.S = S; show(); }} /> },
    { body: <Tell note={<>In machine learning this is “leave one out”, or ablation: take away one feature, or one part of a network, and look at the difference.</>}>The first idea is always this one: take a player away and see what is missing. But the 8 and the 10 can do the same thing. If one of them stays at home, the other one does it. So both get zero. And the shares together are 64, but there are 80 goals. (Sixteen goals were scored by nobody. (The newspaper prints it.))</Tell> },
    { body: <Evenings p={see} more={more} /> },
    { body: <Tell note={<>Lloyd Shapley, 1953. The four conditions: the shares add up to the whole, equal players get equal shares, who never changes anything gets nothing, and the shares of two games may be added. Only one formula does all four.</>}>This is Shapley’s value. The 8 and the 10 get the same, 10.7 each. The goalkeeper gets zero. And all shares together are 80, so no goal is without parents. One can prove that no other rule is fair in this sense. (The 11 gets 9.3. He only shoots if the 9 is not there. The 9 was always there. (He is paid for matches that never took place.))</Tell> },
    { body: <Tell note={<>For a model that explains a decision, “without this feature” has to be invented: zero, an average, or a value from somebody else. Different inventions give different shares. See Kumar and others, 2020.</>}>And here is the question that was attached. What does it mean that the 9 is “not there”? Do they play with ten? Does a substitute come? Does it rain? The formula does not ask. It takes your answer and divides it, very fairly. (In the evening the goalkeeper stands alone on the field. He would like to have a zero with more decimal places.)</Tell> },
  ];
  return <Story steps={steps} draw={scene} theme={{ "--story-ink": INK, "--story-back": "#efefef", "--story-panel": "rgba(234,234,234,.92)" } as React.CSSProperties}>{children}</Story>;
}
