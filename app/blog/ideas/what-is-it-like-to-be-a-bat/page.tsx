import type { Metadata } from "next";
import { BatStory } from "@/components/ideas/Bat";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("what-is-it-like-to-be-a-bat");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <BatStory>
      <Notes
        refs={[
          <>T. Nagel, “What Is It Like to Be a Bat?”, <a href="https://doi.org/10.2307/2183914"><i>The Philosophical Review</i> 83 (4)</a>, 1974, 435–450.</>,
          <>L. Thaler, S. R. Arnott, and M. A. Goodale, “Neural Correlates of Natural Human Echolocation in Early and Late Blind Echolocation Experts”, <a href="https://doi.org/10.1371/journal.pone.0020162"><i>PLoS ONE</i> 6 (5)</a>, 2011, e20162.</>,
          <>A. J. Corcoran, J. R. Barber, and W. E. Conner, “Tiger Moth Jams Bat Sonar”, <a href="https://doi.org/10.1126/science.1174096"><i>Science</i> 325</a>, 2009, 325–327.</>,
        ]}
      >
        <p>
          <b>What Nagel says.</b> He does not say that bats are magical, and he does not claim to prove that physicalism is false. He says that an organism has conscious experience if there is something that it is like to be that organism, for the organism. This is tied to one point of view, and an objective description tries to leave every point of view behind. So we do not yet understand how the one could be the other. The old man on the ceiling is close to his own example: imagining this tells me only what it would be like for me to behave like a bat.
        </p>
        <p>
          <b>What the dark page does.</b> The white lines appear in the order in which a sound would come back from them. But the time is stretched, the call is much lower than a real one, and the room is flat. Above all, it is still a picture. It shows which information is in an echo, and it says nothing about how it feels to have it. That is the point of the story, so please do not take the drawing as an answer.
        </p>
        <p>
          <b>What is open.</b> Some philosophers think that science can say more about the experience of a bat than Nagel expects, and others think that the question is not a good one. The story does not decide this. The old man, his visitor, and the thoughts of the bat are invented.
        </p>
        <p>
          <b>The portrait.</b> Thomas Nagel, 1978, a pencil version of a <a href="https://commons.wikimedia.org/wiki/File:Thomas_Nagel_(cropped).jpg">photograph uploaded by Nagelt</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. A small program drew it, and my version has the same licence.
        </p>
      </Notes>
    </BatStory>
  );
}
