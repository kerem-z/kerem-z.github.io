import type { Metadata } from "next";
import { Disagree, Salmon, SameNumber, Untrained } from "@/components/ideas/Xai";
import ideas from "@/components/ideas/ideas.module.css";
import { formatDate } from "@/lib/dates";
import { blogCards } from "@/lib/site";
import article from "../../article.module.css";

const post = blogCards.find((p) => p.slug === "what-is-wrong-with-xai-today")!;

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

const arxiv = (id: string, who: string, what: string, year: number) => <>{who}, <a href={`https://arxiv.org/abs/${id}`}>{what}</a>, {year}.</>;
const REFS: [string, React.ReactNode][] = [
  ["lipton", arxiv("1606.03490", "Z. C. Lipton", "The Mythos of Model Interpretability", 2016)],
  ["doshi", arxiv("1702.08608", "F. Doshi-Velez and B. Kim", "Towards a Rigorous Science of Interpretable Machine Learning", 2017)],
  ["krishna", arxiv("2202.01602", "S. Krishna et al.", "The Disagreement Problem in Explainable Machine Learning", 2022)],
  ["bilodeau", arxiv("2212.11870", "B. Bilodeau, N. Jaques, P. W. Koh, and B. Kim", "Impossibility Theorems for Feature Attribution", 2022)],
  ["adebayo", arxiv("1810.03292", "J. Adebayo et al.", "Sanity Checks for Saliency Maps", 2018)],
  ["yona", arxiv("2110.14297", "G. Yona and D. Greenfeld", "Revisiting Sanity Checks for Saliency Maps", 2021)],
  ["slack", arxiv("1911.02508", "D. Slack et al.", "Fooling LIME and SHAP", 2019)],
  ["turpin", arxiv("2305.04388", "M. Turpin et al.", "Language Models Don’t Always Say What They Think", 2023)],
  ["heap", arxiv("2501.17727", "T. Heap et al.", "Automated Interpretability Metrics Do Not Distinguish Trained and Random Transformers", 2025)],
  ["makelov", arxiv("2311.17030", "A. Makelov, G. Lange, and N. Nanda", "Is This the Subspace You Are Looking for? An Interpretability Illusion for Subspace Activation Patching", 2023)],
  ["meloux", arxiv("2502.20914", "M. Méloux et al.", "Everything, Everywhere, All at Once: Is Mechanistic Interpretability Identifiable?", 2025)],
  ["salmon", arxiv("2512.18792", "M. Méloux et al.", "The Dead Salmons of AI Interpretability", 2025)],
  ["mib", arxiv("2504.13151", "A. Mueller et al.", "MIB: A Mechanistic Interpretability Benchmark", 2025)],
  ["rudin", arxiv("1811.10154", "C. Rudin", "Stop Explaining Black Box Machine Learning Models for High Stakes Decisions and Use Interpretable Models Instead", 2018)],
  ["jacovi", arxiv("2004.03685", "A. Jacovi and Y. Goldberg", "Towards Faithfully Interpretable NLP Systems", 2020)],
];
const Cite = ({ k }: { k: string }) => <a href={`#ref-${k}`} aria-label={`Reference ${REFS.findIndex((r) => r[0] === k) + 1}`}>[{REFS.findIndex((r) => r[0] === k) + 1}]</a>;

