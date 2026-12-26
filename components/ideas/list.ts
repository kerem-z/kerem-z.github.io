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
      { title: "The examiner who knew the answer", description: "We ask a small reader what is inside a network, and it answers well. But did it find the answer in the network, or did it learn the subject on the way? The page gives it a nonsense subject, to be fair. A story about probes and their control tasks.", tool: "a linear probe that is trained twice, once on the truth and once on dice" },
      { title: "The transplant", description: "Two sentences lie side by side on two beds. The reader takes one thought out of the first and puts it into the second, and sometimes the second one wakes up and says the other name.", tool: "a very small transformer and a grid of places where one can cut" },
      { title: "The guard who read the diary", description: "A machine writes down its thoughts, and a guard reads them every night. Then somebody has the idea to give marks for nice thoughts. The diary becomes very nice.", tool: "a small learner, a diary, and a reward that the reader sets" },
      { title: "One point, and everybody around it", description: "An explanation is right for Mrs. Yılmaz. Is it right for everybody who is nearly Mrs. Yılmaz? There are too many of them to ask, so the page has to prove it.", tool: "interval bounds on a ReLU network that is small enough to draw" },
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
      { title: "The examination that could not happen", description: "The teacher says: one day next week, and you will not expect it. The class proves that this is impossible, with great care. It is on Wednesday, and nobody expected it.", tool: "a week that the reader crosses out from the end" },
      { title: "Two stones, one bottle", description: "Two children throw. The first stone breaks the bottle, and the second one flies through the place where the bottle was. Without the first stone it would have broken anyway. So what did the first stone do?", tool: "a throw in slow pencil, and a diagram whose arrows can be cut" },
      { title: "The better hospital", description: "One hospital is better for the light cases and better for the serious cases, and worse for everybody together. The reader moves the patients and finds out how. (After Simpson, and with a question about causes at the end.)", tool: "two hundred small patients who can be carried" },
      { title: "The room that has just appeared", description: "If one waits long enough, chance makes everything, also a brain that remembers a childhood and this page. It is much cheaper than a universe. A short story, for obvious reasons.", tool: "noise that is, for one moment, a room" },
    ],
  },
  {
    group: "Logic and types",
    items: [
      { title: "A door that opens for proofs", description: "Propositions as types. Each door has a type, and only a program of that type opens it. One door has no key, and the story is about why.", tool: "a small type checker in the page" },
      { title: "The path that was a proof", description: "Two ways from the harbor to the church. Are they the same way? If you can pull one onto the other, that is a proof that they are, and there may be more than one such proof. A walk to homotopy type theory.", tool: "a rope on a pencil landscape with a lake in it" },
      { title: "The hotel is full", description: "Hilbert’s hotel at night, drawn by an unsteady hand. There is always one more room, until a guest arrives with a list that nobody can number.", tool: "a corridor without an end, in one CSS perspective" },
      { title: "The barber’s day off", description: "The barber shaves everybody who does not shave himself. The story follows his beard for one week. It cannot be drawn, and the page tries.", tool: "a pencil drawing that contradicts itself between two frames" },
      { title: "The hydra in the garden", description: "Cut off a head, and many new ones grow. The gardener wins all the same, whatever he does, and it takes longer than anybody can wait. That he always wins is a theorem, and ordinary arithmetic cannot prove it.", tool: "a pencil hydra that the reader cuts, and a counter that becomes unpleasant" },
      { title: "The busiest beaver", description: "A machine with five states, an empty tape, and one ambition: to work as long as possible and then stop. It needs 47,176,870 steps. To know that no other one does better took decades, a crowd of amateurs, and a proof assistant.", tool: "a tape that runs in the page, and a machine that the reader wires" },
      { title: "What everybody knew already", description: "On an island everybody can see it, and nobody says it. A visitor says it aloud, tells nobody anything new, and some days later everything is different. A story about common knowledge.", tool: "islanders with small thought bubbles inside their thought bubbles" },
      { title: "Two for one", description: "A ball is cut into five pieces, and the pieces are put together to two balls of the same size. The baker is interested. The pieces are not of the kind that a knife can make.", tool: "a tree of rotations that is folded onto a sphere" },
      { title: "Four pencils", description: "Can four colors do for every map? The answer came in 1976, from a computer, and some people were sad about it. The reader draws the map and tries to need a fifth pencil.", tool: "a map that one draws, and a solver that never gets nervous" },
    ],
  },
  {
    group: "Many things at once",
    items: [
      { title: "Two clocks on one wall", description: "Huygens lies ill in bed in 1665 and looks at his two pendulum clocks. After half an hour they swing together again, always in opposite directions. Nobody told them. The wall did.", tool: "pendulums that hang on a beam, and a beam that can move" },
      { title: "The village with one opinion", description: "Everybody listens only to people who think nearly the same. After some evenings there are two villages, or five, or one. The reader sets how near is near.", tool: "a hundred dots, one slider, and a coffee house" },
      { title: "The lake that did not come back", description: "The lake is clear, and a little more dirt changes nothing, and a little more changes nothing. Then it is green. Taking the same little bit away does not help. A story about points of no return, and about what one could have seen before.", tool: "one equation with a fold in it, drawn as a landscape with a ball" },
    ],
  },
];

