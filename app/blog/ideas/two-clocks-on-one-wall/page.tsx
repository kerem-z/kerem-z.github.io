import type { Metadata } from "next";
import { ClocksStory } from "@/components/ideas/Clocks";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("two-clocks-on-one-wall");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <ClocksStory>
      <Notes
        refs={[
          <>M. Bennett, M. F. Schatz, H. Rockwood, and K. Wiesenfeld, “Huygens’s clocks”, <a href="https://doi.org/10.1098/rspa.2001.0888"><i>Proceedings of the Royal Society A</i> 458</a>, 2002, 563–579.</>,
          <>J. Pantaleone, “Synchronization of metronomes”, <a href="https://doi.org/10.1119/1.1501118"><i>American Journal of Physics</i> 70 (10)</a>, 2002, 992–1000.</>,
        ]}
      >
        <p>
          <b>The clocks are calculated.</b> Each pendulum has an angle <i>a</i> with <i>a″</i> = −<i>ω</i>² sin <i>a</i> − <i>μ</i>((<i>a</i>/<i>a</i>₀)² − 1)<i>a′</i> − <i>x″</i>. The second term gives a small push when the swing is small and takes something away when it is large, as a clockwork does, roughly. The beam has the place <i>x</i>, with <i>x″</i> = −<i>c x′</i> − <i>b</i>(<i>a₁″</i> + <i>a₂″</i>). Here <i>b</i> says how heavy the pendulums are next to the beam, and <i>c</i> how much the beam rubs. Nothing in the program says “together” or “against”. The two clocks also differ by about a quarter of a percent, because no two clocks are the same.
        </p>
        <p>
          <b>What I changed.</b> The real beam moves far less, and the real clocks need about half an hour. I made the coupling much stronger, so that you do not have to be ill to see it. On the light board both ways of swinging can last. Clocks that begin nearly together, or that are pushed, usually end together. If they begin almost exactly against each other, they can stay like that for a long time.
        </p>
        <p>
          <b>The ninety.</b> This is Yoshiki Kuramoto’s model: <i>θᵢ′</i> = <i>ωᵢ</i> + <i>K r</i> sin(<i>ψ</i> − <i>θᵢ</i>), where <i>r</i> and <i>ψ</i> are the length and the direction of the average of all. For infinitely many members whose paces follow a Lorentz distribution of width <i>γ</i>, the border is at <i>K</i> = 2<i>γ</i>. Here <i>γ</i> = 1/2, so it is at 1. With ninety members it is not sharp, and the average is never quite zero.
        </p>
        <p>
          <b>What is invented.</b> The old man, his cold, and the breathing at the end. That people fall into step with a clock is not something that I have checked.
        </p>
      </Notes>
    </ClocksStory>
  );
}
