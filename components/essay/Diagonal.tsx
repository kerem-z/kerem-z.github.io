"use client";

import { useState } from "react";
import fig from "../chinese-room/chinese-room.module.css";
import styles from "./essay.module.css";

const START = ["01100101", "11010010", "00101110", "10011011", "01010101", "11100011", "00011100", "10110110"].map((r) => [...r].map(Number));

/** Cantor: the last line differs from row k at place k. */
export function Diagonal() {
  const [rows, setRows] = useState(START);
  const [k, setK] = useState(3);
  const flip = (i: number, j: number) => setRows(rows.map((r, a) => (a === i ? r.map((v, b) => (b === j ? 1 - v : v)) : r)));
  return (
    <figure className={fig.figure}>
      <table className={styles.grid} onPointerLeave={() => setK(3)}>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} onPointerEnter={() => setK(i)}>
              <th scope="row">row {i}</th>
              {r.map((v, j) => (
                <td key={j}>
                  <button type="button" data-diagonal={i === j || undefined} data-hot={(i === j && i === k) || undefined} aria-label={`Row ${i}, place ${j}: ${v}. Change it.`} onFocus={() => setK(i)} onClick={() => flip(i, j)}>
                    {v}
                  </button>
                </td>
              ))}
            </tr>
          ))}
          <tr>
            <th scope="row">new</th>
            {rows.map((r, j) => (
              <td key={j}>
                <i data-hot={j === k || undefined}>{1 - r[j]}</i>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <div className={fig.replyText} aria-live="polite">
        <p>
          The new line is not row {k}: at place {k}, row {k} has {rows[k][k]} and the new line has {1 - rows[k][k]}.
        </p>
      </div>
    </figure>
  );
}
