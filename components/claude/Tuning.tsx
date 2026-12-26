"use client";

import { useEffect, useRef, useState } from "react";
import { cents, COMMA, FIFTH, meantone, nearest, NOTES, pitches, roughness, shared, THIRD, thirds, werckmeister, type Debts } from "@/lib/claude/tuning";
import { Choice, Fig, Range } from "./ui";
import ui from "./claude.module.css";
import s from "./tuning.module.css";

/* Sound: every tone has six partials, the same ones as in the roughness curve. */
let ctx: AudioContext | null = null, out: GainNode | null = null;
function audio() { if (!ctx) { ctx = new AudioContext(); const c = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = 0.5; out.connect(c).connect(ctx.destination); } if (ctx.state === "suspended") void ctx.resume(); return ctx; }
const LOW = 220 * 2 ** (3 / 12);
const wave = (c: AudioContext) => { const im = new Float32Array(7); for (let n = 1; n < 7; n++) im[n] = 0.88 ** (n - 1); return c.createPeriodicWave(new Float32Array(7), im); };
function play(freqs: number[], long = 1.8, when = 0) { const c = audio(), w = wave(c); for (const f of freqs) { const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + 0.02 + when; o.setPeriodicWave(w); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.32 / Math.sqrt(freqs.length), t + 0.02); g.gain.exponentialRampToValueAtTime(0.0008, t + long); o.connect(g).connect(out!); o.start(t); o.stop(t + long + 0.05); } }
const hz = (c: number) => LOW * 2 ** (c / 1200);
const signed = (v: number, d = 1) => (Math.abs(v) < 0.05 ? "0" : `${v > 0 ? "+" : "−"}${Math.abs(v).toFixed(d)}`);
const xy = (c: number, r: number) => [Math.sin((c / 1200) * 2 * Math.PI) * r, -Math.cos((c / 1200) * 2 * Math.PI) * r];

/** Twelve pure fifths on the circle of the octave. The last one misses the first. */
export function Star() {
  const [n, setN] = useState(12), timer = useRef<ReturnType<typeof setInterval>>(undefined), P = Array.from({ length: 13 }, (_, k) => xy(k * FIFTH, 200)); useEffect(() => () => clearInterval(timer.current), []);
  const go = () => { clearInterval(timer.current); let k = 0; setN(0); play([hz(0)], 1.2); timer.current = setInterval(() => { k++; setN(k); play([hz((k * FIFTH) % 1200)], k === 12 ? 1.4 : 0.9); if (k === 12) { clearInterval(timer.current); play([hz(0), hz(COMMA)], 5, 1.1); } }, 430); };
  return (
    <div className={s.star}><svg viewBox="-240 -240 480 480" role="img" aria-label="A star of twelve fifths that does not close"><circle r="200" className={s.rim} />{P.slice(1, n + 1).map((p, k) => <path key={k} d={`M${P[k].map((v) => v.toFixed(1)).join(" ")}L${p.map((v) => v.toFixed(1)).join(" ")}`} pathLength={1} className={s.ray} data-last={k === 11 || undefined} />)}{P.slice(0, n + 1).map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={k === 0 || k === 12 ? 8 : 4.5} className={k === 12 ? s.end : s.dot} />)}{n === 12 ? <path d={`M${xy(0, 222).join(" ")}A222 222 0 0 1 ${xy(COMMA, 222).join(" ")}`} className={s.gap} /> : null}</svg><button type="button" className={`${ui.button} ${ui.main}`} onClick={go}>Hear the twelve steps</button></div>
  );
}

