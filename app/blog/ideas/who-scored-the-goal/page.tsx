import type { Metadata } from "next";
import { GoalStory } from "@/components/ideas/Goal";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("who-scored-the-goal");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <GoalStory>
      <Notes
        refs={[
          <>L. S. Shapley, “A Value for n-Person Games”, in <a href="https://doi.org/10.1515/9781400881970-018"><i>Contributions to the Theory of Games II</i></a>, Princeton University Press, 1953, 307–318.</>,
          <>S. Lundberg and S.-I. Lee, “A Unified Approach to Interpreting Model Predictions”, 2017, <a href="https://arxiv.org/abs/1705.07874">arXiv:1705.07874</a>.</>,
          <>I. E. Kumar, S. Venkatasubramanian, C. Scheidegger, and S. Friedler, “Problems with Shapley-value-based explanations as feature importance measures”, 2020, <a href="https://arxiv.org/abs/2002.11097">arXiv:2002.11097</a>.</>,
        ]}
      >
        <p>
          <b>The team is a formula.</b> Goals in 100 matches = 100 · shot · pass · back · middle. The shot is 0.8 with the 9, otherwise 0.4 with the 11, otherwise 0. The pass is 1 with the 8 or the 10, otherwise 0.5 with the 7, otherwise 0. The back is 0.8, and 0.05 more for each of the players 2 to 5. The middle is 1 with the 6 and 0.9 without him. I made this up. With other numbers one gets other shares.
        </p>
        <p>
          <b>The share</b> of a player is his average contribution over all 11! orders in which the team can come to the field. One does not have to go through 39,916,800 orders. It is enough to look at the 2,048 teams, each with the right weight, and the page does this when it is opened. The evenings on the page are really drawn by chance, and their average comes near to the exact lines.
        </p>
        <p>
          <b>What “fair” means.</b> It means four conditions and nothing more: the shares add up to the whole, equal players get equal shares, a player who never changes anything gets zero, and the shares for a sum of two games are the sums of the shares. The fourth one is the least innocent. It is convenient, and it is what makes the formula unique.
        </p>
        <p>
          <b>What it does not say.</b> A share is not a cause, and it is not advice. The value of the 11 comes completely from teams without the 9. If one wants to know what happens when the 11 is sold, the right number is the simple one: nothing.
        </p>
      </Notes>
    </GoalStory>
  );
}
