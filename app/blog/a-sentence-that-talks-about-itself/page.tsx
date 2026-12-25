import type { Metadata } from "next";
import { SelfStory } from "@/components/story/Self";
import { Essay } from "@/components/essay/Essay";
import { blogCards } from "@/lib/site";

const post = blogCards.find((p) => p.slug === "a-sentence-that-talks-about-itself")!;

export const metadata: Metadata = {
  title: post.title,
  description: post.description,
  openGraph: {
    type: "article",
    title: post.title,
    description: post.description,
    url: post.href,
    publishedTime: post.date,
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
};

export default function Page() {
  return (
    <SelfStory>
      <Essay name="self-reference" />
    </SelfStory>
  );
}
