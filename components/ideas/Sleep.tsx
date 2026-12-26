"use client";

import { useCallback, useRef, useState } from "react";
import { film, near, seg, veil, type G } from "../story/art";
import { hatch, man, oval, paper, PENCIL as INK, rough, write } from "../story/sketch";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";

const DIM = "rgba(35,35,38,.62)";
type Book = { weeks: number; heads: number; mornings: number; lone: number };
const EMPTY: Book = { weeks: 0, heads: 0, mornings: 0, lone: 0 };
/** Heads: he is woken once. Tails: twice, and he forgets it in between. */
const week = (b: Book, heads: boolean): Book => ({ weeks: b.weeks + 1, heads: b.heads + (heads ? 1 : 0), mornings: b.mornings + (heads ? 1 : 2), lone: b.lone + (heads ? 1 : 0) });

function room(g: G, t: number, awake: boolean, note = "?") {
  rough(g, [[-290, 160], [290, 160]], { w: 2.2 }); const win = [[120, -170], [232, -170], [232, -50], [120, -50]]; rough(g, win, { close: true, fill: awake ? "#f6f4ec" : "#4b4b50", w: 2.4 }); rough(g, [[176, -170], [176, -50]], { w: 2 }); rough(g, [[120, -110], [232, -110]], { w: 2 }); if (awake) rough(g, oval(206, -140, 11, 11, 12), { w: 1.6 }); else { g.fillStyle = "#f6f4ec"; g.beginPath(); g.arc(205, -140, 9, 0, 7); g.fill(); g.fillStyle = "#4b4b50"; g.beginPath(); g.arc(210, -143, 8, 0, 7); g.fill(); }
  const cal = [[-40, -160], [34, -160], [34, -74], [-40, -74]]; rough(g, cal, { close: true, fill: "#f6f4ec", w: 2 }); rough(g, [[-40, -142], [34, -142]], { w: 5 }); write(g, note, -3, -92, note.length > 2 ? 22 : 44);
  // The bed, and who is in it
  rough(g, [[-262, 28], [-262, 160]], { w: 6 }); rough(g, [[56, 84], [56, 160]], { w: 6 }); const mat = [[-258, 104], [54, 104], [54, 134], [-258, 134]]; const pil = oval(-216, 88, 40, 17, 14); rough(g, pil, { close: true, fill: "#f6f4ec", w: 1.8 });
  if (awake) man(g, -170, 116, 1.22, { sit: true, look: -0.15 + Math.sin(t * 0.7) * 0.15, arm: 0.5, t }); else { g.save(); g.translate(-64, 88); g.rotate(-Math.PI / 2); g.beginPath(); g.rect(-60, -190, 140, 130); g.clip(); man(g, 0, 0, 1.1, { look: 0, arm: 0, t: 0.2 }); g.restore(); }
  const k = awake ? 0 : Math.sin(t * 1.3) * 3, bl = awake ? [[-186, 86], [-120, 72], [-60, 84], [56, 92], [58, 134], [-190, 134]] : [[-150, 62 - k], [-90, 54 - k], [-20, 66], [50, 78], [58, 134], [-156, 134]]; rough(g, mat, { close: true, fill: "#dedcd5", w: 2 }); rough(g, bl, { close: true, fill: "#bdbbb6", w: 2.1 }); hatch(g, bl, { gap: 8, cross: true });
  if (!awake) [0, 1, 2].forEach((i) => { const u = (t * 0.3 + i / 3) % 1; g.save(); g.globalAlpha *= 1 - u; write(g, "z", -176 + u * 40, 20 - u * 70, 16 + u * 16, DIM); g.restore(); });
  // The coin under the cup
  rough(g, [[126, 86], [226, 86]], { w: 4 }); rough(g, [[140, 86], [136, 160]], { w: 3 }); rough(g, [[212, 86], [216, 160]], { w: 3 }); const cup = [[158, 84], [152, 46], [200, 46], [194, 84]]; rough(g, cup, { close: true, fill: "#e4e2da", w: 2 }); hatch(g, cup, { gap: 6 });
}
/** Every week is one line: one morning, or two. */
function tree(g: G) {
  const b = (x: number, y: number, s: string, fill: string) => { const f = [[x - 52, y - 24], [x + 52, y - 24], [x + 52, y + 24], [x - 52, y + 24]]; rough(g, f, { close: true, fill, w: 1.9 }); write(g, s, x, y + 7, 20); }, l = (a: number[], c: number[]) => rough(g, [a, c], { w: 2 }); l([-214, 0], [-120, -90]); l([-214, 0], [-120, 90]); l([-20, -90], [40, -90]); l([-20, 90], [40, 90]); l([144, 90], [184, 90]); rough(g, oval(-228, 0, 22, 22, 18), { close: true, fill: "#f6f4ec", w: 2.2 }); write(g, "?", -228, 8, 24); b(-70, -90, "heads", "#f6f4ec"); b(-70, 90, "tails", "#cfcdc6"); b(92, -90, "Monday", "#f6f4ec"); b(92, 90, "Monday", "#cfcdc6"); b(226, 90, "Tuesday", "#cfcdc6"); write(g, "three mornings, and they look all the same", 0, 190, 20, DIM);
}
function diary(g: G, b: Book) {
  const bar = (y: number, name: string, k: number, n: number) => { const W = 440, x = -220, v = n ? k / n : 0, a = [[x, y], [x + W * v, y], [x + W * v, y + 52], [x, y + 52]], c = [[x + W * v, y], [x + W, y], [x + W, y + 52], [x + W * v, y + 52]]; write(g, name, x, y - 14, 21, INK, "left"); if (!n) { rough(g, [[x, y], [x + W, y], [x + W, y + 52], [x, y + 52]], { close: true, w: 1.6 }); write(g, "(empty)", 0, y + 33, 19, DIM); return; } if (k < n) { rough(g, c, { close: true, fill: "#a9a7a2", w: 2 }); hatch(g, c, { gap: 6 }); } if (k) rough(g, a, { close: true, fill: "#f6f4ec", w: 2 }); write(g, `heads ${Math.round(v * 100)}%`, x + 8, y + 76, 19, DIM, "left"); write(g, `${k.toLocaleString("en")} of ${n.toLocaleString("en")}`, x + W, y + 76, 19, DIM, "right"); };
  bar(-120, "all weeks", b.heads, b.weeks); bar(50, "all mornings", b.lone, b.mornings);
}

