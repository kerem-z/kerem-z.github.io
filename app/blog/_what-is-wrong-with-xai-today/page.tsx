import type { Metadata } from "next";
import Link from "next/link";
import { Circuits } from "@/components/essay/more";
import { Stamp } from "@/components/essay/Stamp";
import { Disagree, Salmon, SameNumber, Untrained } from "@/components/ideas/Xai";
import ideas from "@/components/ideas/ideas.module.css";
import { formatDate } from "@/lib/dates";
import article from "../../article.module.css";

/** Not on the site: Next.js makes no page from a folder that starts with "_". To publish, rename the folder and move this card to blogCards. */
const post = {
  slug: "what-is-wrong-with-xai-today",
  title: "What is wrong with XAI today?",
  description:
    "We have many ways to make an explanation, and few ways to find out that one is false. An essay with five small experiments that you can break yourself.",
  href: "/blog/what-is-wrong-with-xai-today/",
  image: "/thumbs/xai.webp",
  date: "2026-12-20",
  categories: ["Explainable AI"],
  subcategories: ["Philosophy of AI"],
};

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
  ["sutter", arxiv("2507.08802", "D. Sutter, J. Minder, T. Hofmann, and T. Pimentel", "The Non-Linear Representation Dilemma: Is Causal Abstraction Enough for Mechanistic Interpretability?", 2025)],
  ["geiger", arxiv("2106.02997", "A. Geiger, H. Lu, T. Icard, and C. Potts", "Causal Abstractions of Neural Networks", 2021)],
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
        <p>A bank says no to somebody, and this person asks why. The bank has a model, and next to the model it has a tool that explains the model. The tool draws a bar chart. Income is the longest bar. Everybody looks at the chart and feels a little better, except the person, who still has no apartment.</p>
        <p>I want to ask a boring question about this chart. What would have to be true for the chart to be wrong? If nobody in the room can answer, then the chart did not explain anything. It performed an explanation, the way a waiter performs being sorry.</p>
        <p>I think that this is the main problem of explainable AI today. It is not that the methods are badly programmed. Most of them compute exactly what they promise. But what they promise is often not what we asked, and we have no habit of checking. There is a difference between a method that gives answers and a method that can be caught, and the field has built very many of the first kind.</p>
        <p>Below are five small experiments that you can break yourself, and three facts with proofs of a few lines. The experiments are toys, and I say later what toys can and cannot show. The proofs are not toys. They are short because the problem is not deep. It is only uncomfortable.</p>

        <h2>One person, three explanations</h2>
        <p>Here is a model that is so small that nobody needs an explanation for it. Income helps, but only up to 1. Savings help in proportion to this. Now three well-known methods explain the same score of the same person.</p>
        <Disagree />
        <p>With the first setting, the gradient says that income does not matter at all. This is correct: a little more income changes nothing, because the person is above the limit. The other two methods say that income matters most. This is also correct: without the income there would be no score. And if you move the reference person, the two change their answer again, although the model and the applicant are the same.</p>
        <p>None of them is broken. They answer three different questions, “what if a bit more”, “how did we come here from there”, and “what is each one’s fair share”. But the chart does not say which question it answers. In practice the methods do disagree, and Krishna and others asked data scientists what they do then <Cite k="krishna" />. The word “explanation” has covered different goals for a long time <Cite k="lipton" />, and the call to say first what the explanation is for is almost as old <Cite k="doshi" />.</p>

        <h2>The same explanation for opposite models</h2>
        <p>One can answer that we only have to choose a good method. Some methods come with axioms. For example, the attributions should add up to the difference between the output and the reference output. This sounds like a guarantee. So let us look at what it guarantees.</p>
        <SameNumber />
        <p>The number never moves. It is 1 when a little more of the feature helps, and it is 1 when a little more hurts. For a single feature this is not a trick of my curve.</p>
        <p><b>Fact 1.</b> <i>Let an attribution method satisfy the sum axiom, so that the attributions of f at x add up to f(x) − f(r) for the reference r. Then for functions of one variable the method gives the same answer to f and g whenever f(x) = g(x) and f(r) = g(r), even if one of them rises at x and the other one falls.</i></p>
        <p><i>Proof.</i> With one variable there is one attribution, and the axiom says that it is f(x) − f(r) = g(x) − g(r). ∎</p>
        <Stamp name="sumaxiom">For any numbers that can be subtracted. The rising and the falling are not in the formal statement. The theorem does not see them, and that is the complaint.</Stamp>
        <p>The axiom that was sold as a guarantee is the thing that removes the information. The person with the chart asks “what if I earn a little more?”, and the chart has thrown away exactly the part of the function that knows.</p>
        <p>Bilodeau and others prove a much stronger form of this. For model classes that are rich enough, and neural networks are, a method that is complete and linear, like SHAP or integrated gradients, can fail to be better than random guessing when we use it to say how the model behaves near the input <Cite k="bilodeau" />. The theorem says “can”. It does not say that these methods always fail. But an axiom about the sum is not a promise about the person who will read the chart and try to earn a little more.</p>

        <h2>It looks right</h2>
        <p>With images there is another danger. We see the picture, we see the object in the heat map, and we are satisfied. The next network has random weights. It has learned nothing.</p>
        <Untrained />
        <p>The last picture shows the cup. It has to, because we multiplied by an image of a cup. Adebayo and others made this into a test. If you replace the weights of a model by random ones and the explanation stays nearly the same, then the explanation is not about what the model has learned <Cite k="adebayo" />. Some popular methods did not pass. There is an answer to this paper that one should also read, which says that part of the result comes from the tasks that were used <Cite k="yona" />. I like that this discussion exists. It is what a science looks like when a claim can lose.</p>
        <p>An explanation can also look right because somebody wants it to. Slack and others build a biased classifier for which LIME and SHAP show harmless reasons <Cite k="slack" />. And a language model that writes down its reasons can leave out the thing that really moved its answer <Cite k="turpin" />. A fluent reason is still only an output. We know this from people. Ask somebody why they did not call back, and you will get a complete explanation with good local accuracy.</p>

        <h2>Opening the box does not save us</h2>
        <p>The natural reply is to stop describing the model from outside and to go in. This is mechanistic interpretability, and it is the part of the field that I like most. So I should be more careful with it, and not less.</p>
        <p>Inside a network there are very many directions, and we search them for one that fits our concept. Here is the same search in pure noise.</p>
        <Salmon />
        <p>If you look at enough neurons, one of them will always “encode” your concept. Méloux and others compare this with the famous dead salmon in the brain scanner, which seemed to react to photographs of people, and they ask that interpretability findings be treated like other statistical claims <Cite k="salmon" />.</p>
        <p>One can say how bad it is. Suppose that the concept is a list of yes and no for n images, and that a neuron with no meaning answers each image by a fair coin.</p>
        <p><b>Fact 2.</b> <i>Among m such neurons, the expected number that agree with the concept on all n images is m · 2<sup>−n</sup>.</i></p>
        <p><i>Proof.</i> Each one agrees with probability 2<sup>−n</sup>, and expectations add, even when the neurons depend on each other. ∎</p>
        <p>With 16 images and 65,536 neurons you should expect one perfect neuron. It is a wonderful neuron. It has a name by the end of the afternoon and a figure in the paper, and it is a coin. The images are the easy part to count. It is harder to count how many layers, thresholds, and definitions of the concept somebody tried before the figure looked good, because that number is not in the paper.</p>
        <p>There are results of this kind for real models. Common scores for sparse autoencoders can be similar for a trained transformer and for a random one <Cite k="heap" />. An intervention on a subspace can change the output as we predicted, although the subspace is not what the model uses, because it wakes up a path that was asleep <Cite k="makelov" />. And for small networks one can list all candidates and find several different circuits and algorithms that explain the same behavior equally well <Cite k="meloux" />. So even a causal test gives us an explanation, and not yet the explanation.</p>
        <p>Here is the smallest case that I could find. Two switches, two hidden units, one output. The network says yes when exactly one switch is on. Three stories about its inside predict this perfectly.</p>
        <Circuits />
        <p>The first column is behavior, and it can never decide. The other two are interventions, and a good one ends the discussion in one click. But look at <i>why</i> it ended. We had only three stories. The experiment did not show that the last one is true. It showed that the other two are false, and everybody who has read a detective novel knows what happens when the list of suspects was too short.</p>
        <p>And there is a trap one step further. We do not compare the network with the story directly. We first choose a map that says which inner state counts as which part of the story. How free are we in this choice?</p>
        <p><b>Fact 3.</b> <i>Suppose that a layer gives different states to different inputs, on a finite set of inputs. Then for every function V of the input there is a map from the states of the layer to the values of V that is right on all inputs.</i></p>
        <p><i>Proof.</i> Send the state of input x to V(x). Different inputs have different states, so nobody is sent to two places. ∎</p>
        <Stamp name="represents">The inputs do not even have to be finitely many. The map is found with the axiom of choice, which is a polite name for “somebody will find one”.</Stamp>
        <p>So “the network represents V” is true for every V: the depth of the sentence, the mood of the author, the weather in Ankara if it is a function of the input. The claim gets a content only when we restrict the map, for example to linear ones. Sutter and others show that the same thing happens to the stronger, causal version of the claim <Cite k="geiger" />: if the map may be arbitrary, then under mild assumptions every algorithm can be matched with every network that solves the task <Cite k="sutter" />. The restriction does all the work, and it is usually one sentence in the appendix. (Philosophers had this theorem in 1988, about a stone. It is in <Link href="/blog/shapes-under-the-door/">the room</Link>, in Section 5.)</p>

        <h2>What I would like to see instead</h2>
        <p>I do not think that we should stop. I think that an explanation should be written like a claim that can lose. Before we show the chart, we write down five things.</p>
        <ol>
          <li><b>The question.</b> Who asks, and what will they do with the answer?</li>
          <li><b>The claim.</b> One sentence about the model that is true or false. “If the income rises by 10% and nothing else changes, the decision stays the same.”</li>
          <li><b>The test.</b> An intervention for which the claim predicts the result, on cases that were not used to find it.</li>
          <li><b>The null.</b> What the same method says about a random model, or about noise.</li>
          <li><b>The rival.</b> The best other explanation that passes the same test, and what would separate the two.</li>
        </ol>
        <p>The fourth and the fifth are the ones that hurt, so they are the ones that are missing. A null costs one more run and can kill the paper. A rival has to be invented by the person who least wants it to exist. There is an old idea in the philosophy of science, due to Deborah Mayo in its modern form, which says it in one line: a claim is supported by a test only to the degree that the test would probably have failed if the claim were false. Go through your last figure with this sentence, but not in the evening.</p>
        <p>For many questions the test alone is already the answer. If we want to know what happens with more income, we can change the income and ask the model. Bilodeau and others make the same point <Cite k="bilodeau" />. And where the decision is serious and a simple model is good enough, we can use the simple model, as Rudin says <Cite k="rudin" />. Benchmarks with known answers, like MIB <Cite k="mib" />, are a step in this direction for the inside of models.</p>

        <h2>Where I may be wrong</h2>
        <p>My toys show that these failures are possible, and not how often they happen in real systems. The three facts are about worst cases and free choices, and real methods are not free to be arbitrarily bad. A bar chart that is not faithful can still help an engineer to find a bug, if they check the bug afterwards. Faithfulness is also not yes or no, and it may be better to ask for how much and for which inputs <Cite k="jacovi" />. And perhaps I ask too much. We accept explanations from people every day, and we almost never test them.</p>
        <p>The strongest objection is another one. Somebody could say: you ask an explanation to be a scientific claim, but the person at the bank does not want a claim. They want to be treated like somebody to whom reasons are owed. This is true, and I have no toy for it. But it makes the matter worse. If a reason is owed and a chart is paid, then a wrong chart is not a failed experiment. It is a polite form of not answering, and it scales.</p>
        <p>With people we have at least one thing left. We can ask a second question and watch the face. If the chart cannot answer a second question, we should at least know what the first one was.</p>
      </div>
      <h2 className={ideas.head}>References</h2>
      <ol className={ideas.refs}>{REFS.map(([k, r]) => <li key={k} id={`ref-${k}`}>{r}</li>)}</ol>
    </main>
  );
}
