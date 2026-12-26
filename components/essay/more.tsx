"use client";

import { useMemo, useState } from "react";
import fig from "../chinese-room/chinese-room.module.css";
import styles from "./essay.module.css";

/* ---------- the room that has read this page ---------- */
const gen = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export function Parrot({ text }: { text: string }) {
  const [k, setK] = useState(3), [seed, setSeed] = useState(7);
  const out = useMemo(() => {
    const book = new Map<string, string>(); for (let i = 0; i + k < text.length; i++) { const c = text.slice(i, i + k); book.set(c, (book.get(c) ?? "") + text[i + k]); }
    const r = gen(seed * 7919 + k), starts = [...book.keys()].filter((c) => /^[A-Z]/.test(c)); let s = starts[Math.floor(r() * starts.length)]; while (s.length < 420) { const n = book.get(s.slice(-k)); if (!n) break; s += n[Math.floor(r() * n.length)]; }
    let best = ""; for (let i = 0; i < s.length; i++) while (i + best.length < s.length && text.includes(s.slice(i, i + best.length + 1))) best = s.slice(i, i + best.length + 1);
    return { s, pages: book.size, best };
  }, [text, k, seed]);
  const i = out.s.indexOf(out.best);
  return (
    <figure className={fig.figure}>
      <p className={styles.parrot}>{out.s.slice(0, i)}<mark>{out.best}</mark>{out.s.slice(i + out.best.length)}</p>
      <div className={styles.sliders}><label><span>The man looks back at the last</span><b>{k} letters</b><input type="range" min="1" max="14" value={k} onChange={(e) => setK(+e.target.value)} /></label></div>
      <div className={fig.tabs}><button type="button" className={fig.tab} onClick={() => setSeed(seed + 1)}>Another answer</button></div>
      <div className={fig.replyText} aria-live="polite"><p>His book has {out.pages.toLocaleString("en-US")} pages. The marked part is the longest piece that he copied from me, {out.best.length} letters. {k < 4 ? "He makes words that English would accept from a stranger." : k < 8 ? "He now sounds like me on a bad day." : "He is no longer talking. He is quoting."}</p></div>
    </figure>
  );
}

/* ---------- players who read each other’s source ---------- */
// The value of a sentence at world n: □P holds at n when P holds at all m < n. After a few worlds nothing changes, and the last value is the true one.
const BOTS = ["always cooperates", "always defects", "FairBot", "PrudentBot"] as const, WORLDS = 7;
function play() {
  const v = BOTS.map(() => BOTS.map(() => [] as boolean[]));
  for (let n = 0; n < WORLDS; n++) BOTS.forEach((_, a) => BOTS.forEach((_, b) => { const back = v[b][a].slice(0, n).every(Boolean), mean = v[b][1].slice(1, n).every((c) => !c); v[a][b][n] = a === 0 ? true : a === 1 ? false : a === 2 ? back : back && mean; }));
  return v;
}
export function Bots() {
  const v = useMemo(play, []), [a, setA] = useState(2), [b, setB] = useState(2), x = v[a][b], y = v[b][a], X = x[WORLDS - 1], Y = y[WORLDS - 1];
  const say = X && Y ? "Both cooperate, and nobody trusted anybody. Each one had a proof." : !X && !Y ? "Both defect. This is what the textbook expects of adults." : X ? "The first one is exploited. (It has excellent values, and no money.)" : "The first one takes everything. It could prove that this is safe.";
  return (
    <figure className={fig.figure}>
      {[[a, setA, "First"] as const, [b, setB, "Second"] as const].map(([s, set, l]) => <div key={l} className={fig.tabs}><span className={styles.who}>{l}</span>{BOTS.map((n, i) => <button key={n} type="button" className={`${fig.tab} ${i === s ? fig.tabOn : ""}`} aria-pressed={i === s} onClick={() => set(i)}>{n}</button>)}</div>)}
      <table className={styles.grid}><tbody>
        <tr><th scope="row">world</th>{x.map((_, i) => <td key={i}><i>{i}</i></td>)}</tr>
        {[["first", x], ["second", y]].map(([l, q]) => <tr key={l as string}><th scope="row">{l as string}</th>{(q as boolean[]).map((c, i) => <td key={i}><i data-hot={i === WORLDS - 1 || undefined}>{c ? "C" : "D"}</i></td>)}</tr>)}
      </tbody></table>
      <div className={fig.replyText} aria-live="polite"><p>{say}</p></div>
    </figure>
  );
}

