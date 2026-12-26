import type { Metadata } from "next";
import { NeedleStory } from "@/components/ideas/Needle";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("the-needle-and-the-storm");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <NeedleStory>
      <Notes
        refs={[
          <>J. Pearl, <i>Causality: Models, Reasoning, and Inference</i>, 2nd ed., Cambridge University Press, 2009.</>,
          <>J. Woodward, <i>Making Things Happen: A Theory of Causal Explanation</i>, Oxford University Press, 2003.</>,
        ]}
      >
        <p>
          The barometer is a standard example in the literature on causation. Vera, her brother, and the notebook are invented, and the points on the chart are generated.
        </p>
        <p>
          Let <i>U</i> be the air pressure, <i>N</i> the needle, and <i>S</i> the storm, with the arrows <i>U</i> → <i>N</i> and <i>U</i> → <i>S</i> and no other arrows. Then <i>N</i> and <i>S</i> are dependent, and they are independent given <i>U</i>. Setting the needle by hand replaces the mechanism of <i>N</i> by a constant and leaves the mechanisms of <i>U</i> and <i>S</i> alone. So P(<i>S</i> | do(<i>N</i> = <i>n</i>)) = P(<i>S</i>) for every <i>n</i>, although P(<i>S</i> | <i>N</i> = <i>n</i>) changes with <i>n</i>.
        </p>
        <p>
          The remark about models is about this difference. If we change an input feature of a trained model and its output changes, we have learned a causal fact about the model. It is not yet a causal fact about the thing that the model predicts.
        </p>
      </Notes>
    </NeedleStory>
  );
}
