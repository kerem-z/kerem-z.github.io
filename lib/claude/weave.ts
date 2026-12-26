/** over[weft][warp] is true where the warp thread lies on top. The pattern repeats in both directions. */
export type Pattern = boolean[][];

/**
 * Layers of a cloth, from the bottom to the top. Threads are 0..m-1 (warp) and m..m+n-1 (weft).
 * Draw an arrow from the upper to the lower thread at every crossing. A set of threads can be lifted off exactly if no arrow
 * from outside points into it. So the cloth holds exactly if it is strongly connected; otherwise its strong components are the layers.
 */
export function layers(over: Pattern): number[][] {
  const n = over.length, m = over[0].length, T = n + m, above = (a: number, b: number) => a < m && b >= m ? over[b - m][a] : a >= m && b < m ? !over[a - m][b] : false;
  const reach = Array.from({ length: T }, (_, i) => { const seen = new Uint8Array(T), todo = [i]; seen[i] = 1; while (todo.length) { const a = todo.pop()!; for (let b = 0; b < T; b++) if (!seen[b] && above(a, b)) { seen[b] = 1; todo.push(b); } } return seen; });
  const out: number[][] = [], used = new Uint8Array(T);
  for (let i = 0; i < T; i++) if (!used[i]) { const c = []; for (let j = i; j < T; j++) if (reach[i][j] && reach[j][i]) { c.push(j); used[j] = 1; } out.push(c); }
  // A layer reaches every layer below it
  return out.sort((a, b) => sum(reach[a[0]]) - sum(reach[b[0]]));
}
const sum = (a: Uint8Array) => a.reduce((x, y) => x + y, 0);
/** Faster than layers: everything can be reached from thread 0, and thread 0 from everything. */
export function holds(over: Pattern) {
  const n = over.length, m = over[0].length;
  return [true, false].every((down) => { const seen = new Uint8Array(n + m), todo = [0]; let count = 1; seen[0] = 1; while (todo.length) { const a = todo.pop()!; for (let k = 0; k < (a < m ? n : m); k++) { const b = a < m ? m + k : k, up = a < m ? over[k][a] : !over[a - m][k]; if (up === down && !seen[b]) { seen[b] = 1; count++; todo.push(b); } } } return count === n + m; });
}

const make = (n: number, f: (x: number, y: number) => boolean): Pattern => Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => f(x, y)));
export const PLAIN = make(8, (x, y) => (x + y) % 2 === 0);
export const TWILL = make(8, (x, y) => (x + y) % 4 < 2);
export const SATIN = make(8, (x, y) => (x * 3 + y) % 8 === 0);
/** Two plain weaves, one above the other. Even threads are the upper cloth. */
export const DOUBLE = make(8, (x, y) => (x % 2 === y % 2 ? ((x >> 1) + (y >> 1)) % 2 === 0 : x % 2 === 0));

/** The draft: threading (which shaft holds a warp thread), tie-up (which shafts a treadle lifts), treadling (which treadle is used for a weft thread). */
export const drawdown = (threading: number[], tie: boolean[][], treadling: number[]): Pattern => treadling.map((t) => threading.map((s) => tie[t][s]));
/** One of the old tables of name drafting: A 1, B 2, C 3, D 4, E 1, … */
export const nameDraft = (name: string) => Array.from(name.normalize("NFD").replace(/ı/g, "i").toUpperCase()).filter((c) => c >= "A" && c <= "Z").map((c) => (c.charCodeAt(0) - 65) % 4);
