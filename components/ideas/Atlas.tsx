"use client";

import Link from "next/link";
import { useState } from "react";
import { rnd } from "../story/art";
import { IDEAS } from "./list";
import styles from "./ideas.module.css";

/** The stories on one sheet, laid out by hand. The first five are not drafts; they are on the blog. */
const SHEET: Record<string, { at: [number, number]; name: string; title?: string; href?: string; under?: boolean }> = {
  mary: { at: [120, 70], name: "Mary", title: "What Mary had not seen", href: "/blog/what-mary-had-not-seen/" },
  room: { at: [330, 58], name: "the room", title: "Shapes under the door", href: "/blog/shapes-under-the-door/" },
  self: { at: [560, 262], name: "the sentence", title: "A sentence that talks about itself", href: "/blog/a-sentence-that-talks-about-itself/", under: true },
  box: { at: [735, 300], name: "the box", title: "The box that was in itself", href: "/blog/the-box-that-was-in-itself/", under: true },
  "what-is-it-like-to-be-a-bat": { at: [62, 168], name: "the bat", title: "What is it like to be a bat?", href: "/blog/what-is-it-like-to-be-a-bat/" },
  "the-horse-who-could-count": { at: [470, 104], name: "the horse" },
  "the-shovel-and-the-chicken": { at: [640, 62], name: "the shovel" },
  "three-honest-shadows": { at: [800, 100], name: "three shadows" },
  "the-tortoise-was-not-convinced": { at: [420, 200], name: "the tortoise" },
  "the-house-without-a-ground-floor": { at: [262, 176], name: "the house" },
  "the-hydra-in-the-garden": { at: [662, 384], name: "the hydra" },
  "the-busiest-beaver": { at: [826, 412], name: "the beaver" },
  "one-grain-less": { at: [90, 318], name: "one grain" },
  "the-lake-that-did-not-come-back": { at: [78, 446], name: "the lake" },
  "two-clocks-on-one-wall": { at: [262, 474], name: "two clocks" },
  "six-arms-one-diary": { at: [152, 560], name: "six arms" },
  "the-village-with-one-opinion": { at: [416, 440], name: "the village" },
  "what-everybody-knew-already": { at: [560, 492], name: "the island" },
  "does-it-hold": { at: [806, 526], name: "the cloth" },
  "the-comma-that-nobody-wanted": { at: [352, 576], name: "the comma" },
  "the-needle-and-the-storm": { at: [250, 330], name: "the needle" },
  "the-better-hospital": { at: [404, 330], name: "the hospital" },
  "two-stones-one-bottle": { at: [190, 258], name: "two stones" },
  "who-scored-the-goal": { at: [860, 212], name: "the goal" },
  "the-witness-who-was-always-sure": { at: [690, 176], name: "the witness" },
  "the-examiner-who-knew-the-answer": { at: [330, 118], name: "the examiner" },
  "the-demon-at-breakfast": { at: [520, 578], name: "the demon" },
  "the-coin-and-the-long-sleep": { at: [548, 398], name: "the sleep" },
};
type Id = keyof typeof SHEET;
/** Who leans on whom, and why. */
const LINES: [Id, Id, string][] = [
  ["mary", "what-is-it-like-to-be-a-bat", "Both know everything from outside. Is something missing?"],
  ["mary", "room", "One has all the facts and no color, and the other one has all the answers and no meaning."],
  ["room", "the-horse-who-could-count", "The right answer comes out, and one has to ask how."],
  ["the-horse-who-could-count", "the-shovel-and-the-chicken", "Something works, and the explanation comes from somewhere else."],
  ["the-horse-who-could-count", "the-witness-who-was-always-sure", "Being right is one thing. Knowing it is another one."],
  ["the-examiner-who-knew-the-answer", "the-horse-who-could-count", "The answer was not where everybody looked for it. It was in the one who asked."],
  ["the-examiner-who-knew-the-answer", "room", "Is it in there, or does somebody outside put it in?"],
  ["the-demon-at-breakfast", "two-clocks-on-one-wall", "Two pendulums. One pair finds together, and the other one falls apart."],
  ["the-demon-at-breakfast", "the-busiest-beaver", "All the rules are known, and one still has to wait and see."],
  ["the-shovel-and-the-chicken", "three-honest-shadows", "A bad explanation that sounds good, and three good ones that do not agree."],
  ["three-honest-shadows", "who-scored-the-goal", "Every fair answer has a question attached."],
  ["the-witness-who-was-always-sure", "the-coin-and-the-long-sleep", "How sure should one be, and who pays for it?"],
  ["the-tortoise-was-not-convinced", "the-house-without-a-ground-floor", "One more reason, and one more reason under it."],
  ["the-tortoise-was-not-convinced", "self", "A rule is spoken about, and it stops being only a rule."],
  ["self", "box", "Something looks at itself, and there is trouble."],
  ["self", "the-hydra-in-the-garden", "True, and not to be proved from here."],
  ["self", "the-busiest-beaver", "A question about machines that no machine can answer for all of them."],
  ["the-hydra-in-the-garden", "the-busiest-beaver", "It ends. Nobody should wait for it."],
  ["the-hydra-in-the-garden", "does-it-hold", "One finds the right number, and the picture has nothing more to say."],
  ["one-grain-less", "the-lake-that-did-not-come-back", "A little more changes nothing. In one story there is an edge, and in the other one nobody finds it."],
  ["the-lake-that-did-not-come-back", "six-arms-one-diary", "What it is now depends on where it has been."],
  ["two-clocks-on-one-wall", "the-village-with-one-opinion", "They agree, and nobody has decided it."],
  ["two-clocks-on-one-wall", "six-arms-one-diary", "Two that look alike: because they talk, or because they had the same weather."],
  ["two-clocks-on-one-wall", "the-comma-that-nobody-wanted", "Things that swing, and nearly fit."],
  ["the-village-with-one-opinion", "what-everybody-knew-already", "What one says when the others can hear it."],
  ["the-coin-and-the-long-sleep", "what-everybody-knew-already", "Nothing new was said. Has something been learned?"],
  ["the-needle-and-the-storm", "the-better-hospital", "The numbers are right, and they do not say what makes what."],
  ["the-needle-and-the-storm", "two-stones-one-bottle", "To see is not to do."],
  ["two-stones-one-bottle", "the-house-without-a-ground-floor", "Because of what? And because of what is that?"],
  ["two-stones-one-bottle", "who-scored-the-goal", "Take one away and see what is missing. It is not enough."],
];

