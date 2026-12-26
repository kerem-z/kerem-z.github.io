import type { ReactNode } from "react";
import styles from "./essay.module.css";

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** The first page after the story. The picture has just gone, and this says what comes now. */
export function Opening({ title, deck, heads, words }: { title: string; deck: ReactNode; heads: string[]; words: number }) {
  return (
    <header className={styles.opening}>
      <svg viewBox="0 0 640 12" preserveAspectRatio="none" aria-hidden><path pathLength="1" d="M2 7 C90 3 150 9 236 6 S400 3 470 7 S590 5 638 6" /></svg>
      <p className={styles.kicker}>The story ends here. The argument does not.</p>
      <h2>{title}</h2>
      <div className={styles.deck}>{deck}</div>
      <nav aria-label="Sections"><ol>{heads.map((h) => <li key={h}><a href={`#${slug(h)}`}>{h.replace(/^\d+\.\s*/, "")}</a></li>)}</ol></nav>
      <p className={styles.time}>About {Math.round(words / 220)} minutes, more if you do the proofs.</p>
    </header>
  );
}

/** A remark in the margin. */
export function Side({ children }: { children: ReactNode }) {
  return <span className={styles.side} role="note">{children}</span>;
}
