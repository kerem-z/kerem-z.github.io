import type { Metadata } from "next";
import { HouseStory } from "@/components/ideas/House";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("the-house-without-a-ground-floor");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <HouseStory>
      <Notes
        refs={[
          <>D. R. Hofstadter, <i>Gödel, Escher, Bach: An Eternal Golden Braid</i>, Basic Books, 1979.</>,
          <>L. S. Penrose and R. Penrose, “Impossible Objects: A Special Type of Visual Illusion”, <i>British Journal of Psychology</i> 49 (1), 1958, 31–33.</>,
          <>R. N. Shepard, “Circularity in Judgments of Relative Pitch”, <i>Journal of the Acoustical Society of America</i> 36, 1964, 2346–2353.</>,
          <>H. Albert, <i>Traktat über kritische Vernunft</i>, Mohr, 1968.</>,
          <>O. Neurath, “Protokollsätze”, <i>Erkenntnis</i> 3, 1932, 204–214.</>,
          <>P. Klein and others on the regress: <a href="https://plato.stanford.edu/entries/justep-foundational/">“Foundationalist Theories of Epistemic Justification”, <i>Stanford Encyclopedia of Philosophy</i></a>.</>,
        ]}
      >
        <p>
          The man and the house are invented. The tortoise comes from Lewis Carroll, and Douglas Hofstadter gave it a second life next to Gödel, Escher, and Bach. This page is a small bow to that book.
        </p>
        <p>
          <b>The three ways.</b> A reason needs a reason, and so on for ever; or the reasons come back to where they began; or we stop. This is an old problem. It is known under the name of Agrippa, and Hans Albert called it the Münchhausen trilemma, after the baron who pulled himself out of the swamp by his own hair.
        </p>
        <p>
          <b>The small theorem in it.</b> Let <i>X</i> be a finite set of statements that is not empty, and let every statement in <i>X</i> have a reason that is also in <i>X</i>. Then there is a circle. <i>Proof.</i> Start with any statement and go to a reason of it, again and again. After as many steps as <i>X</i> has members, some statement has come twice, and the way between its two visits is a circle. So whoever has only finitely many statements and no circle has one without a reason. This says nothing about which of the three is bad.
        </p>
        <p>
          <b>The door.</b> The house is a formal system, a key is a proof, and the sign is a sentence that says of itself that it has no proof there. The argument on the screen uses that the house proves only true things. Gödel needed less than this, and his real work was to show that arithmetic can write such a sign at all. One can add the sign as a new axiom. Then it has a proof, and the new house has a new door.
        </p>
        <p>
          <b>The tune.</b> Bach’s canon is the <i>Canon per tonos</i> from the <i>Musical Offering</i>. What you hear here is a scale of Roger Shepard, from 1964. Every tone is the same note in eight octaves, with the middle ones loudest, and after twelve steps the sound is exactly the first one again.
        </p>
        <p>
          <b>The boat.</b> It does not solve the problem. It says that we can do without the ground floor. If this is an answer or a nice way to stop asking, I do not know.
        </p>
      </Notes>
    </HouseStory>
  );
}
