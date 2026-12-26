"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { bend, bendIG, bendSlope, gradient, integrated, salmon, score, shapley, untrained, type V } from "@/lib/xai/demos";
import styles from "./xai.module.css";

const num = (v: number, d = 2) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace("-", "−");
function Range({ label, value, min, max, step = 0.01, show, set }: { label: string; value: number; min: number; max: number; step?: number; show?: string; set: (v: number) => void }) {
  return <label className={styles.range}><span>{label}<output>{show ?? num(value)}</output></span><input type="range" min={min} max={max} step={step} value={value} aria-valuetext={show} onChange={(e) => set(+e.target.value)} /></label>;
}
function Figure({ children, controls, caption }: { children: ReactNode; controls: ReactNode; caption: ReactNode }) {
  return <figure className={styles.figure}><div className={styles.view}>{children}</div><div className={styles.controls}>{controls}</div><figcaption>{caption}</figcaption></figure>;
}

/** One model, one person, three explanations. */
export function Disagree() {
  const [x, setX] = useState(2), [s, setS] = useState(0.8), [b, setB] = useState(0);
  const at: V = [x, s], base: V = [b, 0], rows: [string, V][] = [["Gradient", gradient(at)], ["Integrated gradients", integrated(at, base, 1200)], ["Shapley values", shapley(at, base)]], top = Math.max(1, ...rows.flatMap((r) => r[1].map(Math.abs)));
  return (
    <Figure
      controls={<><Range label="Income" value={x} min={0.2} max={3} set={setX} /><Range label="Savings" value={s} min={0} max={2} set={setS} /><Range label="Income of the reference person" value={b} min={0} max={3} set={setB} /></>}
      caption={<>The model is min(<i>income</i>, 1) · (1 + <i>savings</i>), and its score here is {num(score(x, s))}. The reference person has no savings. Everything is computed in your browser.</>}
    >
      <table className={styles.bars}>
        <thead><tr><th scope="col">Method</th><th scope="col">Income</th><th scope="col">Savings</th><th scope="col">What matters most?</th></tr></thead>
        <tbody>{rows.map(([name, v]) => { const d = Math.abs(v[0]) - Math.abs(v[1]); return <tr key={name}><th scope="row">{name}</th>{v.map((q, i) => <td key={i}><span className={styles.bar}><i style={{ width: `${(Math.abs(q) / top) * 50}%`, [q < 0 ? "right" : "left"]: "50%" }} data-neg={q < 0 ? "" : undefined} /></span><b>{num(q)}</b></td>)}<td>{Math.abs(d) < 0.005 ? "a tie" : d > 0 ? "income" : "savings"}</td></tr>; })}</tbody>
      </table>
    </Figure>
  );
}

/** Different functions, the same attribution. */
export function SameNumber() {
  const [k, setK] = useState(0.5), sl = bendSlope(1, k), ig = useMemo(() => bendIG(k), [k]), W = 560, H = 300, X = (t: number) => 50 + t * 400, Y = (v: number) => 235 - v * 150;
  const path = (q: number) => Array.from({ length: 121 }, (_, i) => `${i ? "L" : "M"}${X(i / 120).toFixed(1)} ${Y(bend(i / 120, q)).toFixed(1)}`).join("");
  const n = Math.hypot(1, (sl * 150) / 400), dx = 0.17 / n;
  return (
    <Figure controls={<Range label="Shape of the model" value={k} min={-0.7} max={1.1} set={setK} show={k < -0.05 ? "bent down" : k > 0.05 ? "bent up" : "straight"} />} caption={<>All these models give 0 at the reference input and 1 at the input that we explain. For one feature, integrated gradients and Shapley values are always the difference of these two numbers.</>}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`The attribution is ${num(ig)}. The slope at the input is ${num(sl)}.`} className={styles.plot}>
        <path d={`M${X(0)} ${Y(0)}H${X(1.12)}M${X(0)} ${Y(0)}V${Y(1.35)}`} className={styles.axis} />
        {[-0.6, -0.3, 0, 0.3, 0.6, 0.9].map((q) => <path key={q} d={path(q)} className={styles.ghost} />)}
        <path d={path(k)} className={styles.line} /><path d={`M${X(1 - dx)} ${Y(1 - dx * sl)}L${X(1 + dx)} ${Y(1 + dx * sl)}`} className={styles.tangent} />
        <circle cx={X(0)} cy={Y(0)} r="5" className={styles.dot} /><circle cx={X(1)} cy={Y(1)} r="6" className={styles.dot} />
        <text x={X(0)} y={Y(0) + 24} textAnchor="middle">reference</text><text x={X(1)} y={Y(0) + 24} textAnchor="middle">our input</text>
      </svg>
      <dl className={styles.read}><div><dt>Attribution</dt><dd>{num(ig)}</dd></div><div><dt>If the feature grows a little, the output</dt><dd data-warn={sl < 0 ? "" : undefined}>{Math.abs(sl) < 0.05 ? "stays" : sl > 0 ? "goes up" : "goes down"}</dd></div></dl>
    </Figure>
  );
}

