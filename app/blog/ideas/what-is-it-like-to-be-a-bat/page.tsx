import type { Metadata } from "next";
import { Essay } from "@/components/essay/Essay";
import { BatStory } from "@/components/ideas/Bat";
import { idea } from "@/components/ideas/list";

const { title, description } = idea("what-is-it-like-to-be-a-bat");

export const metadata: Metadata = { title, description };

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
