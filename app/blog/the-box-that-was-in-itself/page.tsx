import type { Metadata } from "next";
import { TypesStory } from "@/components/ideas/Types";
import { Essay } from "@/components/essay/Essay";
import { blogCards } from "@/lib/site";

const post = blogCards.find((p) => p.slug === "the-box-that-was-in-itself")!;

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
    <TypesStory>
      <Essay
        name="types"
        title="What each repair cost"
        deck="A paradox, five repairs, and a bill that moves from room to room. With a type checker that you can annoy, and four theorems that do not say what they seem to say."
      />
    </TypesStory>
  );
}
