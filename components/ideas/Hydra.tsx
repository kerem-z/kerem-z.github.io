"use client";

import { useCallback, useRef, useState } from "react";
import { clamp, film, mix, near, seg, veil, type G } from "../story/art";
import { hatch, man, oval, paper, PENCIL as INK, rough, tortoise, write } from "../story/sketch";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";

const DIM = "rgba(35,35,38,.62)";

/* ---------- the hydra: a tree. Equal pieces are kept once, with a number, because soon there are too many of them ---------- */
type Tree = { k: [Tree, bigint][] };
const LEAF: Tree = { k: [] };
/** Compares two trees by their ordinals. The kids are always sorted from large to small. */
function cmp(a: Tree, b: Tree): number {
  for (let i = 0; ; i++) {
    const x = a.k[i], y = b.k[i]; if (!x || !y) return x ? 1 : y ? -1 : 0;
    const c = cmp(x[0], y[0]); if (c) return c; if (x[1] !== y[1]) return x[1] < y[1] ? -1 : 1;
  }
}
function add(n: Tree, t: Tree, c: bigint): Tree {
  const k = n.k.map((x) => [...x] as [Tree, bigint]); let i = 0; while (i < k.length && cmp(k[i][0], t) > 0) i++;
  if (k[i] && cmp(k[i][0], t) === 0) { k[i][1] += c; if (k[i][1] === BigInt(0)) k.splice(i, 1); } else k.splice(i, 0, [t, c]);
  return { k };
}
const tree = (...x: Tree[]) => x.reduce((n, t) => add(n, t, BigInt(1)), LEAF);
const high = (t: Tree): number => (t.k.length ? 1 + Math.max(...t.k.map((x) => high(x[0]))) : 0), low = (t: Tree): number => (t.k.length ? 1 + Math.min(...t.k.map((x) => low(x[0]))) : 0);
const heads = (t: Tree): bigint => (t.k.length ? t.k.reduce((s, [x, c]) => s + c * heads(x), BigInt(0)) : BigInt(1));
type Way = "high" | "low";
const pick = (t: Tree, w: Way) => t.k.map((x) => x[0]).reduce((a, b) => (w === "high" ? (high(b) > high(a) ? b : a) : low(b) < low(a) ? b : a));
/** Cut number n. A head on the ground is simply gone. Otherwise the piece that carried it grows n more times, one joint further down. */
function chop(t: Tree, n: bigint, w: Way): Tree {
  const p = pick(t, w); if (!p.k.length) return add(t, p, -BigInt(1));
  const q = pick(p, w), rest = add(t, p, -BigInt(1)); return q.k.length ? add(rest, chop(p, n, w), BigInt(1)) : add(rest, add(p, q, -BigInt(1)), n + BigInt(1));
}
const BIG = tree(tree(tree(LEAF, LEAF))), SMALL = tree(tree(LEAF, LEAF));

/** The ordinal of a tree, with its powers up in the air. Returns the width. */
function ordinal(g: G, t: Tree, x: number, y: number, s: number, show: boolean): number {
  const put = (c: string, z = s) => { g.font = `italic ${z}px Georgia, serif`; if (show) g.fillText(c, x + w, y); w += g.measureText(c).width; }; let w = 0; g.textAlign = "left"; if (!t.k.length) { put("0"); return w; }
  t.k.slice(0, 3).forEach(([e, c], i) => { if (i) put(" + "); if (!e.k.length) { put(String(c)); return; } put("ω"); if (cmp(e, tree(LEAF))) w += ordinal(g, e, x + w + 1, y - s * 0.42, s * 0.68, show) + 2; if (c > BigInt(1)) put(`·${c}`); });
  if (t.k.length > 3) put(" + …"); return w;
}
function number(g: G, t: Tree, x: number, y: number, s: number, wide = 460) { g.fillStyle = INK; const w = ordinal(g, t, 0, 0, s, false), k = Math.min(1, wide / w); g.save(); g.translate(x - (w * k) / 2, y); g.scale(k, k); ordinal(g, t, 0, 0, s, true); g.restore(); }

