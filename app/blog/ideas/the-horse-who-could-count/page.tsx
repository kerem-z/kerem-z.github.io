import type { Metadata } from "next";
import { HansStory } from "@/components/ideas/Hans";
import { idea } from "@/components/ideas/list";
import { Notes } from "@/components/ideas/Notes";

const { title, description } = idea("the-horse-who-could-count");

export const metadata: Metadata = { title, description };

export default function Page() {
  return (
    <HansStory>
      <Notes
        refs={[
          <>O. Pfungst, <i>Clever Hans (The Horse of Mr. von Osten)</i>, trans. C. L. Rahn, Henry Holt, 1911. German original 1907. <a href="https://www.gutenberg.org/ebooks/33936">Project Gutenberg</a>.</>,
          <>S. Lapuschkin, S. Wäldchen, A. Binder, G. Montavon, W. Samek, and K.-R. Müller, “Unmasking Clever Hans predictors and assessing what machines really learn”, <i>Nature Communications</i> 10, 2019. <a href="https://doi.org/10.1038/s41467-019-08987-4">doi:10.1038/s41467-019-08987-4</a>.</>,
        ]}
      >
        <p>
          The horse, the owner, the commission, and the experiments are real. The last evening in the yard is invented, and so is the cat. The two numbers come from the series with large blinders. Hans gave 50 right answers in 56 tests in which he saw the questioner, and 2 in 35 tests in which he did not. Another 11 tests were left undecided.
        </p>
        <p>
          The classifier with the text in the corner is the Fisher vector model of Lapuschkin and others, trained on the PASCAL VOC 2007 images. They removed the text from horse images and the score fell. They put it on the image of a car and the answer became “horse”. A deep network trained on the same task did not depend on the text in this way. The heat map in the story is drawn by hand and shows only the idea.
        </p>
        <p>
          The face of Wilhelm von Osten is a pencil version of a <a href="https://commons.wikimedia.org/wiki/File:Krall_Wilhelm_von_Osten_2.jpg">photograph by Karl Krall</a>, 1909, public domain. I found no free photograph of Oskar Pfungst, so his face is invented.
        </p>
      </Notes>
    </HansStory>
  );
}
