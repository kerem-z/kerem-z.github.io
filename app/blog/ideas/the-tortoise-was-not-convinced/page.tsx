import type { Metadata } from "next";
import { TortoiseStory } from "@/components/ideas/Tortoise";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("the-tortoise-was-not-convinced");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <TortoiseStory>
      <Notes
        refs={[
          <>L. Carroll, “What the Tortoise Said to Achilles”, <i>Mind</i> 4 (14), 1895, 278–280.</>,
        ]}
      >
        <p>
          In Carroll’s text the three lines are about the two sides of a triangle. A says that things equal to the same are equal to each other, B says that the two sides are equal to the same, and Z says that they are equal to each other. I changed the triangle to rain, because rain is easier to draw.
        </p>
        <p>
          Write <i>P</i> for “it rains” and <i>Q</i> for “the road is wet”. The notebook contains <i>P</i> → <i>Q</i> and <i>P</i>, then (<i>P</i> → <i>Q</i>) ∧ <i>P</i> → <i>Q</i>, and so on. Every new line is a tautology, so nothing false is ever written down. But a set of formulas in which no rule is used proves only its own members. Modus ponens says that from a proof of <i>P</i> → <i>Q</i> and a proof of <i>P</i> we may pass to a proof of <i>Q</i>. It is a relation between proofs, and not a formula on the list.
        </p>
        <p>
          Under propositions as types this step is the application of a function to an argument. A term of type <i>P</i> → <i>Q</i> does not compute anything until it is applied, and no further term in the context applies it for us.
        </p>
      </Notes>
    </TortoiseStory>
  );
}
