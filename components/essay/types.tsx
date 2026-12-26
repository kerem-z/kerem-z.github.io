"use client";

import { useMemo, useState } from "react";
import fig from "../chinese-room/chinese-room.module.css";
import styles from "./essay.module.css";

/* ---------- a small type checker: simply typed terms, solved by unification ---------- */
type Term = { v: string } | { x: string; b: Term } | { f: Term; a: Term };
type Ty = { n: number } | { l: Ty; r: Ty };

function parse(src: string): Term {
  const t = src.match(/[a-z][a-z0-9']*|[λ\\.()]|\S/gi) ?? []; let i = 0;
  const atom = (): Term | null => {
    if (t[i] === "(") { i++; const e = term(); if (t[i++] !== ")") throw new Error("a bracket is not closed"); return e; }
    if (t[i] === "λ" || t[i] === "\\") { i++; const xs: string[] = []; while (t[i] && /^[a-z]/i.test(t[i])) xs.push(t[i++]); if (!xs.length || t[i++] !== ".") throw new Error("after λ I need a name and a dot"); return xs.reduceRight<Term>((b, x) => ({ x, b }), term()); }
    if (t[i] && /^[a-z]/i.test(t[i])) return { v: t[i++] };
    return null;
  };
  const term = (): Term => { let e = atom(); if (!e) throw new Error("something is missing"); for (let a = atom(); a; a = atom()) e = { f: e, a }; return e; };
  const e = term(); if (i < t.length) throw new Error(`I cannot read “${t[i]}”`); return e;
}
class Loop extends Error { constructor(public a: Ty, public b: Ty) { super("loop"); } }
function infer(e: Term) {
  const sub = new Map<number, Ty>(); let n = 0; const fresh = (): Ty => ({ n: n++ });
  const walk = (t: Ty): Ty => { while ("n" in t && sub.has(t.n)) t = sub.get(t.n)!; return t; };
  const full = (t: Ty): Ty => { t = walk(t); return "n" in t ? t : { l: full(t.l), r: full(t.r) }; };
  const inside = (k: number, t: Ty): boolean => { t = walk(t); return "n" in t ? t.n === k : inside(k, t.l) || inside(k, t.r); };
  const unify = (a: Ty, b: Ty) => { a = walk(a); b = walk(b); if ("n" in a && "n" in b && a.n === b.n) return; if ("n" in a) { if (inside(a.n, b)) throw new Loop(a, full(b)); sub.set(a.n, b); } else if ("n" in b) unify(b, a); else { unify(a.l, b.l); unify(a.r, b.r); } };
  const go = (e: Term, env: Record<string, Ty>): Ty => {
    if ("v" in e) { if (!Object.hasOwn(env, e.v)) throw new Error(`nobody has introduced ${e.v}`); return env[e.v]; }
    if ("x" in e) { const l = fresh(); return { l, r: go(e.b, { ...env, [e.x]: l }) }; }
    const f = go(e.f, env), a = go(e.a, env), r = fresh(); unify(f, { l: a, r }); return r;
  };
  return full(go(e, {}));
}
const NAMES = "αβγδεζηθικμνξπρστφχψω";
function show(t: Ty, seen: number[] = [], left = false): string { if ("n" in t) { let i = seen.indexOf(t.n); if (i < 0) i = seen.push(t.n) - 1; return NAMES[i] ?? `τ${i}`; } const s = `${show(t.l, seen, true)} → ${show(t.r, seen)}`; return left ? `(${s})` : s; }

const TRY: [string, string][] = [["λx. x", "p implies p. The most harmless law of all."], ["λx y. x", "If p, then p follows from anything. You can throw away what you know."], ["λf g x. f (g x)", "From q to r and from p to q, we get p to r. This is a chain of two proofs."], ["λf x y. f y x", "The order of two assumptions does not matter."], ["λf. f (λx. x)", "It wants something that already accepts p implies p."], ["λx. x x", ""], ["(λx. x x) (λx. x x)", ""]];

export function Infer() {
  const [src, setSrc] = useState("λx. x");
  const out = useMemo(() => { try { return { ty: show(infer(parse(src))) }; } catch (e) { if (e instanceof Loop) { const s: number[] = []; return { loop: `${show(e.a, s)} = ${show(e.b, s)}` }; } return { err: (e as Error).message }; } }, [src]);
  const law = TRY.find(([s]) => s === src)?.[1];
  return (
    <figure className={fig.figure}>
      <input className={styles.term} value={src} spellCheck={false} autoCapitalize="off" autoComplete="off" aria-label="A term" onChange={(e) => setSrc(e.target.value.replace(/\\/g, "λ"))} />
      <div className={fig.tabs}>{TRY.map(([s]) => <button key={s} type="button" className={`${fig.tab} ${s === src ? fig.tabOn : ""}`} aria-pressed={s === src} onClick={() => setSrc(s)}>{s}</button>)}</div>
      <div className={fig.replyText} aria-live="polite">
        {out.ty ? <p><span className={styles.mono}>: {out.ty}</span><br />{law ?? "Read the arrows as “implies”. You have just proved this."}</p> : out.loop ? <p><span className={styles.mono}>{out.loop}</span><br />A type that contains itself. There is no such finite thing, so there is no type, and the term is not wrong. It is not a term. (Frege would have paid for this error message.)</p> : <p>{out.err}.</p>}
      </div>
    </figure>
  );
}

/* ---------- floors ---------- */
const RULES: [number, number, number, string][] = [[0, 1, 1, "Type u is an element of Type v"], [1, 2, 1, "Type v is an element of Type w"], [0, 2, 0, "everything in Type u is also in Type w"], [2, 1, 0, "everything in Type w is also in Type v"], [1, 1, 1, "Type v is an element of itself"]];
export function Floors() {
  const [on, setOn] = useState([true, true, false, false, false]), N = ["u", "v", "w"];
  const use = RULES.filter((_, i) => on[i]), lv = [0, 0, 0]; let moved = true;
  for (let k = 0; k <= 3 && moved; k++) { moved = false; for (const [a, b, c] of use) if (lv[a] + c > lv[b]) { lv[b] = lv[a] + c; moved = true; } }
  return (
    <figure className={fig.figure}>
      <div className={styles.row}>
        <div className={styles.checks}>{RULES.map(([a, b, c, s], i) => <label key={i}><input type="checkbox" checked={on[i]} onChange={() => setOn(on.map((v, j) => (j === i ? !v : v)))} /><span>{s}<br /><i className={styles.mono}>{N[a]}{c ? " + 1" : ""} ≤ {N[b]}</i></span></label>)}</div>
        <svg viewBox="0 0 240 200" role="img" aria-label={moved ? "No floors are possible" : `Floors: u ${lv[0]}, v ${lv[1]}, w ${lv[2]}`}>
          {[0, 1, 2].map((f) => <g key={f} opacity={moved ? 0.25 : 1}><line x1="34" x2="230" y1={174 - f * 58} y2={174 - f * 58} stroke="var(--border-strong)" /><text x="8" y={178 - f * 58} fontSize="13" fill="var(--ink-muted)">{f}</text></g>)}
          {N.map((s, i) => <g key={s} style={{ transform: `translate(${70 + i * 62}px, ${moved ? 90 + (i % 2) * 22 : 158 - lv[i] * 58}px) rotate(${moved ? (i - 1) * 24 : 0}deg)`, transition: "transform .5s var(--ease)" }}><rect x="-17" y="-17" width="34" height="33" fill="var(--bg)" stroke={moved ? "var(--accent)" : "var(--ink)"} strokeWidth="1.5" /><text textAnchor="middle" y="5" fontSize="17" fontStyle="italic" fill="var(--ink)">{s}</text></g>)}
        </svg>
      </div>
      <div className={fig.replyText} aria-live="polite"><p>{moved ? "No floors. Follow the arrows round, and you must be higher than yourself. Lean says “universe inconsistency” here, and it is always somebody else’s fault." : `It works: u is on floor ${lv[0]}, v on floor ${lv[1]}, w on floor ${lv[2]}. These are the lowest floors that do.`}</p></div>
    </figure>
  );
}

/* ---------- what did you prove? ---------- */
const SPEC: [string, string, string][] = [
  ["Division is safe", "theorem safe : ∀ n : Nat, n / 0 = 0 :=\n  Nat.div_zero", "Accepted, and it is true, because here n / 0 is defined to be 0. A function needs a value everywhere, and somebody had to choose one. The symbol is the one from school. The function is not."],
  ["My sorting program sorts", "def sort (_ : List Nat) : List Nat := []\n\ntheorem sorted (l : List Nat) :\n    (sort l).Pairwise (· ≤ ·) := List.Pairwise.nil", "Accepted. The output is always in order. It is also always empty. The statement forgot to say that nothing gets lost, and the program noticed before we did."],
  ["One is two", "theorem big (h : ∀ n : Nat, n < 100) : 1 = 2 :=\n  absurd (h 100) (by decide)", "Accepted. It is an implication, and nobody can ever pay for the first half. In a real project the impossible assumption is not on line one. It sits in the ninth field of a structure, and it has a comment that says “obvious”."],
  ["Two minus three is not negative", "theorem poor : 2 - 3 = 0 := rfl", "Accepted. These are natural numbers, and they stop at zero. (Banks use other numbers.)"],
];
export function Spec() {
  const [k, setK] = useState(0), [open, setOpen] = useState(false), [name, code, say] = SPEC[k];
  return (
    <figure className={fig.figure}>
      <div className={fig.tabs}>{SPEC.map(([s], i) => <button key={s} type="button" className={`${fig.tab} ${i === k ? fig.tabOn : ""}`} aria-pressed={i === k} onClick={() => { setK(i); setOpen(false); }}>{s}</button>)}</div>
      <pre className={styles.code}>{code}</pre>
      <div className={fig.replyText} aria-live="polite">{open ? <p>{say}</p> : <p>The checker has no objections. Does this say “{name.toLowerCase()}”? Decide first. <button type="button" className={styles.link} onClick={() => setOpen(true)}>Then look.</button></p>}</div>
    </figure>
  );
}
