export type Idea = { slug: string; title: string; description: string };

/** Drafts that can be read. Each one is app/blog/ideas/<slug>/page.tsx. */
export const IDEAS: Idea[] = [
  { slug: "the-horse-who-could-count", title: "The horse who could count", description: "Clever Hans, and a machine that finds horses in photographs. You choose the experiment, and the horse taps." },
  { slug: "the-tortoise-was-not-convinced", title: "The tortoise was not convinced", description: "Lewis Carroll’s story about why a rule is not one more sentence. You write the notebook." },
  { slug: "the-needle-and-the-storm", title: "The needle and the storm", description: "A barometer, a harbor, and the difference between seeing and doing. You hold the needle." },
  { slug: "three-honest-shadows", title: "Three honest shadows", description: "One solid, three lamps, three true explanations. The solid is real 3D, and you can turn it and carve it." },
  { slug: "the-box-that-was-in-itself", title: "The box that was in itself", description: "A history of types, from Russell’s letter to Lean. You move the box, join the functions, and finish a proof." },
  { slug: "what-is-wrong-with-xai-today", title: "What is wrong with XAI today?", description: "An essay with four small experiments. You can break each explanation yourself." },
];

/** Not written yet. */
export const NEXT: { title: string; description: string; tool: string }[] = [
  { title: "One grain less", description: "A heap of sand and the sorites paradox. The reader takes grains away and must say when it stops being a heap, then sees where they stopped the last time.", tool: "a falling sand simulation in WebGPU" },
  { title: "What is it like to be a bat", description: "Nagel’s question on a black page. A click sends out a sound, and the room shows itself only through the echo.", tool: "Web Audio with stereo panning" },
  { title: "The ship that you repaired", description: "The ship of Theseus, one plank for every visit. The page remembers which planks the reader has replaced, and one day none of the old ones is left.", tool: "local storage and scroll-driven CSS animation" },
  { title: "Two boxes", description: "Newcomb’s problem with a small predictor that runs in the browser. It watches how the reader scrolls, makes its guess, closes the box, and only then asks.", tool: "a small model on the device, with no data sent" },
  { title: "A door that opens for proofs", description: "Propositions as types. Each door has a type, and only a program of that type opens it. One door has no key, and the story is about why.", tool: "a small type checker in the page" },
  { title: "The same water", description: "Twin Earth on two halves of the screen. Everything is equal, down to the pixels, and the story asks what is different.", tool: "the View Transitions API between the two worlds" },
];

export const idea = (slug: string) => IDEAS.find((i) => i.slug === slug)!;
