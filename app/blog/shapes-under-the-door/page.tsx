import type { Metadata } from "next";
import { ChineseRoomStory } from "@/components/story/ChineseRoom";
import { Essay } from "@/components/essay/Essay";
import { blogCards } from "@/lib/site";

const post = blogCards.find((p) => p.slug === "shapes-under-the-door")!;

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
    <ChineseRoomStory>
      <Essay
        name="chinese-room"
        title="What the man in the room can prove"
        deck="Searle’s room is a machine with a definition, so some of the shouting can be replaced by theorems. The rest cannot, and I try to mark the border."
      />
    </ChineseRoomStory>
  );
}
