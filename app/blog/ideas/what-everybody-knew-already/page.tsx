import type { Metadata } from "next";
import { IslandStory } from "@/components/ideas/Island";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("what-everybody-knew-already");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <IslandStory>
      <Notes
        refs={[
          <>R. J. Aumann, “Agreeing to Disagree”, <a href="https://doi.org/10.1214/aos/1176343654"><i>The Annals of Statistics</i> 4 (6)</a>, 1976, 1236–1239.</>,
          <>J. Y. Halpern and Y. Moses, “Knowledge and common knowledge in a distributed environment”, <a href="https://doi.org/10.1145/79147.79161"><i>Journal of the ACM</i> 37 (3)</a>, 1990, 549–587.</>,
        ]}
      >
        <p>
          <b>The puzzle is old.</b> It is told with muddy children, with blue eyes, and with less friendly endings. Halpern and Moses use the version with the children. The ink and the sea are mine.
        </p>
        <p>
          <b>The islanders are calculated.</b> The page does not count nights. It keeps the list of the 128 possible islands. An islander is sure of a spot if the same island without this spot is no longer on the list. After each night the page removes every island on which other people would have gone to the sea. That the right people go in the right night comes out by itself.
        </p>
        <p>
          <b>Why <i>n</i> nights.</b> With one spot, the one who has it sees none and goes in the first night. Suppose that <i>k</i> people with spots always go in night <i>k</i>. If there are <i>k</i> + 1, each of them sees <i>k</i>. When nobody goes in night <i>k</i>, each of them knows that there are more than <i>k</i>, and goes in the next night. Without the visitor the first step is missing, and then everything is missing.
        </p>
        <p>
          <b>What is assumed.</b> Everybody reasons without mistakes, everybody knows this, everybody knows that everybody knows it, and so on. In an office this is the first thing that fails.
        </p>
      </Notes>
    </IslandStory>
  );
}