const curve = Array.from({ length: 441 }, (_, i) => { const x = 1 + i * 0.0025; return [x, roughness(x)] as const; }), TOP = Math.max(...curve.map((c) => c[1]));
const PURE: [number, string, string][] = [[6 / 5, "6:5", "minor third"], [5 / 4, "5:4", "major third"], [4 / 3, "4:3", "fourth"], [3 / 2, "3:2", "fifth"], [5 / 3, "5:3", "major sixth"], [2, "2:1", "octave"]];
/** Two tones. One stays, one moves. */
export function Rough() {
  const [x, setX] = useState(1.47), [on, setOn] = useState(false), osc = useRef<OscillatorNode | null>(null), stop = useRef<() => void>(() => {}), X = (r: number) => ((r - 1) / 1.1) * 640, Y = (v: number) => 205 - (v / TOP) * 185, near = PURE.find((p) => Math.abs(cents(x / p[0])) < 3), beat = PURE.find((p) => Math.abs(cents(x / p[0])) < 30);
  useEffect(() => { osc.current?.frequency.setTargetAtTime(LOW * x, audio().currentTime, 0.02); }, [x]); useEffect(() => () => stop.current(), []);
  const toggle = () => { if (on) { stop.current(); setOn(false); return; } const c = audio(), w = wave(c), g = c.createGain(); g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(0.13, c.currentTime + 0.06); g.connect(out!); const make = (f: number) => { const o = c.createOscillator(); o.setPeriodicWave(w); o.frequency.value = f; o.connect(g); o.start(); return o; }, a = make(LOW), b = make(LOW * x); osc.current = b; stop.current = () => { g.gain.setTargetAtTime(0, c.currentTime, 0.03); a.stop(c.currentTime + 0.2); b.stop(c.currentTime + 0.2); osc.current = null; stop.current = () => {}; }; setOn(true); };
  return (
    <Fig controls={<><button type="button" className={`${ui.button} ${ui.main}`} aria-pressed={on} onClick={toggle}>{on ? "Stop the tones" : "Start the tones"}</button><Range label="Upper tone" show={near ? `${near[1]}, ${near[2]}` : `${x.toFixed(3)} times the lower`} value={x} min={1} max={2.1} step={0.001} set={setX} /><Choice label="Pure intervals" value={near?.[1] ?? null} set={(k) => setX(PURE.find((p) => p[1] === k)![0])} of={PURE.map((p) => [p[1], p[1]] as const)} /></>} caption={beat && !near ? "You are close to a valley. Listen for the slow waves: that is how a tuner hears that a string is almost right." : "The curve is computed from the six partials of each tone, with a model by Plomp and Levelt. High means rough. Nobody told the model about 3:2."}>
      <svg viewBox="-4 0 652 266" className={s.plot} role="img" aria-label="Roughness of two tones. The valleys are at simple ratios.">{PURE.map((p) => <g key={p[1]}><path d={`M${X(p[0])} 12V205`} className={s.guide} /><text x={X(p[0])} y={p[1] === "5:4" ? 260 : 232} textAnchor={p[0] === 2 ? "end" : "middle"}>{p[1]}</text></g>)}<path d={curve.map((c, i) => `${i ? "L" : "M"}${X(c[0]).toFixed(1)} ${Y(c[1]).toFixed(1)}`).join("")} className={s.curve} /><circle cx={X(x)} cy={Y(roughness(x))} r="9" className={s.end} /></svg>
    </Fig>
  );
}