/** A line of a pencil: a little bent, always in the same way. */
function bend(i: number, [ax, ay]: number[], [bx, by]: number[]) {
  const l = Math.hypot(bx - ax, by - ay), nx = (ay - by) / l, ny = (bx - ax) / l, k = (rnd(i + 11) - 0.5) * 0.24 * l, u = 11 / l;
  const p = (q: number) => [ax + (bx - ax) * q, ay + (by - ay) * q]; const a = p(u), b = p(1 - u);
  return `M${a[0].toFixed(1)} ${a[1].toFixed(1)} Q${((ax + bx) / 2 + nx * k).toFixed(1)} ${((ay + by) / 2 + ny * k).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
}
const full = (id: Id) => SHEET[id].title ?? IDEAS.find((i) => i.slug === id)?.title ?? SHEET[id].name, path = (id: Id) => SHEET[id].href ?? `/blog/ideas/${id}/`;

/** How the stories know each other. */
export function Atlas() {
  const [on, setOn] = useState<Id>("two-stones-one-bottle"), mine = LINES.filter(([a, b]) => a === on || b === on), near = new Set(mine.flatMap(([a, b]) => [a, b]));
  return (
    <figure className={styles.atlas}>
      <div className={styles.sheet}>
        <svg viewBox="0 0 940 620" role="group" aria-label="A map of the stories">
          {LINES.map(([a, b], i) => <path key={i} d={bend(i, SHEET[a].at, SHEET[b].at)} className={a === on || b === on ? styles.lineOn : styles.line} />)}
          {Object.entries(SHEET).map(([id, { at: [x, y], name, under }], i) => (
            <g key={id} role="button" tabIndex={0} aria-pressed={id === on} aria-label={full(id)} className={styles.node} data-on={id === on || undefined} data-near={near.has(id) || undefined} onClick={() => setOn(id)} onFocus={() => setOn(id)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOn(id); }}>
              <rect x={x - 56} y={under ? y - 16 : y - 38} width={112} height={54} fill="transparent" />
              <path d={Array.from({ length: 11 }, (_, k) => { const u = (k / 10) * 6.6 + i, r = 6.4 + rnd(i * 20 + k) * 1.8; return `${k ? "L" : "M"}${(x + Math.cos(u) * r).toFixed(1)} ${(y + Math.sin(u) * r).toFixed(1)}`; }).join(" ")} />
              <text x={x} y={under ? y + 29 : y - 16} textAnchor="middle">{name}</text>
            </g>
          ))}
        </svg>
      </div>
      <figcaption aria-live="polite">
        <Link href={path(on)}>{full(on)}</Link>
        <ul>{mine.map(([a, b, why]) => { const other = a === on ? b : a; return <li key={other}><button type="button" onClick={() => setOn(other)}>{SHEET[other].name}</button> {why}</li>; })}</ul>
      </figcaption>
    </figure>
  );
}
