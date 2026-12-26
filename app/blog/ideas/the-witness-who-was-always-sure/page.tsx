import type { Metadata } from "next";
import { WitnessStory } from "@/components/ideas/Witness";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("the-witness-who-was-always-sure");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <WitnessStory>
      <Notes
        refs={[
          <>G. W. Brier, “Verification of Forecasts Expressed in Terms of Probability”, <a href="https://doi.org/10.1175/1520-0493(1950)078%3C0001:VOFEIT%3E2.0.CO;2"><i>Monthly Weather Review</i> 78 (1)</a>, 1950, 1–3.</>,
          <>C. Guo, G. Pleiss, Y. Sun, and K. Q. Weinberger, “On Calibration of Modern Neural Networks”, 2017, <a href="https://arxiv.org/abs/1706.04599">arXiv:1706.04599</a>.</>,
        ]}
      >
        <p>
          <b>The witness is a formula.</b> Every case has a strength <i>z</i>, and most of them are around 1. The witness is right with the probability 1 / (1 + <i>e</i><sup>−<i>z</i></sup>) if <i>z</i> is positive, and he says 1 / (1 + <i>e</i><sup>−<i>kz</i></sup>). The slider is <i>k</i>. It moves what he says and never which side he takes. This is why he is right equally often at every volume.
        </p>
        <p>
          <b>The circles</b> collect the cases for which he says nearly the same. A large circle is many cases. The vertical line is the distance to honesty.
        </p>
        <p>
          <b>The fine.</b> If somebody believes <i>p</i> and says <i>q</i>, he expects to pay <i>p</i>(1 − <i>q</i>)² + (1 − <i>p</i>)<i>q</i>². This is equal to (<i>q</i> − <i>p</i>)² + <i>p</i>(1 − <i>p</i>), so the cheapest <i>q</i> is <i>p</i>. A fine with this property is called proper. The simple distance without the square does not have it: there the cheapest answer to 70% is to say 100%.
        </p>
        <p>
          <b>The second witness</b> shows that being calibrated is not the same as knowing something. The fine sees the difference. He pays more than the first one with the right volume.
        </p>
      </Notes>
    </WitnessStory>
  );
}
