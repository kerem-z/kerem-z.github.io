import type { Metadata } from "next";
import { StonesStory } from "@/components/ideas/Stones";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("two-stones-one-bottle");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <StonesStory>
      <Notes
        refs={[
          <>D. Lewis, “Causation”, <a href="https://doi.org/10.2307/2025310"><i>The Journal of Philosophy</i> 70 (17)</a>, 1973, 556–567.</>,
          <>J. Y. Halpern and J. Pearl, “Causes and Explanations: A Structural-Model Approach. Part I: Causes”, <a href="https://doi.org/10.1093/bjps/axi147"><i>The British Journal for the Philosophy of Science</i> 56 (4)</a>, 2005, 843–887.</>,
          <>T. McGrath, M. Rahtz, J. Kramar, V. Mikulik, and S. Legg, “The Hydra Effect: Emergent Self-repair in Language Model Computations”, 2023, <a href="https://arxiv.org/abs/2307.15771">arXiv:2307.15771</a>.</>,
        ]}
      >
        <p>
          <b>The model.</b> There are five things that can be true or false. Her stone hits if Ada throws. His stone hits if Ben throws and her stone has not hit. The bottle is broken if one of the stones hits. The buttons change Ada, Ben, and one more thing: they can hold “his stone hits” at the value that it really had, which is false.
        </p>
        <p>
          <b>Why this helps.</b> With nothing held, the bottle breaks with and without Ada. With “his stone hits” held at false, it breaks with Ada and stays whole without her. For Ben there is no such choice. If one holds only things at the values that they really had, the bottle is broken with and without him.
        </p>
        <p>
          <b>What Lewis did.</b> His account of 1973 does not stop at the simple question. He looks for a chain of dependences from the cause to the effect. That helps with some cases of this kind. For cases in which the second stone is stopped only by the end of the bottle, it is not enough, and the discussion went on for decades.
        </p>
        <p>
          <b>What the drawing leaves out.</b> A model with five circles was chosen by somebody. With other circles one can get another answer, and this is a serious objection and not a detail.
        </p>
      </Notes>
    </StonesStory>
  );
}
