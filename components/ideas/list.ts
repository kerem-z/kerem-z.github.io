/** claude: the day on which Claude wrote it alone. Such a story has the tag "Claude". */
export type Idea = { slug: string; image: string; title: string; description: string; claude?: string };

/** Drafts that can be read. Each one is app/blog/ideas/<slug>/page.tsx. A finished one moves to app/blog/<slug>/ and to blogCards in lib/site.ts. */
export const IDEAS: Idea[] = [
  { slug: "what-is-it-like-to-be-a-bat", image: "/thumbs/bat.webp", title: "What is it like to be a bat?", description: "An old man, a visitor, and a question from 1974. In pencil, until somebody turns off the light. Then you have only your voice." },
  { slug: "the-horse-who-could-count", image: "/thumbs/horse.webp", title: "The horse who could count", description: "Clever Hans, and a machine that finds horses in photographs. You choose the experiment, and the horse taps." },
  { slug: "the-tortoise-was-not-convinced", image: "/thumbs/tortoise.webp", title: "The tortoise was not convinced", description: "Lewis Carroll’s story about why a rule is not one more sentence. You write the notebook." },
  { slug: "the-needle-and-the-storm", image: "/thumbs/needle.webp", title: "The needle and the storm", description: "A barometer, a harbor, and the difference between seeing and doing. You hold the needle." },
  { slug: "three-honest-shadows", image: "/thumbs/shadows.webp", title: "Three honest shadows", description: "One solid, three lamps, three true explanations. The solid is real 3D, and you can turn it and carve it." },
  { slug: "the-house-without-a-ground-floor", image: "/thumbs/house.webp", title: "The house without a ground floor", description: "Every “because” needs another one. A pencil drawing with a tortoise, endless stairs, and a tune that only climbs. You turn the house." },
  { slug: "the-shovel-and-the-chicken", image: "/thumbs/shovel.webp", title: "The shovel and the chicken", description: "A brain in two halves, a trick with two pictures, and a language model. They all have very good reasons." },
  { slug: "one-grain-less", image: "/thumbs/grain.webp", title: "One grain less", description: "A heap of a thousand grains. You take them away and say when it stops, and then you put them back." },
  { slug: "six-arms-one-diary", image: "/thumbs/snow.webp", title: "Six arms, one diary", description: "The arms of a snow crystal look the same, and nothing tells them to. You draw the weather, and the crystal keeps it.", claude: "2026-12-26" },
  { slug: "does-it-hold", image: "/thumbs/loom.webp", title: "Does it hold?", description: "A cloth is a table of zeros and ones, and some tables only look like a cloth. Pull at them. (With a short proof.)", claude: "2026-12-26" },
  { slug: "the-comma-that-nobody-wanted", image: "/thumbs/comma.webp", title: "The comma that nobody wanted", description: "Every piano is a little out of tune, because 3 is odd. You decide who pays, and you can hear it.", claude: "2026-12-26" },
];

