import type { Metadata } from "next";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import { notFound } from "next/navigation";
import { Hike } from "@/components/semester/Hike";
import { Letter } from "@/components/letter/Letter";
import { getAllSlugs, getContentBySlug } from "@/lib/content";
import { mdxOptions } from "@/lib/mdx";
import { courses } from "@/lib/site";
import styles from "../../article.module.css";

// Courses without content yet show the 404 letter, with their own middle part.
const placeholder404: Record<string, string[]> = {
  "iam572-rkhs": [
    "The notes live in a space with infinitely many dimensions, and I am still looking for the door. (Nobody there has a map.)",
    "They saw you coming and backed slowly into the hedge.",
  ],
  "iam529-nonlinear-dynamics": [
    "The notes were almost ready. Then I changed one comma, and now they are completely different. (This is called chaos. It is on the syllabus.)",
    "These are not the notes you are looking for. Not yet.",
  ],
};

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllSlugs("courses").map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = getContentBySlug("courses", slug);
  if (!course) return {};
  return {
    title: course.title,
    description: course.description,
  };
}

export default async function CourseDetailPage({ params }: Props) {
  const { slug } = await params;
  const course = getContentBySlug("courses", slug);
  if (!course) notFound();

  const meta = courses.find((item) => item.slug === slug);

  const missing = placeholder404[slug];
  if (missing) {
    return (
      <Letter
        aside={missing.map((line) => (
          <p key={line}>{line}</p>
        ))}
        back={{ href: "/courses/", label: "all courses" }}
      />
    );
  }

  const body = (
    <>
      <header className={styles.header}>
        <p className="kicker">Courses</p>
        <h1 className={styles.title}>{course.title}</h1>
        {meta ? (
          <p className={styles.meta}>
            <span>{meta.semester}</span>
            <span aria-hidden>·</span>
            <span>{meta.level}</span>
          </p>
        ) : null}
        {course.description ? (
          <p className={styles.deck}>{course.description}</p>
        ) : null}
      </header>
      <article className="prose">
        <MDXRemote source={course.content} options={mdxOptions} />
      </article>
      <p className={styles.back}>
        <Link href="/courses/">← Back to courses</Link>
      </p>
    </>
  );
  // MATH 119 first asks: a walk through the semester, or only the information?
  if (slug === "math-119") return <Hike title={course.title}>{body}</Hike>;
  return <main className={`${styles.main} ${styles.wide} fade-up`}>{body}</main>;
}
