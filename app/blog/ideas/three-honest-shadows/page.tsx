import type { Metadata } from "next";
import { ShadowsStory } from "@/components/ideas/Shadows";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("three-honest-shadows");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <ShadowsStory>
      <Notes
        refs={[
          <>The solid with a round, a square, and a triangular shadow is a well-known puzzle in recreational mathematics. I have not looked for its first source yet.</>,
        ]}
      >
        <p>
          The shadows in the story are computed from the solid on the screen, and not drawn. The statement that they do not change during the carving is exact, and the proof is short.
        </p>
        <p>
          Let <i>D</i> be the disc <i>x</i>² + <i>y</i>² ≤ 1, let <i>Q</i> be the square |<i>y</i>| ≤ 1, |<i>z</i>| ≤ 1, and let <i>T</i> be the triangle in the (<i>x</i>, <i>z</i>) plane with corners (−1, −1), (1, −1), and (0, 1). Let <i>M</i> be the set of all points whose three projections lie in <i>D</i>, <i>Q</i>, and <i>T</i>. For <i>a</i> &gt; 0 let <i>M</i>
          <sub>a</sub> be the part of <i>M</i> with |<i>z</i> + 1| ≤ <i>a</i> or |<i>x</i>| ≤ <i>a</i> or |<i>y</i>| ≤ <i>a</i>.
        </p>
        <p>
          <b>Claim.</b> For every <i>a</i> &gt; 0 the three projections of <i>M</i>
          <sub>a</sub> are exactly <i>D</i>, <i>Q</i>, and <i>T</i>.
        </p>
        <p>
          <b>Proof.</b> They are not larger, because <i>M</i>
          <sub>a</sub> is a part of <i>M</i>. For the other direction we need one point over every point of the shadow. Over (<i>x</i>, <i>y</i>) in <i>D</i> take (<i>x</i>, <i>y</i>, −1). Over (<i>y</i>, <i>z</i>) in <i>Q</i> take (0, <i>y</i>, <i>z</i>). Over (<i>x</i>, <i>z</i>) in <i>T</i> take (<i>x</i>, 0, <i>z</i>). Each of these points is in <i>M</i>, and each lies on one of the three sheets, so it is in <i>M</i>
          <sub>a</sub>. ∎
        </p>
        <p>
          So the three shadows do not determine the solid, and there are infinitely many solids that fit. For models the picture is only an analogy. A real explanation method is usually not a linear projection.
        </p>
      </Notes>
    </ShadowsStory>
  );
}