/** A small dragon head that looks along a. */
function snout(g: G, x: number, y: number, a: number, k: number, t: number, i: number) {
  g.save(); g.translate(x, y); g.scale(Math.cos(a) < 0 ? -k : k, k); g.rotate(-0.12 + Math.sin(t * 1.3 + i * 1.7) * 0.13);
  const f = [[-13, 6], [-14, -7], [-5, -14], [6, -11], [24, -5], [26, 2], [12, 6], [2, 9]]; rough(g, f, { close: true, fill: "#c9c7c1", w: 1.7, r: 0.9 }); hatch(g, f, { gap: 4.4, w: 0.8 });
  rough(g, [[-6, -13], [-13, -23], [-1, -14]], { close: true, fill: "#8b8a88", w: 1.3 }); rough(g, [[25, 1], [12, 2.5], [6, 1]], { w: 1.2 }); g.fillStyle = INK; g.beginPath(); g.ellipse(3, -5, 1.9, (t + i * 0.7) % 4 < 0.14 ? 0.3 : 2.2, 0, 0, 7); g.fill();
  if ((t * 0.5 + i * 0.37) % 1 < 0.2) rough(g, [[26, 0], [34, 1], [38, -3]], { w: 1.2, twice: false }); g.restore();
}
/** Draws at most a few copies of every piece, and writes how many there are. */
function hydra(g: G, h: Tree, t: number, wide = 420, tall = 300) {
  type Spot = { t: Tree; x: number; y: number; up: Spot | null; more: bigint; w: number };
  const cap = (n: number) => (n === 0 ? 3 : n === 1 ? 2 : 2), size = (n: Tree, d: number): number => (n.k.length ? n.k.slice(0, 3).reduce((s, [x, c]) => s + Math.min(cap(d), Number(c > BigInt(9) ? BigInt(9) : c)) * size(x, d + 1), 0) : 1);
  const all: Spot[] = [], deep = Math.max(1, high(h)), step = tall / Math.max(2, deep), W = Math.min(wide, size(h, 0) * 74), place = (n: Tree, d: number, a: number, b: number, up: Spot | null, more: bigint) => {
    const s: Spot = { t: n, x: (a + b) / 2 + (d ? Math.sin(t * 0.8 + d * 1.3 + a * 0.02) * 3.4 * d : 0), y: -d * step - (d ? 12 : 0), up, more, w: b - a }; all.push(s); let x = a; const u = (b - a) / Math.max(1, size(n, d));
    for (const [k, c] of n.k.slice(0, 3)) { const m = Math.min(cap(d), Number(c > BigInt(9) ? BigInt(9) : c)), one = size(k, d + 1) * u; for (let i = 0; i < m; i++) { place(k, d + 1, x, x + one, s, i === m - 1 && c > BigInt(m) ? c : BigInt(0)); x += one; } }
  }; place(h, 0, -W / 2, W / 2, null, BigInt(0));
  const thick = (s: Spot) => 5 + 4.5 * high(s.t);
  for (const s of all) if (s.up) { // a neck
    const p = s.up, a = thick(s) + 2, b = thick(s), l: number[][] = [], r: number[][] = []; for (let i = 0; i <= 6; i++) { const q = i / 6, v = q * q * (3 - 2 * q), x = mix(p.x, s.x, v), y = mix(p.y, s.y, q), w = mix(a, b, q) / 1.5; l.push([x - w, y]); r.unshift([x + w, y]); }
    const f = [...l, ...r]; rough(g, f, { close: true, fill: "#bdbbb6", w: 1.6, r: 1 }); if (all.length < 40) hatch(g, f, { gap: 5, angle: 0.5, w: 0.8 });
  }
  all.forEach((s, i) => { if (!s.up) return; const k = clamp(Math.min(s.w / 46, 1.25), 0.42, 1.25); if (!s.t.k.length) snout(g, s.x, s.y - 4 * k, s.x < 0 ? Math.PI : 0, k, t, i); if (s.more) write(g, `× ${s.more > BigInt(999999) ? "very many" : s.more.toLocaleString("en")}`, s.x + 8, s.y - (s.t.k.length ? 4 : 24 * k), 17, INK, "left"); });
  if (h.k.length) { const f = oval(0, 3, W / 2.6 + 24, 15, 16, 3.14, 6.28); rough(g, f, { close: true, fill: "#a9a7a2", w: 2 }); hatch(g, f, { gap: 5 }); }
}