const SIZE = 72;
/** A cup on a table, as a grey image. */
function picture() {
  const c = document.createElement("canvas"); c.width = c.height = SIZE; const g = c.getContext("2d", { willReadFrequently: true })!; g.fillStyle = "#222"; g.fillRect(0, 0, SIZE, SIZE); g.fillStyle = "#4a4a4a"; g.fillRect(0, 54, SIZE, 18);
  g.strokeStyle = "#d8d8d8"; g.lineWidth = 5; g.beginPath(); g.arc(49, 36, 9, -1.4, 1.5); g.stroke(); const G = g.createLinearGradient(16, 0, 50, 0); G.addColorStop(0, "#999"); G.addColorStop(0.4, "#fff"); G.addColorStop(1, "#8a8a8a"); g.fillStyle = G; g.beginPath(); g.moveTo(16, 22); g.lineTo(50, 22); g.lineTo(46, 57); g.quadraticCurveTo(33, 62, 20, 57); g.fill(); g.fillStyle = "#555"; g.beginPath(); g.ellipse(33, 22, 17, 5, 0, 0, 7); g.fill();
  const d = g.getImageData(0, 0, SIZE, SIZE).data; return { canvas: c, img: Float32Array.from({ length: SIZE * SIZE }, (_, i) => d[i * 4] / 255) };
}
/** A network that has seen nothing still draws a cup. */
export function Untrained() {
  const [seed, setSeed] = useState(1), a = useRef<HTMLCanvasElement>(null), b = useRef<HTMLCanvasElement>(null), c = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const p = picture(), r = untrained(p.img, SIZE, seed); a.current!.getContext("2d")!.drawImage(p.canvas, 0, 0);
    for (const [cv, v] of [[b.current!, r.gradient], [c.current!, r.product]] as const) { const m = [...v].sort((q, w) => q - w)[Math.floor(v.length * 0.985)] || 1, g = cv.getContext("2d")!, d = g.createImageData(SIZE, SIZE); v.forEach((q, i) => { const u = Math.min(1, q / m) ** 0.8; d.data.set([20 + 235 * u, 24 + 170 * u ** 1.4, 34 + 60 * u ** 2, 255], i * 4); }); g.putImageData(d, 0, 0); }
  }, [seed]);
  return (
    <Figure controls={<button type="button" className={styles.button} onClick={() => setSeed(seed + 1)}>Draw new random weights</button>} caption={<>One layer of 12 random filters, a ReLU, and a random readout. It was never trained, so it does not know what a cup is. The third picture is the usual product of gradient and input.</>}>
      <div className={styles.trio}>{([[a, "The input"], [b, "Gradient"], [c, "Gradient × input"]] as const).map(([r, t]) => <div key={t}><canvas ref={r} width={SIZE} height={SIZE} role="img" aria-label={t} /><p>{t}</p></div>)}</div>
    </Figure>
  );
}

/** How good is the best of many meaningless neurons? */
export function Salmon() {
  const [e, setE] = useState(2), [seed, setSeed] = useState(7), n = Math.round(10 ** e), best = useMemo(() => salmon(seed, 40, 10000), [seed]), W = 560, H = 270, X = (v: number) => 56 + (v / 4) * 470, Y = (v: number) => 220 - v * 230;
  const d = Array.from({ length: 161 }, (_, i) => { const q = (i / 160) * 4; return `${i ? "L" : "M"}${X(q).toFixed(1)} ${Y(best[Math.min(9999, Math.round(10 ** q) - 1)]).toFixed(1)}`; }).join(""), v = best[n - 1];
  return (
    <Figure controls={<><Range label="Neurons that we search" value={e} min={0} max={4} step={0.02} show={n.toLocaleString("en")} set={setE} /><button type="button" className={styles.button} onClick={() => setSeed(seed + 1)}>New noise</button></>} caption={<>The “neurons” and the “concept” are independent random numbers on 40 inputs. The dashed line is |<i>r</i>| = 0.31, which is significant at the 5% level if you look at one neuron only.</>}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`The best of ${n} random neurons has a correlation of ${num(v)}.`} className={styles.plot}>
        <path d={`M${X(0)} ${Y(0)}H${X(4)}M${X(0)} ${Y(0)}V${Y(0.8)}`} className={styles.axis} /><path d={`M${X(0)} ${Y(0.312)}H${X(4)}`} className={styles.dash} /><path d={d} className={styles.line} />
        {[0, 1, 2, 3, 4].map((q) => <text key={q} x={X(q)} y={Y(0) + 22} textAnchor="middle">{(10 ** q).toLocaleString("en")}</text>)}{[0, 0.4, 0.8].map((q) => <text key={q} x={X(0) - 9} y={Y(q) + 5} textAnchor="end">{q}</text>)}
        <circle cx={X(e)} cy={Y(v)} r="6" className={styles.dot} />
      </svg>
      <dl className={styles.read}><div><dt>Best |r| in the noise</dt><dd data-warn={v > 0.312 ? "" : undefined}>{num(v)}</dd></div></dl>
    </Figure>
  );
}
