"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { DOUBLE, drawdown, holds, layers, nameDraft, PLAIN, SATIN, TWILL, type Pattern } from "@/lib/claude/weave";
import { Choice, Fig } from "./ui";
import ui from "./claude.module.css";
import s from "./loom.module.css";

const LINEN = "#f0e6d0", MADDER = "#a8322a", INDIGO = "#24406b", WELD = "#c9962c";
const dpr = () => Math.min(2, devicePixelRatio || 1);
/** One crossing as a small picture: the upper thread is round, and it goes down at its two ends. */
function tile(px: number, color: string, upright: boolean) {
  const c = document.createElement("canvas"); c.width = c.height = px; const g = c.getContext("2d")!; g.fillStyle = color; g.fillRect(0, 0, px, px);
  const side = upright ? g.createLinearGradient(0, 0, px, 0) : g.createLinearGradient(0, 0, 0, px); side.addColorStop(0, "rgba(20,8,0,.42)"); side.addColorStop(0.28, "rgba(255,255,255,.12)"); side.addColorStop(0.55, "rgba(255,255,255,.05)"); side.addColorStop(1, "rgba(20,8,0,.5)"); g.fillStyle = side; g.fillRect(0, 0, px, px); return c;
}
function weave(cv: HTMLCanvasElement, p: Pattern, cell: number, warp: string, weft: string, rows = p.length) {
  const d = dpr(), px = Math.max(2, Math.round(cell * d)), W = p[0].length * px, H = p.length * px; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const g = cv.getContext("2d")!, a = tile(px, warp, true), b = tile(px, weft, false); g.clearRect(0, 0, W, H);
  for (let y = 0; y < p.length; y++) for (let x = 0; x < p[0].length; x++) { if (y < p.length - rows) g.globalAlpha = 0.5; else g.globalAlpha = 1; g.drawImage(y < p.length - rows || p[y][x] ? a : b, x * px, y * px); }
}

/** The title is a damask: the same two threads everywhere, but in the letters the weft is on top, and around them the warp. */
export function WovenTitle({ lines, narrow }: { lines: string[]; narrow: string[] }) {
  const box = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), [facts, setFacts] = useState("");
  useEffect(() => {
    let raf = 0, last = 0;
    const run = () => {
      const w = box.current!.clientWidth; if (w === last) return; last = w; cancelAnimationFrame(raf); const small = w < 640, rows = small ? narrow : lines, cell = small ? w / 112 : Math.max(3.4, w / 300), cols = Math.floor(w / cell), size = small ? 42 : 60, H = rows.length * Math.round(size * 0.82) + 12, t = document.createElement("canvas"); t.width = cols; t.height = H;
      const g = t.getContext("2d", { willReadFrequently: true })!; g.fillStyle = "#fff"; g.textBaseline = "alphabetic"; let f = size; const font = () => { g.font = `700 ${f}px ${getComputedStyle(box.current!).getPropertyValue("--display")}, serif`; }; font(); while (Math.max(...rows.map((r) => g.measureText(r).width)) > cols - 6) { f--; font(); } rows.forEach((r, i) => g.fillText(r, 3, 6 + (i + 1) * Math.round(size * 0.82) - size * 0.12));
      const ink = g.getImageData(0, 0, cols, H).data, p: Pattern = Array.from({ length: H }, (_, y) => Array.from({ length: cols }, (_, x) => { const letter = ink[(y * cols + x) * 4 + 3] > 120, tie = (x * 3 + y) % 8 === 0; return letter ? tie : !tie; }));
      cv.current!.style.width = `${cols * cell}px`; setFacts(`The title above has ${cols} warp threads and ${H} weft threads, so ${(cols * H).toLocaleString("en-US")} crossings. I tested it, and ${holds(p) ? "it holds" : "it falls apart"}.`);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return weave(cv.current!, p, cell, LINEN, MADDER); const t0 = performance.now(); let shown = -1; const step = (n: number) => { const k = Math.min(H, Math.floor(((n - t0) / 2200) * H)); if (k !== shown) weave(cv.current!, p, cell, LINEN, MADDER, (shown = k)); if (k < H) raf = requestAnimationFrame(step); }; raf = requestAnimationFrame(step);
    };
    document.fonts.ready.then(run); const ro = new ResizeObserver(() => { if (last) run(); }); ro.observe(box.current!); return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, [lines, narrow]);
  return <div ref={box} className={s.title}><canvas ref={cv} aria-hidden /><p>{facts || "\u00a0"}</p></div>;
}

