import type { ReactNode } from "react";
import styles from "./essay.module.css";

export function Cap({ n, children }: { n: number; children: ReactNode }) {
  return (
    <div className={styles.cap}>
      <b>Figure {n}.</b> {children}
    </div>
  );
}

export function Refs({ children }: { children: ReactNode }) {
  return (
    <section className={styles.refs} aria-label="References">
      <b>References</b>
      {children}
    </section>
  );
}
