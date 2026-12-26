import type { Metadata } from "next";
import Link from "next/link";
import { Atlas } from "@/components/ideas/Atlas";
import { HouseCat } from "@/components/ideas/HouseCat";
import { IDEAS, NEXT, WORKSHOP } from "@/components/ideas/list";
import { Thumb } from "@/components/Thumb";
import styles from "@/components/ideas/ideas.module.css";
import article from "../../article.module.css";

export const metadata: Metadata = {
  title: "Ideas",
  description: "Unlisted story drafts.",
};

export default function IdeasPage() {
  return (
    <>
    <main className={`${article.main} fade-up`}>
      <header className={article.header}>
        <p className="kicker">Blog · ideas</p>
        <h1 className={article.title}>Ideas</h1>
        <p className={article.deck}>Unlisted story drafts, and some that are not written yet.</p>
        <p className={styles.jump}>
          <a href="#map">How they know each other</a>
          <a href="#stories">Not written yet</a>
          {WORKSHOP.map((w) => (
            <a key={w.id} href={`#${w.id}`}>{w.title}</a>
          ))}
        </p>
      </header>
      <ul className={`${styles.list} ${styles.done}`}>
        {IDEAS.map((i) => (
          <li key={i.slug}>
            <Thumb src={i.image} />
            <div>
              <Link href={`/blog/ideas/${i.slug}/`}>{i.title}</Link>
              {i.claude && <span className={styles.tag}>Claude</span>}
              <p>{i.description}</p>
            </div>
          </li>
        ))}
      </ul>
      <h2 className={styles.head} id="map">How the stories know each other</h2>
      <p className={styles.lead}>Every line has a reason. (Touch a story, and the reasons are below.)</p>
      <Atlas />
      <h2 className={styles.head} id="stories">Not written yet</h2>
      {NEXT.map(({ group, items }) => (
        <section key={group}>
          <h3 className={styles.group}>{group}</h3>
          <ul className={styles.list}>
            {items.map((i) => (
              <li key={i.title}>
                <b>{i.title}</b>
                <p>
                  {i.description} Made with {i.tool}.
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {WORKSHOP.map((w) => (
        <section key={w.id}>
          <h2 className={styles.head} id={w.id}>{w.title}</h2>
          <p className={styles.lead}>{w.lead}</p>
          <ul className={styles.list}>
            {w.items.map((i) => (
              <li key={i.title}>
                <b>{i.title}</b>
                <p>{i.description}</p>
                <p className={styles.needs}>Needs {i.needs}.</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
    <HouseCat />
    </>
  );
}
