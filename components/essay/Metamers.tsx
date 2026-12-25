"use client";

import { useState } from "react";
import fig from "../chinese-room/chinese-room.module.css";
import styles from "./essay.module.css";
import { CONES, cone } from "./mary";

const N = 176;
const L = Array.from({ length: N }, (_, i) => 380 + (350 * i) / (N - 1));
const R = CONES.map((c) => L.map((l) => cone(l, c)));
const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0) / N;

/** Solve a 3 by 3 system with Cramer's rule. */
function solve(m: number[][], v: number[]) {
  const det = (a: number[][]) =>
    a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) - a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]) + a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0]);
  const d = det(m);
  return [0, 1, 2].map((j) => det(m.map((r, i) => r.map((x, k) => (k === j ? v[i] : x)))) / d);
}

const BASE = L.map((l) => 0.5 + 0.12 * Math.sin((l - 380) / 70) + 0.0005 * (l - 380));

/** Take any function, remove its part along the three cone curves, and what is left is in the kernel. */
function kernel(f: (l: number) => number) {
  const v = L.map(f);
  const a = solve(R.map((r) => R.map((q) => dot(r, q))), R.map((r) => dot(r, v)));
  const k = v.map((x, i) => x - a.reduce((s, c, j) => s + c * R[j][i], 0));
  const top = Math.max(...k.map((x, i) => Math.abs(x) / BASE[i])) * 1.04;
  return k.map((x) => x / top);
}
const KERNELS = [(l: number) => Math.sin(l / 17), (l: number) => Math.cos(l / 9.5), (l: number) => Math.exp(-(((l - 600) / 14) ** 2)) - Math.exp(-(((l - 495) / 16) ** 2))].map(kernel);

const X = (l: number) => 10 + ((l - 380) / 350) * 600;
const path = (s: number[]) => s.map((v, i) => `${X(L[i]).toFixed(1)},${(200 - 145 * v).toFixed(1)}`).join(" ");

export function Metamers() {
  const [e, setE] = useState(0.8);
  const [k, setK] = useState(0);
  const other = BASE.map((v, i) => v + e * KERNELS[k][i]);
  return (
    <figure className={fig.figure}>
      <svg className={styles.wide} viewBox="0 0 620 232" role="img" aria-label="Two different spectra with the same cone answers">
        <line x1="10" x2="610" y1="200" y2="200" stroke="var(--border-strong)" />
        {[400, 500, 600, 700].map((l) => (
          <text key={l} x={X(l)} y="220" textAnchor="middle" fontSize="12" fill="var(--ink-muted)">
            {l} nm
          </text>
        ))}
        <polyline points={path(BASE)} fill="none" stroke="var(--ink)" strokeWidth="1.5" />
        <polyline points={path(other)} fill="none" stroke="var(--accent)" strokeWidth="2" />
      </svg>
      <div className={styles.row}>
        <div>
          <input type="range" min="-1" max="1" step="0.01" value={e} onChange={(v) => setE(+v.target.value)} aria-label="Epsilon" />
          <div className={fig.tabs}>
            {KERNELS.map((_, i) => (
              <button key={i} type="button" className={`${fig.tab} ${i === k ? fig.tabOn : ""}`} aria-pressed={i === k} onClick={() => setK(i)}>
                kernel function {i + 1}
              </button>
            ))}
          </div>
        </div>
        <ul className={styles.list} data-metamers>
          {CONES.map((c, i) => (
            <li key={c[2]}>
              {c[2]}: {dot(R[i], BASE).toFixed(4)} (black), {dot(R[i], other).toFixed(4)} (green)
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}
