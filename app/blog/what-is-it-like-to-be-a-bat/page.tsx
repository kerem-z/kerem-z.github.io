import type { Metadata } from "next";
import { BatStory } from "@/components/ideas/Bat";
import { Essay } from "@/components/essay/Essay";
import { blogCards } from "@/lib/site";

const post = blogCards.find((p) => p.slug === "what-is-it-like-to-be-a-bat")!;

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
    <BatStory>
      <Essay
        name="bat"
        title="Sixteen pages and an animal"
        deck="Nagel’s question is famous, and his argument is not. I follow the echo as far as the mathematics goes, and then I try to say what is missing without cheating."
      />
    </BatStory>
  );
}