export default function Page() {
  return (
    <main className={`${article.main} fade-up`}>
      <header className={article.header}>
        <h1 className={article.title}>{post.title}</h1>
        <p className={article.meta}><time dateTime={post.date}>{formatDate(post.date)}</time></p>
        <p className={article.deck}>We have many ways to make an explanation, and very few ways to find out that one is false.</p>
      </header>
      <div className="prose">
        <p>A bank says no to somebody, and this person asks why. The bank has a model, and next to the model it has a tool that explains the model. The tool draws a bar chart. Income is the longest bar. Everybody looks at the chart and feels a little better.</p>
        <p>I want to ask a boring question about this chart. What would have to be true for the chart to be wrong? If nobody in the room can answer, then the chart did not explain anything. It only looked like an explanation.</p>
        <p>I think that this is the main problem of explainable AI today. It is not that the methods are badly programmed. Most of them compute exactly what they promise. But what they promise is often not what we asked, and we have no habit of checking. Below are four small experiments. They are toys, and I say later what toys can and cannot show.</p>

        <h2>One person, three explanations</h2>
        <p>Here is a model that is so small that nobody needs an explanation for it. Income helps, but only up to 1. Savings help in proportion to this. Now three well-known methods explain the same score of the same person.</p>
        <Disagree />
        <p>With the first setting, the gradient says that income does not matter at all. This is correct: a little more income changes nothing, because the person is above the limit. The other two methods say that income matters most. This is also correct: without the income there would be no score. And if you move the reference person, the two change their answer again, although the model and the applicant are the same.</p>
        <p>None of them is broken. They answer three different questions, “what if a bit more”, “how did we come here from there”, and “what is each one’s fair share”. But the chart does not say which question it answers. In practice the methods do disagree, and Krishna and others asked data scientists what they do then <Cite k="krishna" />. The word “explanation” has covered different goals for a long time <Cite k="lipton" />, and the call to say first what the explanation is for is almost as old <Cite k="doshi" />.</p>

        <h2>The same explanation for opposite models</h2>
        <p>One can answer that we only have to choose a good method. Some methods come with axioms. For example, the attributions should add up to the difference between the output and the reference output. This sounds like a guarantee. So let us look at what it guarantees.</p>
        <SameNumber />
        <p>The number never moves. It is 1 when a little more of the feature helps, and it is 1 when a little more hurts. For a single feature this is not a trick of my curve. It follows from the axiom itself, since the whole difference has only one place to go.</p>
        <p>Bilodeau and others prove a much stronger form of this. For model classes that are rich enough, and neural networks are, a method that is complete and linear, like SHAP or integrated gradients, can fail to be better than random guessing when we use it to say how the model behaves near the input <Cite k="bilodeau" />. The theorem says “can”. It does not say that these methods always fail. But an axiom about the sum is not a promise about the person who will read the chart and try to earn a little more.</p>

        <h2>It looks right</h2>
        <p>With images there is another danger. We see the picture, we see the object in the heat map, and we are satisfied. The next network has random weights. It has learned nothing.</p>
        <Untrained />
        <p>The last picture shows the cup. It has to, because we multiplied by an image of a cup. Adebayo and others made this into a test. If you replace the weights of a model by random ones and the explanation stays nearly the same, then the explanation is not about what the model has learned <Cite k="adebayo" />. Some popular methods did not pass. There is an answer to this paper that one should also read, which says that part of the result comes from the tasks that were used <Cite k="yona" />. I like that this discussion exists. It is what a science looks like when a claim can lose.</p>
        <p>An explanation can also look right because somebody wants it to. Slack and others build a biased classifier for which LIME and SHAP show harmless reasons <Cite k="slack" />. And a language model that writes down its reasons can leave out the thing that really moved its answer <Cite k="turpin" />. A fluent reason is still only an output.</p>

        <h2>Opening the box does not save us</h2>
        <p>The natural reply is to stop describing the model from outside and to go in. This is mechanistic interpretability, and it is the part of the field that I like most. So I should be more careful with it, and not less.</p>
        <p>Inside a network there are very many directions, and we search them for one that fits our concept. Here is the same search in pure noise.</p>
        <Salmon />
        <p>If you look at enough neurons, one of them will always “encode” your concept. Méloux and others compare this with the famous dead salmon in the brain scanner, which seemed to react to photographs of people, and they ask that interpretability findings be treated like other statistical claims <Cite k="salmon" />.</p>
        <p>There are results of this kind for real models. Common scores for sparse autoencoders can be similar for a trained transformer and for a random one <Cite k="heap" />. An intervention on a subspace can change the output as we predicted, although the subspace is not what the model uses, because it wakes up a path that was asleep <Cite k="makelov" />. And for small networks one can list all candidates and find several different circuits and algorithms that explain the same behavior equally well <Cite k="meloux" />. So even a causal test gives us an explanation, and not yet the explanation.</p>

        <h2>What I would like to see instead</h2>
        <p>I do not think that we should stop. I think that an explanation should be written like a claim that can lose. Before we show the chart, we write down five things.</p>
        <ol>
          <li><b>The question.</b> Who asks, and what will they do with the answer?</li>
          <li><b>The claim.</b> One sentence about the model that is true or false. “If the income rises by 10% and nothing else changes, the decision stays the same.”</li>
          <li><b>The test.</b> An intervention for which the claim predicts the result, on cases that were not used to find it.</li>
          <li><b>The null.</b> What the same method says about a random model, or about noise.</li>
          <li><b>The rival.</b> The best other explanation that passes the same test, and what would separate the two.</li>
        </ol>
        <p>For many questions the test alone is already the answer. If we want to know what happens with more income, we can change the income and ask the model. Bilodeau and others make the same point <Cite k="bilodeau" />. And where the decision is serious and a simple model is good enough, we can use the simple model, as Rudin says <Cite k="rudin" />. Benchmarks with known answers, like MIB <Cite k="mib" />, are a step in this direction for the inside of models.</p>

        <h2>Where I may be wrong</h2>
        <p>My four toys show that these failures are possible, and not how often they happen in real systems. A bar chart that is not faithful can still help an engineer to find a bug, if they check the bug afterwards. Faithfulness is also not yes or no, and it may be better to ask for how much and for which inputs <Cite k="jacovi" />. And perhaps I ask too much. We accept explanations from people every day, and we almost never test them.</p>
        <p>But we can ask people a second question. If the chart cannot answer a second question, we should at least know what the first one was.</p>
      </div>
      <h2 className={ideas.head}>References</h2>
      <ol className={ideas.refs}>{REFS.map(([k, r]) => <li key={k} id={`ref-${k}`}>{r}</li>)}</ol>
    </main>
  );
}
