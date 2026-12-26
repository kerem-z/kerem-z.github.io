import type { Metadata } from "next";
import { DemonStory } from "@/components/ideas/Demon";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("the-demon-at-breakfast");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <DemonStory>
      <Notes
        refs={[
          <>P.-S. Laplace, <i>Essai philosophique sur les probabilités</i>, Paris, 1814.</>,
          <>E. N. Lorenz, “Deterministic Nonperiodic Flow”, <a href="https://doi.org/10.1175/1520-0469(1963)020%3C0130:DNF%3E2.0.CO;2"><i>Journal of the Atmospheric Sciences</i> 20 (2)</a>, 1963, 130–141.</>,
        ]}
      >
        <p>
          <b>The spoons</b> are a double pendulum: two equal weights on two equal rods without friction and without air. The page solves its equations with the method of Runge and Kutta, 500 small steps for every second. The forecast is solved in the same way. Only the first angle is a little different at the beginning.
        </p>
        <p>
          <b>“Wrong”</b> means here that the ends of the two are half a spoon apart. The seconds for one to twelve digits are calculated when you come to the drawing. The minute with sixty digits is only the continuation of this line. My computer cannot do it, because it calculates with about sixteen digits.
        </p>
        <p>
          <b>Also the solid spoons are only a calculation.</b> The computer makes small errors, too, and after enough seconds it does not show what these spoons would really do from this beginning. The two of them still show how quickly a small difference grows, and this is what the story needs.
        </p>
        <p>
          <b>What the demon could still do.</b> He could say how often the spoon will be at the top on average, or that it never flies higher than its energy allows. Not to know the path is not the same as to know nothing. And Laplace himself wrote about the demon at the beginning of a book on probability. He knew why one needs it.
        </p>
      </Notes>
    </DemonStory>
  );
}