/* ---------- can Mary find red in her notes? ---------- */
const HUES = ["red", "orange", "yellow", "green", "blue", "purple"], perms = (n: number): number[][] => (n ? perms(n - 1).flatMap((p) => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)])) : [[]]);
const ALL = perms(6);
export function Circle() {
  const [d, setD] = useState([2, 2, 2, 2, 2, 2]), sum = d.reduce((a, b) => a + b), pos = d.map((_, i) => d.slice(0, i).reduce((a, b) => a + b, 0));
  const { count, orbit } = useMemo(() => { const p = d.map((_, i) => d.slice(0, i).reduce((a, b) => a + b, 0)), t = d.reduce((a, b) => a + b), D = p.map((x) => p.map((y) => { const q = Math.abs(x - y); return Math.min(q, t - q); })); const ok = ALL.filter((s) => s.every((_, i) => s.every((_, j) => D[i][j] === D[s[i]][s[j]]))); return { count: ok.length, orbit: d.map((_, i) => [...new Set(ok.map((s) => s[i]))].sort()) }; }, [d]);
  const at = (u: number, r: number) => { const a = (u / sum) * 2 * Math.PI - Math.PI / 2; return [150 + Math.cos(a) * r, 140 + Math.sin(a) * r]; };
  return (
    <figure className={fig.figure}>
      <div className={styles.row}>
        <svg viewBox="0 0 300 280" role="img" aria-label={`Six hues on a circle with the steps ${d.join(", ")} between them`}>
          <circle cx="150" cy="140" r="84" stroke="var(--ink)" fill="none" />
          {HUES.map((h, i) => { const [x, y] = at(pos[i], 84), [u, v] = at(pos[i], 114), [p, q] = at(pos[i] + d[i] / 2, 64), free = orbit[i].length === 1; return <g key={h}><circle cx={x} cy={y} r="7" fill={free ? "var(--accent)" : "var(--bg)"} stroke="var(--ink)" strokeWidth="1.4" /><text x={u} y={v + 4} textAnchor="middle" fontSize="14" fill="var(--ink)">{h}</text><text x={p} y={q + 4} textAnchor="middle" fontSize="12" fill="var(--ink-muted)">{d[i]}</text></g>; })}
        </svg>
        <div className={styles.steps}>
          <p>Steps that an eye can tell apart:</p>
          {HUES.map((h, i) => <div key={h}><span>{h} to {HUES[(i + 1) % 6]}</span><button type="button" aria-label={`Fewer steps from ${h}`} onClick={() => setD(d.map((v, j) => (j === i ? Math.max(1, v - 1) : v)))}>−</button><b>{d[i]}</b><button type="button" aria-label={`More steps from ${h}`} onClick={() => setD(d.map((v, j) => (j === i ? Math.min(9, v + 1) : v)))}>+</button></div>)}
        </div>
      </div>
      <div className={fig.tabs}><button type="button" className={fig.tab} onClick={() => setD([2, 2, 2, 2, 2, 2])}>All equal</button><button type="button" className={fig.tab} onClick={() => setD([3, 2, 5, 2, 3, 2])}>One mirror left</button><button type="button" className={fig.tab} onClick={() => setD([3, 2, 5, 4, 3, 2])}>No symmetry</button></div>
      <div className={fig.replyText} aria-live="polite"><p>{count === 1 ? "One symmetry, the one that does nothing. Every hue has its own description, so Mary can find red in her notes. (She can find the place. Whether anybody is at home there is the rest of this page.)" : `${count} symmetries. For her notes, “red” could be ${orbit[0].length === 1 ? "only red, but some others are still twins" : orbit[0].map((i) => HUES[i]).join(", or ")}.`}</p></div>
    </figure>
  );
}

/* ---------- two circuits with the same behavior ---------- */
type Net = (a: number, b: number, cut: number) => number;
const c1 = (v: number, i: number, cut: number) => (cut === i ? 0 : v);
const NETS: Net[] = [(a, b, c) => c1(a & (1 - b), 1, c) | c1((1 - a) & b, 2, c), (a, b, c) => c1((1 - a) & b, 1, c) | c1(a & (1 - b), 2, c), (a, b, c) => c1(a | b, 1, c) & (1 - c1(a & b, 2, c))];
const TALE = ["Unit 1 sees “only a”, unit 2 sees “only b”. The end says: one of them.", "The same, but the units have changed places.", "Unit 1 sees “a or b”, unit 2 sees “both”. The end says: the first and not the second."];
export function Circuits() {
  const [secret, setSecret] = useState(2), [log, setLog] = useState<[number, number, number][]>([]);
  const alive = NETS.map((n) => log.every(([a, b, c]) => n(a, b, c) === NETS[secret](a, b, c))), left = alive.filter(Boolean).length;
  return (
    <figure className={fig.figure}>
      <ol className={styles.claims}>{TALE.map((s, i) => <li key={i} data-out={!alive[i] || undefined}><span>{s}</span></li>)}</ol>
      <table className={`${styles.grid} ${styles.lab}`}><thead><tr><th>a, b</th>{["leave it alone", "cut unit 1", "cut unit 2"].map((s) => <th key={s}>{s}</th>)}</tr></thead><tbody>
        {[[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => <tr key={`${a}${b}`}><th scope="row">{a}, {b}</th>{[0, 1, 2].map((c) => { const seen = log.some((l) => l[0] === a && l[1] === b && l[2] === c); return <td key={c}><button type="button" data-hot={(seen && NETS.some((n) => n(a, b, c) !== NETS[secret](a, b, c))) || undefined} aria-label={`Input ${a}, ${b}, ${["no cut", "unit 1 cut", "unit 2 cut"][c]}`} onClick={() => !seen && setLog([...log, [a, b, c]])}>{seen ? NETS[secret](a, b, c) : "?"}</button></td>; })}</tr>)}
      </tbody></table>
      <div className={fig.tabs}><button type="button" className={fig.tab} onClick={() => { setSecret((secret + 1 + Math.floor(Math.random() * 2)) % 3); setLog([]); }}>Another network</button></div>
      <div className={fig.replyText} aria-live="polite"><p>{!log.length ? "Three explanations, one network. Ask it something." : left > 1 ? `${log.length} ${log.length === 1 ? "experiment" : "experiments"}, and ${left} explanations still fit.${log.every((l) => !l[2]) ? " In the first column they always will. It is the column that most papers report." : ""}` : `${log.length} ${log.length === 1 ? "experiment" : "experiments"}, and one is left. Two would have been enough, if you had known where to cut.`}</p></div>
    </figure>
  );
}
