import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { ReactNode } from "react";
import styles from "./essay.module.css";

const dir = path.join(process.cwd(), "content/lean");
const read = () => {
  const source = fs.readFileSync(path.join(dir, "Essays.lean"), "utf8"), checked = fs.readFileSync(path.join(dir, "checked.txt"), "utf8");
  if (!checked.includes(crypto.createHash("sha256").update(source).digest("hex"))) throw new Error("Essays.lean was changed after the last check. Run scripts/check-lean.sh.");
  return { source, checked };
};

/** The formal statement of a theorem, straight from the file that Lean has checked. children: how it differs from the words above it. */
export function Stamp({ name, children }: { name: string; children: ReactNode }) {
  const { source, checked } = read(), a = source.indexOf(`-- begin ${name}\n`), b = source.indexOf("\n-- proof", a), said = checked.split("\n").find((l) => l.startsWith(`'${name}'`));
  if (a < 0 || b < 0 || !said) throw new Error(`No checked theorem ${name}`);
  const axioms = said.match(/\[(.*)\]/)?.[1], version = checked.match(/^lean (.*)$/m)![1];
  return (
    <details className={styles.stamp}>
      <summary><span>Checked in Lean</span></summary>
      <pre className={styles.code}>{source.slice(a + `-- begin ${name}\n`.length, b)}</pre>
      <p>{children}</p>
      <p className={styles.time}>Lean {version} accepts the proof. {axioms ? `It uses the standard axioms ${axioms}.` : "It uses no axioms."} <a href="https://github.com/kerem-z/kerem-z.github.io/blob/master/content/lean/Essays.lean">The file with the proof</a></p>
    </details>
  );
}
