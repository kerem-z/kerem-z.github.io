/** Intervals in cents: 1200 for an octave, so 100 for a key of a modern piano. */
export const cents = (ratio: number) => 1200 * Math.log2(ratio);
export const FIFTH = cents(3 / 2), THIRD = cents(5 / 4), COMMA = 12 * FIFTH - 7 * 1200;
export const SYNTONIC = 4 * FIFTH - 2400 - THIRD;
/** The notes in the order of the fifths. */
export const NOTES = ["E♭", "B♭", "F", "C", "G", "D", "A", "E", "B", "F♯", "C♯", "G♯"];

/** What each of the twelve fifths is smaller (−) or larger (+) than a pure one. They always add up to −COMMA. Index i is the fifth from NOTES[i] up. */
export type Debts = number[];
export const pythagoras: Debts = Array.from({ length: 12 }, (_, i) => (i === 11 ? -COMMA : 0));
/** The fifths that pay, in the order in which they join: the wolf first, then away from C. */
const ORDER = [11, 10, 9, 0, 8, 1, 7, 2, 6, 5, 3, 4];
export const shared = (k: number): Debts => { const d = Array(12).fill(0); for (const i of ORDER.slice(0, k)) d[i] = -COMMA / k; return d; };
export const meantone: Debts = Array.from({ length: 12 }, (_, i) => (i === 11 ? -COMMA + (11 * SYNTONIC) / 4 : -SYNTONIC / 4));
/** Werckmeister III: a quarter of the comma on C–G, G–D, D–A, and B–F♯. */
export const werckmeister: Debts = Array.from({ length: 12 }, (_, i) => ([3, 4, 5, 8].includes(i) ? -COMMA / 4 : 0));

const mod = (a: number, n: number) => ((a % n) + n) % n;
/** The pitch of every note in cents above C, within one octave. */
export const pitches = (d: Debts) => { const p = Array(12).fill(0); for (let k = 1, x = 0; k < 12; k++) { x += FIFTH + d[(3 + k - 1) % 12]; p[(3 + k) % 12] = mod(x, 1200); } return p as number[]; };
/** How far the major third on each note is from 5:4. */
export const thirds = (d: Debts) => { const p = pitches(d); return p.map((x, i) => mod(p[(i + 4) % 12] - x, 1200) - THIRD); };

/** Roughness of two tones with six partials each, after Plomp and Levelt (1965), with the constants of Sethares (1993). */
export function roughness(ratio: number, base = 262, partials = 6) {
  let d = 0; const f: [number, number][] = []; for (let n = 1; n <= partials; n++) f.push([base * n, 0.88 ** (n - 1)], [base * ratio * n, 0.88 ** (n - 1)]);
  for (let i = 0; i < f.length; i++) for (let j = 0; j < i; j++) { const lo = Math.min(f[i][0], f[j][0]), x = (0.24 / (0.0207 * lo + 18.96)) * Math.abs(f[i][0] - f[j][0]); d += f[i][1] * f[j][1] * (Math.exp(-3.5 * x) - Math.exp(-5.75 * x)); }
  return d;
}
/** Best approximation of an interval by steps of an octave that is cut into n equal parts. */
export const nearest = (n: number, c: number) => { const k = Math.round((c * n) / 1200); return { k, error: (k * 1200) / n - c }; };