/** On a phone the words need more room, so the picture steps back. */
const small = (g: G, k: number, y = 215) => { g.translate(0, y * (1 - k)); g.scale(k, k); };

type Phase = "ready" | "awake" | "over";
type Play = { phase: Phase; book: Book };
function draw(g: G, w: number, h: number, z: number, t: number, p: Play) {
  paper(g, w, h); const wide = w > 860, s = wide ? Math.min((w * 0.48) / 580, (h * 0.86) / 480) : Math.min((w * 0.94) / 580, (h * 0.42) / 410), cx = wide ? w * 0.725 : w * 0.5, cy = h * (wide ? 0.53 : 0.755);
  const show = (a: number, f: () => void) => { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(cx, cy + (1 - a) * 14); g.scale(s, s); f(); g.restore(); };
  show(1 - seg(z, 0.35, 0.65), () => room(g, t, false)); show(near(z, 1, 0.34), () => { if (!wide) small(g, 0.8); tree(g); }); show(near(z, 2, 0.34), () => room(g, t, p.phase !== "ready", p.phase === "over" ? "Wed" : "?")); show(Math.max(near(z, 3, 0.34), near(z, 4, 0.34), z > 3 && z < 4 ? 1 : 0), () => { if (!wide) small(g, 0.72, 190); diary(g, p.book); }); show(near(z, 5, 0.34), () => { if (!wide) small(g, 0.8); tree(g); }); show(seg(z, 5.4, 5.7), () => room(g, t, false));
  veil(g, w, h, "#e8e6df", 0.5); film(g, w, h, t, 0.35, 0);
}

type Night = { phase: Phase; heads: boolean; day: number; said: string[] };
function Bed({ n, sleep, say }: { n: Night; sleep: () => void; say: (s: string) => void }) {
  const right = n.said.filter((s) => (s === "heads") === n.heads).length;
  return (
    <>
      <p>{n.phase === "ready" ? "Now it is your turn. A real coin falls when you close your eyes." : n.phase === "awake" ? "You wake up. The room is as always. How did the coin fall?" : `It is Wednesday. It was ${n.heads ? "heads" : "tails"}.`}</p>
      <div className={styles.choices}>{n.phase === "awake" ? <><button type="button" onClick={() => say("heads")}>Heads</button><button type="button" onClick={() => say("tails")}>Tails</button></> : <button type="button" onClick={sleep}>{n.phase === "ready" ? "Close your eyes" : "Another week"}</button>}</div>
      <div className={styles.answer} aria-live="polite">{n.phase === "over" ? <Tell>{n.heads ? `You were woken once, and you said ${n.said[0]}. (${right ? "Right." : "Wrong."})` : `You were woken twice, and you said ${n.said[0] === n.said[1] ? `${n.said[0]} both times` : `first ${n.said[0]} and then ${n.said[1]}`}. (${right === 2 ? "Twice right." : right ? "Once right." : "Twice wrong."} (Somebody who really forgets would have no reason to change his mind.))`}</Tell> : n.phase === "awake" && n.day === 2 ? <Tell>(If you remember that you were here before, please do not tell anybody. You are not supposed to.)</Tell> : null}</div>
    </>
  );
}

