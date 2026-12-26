import type { Metadata } from "next";
import { ShovelStory } from "@/components/ideas/Shovel";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("the-shovel-and-the-chicken");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <ShovelStory>
      <Notes
        refs={[
          <>M. S. Gazzaniga and J. E. LeDoux, <i>The Integrated Mind</i>, Plenum, 1978.</>,
          <>P. Johansson, L. Hall, S. Sikström, and A. Olsson, “Failure to Detect Mismatches Between Intention and Outcome in a Simple Decision Task”, <a href="https://doi.org/10.1126/science.1111709"><i>Science</i> 310</a>, 2005, 116–119.</>,
          <>R. E. Nisbett and T. D. Wilson, “Telling More Than We Can Know: Verbal Reports on Mental Processes”, <i>Psychological Review</i> 84 (3), 1977, 231–259.</>,
          <>M. Turpin, J. Michael, E. Perez, and S. R. Bowman, <a href="https://arxiv.org/abs/2305.04388">“Language Models Don’t Always Say What They Think”</a>, 2023.</>,
        ]}
      >
        <p>
          <b>What is real.</b> The experiment with the claw and the snow is real, and so is the answer about the chicken shed, as Michael Gazzaniga tells it. The jokes in brackets are mine. The page changed your picture on purpose, told you directly afterwards, and saved nothing.
        </p>
        <p>
          <b>The brain.</b> The drawing is simple. It is the right half of what you see, and not the right eye, that goes to the left half of the brain. That the left half speaks is true for most people and not for all. How much the two halves still share after the operation, and whether there are then two minds, is a debate that is not finished.
        </p>
        <p>
          <b>The faces.</b> In the experiment of 2005, no more than 26% of the changed trials were noticed. It does not show that our reasons are always invented. It shows that they can be, and that they then feel the same.
        </p>
        <p>
          <b>The language model.</b> The question about the bat and both answers are written by me, to show the idea. In the real study, Turpin and others changed the order of the options in the examples so that the answer was always (A). The models followed this, and their written reasons did not mention it. On 13 tasks the accuracy fell by as much as 36%.
        </p>
        <p>
          <b>What I take from it.</b> A written reason is something that the system does. Whether it is also the cause of the answer is a separate question, and one needs an intervention to answer it. This is no proof that a reason is false. It is only not a proof that it is true.
        </p>
      </Notes>
    </ShovelStory>
  );
}
