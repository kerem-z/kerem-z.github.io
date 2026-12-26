import type { Metadata } from "next";
import { LakeStory } from "@/components/ideas/Lake";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("the-lake-that-did-not-come-back");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <LakeStory>
      <Notes
        refs={[
          <>M. Scheffer, S. Carpenter, J. A. Foley, C. Folke, and B. Walker, “Catastrophic shifts in ecosystems”, <a href="https://doi.org/10.1038/35098000"><i>Nature</i> 413</a>, 2001, 591–596.</>,
          <>M. Scheffer et al., “Early-warning signals for critical transitions”, <a href="https://doi.org/10.1038/nature08227"><i>Nature</i> 461</a>, 2009, 53–59.</>,
          <>S. R. Carpenter et al., “Early Warnings of Regime Shifts: A Whole-Ecosystem Experiment”, <a href="https://doi.org/10.1126/science.1203672"><i>Science</i> 332</a>, 2011, 1079–1082.</>,
        ]}
      >
        <p>
          <b>The lake is one equation.</b> <i>x′</i> = <i>a</i> − <i>x</i> + <i>x</i>⁸ / (1 + <i>x</i>⁸). Here <i>x</i> says how green the water is, <i>a</i> is the dirt that flows in, −<i>x</i> is what the lake gets rid of, and the last term is what the mud gives back when the water is already green. The page solves it while you watch. The clear state disappears at <i>a</i> ≈ 0.660, and the green one disappears at <i>a</i> ≈ 0.389. Between them both are possible, and it depends on the past which one it is.
        </p>
        <p>
          <b>The ball</b> rolls in a landscape whose slope is −<i>x′</i>. It has no momentum. The landscape is only another way to draw the same equation.
        </p>
        <p>
          <b>The stone.</b> A small disturbance dies away with a speed that is the slope of the curve at the resting place. For <i>a</i> = 0.3 this speed is about 1, and for <i>a</i> = 0.65 it is about 0.35. At the edge it is zero. The page counts the seconds until nine tenths of the disturbance are gone.
        </p>
        <p>
          <b>What is simple here.</b> No real lake has one number. The old man, his chair, and his twenty years are invented, and in the second scene I show the lake turning green faster than any lake does it.
        </p>
      </Notes>
    </LakeStory>
  );
}