const TIES = { twill: [[1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 1], [1, 0, 0, 1]], plain: [[1, 0, 1, 0], [0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 0, 1]], broken: [[1, 0, 0, 0], [0, 0, 1, 0], [0, 1, 0, 0], [0, 0, 0, 1]] };
const bools = (a: number[][]) => a.map((r) => r.map(Boolean));
/** A loom with four shafts. The word decides the order of the threads. */
export function NameCloth() {
  const [name, setName] = useState("Penelope"), [tie, setTie] = useState(() => bools(TIES.twill)), cv = useRef<HTMLCanvasElement>(null), draft = nameDraft(name), T = 48, mirror = [...draft, ...draft.slice(1, -1).reverse()], thread = Array.from({ length: T }, (_, i) => (mirror.length ? mirror[i % mirror.length] : i % 4)), p = drawdown(thread, tie, thread), ok = holds(p);
  useEffect(() => { const c = cv.current!, d = () => weave(c, p, c.clientWidth / T, LINEN, INDIGO); d(); const ro = new ResizeObserver(d); ro.observe(c); return () => ro.disconnect(); });
  return (
    <Fig caption={<>The word, forwards and backwards, sets the order of the threads in both directions. The small grid says which shafts go up together. {ok ? "This piece holds." : <b>This piece falls apart. Some threads are never tied to the rest.</b>}</>}>
      <div className={s.loom}>
        <canvas ref={cv} role="img" aria-label={`A cloth woven from the word ${name}`} />
        <div className={s.draft}>
          <label>Your word<input value={name} maxLength={24} autoComplete="off" spellCheck={false} onChange={(e) => setName(e.target.value)} /></label>
          <p className={s.code}>{draft.length ? draft.map((x) => x + 1).join(" ") : "No letters, so 1 2 3 4"}</p>
          <div className={s.tie} role="group" aria-label="Tie-up">{tie.map((r, y) => r.map((v, x) => <button key={`${y}${x}`} type="button" aria-pressed={v} aria-label={`Treadle ${y + 1}, shaft ${x + 1}`} onClick={() => setTie(tie.map((q, j) => q.map((u, i) => (i === x && j === y ? !u : u))))} />))}</div>
          <Choice label="Tie-ups" value={(Object.keys(TIES) as (keyof typeof TIES)[]).find((k) => JSON.stringify(bools(TIES[k])) === JSON.stringify(tie)) ?? null} set={(k) => setTie(bools(TIES[k]))} of={[["twill", "Twill"], ["plain", "Plain"], ["broken", "Satin-like"]]} />
        </div>
      </div>
    </Fig>
  );
}

