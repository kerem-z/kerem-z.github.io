"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { Crystal, DURATION, gammaOf, type Weather } from "@/lib/claude/snow";
import { Choice, Fig } from "./ui";
import ui from "./claude.module.css";
import s from "./snow.module.css";

const POINTS = 25;
type Curve = number[];
const at = (c: Curve): Weather => (t) => { const x = Math.min(1, Math.max(0, t)) * (c.length - 1), i = Math.min(c.length - 2, Math.floor(x)); return c[i] + (c[i + 1] - c[i]) * (x - i); };
const curve = (f: (t: number) => number): Curve => Array.from({ length: POINTS }, (_, i) => f(i / (POINTS - 1)));
/** A smooth random weather. The same seed gives the same weather. */
function wander(seed: number): Curve { let v = (seed * 7919) % 2147483647; const a = Array.from({ length: 7 }, () => (v = (v * 16807) % 2147483647) / 2147483647); return curve((t) => { const x = t * 6, i = Math.min(5, Math.floor(x)), u = x - i; return a[i] + (a[i + 1] - a[i]) * u * u * (3 - 2 * u); }); }
const DRY = curve(() => 0.1), WET = curve(() => 0.95), DRY_WET = curve((t) => (t < 0.4 ? 0.05 : 0.95)), WET_DRY = curve((t) => (t < 0.4 ? 0.95 : 0.05)), RESTLESS = curve((t) => 0.5 + 0.5 * Math.sin(t * 28));

/** Ice as a small landscape that is lit from the upper left. Thin ice is blue, thick ice is white. */
function paint(cv: HTMLCanvasElement, c: Crystal, sheet: HTMLCanvasElement) {
  const { N, R, s: v, cells } = c; sheet.width = sheet.height = N; const g = sheet.getContext("2d")!, img = g.createImageData(N, N), d = img.data, h = (i: number) => (v[i] >= 1 ? Math.log(v[i]) + 0.5 : 0);
  for (const i of cells) {
    const p = i * 4;
    if (v[i] >= 1) { const x = h(i + 1) - h(i - 1), y = h(i + N) - h(i - N), light = Math.max(-0.35, Math.min(0.4, (-x - y * 1.2) * 0.42)), k = Math.max(0, Math.min(1, 0.42 + 0.2 * Math.min(2, h(i) - 0.5) + light)); d[p] = 62 + 190 * k; d[p + 1] = 104 + 148 * k; d[p + 2] = 168 + 87 * k; d[p + 3] = 255; }
    else { const q = (i % N) - R, r = Math.floor(i / N) - R, far = Math.sqrt(q * q + q * r + r * r) / (R * 0.86); d[p] = 150; d[p + 1] = 190; d[p + 2] = 240; d[p + 3] = Math.max(0, 1 - far) * v[i] * 90; }
  }
  g.putImageData(img, 0, 0);
  const size = Math.round(cv.clientWidth * Math.min(2, devicePixelRatio || 1)); if (cv.width !== size) cv.width = cv.height = size; const o = cv.getContext("2d")!, k = size / (2 * R * 0.95);
  o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, size, size); o.imageSmoothingQuality = "high"; o.setTransform(k, 0, k / 2, (k * Math.sqrt(3)) / 2, size / 2, size / 2); o.drawImage(sheet, -R - 0.5, -R - 0.5);
}

/** Grows a crystal while the canvas is on the screen. */
function useGrowth(ref: RefObject<HTMLCanvasElement | null>, weather: Curve[] | null, turn: number, tick?: (t: number, c: Crystal, done: boolean) => void, speed = 5) {
  const told = useRef(tick); useEffect(() => { told.current = tick; }, [tick]);
  useEffect(() => {
    const cv = ref.current; if (!cv || !weather) return; const c = new Crystal(100), sheet = document.createElement("canvas"), w = weather.map(at), g = new Float64Array(6), still = matchMedia("(prefers-reduced-motion: reduce)").matches; let raf = 0, seen = false, done = false;
    const frame = () => { raf = 0; const start = performance.now(); for (let n = 0; n < (still ? 40 : speed) && performance.now() - start < 12 && !done; n++) { const t = c.steps / DURATION; for (let a = 0; a < 6; a++) g[a] = gammaOf(w[a % w.length](t)); c.step(g); done = c.steps >= DURATION || c.full; } if (!still || done) paint(cv, c, sheet); told.current?.(c.steps / DURATION, c, done); if (seen && !done) raf = requestAnimationFrame(frame); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf && !done) raf = requestAnimationFrame(frame); }); io.observe(cv);
    const ro = new ResizeObserver(() => { if (c.steps) paint(cv, c, sheet); }); ro.observe(cv);
    return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); };
  }, [ref, weather, turn, speed]);
}
const line = (c: Curve, W: number, H: number) => c.map((v, i) => `${i ? "L" : "M"}${((i / (c.length - 1)) * W).toFixed(1)} ${(H - 5 - v * (H - 10)).toFixed(1)}`).join("");

