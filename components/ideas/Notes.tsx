import type { ReactNode } from "react";
import styles from "./ideas.module.css";

/** The page after a story: what is true, what is invented, and where to read more. */
export function Notes({ refs, children }: { refs: ReactNode[]; children: ReactNode }) {
  return (
    <article>
      <h2>Notes</h2>
      <div className="prose">{children}</div>
      <h2>References</h2>
      <ul className={styles.refs}>
        {refs.map((r, i) => (
          <li key={i}>{r}</li>
        ))}
      </ul>
    </article>
  );
}
