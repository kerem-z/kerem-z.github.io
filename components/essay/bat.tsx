"use client";

import { useState } from "react";
import fig from "../chinese-room/chinese-room.module.css";
import styles from "./essay.module.css";

const C = 343; // meters in a second
/** The echo of a linear chirp (band B in kHz, 2 ms long) after the matched filter. u: delay in ms. */
const pulse = (u: number, B: number) => { const T = 2, k = 1 - Math.abs(u) / T; if (k <= 0) return 0; const x = Math.PI * B * u * k; return Math.abs(x) < 1e-9 ? k : (k * Math.sin(x)) / x; };
const mm = (ms: number) => (C * ms) / 2; // the sound goes there and back

export function Chirp() {
  const [B, setB] = useState(6), [gap, setGap] = useState(24);
  const d = (gap * 2) / C, phase = 2 * Math.PI * 55 * d; // the middle of the call is at 55 kHz
  const N = 700, from = -70, to = 170, ys = Array.from({ length: N + 1 }, (_, i) => { const u = ((from + ((to - from) * i) / N) * 2) / C, a = pulse(u, B), b = pulse(u - d, B); return Math.hypot(a + b * Math.cos(phase), b * Math.sin(phase)); });
  const top = Math.max(...ys), X = (r: number) => 20 + ((r - from) / (to - from)) * 600, path = ys.map((y, i) => `${i ? "L" : "M"}${(20 + (600 * i) / N).toFixed(1)} ${(150 - (y / top) * 118).toFixed(1)}`).join("");
  const at = (r: number) => ys[Math.round(((r - from) / (to - from)) * N)]; let dip = 1; for (let i = 1; i < 60; i++) dip = Math.min(dip, at((gap * i) / 60) / Math.min(at(0), at(gap)));
  const two = gap > 0 && dip < 0.75 && Math.min(at(0), at(gap)) > 0.45 * top;
  return (
    <figure className={fig.figure}>
      <svg viewBox="0 0 640 196" className={styles.wide} role="img" aria-label={`Two moths ${gap} millimeters apart, and the echo with a band of ${B} kilohertz`}>
        {[0, gap].map((r, i) => <g key={i}><line x1={X(r)} x2={X(r)} y1="26" y2="150" stroke="var(--accent)" strokeDasharray="3 4" /><circle cx={X(r)} cy="20" r="4" fill="var(--accent)" /></g>)}
        <path d={path} stroke="var(--ink)" strokeWidth="1.7" fill="none" /><line x1="20" x2="620" y1="150" y2="150" stroke="var(--ink)" />
        {[-50, 0, 50, 100, 150].map((r) => <text key={r} x={X(r)} y="167" textAnchor="middle" fontSize="12" fill="var(--ink-muted)">{r}</text>)}<text x="620" y="186" textAnchor="end" fontSize="12" fill="var(--ink-muted)">distance behind the first moth, in millimeters</text>
      </svg>
      <div className={styles.sliders}>
        <label><span>Band of the call</span><b>{B} kHz</b><input type="range" min="1" max="80" value={B} onChange={(e) => setB(+e.target.value)} /></label>
        <label><span>Second moth behind the first</span><b>{gap} mm</b><input type="range" min="0" max="90" value={gap} onChange={(e) => setGap(+e.target.value)} /></label>
      </div>
      <div className={fig.replyText} aria-live="polite"><p>{two ? "Two moths." : "One moth, as far as this receiver can say."} Without the filter, each echo would be a smear {Math.round(mm(2))} millimeters long. With it, the peak is about {(C / (2 * B)).toFixed(1)} millimeters wide.</p></div>
    </figure>
  );
}

