import type { Metadata } from "next";
import Link from "next/link";
import { IDEAS, NEXT } from "@/components/ideas/list";
import styles from "@/components/ideas/ideas.module.css";
import article from "../../article.module.css";

export const metadata: Metadata = {
  title: "Ideas",
  description: "Unlisted story drafts.",
};

export default function IdeasPage() {
  return (
    <main className={`${article.main} fade-up`}>
      <header className={article.header}>
        <p className="kicker">Blog · ideas</p>
        <h1 className={article.title}>Ideas</h1>
        <p className={article.deck}>Unlisted story drafts, and some that are not written yet.</p>
      </header>
      <ul className={styles.list}>
        {IDEAS.map((i) => (
          <li key={i.slug}>
            <Link href={`/blog/ideas/${i.slug}/`}>{i.title}</Link>
            <p>{i.description}</p>
          </li>
        ))}
      </ul>
      <h2 className={styles.head}>Not written yet</h2>
      <ul className={styles.list}>
        {NEXT.map((i) => (
          <li key={i.title}>
            <b>{i.title}</b>
            <p>
              {i.description} Made with {i.tool}.
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