/** Threads in space. Every layer of the cloth is lifted by its number. */
function drawLift(cv: HTMLCanvasElement, p: Pattern, parts: number[][], lift: number) {
  const d = dpr(), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } const g = cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
  const m = p[0].length, M = m * 2, u = w / (M * 1.42), layer = new Map(parts.flatMap((c, i) => c.map((t) => [t, i] as const))), of = (up: boolean, i: number) => layer.get(up ? i % m : m + (i % m))!, gap = Math.min(h * 0.3, (h * 0.42) / Math.max(1, parts.length - 1));
  const colors = [[LINEN, MADDER], [WELD, INDIGO], [LINEN, INDIGO], [WELD, MADDER]];
  for (let k = 0; k < parts.length; k++) {
    g.setTransform(d * u * 0.95, d * u * 0.2, -d * u * 0.42, d * u * 0.52, d * (M * u * 0.44 + (w - M * u * 1.37) / 2), d * (h * 0.3 + ((parts.length - 1) * gap * lift) / 2 - k * gap * lift)); const [a, b] = colors[parts.length > 1 ? k % 4 : 0];
    const seg = (up: boolean, i: number, from: number, to: number) => { const t = 0.4; g.fillStyle = "rgba(30,14,4,.5)"; if (up) g.fillRect(i + 0.5 - t - 0.05, from, 2 * t + 0.1, to - from); else g.fillRect(from, i + 0.5 - t - 0.05, to - from, 2 * t + 0.1); g.fillStyle = up ? a : b; if (up) g.fillRect(i + 0.5 - t, from, 2 * t, to - from); else g.fillRect(from, i + 0.5 - t, to - from, 2 * t); g.fillStyle = "rgba(255,255,255,.2)"; if (up) g.fillRect(i + 0.32, from, 0.16, to - from); else g.fillRect(from, i + 0.32, to - from, 0.16); };
    for (let y = 0; y < M; y++) if (of(false, y) === k) seg(false, y, 0, M);
    for (let x = 0; x < M; x++) if (of(true, x) === k) seg(true, x, 0, M);
    for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) if (of(true, x) === k && of(false, y) === k && !p[y % m][x % m]) seg(false, y, x - 0.02, x + 1.02);
  }
}
const KINDS = { plain: PLAIN, twill: TWILL, satin: SATIN, trap: DOUBLE };
/** Pull at the cloth. If it is not one piece, the parts come off. */
export function PullTest() {
  const [p, setP] = useState<Pattern>(TWILL), [pull, setPull] = useState(false), cv = useRef<HTMLCanvasElement>(null), at = useRef(0), parts = useMemo(() => layers(p), [p]), one = parts.length === 1, kind = (Object.keys(KINDS) as (keyof typeof KINDS)[]).find((k) => JSON.stringify(KINDS[k]) === JSON.stringify(p)) ?? null;
  useEffect(() => { let raf = 0, t0 = performance.now(); const from = at.current, to = pull ? 1 : 0, still = matchMedia("(prefers-reduced-motion: reduce)").matches, c = cv.current!; const f = (n: number) => { const t = still ? 1 : Math.min(1, (n - t0) / 900), e = 1 - (1 - t) ** 3; at.current = from + (to - from) * e; const tug = one && pull ? Math.sin(t * 9) * (1 - t) * 0.12 : 0; c.style.transform = tug ? `translateY(${-tug * 60}px)` : ""; drawLift(c, p, parts, at.current); if (t < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); const ro = new ResizeObserver(() => drawLift(c, p, parts, at.current)); ro.observe(c); return () => { cancelAnimationFrame(raf); ro.disconnect(); t0 = 0; }; }, [p, parts, pull, one]);
  const verdict = one ? "It holds. Every thread is tied to every other thread." : parts.length === 2 ? "It falls into 2 pieces." : `It falls into ${parts.length} pieces.`;
  return (
    <Fig wide controls={<><Choice label="Pattern" value={kind} set={(k) => { setP(KINDS[k]); setPull(false); }} of={[["plain", "Plain weave"], ["twill", "Twill"], ["satin", "Satin"], ["trap", "The impostor"]]} /><button type="button" className={`${ui.button} ${ui.main}`} onClick={() => setPull(!pull)}>{pull ? "Let go" : "Pull"}</button></>} caption="The grid is the part that repeats. Dark means that the upright thread is on top. Click a square to change the crossing.">
      <div className={s.test}>
        <div className={s.grid} role="group" aria-label="Pattern of 8 by 8 crossings">{p.map((r, y) => r.map((v, x) => <button key={`${y}-${x}`} type="button" aria-pressed={v} aria-label={`Row ${y + 1}, column ${x + 1}`} onClick={() => setP(p.map((q, j) => (j === y ? q.map((u, i) => (i === x ? !u : u)) : q)))} />))}</div>
        <div className={s.pull}><canvas ref={cv} role="img" aria-label={pull ? verdict : "The cloth, lying flat"} /><p aria-live="polite">{pull ? verdict : "Does it hold? Decide first, then pull."}</p></div>
      </div>
    </Fig>
  );
}

/** A letter as a wire that goes through a ring for 1, and past it for 0. */
export function Rope() {
  const [c, setC] = useState("A"), bits = (c.charCodeAt(0) & 127).toString(2).padStart(7, "0"), X = (i: number) => 60 + i * 84; let d = "M0 60"; for (let i = 0; i < 7; i++) { const y = bits[i] === "1" ? 60 : i % 2 ? 128 : -4; d += `C${X(i) - 44} 60 ${X(i) - 40} ${y} ${X(i)} ${y}S${X(i) + 40} 60 ${X(i) + 42} 60`; } d += "H640";
  return (
    <Fig caption={<>The letter {c} in the code of today’s computers is {bits}. The computer of the Apollo spacecraft had its own code for its programs, but the idea of the wire was the same.</>} controls={<label className={s.letter}>Letter<input value={c} maxLength={2} autoComplete="off" onChange={(e) => { const v = e.target.value.slice(-1).toUpperCase(); if (/[A-Z0-9]/.test(v)) setC(v); }} onFocus={(e) => e.target.select()} /></label>}>
      <svg viewBox="0 -24 640 172" className={s.rope} role="img" aria-label={`A wire through seven rings: ${bits}`} style={{ "--n": c.charCodeAt(0) } as CSSProperties}>
        {Array.from(bits, (_, i) => <path key={i} d={`M${X(i)} 32a13 28 0 0 0 0 56`} className={s.ring} />)}<path d={d} className={s.wireBack} /><path d={d} className={s.wire} />{Array.from(bits, (_, i) => <path key={i} d={`M${X(i)} 32a13 28 0 0 1 0 56`} className={s.ring} />)}
      </svg>
    </Fig>
  );
}
