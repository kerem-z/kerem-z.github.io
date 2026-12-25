# Writing a category

Read `README.md` (the format) and `runtime.js` first. Write only `cats/<id>.js`; never edit other files.
Start the file with a one-line comment, then helpers, then `const cat = {...}; export default cat;`. Plain JS, no imports, no dependencies.

## Goal
At least 100 animations in the category, in 6 to 12 groups. This is the owner's personal shelf: they will later say
"use *B-tree split* in this post". So every item must be something a person would want to pick, and its name must tell them what it is.

- **Two items must differ in idea, not in color, speed or size.** Different equation, rule, algorithm, structure, layout or technique is fine;
  a shared engine with presets is the right way to reach 100 (e.g. one attractor engine and 30 real attractors), but the results must look and mean different things.
  Use at least 20 different engines, and give the best 20 or so ideas their own hand-made code.
- **True.** Real algorithms run for real, real equations are integrated, real data is real and correct. Never fake a simulation with random motion when
  the actual thing is easy to compute. Notes state only facts you are sure of. If you use a named result, get it right.
- **Taste: elegant, modern, quiet.** Thin lines, generous space, a few colors with meaning, smooth easing, serif or mono labels, manim / Distill feeling.
  No neon, no glow, no emoji, no gradients for decoration, no bouncing for its own sake, no fake brands or people's quotes, no lorem ipsum.
- **Autoplay and loop** without any input, with a short rest on the finished state. Pointer interaction is a welcome extra. Something is visible within 0.3 s.
- **Fits any stage** from 240x180 to 1100x700: use `s.w`, `s.h`, relative sizes. Text at least 9 px at 250 px width, never cut off or overlapping. In DOM items use container-friendly sizes (`%`, `cqw` with `container-type`, `clamp`).
- Only the given theme colors (light and dark). Fast: under 4 ms a frame at 260x195 with 12 tiles on screen; no per-frame allocation of big arrays; cap grids.
- Write original code. Look around the web briefly for ideas (a few searches) and put the URL in `src` when an idea or a formula comes from a specific page or paper you actually found. Do not copy code.
- Names and notes in simple American English, one sentence for a note, no em dashes, no hype. Names must be unique in the whole library, so be specific ("Dijkstra on a grid", not "Search").

## Work loop
Write in parts of 25 to 40 items, and after each part run
`node scripts/animations/check.mjs <id>` and `node scripts/animations/shot.mjs <id> <from> 36 <seconds>` and look at the PNG with Read.
Fix errors, blank tiles, clipped or overlapping text, muddy or dull tiles. Replace weak items instead of keeping them for the count.
At the end check a few pages with `dark`, and look at early (1 s) and late (8 s) states. The shot tool runs one browser at a time and waits for its turn: do not start other browsers or dev servers (memory is short).
Do not touch git. Report in under 120 words: count, groups, anything weak or not verified.