/** The rule, as three small pictures. */
function rule(g: G, t: number) {
  const u = Math.floor(t / 1.7) % 3, show = [tree(tree(tree(LEAF, LEAF))), tree(tree(tree(LEAF), tree(LEAF))), tree(tree(tree(LEAF), LEAF, LEAF, LEAF))][u];
  g.save(); g.translate(0, 190); hydra(g, show, t, 360, 300); g.restore(); write(g, ["before", "after the first cut", "after the second cut"][u], 0, 236, 24);
  if (u === 0) { g.setLineDash([5, 6]); rough(g, [[8, -128], [78, -158]], { w: 2.2, twice: false }); g.setLineDash([]); }
}
/** Omega: all the numbers, and then one more place. */
function stairs(g: G, t: number, now: Tree) {
  const X = (n: number) => -240 + 300 * (1 - 1 / (1 + n * 0.32)); for (let n = 0; n < 60; n++) rough(g, [[X(n), 40], [X(n), 40 - 70 * (X(60) - X(n) + 20) / 320]], { w: n < 8 ? 1.8 : 1, twice: n < 8 }); for (const n of [0, 1, 2, 3, 4]) write(g, String(n), X(n), 64, 17, DIM);
  rough(g, [[78, 40], [78, -34]], { w: 3 }); write(g, "ω", 78, 70, 26); write(g, "ω + 1", 142, 66, 19, DIM); rough(g, [[142, 40], [142, -20]], { w: 1.6 }); write(g, "…", 196, 40, 26, DIM);
  write(g, "the hydra of this moment", 0, -200, 20, DIM); number(g, now, 0, -140, 46); const a = (t * 0.35) % 1; rough(g, [[-30, 118 + a * 6], [0, 146 + a * 6], [30, 118 + a * 6]], { w: 2.4 }); write(g, "every cut goes down", 0, 188, 20, DIM);
}
/** The fence of arithmetic, and a thing on the other side of it. */
function fence(g: G, t: number) {
  for (let i = 0; i < 9; i++) { const x = -232 + i * 58, f = [[x - 15, 120], [x - 15, -38], [x, -58], [x + 15, -38], [x + 15, 120]]; rough(g, f, { close: true, fill: "#dcdad3", w: 1.8 }); hatch(g, f, { gap: 7, w: 0.8, angle: 1.5 }); } for (const y of [-8, 84]) rough(g, [[-262, y], [262, y]], { w: 4 });
  write(g, "Peano’s arithmetic", 0, 152, 24); g.save(); g.translate(120, -62); g.scale(0.62, 0.62); g.beginPath(); g.rect(-300, -400, 600, 405); g.clip(); hydra(g, BIG, t, 240, 250); g.restore();
  g.save(); g.translate(-120, -150 + Math.sin(t) * 4); rough(g, [[-104, -34], [104, -34], [104, 30], [-104, 30]], { close: true, fill: "#f6f4ec", w: 1.7 }); write(g, "He always wins.", 0, 6, 25); g.restore();
}

