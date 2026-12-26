import type { Metadata } from "next";
import { MaryStory } from "@/components/story/Mary";
import { Essay } from "@/components/essay/Essay";
import { blogCards } from "@/lib/site";

const post = blogCards.find((p) => p.slug === "what-mary-had-not-seen")!;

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
    <MaryStory>
      <Essay
        name="mary"
        title="What was in the notebook"
        deck="The argument is valid, and it is three lines long. So the question is not whether Mary learns something. It is what kind of thing can be learned."
      />
    </MaryStory>
  );
}
