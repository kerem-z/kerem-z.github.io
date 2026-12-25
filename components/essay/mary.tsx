"use client";

import { useState } from "react";
import fig from "../chinese-room/chinese-room.module.css";
import styles from "./essay.module.css";

/** Peak in nanometers, width, name. Drawn by hand, not measured. */
export const CONES: [number, number, string][] = [
  [420, 24, "S"],
  [530, 38, "M"],
  [560, 42, "L"],
];
export const cone = (n: number, [m, s]: [number, number, string]) => Math.exp(-((n - m) ** 2) / (2 * s * s * (n > m ? 1.6 : 1)));

/** A usual rough recipe from a wavelength to a screen color. */
function screen(n: number) {
  let r = 0;
  let g = 0;
  let b = 0;
  if (n < 440) [r, b] = [(440 - n) / 60, 1];
  else if (n < 490) [g, b] = [(n - 440) / 50, 1];
  else if (n < 510) [g, b] = [1, (510 - n) / 20];
  else if (n < 580) [r, g] = [(n - 510) / 70, 1];
  else if (n < 645) [r, g] = [1, (645 - n) / 65];
  else r = 1;
  const f = n < 420 ? 0.35 + (0.65 * (n - 380)) / 40 : n > 680 ? 0.35 + (0.65 * (730 - n)) / 50 : 1;
  return `rgb(${[r, g, b].map((v) => Math.round(255 * Math.pow(v * f, 0.8))).join(",")})`;
}

const X = (n: number) => 14 + ((n - 380) / 350) * 392;

export function Notebook() {
  const [n, setN] = useState(650);
  const [open, setOpen] = useState(false);
  return (
    <figure className={fig.figure}>
      <div className={styles.row}>
        <div>
          <svg viewBox="0 0 420 190" role="img" aria-label="Answers of the three kinds of color cells to light of the chosen wavelength">
            {CONES.map((c) => (
              <polyline
                key={c[2]}
                points={Array.from({ length: 88 }, (_, i) => 380 + i * 4).map((v) => `${X(v)},${160 - 140 * cone(v, c)}`).join(" ")}
                fill="none"
                stroke="var(--ink-muted)"
                strokeWidth="1.4"
              />
            ))}
            {CONES.map((c) => (
              <text key={c[2]} x={X(c[0])} y={14} textAnchor="middle" fontSize="11" fill="var(--ink-faint)">
                {c[2]}
              </text>
            ))}
            <line x1="14" x2="406" y1="160" y2="160" stroke="var(--border-strong)" />
            <line x1={X(n)} x2={X(n)} y1="16" y2="160" stroke="var(--ink)" />
            {CONES.map((c) => (
              <circle key={c[2]} cx={X(n)} cy={160 - 140 * cone(n, c)} r="4" fill="var(--ink)" />
            ))}
            <text x={Math.min(372, Math.max(40, X(n)))} y="180" textAnchor="middle" fontSize="12" fill="var(--ink)">
              {n} nm
            </text>
          </svg>
          <input type="range" min="380" max="730" step="5" value={n} onChange={(e) => setN(+e.target.value)} aria-label="Wavelength in nanometers" />
        </div>
        <div>
          <ul className={styles.list}>
            <li>Wavelength: {n} nm</li>
            {CONES.map((c) => (
              <li key={c[2]}>
                Cells of kind {c[2]}: {Math.round(cone(n, c) * 100)}%
              </li>
            ))}
            {open ? (
              <li className={styles.new}>
                <b>New:</b> this is what it looks like.
              </li>
            ) : null}
          </ul>
          <div className={styles.swatch} style={{ backgroundColor: open ? screen(n) : "#a8a8a8" }} />
        </div>
      </div>
      <div className={fig.tabs} style={{ margin: "1.1rem 0 0" }}>
        <button type="button" className={`${fig.tab} ${open ? fig.tabOn : ""}`} aria-pressed={open} onClick={() => setOpen(!open)}>
          {open ? "Close the door" : "Open the door"}
        </button>
      </div>
    </figure>
  );
}

const READ = {
  fact: [
    "A new fact",
    "Jackson, in 1982. The new line is something true about the world, and it was not in the notes. The notes had every physical fact. So some facts are not physical.",
  ],
  skill: [
    "A new skill",
    "Laurence Nemirow and David Lewis. Mary can now recognize red, remember it, and imagine it. That is an ability, like riding a bicycle. No book was missing a page.",
  ],
  way: [
    "An old fact, seen in a new way",
    "Many physicalists. The state of her brain when she sees red was in the notes. Now she is in that state herself, and she can think about it from the inside. One fact, two ways to have it.",
  ],
  no: [
    "Nothing at all",
    "Daniel Dennett. We find it hard to imagine what “every physical fact” means. If she really had all of them, she would know red when she saw it, and she would not be surprised.",
  ],
} as const;

export function Readings() {
  const [k, setK] = useState<keyof typeof READ>("fact");
  return (
    <figure className={fig.figure}>
      <p className={styles.big}>“Oh.”</p>
      <div className={fig.tabs}>
        {(Object.keys(READ) as (keyof typeof READ)[]).map((x) => (
          <button key={x} type="button" className={`${fig.tab} ${x === k ? fig.tabOn : ""}`} aria-pressed={x === k} onClick={() => setK(x)}>
            {READ[x][0]}
          </button>
        ))}
      </div>
      <div className={fig.replyText} aria-live="polite">
        <p>{READ[k][1]}</p>
      </div>
    </figure>
  );
}