export function SleepStory({ children }: { children: React.ReactNode }) {
  const play = useRef<Play>({ phase: "ready", book: EMPTY }), [n, setN] = useState<Night>({ phase: "ready", heads: true, day: 1, said: [] }), [book, setBook] = useState<Book>(EMPTY), scene = useCallback((g: G, w: number, h: number, z: number, t: number) => draw(g, w, h, z, t, play.current), []);
  const put = (v: Night) => { play.current.phase = v.phase; setN(v); }, keep = (b: Book) => { play.current.book = b; setBook(b); }, coin = () => crypto.getRandomValues(new Uint8Array(1))[0] < 128;
  const say = (s: string) => { const said = [...n.said, s]; if (!n.heads && n.day === 1) put({ ...n, day: 2, said }); else { put({ ...n, phase: "over", said }); keep(week(play.current.book, n.heads)); } }, many = (k: number) => { let b = play.current.book; for (let i = 0; i < k; i++) b = week(b, coin()); keep(b); }, pc = (a: number, c: number) => Math.round((100 * a) / c);
  const steps: Step[] = [
    { kind: "title", body: <><h1>The coin and the long sleep</h1><Tell>A story about waking up. (Please set no alarm.)</Tell></> },
    { body: <Tell note={<>This is the “Sleeping Beauty problem”. Adam Elga made it famous in 2000.</>}>On Sunday the old man goes to bed, and they throw a coin. If it is heads, they wake him on Monday, ask him one question, and let him sleep until Wednesday. If it is tails, they wake him on Monday, and then he gets something to forget it, and they wake him on Tuesday and ask him again. He knows all the rules. He does not know which day it is. (In the original it is a beauty who sleeps. (He applied. He was the only one with time.))</Tell> },
    { body: <Bed n={n} sleep={() => put({ phase: "awake", heads: coin(), day: 1, said: [] })} say={say} /> },
    { body: (
      <>
        <Tell>The question is: how sure are you that it was heads? He keeps a diary. Let him sleep for some more weeks.</Tell>
        <div className={styles.choices}><button type="button" onClick={() => many(100)}>A hundred weeks</button><button type="button" onClick={() => many(10000)}>Ten thousand weeks</button></div>
        <div className={styles.answer} aria-live="polite">{book.weeks ? <Tell>{book.weeks < 50 ? `So far heads in ${book.heads} of ${book.weeks} ${book.weeks === 1 ? "week" : "weeks"}, and on ${book.lone} of ${book.mornings} ${book.mornings === 1 ? "morning" : "mornings"}. (This is not much. Give him more.)` : `The coin was heads in ${pc(book.heads, book.weeks)}% of the weeks. But of all his mornings only ${pc(book.lone, book.mornings)}% were mornings after heads. (The same coin, the same diary, and two answers.)`}</Tell> : <Tell>(The diary is still empty.)</Tell>}</div>
      </>
    ) },
    { body: <Tell>So one says: a third. He wakes up, this is one of his mornings, and only every third morning is one after heads. If he bets every morning, he should bet like this. And the other one says: a half. It is a fair coin. On Sunday he said a half. Then he slept, and he woke up, and he knew before that he would wake up. He has learned nothing. Why should he change his mind? (Both of them are clever. They have written many papers. (He would like to sleep.))</Tell> },
    { body: <Tell note={<>Elga argues for a third, and David Lewis answered him in 2001 with a half. The counting in the diary is not in dispute. In dispute is what the counting has to do with what he should believe.</>}>The diary does not decide it. It shows two true numbers, and they answer two questions. If you pay him for every right answer, a third is the good number. If you pay him once for every week, it is a half. But nobody pays him. They ask how sure he is, now, in this bed. (Perhaps this is one question. Perhaps it is two that wear the same pajamas.)</Tell> },
    { body: <Tell>It is dark again. He hears the coin fall on the floor of the next room. He could get up and look. He thinks about it. (But then it would only be a coin. (He turns the pillow around. It is cold on the other side. This is always true.))</Tell> },
  ];
  return <Story steps={steps} draw={scene} theme={{ "--story-ink": INK, "--story-back": "#efefef", "--story-panel": "rgba(234,234,234,.92)" } as React.CSSProperties}>{children}</Story>;
}
