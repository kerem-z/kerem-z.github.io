import type { Metadata } from "next";
import { VillageStory } from "@/components/ideas/Village";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("the-village-with-one-opinion");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <VillageStory>
      <Notes
        refs={[
          <>R. Hegselmann and U. Krause, “Opinion dynamics and bounded confidence models, analysis and simulation”, <a href="https://www.jasss.org/5/3/2.html"><i>Journal of Artificial Societies and Social Simulation</i> 5 (3)</a>, 2002.</>,
          <>G. Deffuant, D. Neau, F. Amblard, and G. Weisbuch, “Mixing beliefs among interacting agents”, <a href="https://doi.org/10.1142/S0219525900000078"><i>Advances in Complex Systems</i> 3</a>, 2000, 87–98.</>,
        ]}
      >
        <p>
          <b>The village is calculated.</b> Everybody has a number between 0 and 1. In every evening each person takes the average of all numbers that are not farther away than the slider says, his own included. All of them do this at the same moment. The page repeats it until nobody moves more than a very small step.
        </p>
        <p>
          <b>The number of villages</b> depends on the slider and also a little on who lives there. The page always uses the same hundred people, who stand nearly evenly on the line. With them the last two villages become one at about 0.22.
        </p>
        <p>
          <b>The one who never moves</b> stands at 1. If the others agree in the middle and cannot hear him from there, he changes nothing. If they can hear him, they come a hundredth part of the way every evening, and a hundredth part is enough. This is a fact about averages. Whether it is a fact about people is another question, and the model does not answer it.
        </p>
      </Notes>
    </VillageStory>
  );
}