type Play = { h: Tree; n: bigint; small: Tree; m: bigint; hit: number };
function draw(g: G, w: number, h: number, z: number, t: number, p: Play) {
  paper(g, w, h); const wide = w > 860, s = wide ? Math.min((w * 0.5) / 580, (h * 0.84) / 560) : Math.min((w * 0.96) / 580, (h * 0.44) / 500), cx = wide ? w * 0.71 : w * 0.5, floor = h * (wide ? 0.84 : 0.95);
  const garden = Math.max(1 - seg(z, 1.55, 1.9), near(z, 3, 0.45), near(z, 4, 0.4), near(z, 6, 0.4), seg(z, 7.5, 7.9));
  if (garden > 0.01) {
    g.save(); g.globalAlpha = garden; g.translate(cx, floor); g.scale(s, s); rough(g, [[-300, 2], [300, 2]], { w: 2.2 }); for (let i = 0; i < 16; i++) { const x = -290 + i * 38 + Math.sin(i * 9) * 10; rough(g, [[x - 4, 1], [x - 6, -9]], { w: 1, twice: false }); rough(g, [[x, 1], [x + 2, -12]], { w: 1, twice: false }); }
    const little = z > 5.5 && z < 6.5, cut = clamp((t - p.hit) / 0.35), body = z > 2.5 && z < 5 ? p.h : little ? p.small : z >= 7 ? p.h : BIG; g.save(); g.translate(62 + (1 - cut) * Math.sin(t * 50) * 3, 0); hydra(g, body, t, 400, little ? 210 : wide ? 330 : 205); g.restore();
    if (little && !p.small.k.length) { write(g, "(grass)", 62, -26, 24, DIM); }
    man(g, -232, 1, 1.15, { look: z < 2 ? 0.5 : little ? 0.1 : 0.55, arm: mix(1.5, 0.9, cut), t }); // the scissors
    g.save(); g.translate(-166, -80 + 14 * (1 - cut)); g.rotate(-0.3); const o = 0.16 + 0.14 * cut; for (const q of [-1, 1]) { rough(g, [[0, 0], [54 * Math.cos(o * q), 54 * Math.sin(o * q)]], { w: 3 }); rough(g, oval(-13, -q * 7, 8, 6, 10), { w: 2 }); } g.restore();
    if (z > 3.5 && z < 4.6) { g.save(); g.globalAlpha *= near(z, 4, 0.35); tortoise(g, -120, 1, 1, { t, up: 0.8 }); g.restore(); } g.restore();
  }
  const show = (at: number, f: () => void) => { const a = near(z, at, 0.34); if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(cx, h * (wide ? 0.5 : 0.775) + (1 - a) * 16); g.scale(s, s); f(); g.restore(); };
  show(2, () => rule(g, t)); show(5, () => stairs(g, t, p.h)); show(7, () => fence(g, t));
  veil(g, w, h, "#e8e6df", 0.5); film(g, w, h, t, 0.35, 0);
}

const say = (n: bigint, one: string, many: string) => `${n.toLocaleString("en")} ${n === BigInt(1) ? one : many}`;
function Fight({ n, h, cut, again }: { n: bigint; h: Tree; cut: (w: Way, times: number) => void; again: () => void }) {
  return (
    <>
      <p>Here are the scissors. Where do you cut?</p>
      <div className={styles.choices} style={{ maxWidth: "24rem" }}>
        <button type="button" onClick={() => cut("high", 1)}>The highest head</button><button type="button" onClick={() => cut("low", 1)}>The lowest head</button><button type="button" onClick={() => cut("high", 100)}>A hundred, from above</button>
        {n > BigInt(0) ? <button type="button" onClick={again}>Another hydra</button> : null}
      </div>
      <div className={styles.answer} aria-live="polite">{n === BigInt(0) ? <Tell>(She has two heads. How long can it take.)</Tell> : n < BigInt(6) ? <Tell>{`${say(n, "cut", "cuts")}, and now she has ${say(heads(h), "head", "heads")}. (Do not stop now. It would look as if she had won.)`}</Tell> : <Tell>{`${say(n, "cut", "cuts")}, ${say(heads(h), "head", "heads")}. The old man says that it is going well. (He says it to the hydra. (She agrees.))`}</Tell>}</div>
    </>
  );
}
function Little({ n, h, cut, again }: { n: bigint; h: Tree; cut: (w: Way) => void; again: () => void }) {
  const done = !h.k.length;
  return (
    <>
      <p>{done ? `Gone, after ${n} cuts.` : "You do not believe it? Here is a young one, with only one joint. Please."}</p>
      <div className={styles.choices}>{done ? <button type="button" onClick={again}>Again, in another order</button> : <><button type="button" onClick={() => cut("high")}>The highest head</button><button type="button" onClick={() => cut("low")}>The lowest head</button></>}</div>
      <div className={styles.answer} aria-live="polite">{done ? <Tell>You won. You could not have lost. (You could only have been slower. (That is a strange kind of game. It is also most of mathematics.))</Tell> : n > BigInt(0) ? <Tell>{`${say(n, "cut", "cuts")}, ${say(heads(h), "head", "heads")}. (Go on.)`}</Tell> : null}</div>
    </>
  );
}

