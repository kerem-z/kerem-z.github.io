import type { Metadata } from "next";
import { TypesStory } from "@/components/ideas/Types";
import { Notes } from "@/components/ideas/Notes";
import { blogCards } from "@/lib/site";

const post = blogCards.find((p) => p.slug === "the-box-that-was-in-itself")!;

export const metadata: Metadata = {
  title: post.title,
  description: post.description,
  openGraph: {
    type: "article",
    title: post.title,
    description: post.description,
    url: post.href,
    publishedTime: post.date,
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },
};

export default function Page() {
  return (
    <TypesStory>
      <Notes
        refs={[
          <>B. Russell, “Mathematical Logic as Based on the Theory of Types”, <i>American Journal of Mathematics</i> 30 (3), 1908, 222–262.</>,
          <>J. van Heijenoort (ed.), <i>From Frege to Gödel</i>, Harvard University Press, 1967. It contains the two letters of June 1902.</>,
          <>A. Church, “A Formulation of the Simple Theory of Types”, <i>Journal of Symbolic Logic</i> 5 (2), 1940, 56–68.</>,
          <>W. A. Howard, “The Formulae-as-Types Notion of Construction”, in <i>To H. B. Curry: Essays on Combinatory Logic, Lambda Calculus and Formalism</i>, 1980, 479–490.</>,
          <>L. S. van Benthem Jutting, <i>Checking Landau’s “Grundlagen” in the Automath System</i>, <a href="https://ir.cwi.nl/pub/13104">Mathematical Centre Tracts 83</a>, 1979.</>,
          <>P. Wadler, “Propositions as Types”, <a href="https://cacm.acm.org/research/propositions-as-types/"><i>Communications of the ACM</i> 58 (12)</a>, 2015.</>,
          <>The Rocq developers, <a href="https://rocq-prover.org/refman/history.html">Early history of Coq</a>.</>,
          <>The Lean community, <a href="https://leanprover-community.github.io/blog/posts/lte-final">Completion of the Liquid Tensor Experiment</a>, 2022.</>,
        ]}
      >
        <p>
          The dates and the works are real, and so are four of the faces. They are photographs, turned into dots of light; the backgrounds are gone and nothing in the faces was changed. For Alonzo Church and Haskell Curry I found no photograph that is free to use, so you see something that they wrote. The student is invented, so she has no face, only the sign that Lean writes before the thing that is left to prove. The jokes are mine, too.
        </p>
        <p>
          <b>The paradox.</b> Let <i>R</i> be the set of all <i>x</i> with <i>x</i> ∉ <i>x</i>. If every property gives a set, then <i>R</i> ∈ <i>R</i> holds if and only if <i>R</i> ∉ <i>R</i>. In Frege’s system this followed from his Basic Law V. In type theory a predicate on <i>α</i> has the type <i>α</i> → Prop, so <i>s s</i> would need <i>α</i> = (<i>α</i> → Prop), and no simple type is a solution of this.
        </p>
        <p>
          <b>What comes back.</b> Girard’s paradox is closer to the paradox of Burali-Forti about the order of all orders than to Russell’s. The story calls it the same box because the reason is the same: one collection is a member of what it collects. Lean has <code>Type : Type 1</code>, <code>Type 1 : Type 2</code>, and so on for this reason.
        </p>
        <p>
          <b>The proof.</b> The proof of <i>p</i> ∧ <i>q</i> → <i>q</i> ∧ <i>p</i> and the last example were run in Lean 4.34.1. The error messages are the ones that Lean gives, and I made them shorter. What the machine checks is that the term has the stated type. Whether the statement says what we wanted to say is still our problem.
        </p>
        <p>
          <b>The photographs.</b> Bertrand Russell, 1907, <a href="https://commons.wikimedia.org/wiki/File:Russell1907-2.jpg">photographer unknown</a>, public domain. Gottlob Frege, about 1905, by <a href="https://commons.wikimedia.org/wiki/File:Gottlob_Frege_(Emil_Tesch).png">Emil Tesch</a>, public domain. N. G. de Bruijn, 1947, from the <a href="https://commons.wikimedia.org/wiki/File:Prof._dr._N._G._de_Bruyn,_1947.jpg">almanac of the students in Delft</a>, listed as public domain. Per Martin-Löf, 2007, by <a href="https://commons.wikimedia.org/wiki/File:Per_Martin-Lof_May_2007_(cropped).jpg">Andrej Bauer</a>, <a href="https://creativecommons.org/licenses/by-sa/2.5/si/deed.en">CC BY-SA 2.5 SI</a>; my version with dots has the same licence.
        </p>
        <p>
          <b>What is missing.</b> Much. Ramsey, Tarski, Gödel, Heyting, Milner, LCF, HOL, Isabelle, Nuprl, Agda, and homotopy type theory would each need a chapter. The order of the chapters is also not exactly the order of the years.
        </p>
      </Notes>
    </TypesStory>
  );
}