const KNOWN = { wolf: shared(1), mean: meantone, werck: werckmeister, equal: shared(12) };
const tone = (e: number) => { const k = Math.min(1, Math.abs(e) / 24); return `color-mix(in oklab, #d9b45b ${Math.round((1 - k) * 100)}%, #d2452f)`; };
/** Who pays for the comma? */
export function Debt() {
  const [k, setK] = useState(1), [kind, setKind] = useState<keyof typeof KNOWN | null>("wolf"), [last, setLast] = useState<number | null>(null), d: Debts = kind ? KNOWN[kind] : shared(k), p = pitches(d), t = thirds(d), worst = d.indexOf(d.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a)));
  const chord = (i: number) => { setLast(i); const root = p[i] > 700 ? p[i] - 1200 : p[i], up = (j: number) => root + (((p[(i + j) % 12] - p[i]) % 1200) + 1200) % 1200; play([hz(root), hz(up(4)), hz(up(1))], 2.6); };
  const fifth = (i: number) => { setLast(null); play([hz(p[i] - 1200), hz(p[i] - 1200 + FIFTH + d[i])], 3.2); };
  return (
    <Fig wide controls={<><Choice label="Known tunings" value={kind} set={(q) => { setKind(q); setLast(null); if (q === "wolf") setK(1); if (q === "equal") setK(12); }} of={[["wolf", "One wolf"], ["mean", "Meantone"], ["werck", "Werckmeister III"], ["equal", "Equal"]]} /><Range label="Fifths that share the debt" show={kind === "mean" || kind === "werck" ? "its own rule" : String(k)} value={k} min={1} max={12} step={1} set={(v) => { setK(v); setKind(v === 1 ? "wolf" : v === 12 ? "equal" : null); setLast(null); }} /></>} caption={<>Numbers are cents, hundredths of a piano key. The twelve bars always add up to {signed(d.reduce((a, b) => a + b, 0), 2)}. The twelve thirds are, on average, always {(t.reduce((a, b) => a + b, 0) / 12).toFixed(2)} too wide.</>}>
      <div className={s.debt}>
        <div className={s.wheel}><svg viewBox="-200 -200 400 400" aria-hidden><circle r="104" className={s.rim} />{d.map((v, i) => { const a = i * 100 - 300, m = a + 50, r = 104 + v * 1.7, [x1, y1] = xy(a + 9, 104), [x2, y2] = xy(a + 91, 104), [cx, cy] = xy(m, r * 1.06); return <path key={i} d={`M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`} className={s.arc} style={{ stroke: tone(v * 1.4) }} />; })}</svg>{NOTES.map((name, i) => { const [x, y] = xy(i * 100 - 300, 40); return <button key={name} type="button" aria-pressed={last === i} aria-label={`Play ${name} major. Its third is ${signed(t[i])} cents from pure.`} style={{ left: `${50 + x}%`, top: `${50 + y}%`, borderColor: tone(t[i]) }} onClick={() => chord(i)}><b>{name}</b><small>{signed(t[i])}</small></button>; })}<p>{last === null ? "Tap a note to hear its major chord" : `${NOTES[last]} major. The third is ${signed(t[last])}.`}</p></div>
        <div><ol className={s.bars}>{d.map((v, i) => <li key={i}><button type="button" onClick={() => fifth(i)} aria-label={`Play the fifth ${NOTES[i]} to ${NOTES[(i + 1) % 12]}, ${signed(v)} cents`}><span>{NOTES[i]} {NOTES[(i + 1) % 12]}</span><i><em style={{ width: `${(Math.abs(v) / 36) * 50}%`, [v < 0 ? "right" : "left"]: "50%", background: tone(v * 1.4) }} /></i><b>{signed(v)}</b></button></li>)}</ol><p className={s.hint}>Tap a bar to hear the fifth. The one that pays most is {NOTES[worst]} {NOTES[(worst + 1) % 12]}.</p></div>
      </div>
    </Fig>
  );
}

/** How well does an octave of n equal steps fit? */
export function Steps() {
  const [n, setN] = useState(12), f = nearest(n, FIFTH), t = nearest(n, THIRD), W = 640, X = (i: number) => 14 + ((i - 5) / 50) * (W - 30), Y = (e: number) => 170 - Math.min(1, Math.abs(e) / 40) * 155;
  return (
    <Fig controls={<><Range label="Equal steps in one octave" show={String(n)} value={n} min={5} max={55} step={1} set={setN} /><Choice label="Numbers" value={String(n)} set={(k) => setN(+k)} of={["7", "12", "19", "31", "41", "53"].map((k) => [k, k] as const)} /><button type="button" className={ui.button} onClick={() => play([hz(0), hz(THIRD + t.error), hz(FIFTH + f.error)], 3)}>Hear the chord</button></>} caption={<>With {n} steps, the best fifth has {f.k} of them and is off by {signed(f.error, 2)} cents. The best major third has {t.k} and is off by {signed(t.error, 2)}. Short bars are good. Errors above 40 cents are cut.</>}>
      <svg viewBox={`0 0 ${W} 212`} className={s.plot} role="img" aria-label="Error of the best fifth and the best major third for 5 to 55 equal steps"><path d={`M0 170H${W}`} className={s.guide} />{Array.from({ length: 51 }, (_, i) => i + 5).map((i) => <g key={i} opacity={i === n ? 1 : 0.42} onClick={() => setN(i)}><rect x={X(i) - 6} y="0" width="12" height="178" fill="transparent" /><path d={`M${X(i) - 2.6} 170V${Y(nearest(i, FIFTH).error) - 0.8}`} className={s.fifth} /><path d={`M${X(i) + 2.6} 170V${Y(nearest(i, THIRD).error) - 0.8}`} className={s.third} /></g>)}<text x={X(n)} y="204" textAnchor="middle">{n}</text></svg>
      <p className={s.key}><span data-k="5">fifth</span><span data-k="3">major third</span></p>
    </Fig>
  );
}
