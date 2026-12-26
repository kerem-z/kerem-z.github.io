import type { Metadata } from "next";
import { HospitalStory } from "@/components/ideas/Hospital";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("the-better-hospital");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <HospitalStory>
      <Notes
        refs={[
          <>E. H. Simpson, “The Interpretation of Interaction in Contingency Tables”, <a href="https://doi.org/10.1111/j.2517-6161.1951.tb00088.x"><i>Journal of the Royal Statistical Society, Series B</i> 13 (2)</a>, 1951, 238–241.</>,
          <>C. R. Charig, D. R. Webb, S. R. Payne, and J. E. Wickham, “Comparison of treatment of renal calculi by open surgery, percutaneous nephrolithotomy, and extracorporeal shockwave lithotripsy”, <a href="https://doi.org/10.1136/bmj.292.6524.879"><i>BMJ</i> 292</a>, 1986, 879–882.</>,
          <>S. A. Julious and M. A. Mullee, “Confounding and Simpson’s paradox”, <a href="https://doi.org/10.1136/bmj.309.6967.1480"><i>BMJ</i> 309</a>, 1994, 1480–1481.</>,
          <>J. Pearl, “Comment: Understanding Simpson’s Paradox”, <a href="https://doi.org/10.1080/00031305.2014.876829"><i>The American Statistician</i> 68 (1)</a>, 2014, 8–13.</>,
        ]}
      >
        <p>
          <b>The numbers.</b> On the hill 95 of 100 light cases and 70 of 100 serious cases get well. At the river it is 90 and 50. The hill has 80 serious cases, so 19 + 56 = 75 people get well. The river has 10, so 81 + 5 = 86 get well. All of this is invented. The page rounds to whole people.
        </p>
        <p>
          <b>Why it is not a contradiction.</b> The number for everybody is an average of the two parts, and each house has its own weights. With the same weights, the house that is better in both parts is better on the whole. With different weights, nothing is promised.
        </p>
        <p>
          <b>Which number is right.</b> This depends on what causes what, and the table does not contain that. If the illness comes first and decides where people go, one compares inside the groups. If the group is made by the treatment itself, one compares the whole. In both stories I assume that nothing else pulls at the numbers. In a real hospital this is the difficult part. And if one asks a different question, for example what the house does apart from the fever, the answer needs more care again.
        </p>
      </Notes>
    </HospitalStory>
  );
}
