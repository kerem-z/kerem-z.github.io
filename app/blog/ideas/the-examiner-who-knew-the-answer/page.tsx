import type { Metadata } from "next";
import { ExaminerStory } from "@/components/ideas/Examiner";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("the-examiner-who-knew-the-answer");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <ExaminerStory>
      <Notes
        refs={[
          <>J. Hewitt and P. Liang, “Designing and Interpreting Probes with Control Tasks”, 2019, <a href="https://arxiv.org/abs/1909.03368">arXiv:1909.03368</a>.</>,
        ]}
      >
        <p>
          <b>The machine is not a real network.</b> There are 60 words. Each of them has a fixed pattern of 64 random numbers, and every time that it is seen, a little noise is added. In the machine that knows it, the first number is replaced by the answer, with some noise. In the other one the answer is not used at all. So here we know for certain what is inside, and in a real network we do not.
        </p>
        <p>
          <b>The examiner is really trained,</b> in your browser, when you move the slider. He is linear. He learns from six examples of every word and is examined with five new ones. The words are the same in both, and this is the point: whoever recognizes the word does not have to understand anything.
        </p>
        <p>
          <b>The dice.</b> The nonsense subject takes the right answers and shuffles them among the words. In both subjects one half of the words has each answer, so guessing gives 50%. With one shuffling and 60 words, a small examiner can still be some points above or below it by chance.
        </p>
        <p>
          <b>What it does not show.</b> A large difference between the marks means that the answer can be read easily. It does not mean that the machine uses it. For this one has to change something inside and look at what comes out.
        </p>
      </Notes>
    </ExaminerStory>
  );
}