/** A new crystal above the title. */
export function SnowHero() {
  const cv = useRef<HTMLCanvasElement>(null), [n, setN] = useState(33), [w, setW] = useState(() => [wander(33)]), [done, setDone] = useState(false);
  useGrowth(cv, w, n, (_, __, d) => setDone(d), 3);
  return <div className={s.hero}><canvas ref={cv} role="img" aria-label="A snow crystal that grows" /><button type="button" className={ui.button} disabled={!done} onClick={() => { const k = n + 11; setDone(false); setN(k); setW([wander(k)]); }}>{done ? "Another one" : "It grows"}</button></div>;
}

/** The reader draws the weather, the crystal keeps it. */
export function DrawWeather() {
  const [c, setC] = useState<Curve>(WET_DRY), [weather, setWeather] = useState([WET_DRY]), [turn, setTurn] = useState(0), [name, setName] = useState<string | null>("wd"), cv = useRef<HTMLCanvasElement>(null), now = useRef<SVGLineElement>(null), down = useRef<{ i: number; v: number } | null>(null), box = useRef<SVGSVGElement>(null);
  useGrowth(cv, weather, turn, useCallback((t: number) => { now.current?.setAttribute("transform", `translate(${Math.min(1, t) * 600} 0)`); }, []));
  const go = (k: string, to: Curve) => { setName(k); setC(to); setWeather([to]); setTurn((n) => n + 1); };
  const put = (e: PointerEvent) => { const r = box.current!.getBoundingClientRect(), i = Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (POINTS - 1)), v = Math.min(1, Math.max(0, 1 - (e.clientY - r.top) / r.height)), last = down.current ?? { i, v }; down.current = { i, v }; setName(null); setC((old) => { const a = [...old], from = Math.min(i, last.i), to = Math.max(i, last.i); for (let k = from; k <= to; k++) a[k] = i === last.i ? v : last.v + ((v - last.v) * (k - last.i)) / (i - last.i); return a; }); };
  const kinds = { dry: DRY, wet: WET, dw: DRY_WET, wd: WET_DRY, rest: RESTLESS };
  return (
    <Fig controls={<Choice label="Weather" value={name as keyof typeof kinds | null} set={(k) => go(k, kinds[k])} of={[["dry", "Always dry"], ["wet", "Always wet"], ["dw", "First dry"], ["wd", "First wet"], ["rest", "Restless"]]} />} caption="Draw your own line with a finger or the mouse. When you let go, a new crystal starts in this weather.">
      <div className={s.lab}>
        <canvas ref={cv} role="img" aria-label="The crystal that grew in this weather" />
        <div className={s.pad}><span>wet</span><svg ref={box} viewBox="0 0 600 220" preserveAspectRatio="none" role="img" aria-label="The weather: how wet the air was, from the first moment to the last" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); put(e); }} onPointerMove={(e) => down.current && put(e)} onPointerUp={() => { down.current = null; setWeather([c]); setTurn((n) => n + 1); }} onPointerCancel={() => { down.current = null; }}><path d={`${line(c, 600, 220)}V220H0Z`} className={s.area} /><path d={line(c, 600, 220)} className={s.line} /><line ref={now} y2="220" className={s.now} /></svg><span>dry</span></div>
      </div>
    </Fig>
  );
}

const SIX = [11, 22, 33, 44, 55, 66].map(wander), ONE = [wander(33)];
/** The same arms, with one sky or with six. */
export function Witnesses() {
  const [sky, setSky] = useState<"one" | "six">("one"), [like, setLike] = useState<number | null>(null), cv = useRef<HTMLCanvasElement>(null), w = sky === "one" ? ONE : SIX;
  useGrowth(cv, w, 0, (_, c, d) => setLike(d ? c.likeness() : null));
  return (
    <Fig controls={<Choice label="Sky" value={sky} set={(k) => { setLike(null); setSky(k); }} of={[["one", "One sky for all"], ["six", "Every arm has its own sky"]]} />} caption="Agreement: of all places where at least one of two neighboring arms has ice, the part where both have it. It is measured on this crystal when it is ready.">
      <div className={s.lab}><canvas ref={cv} role="img" aria-label="A crystal with six arms" /><div className={s.six}><div>{(sky === "one" ? Array(6).fill(ONE[0]) : SIX).map((c: Curve, i) => <svg key={i} viewBox="0 0 120 44" aria-hidden><path d={line(c, 120, 44)} className={s.line} /></svg>)}</div><p><b>{like === null ? "…" : `${Math.round(like * 100)}%`}</b> agreement between neighbors</p></div></div>
    </Fig>
  );
}