export function HydraStory({ children }: { children: React.ReactNode }) {
  const play = useRef<Play>({ h: BIG, n: BigInt(0), small: SMALL, m: BigInt(0), hit: -9 }), clock = useRef(0), [, tick] = useState(0), [see, setSee] = useState({ h: BIG, n: BigInt(0), small: SMALL, m: BigInt(0) });
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => { clock.current = t; draw(g, w, h, z, t, play.current); }, []);
  const show = () => { const { h, n, small, m } = play.current; setSee({ h, n, small, m }); tick((v) => v + 1); };
  const cut = (w: Way, times: number) => { const p = play.current; for (let i = 0; i < times && p.h.k.length; i++) { p.n += BigInt(1); p.h = chop(p.h, p.n, w); } p.hit = clock.current; show(); };
  const steps: Step[] = [
    { kind: "title", body: <><h1>The hydra in the garden</h1><Tell>A story about a game that nobody can lose. (Please bring scissors.)</Tell></> },
    { body: <Tell>One morning there is a hydra in the garden. She has a long neck and two heads, and she is polite. (She has eaten the tulips. (She said that they were very good.))</Tell> },
    { body: <Tell note={<>This is the rule of Laurie Kirby and Jeff Paris. If the head sits directly on the ground, it is gone and nothing grows.</>}>The old man takes his scissors. But a hydra has a rule. When he cuts off a head, she looks at the piece that carried it, goes one joint further down, and grows this piece again. After the first cut one more, after the second cut two more, after the third cut three. (She can count. (This is the bad news.))</Tell> },
    { body: <Fight n={see.n} h={see.h} cut={cut} again={() => { play.current.h = BIG; play.current.n = BigInt(0); show(); }} /> },
    { body: <Tell>A neighbor looks over the hedge. She is a mathematician, and she watches for a while. You will win, she says. It does not matter which head you take. You cannot even lose if you try. (How long will it take? (Oh, she says. She had hoped that he would not ask.))</Tell> },
    { body: <Tell note={<>A head on its own counts 0. A joint whose pieces have the values <i>a</i>, <i>b</i>, … gets <i>ω<sup>a</sup></i> + <i>ω<sup>b</sup></i> + …, with the largest first. These are Cantor’s ordinals. There is no endless way down in them.</>}>She gives the hydra a number. Not an ordinary one. After all the ordinary numbers comes ω, and then ω + 1, and it goes on for a long time. With nearly every cut the hydra gets more heads, and with every cut this number gets smaller. And from no number of this kind can one go down forever. (One can go down for a very long time. (She writes this smaller.))</Tell> },
    { body: <Little n={see.m} h={see.small} cut={(w) => { const p = play.current; if (!p.small.k.length) return; p.m += BigInt(1); p.small = chop(p.small, p.m, w); p.hit = clock.current; show(); }} again={() => { play.current.small = SMALL; play.current.m = BigInt(0); show(); }} /> },
    { body: <Tell note={<>L. Kirby and J. Paris, 1982. “Cannot prove” means: if Peano’s arithmetic is consistent, there is no proof of this sentence in it. One proves it with stronger means, for example with the ordinals of the neighbor.</>}>And now the strange part. “He always wins” is a sentence about finite trees and plain counting. Every child can understand it. It is true. And the ordinary rules of arithmetic are not enough to prove it. (Kurt had promised that there are such sentences. (His was about itself. This one has teeth.))</Tell> },
    { body: <Tell>{see.n > BigInt(0) ? `In the evening he is still in the garden. You have made ${say(see.n, "cut", "cuts")} for him. He knows that he will win, and he knows that he will not be there. (He has begun to give them names. (Tomorrow he will plant tulips.))` : "In the evening he is still in the garden. He knows that he will win, and he knows that he will not be there. (He has begun to give them names. (Tomorrow he will plant tulips.))"}</Tell> },
  ];
  return <Story steps={steps} draw={scene} theme={{ "--story-ink": INK, "--story-back": "#efefef", "--story-panel": "rgba(234,234,234,.92)" } as React.CSSProperties}>{children}</Story>;
}