/** Not written yet. */
export const NEXT: { group: string; items: { title: string; description: string; tool: string }[] }[] = [
  {
    group: "Explainable AI",
    items: [
      { title: "Two hundred good models", description: "A bank has two hundred models that are equally good, and each one says no to you for another reason. The reader picks the model, so the reader picks the reason. (Breiman called this the Rashomon effect.)", tool: "small decision trees that are trained in the page" },
      { title: "The neuron with four jobs", description: "One neuron works for a cat, a car, a comma, and the word “because”, and it is tired. A story about superposition, with more ideas than places to put them.", tool: "a toy autoencoder that learns while you scroll, in WebGPU" },
      { title: "The smallest change", description: "“You would have got the loan if you were two years younger.” What is the nearest world in which the answer is yes, and who measures how near it is? With David Lewis at the counter.", tool: "a map of possible applicants that can be dragged" },
      { title: "Who scored the goal", description: "Eleven players, one goal, and a fair way to share the fame. The reader sends players off the field, one by one, until Shapley’s formula has built itself.", tool: "a pencil football match and 2,048 coalitions" },
      { title: "The clock that could add", description: "A small network learns to add on a clock, after a very long time in which it learns nothing. Inside there are circles. A story about grokking, and about how one finds out what a machine has understood.", tool: "a trained network in the browser, with its weights as a drawing" },
      { title: "The map as large as the country", description: "Borges tells of a map that is as big as the empire. An explanation that leaves nothing out is the model again. The reader folds the map and sees what is lost with every fold.", tool: "a pencil map that folds, in WebGL" },
      { title: "The witness who was always sure", description: "A model says 99% to everything, also to noise. A trial in pencil, with a cat as the judge, about confidence and being right.", tool: "a calibration curve that the reader bends" },
      { title: "The empty chair at the table", description: "How much did this feature matter? Take it away and look. But what does an empty chair look like? Zero, the average, or a guest from another party. A story about baselines.", tool: "a dinner with guests that can be moved" },
    ],
  },
  {
    group: "Philosophy",
    items: [
      { title: "The ship that you repaired", description: "The ship of Theseus, one plank for every visit. The page remembers which planks the reader has replaced, and one day none of the old ones is left.", tool: "local storage and scroll-driven CSS animation" },
      { title: "The rabbit in the grass", description: "Somebody points and says “gavagai”. Rabbit? A part of a rabbit? A moment of a rabbit? The reader learns Quine’s language by pointing, and every new example fits all three.", tool: "a pencil meadow in which one can point" },
      { title: "Green until Tuesday", description: "All emeralds so far are green. They are also all grue. Goodman’s riddle with the clock of the reader’s own computer: at a certain moment the page keeps its promise.", tool: "the clock of the visitor and CSS color functions" },
      { title: "The beetle in the box", description: "Everybody has a box with a beetle, and nobody can look into another box. The word works very well. After Wittgenstein, with some boxes that are empty.", tool: "two browser windows that talk to each other" },
      { title: "The man who could not forget", description: "Funes remembers every leaf of every tree, and so he has no word for tree. A story after Borges about what one must lose to have a thought.", tool: "a drawing that gets more exact until nothing can be seen" },
      { title: "The demon at breakfast", description: "Laplace’s demon knows where every atom is, up to one tiny error. The reader makes the error, and the breakfast changes. A story about knowing the law and not the future.", tool: "two copies of one simulation, side by side" },
      { title: "The coin and the long sleep", description: "Beauty sleeps, a coin falls, and somebody wakes her once or twice. How sure should she be? The reader is Beauty for a hundred nights, and keeps a diary.", tool: "a pencil bedroom and a real random coin" },
      { title: "The same water", description: "Twin Earth on two halves of the screen. Everything is equal, down to the pixels, and the story asks what is different.", tool: "the View Transitions API between the two worlds" },
      { title: "Two boxes", description: "Newcomb’s problem with a small predictor that runs in the browser. It watches how the reader scrolls, makes its guess, closes the box, and only then asks.", tool: "a small model on the device, with no data sent" },
    ],
  },
  {
    group: "Logic and types",
    items: [
      { title: "A door that opens for proofs", description: "Propositions as types. Each door has a type, and only a program of that type opens it. One door has no key, and the story is about why.", tool: "a small type checker in the page" },
      { title: "The path that was a proof", description: "Two ways from the harbor to the church. Are they the same way? If you can pull one onto the other, that is a proof that they are, and there may be more than one such proof. A walk to homotopy type theory.", tool: "a rope on a pencil landscape with a lake in it" },
      { title: "The hotel is full", description: "Hilbert’s hotel at night, drawn by an unsteady hand. There is always one more room, until a guest arrives with a list that nobody can number.", tool: "a corridor without an end, in one CSS perspective" },
      { title: "The barber’s day off", description: "The barber shaves everybody who does not shave himself. The story follows his beard for one week. It cannot be drawn, and the page tries.", tool: "a pencil drawing that contradicts itself between two frames" },
    ],
  },
];

export const idea = (slug: string) => IDEAS.find((i) => i.slug === slug)!;
