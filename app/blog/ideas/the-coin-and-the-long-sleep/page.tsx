import type { Metadata } from "next";
import { SleepStory } from "@/components/ideas/Sleep";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("the-coin-and-the-long-sleep");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <SleepStory>
      <Notes
        refs={[
          <>A. Elga, “Self-locating belief and the Sleeping Beauty problem”, <a href="https://doi.org/10.1093/analys/60.2.143"><i>Analysis</i> 60 (2)</a>, 2000, 143–147.</>,
          <>D. Lewis, “Sleeping Beauty: reply to Elga”, <a href="https://doi.org/10.1093/analys/61.3.171"><i>Analysis</i> 61 (3)</a>, 2001, 171–176.</>,
        ]}
      >
        <p>
          <b>The coin</b> comes from the random generator of your browser, and it is thrown when you close your eyes. The weeks in the diary are thrown in the same way. The week that you sleep yourself is written into it, too.
        </p>
        <p>
          <b>The argument for a third.</b> If he knew that it is Monday, heads and tails would be equally likely for him, because the coin could as well be thrown on Monday evening. If he knew that it is tails, Monday and Tuesday would be equally likely. Then all three mornings are equally likely, and only one of them is heads.
        </p>
        <p>
          <b>The argument for a half.</b> On Sunday he believes a half. When he wakes up, he learns nothing that he did not expect with certainty. Without news one should not change what one believes. The price of this answer is strange, too: if he is told afterwards that it is Monday, he must believe in heads with two thirds.
        </p>
        <p>
          <b>What I think.</b> I do not know. The page counts correctly, and the counting is not the difficult part.
        </p>
      </Notes>
    </SleepStory>
  );
}
