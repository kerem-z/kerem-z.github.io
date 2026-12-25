# Animation library

The page is `/animations/`. It is not linked from anywhere and has `noindex`.
Every animation has a unique **name**. To reuse one, say its name ("use *B-tree split* in this post") or its id (`storage/b-tree-split`).

- `runtime.js` runs an item. No dependencies, so an item can be moved to any page with `mount(element, item)`.
- `cats/<id>.js` holds one category.
- `index.json` and `catalog.js` are written by `node scripts/animations/check.mjs`. Run it after every change.
- `node scripts/animations/shot.mjs <category> [from] [count] [seconds] [dark]` makes a contact sheet as PNG.

## Item format

```js
export default {
  id: "storage", title: "Data storage", blurb: "One plain sentence.",
  items: [ /* items */ ],
};
```

Common fields: `name` (unique in the whole library, 2-5 words, says what is seen), `group` (section inside the category),
`note` (one plain sentence: what it shows, or where to use it), optional `src` (URL of the idea or the paper), optional `wide: true`.

**Canvas** `{ init?(s, g), draw(g, t, s, dt), keep? }`
`t` is seconds, `s` has `w, h` (CSS pixels, any size from 240x180 to 1100x700, so scale everything),
`c` (colors: `bg panel raised ink muted faint line accent`), `p` (six palette colors), `a(hex, alpha)`, `mix(hex, hex, k)`,
`rnd()` (seeded), `st` (your state), `font.serif`, `font.mono`, `mx, my` (pointer or null), `down`, `taps`.
The canvas is cleared before each frame unless `keep: true`. Colors are always hex.

**Shader** `{ frag }` GLSL ES 1.0 with `vec3 scene(vec2 uv, float t)`; `uv.y` is in [-1, 1].
Given: `res, mouse, bg, ink, accent, c1..c5, PI, TAU, rot, hash, hash2, noise, fbm, sat, ramp`.

**DOM** `{ html, css, run?(root, api) }` lives in a shadow root, so class names are free.
CSS variables: `--bg --panel --raised --ink --muted --faint --line --accent --p0..--p5 --serif --mono --ease`.
`api`: `$ $$ on after every wait raf loop animate flip rnd c p a mix w h`. Never use bare `setTimeout`, `setInterval`,
`requestAnimationFrame` or `document.querySelector`; the `api` versions stop when the tile leaves the screen.
