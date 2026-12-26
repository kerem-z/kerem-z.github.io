import type { Metadata } from "next";
import { HeapStory } from "@/components/ideas/Heap";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("one-grain-less");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <HeapStory>
      <Notes
        refs={[
          <>D. Hyde and D. Raffman, “Sorites Paradox”, <a href="https://plato.stanford.edu/entries/sorites-paradox/"><i>Stanford Encyclopedia of Philosophy</i></a>.</>,
          <>K. Fine, “Vagueness, Truth and Logic”, <i>Synthese</i> 30, 1975, 265–300.</>,
          <>T. Williamson, <i>Vagueness</i>, Routledge, 1994.</>,
          <>D. Raffman, <i>Unruly Words: A Study of Vague Language</i>, Oxford University Press, 2014.</>,
        ]}
      >
        <p>
          The sand is on your screen only, and your two numbers stay in this page. Nobody collects them.
        </p>
        <p>
          <b>The argument.</b> Write <i>H</i>(<i>n</i>) for “<i>n</i> grains, piled like this, are a heap”. The premises are <i>H</i>(1000) and, for every <i>n</i>, <i>H</i>(<i>n</i> + 1) → <i>H</i>(<i>n</i>). A thousand uses of modus ponens give <i>H</i>(0). The logic is fine. So whoever does not accept <i>H</i>(0) has to give up a premise or some of the logic. In classical logic, to deny the second premise is to say that there is an <i>n</i> with <i>H</i>(<i>n</i> + 1) and not <i>H</i>(<i>n</i>), which is one exact grain.
        </p>
        <p>
          <b>The three answers.</b> The first is epistemicism, the second supervaluationism, and the third uses degrees of truth. In the third, let <i>H</i>(<i>n</i>) be true to degree <i>n</i>/1000 and take the conditional of Łukasiewicz. Then every step is true to degree 0.999, and still the conclusion is true to degree 0. I made each answer much shorter than it is, and there are others.
        </p>
        <p>
          <b>Down and up.</b> Many people stop at one number on the way down and at another on the way up. My page does not measure this seriously. The handful of 40 grains alone can make a difference.
        </p>
      </Notes>
    </HeapStory>
  );
}
