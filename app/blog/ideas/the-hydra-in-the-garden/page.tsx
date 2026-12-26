import type { Metadata } from "next";
import { HydraStory } from "@/components/ideas/Hydra";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("the-hydra-in-the-garden");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <HydraStory>
      <Notes
        refs={[
          <>L. Kirby and J. Paris, “Accessible Independence Results for Peano Arithmetic”, <a href="https://doi.org/10.1112/blms/14.4.285"><i>Bulletin of the London Mathematical Society</i> 14 (4)</a>, 1982, 285–293.</>,
        ]}
      >
        <p>
          <b>The rule.</b> A hydra is a finite tree with a root in the ground. A head is an end of the tree. At cut number <i>n</i>, take away a head. If it sat on the root, nothing else happens. If not, let <i>p</i> be the joint that carried it, and <i>q</i> the joint below <i>p</i>. Then <i>q</i> gets <i>n</i> new copies of what is left of <i>p</i> with everything on it. The page follows this rule exactly. It keeps equal pieces only once and writes how many there are, and it draws only a few of them.
        </p>
        <p>
          <b>Why he wins.</b> A head has the value 0. A joint whose pieces have the values <i>a</i> ≥ <i>b</i> ≥ … has the value <i>ω<sup>a</sup></i> + <i>ω<sup>b</sup></i> + …. Losing a head makes the value of <i>p</i> smaller, say from <i>a</i> to <i>a′</i>. At <i>q</i>, one term <i>ω<sup>a</sup></i> is replaced by <i>n</i> + 1 terms <i>ω<sup>a′</sup></i>, and <i>ω<sup>a′</sup></i> · (<i>n</i> + 1) &lt; <i>ω<sup>a</sup></i> for every <i>n</i>. So the value of <i>q</i> gets smaller, and then so does everything below it, down to the root. There is no infinite descending sequence of ordinals, so the game ends. The number of heads can grow all the time. It is only the wrong thing to look at.
        </p>
        <p>
          <b>How long.</b> The young hydra of the story takes 10 cuts if one always takes the highest head, and 13 if one always takes the lowest one. For the big one I give no number, because I would have to explain the number.
        </p>
        <p>
          <b>What cannot be proved.</b> Kirby and Paris show that Peano arithmetic does not prove that every way of cutting wins. For each single hydra it can be proved. What is out of reach is the sentence about all of them at once. The hedge in the story is thinner than the one in the theorem.
        </p>
      </Notes>
    </HydraStory>
  );
}