/** Notes about the site itself: what could be better, what could move, and what this needs. */
export const WORKSHOP: { id: string; title: string; lead: string; items: { title: string; description: string; needs: string }[] }[] = [
  {
    id: "better",
    title: "What could be better",
    lead: "The stories work, mostly. This is what I notice when I read them again.",
    items: [
      { title: "Say how sure", description: "In the essays a proved theorem, a measured fact, and my opinion look the same. Each could have its own small mark in the margin, and a reader could hide the opinions.", needs: "an honest reading of every sentence" },
      { title: "A page of mistakes", description: "A dated list of what was wrong on this site and what is there now. It would be the only page that gets better by getting longer.", needs: "courage, and a text file" },
      { title: "The sources come to the reader", description: "A number in brackets sends one to the bottom of the page, and nobody returns. The source could open beside the sentence that uses it.", needs: "a margin on large screens and a fold on small ones" },
      { title: "A story without moving", description: "For people who get dizzy, for printers, and for trains: every story also as a quiet page with its best six drawings and the full text.", needs: "a print style and a script that takes the pictures" },
      { title: "How the stories know each other", description: "Mary, the room, and the bat ask nearly the same question. A pencil map could show which story leans on which, with a word on every line.", needs: "a small graph that is laid out by hand" },
      { title: "One story in Turkish", description: "Not translated. Told again, because the jokes are in other places.", needs: "an evening with a dictionary closed" },
    ],
  },
  {
    id: "move",
    title: "What could move",
    lead: "Animations that would mean something. If a drawing moves and nobody understands more, it should sit down.",
    items: [
      { title: "Which way is down", description: "The reader turns the phone, and the staircase believes it. He walks on the wall, then on the ceiling, and he does not mention it.", needs: "the motion sensor, a button that asks first, and one honest angle" },
      { title: "The same dots", description: "The dots of the staircase fly apart and become a bat, then a room, then a poppy. No dot is lost, and each one takes a short way.", needs: "optimal transport between two clouds of points" },
      { title: "The last line of the drawing", description: "At the end of a story one pencil line stays when the picture goes. It becomes straight and is the line above the essay.", needs: "one path with two shapes, tied to the scroll" },
      { title: "A proof that shows what it uses", description: "Touch a step of a proof, and the assumptions that it needs become dark. Some assumption stays pale until the end, and then one should ask why it is there.", needs: "a list of dependencies for each proof" },
      { title: "The picture opens", description: "The small picture in the list grows and is the first scene of the story, without a white moment between them.", needs: "the View Transitions API" },
      { title: "Drawn while you look", description: "The small pictures in the list draw themselves, line by line, when somebody comes near, and stop when nobody looks.", needs: "the length of a path, and patience" },
      { title: "The cat of the house", description: "The cat from the stories walks along the bottom of a page, about once in twenty visits, and sits on the footer. It cannot be clicked. It is a cat.", needs: "the cat that is already there" },
      { title: "A lamp instead of a cursor", description: "At night the drawing is dark, and the pointer is a small lamp. The dots become denser where it is held, and in one corner there is something.", needs: "one soft circle and a second layer of dots" },
      { title: "The page that is not there", description: "Whoever comes to a wrong address finds the stairs with one step missing, and him in front of it, thinking.", needs: "the old staircase and a 404 page" },
    ],
  },
  {
    id: "learn",
    title: "What I would have to learn",
    lead: "The crafts behind the two lists above, each with a first exercise that fits into one evening.",
    items: [
      { title: "Timing", description: "Why one fall is funny and another one is only a fall. Exercise: a ball that jumps, first tired, then proud, with the same height.", needs: "the twelve principles of the old animators" },
      { title: "Small physics", description: "Ropes, cloth, pendulums, and things that lean. Exercise: a rope of twenty points that can be pulled and does not explode.", needs: "Verlet integration and a few constraints" },
      { title: "Shaders", description: "To ask every pixel the same question at once. Exercise: paper, then a pencil on it, without any picture file.", needs: "fragment shaders, first in WebGL and then in WebGPU" },
      { title: "Geometry of clouds", description: "To move one shape into another so that it looks meant. Exercise: two hundred dots from a circle to a letter, by the shortest total way.", needs: "assignment problems and entropic transport" },
      { title: "Sound", description: "A story is half as large without it. It is off until somebody turns it on. Exercise: rain that is made and not recorded.", needs: "the Web Audio API" },
      { title: "Models that fit in a page", description: "Networks small enough to be drawn completely, and trained in front of the reader. Exercise: a network that learns XOR, with every weight as a line.", needs: "backpropagation by hand, and then WebGPU" },
      { title: "Formal statements", description: "To write a theorem in Lean so that it says what the essay says. Exercise: the one lemma of three lines, and then a wrong version that also compiles.", needs: "Lean 4, and somebody who reads the statement" },
      { title: "Doors for everybody", description: "Keyboard, screen reader, big letters, no motion. Exercise: read one story with the screen turned off.", needs: "a screen reader and an honest hour" },
      { title: "Measuring", description: "To know that a page is slow before an old phone says so. Exercise: find the most expensive line of one scene.", needs: "the profiler of the browser" },
      { title: "Cutting", description: "The hardest one. Exercise: take a finished section, remove a third, and see if somebody misses it.", needs: "scissors" },
    ],
  },
];

export const idea = (slug: string) => IDEAS.find((i) => i.slug === slug)!;