export function Ears() {
  const [a, setA] = useState(35), [side, setSide] = useState(30), [shell, setShell] = useState(false);
  const R = 100, E = 1, th = (a * Math.PI) / 180, s = (side * Math.PI) / 180, r = Math.cos(s) * R, x = Math.sin(s) * R, p = (u: number) => [x, Math.sin(u) * r, Math.cos(u) * r]; // right, up, ahead (cm)
  const to = ([X, Y, Z]: number[]) => [300 + X * 1.55 + Z * 0.92, 168 - Y * 1.12 + Z * 0.32 - X * 0.12], m = p(th), M = to(m), O = to([0, 0, 0]);
  const time = (e: number) => ((R + Math.hypot(m[0] - e, m[1], m[2])) / 100 / C) * 1e6, L = time(-E), Q = time(E);
  const ring = Array.from({ length: 73 }, (_, i) => to(p((i / 72) * 2 * Math.PI))).map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join("");
  return (
    <figure className={fig.figure}>
      <svg viewBox="0 0 640 330" className={styles.wide} role="img" aria-label="A bat, a moth, and the circle of all places with the same two echo times">
        <line x1={to([-130, 0, 0])[0]} y1={to([-130, 0, 0])[1]} x2={to([130, 0, 0])[0]} y2={to([130, 0, 0])[1]} stroke="var(--border-strong)" strokeDasharray="4 5" />
        <path d={ring} stroke="var(--accent)" strokeWidth="1.6" strokeDasharray={shell ? "2 7" : undefined} fill="none" /><line x1={O[0]} y1={O[1]} x2={M[0]} y2={M[1]} stroke="var(--ink)" strokeWidth="0.9" />
        <g transform={`translate(${O[0]} ${O[1]})`} stroke="var(--ink)" strokeWidth="1.5" fill="var(--bg)"><path d="M-9 -6 L-17 -30 L-2 -11 Z M9 -6 L17 -30 L2 -11 Z" /><circle r="12" /><circle cx="-4" cy="-2" r="1.3" fill="var(--ink)" /><circle cx="4" cy="-2" r="1.3" fill="var(--ink)" /></g>
        <g transform={`translate(${M[0]} ${M[1]})`} stroke="var(--ink)" strokeWidth="1.4" fill="var(--bg)"><path d="M0 0 L-15 -10 L-12 6 Z M0 0 L15 -10 L12 6 Z" /><path d="M0 -7 L0 8" strokeWidth="3" /></g>
      </svg>
      <div className={styles.sliders}>
        <label><span>Move the moth along the circle</span><b>{a}°</b><input type="range" min="-180" max="180" value={a} onChange={(e) => setA(+e.target.value)} /></label>
        <label><span>Move it to the side</span><b>{side}°</b><input type="range" min="-80" max="80" value={side} onChange={(e) => setSide(+e.target.value)} /></label>
      </div>
      <div className={fig.tabs}><button type="button" className={`${fig.tab} ${shell ? fig.tabOn : ""}`} aria-pressed={shell} onClick={() => setShell(!shell)}>Give it real ears</button></div>
      <div className={fig.replyText} aria-live="polite"><p>Left ear after {L.toFixed(1)} microseconds, right ear after {Q.toFixed(1)}. {shell ? `The folds of the ear now swallow a band near ${(42 + 14 * Math.sin(th)).toFixed(0)} kHz, and this band moves with the height. (The numbers for the ear are a toy. The effect is not.)` : "The first slider does not change them. Two ears hear a circle, and the moth is somewhere on it."}</p></div>
    </figure>
  );
}

const CLAIMS: [string, string, string][] = [
  ["There is something that it is like to be a bat.", "Illusionists", "Then there is nothing to explain except why we are so sure. Dennett lived near this address, and Keith Frankish gave it its name. It is the cheapest solution, and it has one small problem: it asks you to doubt the only thing that you have never had to infer."],
  ["What it is like is a fact, and somebody can fail to know it.", "Nemirow, Lewis", "Then the bat does not have a secret fact. It has a skill. Nemirow made this move in a review of Nagel’s own book. The bill comes when you use the thing in an argument: “if it is like this, then it is not like that”. Skills do not stand behind an “if”."],
  ["Every fact can be stated from no point of view in particular.", "Nagel himself", "Then the objective picture is true and not complete. It does not follow that there are ghosts. It follows that “the world” and “what a description from nowhere can say” are two different things."],
  ["What it is like can be grasped only from the point of view that has it.", "Akins, and Nagel on a good day", "Then patience may help: learn which differences the animal makes, which it cannot make, and what they do for it. Nagel ends his paper with a wish of this kind and calls it an objective phenomenology. He gives it one page. The bats got more."],
];
export function Refuse() {
  const [k, setK] = useState<number | null>(null);
  return (
    <figure className={fig.figure}>
      <ol className={styles.claims}>{CLAIMS.map(([s], i) => <li key={i} data-out={k === i || undefined}><span>{s}</span><button type="button" aria-pressed={k === i} onClick={() => setK(k === i ? null : i)}>{k === i ? "take it back" : "refuse"}</button></li>)}</ol>
      <div className={fig.replyText} aria-live="polite">{k === null ? <p>All four sound right, and they do not fit together. (Read the third and the fourth again, slowly.) Refuse one.</p> : <p><b>{CLAIMS[k][1]}.</b> {CLAIMS[k][2]}</p>}</div>
    </figure>
  );
}