const ROUNDS: { of: [Curve, Curve, Curve]; right: number; why: string }[] = [
  { of: [DRY_WET, WET_DRY, DRY], right: 1, why: "The solid star in the middle grew first, so the air was wet at the start. The thin twigs came later, in dry air." },
  { of: [RESTLESS, DRY, WET], right: 0, why: "The holes and the thick parts change places from the middle to the tips. Steady air cannot do this." },
  { of: [WET, WET_DRY, DRY_WET], right: 2, why: "Thin twigs were there first, and then wet air filled the space around them. Constant wet air makes a plate with almost no gaps." },
];
/** Reading a letter: which weather was it? */
export function ReadIt() {
  const [n, setN] = useState(0), [pick, setPick] = useState<number | null>(null), [good, setGood] = useState(0), cv = useRef<HTMLCanvasElement>(null), r = ROUNDS[n], [w, setW] = useState([ROUNDS[0].of[ROUNDS[0].right]]);
  useGrowth(cv, w, n, undefined, 12);
  const next = () => { const k = (n + 1) % ROUNDS.length; if (!k) setGood(0); setN(k); setPick(null); setW([ROUNDS[k].of[ROUNDS[k].right]]); };
  return (
    <Fig caption={pick === null ? "Read from the middle to the tips. The middle is the oldest part." : <>{pick === r.right ? "Yes. " : "No, it was the marked one. "}{r.why}</>} controls={pick === null ? null : <><button type="button" className={`${ui.button} ${ui.main}`} onClick={next}>{n + 1 < ROUNDS.length ? "Next crystal" : "Start again"}</button><span>{good} of {n + 1} read correctly</span></>}>
      <div className={s.lab}><canvas ref={cv} role="img" aria-label="A crystal with unknown weather" /><div className={s.cards} role="group" aria-label="Which weather made this crystal?">{r.of.map((c, i) => <button key={`${n}${i}`} type="button" disabled={pick !== null} data-right={pick !== null && i === r.right ? "" : undefined} data-wrong={pick === i && i !== r.right ? "" : undefined} aria-label={`Weather ${i + 1}`} onClick={() => { setPick(i); if (i === r.right) setGood(good + 1); }}><svg viewBox="0 0 300 70" preserveAspectRatio="none" aria-hidden><path d={`${line(c, 300, 70)}V70H0Z`} className={s.area} /><path d={line(c, 300, 70)} className={s.line} /></svg></button>)}</div></div>
    </Fig>
  );
}

/** Your way through this page, as weather. Nothing leaves the browser. */
export function YourCrystal() {
  const log = useRef<number[]>([]), [w, setW] = useState<Curve[] | null>(null), [turn, setTurn] = useState(0), [done, setDone] = useState(false), cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => { let y = scrollY; const id = setInterval(() => { const v = Math.abs(scrollY - y); y = scrollY; const a = log.current; if (v > 0 || (a.length && a[a.length - 1] > 0)) a.push(v); if (a.length > 6000) a.splice(0, 1000); }, 150); return () => clearInterval(id); }, []);
  useGrowth(cv, w, turn, (_, __, d) => setDone(d));
  const start = () => { const a = log.current.length > 3 ? log.current : [0, 1, 0, 1], m = [...a].sort((x, y) => x - y)[Math.floor(a.length * 0.9)] || 1; setDone(false); setW([curve((t) => { const p = t * (a.length - 1), from = Math.max(0, Math.floor(p - a.length / 50)), part = a.slice(from, Math.max(from + 1, Math.ceil(p + a.length / 50))); return Math.min(1, part.reduce((x, y) => x + y, 0) / part.length / m); })]); setTurn((n) => n + 1); };
  const save = () => { const a = document.createElement("a"), o = document.createElement("canvas"), c = cv.current!; o.width = o.height = c.width; const g = o.getContext("2d")!; g.fillStyle = "#0a1526"; g.fillRect(0, 0, o.width, o.width); g.drawImage(c, 0, 0); a.download = "my-snow-crystal.png"; a.href = o.toDataURL("image/png"); a.click(); };
  return (
    <Fig controls={<><button type="button" className={`${ui.button} ${ui.main}`} onClick={start}>{w ? "Grow it again" : "Grow my crystal"}</button>{w && done ? <button type="button" className={ui.button} onClick={save}>Save the picture</button> : null}</>} caption="The line is the speed of your scrolling, from the top of the page to here. It stays in your browser.">
      <div className={s.lab}><canvas ref={cv} role="img" aria-label={w ? "Your crystal" : "An empty night sky"} /><div className={s.pad}><span>fast</span><svg viewBox="0 0 600 220" preserveAspectRatio="none" aria-hidden>{w ? <><path d={`${line(w[0], 600, 220)}V220H0Z`} className={s.area} /><path d={line(w[0], 600, 220)} className={s.line} /></> : null}</svg><span>still</span></div></div>
    </Fig>
  );
}
