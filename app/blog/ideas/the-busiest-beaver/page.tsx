import type { Metadata } from "next";
import { BeaverStory } from "@/components/ideas/Beaver";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("the-busiest-beaver");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <BeaverStory>
      <Notes
        refs={[
          <>T. Radó, “On Non-Computable Functions”, <a href="https://doi.org/10.1002/j.1538-7305.1962.tb00480.x"><i>Bell System Technical Journal</i> 41 (3)</a>, 1962, 877–884.</>,
          <>The bbchallenge Collaboration, “Determination of the fifth Busy Beaver value”, 2025, <a href="https://arxiv.org/abs/2509.12337">arXiv:2509.12337</a>.</>,
          <>A. Yedidia and S. Aaronson, “A Relatively Small Turing Machine Whose Behavior Is Independent of Set Theory”, 2016, <a href="https://arxiv.org/abs/1605.04343">arXiv:1605.04343</a>.</>,
        ]}
      >
        <p>
          <b>The beaver is a Turing machine</b> with one tape and two signs. The number in the story is the largest number of steps, on a tape that is empty at the beginning, for all machines with <i>n</i> states that stop. The step into “stop” is counted. Radó also asked for the largest number of signs that such a machine leaves behind. That is another competition.
        </p>
        <p>
          <b>What the page really does.</b> It runs the champion with five states from the first to the last step, and it does not know the end before. For the picture of the first sixteen or so places around him it is enough to look a few times in every second. When he stops, he has made 47,176,870 steps and has left 4,098 signs on 12,289 places.
        </p>
        <p>
          <b>Two moods.</b> There are 20,736 rule tables of this form. I let all of them run for some steps on my side, and none of those that stopped needed more than six. That the others never stop is a proof and not an experiment. It is old and short.
        </p>
        <p>
          <b>Why nobody can have the whole list.</b> With the number for <i>n</i> one could decide for every machine with <i>n</i> states if it stops: one waits for so many steps, and then one knows. Turing proved that no program can decide this for all machines. So no program can compute all these numbers. And at some place the usual axioms of mathematics are not enough either. Yedidia and Aaronson gave a machine with 7,910 states for which this happens, if these axioms are consistent.
        </p>
      </Notes>
    </BeaverStory>
  );
}
