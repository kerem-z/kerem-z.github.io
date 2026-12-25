// Patterns and generative art: tilings, symmetry groups, star patterns, textiles, knots, op art, plotter drawings, packings, borders, folds, illusions.
const { PI, sin, cos, abs, sqrt, floor, min, max, hypot, atan2, round, ceil } = Math;
const TAU = 2 * PI, PHI = (1 + sqrt(5)) / 2, H3 = sqrt(3) / 2;
const sat = (x) => min(1, max(0, x));
const ease = (x) => { x = sat(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const mod = (a, n) => ((a % n) + n) % n;
// Loop clock: k runs 0..1 in T seconds, rests, and `a` fades the picture out before the next round.
const loop = (t, T, hold = 1.8, fade = 0.5) => {
  const L = T + hold + fade, u = t % L;
  return { k: sat(u / T), a: u > T + hold ? 1 - ease((u - T - hold) / fade) : 1, n: floor(t / L), u };
};
// Goes 0, 1, 0 with rests at both ends.
const swing = (t, T, rest = 1) => {
  const L = 2 * (T + rest), u = t % L;
  return u < T ? ease(u / T) : u < T + rest ? 1 : u < 2 * T + rest ? 1 - ease((u - T - rest) / T) : 0;
};
const poly = (g, pts, close = true) => { pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (close) g.closePath(); };
const shape = (g, pts, fill, stroke, lw = 1, close = true) => {
  g.beginPath(); poly(g, pts, close);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
};
const line = (g, x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
const disc = (g, x, y, r) => { g.beginPath(); g.arc(x, y, max(0, r), 0, TAU); g.fill(); };
const ring = (g, x, y, r) => { g.beginPath(); g.arc(x, y, max(0, r), 0, TAU); g.stroke(); };
const pen = (g, color, lw = 1) => { g.strokeStyle = color; g.lineWidth = lw; g.lineJoin = g.lineCap = "round"; };
const label = (g, s, text, x, y, size = 11, color = s.c.muted, font = "mono", align = "center") => {
  g.font = `${size}px ${s.font[font]}`; g.textAlign = align; g.textBaseline = "middle"; g.fillStyle = color; g.fillText(text, x, y);
};
const inside = (P, x, y) => {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [a, b] = P[i], [d, e] = P[j];
    if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c;
  }
  return c;
};
// Draws the first part (k in 0..1) of a long polyline.
const partial = (g, pts, k) => {
  const n = (pts.length - 1) * sat(k), m = floor(n);
  g.beginPath();
  for (let i = 0; i <= m; i++) g.lineTo(pts[i][0], pts[i][1]);
  if (m < pts.length - 1) g.lineTo(lerp(pts[m][0], pts[m + 1][0], n - m), lerp(pts[m][1], pts[m + 1][1], n - m));
  g.stroke();
};
const chaikin = (pts, times = 2, closed = true) => {
  for (let q = 0; q < times; q++) {
    const out = [], n = pts.length;
    if (!closed) out.push(pts[0]);
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      out.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]);
    }
    if (!closed) out.push(pts[n - 1]);
    pts = out;
  }
  return pts;
};
// 2D affine maps as [a b c / d e f].
const mul = (A, B) => [A[0] * B[0] + A[1] * B[3], A[0] * B[1] + A[1] * B[4], A[0] * B[2] + A[1] * B[5] + A[2],
  A[3] * B[0] + A[4] * B[3], A[3] * B[1] + A[4] * B[4], A[3] * B[2] + A[4] * B[5] + A[5]];
const app = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2], M[3] * p[0] + M[4] * p[1] + M[5]];
const turn = (a) => [cos(a), -sin(a), 0, sin(a), cos(a), 0];
// Smooth value noise with its own permutation, for flow fields and terrain.
const makeNoise = (rnd) => {
  const P = Array.from({ length: 256 }, () => rnd()), at = (i, j) => P[(((i & 255) * 73) ^ ((j & 255) * 151)) & 255];
  return (x, y) => {
    const i = floor(x), j = floor(y), u = ease(x - i), v = ease(y - j);
    return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v);
  };
};
// Fades everything drawn so far, without showing overlaps.
const veil = (g, a) => { if (a >= 1) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "destination-out"; g.fillStyle = `rgba(0,0,0,${1 - sat(a)})`; g.fillRect(0, 0, 1e5, 1e5); g.restore(); };
const items = [];
const add = (group, name, note, o) => items.push({ name, group, note, ...o });

// ---- Regular, Archimedean and Laves tilings ------------------------------------------------------
// Grows an edge-to-edge tiling by regular polygons from its vertex rule alone, with backtracking.
const patches = new Map();
function patch(cfg, R) {
  const id = cfg.join(".") + "/" + R;
  if (patches.has(id)) return patches.get(id);
  const V = new Map(), P = [], wedge = (n) => PI - TAU / n;
  const near = (a, b) => abs(mod(a - b + PI, TAU) - PI) < 1e-3;
  const vert = (x, y) => {
    const k = round(x * 50) + "," + round(y * 50);
    if (!V.has(k)) V.set(k, { x, y, w: [], d: hypot(x, y) });
    return V.get(k);
  };
  const seqs = [cfg, [...cfg].reverse()];
  const fits = (v) => {
    const out = [], f = v.w[0] || { a: 0, n: cfg[0] };
    for (const q of seqs) for (let r = 0; r < q.length; r++) {
      if (q[r] !== f.n) continue;
      let a = f.a; const arcs = [];
      for (let i = 0; i < q.length; i++) { const n = q[(r + i) % q.length]; arcs.push({ a, n }); a += wedge(n); }
      const hit = new Set();
      for (const w of v.w) { const i = arcs.findIndex((c, m) => !hit.has(m) && c.n === w.n && near(c.a, w.a)); if (i < 0) break; hit.add(i); }
      if (hit.size === v.w.length) out.push(arcs.filter((_, i) => !hit.has(i)));
    }
    return out;
  };
  const place = (v, a, n) => {
    const pts = []; let x = v.x, y = v.y;
    for (let i = 0; i < n; i++) { pts.push([x, y]); x += cos(a + (i * TAU) / n); y += sin(a + (i * TAU) / n); }
    const p = { n, pts, vs: [], c: [pts.reduce((q, z) => q + z[0], 0) / n, pts.reduce((q, z) => q + z[1], 0) / n] };
    let ok = true;
    pts.forEach((q, i) => { const u = vert(q[0], q[1]); u.w.push({ a: a + (i * TAU) / n, n, p }); p.vs.push(u); });
    for (const u of p.vs) if (!fits(u).length) { ok = false; break; }
    P.push(p);
    return ok;
  };
  const undo = () => { const p = P.pop(); for (const u of p.vs) u.w = u.w.filter((w) => w.p !== p); };
  vert(0, 0);
  let steps = 0;
  const grow = () => {
    if (++steps > 4000) return true;
    let v = null;
    for (const u of V.values()) if ((u.w.length || !u.d) && u.w.length < cfg.length && u.d < R && (!v || u.d < v.d - 1e-6)) v = u;
    if (!v) return true;
    for (const arcs of fits(v)) {
      const n0 = P.length; let ok = true;
      for (const c of arcs) if (!place(v, c.a, c.n)) { ok = false; break; }
      if (ok && grow()) return true;
      while (P.length > n0) undo();
    }
    return false;
  };
  grow();
  // Center on the largest polygon near the middle.
  const c = [...P].sort((a, b) => b.n - a.n || hypot(...a.c) - hypot(...b.c))[0].c;
  for (const p of P) { p.pts = p.pts.map((q) => [q[0] - c[0], q[1] - c[1]]); p.c = [p.c[0] - c[0], p.c[1] - c[1]]; p.d = hypot(...p.c); }
  P.sort((a, b) => a.d - b.d);
  const verts = [...V.values()].filter((u) => u.w.length === cfg.length).map((u) => ({
    x: u.x - c[0], y: u.y - c[1], w: [...u.w].sort((a, b) => mod(a.a, TAU) - mod(b.a, TAU)).map((w) => w.p),
  }));
  const res = { P, verts, R: R - 1.2 - hypot(...c) * 0.6 };
  patches.set(id, res);
  return res;
}
const TC = { 3: 1, 4: 2, 6: 0, 8: 3, 12: 4 };
const viewScale = (s, R) => hypot(s.w, s.h) / 2 / R;

function tileItem(name, note, cfgs, R) {
  add("Tilings", name, note, {
    draw(g, t, s) {
      const L = loop(t, 5, 2.2), cfg = cfgs[L.n % cfgs.length], { P, R: r } = patch(cfg, R), z = viewScale(s, r), n = P.length;
      g.translate(s.w / 2, s.h / 2); g.globalAlpha = L.a; g.lineJoin = "round";
      for (let i = 0; i < n; i++) {
        const p = P[i], e = ease((L.k * (n + 30) - i + 3) / 30);
        if (e <= 0) break;
        const col = s.p[TC[p.n]];
        shape(g, p.pts.map((q) => [z * (p.c[0] + (q[0] - p.c[0]) * e), z * (p.c[1] + (q[1] - p.c[1]) * e)]), s.a(col, p.n === 3 ? .5 : .26), s.a(s.c.ink, .75), 1);
      }
      g.globalAlpha = 1;
    },
  });
}
tileItem("Three regular tilings in turn", "Triangles, squares and hexagons are the only regular polygons that tile the plane alone.", [[3, 3, 3, 3, 3, 3], [4, 4, 4, 4], [6, 6, 6]], 6.4);
tileItem("Trihexagonal tiling 3.6.3.6", "Triangles and hexagons alternate around every vertex, the basket weave known as kagome.", [[3, 6, 3, 6]], 7.4);
tileItem("Snub square tiling 3.3.4.3.4", "Squares tilt left and right between pairs of triangles.", [[3, 3, 4, 3, 4]], 7);
tileItem("Snub hexagonal tiling 3.3.3.3.6", "The only Archimedean tiling that exists in a left and a right form.", [[3, 3, 3, 3, 6]], 7);
tileItem("Elongated triangular tiling 3.3.3.4.4", "Rows of squares and rows of triangles take turns.", [[3, 3, 3, 4, 4]], 6.4);
tileItem("Truncated square tiling 4.8.8", "Octagons with small squares in the gaps, a common bathroom floor.", [[4, 8, 8]], 8.4);
tileItem("Rhombitrihexagonal tiling 3.4.6.4", "A hexagon ringed by squares and triangles.", [[3, 4, 6, 4]], 7.6);
tileItem("Truncated hexagonal tiling 3.12.12", "Dodecagons touch each other and leave triangles.", [[3, 12, 12]], 10);
tileItem("Truncated trihexagonal tiling 4.6.12", "Squares, hexagons and dodecagons meet at every vertex.", [[4, 6, 12]], 11);

function dualItem(name, note, cfg, R, colorOf) {
  add("Tilings", name, note, {
    init(s) {
      const { P, verts, R: r } = patch(cfg, R), z = viewScale(s, r * .94), E = new Map();
      for (const p of P) p.pts.forEach((a, i) => {
        const b = p.pts[(i + 1) % p.n], k = round((a[0] + b[0]) * 40) + "," + round((a[1] + b[1]) * 40);
        if (!E.has(k)) E.set(k, { a, b, c: [] });
        E.get(k).c.push(p.c);
      });
      const faces = verts.map((v) => ({ c: colorOf(v), q: v.w.map((p) => [p.c[0] * z, p.c[1] * z]) }));
      s.st = { z, E: [...E.values()].filter((e) => e.c.length === 2), faces: [0, 1, 2].map((c) => { const q = new Path2D(); faces.forEach((f) => f.c === c && poly(q, f.q)); return q; }) };
    },
    draw(g, t, s) {
      const { z, E, faces } = s.st, k = swing(t + 2.1, 2.4, 1.6);
      g.translate(s.w / 2, s.h / 2);
      const f = ease((k - .6) / .4);
      faces.forEach((q, i) => { g.fillStyle = s.a(s.p[[0, 1, 2][i]], [.42, .3, .34][i] * f); g.fill(q); });
      g.beginPath();
      for (const e of E) { g.moveTo(e.a[0] * z, e.a[1] * z); g.lineTo(e.b[0] * z, e.b[1] * z); }
      pen(g, s.a(s.c.ink, .16), 1); g.stroke();
      g.beginPath();
      for (const { a, b, c: [c, d] } of E) {
        // The edge turns a quarter about its middle and takes the length of the dual edge.
        const mx = lerp((a[0] + b[0]) / 2, (c[0] + d[0]) / 2, k), my = lerp((a[1] + b[1]) / 2, (c[1] + d[1]) / 2, k);
        const th = atan2(b[1] - a[1], b[0] - a[0]) + (k * PI) / 2, l = lerp(1, hypot(c[0] - d[0], c[1] - d[1]), k) / 2;
        g.moveTo((mx - cos(th) * l) * z, (my - sin(th) * l) * z); g.lineTo((mx + cos(th) * l) * z, (my + sin(th) * l) * z);
      }
      pen(g, s.c.ink, 1.3); g.stroke();
    },
  });
}
const byTurn = (v) => { const p = v.w.reduce((a, b) => (b.n > a.n ? b : a)); return mod(round((atan2(p.c[1] - v.y, p.c[0] - v.x) / TAU) * 12 + .01), 3); };
dualItem("Cairo pentagons from the snub square", "Each edge turns a quarter and the snub square tiling becomes its dual, the Cairo pentagonal tiling.", [3, 3, 4, 3, 4], 7.6,
  (v) => { const q = v.w.filter((p) => p.n === 4), a = atan2(q[0].c[1] + q[1].c[1] - 2 * v.y, q[0].c[0] + q[1].c[0] - 2 * v.x); return mod(round(a / (PI / 2) - .33), 2); });
dualItem("Floret pentagons from the snub hexagons", "Six pentagons gather like petals around the centers of the old hexagons.", [3, 3, 3, 3, 6], 7.6, (v) => { const p = v.w.find((q) => q.n === 6); return mod(round((atan2(p.c[1] - v.y, p.c[0] - v.x) / TAU) * 6), 3); });
dualItem("Kites from the 3.4.6.4 tiling", "The deltoidal trihexagonal tiling, whose kites also build the hat monotile.", [3, 4, 6, 4], 7.6, (v) => { const p = v.w.find((q) => q.n === 6); return mod(round((atan2(p.c[1] - v.y, p.c[0] - v.x) / TAU) * 6), 3); });
dualItem("Kisrhombille triangles from 4.6.12", "Edges turn into the mirror lines of the full hexagonal symmetry group.", [4, 6, 12], 12, (v) => { const w = v.w.map((p) => p.n), i = w.indexOf(12); return w[(i + 1) % 3] === 6 ? 0 : 2; });
dualItem("Tetrakis squares from octagons", "The dual of octagons and squares is the grid of a Union Jack.", [4, 8, 8], 9, (v) => { const p = v.w.find((q) => q.n === 4); return mod(round((atan2(p.c[1] - v.y, p.c[0] - v.x) / TAU) * 4 + .5), 2); });

// ---- Substitution and aperiodic tilings ----------------------------------------------------------
// rule(tile) returns children; a tile is [type, points]. hide = index of the edge that is an axis, not a border.
function substItem(name, note, o) {
  add("Aperiodic and substitution", name, note, {
    src: o.src,
    init(s) {
      let T = o.start(s); const L = [];
      for (let l = 0; l <= o.levels; l++) {
        const fills = o.fills.map(() => new Path2D()), edge = new Path2D();
        for (const [k, p] of T) {
          poly(fills[k], p);
          p.forEach((a, i) => { if (o.hide && o.hide[k] === i) return; const b = p[(i + 1) % p.length]; edge.moveTo(...a); edge.lineTo(...b); });
        }
        L.push({ fills, edge });
        if (l < o.levels) T = T.flatMap(o.rule);
      }
      s.st = { L };
    },
    draw(g, t, s) {
      const { L } = s.st, step = 1.7, T = step * (L.length - 1), q = loop(t + .6, T, 2.4), x = min(L.length - 1, q.k * (L.length - 1)), i = min(L.length - 2, floor(x)), u = ease((x - i) * 1.6);
      g.translate(s.w / 2, s.h / 2); g.globalAlpha = q.a;
      const show = (l, a) => l.fills.forEach((f, m) => { g.fillStyle = s.a(s.p[o.fills[m][0]], o.fills[m][1] * a); g.fill(f); });
      show(L[i], 1 - u); show(L[i + 1], u);
      pen(g, s.a(s.c.ink, .8 * u), .9); g.stroke(L[i + 1].edge);
      pen(g, s.a(s.c.ink, lerp(.85, .14, u)), lerp(.9, 2, u)); g.stroke(L[i].edge);
    },
  });
}
const lp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const wheel = (s, f = 1.06) => Array.from({ length: 10 }, (_, i) => {
  const r = (hypot(s.w, s.h) / 2) * f, b = [r * cos(((2 * i - 1) * PI) / 10), r * sin(((2 * i - 1) * PI) / 10)], c = [r * cos(((2 * i + 1) * PI) / 10), r * sin(((2 * i + 1) * PI) / 10)];
  return i % 2 ? [b, c] : [c, b];
});
substItem("Penrose rhombs by deflation", "Each half rhomb splits into smaller half rhombs in the golden ratio, again and again.", {
  src: "https://preshing.com/20110831/penrose-tiling-explained/", levels: 4, fills: [[1, .5], [0, .32]], hide: { 0: 1, 1: 1 },
  start: (s) => wheel(s).map(([b, c]) => [0, [[0, 0], b, c]]),
  rule: ([k, [A, B, C]]) => {
    if (!k) { const P = lp(A, B, 1 / PHI); return [[0, [C, P, B]], [1, [P, C, A]]]; }
    const Q = lp(B, A, 1 / PHI), R = lp(B, C, 1 / PHI);
    return [[1, [R, C, A]], [1, [Q, R, B]], [0, [R, Q, A]]];
  },
});
substItem("Penrose kites and darts", "Penrose's other pair of tiles, cut down from one ring of kites.", {
  levels: 4, fills: [[3, .28], [2, .55]], hide: { 0: 1, 1: 1 },
  start: (s) => wheel(s, 1.1).map(([b, c]) => [0, [b, [0, 0], c]]),
  rule: ([k, [A, B, C]]) => {
    if (!k) { const Q = lp(A, B, 1 / PHI), R = lp(B, C, 1 / PHI); return [[1, [R, Q, B]], [0, [Q, A, R]], [0, [C, A, R]]]; }
    const P = lp(C, A, 1 / PHI);
    return [[1, [B, P, A]], [0, [P, C, B]]];
  },
});
const fitShape = (s, P, f = .92) => {
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), z = min(s.w / (max(...xs) - min(...xs)), s.h / (max(...ys) - min(...ys))) * f;
  const cx = (max(...xs) + min(...xs)) / 2, cy = (max(...ys) + min(...ys)) / 2;
  return P.map((p) => [(p[0] - cx) * z, -(p[1] - cy) * z]);
};
const lat = ([x, y]) => [x + y / 2, H3 * y];
const latticeRule = (kids, i1, n1, i2, n2, colors) => ([k, P]) => {
  const O = P[0], a = [(P[i1][0] - O[0]) / n1 / 2, (P[i1][1] - O[1]) / n1 / 2], b = [(P[i2][0] - O[0]) / n2 / 2, (P[i2][1] - O[1]) / n2 / 2];
  return kids.map((q, i) => [colors(k, i), q.map(([x, y]) => [O[0] + a[0] * x + b[0] * y, O[1] + a[1] * x + b[1] * y])]);
};
substItem("Sphinx rep-tile", "Four small sphinxes, one of them turned and three flipped or moved, make a large sphinx.", {
  levels: 4, fills: [[0, .45], [2, .4], [1, .4], [3, .35]], start: (s) => [[0, fitShape(s, [[0, 0], [3, 0], [2, 1], [1, 1], [0, 2]].map(lat))]],
  rule: latticeRule([[[3, 0], [0, 0], [0, 1], [1, 1], [1, 2]], [[0, 4], [0, 1], [1, 1], [1, 2], [2, 2]], [[1, 2], [4, 2], [4, 1], [3, 1], [3, 0]], [[6, 0], [3, 0], [3, 1], [4, 1], [4, 2]]], 1, 3, 4, 2, (k, i) => i),
});
substItem("Half-hexagon substitution", "A trapezoid made of three triangles splits into four copies of itself.", {
  levels: 4, fills: [[0, .42], [3, .3], [2, .42], [1, .3]], start: (s) => [[0, fitShape(s, [[0, 0], [2, 0], [1, 1], [0, 1]].map(lat))]],
  rule: latticeRule([[[0, 2], [0, 0], [1, 0], [1, 1]], [[2, 2], [0, 2], [1, 1], [2, 1]], [[1, 0], [3, 0], [2, 1], [1, 1]], [[4, 0], [2, 2], [2, 1], [3, 0]]], 1, 2, 3, 1, (k, i) => i),
});
substItem("Chair tiling", "An L made of three squares splits into four small Ls, and the limit tiling never repeats.", {
  src: "https://tilings.math.uni-bielefeld.de/substitution/chair/",
  levels: 4, fills: [[0, .5], [2, .5], [1, .45], [3, .4]], start: (s) => [[0, fitShape(s, [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]])]],
  rule: ([k, P]) => {
    const O = P[0], a = [(P[1][0] - O[0]) / 4, (P[1][1] - O[1]) / 4], b = [(P[5][0] - O[0]) / 4, (P[5][1] - O[1]) / 4];
    const at = (x, y) => [O[0] + a[0] * x + b[0] * y, O[1] + a[1] * x + b[1] * y];
    const L = (x, y, ux, uy, vx, vy) => [[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]].map(([p, q]) => at(x + ux * p + vx * q, y + uy * p + vy * q));
    return [[k, L(0, 0, 1, 0, 0, 1)], [k, L(1, 1, 1, 0, 0, 1)], [(k + 1) % 4, L(4, 0, 0, 1, -1, 0)], [(k + 3) % 4, L(0, 4, 0, -1, 1, 0)]];
  },
});
substItem("Conway pinwheel tiling", "A 1 by 2 right triangle splits into five copies, and the copies end up turned in infinitely many directions.", {
  src: "https://tilings.math.uni-bielefeld.de/substitution/pinwheel/",
  levels: 4, fills: [[0, .45], [0, .22], [2, .45], [1, .4], [3, .32]], start: (s) => [[0, fitShape(s, [[0, 0], [2, 0], [0, 1]])]],
  rule: ([, [C, A, B]]) => {
    const D = lp(B, A, .2), N = lp(A, C, .5), M = lp(A, D, .5), K = lp(C, D, .5);
    return [[0, [D, C, B]], [1, [M, A, N]], [2, [K, N, C]], [3, [M, D, N]], [4, [K, N, D]]];
  },
});

// de Bruijn multigrid: every crossing of two grid lines becomes a rhomb.
function multigridItem(name, note, n, o) {
  add("Aperiodic and substitution", name, note, {
    src: o.src,
    init(s) {
      const e = Array.from({ length: n }, (_, i) => { const a = (o.half ? PI : TAU) * i / n; return [cos(a), sin(a)]; });
      const off = Array.from({ length: n }, (_, i) => o.off(i)), K = o.K, R = [], z = hypot(s.w, s.h) / 2 / (K * n / 2) * o.zoom;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const det = e[i][0] * e[j][1] - e[i][1] * e[j][0];
        if (abs(det) < 1e-9) continue;
        for (let a = -K; a <= K; a++) for (let b = -K; b <= K; b++) {
          const p = a - off[i], q = b - off[j], x = (p * e[j][1] - q * e[i][1]) / det, y = (q * e[i][0] - p * e[j][0]) / det;
          if (hypot(x, y) > K) continue;
          let X = 0, Y = 0;
          for (let m = 0; m < n; m++) { const c = m === i ? a : m === j ? b : ceil(x * e[m][0] + y * e[m][1] + off[m] - 1e-9); X += c * e[m][0]; Y += c * e[m][1]; }
          const c = [X + (e[i][0] + e[j][0]) / 2, Y + (e[i][1] + e[j][1]) / 2];
          if (hypot(...c) * z > hypot(s.w, s.h) / 2 + 2 * z) continue;
          R.push({ x: x * n / 2, y: y * n / 2, c, u: e[i], v: e[j], k: min((j - i) % n, n - (j - i) % n) - 1 });
        }
      }
      s.st = { R, z, e, off, K };
    },
    draw(g, t, s) {
      const { R, z, e, off, K } = s.st, k = swing(t + .2, 3.2, 2);
      g.translate(s.w / 2, s.h / 2);
      const S = z * n / 2, far = hypot(s.w, s.h);
      g.beginPath();
      e.forEach(([x, y], i) => { for (let a = -K; a <= K; a++) { const d = (a - off[i]) * S; g.moveTo(x * d - y * far, y * d + x * far); g.lineTo(x * d + y * far, y * d - x * far); } });
      pen(g, s.a(s.p[1], .55 * (1 - k)), .8); g.stroke();
      const sz = .14 + .86 * k;
      for (let c = 0; c < 3; c++) {
        g.beginPath();
        for (const r of R) {
          if (r.k % 3 !== c) continue;
          const x = lerp(r.x, r.c[0], k), y = lerp(r.y, r.c[1], k), a = (sz * (r.u[0] + r.v[0])) / 2, b = (sz * (r.u[1] + r.v[1])) / 2, p = (sz * (r.u[0] - r.v[0])) / 2, q = (sz * (r.u[1] - r.v[1])) / 2;
          g.moveTo((x + a) * z, (y + b) * z); g.lineTo((x + p) * z, (y + q) * z); g.lineTo((x - a) * z, (y - b) * z); g.lineTo((x - p) * z, (y - q) * z); g.closePath();
        }
        g.fillStyle = s.a(s.p[o.col[c]], .45); g.fill(); pen(g, s.a(s.c.ink, .75), .8); g.stroke();
      }
    },
  });
}
multigridItem("Pentagrid turns into Penrose rhombs", "Every crossing of five families of parallel lines becomes one rhomb of a Penrose tiling.", 5, { off: () => .2, K: 5, zoom: 1.12, col: [2, 0, 1], src: "https://www.mathpages.com/home/kmath621/kmath621.htm" });
multigridItem("Ammann-Beenker tiling from four grids", "Four line families at 45 degrees give the eightfold tiling of squares and rhombs.", 4, { half: true, off: () => .5, K: 7, zoom: 1.5, col: [0, 2, 1] });
multigridItem("Sevenfold rhomb tiling", "Seven line families give three rhombs and a center with sevenfold symmetry.", 7, { off: () => 1 / 7, K: 4, zoom: 1.15, col: [3, 2, 1] });

const HATS = [[-2,0,-7.8,2.332],[-2,0,-4.8,2.332],[2,0,-6.3,3.198],[2,1,-6.3,1.466],[0,0,-6.3,-0.266],[-1,0,-7.8,0.6],[-1,0,-6.3,-3.73],[-1,0,-4.8,-1.132],[3,0,-6.3,-1.998],[3,1,-4.8,-2.864],[1,0,-3.3,-3.73],[0,0,-4.8,-4.596],[0,0,-0.3,-5.462],[0,0,-1.8,-2.864],[-2,0,-1.8,-4.596],[-2,1,-0.3,-3.73],[0,0,-0.3,-7.194],[-1,0,-1.8,-6.328],[0,0,-1.8,-1.132],[-1,0,-3.3,-0.266],[-2,0,-3.3,1.466],[-2,0,-0.3,1.466],[2,0,-1.8,2.332],[2,1,-1.8,0.6],[-1,0,-0.3,3.198],[-2,0,-0.3,4.93],[-3,0,1.2,5.796],[-3,0,2.7,3.198],[1,0,2.7,4.93],[1,1,1.2,4.064],[-3,0,1.2,7.528],[2,0,2.7,6.662],[2,0,-1.8,7.528],[1,0,-1.8,5.796],[2,0,-3.3,6.662],[2,0,-4.8,4.064],[0,0,-3.3,4.93],[0,1,-4.8,5.796],[-2,0,1.2,0.6],[-3,0,2.7,1.466],[3,0,-3.3,3.198],[2,0,1.2,-2.864],[2,0,-3.3,-7.194],[3,0,-4.8,-6.328],[-2,0,-1.8,-8.06],[-2,0,2.7,-5.462],[1,0,1.2,-4.596],[-2,0,2.7,-0.266],[-1,0,2.7,-1.998],[3,0,4.2,-4.596],[0,0,4.2,-2.864],[2,0,2.7,-8.926],[-2,0,4.2,-6.328],[2,0,5.7,-5.462],[2,1,5.7,-7.194],[2,1,4.2,-1.132],[-2,0,5.7,-0.266],[2,0,4.2,0.6],[-2,0,4.2,4.064],[-2,0,5.7,3.198],[3,0,5.7,4.93],[-1,0,5.7,1.466],[-1,0,4.2,7.528],[2,0,7.2,-4.596],[-2,0,7.2,-1.132],[2,1,7.2,2.332],[2,0,7.2,4.064],[0,0,7.2,0.6],[-2,0,8.7,3.198],[2,1,8.7,-1.998]];
const HAT = [[0, 0], [-1, -1], [0, -2], [2, -2], [2, -1], [4, -2], [5, -1], [4, 0], [3, 0], [2, 2], [0, 3], [0, 2], [-1, 2]].map(([x, y]) => [(x + y / 2) / 2, (H3 * y) / 2]);
add("Aperiodic and substitution", "Hat monotile patch", "One shape that tiles the plane but never periodically; the reflected hats are the ones in full color.", {
  src: "https://cs.uwaterloo.ca/~csk/hat/",
  init(s) {
    const z = hypot(s.w, s.h) / 2 / 7.6;
    s.st = HATS.map(([a, f, x, y]) => {
      const c = cos((a * PI) / 3), q = sin((a * PI) / 3), e = f ? -1 : 1;
      const p = HAT.map(([u, v]) => [(c * u - q * v * e + x) * z, (q * u + c * v * e + y) * z]), m = [p.reduce((o, r) => o + r[0], 0) / 13, p.reduce((o, r) => o + r[1], 0) / 13];
      return { p, f, a: mod(a, 3), m, d: hypot(...m) };
    }).sort((a, b) => a.d - b.d);
  },
  draw(g, t, s) {
    const L = loop(t, 6, 2.5), n = s.st.length;
    g.translate(s.w / 2, s.h / 2); g.globalAlpha = L.a;
    s.st.forEach((h, i) => {
      const e = ease((L.k * (n + 8) - i + 2) / 8);
      if (e <= 0) return;
      g.save(); g.translate(h.m[0] * (2 - e), h.m[1] * (2 - e)); g.rotate((1 - e) * 1.2); g.translate(-h.m[0], -h.m[1]); g.globalAlpha = L.a * e;
      shape(g, h.p, h.f ? s.a(s.p[0], .9) : s.a(s.p[[2, 3, 0][h.a]], [.38, .24, .2][h.a]), s.c.ink, 1.1); g.restore();
    });
  },
});
const SPEC = [[0, 0], [1, 0], [1.5, -H3], [1.5 + H3, .5 - H3], [1.5 + H3, 1.5 - H3], [2.5 + H3, 1.5 - H3], [3 + H3, 1.5], [3, 2], [3 - H3, 1.5], [2.5 - H3, 1.5 + H3], [1.5 - H3, 1.5 + H3], [.5 - H3, 1.5 + H3], [-H3, 1.5], [0, 1]];
let spectreTiles = null;
function spectres() {
  if (spectreTiles) return spectreTiles;
  const I = [1, 0, 0, 0, 1, 0], N = ["G", "D", "T", "L", "X", "P", "S", "F", "Y"];
  const rules = { G: "PD-TSXFG", D: "XDXFSPFG", T: "YDPFSPFG", L: "YDXFSPFG", X: "YDPFSYFG", P: "YDXFSYFG", S: "XDXFSPLG", F: "YDYFSPFG", Y: "YDYFSYFG" };
  let quad = [3, 5, 7, 11].map((i) => SPEC[i]), sys = {};
  for (const n of N) sys[n] = n === "G" ? [[I, 0], [mul([1, 0, SPEC[8][0], 0, 1, SPEC[8][1]], turn(PI / 6)), 1]] : [[I, 2 + N.indexOf(n)]];
  for (let l = 0; l < 3; l++) {
    const Ts = [I]; let ang = 0, rot = I, tq = quad;
    for (const [a, f, to] of [[60, 3, 1], [0, 2, 0], [60, 3, 1], [60, 3, 1], [0, 2, 0], [60, 3, 1], [-120, 3, 3]]) {
      ang += a; rot = turn((ang * PI) / 180); tq = quad.map((p) => app(rot, p));
      const e = app(Ts[Ts.length - 1], quad[f]); Ts.push(mul([1, 0, e[0] - tq[to][0], 0, 1, e[1] - tq[to][1]], rot));
    }
    const M = Ts.map((m) => mul([-1, 0, 0, 0, 1, 0], m)), nx = {};
    for (const n of N) nx[n] = [...rules[n]].flatMap((c, i) => (c === "-" ? [] : sys[c].map(([m, k]) => [mul(M[i], m), k])));
    quad = [app(M[6], quad[2]), app(M[5], quad[1]), app(M[3], quad[2]), app(M[0], quad[1])]; sys = nx;
  }
  const all = sys.D.map(([m, k]) => ({ m, k, p: SPEC.map((q) => app(m, q)) })), cx = 20.2, cy = -25.8;
  spectreTiles = all.map((q) => ({ k: q.k, a: atan2(q.m[3], q.m[4]), p: q.p.map(([x, y]) => [x - cx, y - cy]) }))
    .map((q) => ({ ...q, d: hypot(q.p[0][0], q.p[0][1]) })).filter((q) => q.d < 13.5).sort((a, b) => a.d - b.d);
  return spectreTiles;
}
add("Aperiodic and substitution", "Spectre tiling, a chiral monotile", "A single tile that covers the plane without periods and without reflected copies; hue is the direction of the tile, and the odd tile of each fused pair stands out.", {
  src: "https://cs.uwaterloo.ca/~csk/spectre/",
  init(s) {
    const z = hypot(s.w, s.h) / 2 / 9.5, T = spectres().filter((q) => q.d < 12);
    // Edges are bent into S curves, which rules out reflected tiles.
    s.st = T.map((q) => {
      const c = new Path2D(), n = q.p.length;
      q.p.forEach((a, i) => {
        const b = q.p[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], w = .3;
        if (!i) c.moveTo(a[0] * z, a[1] * z);
        c.bezierCurveTo((a[0] + dx * .33 - dy * w) * z, (a[1] + dy * .33 + dx * w) * z, (a[0] + dx * .67 + dy * w) * z, (a[1] + dy * .67 - dx * w) * z, b[0] * z, b[1] * z);
      });
      return { c, k: q.k, h: mod(round((q.a / TAU) * 6), 6) };
    });
  },
  draw(g, t, s) {
    const L = loop(t, 5, 3), n = s.st.length;
    g.translate(s.w / 2, s.h / 2); pen(g, s.c.ink, 1);
    for (let i = 0; i < n; i++) {
      const e = sat((L.k * (n + 20) - i + 6) / 20), q = s.st[i];
      if (e <= 0) break;
      g.globalAlpha = L.a * e; g.fillStyle = q.k === 1 ? s.a(s.c.ink, .75) : s.a(s.p[q.h % 3 === 0 ? 0 : q.h % 3 === 1 ? 2 : 3], .2 + .12 * (q.h > 2)); g.fill(q.c); g.stroke(q.c);
    }
  },
});
add("Aperiodic and substitution", "Aztec diamond domino shuffling", "Dominoes slide in their own direction and gaps are refilled at random; far from the center the corners freeze and leave a circle.", {
  src: "https://en.wikipedia.org/wiki/Aztec_diamond",
  init(s) { s.st = { D: [], n: 0, u: 1, T: 26, rest: 0 }; },
  draw(g, t, s, dt) {
    const S = s.st; S.u += dt / .26;
    if (S.u >= 1 && S.n < S.T) {
      S.u = 0; S.n++;
      // Domino: x, y, d (0 up, 1 down, 2 left, 3 right). Facing pairs vanish, the rest move one cell.
      const at = new Map(S.D.map((d) => [d.x + "," + d.y + "," + d.d, d])), dead = new Set();
      for (const d of S.D) {
        const o = d.d === 0 ? at.get(d.x + "," + (d.y - 1) + ",1") : d.d === 3 ? at.get(d.x + 1 + "," + d.y + ",2") : null;
        if (o) { dead.add(d); dead.add(o); }
      }
      S.D = S.D.filter((d) => !dead.has(d));
      const full = new Set();
      for (const d of S.D) { d.y += [-1, 1, 0, 0][d.d]; d.x += [0, 0, -1, 1][d.d]; d.new = false; full.add(d.x + "," + d.y); full.add(d.d < 2 ? d.x + 1 + "," + d.y : d.x + "," + (d.y + 1)); }
      const n = S.n;
      for (let y = -n; y < n; y++) for (let x = -n; x < n; x++) {
        if (abs(x + .5) + abs(y + .5) > n || full.has(x + "," + y)) continue;
        if (s.rnd() < .5) S.D.push({ x, y, d: 0, new: true }, { x, y: y + 1, d: 1, new: true });
        else S.D.push({ x, y, d: 2, new: true }, { x: x + 1, y, d: 3, new: true });
        for (const k of [[0, 0], [1, 0], [0, 1], [1, 1]]) full.add(x + k[0] + "," + (y + k[1]));
      }
    }
    if (S.n >= S.T && S.u > 14) { s.st = { D: [], n: 0, u: 1, T: 26 }; return; }
    const z = min(s.w, s.h) / 2 / (S.T + .6), e = 1 - ease(S.u);
    g.translate(s.w / 2, s.h / 2);
    if (S.n >= S.T) g.globalAlpha = sat(14 - S.u);
    for (let k = 0; k < 4; k++) {
      g.fillStyle = s.a(s.p[[0, 1, 2, 3][k]], .8); g.beginPath();
      for (const d of S.D) {
        if (d.d !== k) continue;
        const m = d.new ? 0 : e, x = d.x - [0, 0, -1, 1][k] * m, y = d.y - [-1, 1, 0, 0][k] * m, i = .07 + (d.new ? .3 * e : 0);
        g.rect((x + i) * z, (y + i) * z, ((k < 2 ? 2 : 1) - 2 * i) * z, ((k < 2 ? 1 : 2) - 2 * i) * z);
      }
      g.fill();
    }
  },
});
add("Aperiodic and substitution", "Random lozenge tiling as stacked cubes", "Flips of three lozenges add or remove one cube; after many flips the corners stay ordered and the middle is random.", {
  init(s) { const n = 11; s.st = { n, h: Array.from({ length: n }, () => new Array(n).fill(0)) }; },
  draw(g, t, s) {
    const { n, h } = s.st;
    for (let q = 0; q < 260; q++) {
      const i = floor(s.rnd() * n), j = floor(s.rnd() * n), v = h[i][j];
      if (s.rnd() < .5) { if (v < n && (i === 0 || h[i - 1][j] > v) && (j === 0 || h[i][j - 1] > v)) h[i][j]++; }
      else if (v > 0 && (i === n - 1 || h[i + 1][j] < v) && (j === n - 1 || h[i][j + 1] < v)) h[i][j]--;
    }
    const z = min(s.h / (2 * n), s.w / (2 * H3 * n)) * .95;
    const P = (x, y, k) => [s.w / 2 + (y - x) * H3 * z, s.h / 2 + ((x + y) / 2 - k + 0) * z];
    const faces = [[], [], []];
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      const k = h[a][b]; faces[0].push([P(a, b, k), P(a + 1, b, k), P(a + 1, b + 1, k), P(a, b + 1, k)]);
      let i = 0; while (i < n && h[i][a] > b) i++;
      faces[1].push([P(i, a, b), P(i, a + 1, b), P(i, a + 1, b + 1), P(i, a, b + 1)]);
      let j = 0; while (j < n && h[a][j] > b) j++;
      faces[2].push([P(a, j, b), P(a + 1, j, b), P(a + 1, j, b + 1), P(a, j, b + 1)]);
    }
    faces.forEach((F, i) => { g.beginPath(); F.forEach((f) => poly(g, f)); g.fillStyle = s.a(s.p[[2, 0, 3][i]], [.55, .75, .45][i]); g.fill(); pen(g, s.c.panel, .8); g.stroke(); });
  },
});
add("Aperiodic and substitution", "Wang tiles that count in binary", "Four square tiles whose colors must match on shared edges; each new row is the number below plus one.", {
  draw(g, t, s) {
    const B = 6, R = 9, z = min(s.w / (B + 3.4), s.h / (R + .8)), x0 = (s.w - z * (B + 1.6)) / 2, y0 = (s.h + z * R) / 2, L = loop(t, 9, 2), m = L.k * B * R + 1;
    g.globalAlpha = L.a;
    for (let r = 0; r < R; r++) {
      let carry = 1;
      for (let i = 0; i < B; i++) {
        const q = r * B + i; if (q >= m) break;
        const bit = (r >> i) & 1, sum = bit ^ carry, out = bit & carry, x = x0 + (B - 1 - i) * z, y = y0 - (r + 1) * z, e = ease((m - q) * .8), c = [x + z / 2, y + z / 2], k = z / 2 * (.5 + .5 * e) * .97;
        const col = (v) => (v ? s.a(s.p[0], .75) : s.a(s.p[2], .28)), arc = (v) => (v ? s.a(s.p[1], .75) : s.a(s.c.ink, .08));
        const C = [[-k, -k], [k, -k], [k, k], [-k, k]].map((p) => [c[0] + p[0], c[1] + p[1]]);
        [[0, 1, col(sum)], [1, 2, arc(carry)], [2, 3, col(bit)], [3, 0, arc(out)]].forEach(([a, b, f]) => shape(g, [C[a], C[b], c], f));
        shape(g, C, null, s.a(s.c.ink, .6), .8);
        carry = out;
        if (i === B - 1) label(g, s, String(r + 1), x0 + (B + .3) * z, y + z / 2, max(9, z * .5), s.c.ink, "mono", "left");
      }
    }
  },
});

// ---- Truchet -------------------------------------------------------------------------------------
add("Truchet and tile games", "Truchet's 1704 triangle tiles", "One tile split by its diagonal; turning the copies by simple rules gives a new pattern every time.", {
  src: "https://en.wikipedia.org/wiki/Truchet_tiles",
  draw(g, t, s) {
    const rules = [() => 0, (i, j) => (i + j) % 2 * 2, (i, j) => [[0, 1], [3, 2]][j & 1][i & 1], (i, j) => [[0, 1], [3, 2]][(j >> 1) & 1][(i >> 1) & 1] + (i + j) % 2 * 2, (i, j) => i + j, (i, j) => (i & 1) + 2 * ((j >> 1) & 1), (i, j) => [2, 3, 1, 0][(i & 1) + 2 * (j & 1)] + (((i >> 1) + (j >> 1)) & 1) * 2];
    const z = min(s.w, s.h) / 8, nx = ceil(s.w / z / 2) * 2, ny = ceil(s.h / z / 2) * 2, T = 2.4, n = floor(t / T), A = rules[n % rules.length], B = rules[(n + 1) % rules.length], u = t - n * T;
    g.translate((s.w - nx * z) / 2, (s.h - ny * z) / 2); g.beginPath();
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const a = mod(A(i, j), 4); let b = mod(B(i, j), 4) - a; if (b > 2) b -= 4; if (b < -1) b += 4;
      const k = ease((u - 1.1 - (i + j) * .025) / .6), th = (a + b * k) * PI / 2 - .75 * PI, r = z * .7072, x = (i + .5) * z, y = (j + .5) * z;
      for (let q = 0; q < 3; q++) g[q ? "lineTo" : "moveTo"](x + r * cos(th + q * PI / 2), y + r * sin(th + q * PI / 2));
      g.closePath();
    }
    g.fillStyle = s.a(s.p[0], .85); g.fill();
  },
});
add("Truchet and tile games", "Quarter-circle Truchet loops", "Tiles with two arcs turn one by one, so loops join and break apart.", {
  init(s) {
    const z = min(s.w, s.h) / 7, nx = ceil(s.w / z), ny = ceil(s.h / z);
    s.st = { z, nx, ny, a: Float32Array.from({ length: nx * ny }, () => (s.rnd() < .5 ? 0 : 1)), to: null, next: 0 };
    s.st.to = Float32Array.from(s.st.a);
  },
  draw(g, t, s, dt) {
    const { z, nx, ny, a, to } = s.st;
    if (t > s.st.next) { s.st.next = t + .16; to[floor(s.rnd() * a.length)]++; }
    if (s.mx !== null) { const i = floor((s.mx - (s.w - nx * z) / 2) / z) + nx * floor((s.my - (s.h - ny * z) / 2) / z); if (i !== s.st.last && i >= 0 && i < a.length) { to[i]++; s.st.last = i; } }
    g.translate((s.w - nx * z) / 2, (s.h - ny * z) / 2);
    const tile = (w, c) => {
      g.beginPath();
      for (let i = 0; i < a.length; i++) {
        const x = ((i % nx) + .5) * z, y = (floor(i / nx) + .5) * z, th = (a[i] * PI) / 2, r = z * .7071;
        for (const q of [0, PI]) { const b = th + q + PI / 4, cx = x + r * cos(b), cy = y + r * sin(b); g.moveTo(cx + (z / 2) * cos(b + .75 * PI), cy + (z / 2) * sin(b + .75 * PI)); g.arc(cx, cy, z / 2, b + .75 * PI, b + 1.25 * PI); }
      }
      g.strokeStyle = c; g.lineWidth = w; g.lineCap = "butt"; g.stroke();
    };
    for (let i = 0; i < a.length; i++) a[i] += (to[i] - a[i]) * min(1, dt * 7);
    tile(z * .34, s.c.ink); tile(z * .24, s.mix(s.c.panel, s.p[2], .45)); tile(1, s.a(s.c.ink, .35));
  },
});
add("Truchet and tile games", "Multi-scale Truchet tiles", "Tiles of three sizes join smoothly because each half-size tile swaps the two colors.", {
  src: "https://christophercarlson.com/portfolio/multi-scale-truchet-patterns/",
  init(s) {
    const z = min(s.w, s.h) / 2.6, L = [[], [], []], nx = ceil(s.w / z / 2) * 2, ny = ceil(s.h / z / 2) * 2;
    const put = (x, y, q, l) => { if (l < 2 && s.rnd() < (l ? .5 : .62)) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) put(x + (a * q) / 2, y + (b * q) / 2, q / 2, l + 1); else L[l].push({ x: x + q / 2, y: y + q / 2, q, r: floor(s.rnd() * 2), k: s.rnd() < .72 ? 0 : 1, d: s.rnd() }); };
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) put((s.w - nx * z) / 2 + i * z, (s.h - ny * z) / 2 + j * z, z, 0);
    s.st = L;
  },
  draw(g, t, s) {
    const col = [s.mix(s.c.panel, s.p[0], .92), s.c.panel];
    g.fillStyle = col[0]; g.fillRect(0, 0, s.w, s.h);
    s.st.forEach((T, l) => {
      const A = col[l & 1], B = col[1 - (l & 1)];
      for (const c of T) {
        const m = t / 9 + c.d, f = floor(m), th = ((c.r + f + ease((m - f) * 9)) * PI) / 2, q = c.q;
        // A tile paints its square, corner wings of its ground color, and bands one third wide.
        g.save(); g.translate(c.x, c.y); g.fillStyle = A; g.fillRect(-q / 2, -q / 2, q, q);
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) disc(g, (a * q) / 2, (b * q) / 2, q / 3);
        g.rotate(th); g.strokeStyle = g.fillStyle = B; g.lineWidth = q / 3; g.lineCap = "butt";
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) disc(g, (a * q) / 2, (b * q) / 2, q / 6);
        if (!c.k) { g.beginPath(); g.arc(-q / 2, -q / 2, q / 2, 0, PI / 2); g.stroke(); g.beginPath(); g.arc(q / 2, q / 2, q / 2, PI, 1.5 * PI); g.stroke(); }
        g.restore();
      }
    });
  },
});
add("Truchet and tile games", "Hexagonal Truchet strands", "Hexagons that join their six sides in pairs, by arcs and straight bands, make woven strands.", {
  init(s) {
    const r = min(s.w, s.h) / 7.5, L = [];
    for (let j = -1; j * r * 1.5 < s.h + r * 2; j++) for (let i = -1; i * r * 2 * H3 < s.w + r * 2; i++) L.push({ x: (i + (j & 1) / 2) * r * 2 * H3, y: j * r * 1.5, a: floor(s.rnd() * 6), k: floor(s.rnd() * 3), d: s.rnd() });
    s.st = { L, r };
  },
  draw(g, t, s) {
    const { L, r } = s.st, M = [[[0, 1], [2, 3], [4, 5]], [[0, 3], [1, 2], [4, 5]], [[0, 2], [1, 4], [3, 5]]];
    for (const h of L) {
      const m = t / 16 + h.d, f = floor(m), th = (h.a + f + ease((m - f) * 18)) * PI / 3, R = r * H3;
      const side = (i) => { const a = th + (i * PI) / 3; return [h.x + R * cos(a), h.y + R * sin(a), h.x + R * .34 * cos(a), h.y + R * .34 * sin(a)]; };
      for (const [a, b] of M[h.k]) {
        const p = side(a), q = side(b), d = min(abs(a - b), 6 - abs(a - b));
        const c = new Path2D(); c.moveTo(p[0], p[1]);
        if (d === 3) c.lineTo(q[0], q[1]); else c.bezierCurveTo(d === 1 ? lerp(p[2], h.x + R * cos(th + a * PI / 3), .25) : p[2], d === 1 ? lerp(p[3], h.y + R * sin(th + a * PI / 3), .25) : p[3], q[2], q[3], q[0], q[1]);
        g.lineCap = "butt"; g.strokeStyle = s.c.panel; g.lineWidth = r * .52; g.stroke(c); g.strokeStyle = s.c.ink; g.lineWidth = r * .36; g.stroke(c); g.strokeStyle = s.mix(s.c.panel, s.p[1], .5); g.lineWidth = r * .24; g.stroke(c);
      }
    }
  },
});

// ---- Wallpaper and frieze groups -----------------------------------------------------------------
// General positions from the International Tables, as linear part and shift in lattice coordinates.
const SQ = { p2: ["-x,-y"], pm: ["-x,y"], pg: ["-x,y+h"], pmm: ["-x,-y", "-x,y", "x,-y"], pmg: ["-x,-y", "-x+h,y", "x+h,-y"], pgg: ["-x,-y", "-x+h,y+h", "x+h,-y+h"],
  p4: ["-x,-y", "-y,x", "y,-x"], p4m: ["-x,-y", "-y,x", "y,-x", "-x,y", "x,-y", "y,x", "-y,-x"], p4g: ["-x,-y", "-y,x", "y,-x", "-x+h,y+h", "x+h,-y+h", "y+h,x+h", "-y+h,-x+h"],
  p3: ["-y,x-y", "-x+y,-x"], p3m1: ["-y,x-y", "-x+y,-x", "-y,-x", "-x+y,y", "x,x-y"], p31m: ["-y,x-y", "-x+y,-x", "y,x", "x-y,-y", "-x,-x+y"],
  p6: ["-y,x-y", "-x+y,-x", "-x,-y", "y,-x+y", "x-y,x"], p6m: ["-y,x-y", "-x+y,-x", "-x,-y", "y,-x+y", "x-y,x", "-y,-x", "-x+y,y", "x,x-y", "y,x", "x-y,-y", "-x,-x+y"] };
const parseOp = (q) => q.split(",").flatMap((e) => { const r = [0, 0, 0]; for (const [, sg, v] of e.matchAll(/([+-]?)([xyh])/g)) r["xyh".indexOf(v)] += (sg === "-" ? -1 : 1) * (v === "h" ? .5 : 1); return r; });
function groupOps(name) {
  const base = name === "cm" ? "pm" : name === "cmm" ? "pmm" : name, ops = ["x,y", ...(SQ[base] || [])].map(parseOp);
  if (name[0] === "c") ops.push(...ops.map((m) => [m[0], m[1], m[2] + .5, m[3], m[4], m[5] + .5]));
  return ops;
}
// Rotation centers and mirror or glide lines, found from the operations themselves.
function symmetryElements(ops, A, B) {
  const D = A[0] * B[1] - A[1] * B[0], toC = [A[0], B[0], 0, A[1], B[1], 0], toL = [B[1] / D, -B[0] / D, 0, -A[1] / D, A[0] / D, 0], rot = new Map(), lines = new Map();
  const cart = [];
  for (const o of ops) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) cart.push(mul(toC, mul([o[0], o[1], o[2] + i, o[3], o[4], o[5] + j], toL)));
  for (const m of cart) {
    const det = m[0] * m[4] - m[1] * m[3];
    if (det > 0) {
      const a = 1 - m[0], b = -m[1], c = -m[3], d = 1 - m[4], q = a * d - b * c;
      if (abs(q) < 1e-6) continue;
      const x = (d * m[2] - b * m[5]) / q, y = (a * m[5] - c * m[2]) / q, n = round(TAU / Math.acos(max(-1, min(1, (m[0] + m[4]) / 2)))), k = round(x * 100) + "," + round(y * 100);
      if (!rot.has(k) || rot.get(k).n < n) rot.set(k, { x, y, n });
    } else {
      const th = atan2(m[3], m[0]) / 2, u = [cos(th), sin(th)], gl = m[2] * u[0] + m[5] * u[1], nx = -u[1], ny = u[0], off = (m[2] * nx + m[5] * ny) / 2;
      const a = mod(th + 1e-6, PI), f = a - th > 1 || a - th < -1 ? -1 : 1, k = round(a * 100) + "," + round(off * f * 100), g = abs(gl) > 1e-4;
      if (!lines.has(k) || (lines.get(k).g && !g)) lines.set(k, { th, off, g });
    }
  }
  return { rot: [...rot.values()], lines: [...lines.values()] };
}
// Asymmetric motifs in a unit box around their own origin.
const MOTIFS = {
  leaf(c) { c.moveTo(0, 0); c.bezierCurveTo(.05, .35, .35, .6, .85, .62); c.bezierCurveTo(.95, .3, .55, -.02, 0, 0); c.closePath(); c.moveTo(.1, -.08); c.arc(.42, -.16, .1, 0, TAU); },
  comma(c) { c.arc(.3, .3, .28, PI * .9, PI * 2.35); c.bezierCurveTo(.3, .72, .1, .85, -.12, .82); c.bezierCurveTo(.05, .7, .08, .5, .03, .38); c.closePath(); },
  flag(c) { c.moveTo(0, 0); c.lineTo(.12, 0); c.lineTo(.12, .42); c.lineTo(.75, .62); c.lineTo(.12, .9); c.lineTo(0, .9); c.closePath(); },
  hook(c) { c.moveTo(0, 0); c.lineTo(.8, 0); c.lineTo(.8, .55); c.lineTo(.4, .55); c.lineTo(.4, .36); c.lineTo(.6, .36); c.lineTo(.6, .2); c.lineTo(0, .2); c.closePath(); },
  bird(c) { c.moveTo(-.05, .1); c.quadraticCurveTo(.3, .02, .5, .3); c.quadraticCurveTo(.62, .02, .98, .1); c.quadraticCurveTo(.72, .28, .62, .6); c.quadraticCurveTo(.5, .78, .34, .6); c.lineTo(.12, .62); c.lineTo(.3, .46); c.quadraticCurveTo(.2, .2, -.05, .1); c.closePath(); },
  petal(c) { c.moveTo(0, 0); c.quadraticCurveTo(.5, -.18, .95, .18); c.quadraticCurveTo(.5, .3, 0, 0); c.closePath(); c.moveTo(.2, .2); c.quadraticCurveTo(.5, .32, .62, .7); c.quadraticCurveTo(.25, .6, .2, .2); c.closePath(); },
};
function wallpaper(name, note, o) {
  const id = name.match(/p\d*m?g?m?1?m?$|cmm?$|\bp\S*$/)[0];
  add("Wallpaper groups", name, note, {
    src: "https://en.wikipedia.org/wiki/Wallpaper_group",
    init(s) {
      const hex = /[36]/.test(id), ops = groupOps(id), z = min(s.w, s.h) / o.n;
      const A = [z, 0], B = hex ? [-z / 2, z * H3] : id === "p1" || id === "p2" ? [z * .3, z * .8] : /4/.test(id) ? [0, z] : [0, z * (o.b || .8)];
      const D = A[0] * B[1] - A[1] * B[0], toC = [A[0], B[0], 0, A[1], B[1], 0], toL = [B[1] / D, -B[0] / D, 0, -A[1] / D, A[0] / D, 0];
      const R = hypot(s.w, s.h) / 2 + z * .7, copies = [];
      const m0 = app(toC, [o.at[0], o.at[1]]), own = mul([1, 0, m0[0], 0, 1, m0[1]], mul(turn(o.turn || 0), [z * o.size, 0, 0, 0, z * o.size, 0]));
      const N = ceil(R / z * 1.6) + 2;
      ops.forEach((op, k) => {
        for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
          const c = mul(mul(toC, mul([op[0], op[1], op[2] + i, op[3], op[4], op[5] + j], toL)), own), p = app(c, [.4, .3]);
          if (abs(p[0]) < s.w / 2 + z * .6 && abs(p[1]) < s.h / 2 + z * .6) copies.push({ c, p, d: hypot(...p), f: op[0] * op[4] - op[1] * op[3] < 0 ? 1 : 0, k });
        }
      });
      copies.sort((a, b) => a.d - b.d);
      const E = symmetryElements(ops, A, B), all = new Map(), LN = new Map();
      for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
        const x = A[0] * i + B[0] * j, y = A[1] * i + B[1] * j;
        for (const q of E.rot) { const X = q.x + x, Y = q.y + y; if (abs(X) < s.w / 2 + 5 && abs(Y) < s.h / 2 + 5) all.set(round(X) + "," + round(Y), { x: X, y: Y, n: q.n }); }
        for (const l of E.lines) { const off = l.off - x * sin(l.th) + y * cos(l.th); if (abs(off) < R) { const th = mod(l.th + 1e-6, PI), of = abs(th - l.th) > 1 ? -off : off; LN.set(round(th * 50) + "," + round(of), { th, off: of, g: l.g }); } }
      }
      const c = new Path2D(); MOTIFS[o.motif](c);
      s.st = { copies, rot: [...all.values()], lines: [...LN.values()], motif: c, z, R, cell: [A, B] };
    },
    draw(g, t, s) {
      const { copies, rot, lines, motif, z, R, cell } = s.st, L = loop(t, 6.5, 2.2), n = copies.length, sym = ease((L.k - .5) / .3);
      g.translate(s.w / 2, s.h / 2); g.globalAlpha = L.a;
      // The motif breathes: the group stays the same whatever is drawn in it.
      const wob = .1 * sin(t * 1.1);
      const lim = L.k * 2.2 * (n + 12) + 2;
      copies.forEach((q, i) => {
        const e = ease((lim - i) / 12); if (e <= 0) return;
        g.save(); g.transform(q.c[0], q.c[3], q.c[1], q.c[4], q.c[2], q.c[5]); g.translate(.4, .3); g.scale(e, e); g.rotate(wob + (1 - e)); g.translate(-.4, -.3);
        g.fillStyle = s.a(i === 0 ? s.p[1] : q.f ? s.p[o.c[1]] : s.p[o.c[0]], i === 0 ? 1 : .78); g.fill(motif); g.restore();
      });
      if (sym <= 0) return;
      g.globalAlpha = L.a * sym;
      for (const l of lines) {
        const u = [cos(l.th), sin(l.th)], x = -u[1] * l.off, y = u[0] * l.off, r = R * 1.2;
        pen(g, s.a(s.c.ink, l.g ? .45 : .7), l.g ? .8 : 1.1); g.setLineDash(l.g ? [4, 4] : []); line(g, x - u[0] * r, y - u[1] * r, x + u[0] * r, y + u[1] * r);
      }
      g.setLineDash([]);
      const r = max(3, min(z * .055, 9));
      for (const q of rot) {
        g.fillStyle = s.c.panel; g.beginPath();
        if (q.n === 2) g.ellipse(q.x, q.y, r * .6, r * 1.1, .5, 0, TAU); else for (let i = 0; i < q.n; i++) g.lineTo(q.x + r * 1.25 * cos((i / q.n) * TAU - PI / 2), q.y + r * 1.25 * sin((i / q.n) * TAU - PI / 2));
        g.closePath(); g.fill(); pen(g, s.c.ink, 1.2); g.stroke();
      }
      if (!lines.length && !rot.length) { shape(g, [[0, 0], cell[0], [cell[0][0] + cell[1][0], cell[0][1] + cell[1][1]], cell[1]], null, s.c.ink, 1.2); }
    },
  });
}
wallpaper("Wallpaper group p1", "Only shifts: every copy points the same way.", { motif: "bird", n: 2.6, at: [.1, .2], size: .72, c: [0, 0] });
wallpaper("Wallpaper group p2", "Half turns around four kinds of centers in each cell.", { motif: "bird", n: 2, at: [.1, .08], size: .42, c: [3, 3] });
wallpaper("Wallpaper group pm", "Parallel mirrors, drawn as solid lines.", { motif: "leaf", n: 2, b: .6, at: [.05, .12], size: .42, c: [5, 5] });
wallpaper("Wallpaper group pg", "Glide reflections only, like footprints in the snow; dashed lines are the glide axes.", { motif: "comma", n: 1.9, b: .8, at: [.1, .06], size: .34, c: [0, 3] });
wallpaper("Wallpaper group cm", "Mirrors with glide axes halfway between them.", { motif: "leaf", n: 1.7, b: .75, at: [.04, .06], size: .4, c: [0, 0] });
wallpaper("Wallpaper group pmm", "Mirrors in two directions with half turns where they cross.", { motif: "petal", n: 1.7, b: .8, at: [.05, .05], size: .42, c: [4, 4] });
wallpaper("Wallpaper group pmg", "Mirrors one way, glides the other way, and half turns off the mirrors.", { motif: "comma", n: 1.6, b: .75, at: [.02, .02], size: .3, c: [3, 0] });
wallpaper("Wallpaper group pgg", "Two directions of glide reflection and half turns, but no mirrors, like bricks in a herringbone.", { motif: "flag", n: 1.6, b: .8, at: [.05, .04], size: .3, turn: .3, c: [0, 2] });
wallpaper("Wallpaper group cmm", "Crossing mirrors and extra half turns between them, the symmetry of a brick wall.", { motif: "leaf", n: 1.35, b: .7, at: [.03, .03], size: .27, c: [5, 5] });
wallpaper("Wallpaper group p4", "Quarter turns around two kinds of centers.", { motif: "hook", n: 1.7, at: [.06, .06], size: .44, c: [3, 3] });
wallpaper("Wallpaper group p4m", "The full symmetry of the square grid.", { motif: "petal", n: 1.5, at: [.1, .03], size: .37, c: [0, 0] });
wallpaper("Wallpaper group p4g", "Quarter turns whose centers lie off the mirrors.", { motif: "petal", n: 1.4, at: [.03, .06], size: .4, c: [1, 3] });
wallpaper("Wallpaper group p3", "Third turns around three kinds of centers and no mirrors.", { motif: "comma", n: 1.9, at: [.12, .06], size: .42, c: [0, 0] });
wallpaper("Wallpaper group p3m1", "Third turns with every center on a mirror.", { motif: "leaf", n: 1.6, at: [.28, .04], size: .3, turn: -.2, c: [5, 5] });
wallpaper("Wallpaper group p31m", "Third turns with some centers off the mirrors.", { motif: "comma", n: 1.5, at: [.24, .04], size: .28, c: [4, 4] });
wallpaper("Wallpaper group p6", "Sixth turns without a mirror, so the pattern has a handedness.", { motif: "bird", n: 1.6, at: [.14, .03], size: .34, turn: .5, c: [3, 3] });
wallpaper("Wallpaper group p6m", "The full symmetry of the honeycomb, with twelve copies in each cell.", { motif: "petal", n: 1.3, at: [.16, .03], size: .27, turn: .25, c: [0, 0] });

// ---- Islamic star patterns -----------------------------------------------------------------------
// Hankin's method: two rays leave each edge midpoint at the contact angle and stop where they meet.
const starPoints = (p, th) => {
  const n = p.n, r = .5 / Math.tan(PI / n), ta = Math.tan(PI / n), u = (r * ta) / (cos(th) + sin(th) * ta), d = hypot(r - u * sin(th), u * cos(th)), out = [];
  for (let i = 0; i < n; i++) {
    const a = p.pts[i], b = p.pts[(i + 1) % n], l = hypot(b[0] - p.c[0], b[1] - p.c[1]);
    out.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [p.c[0] + ((b[0] - p.c[0]) * d) / l, p.c[1] + ((b[1] - p.c[1]) * d) / l]);
  }
  return out;
};
function hankin(name, note, cfg, R, o) {
  add("Islamic star patterns", name, note, {
    src: "https://cs.uwaterloo.ca/~csk/publications/Papers/kaplan_2005.pdf",
    draw(g, t, s) {
      const { P, R: r } = patch(cfg, R), z = viewScale(s, r * .92);
      const [a0, a1] = o.angles, th = (lerp(a0, a1, swing(t + (o.lead || 0), 4, 1.8)) * PI) / 180;
      g.translate(s.w / 2, s.h / 2); g.scale(z, z); g.lineJoin = "round";
      const S = P.map((p) => ({ p, q: starPoints(p, th) }));
      if (o.style === "fill") {
        g.fillStyle = s.a(s.p[o.ground], .18); g.fillRect(-r * 2, -r * 2, r * 4, r * 4);
        for (const { p, q } of S) shape(g, q, s.a(s.p[o.col[p.n]], .72), s.c.panel, 2.6 / z);
        for (const { q } of S) shape(g, q, null, s.c.ink, .9 / z);
      } else if (o.style === "band") {
        const W = o.w || .15;
        for (const { p, q } of S) shape(g, q, s.a(s.p[o.col[p.n]], .3));
        const lay = (w, c) => { g.beginPath(); for (const { q } of S) poly(g, q); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
        lay(W + 2.4 / z, s.c.ink); lay(W, s.c.panel);
        // Strands alternate: the one that leaves a midpoint on the forward side goes over.
        for (const { q } of S) for (let i = 0; i < q.length; i += 2) {
          const m = q[i], e = q[i + 1], l = hypot(e[0] - m[0], e[1] - m[1]), k = min(.75, (W * 1.5) / l), f = lp(m, e, k), b = lp(m, e, -.02);
          g.lineCap = "butt"; g.lineWidth = W + 2.4 / z; g.strokeStyle = s.c.ink; line(g, b[0], b[1], f[0], f[1]);
          const f2 = lp(m, e, k + .04), b2 = lp(m, e, -.06); g.lineWidth = W; g.strokeStyle = s.c.panel; line(g, b2[0], b2[1], f2[0], f2[1]);
        }
      } else {
        // Construction: rays grow from the midpoints while the polygons fade.
        const L = loop(t, 5, 2.5), k = ease(L.k * 1.25 - .1); g.globalAlpha = L.a;
        g.beginPath(); for (const { p } of S) poly(g, p.pts); pen(g, s.a(s.p[1], .75 - .55 * ease(L.k * 2 - 1.2)), 1 / z); g.stroke();
        for (const { p, q } of S) shape(g, q, s.a(s.p[o.col[p.n]], .5 * ease(L.k * 4 - 3)));
        g.beginPath();
        for (const { q } of S) for (let i = 0; i < q.length; i += 2) for (const e of [q[i + 1], q[mod(i - 1, q.length)]]) { const f = lp(q[i], e, k); g.moveTo(...q[i]); g.lineTo(...f); }
        pen(g, s.c.ink, 1.5 / z); g.stroke();
        g.fillStyle = s.p[1]; g.globalAlpha = L.a * (1 - ease(L.k * 2 - 1.2));
        g.beginPath(); for (const { q } of S) for (let i = 0; i < q.length; i += 2) { g.moveTo(...q[i]); g.arc(q[i][0], q[i][1], 2 / z, 0, TAU); } g.fill();
      }
    },
  });
}
hankin("Hankin rays on hexagons", "Rays start at the middle of every edge and stop where they meet; the hexagons then disappear.", [6, 6, 6], 7.5, { angles: [60, 60], style: "build", col: { 6: 0 } });
hankin("Eight-point stars from octagons", "The contact angle opens and closes, and one floor plan gives a whole family of star patterns.", [4, 8, 8], 8, { angles: [38, 74], style: "fill", ground: 0, col: { 4: 1, 8: 0 } });
hankin("Interlaced twelve-point stars", "Straps from the 3.12.12 tiling weave over and under at every edge.", [3, 12, 12], 8.6, { angles: [56, 68], style: "band", col: { 3: 1, 12: 3 }, w: .09 });
hankin("Star pattern from 4.6.12", "Four-, six- and twelve-point stars share one contact angle.", [4, 6, 12], 9.6, { angles: [45, 72], lead: 2, style: "fill", ground: 2, col: { 4: 1, 6: 2, 12: 3 } });
hankin("Woven stars from 3.4.6.4", "Straps cross at the edge midpoints of triangles, squares and hexagons.", [3, 4, 6, 4], 6.4, { angles: [48, 66], lead: 1, style: "band", col: { 3: 2, 4: 5, 6: 0 }, w: .13 });
add("Islamic star patterns", "Star pattern with a drifting angle", "The contact angle changes across the page, so one pattern slowly turns into another as in a parquet deformation.", {
  src: "https://cs.uwaterloo.ca/~csk/publications/Papers/kaplan_2005.pdf",
  draw(g, t, s) {
    const { P, R } = patch([4, 8, 8], 11), z = viewScale(s, R);
    g.translate(s.w / 2, s.h / 2); g.scale(z, z); g.lineJoin = "round"; g.beginPath();
    const ang = (x, y) => ((54 + 24 * sin(x * .42 + y * .16 - t * .55)) * PI) / 180;
    // Rays carry the angle of their own edge, so lines stay straight across edges.
    for (const p of P) for (let i = 0; i < p.n; i++) {
      const a = p.pts[i], b = p.pts[(i + 1) % p.n], c = p.pts[(i + 2) % p.n], m = lp(a, b, .5), n = lp(b, c, .5), t1 = atan2(b[1] - a[1], b[0] - a[0]) + ang(...m), t2 = atan2(b[1] - c[1], b[0] - c[0]) - ang(...n);
      const d = [cos(t1), sin(t1)], e = [cos(t2), sin(t2)], q = d[0] * e[1] - d[1] * e[0], k = abs(q) < 1e-6 ? .3 : ((n[0] - m[0]) * e[1] - (n[1] - m[1]) * e[0]) / q;
      g.moveTo(...m); g.lineTo(m[0] + d[0] * k, m[1] + d[1] * k); g.lineTo(...n);
    }
    pen(g, s.c.ink, 1.4 / z); g.stroke();
  },
});
add("Islamic star patterns", "Star and cross tiles", "The eight-point star and the pointed cross of Persian tilework, pulled apart and put back together.", {
  draw(g, t, s) {
    const z = min(s.w, s.h) / 3.4, k = swing(t + .3, 2.2, 1.6), q = z / 2, nx = ceil(s.w / z / 2) + 1, ny = ceil(s.h / z / 2) + 1;
    g.translate(s.w / 2, s.h / 2);
    const star = Array.from({ length: 16 }, (_, i) => { const R = i % 2 ? (q * cos(PI / 4)) / cos(PI / 8) : q; return [R * cos((i * PI) / 8), R * sin((i * PI) / 8)]; });
    const f = 1 - .1 * k, turnK = (k * PI) / 4;
    for (let i = -nx; i <= nx; i++) for (let j = -ny; j <= ny; j++) {
      g.save(); g.translate(i * z, j * z); g.rotate(turnK); g.scale(f, f); shape(g, star, s.a(s.p[0], .8), s.c.panel, 1.5);
      shape(g, star.map((p) => [p[0] * .62, p[1] * .62]), null, s.a(s.c.panel, .8), 1); g.restore();
      // The cross is what four stars leave free.
      const cr = []; for (let m = 0; m < 4; m++) { const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]][m], o = [c[0] * q, c[1] * q], b = [5, 7, 1, 3][m] * PI / 4; for (let w = 2; w >= -2; w--) { const e = star[mod(round((b + PI) / (PI / 8)) + w, 16)]; cr.push([o[0] + e[0], o[1] + e[1]]); } }
      g.save(); g.translate((i + .5) * z, (j + .5) * z); g.scale(1 - .12 * k, 1 - .12 * k); shape(g, cr, s.a(s.p[2], .55), s.c.panel, 1.5); g.restore();
    }
  },
});
add("Islamic star patterns", "Five girih tiles with their straps", "The decagon, pentagon, hexagon, bow tie and rhombus share one edge length, and their strap lines leave every edge at 54 degrees.", {
  src: "https://en.wikipedia.org/wiki/Girih_tiles",
  init(s) {
    // Interior angles in degrees, all edges equal.
    s.st = [[144, 144, 144, 144, 144, 144, 144, 144, 144, 144], [108, 108, 108, 108, 108], [72, 144, 144, 72, 144, 144], [72, 72, 216, 72, 72, 216], [72, 108, 72, 108]].map((A) => {
      let x = 0, y = 0, d = 0; const p = [];
      for (const a of A) { p.push([x, y]); x += cos(d); y += sin(d); d += PI - (a * PI) / 180; if (p.length === A.length) break; const next = A[p.length]; d += ((a - next) * PI) / 180; }
      const cx = p.reduce((q, r) => q + r[0], 0) / p.length, cy = p.reduce((q, r) => q + r[1], 0) / p.length;
      return p.map((q) => [q[0] - cx, q[1] - cy]);
    });
  },
  draw(g, t, s) {
    const L = loop(t, 5.5, 2.5), z = min(s.w / 8.4, s.h / 6.2), at = [[-2.2, 0], [.75, -1.55], [2.8, 1.35], [2.9, -1.5], [.75, 1.5]];
    g.translate(s.w / 2, s.h / 2); g.scale(z, z); g.globalAlpha = L.a;
    s.st.forEach((P, i) => {
      const k = ease(L.k * 2.2 - i * .22 + .15), n = P.length;
      g.save(); g.translate(at[i][0], at[i][1]);
      shape(g, P, s.a(s.p[[0, 2, 3, 1, 4][i]], .25), s.a(s.c.ink, .4), 1 / z);
      const rays = []; P.forEach((a, m) => { const b = P[(m + 1) % n], c = lp(a, b, .5), h = atan2(b[1] - a[1], b[0] - a[0]); rays.push({ c, d: h + (54 * PI) / 180, e: m }, { c, d: h + (126 * PI) / 180, e: m }); });
      const hit = (r, q) => { const a = [cos(r.d), sin(r.d)], b = [cos(q.d), sin(q.d)], w = a[0] * b[1] - a[1] * b[0]; const x = q.c[0] - r.c[0], y = q.c[1] - r.c[1]; if (abs(w) < 1e-6) { const l = hypot(x, y); return abs(x * a[1] - y * a[0]) < 1e-6 && x * a[0] + y * a[1] > 0 && a[0] * b[0] + a[1] * b[1] < 0 ? [l / 2, l / 2] : null; } const u = (x * b[1] - y * b[0]) / w, v = (x * a[1] - y * a[0]) / w; return u > 1e-6 && v > 1e-6 ? [u, v] : null; };
      // Pair up rays by the shortest total length.
      const C = []; rays.forEach((r, a) => rays.forEach((q, b) => { if (b > a && q.e !== r.e) { const h = hit(r, q); if (h) C.push({ a, b, h, l: h[0] + h[1] }); } }));
      C.sort((x, y) => x.l - y.l); const used = new Set(); pen(g, s.c.ink, 2 / z); g.beginPath();
      for (const c of C) { if (used.has(c.a) || used.has(c.b)) continue; used.add(c.a); used.add(c.b); for (const [m, u] of [[c.a, c.h[0]], [c.b, c.h[1]]]) { const r = rays[m]; g.moveTo(...r.c); g.lineTo(r.c[0] + cos(r.d) * u * k, r.c[1] + sin(r.d) * u * k); } }
      g.stroke(); g.restore();
    });
  },
});
add("Islamic star patterns", "Ten-point star by compass and line", "Circle, ten equal parts, chords that skip three points, and the star that remains inside.", {
  draw(g, t, s) {
    const L = loop(t, 7, 2.5), k = L.k * 5, r = min(s.w, s.h) * .45, P = Array.from({ length: 10 }, (_, i) => [r * cos((i * TAU) / 10 - PI / 2), r * sin((i * TAU) / 10 - PI / 2)]);
    g.translate(s.w / 2, s.h / 2); g.globalAlpha = L.a;
    pen(g, s.a(s.c.ink, .5), 1); g.beginPath(); g.arc(0, 0, r, -PI / 2, -PI / 2 + TAU * ease(k + .08)); g.stroke();
    P.forEach((p, i) => { const e = ease(k * 10 - 8 - i); g.fillStyle = s.p[1]; disc(g, p[0], p[1], 2.6 * e); pen(g, s.a(s.c.ink, .2), .8); if (e > 0) line(g, 0, 0, p[0] * e, p[1] * e); });
    P.forEach((p, i) => { const e = ease((k - 1.8) * 6 - i * .5); if (e > 0) { const q = lp(p, P[(i + 4) % 10], e); pen(g, s.a(s.p[3], .75), 1); line(g, p[0], p[1], q[0], q[1]); } });
    // Inner radius of the {10/4} star polygon.
    const ri = (r * cos((4 * PI) / 10)) / cos((3 * PI) / 10), e = ease(k - 3.6);
    if (e > 0) { shape(g, Array.from({ length: 20 }, (_, i) => { const R = i % 2 ? ri : r; return [R * cos((i * TAU) / 20 - PI / 2), R * sin((i * TAU) / 20 - PI / 2)]; }), s.a(s.p[0], .75 * e), s.a(s.c.ink, e), 1.6); P.forEach((p, i) => { const a = ((i + .5) * TAU) / 10 - PI / 2; pen(g, s.a(s.c.panel, e), 1); line(g, 0, 0, ri * cos(a), ri * sin(a)); }); }
  },
});

// ---- Weaving, knitting, stitching ----------------------------------------------------------------
// up(i, j) says if warp thread i lies over weft thread j; warp and weft give a palette index or -1 for undyed.
function weaveItem(name, note, o) {
  add("Cloth and stitches", name, note, {
    src: o.src,
    keep: true,
    draw(g, t, s) {
      const z = min(s.w, s.h) / o.n, nx = ceil(s.w / z / 2) * 2, ny = ceil(s.h / z), L = loop(t, o.T || 7, 2.4), rows = L.k * ny * 1.03 + 1.2, w = o.w || .8, x0 = (s.w - nx * z) / 2, m = z * (1 - w) / 2;
      const dye = (c) => (c < 0 ? s.mix(s.c.panel, s.c.ink, .1) : c === 9 ? s.c.ink : s.mix(s.c.panel, s.p[c], .85));
      if (L.a < 1) { g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,.14)"; g.fillRect(0, 0, s.w, s.h); return; }
      // Only the rows that change are painted again.
      const S = s.st; let from = max(0, floor(S.rows || 0) - 1);
      if (S.n !== L.n) { S.n = L.n; from = 0; g.clearRect(0, 0, s.w, s.h); for (let i = 0; i < nx; i++) { g.fillStyle = dye(o.warp(i)); g.fillRect(x0 + i * z + m, 0, z - 2 * m, s.h); } }
      S.rows = rows;
      const cols = new Map(), put = (c, x, y, a, b) => { if (!cols.has(c)) cols.set(c, new Path2D()); cols.get(c).rect(x, y, a, b); }, shade = new Path2D();
      for (let j = from; j < min(ny, rows); j++) {
        const y = s.h - (j + 1) * z, reach = ease(sat(rows - j)) * nx;
        g.clearRect(0, y, s.w, z);
        for (let i = 0; i < nx; i++) {
          const x = x0 + i * z, there = j % 2 ? nx - i <= reach : i < reach, u = o.up(i, j);
          if (!there) { put(o.warp(i), x + m, y - .3, z - 2 * m, z + .6); continue; }
          if (u) {
            put(o.warp(i), x + m, y - .3, z - 2 * m, z + .6); put(o.weft(j), x - .3, y + m, m + .3, z - 2 * m); put(o.weft(j), x + z - m, y + m, m + .3, z - 2 * m);
            shade.rect(x + m - 1, y + m, 1, z - 2 * m); shade.rect(x + z - m, y + m, 1, z - 2 * m);
          } else {
            put(o.weft(j), x - .3, y + m, z + .6, z - 2 * m); put(o.warp(i), x + m, y - .3, z - 2 * m, m + .3); put(o.warp(i), x + m, y + z - m, z - 2 * m, m + .3);
            shade.rect(x + m, y + m - 1, z - 2 * m, 1); shade.rect(x + m, y + z - m, z - 2 * m, 1);
          }
        }
      }
      cols.forEach((p, c) => { g.fillStyle = dye(c); g.fill(p); });
      g.fillStyle = s.a(s.c.ink, .5); g.fill(shade);
    },
  });
}
const twill = (i, j) => mod(i - j, 4) < 2;
weaveItem("Plain weave, one over one under", "The weft passes over and under single warp threads, row by row.", { n: 12, up: (i, j) => (i + j) % 2 === 0, warp: () => 3, weft: () => -1 });
weaveItem("Twill weave, the denim diagonal", "Each row starts one thread later, so a diagonal line runs up the cloth.", { n: 18, up: twill, warp: () => 3, weft: () => -1 });
weaveItem("Satin weave with five ends", "Crossings are spread as far apart as possible, so long floats make a smooth face.", { n: 18, up: (i, j) => mod(i - 2 * j, 5) !== 0, warp: () => 1, weft: () => 2 });
weaveItem("Herringbone weave", "A twill that turns around every eight threads.", { n: 26, up: (i, j) => { const m = mod(i, 16); return mod((m < 8 ? m : 15 - m) - j, 4) < 2; }, warp: () => 9, weft: () => -1 });
weaveItem("Houndstooth from a plain twill", "The tooth shapes come only from four dark and four light threads in a 2 by 2 twill.", { n: 28, w: .94, up: twill, warp: (i) => (mod(i, 8) < 4 ? 9 : -1), weft: (j) => (mod(j, 8) < 4 ? 9 : -1) });
weaveItem("Basket weave in pairs", "Two threads move together as one, which makes a small checkerboard.", { n: 16, up: (i, j) => ((i >> 1) + (j >> 1)) % 2 === 0, warp: () => 5, weft: () => 2 });
const SETT = [[0, 10], [2, 2], [0, 6], [9, 4], [3, 8], [1, 2], [3, 8], [9, 4], [0, 6], [2, 2]], SETL = SETT.flatMap(([c, n]) => new Array(n).fill(c));
weaveItem("Tartan from one thread count", "The same list of colored threads is used for warp and weft, and the mixed squares appear by themselves.", { n: 60, w: .96, T: 8, up: twill, warp: (i) => SETL[i % SETL.length], weft: (j) => SETL[j % SETL.length] });

add("Cloth and stitches", "Weaving draft for four shafts", "Threading, tie-up and treadling are three small grids, and the cloth below is their matrix product.", {
  draw(g, t, s) {
    const N = 24, M = 18, z = min(s.w / (N + 6.5), s.h / (M + 6.5)), x0 = (s.w - z * (N + 5.5)) / 2, y0 = (s.h - z * (M + 5.5)) / 2, L = loop(t, 8, 2.4);
    const tri = (i) => [0, 1, 2, 3, 2, 1][i % 6], tie = [[1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 1], [1, 0, 0, 1]], r = L.k * M, row = min(M - 1, floor(r)), foot = tri(row);
    g.globalAlpha = L.a;
    const cell = (x, y, c) => { g.fillStyle = c; g.fillRect(x0 + x * z + .5, y0 + y * z + .5, z - 1, z - 1); }, on = r < M;
    for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) cell(i, 3 - k, tri(i) === k ? (on && tie[foot][k] ? s.p[1] : s.c.ink) : s.a(s.c.ink, .07));
    for (let f = 0; f < 4; f++) for (let k = 0; k < 4; k++) cell(N + 1.5 + f, 3 - k, tie[f][k] ? (on && f === foot ? s.p[1] : s.p[0]) : s.a(s.c.ink, .07));
    for (let j = 0; j < M; j++) {
      for (let f = 0; f < 4; f++) cell(N + 1.5 + f, j + 5.5, tri(j) === f ? (on && j === row ? s.p[1] : s.c.ink) : s.a(s.c.ink, .07));
      for (let i = 0; i < N; i++) { const u = tie[tri(j)][tri(i)]; cell(i, j + 5.5, j < r && i / N < r - j ? (u ? s.p[3] : s.a(s.p[2], .55)) : s.a(s.c.ink, .035)); }
    }
  },
});
add("Cloth and stitches", "Kagome basket in three directions", "Each strand goes over one of the other two directions and under the third, which locks the open hexagons.", {
  draw(g, t, s) {
    const R = hypot(s.w, s.h) / 2, z = min(s.w, s.h) / 3.4, w = z * .24, N = ceil(R / z) + 1, L = loop(t, 5, 3), dirs = [0, 1, 2].map((k) => [cos((k * TAU) / 3), sin((k * TAU) / 3)]), cols = [2, 5, 1];
    g.translate(s.w / 2, s.h / 2); g.globalAlpha = L.a; g.lineCap = "butt";
    const off = (n) => (n + .25) * z * H3 * 1.1547 , grow = (k, n) => ease((L.k * 3.3 - k) * 1.4 - (n + N) / (2 * N) * .4 + (k ? 0 : .3)) * 2 - 1;
    const strip = (k, n, a, b) => {
      const [ux, uy] = dirs[k], px = -uy * off(n), py = ux * off(n), e = grow(k, n) * R * 1.3; b = min(b, e); if (b <= a) return;
      g.strokeStyle = s.c.ink; g.lineWidth = w; line(g, px + ux * a, py + uy * a, px + ux * b, py + uy * b);
      g.strokeStyle = s.mix(s.c.panel, s.p[cols[k]], .62); g.lineWidth = w - 2.2; line(g, px + ux * (a - .5), py + uy * (a - .5), px + ux * (b + .5), py + uy * (b + .5));
      g.strokeStyle = s.a(s.c.ink, .25); g.lineWidth = .8; line(g, px + ux * a, py + uy * a, px + ux * b, py + uy * b);
    };
    for (let k = 0; k < 3; k++) for (let n = -N; n <= N; n++) strip(k, n, -R * 1.3, R * 1.3);
    // Redraw the piece of strand k that passes over strand k + 1.
    for (let k = 0; k < 3; k++) for (let n = -N; n <= N; n++) for (let m = -N; m <= N; m++) {
      const [ux, uy] = dirs[k], q = dirs[(k + 1) % 3], a = off(n), b = off(m), nx = -q[1], ny = q[0], d = ux * nx + uy * ny, p = (b - (-uy * a * nx + ux * a * ny)) / d;
      if (abs(p) < R * 1.2 && grow((k + 1) % 3, m) > -.99) strip(k, n, p - w * .85, p + w * .85);
    }
  },
});
// One knit stitch is a V; rows are worked from the bottom up.
const stitch = (c, x, y, w, h) => { for (const q of [-1, 1]) { c.moveTo(x, y + h * .62); c.bezierCurveTo(x + q * w * .16, y + h * .3, x + q * w * .52, y + h * .1, x + q * w * .46, y - h * .42); c.bezierCurveTo(x + q * w * .3, y - h * .62, x + q * w * .06, y - h * .3, x, y + h * .06); c.closePath(); } };
function knitItem(name, note, n, colorAt, o = {}) {
  add("Cloth and stitches", name, note, {
    src: o.src, init(s) { if (o.init) o.init(s, n); },
    keep: true,
    draw(g, t, s) {
      const w = s.w / round((s.w / min(s.w, s.h)) * n), h = w * .82, nx = round(s.w / w), ny = ceil(s.h / h) + 1, L = loop(t, o.T || 8, 2.4), done = floor((L.k * 1.02 * ny + .5) * nx), P = new Map(), S = (s.st.pen ||= { n: -1 });
      if (L.a < 1) { g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,.14)"; g.fillRect(0, 0, s.w, s.h); return; }
      if (S.n !== L.n) { S.n = L.n; S.q = 0; g.clearRect(0, 0, s.w, s.h); }
      for (let q = S.q; q < min(done, nx * ny); q++) {
        const j = floor(q / nx), i = j % 2 ? nx - 1 - (q % nx) : q % nx, c = colorAt(i, j, s, nx, ny); if (!P.has(c)) P.set(c, new Path2D());
        stitch(P.get(c), (i + .5) * w, s.h - (j + .5) * h, w, h);
      }
      S.q = max(S.q, done);
      P.forEach((p, c) => { g.fillStyle = c < 0 ? s.mix(s.c.panel, s.c.ink, .16) : s.mix(s.c.panel, s.p[c], .85); g.fill(p); });
    },
  });
}
knitItem("Stockinette stitch, row by row", "The yarn walks right, then left, and every loop hangs from the loop below.", 12, (i, j) => [0, 0, 0, 5, 0, 0, 0, 2][(j >> 1) % 8]);
const FAIR = ["..x...x.", ".xxx.xxx", "xx.xxx.x", ".x.x.x.x", "x...x...", "........", "xx..xx..", "..xx..xx", "........", "x...x...", ".x.x.x.x", "xx.xxx.x", ".xxx.xxx", "..x...x.", "........", "oooooooo"];
knitItem("Two-color knitting from a chart", "A small chart of eight stitches repeats around the row, as in stranded color work.", 26, (i, j) => ({ ".": -1, x: j % 32 < 16 ? 1 : 3, o: 0 }[FAIR[j % 16][i % 8]]), { T: 9 });
knitItem("Rule 90 scarf", "Each stitch is colored by the two stitches diagonally below it, so the scarf knits a Sierpinski pattern.", 40, (i, j, s) => (s.st[j] && s.st[j][i] ? 0 : -1), {
  T: 9, src: "https://mathworld.wolfram.com/Rule90.html",
  init(s, n) { const nx = round((s.w / min(s.w, s.h)) * n), ny = ceil(s.h / ((s.w / nx) * .82)) + 1, G = [new Uint8Array(nx)]; G[0][nx >> 1] = 1; for (let j = 1; j < ny; j++) G.push(G[j - 1].map((_, i) => (G[j - 1][i - 1] || 0) ^ (G[j - 1][i + 1] || 0))); s.st = G; },
});
add("Cloth and stitches", "Cable knit ropes", "Groups of stitches trade places every few rows, always with the same group in front.", {
  draw(g, t, s) {
    const n = max(2, round(s.w / s.h * 2.4)), W = s.w / n, h = min(s.h / 16, W / 7), ny = ceil(s.h / h) + 2, sw = W * .13, scroll = (t * .6) % 12;
    const back = new Path2D(); for (let k = 0; k < n; k++) for (let j = -1; j < ny; j++) for (const x of [.04, .96]) { const y = s.h - (j + .5 - scroll % 1) * h; back.moveTo((k + x) * W - sw * .5, y); back.quadraticCurveTo((k + x) * W, y - h * .5, (k + x) * W + sw * .5, y); }
    pen(g, s.a(s.c.ink, .3), h * .3); g.stroke(back);
    for (let k = 0; k < n; k++) for (const pass of [0, 1]) {
      const P = new Path2D(), Q = new Path2D();
      for (let j = -2; j < ny + 1; j++) for (const strand of [0, 1]) {
        const J = j + floor(scroll), ph = (J / 12) * PI + strand * PI, x = cos(ph), front = -sin(ph) * (k % 2 ? -1 : 1) >= -.01;
        if ((front ? 1 : 0) !== pass) continue;
        const y = s.h - (j + .5 - scroll % 1) * h;
        for (const c of [-1, 0, 1]) { const cx = (k + .5) * W + x * W * .19 + c * sw; stitch(P, cx, y, sw * 1.02, h * 1.25); }
        Q.rect((k + .5) * W + x * W * .19 - sw * 1.55, y - h * .5, sw * 3.1, h * 1.02);
      }
      g.fillStyle = s.c.panel; g.fill(Q); g.fillStyle = s.mix(s.c.panel, s.p[2], pass ? .95 : .6); g.fill(P);
    }
  },
});
add("Cloth and stitches", "Cross-stitch sampler", "Crosses fill a symmetric motif in reading order, first one arm and then the other.", {
  init(s) {
    const n = 21, m = 10, G = [];
    for (let j = 0; j < n; j++) { G.push([]); for (let i = 0; i < n; i++) { const x = abs(i - m), y = abs(j - m), a = max(x, y), b = min(x, y), d = x + y; G[j].push(d === 0 ? 2 : a <= 8 && b >= 1 && b <= (a <= 4 ? a - 1 : 8 - a) ? 1 : a === b && a > 5 && a < 9 ? 3 : d === 14 && a < 9 ? 3 : a === 10 && d % 2 === 0 ? 0 : a === 9 && b % 4 === 0 ? 5 : -1); } }
    s.st = G;
  },
  draw(g, t, s) {
    const n = 21, z = min(s.w, s.h) / (n + 1), nx = ceil(s.w / z / 2) * 2 + 1, L = loop(t, 7, 2.4), x0 = (s.w - nx * z) / 2, y0 = (s.h - n * z) / 2, o = (nx - n) / 2, m = L.k * n * nx + 30;
    g.globalAlpha = L.a; g.fillStyle = s.a(s.c.ink, .16);
    for (let j = 0; j <= n; j++) for (let i = 0; i <= nx; i++) g.fillRect(x0 + i * z - .6, y0 + j * z - .6, 1.2, 1.2);
    const P = s.p.map(() => new Path2D());
    for (let j = 0; j < n; j++) for (let i = 0; i < nx; i++) {
      const q = j * nx + i; if (q > m) break;
      const I = mod(i - o, n - 1), c = s.st[j][I]; if (c < 0) continue;
      const x = x0 + i * z, y = y0 + j * z, e = sat((m - q) / 8), a = sat(e * 2), b = sat(e * 2 - 1), d = z * .14, l = z - 2 * d;
      P[c].moveTo(x + d, y + z - d); P[c].lineTo(x + d + l * a, y + z - d - l * a);
      if (b) { P[c].moveTo(x + d, y + d); P[c].lineTo(x + d + l * b, y + d + l * b); }
    }
    P.forEach((p, i) => { pen(g, s.p[i], z * .2); g.stroke(p); });
  },
});
add("Cloth and stitches", "Hitomezashi stitches from coin flips", "Each row and column starts on the front or the back by a coin flip, and the running stitches close into shapes that two colors can fill.", {
  src: "https://www.numberphile.com/videos/hitomezashi-stitch-patterns",
  init(s) {
    const z = min(s.w, s.h) / 17, nx = ceil(s.w / z) + 1, ny = ceil(s.h / z) + 1;
    s.st = { z, nx, ny, sets: Array.from({ length: 4 }, () => ({ r: Array.from({ length: ny + 1 }, () => (s.rnd() < .5 ? 1 : 0)), c: Array.from({ length: nx + 1 }, () => (s.rnd() < .5 ? 1 : 0)) })) };
  },
  draw(g, t, s) {
    const { z, nx, ny, sets } = s.st, L = loop(t, 6, 2.4), { r, c } = sets[L.n % 4], k = L.k * 3 + .12;
    g.globalAlpha = L.a; const f = ease(k - 2);
    if (f > 0) {
      g.fillStyle = s.a(s.p[3], .22 * f); g.beginPath();
      // Crossing a stitch changes the color; walk along the top row, then down each column.
      let top = 0;
      for (let i = 0; i < nx; i++) { if (i && c[i] % 2 === 0) top ^= 1; let v = top; for (let j = 0; j < ny; j++) { if (j && (i + r[j]) % 2 === 0) v ^= 1; if (v) g.rect(i * z, j * z, z + .4, z + .4); } }
      g.fill();
    }
    g.beginPath();
    for (let j = 0; j <= ny; j++) { const e = ease((k - (j / ny) * .5) * 1.6) * nx; for (let i = r[j]; i < e; i += 2) { g.moveTo((i + .1) * z, j * z); g.lineTo((min(e, i + .9)) * z, j * z); } }
    for (let i = 0; i <= nx; i++) { const e = ease((k - 1 - (i / nx) * .5) * 1.6) * ny; for (let j = c[i]; j < e; j += 2) { g.moveTo(i * z, (j + .1) * z); g.lineTo(i * z, min(e, j + .9) * z); } }
    pen(g, s.mix(s.p[3], s.c.ink, .35), max(1.4, z * .15)); g.stroke();
  },
});
function sashiko(name, note, n, o) {
  add("Cloth and stitches", name, note, {
    init(s) { const z = min(s.w, s.h) / n; s.st = { z, L: o.lines(s, z) }; },
    draw(g, t, s) {
      const { z, L: G } = s.st, L = loop(t, 6, 2.6), d = z * (o.dash || .11);
      g.fillStyle = s.mix(s.c.panel, s.p[3], .92); g.fillRect(0, 0, s.w, s.h); g.globalAlpha = L.a;
      pen(g, s.mix("#ffffff", s.p[2], .12), max(1.3, z * .035));
      G.forEach((p, i) => {
        const e = ease((L.k * 1.1 - (i / G.length) * .7) / .3 + .15); if (e <= 0) return;
        // A dash pattern cut at the current length stitches the line in order.
        const len = p.len * e, a = []; let q = 0; while (q + d < len) { a.push(d, d * .62); q += d * 1.62; } a.push(0, p.len + 9);
        if (a.length % 2) a.push(0); g.setLineDash(a); g.stroke(p.c);
      });
      g.setLineDash([]);
    },
  });
}
const pathOf = (pts, close) => { const c = new Path2D(); let len = 0; pts.forEach((p, i) => { if (i) { c.lineTo(...p); len += hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); } else c.moveTo(...p); }); if (close) c.closePath(); return { c, len }; };
const arcOf = (x, y, r, a = 0, b = TAU) => { const c = new Path2D(); c.arc(x, y, r, a, b); return { c, len: r * abs(b - a) }; };
sashiko("Asanoha hemp leaf in sashiko", "Six-pointed hemp leaves from straight running stitches on a grid of triangles.", 2.3, { dash: .06, lines(s, z) {
  const L = [], a = z / 2, h = a * H3;
  for (let j = -1; j * h * 2 < s.h + z; j++) for (let i = -1; i * a * 2 < s.w + z * 2; i++) for (const q of [0, 1]) {
    const x = (i + (j & 1 ? .5 : 0)) * a * 2 - (q ? 0 : a), y = j * h * 2, T = q ? [[x, y], [x + 2 * a, y], [x + a, y + 2 * h]] : [[x + a, y], [x, y + 2 * h], [x + 2 * a, y + 2 * h]], c = [(T[0][0] + T[1][0] + T[2][0]) / 3, (T[0][1] + T[1][1] + T[2][1]) / 3];
    if (q) L.push(pathOf([T[0], T[1]]), pathOf([T[1], T[2]]), pathOf([T[2], T[0]]));
    for (const p of T) L.push(pathOf([p, c]));
  }
  return L;
} });
sashiko("Shippo circles in sashiko", "Overlapping circles, each one passing through the centers of its neighbors on the grid.", 3.2, { lines(s, z) {
  const L = [], r = z * .7071; for (let j = -1; j * z < s.h + z; j++) for (let i = -1; i * z < s.w + z; i++) L.push(arcOf(i * z, j * z, r)); return L;
} });
sashiko("Seigaiha waves in sashiko", "Rows of fans overlap like roof tiles and stand for calm sea waves.", 2.6, { dash: .07, lines(s, z) {
  const L = [], R = z / 2; for (let j = -1; j * R * .5 < s.h + R; j++) for (let i = -1; i * z < s.w + z; i++) for (const k of [1, .72, .44]) {
    const x = (i + (j & 1 ? .5 : 0)) * z, y = j * R * .5 + R * .5, r = R * k, P = [];
    // Keep only the part above the fans of the two rows in front.
    for (let q = 0; q <= 40; q++) { const a = PI + (q / 40) * PI, p = [x + r * cos(a), y + r * sin(a)]; const hid = [[-.5, 1], [.5, 1], [0, 2]].some(([u, v]) => hypot(p[0] - x - u * z, p[1] - y - v * R * .5) < R - .01); if (!hid) P.push(p); }
    if (P.length > 1) L.push(pathOf(P));
  }
  return L;
} });
add("Cloth and stitches", "Log cabin quilt, barn raising", "Strips are sewn around a small square, light on two sides and dark on the other two; turning the blocks makes the large diamonds.", {
  draw(g, t, s) {
    const n = 6, z = s.h / n, nx = ceil(s.w / z / 2) * 2, L = loop(t, 6.5, 2.6), x0 = (s.w - nx * z) / 2, K = 4, q = z / (2 * K + 1);
    g.globalAlpha = L.a; const k = L.k * (4 * K + 5) + 1.6, dark = [0, 3, 0, 3], light = [2, 2, 2, 2];
    for (let i = 0; i < nx; i++) for (let j = 0; j < n; j++) {
      const rot = i < nx / 2 ? (j < n / 2 ? 0 : 3) : j < n / 2 ? 1 : 2;
      g.save(); g.translate(x0 + (i + .5) * z, (j + .5) * z); g.rotate((rot * PI) / 2);
      const rect = (x, y, w, h, c, a) => { g.fillStyle = s.mix(s.c.panel, s.p[c], a); g.fillRect(x * q, y * q, w * q, h * q); g.strokeStyle = s.c.panel; g.lineWidth = .8; g.strokeRect(x * q, y * q, w * q, h * q); };
      rect(-.5, -.5, 1, 1, 1, .95);
      for (let r = 0; r < K; r++) for (let m = 0; m < 4; m++) {
        const e = ease(k - 1 - (r * 4 + m)); if (e <= 0) continue; const a = r + .5, b = r + 1.5, D = m > 1 ? dark[r] : light[r], A = m > 1 ? .9 - .12 * (r % 2) : .32 + .12 * (r % 2);
        if (m === 0) rect(-a, -b, 2 * a * e, 1, D, A); if (m === 1) rect(-b, -b, 1, (2 * a + 1) * e, D, A); if (m === 2) rect(-b, a, (2 * a + 1) * e, 1, D, A); if (m === 3) rect(a, b - (2 * a + 2) * e, 1, (2 * a + 2) * e, D, A);
      }
      g.restore();
    }
  },
});
add("Cloth and stitches", "Flat braid with seven strands", "Outer strands take turns crossing toward the middle, over one and under one.", {
  draw(g, t, s) {
    const n = 7, H = s.h * .72, z = H / n, st = z * 1.5, N = ceil(s.w / st) + n * 2 + 4, sh = (t * 26 * (s.h / 200)) % (st * 2 * n), w = z * .62;
    g.lineCap = "butt"; g.translate(0, s.h / 2);
    // Strand k zigzags between the edges; its phase is k periods apart.
    const pos = (k, u) => { const T = 2 * n, v = mod(u + k * 2, T); return (v < n ? v : T - v) - n / 2; };
    const seg = (k, a, b, c, lw) => { g.beginPath(); for (let i = 0; i <= 6; i++) { const u = lerp(a, b, i / 6), v = pos(k, u), y = (n / 2) * .93 * sin(v / (n / 2) * PI / 2 * .98) ; g.lineTo(u * st - sh - st * 2, (abs(v) > n / 2 - .6 ? y : lerp(y, v, .9)) * z); } g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = "round"; g.stroke(); };
    for (const pass of [0, 1]) for (let i = 0; i < N * 2; i++) for (let k = 0; k < n; k++) {
      // Between two crossings a strand is over, then under.
      const u0 = i - .5, m = floor(u0 + .5 + k * 2), v = mod(m, 2 * n), over = (v % 2) ^ (v < n ? 1 : 0); if (over !== pass || u0 * st - sh > s.w + st * 3) continue;
      const c = s.mix(s.c.panel, s.p[k % 6], .8);
      seg(k, u0 - .02, u0 + 1.02, s.c.ink, w + 2.4); seg(k, u0 - .1, u0 + 1.1, c, w);
    }
  },
});

// ---- Knots and line kolam ------------------------------------------------------------------------
// Knotwork on a grid: crossings sit where i + j is odd; a wall at a crossing makes the strands bounce.
function knotGrid(m, n, wall) {
  const X = [];
  for (let i = 0; i <= 2 * m; i++) for (let j = 0; j <= 2 * n; j++) if ((i + j) % 2) X.push({ i, j, w: i === 0 || i === 2 * m ? "v" : j === 0 || j === 2 * n ? "h" : wall(i, j) || "x" });
  const at = new Map(X.map((c) => [c.i + "," + c.j, c]));
  // Walk along the threads. Ports: 0 NE, 1 SE, 2 SW, 3 NW.
  const D = [[1, -1], [1, 1], [-1, 1], [-1, -1]], turnTo = { x: [2, 3, 0, 1], h: [3, 2, 1, 0], v: [1, 0, 3, 2] }, seen = new Set(), threads = [];
  for (const c of X) for (const p0 of [0, 1, 2, 3]) {
    let q = c, p = p0; const T = [];
    if (!at.has(c.i + D[p0][0] + "," + (c.j + D[p0][1]))) continue;
    while (!seen.has(q.i + "," + q.j + "," + p)) {
      seen.add(q.i + "," + q.j + "," + p); const o = turnTo[q.w][p]; seen.add(q.i + "," + q.j + "," + o); T.push({ c: q, a: p, b: o });
      q = at.get(q.i + D[o][0] + "," + (q.j + D[o][1])); p = (o + 2) % 4;
    }
    if (T.length) threads.push(T);
  }
  return { X, threads, D };
}
// Points of one passage through a crossing, in grid units.
const passage = ({ c, a, b }, D, n = 5) => {
  const p = [c.i + D[a][0] / 2, c.j + D[a][1] / 2], q = [c.i + D[b][0] / 2, c.j + D[b][1] / 2];
  if (c.w === "x") return [p, [c.i, c.j], q];
  const out = [], m = c.w === "h" ? [0, D[a][1] * .06] : [D[a][0] * .06, 0];
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; out.push([u * u * p[0] + 2 * u * t * (c.i + m[0]) + t * t * q[0], u * u * p[1] + 2 * u * t * (c.j + m[1]) + t * t * q[1]]); }
  return out;
};
function drawKnot(g, s, K, map, w, colors, upto = 1e9) {
  const { threads, D } = K, C = new Map();
  threads.forEach((T, k) => T.forEach((v, i) => { const key = v.c.i + "," + v.c.j; if (!C.has(key)) C.set(key, []); C.get(key).push({ v, k, i }); }));
  const lay = ({ v, k, i }) => {
    if (i >= upto) return;
    const P = passage(v, D, 6).map((p) => map(p[0], p[1]));
    const a = lp(P[0], P[1], -.06), z = lp(P[P.length - 1], P[P.length - 2], -.06), Q = [a, ...P, z];
    g.lineCap = "butt"; g.lineJoin = "round";
    shape(g, P, null, s.c.ink, w + 2.4, false); shape(g, Q, null, colors(k), w, false);
  };
  const all = [...C.values()];
  // First every under strand and bounce, then the over strands; the lean decides who is on top.
  for (const L of all) for (const q of L) if (q.v.c.w !== "x" || (q.v.a % 2 === 0) !== (q.v.c.i % 2 === 0)) lay(q);
  for (const L of all) for (const q of L) if (q.v.c.w === "x" && (q.v.a % 2 === 0) === (q.v.c.i % 2 === 0)) lay(q);
}
const symWalls = (rnd, m, n, dens) => {
  const M = new Map();
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) if ((i + j) % 2 && rnd() < dens) M.set(i + "," + j, rnd() < .5 ? "h" : "v");
  return (i, j) => M.get(min(i, 2 * m - i) + "," + min(j, 2 * n - j));
};
add("Knots and kolam", "Celtic plait with changing breaks", "Breaks in a regular plait force the ribbon to turn back, and each closed ribbon gets its own color.", {
  src: "https://entrelacs.net/IMG/pdf/poster-entrelacs_en.pdf",
  init(s) { const n = 5, m = max(5, round((n * s.w) / s.h)); s.st = { n, m, K: Array.from({ length: 5 }, (_, i) => knotGrid(m, n, symWalls(s.rnd, m, n, [0, .22, .3, .36, .26][i]))) }; },
  draw(g, t, s) {
    const { n, m, K } = s.st, T = 3.6, q = floor(t / T) % K.length, u = t % T, z = min(s.w / (2 * m + 1.6), s.h / (2 * n + 1.6));
    g.beginPath(); g.rect(0, 0, s.w * ease(u * 1.1 + .12), s.h); g.clip(); g.translate(s.w / 2 - m * z, s.h / 2 - n * z);
    drawKnot(g, s, K[q], (x, y) => [x * z, y * z], z * .46, (k) => s.mix(s.c.panel, s.p[[0, 2, 1, 3, 5, 4][k % 6]], .75)); veil(g, (T - u) * 3);
  },
});
add("Knots and kolam", "Celtic knot drawn as one ribbon", "The pen follows the thread through all crossings until it meets its own start.", {
  init(s) {
    const n = 4, m = max(4, round((n * s.w) / s.h)); let K, best = null;
    for (let i = 0; i < 300; i++) { K = knotGrid(m, n, symWalls(s.rnd, m, n, .27)); if (!best || K.threads.length < best.threads.length) best = K; if (best.threads.length === 1) break; }
    s.st = { n, m, K: best, len: max(...best.threads.map((x) => x.length)) };
  },
  draw(g, t, s) {
    const { n, m, K, len } = s.st, z = min(s.w / (2 * m + 1.6), s.h / (2 * n + 1.6)), L = loop(t, 8, 2.6);
    g.translate(s.w / 2 - m * z, s.h / 2 - n * z);
    drawKnot(g, s, K, (x, y) => [x * z, y * z], z * .5, (k) => s.mix(s.c.panel, s.p[[1, 0, 3, 2][k % 4]], .7), L.k * len + 2); veil(g, L.a);
  },
});
add("Knots and kolam", "Celtic knot bent into a ring", "The same grid of crossings, wrapped around a circle without a seam.", {
  init(s) { s.st = { r: .5 }; },
  draw(g, t, s) {
    // Wrapping is done by hand: angles repeat every m columns.
    const m = 14, rows = 4, R = min(s.w, s.h) * .47, r0 = R * .5, X = (i, j) => { const a = ((i / (2 * m)) * TAU) + t * .06, r = r0 + ((R - r0) * j) / (2 * rows); return [r * cos(a), r * sin(a)]; };
    g.translate(s.w / 2, s.h / 2); const D = [[1, -1], [1, 1], [-1, 1], [-1, -1]], cr = [];
    const breakAt = (i, j) => (j === rows && i % 4 === 1 ? "v" : (j === rows - 2 || j === rows + 2) && i % 4 === 3 ? "h" : null);
    for (let i = 0; i < 2 * m; i++) for (let j = 0; j <= 2 * rows; j++) if ((i + j) % 2) cr.push({ i, j, w: j === 0 || j === 2 * rows ? "h" : breakAt(i, j) || "x" });
    const put = (c, a, b) => { if (c.j === 0 && (a === 0 || a === 3)) return; if (c.j === 2 * rows && (a === 1 || a === 2)) return; const P = passage({ c, a, b }, D, 6).map((p) => X(...p)), r = hypot(...P[1]), w = ((R - r0) / rows) * .26 * (.55 + .45 * (r / R)); g.lineCap = "butt"; shape(g, P, null, s.c.ink, w + 2.2, false); const Q = [lp(P[0], P[1], -.06), ...P, lp(P[P.length - 1], P[P.length - 2], -.06)]; shape(g, Q, null, s.mix(s.c.panel, s.p[0], .7), w, false); };
    const pairs = { x: [[0, 2], [1, 3]], h: [[0, 3], [1, 2]], v: [[0, 1], [2, 3]] };
    for (const c of cr) if (c.w !== "x") pairs[c.w].forEach(([a, b]) => put(c, a, b));
    for (const c of cr) if (c.w === "x") { const q = c.i % 2 ? [0, 1] : [1, 0]; q.forEach((k) => put(c, ...pairs.x[k])); }
  },
});
// Closed curves in space, painted from back to front with an outline, give correct crossings.
function strandItem(name, note, o) {
  add("Knots and kolam", name, note, {
    src: o.src,
    draw(g, t, s) {
      const L = loop(t, o.T || 6, 2.6), R = min(s.w, s.h) * .46, w = R * (o.w || .1), S = [], N = o.N || 220;
      o.curves.forEach((f, c) => { const P = Array.from({ length: N + 1 }, (_, i) => f((i / N) * TAU)); for (let i = 0; i < N; i++) S.push({ c, i, a: P[i], b: P[i + 1], z: (P[i][2] + P[i + 1][2]) / 2 }); });
      const m = L.k * N * 1.02 + 6;
      g.translate(s.w / 2, s.h / 2 + (o.dy || 0) * R);
      const Q = S.filter((q) => q.i < m).sort((a, b) => a.z - b.z);
      for (const q of Q) {
        const d = [q.b[0] - q.a[0], q.b[1] - q.a[1]], x0 = q.a[0] * R, y0 = q.a[1] * R, x1 = q.b[0] * R, y1 = q.b[1] * R;
        g.lineCap = "butt"; g.strokeStyle = s.c.ink; g.lineWidth = w + 2.6; line(g, x0 - d[0] * R, y0 - d[1] * R, x1 + d[0] * R, y1 + d[1] * R);
        g.strokeStyle = s.mix(s.c.panel, s.p[(o.col || [0, 1, 2, 3])[q.c]], .72); g.lineWidth = w; line(g, x0 - d[0] * R * 1.6, y0 - d[1] * R * 1.6, x1 + d[0] * R * 1.6, y1 + d[1] * R * 1.6);
      }
      veil(g, L.a);
    },
  });
}
strandItem("Turk's head mat with three leads", "One rope runs three times around while it weaves in and out ten times.", { w: .1, N: 420, curves: [(a) => { const r = .68 + .27 * cos(10 * a); return [r * cos(3 * a), r * sin(3 * a), sin(20 * a)]; }], T: 8 });
strandItem("Trefoil rope, the three-lobed knot", "The simplest true knot: three crossings that alternate over and under.", { w: .11, N: 240, dy: -.12, curves: [(a) => [(sin(a) + 2 * sin(2 * a)) / 3, -(cos(a) - 2 * cos(2 * a)) / 3, -sin(3 * a)]] });
strandItem("Borromean rings, linked in threes", "No two rings are linked, yet the three together cannot be pulled apart.", { w: .1, N: 150, col: [0, 1, 2], curves: [0, 1, 2].map((k) => (a) => { const b = (k * TAU) / 3 - PI / 2; return [.36 * cos(b) + .56 * cos(a + b), .36 * sin(b) + .56 * sin(a + b), sin(3 * a)]; }) });
strandItem("Figure-eight knot as a rope mat", "The simplest knot after the trefoil, with four crossings.", { w: .1, N: 260, col: [3], curves: [(a) => { const q = 2 + cos(2 * a); return [(q * cos(3 * a)) / 3.05, (q * sin(3 * a)) / 3.05, sin(4 * a)]; }] });
function mirrorCurve(name, note, o) {
  add("Knots and kolam", name, note, {
    src: o.src,
    init(s) {
      const n = o.n, m = o.wide ? max(n + 1, round((n * s.w) / s.h)) : n; let M = m; if (o.wide) while ((function gcd(a, b) { return b ? gcd(b, a % b) : a; })(M, n) !== 1) M++;
      const make = () => { const K = knotGrid(M, n, o.walls(s.rnd, M, n)); return K.threads.map((T) => { const P = T.flatMap((v) => { const q = passage(v, K.D, 8); return v.c.w === "x" ? [q[0], q[2]] : q.slice(0, -1); }); return chaikin(P, 2, true); }); };
      s.st = { m: M, n, sets: Array.from({ length: o.sets || 1 }, make) };
    },
    draw(g, t, s) {
      const { m, n, sets } = s.st, z = min(s.w / (2 * m + 1), s.h / (2 * n + 1)), L = loop(t, o.T || 7, 2.4), T = sets[L.n % sets.length];
      g.translate(s.w / 2 - m * z, s.h / 2 - n * z); g.globalAlpha = 1; g.fillStyle = s.a(s.c.ink, .75);
      for (let i = 1; i < 2 * m; i += 2) for (let j = 1; j < 2 * n; j += 2) disc(g, i * z, j * z, max(1.3, z * .13));
      g.globalAlpha = L.a; g.scale(z, z);
      T.forEach((P, i) => { pen(g, s.p[o.col[i % o.col.length]], max(1.6, z * .13) / z); partial(g, [...P, P[0]], L.k * 1.02 + .01); });
    },
  });
}
mirrorCurve("Sona drawing, one line around every dot", "A line that bounces off the walls visits every dot without lifting the finger, because the sides have no common divisor.", { n: 4, wide: true, walls: () => () => null, col: [1], src: "https://en.wikipedia.org/wiki/Sona_(ideograph)" });
mirrorCurve("Pulli kolam loops", "A grid of rice-flour dots with loops drawn around them, with four-way symmetry.", { n: 5, sets: 5, col: [0, 1, 3, 2, 4, 5], src: "https://en.wikipedia.org/wiki/Kolam", walls: (rnd, m) => { const M = new Map(); for (let i = 1; i <= m; i++) for (let j = 1; j <= m; j++) if ((i + j) % 2 && rnd() < .42 && i > j) { const w = rnd() < .6; M.set(i + "," + j, w ? "v" : "h"); M.set(j + "," + i, w ? "h" : "v"); } return (i, j) => M.get(min(i, 2 * m - i) + "," + min(j, 2 * m - j)); } });

// ---- Op art and moire ----------------------------------------------------------------------------
add("Op art and moire", "Moire of two circle families", "Two sets of equal rings slide apart, and bands appear where their lines meet.", {
  draw(g, t, s) {
    const R = hypot(s.w, s.h), d = R / 70, x = min(s.w, s.h) * .22 * sin(t * .5), y = min(s.w, s.h) * .06 * sin(t * .31);
    pen(g, s.c.ink, d * .5);
    for (const q of [-1, 1]) { g.beginPath(); for (let r = d; r < R * .72; r += d) { g.moveTo(s.w / 2 + q * x + r, s.h / 2 + q * y); g.arc(s.w / 2 + q * x, s.h / 2 + q * y, r, 0, TAU); } g.stroke(); }
  },
});
add("Op art and moire", "Moire of two line grids", "A turn of a few degrees between equal gratings makes wide bands, wider for smaller angles.", {
  draw(g, t, s) {
    const R = hypot(s.w, s.h) / 2, d = R / 32, a = .02 + .1 * (1 - cos(t * .4)); g.translate(s.w / 2, s.h / 2);
    for (const q of [-1, 1]) { g.save(); g.rotate(q * a); g.beginPath(); for (let x = -R; x < R; x += d) g.rect(x, -R, d * .5, 2 * R); g.fillStyle = s.a(q < 0 ? s.p[0] : s.p[1], .85); g.fill(); g.restore(); }
  },
});
add("Op art and moire", "Twisted honeycomb moire", "Two layers of the same honeycomb of dots, turned a little, show a large honeycomb, as in twisted graphene.", {
  init(s) { const R = hypot(s.w, s.h) / 2, z = R / 30, P = []; for (let i = -60; i < 60; i++) for (let j = -60; j < 60; j++) for (const q of [0, 1]) { const x = (i + j / 2) * z * sqrt(3), y = j * z * 1.5 + q * z; if (hypot(x, y) < R + z) P.push([x, y]); } const c = new Path2D(); for (const [x, y] of P) { c.moveTo(x + z * .34, y); c.arc(x, y, z * .34, 0, TAU); } s.st = c; },
  draw(g, t, s) { const a = (1.2 + 1.8 * sin(t * .3 + .6)) * PI / 180; g.translate(s.w / 2, s.h / 2); for (const q of [-1, 1]) { g.save(); g.rotate(q * a); g.fillStyle = s.a(s.p[q < 0 ? 0 : 3], .8); g.fill(s.st); g.restore(); } },
});
add("Op art and moire", "Radial moire of two fans", "Two bundles of rays from nearby centers draw circles through both centers.", {
  draw(g, t, s) {
    const R = hypot(s.w, s.h), n = 90, d = min(s.w, s.h) * (.1 + .09 * sin(t * .6)); g.fillStyle = s.a(s.c.ink, .85);
    for (const q of [-1, 1]) { g.beginPath(); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = a + PI / n; g.moveTo(s.w / 2 + q * d, s.h / 2); g.lineTo(s.w / 2 + q * d + R * cos(a), s.h / 2 + R * sin(a)); g.lineTo(s.w / 2 + q * d + R * cos(b), s.h / 2 + R * sin(b)); g.closePath(); } g.fill(); }
  },
});
add("Op art and moire", "Scanimation: a grille that makes a picture move", "Six frames of a turning triangle are cut into thin strips; a sliding grille shows one frame at a time.", {
  draw(g, t, s) {
    const N = 6, w = max(1.2, s.w / 300), r = min(s.w, s.h) * .4, bar = w * N, off = mod(t * 6, N) * w;
    const tri = (k) => { const a = (k / N) * (TAU / 3); return [0, 1, 2].map((i) => [s.w / 2 + r * cos(a + (i * TAU) / 3), s.h / 2 + r * .15 + r * sin(a + (i * TAU) / 3)]); };
    for (let k = 0; k < N; k++) { g.save(); g.beginPath(); for (let x = k * w; x < s.w; x += bar) g.rect(x, 0, w, s.h); g.clip(); shape(g, tri(k), s.c.ink); g.restore(); }
    // The grille covers the lower part first, then everything.
    const cover = swing(t, 1.5, 4) * s.h; g.fillStyle = s.p[3]; g.beginPath(); for (let x = off - bar; x < s.w; x += bar) g.rect(x + w, s.h - cover, bar - w, cover); g.fill();
  },
});
add("Op art and moire", "Bulging checkerboard", "Squares grow toward one point as if a ball pressed through the page.", {
  draw(g, t, s) {
    const n = 18, z = max(s.w, s.h) / n, R = min(s.w, s.h) * .46, cx = s.mx ?? s.w / 2 + s.w * .16 * cos(t * .5), cy = s.my ?? s.h / 2 + s.h * .1 * sin(t * .8);
    const f = (x, y) => { const dx = x - cx, dy = y - cy, d = hypot(dx, dy); if (d >= R || !d) return [x, y]; const k = sin(((d / R) * PI) / 2) * R / d; return [cx + dx * lerp(1, k, .92), cy + dy * lerp(1, k, .92)]; };
    g.fillStyle = s.c.ink; g.beginPath();
    for (let i = -1; i <= n; i++) for (let j = -1; j * z < s.h + z; j++) { if ((i + j) % 2) continue; const x = i * z, y = j * z, P = []; for (const [a, b, c, d] of [[0, 0, 1, 0], [1, 0, 0, 1], [1, 1, -1, 0], [0, 1, 0, -1]]) for (let q = 0; q < 4; q++) P.push(f(x + (a + (c * q) / 4) * z, y + (b + (d * q) / 4) * z)); poly(g, P); }
    g.fill();
  },
});
add("Op art and moire", "Checkerboard squeezed into a fold", "Columns get narrower toward one line, and the flat page seems to fall into a crease.", {
  draw(g, t, s) {
    const n = 12, z = s.h / n, c = .62 + .12 * sin(t * .5); g.fillStyle = s.c.ink; g.beginPath(); let x = 0, k = 0;
    while (x < s.w) { const u = x / s.w - c, w = max(1.2, z * min(1, .05 + abs(u) * (u < 0 ? 1.9 : 3.2))); for (let j = k % 2; j < n; j += 2) g.rect(x, j * z, w, z); x += w; k++; }
    g.fill();
  },
});
add("Op art and moire", "Waving stripes", "Equal stripes with a drifting phase, so a flat page looks like cloth.", {
  draw(g, t, s) {
    const n = 30, d = (s.w * 1.3) / n; g.fillStyle = s.c.ink; g.beginPath();
    const X = (x, y) => x + d * 1.7 * sin((y / s.h) * 5.2 + t * .9 + sin((x / s.w) * 3 + t * .4) * 1.4) * (.5 + .5 * sin((x / s.w) * PI));
    for (let i = -3; i < n; i++) { const x = i * d; for (let q = 0; q <= 30; q++) { const y = (q / 30) * s.h; g[q ? "lineTo" : "moveTo"](X(x, y), y); } for (let q = 30; q >= 0; q--) { const y = (q / 30) * s.h; g.lineTo(X(x + d / 2, y), y); } g.closePath(); }
    g.fill();
  },
});
add("Op art and moire", "Sphere drawn only by stripe shifts", "Horizontal lines bend up inside a circle, and no outline is needed to see the ball.", {
  draw(g, t, s) {
    const n = 34, d = s.h / n, R = min(s.w, s.h) * .36, cx = s.w / 2 + s.w * .14 * sin(t * .5), cy = s.h / 2; pen(g, s.c.ink, d * .42);
    for (let j = 0; j <= n; j++) { g.beginPath(); const y = (j + .5) * d; for (let i = 0; i <= 90; i++) { const x = (i / 90) * s.w, q = 1 - ((x - cx) ** 2 + (y - cy) ** 2) / (R * R); g.lineTo(x, y - (q > 0 ? sqrt(q) * R * .34 * (.75 + .25 * sin(t)) : 0)); } g.stroke(); }
  },
});
add("Op art and moire", "Nested squares that turn into a tunnel", "Each square is a little smaller and turned a little more than the last.", {
  draw(g, t, s) {
    const n = 34, R = hypot(s.w, s.h) * .72, k = (t * .5) % 2, tw = .09 * sin(t * .3); g.translate(s.w / 2, s.h / 2);
    for (let i = 0; i < n; i++) { const e = i - k + 2, r = R * .88 ** e; g.save(); g.rotate(e * tw); g.fillStyle = i % 2 ? s.c.ink : s.c.panel; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); }
  },
});
add("Op art and moire", "Dots that swell in a traveling wave", "The grid never moves; only the dot sizes change, and a wave seems to pass.", {
  draw(g, t, s) {
    const z = min(s.w, s.h) / 15; g.fillStyle = s.p[0]; g.beginPath();
    for (let i = 0; i * z < s.w + z; i++) for (let j = 0; j * z < s.h + z; j++) { const r = z * (.1 + .36 * (.5 + .5 * sin(i * .5 + sin(j * .35) * 1.2 - t * 1.6))); g.moveTo(i * z + r, j * z); g.arc(i * z, j * z, r, 0, TAU); }
    g.fill();
  },
});
add("Op art and moire", "Quarter arcs that flip in blocks", "Concentric quarter arcs in every cell turn by blocks and join into new rings.", {
  draw(g, t, s) {
    const n = 4, z = s.h / n, nx = ceil(s.w / z / 2) * 2, x0 = (s.w - nx * z) / 2, T = 2.6, q = floor(t / T), u = t - q * T, R = [(i, j) => (i & 1) + 0 * j, (i, j) => [0, 1, 3, 2][(i & 1) + 2 * (j & 1)], (i, j) => i + j, (i, j) => [2, 3, 1, 0][(i & 1) + 2 * (j & 1)], (i, j) => (j & 1) * 2 + (i & 1)];
    for (let i = 0; i < nx; i++) for (let j = 0; j < n; j++) {
      const a = R[q % 5](i, j) % 4, b = R[(q + 1) % 5](i, j) % 4, k = ease((u - 1.3 - (i + j) * .06) / .7);
      g.save(); g.beginPath(); g.rect(x0 + i * z, j * z, z, z); g.clip(); g.translate(x0 + (i + .5) * z, (j + .5) * z); g.rotate((lerp(a, b, k) * PI) / 2); pen(g, s.c.ink, z / 14); g.beginPath();
      for (let m = 1; m <= 9; m++) { const r = (m - .25) * z / 7; g.moveTo(-z / 2 + r, -z / 2); g.arc(-z / 2, -z / 2, r, 0, PI / 2); } g.stroke(); g.restore();
    }
  },
});

// ---- Optical illusions ---------------------------------------------------------------------------
// Most show the illusion first and then remove what causes it. proof() is 1 for the illusion, 0 for the plain figure.
const proof = (t) => { const u = t % 8; return u < 4.6 ? 1 : u < 5.4 ? 1 - ease((u - 4.6) / .8) : u < 7.2 ? 0 : ease((u - 7.2) / .8); };
add("Optical illusions", "Cafe wall illusion", "The gray lines between shifted rows of tiles are parallel, although they look tilted; the shift goes away now and then.", {
  src: "https://en.wikipedia.org/wiki/Caf%C3%A9_wall_illusion",
  draw(g, t, s) {
    const n = 9, z = s.h / n, k = proof(t), sh = [0, .25, .5, .25];
    for (let j = 0; j < n; j++) { g.fillStyle = s.c.ink; for (let i = -2; i * z < s.w + 2 * z; i += 2) g.fillRect((i + sh[j % 4] * k) * z, j * z, z, z); }
    g.fillStyle = s.mix(s.c.panel, s.c.ink, .5); for (let j = 1; j < n; j++) g.fillRect(0, j * z - 1, s.w, 2);
  },
});
add("Optical illusions", "Zollner's parallel lines", "Long lines stay parallel, but short strokes across them make them lean.", {
  src: "https://en.wikipedia.org/wiki/Z%C3%B6llner_illusion",
  draw(g, t, s) {
    const n = 7, L = hypot(s.w, s.h), d = L / n / 1.15, k = proof(t), l = d * .26; g.translate(s.w / 2, s.h / 2); g.rotate(-PI / 4);
    for (let i = -n; i <= n; i++) { const x = i * d * .62; pen(g, s.c.ink, 2.2); line(g, x, -L, x, L); g.beginPath(); for (let y = -L / 2; y < L / 2; y += d * .3) { const q = i % 2 ? l : -l; g.moveTo(x - l, y - q); g.lineTo(x + l, y + q); } pen(g, s.a(s.c.ink, k), 1.6); g.stroke(); }
  },
});
add("Optical illusions", "Hering's bent straight lines", "Two straight red lines seem to bow outward in front of a fan of rays.", {
  src: "https://en.wikipedia.org/wiki/Hering_illusion",
  draw(g, t, s) {
    const n = 36, R = hypot(s.w, s.h), k = proof(t); g.translate(s.w / 2, s.h / 2); pen(g, s.a(s.c.ink, .75 * k + .06), 1); g.beginPath();
    for (let i = 0; i < n; i++) { const a = ((i + .5) / n) * PI; g.moveTo(-R * cos(a), -R * sin(a)); g.lineTo(R * cos(a), R * sin(a)); } g.stroke();
    pen(g, s.p[1], 3); for (const q of [-1, 1]) line(g, -R, q * s.h * .13, R, q * s.h * .13);
  },
});
add("Optical illusions", "Muller-Lyer arrows that never change length", "Only the arrowheads turn; the horizontal lines keep the same length, as the guides show.", {
  src: "https://en.wikipedia.org/wiki/M%C3%BCller-Lyer_illusion",
  draw(g, t, s) {
    const k = cos(t * .9), l = s.w * .25, h = min(s.w, s.h) * .1, f = ease(sin(t * .45) * 2 - .6);
    pen(g, s.a(s.p[1], .8 * f), 1); g.setLineDash([3, 4]); for (const q of [-1, 1]) line(g, s.w / 2 + q * l, s.h * .08, s.w / 2 + q * l, s.h * .92); g.setLineDash([]);
    [.22, .5, .78].forEach((y, i) => { const a = k * (i % 2 ? -1 : 1) * h * .8; pen(g, s.c.ink, 2.4); for (const q of [-1, 1]) { const x = s.w / 2 + q * l; g.beginPath(); g.moveTo(x - q * a, y * s.h - h * .7); g.lineTo(x, y * s.h); g.lineTo(x - q * a, y * s.h + h * .7); g.stroke(); } line(g, s.w / 2 - l, y * s.h, s.w / 2 + l, y * s.h); });
  },
});
add("Optical illusions", "Ebbinghaus circles", "The two center circles are equal; large neighbors make one look small.", {
  src: "https://en.wikipedia.org/wiki/Ebbinghaus_illusion",
  draw(g, t, s) {
    const k = .5 - .5 * cos(t * .8), r = min(s.w / 19, s.h / 9.6), a = t * .12;
    [[.27, 1], [.73, 0]].forEach(([x, q]) => { const m = lerp(.45, 1.5, q ? k : 1 - k) * r, D = r + m + r * .55, n = 6; g.fillStyle = s.a(s.p[3], .55); for (let i = 0; i < n; i++) disc(g, x * s.w + D * cos(a + (i * TAU) / n), s.h / 2 + D * sin(a + (i * TAU) / n), min(m, D * .46)); g.fillStyle = s.p[1]; disc(g, x * s.w, s.h / 2, r); });
  },
});
add("Optical illusions", "Kanizsa triangle", "Three cut discs and three corners make a bright triangle that is not drawn.", {
  src: "https://en.wikipedia.org/wiki/Illusory_contours",
  draw(g, t, s) {
    const R = min(s.w, s.h) * .34, r = R * .36, a = sin(t * .5) * .9, P = [0, 1, 2].map((i) => [R * cos(a + (i * TAU) / 3 - PI / 2), R * sin(a + (i * TAU) / 3 - PI / 2)]), open = ease(.65 + .6 * sin(t * .8));
    g.translate(s.w / 2, s.h / 2 + R * .06);
    P.forEach((p, i) => { const b = a + (i * TAU) / 3 + PI / 2; g.fillStyle = s.c.ink; g.beginPath(); g.moveTo(...p); g.arc(p[0], p[1], r, b + (PI / 6) * open, b - (PI / 6) * open + TAU); g.closePath(); g.fill(); });
    const Q = P.map((p) => [-p[0], -p[1]]); pen(g, s.c.ink, 1.8); Q.forEach((q, i) => { for (const m of [1, 2]) { const e = lp(q, Q[(i + m) % 3], .3); line(g, q[0], q[1], e[0], e[1]); } });
  },
});
add("Optical illusions", "Hermann grid spots", "Gray spots flicker at the crossings you do not look at.", {
  src: "https://en.wikipedia.org/wiki/Grid_illusion",
  draw(g, t, s) {
    const n = 6, z = s.h / n, w = z * (.2 + .03 * sin(t)), nx = ceil(s.w / z), x0 = (s.w - nx * z) / 2; g.fillStyle = s.c.ink; g.fillRect(0, 0, s.w, s.h);
    g.fillStyle = s.c.panel; const o = (t * 5) % z; for (let i = -1; i <= nx + 1; i++) g.fillRect(x0 + i * z + o - w / 2, 0, w, s.h); for (let j = -1; j <= n; j++) g.fillRect(0, j * z + z / 2 - w / 2, s.w, w);
  },
});
add("Optical illusions", "Scintillating grid", "White dots on gray crossings seem to turn black for a moment.", {
  src: "https://en.wikipedia.org/wiki/Grid_illusion",
  draw(g, t, s) {
    const z = min(s.w, s.h) / 6.5, w = z * .2, nx = ceil(s.w / z), ny = ceil(s.h / z), ox = (s.w - (nx - 1) * z) / 2, oy = (s.h - (ny - 1) * z) / 2; g.fillStyle = "#1a1a17"; g.fillRect(0, 0, s.w, s.h);
    g.fillStyle = "#8a877c"; for (let i = 0; i < nx; i++) g.fillRect(ox + i * z - w / 2, 0, w, s.h); for (let j = 0; j < ny; j++) g.fillRect(0, oy + j * z - w / 2, s.w, w);
    g.fillStyle = "#faf8f3"; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) disc(g, ox + i * z, oy + j * z, w * .72 * ease(t * 3 - (i + j) * .12 + .6));
    const c = floor(t / 2.2) % (nx * ny), b = (c * 7) % (nx * ny); pen(g, s.p[1], 1.4); ring(g, ox + (b % nx) * z, oy + floor(b / nx) * z, w * 1.4);
  },
});
add("Optical illusions", "White's illusion", "All colored bars are the same gray, yet those on dark stripes look different from those on light stripes.", {
  src: "https://en.wikipedia.org/wiki/White%27s_illusion",
  draw(g, t, s) {
    const n = 13, z = s.h / n, m = "#8a877c", k = 1 - proof(t); g.fillStyle = "#1a1a17"; for (let j = 0; j < n; j += 2) g.fillRect(0, j * z, s.w, z); g.fillStyle = "#faf8f3"; for (let j = 1; j < n; j += 2) g.fillRect(0, j * z, s.w, z);
    const w = s.w * .17; g.fillStyle = m; for (let j = 2; j < n - 2; j++) g.fillRect(s.w * (j % 2 ? .62 : .21), j * z, w, z);
    // A bridge of the same gray joins both sets.
    if (k > 0) { g.fillStyle = m; g.fillRect(s.w * .21 + w, s.h / 2 - z * .5, (s.w * .41 - w) * k, z * .5); }
  },
});
add("Optical illusions", "Same gray on a changing ground", "One gray square moves over a ramp from dark to light and seems to change; it never does.", {
  draw(g, t, s) {
    const n = 40; for (let i = 0; i < n; i++) { g.fillStyle = s.mix("#1a1a17", "#faf8f3", i / (n - 1)); g.fillRect((i * s.w) / n, 0, s.w / n + 1, s.h); }
    g.fillStyle = "#8a877c"; const q = min(s.w, s.h) * .2, x = s.w * (.5 - .36 * cos(t * .7)); g.fillRect(x - q / 2, s.h * .33 - q / 2, q, q);
    for (const u of [.14, .5, .86]) g.fillRect(s.w * u - q / 2, s.h * .7 - q / 2, q, q);
  },
});
add("Optical illusions", "Poggendorff's broken line", "A straight line behind a bar looks shifted; the bar fades to show that it is one line.", {
  src: "https://en.wikipedia.org/wiki/Poggendorff_illusion",
  draw(g, t, s) {
    const k = 1 - proof(t), w = s.w * .24, h = s.h * .4; pen(g, s.p[1], 2.6); line(g, s.w * .2, s.h / 2 + h * .8, s.w * .8, s.h / 2 - h * .8);
    pen(g, s.p[3], 2); const o = s.h * .16; line(g, s.w * .5, s.h / 2 + o, s.w * .8, s.h / 2 - h * .8 + o);
    g.fillStyle = s.a(s.mix(s.c.panel, s.p[2], .45), 1 - k * .82); g.fillRect(s.w / 2 - w / 2, s.h * .06, w, s.h * .88); pen(g, s.c.ink, 1.2); g.strokeRect(s.w / 2 - w / 2, s.h * .06, w, s.h * .88);
  },
});
add("Optical illusions", "Ponzo rails", "Two equal bars between converging rails look unequal; the upper one comes down to compare.", {
  src: "https://en.wikipedia.org/wiki/Ponzo_illusion",
  draw(g, t, s) {
    const X = (y, q) => s.w / 2 + q * s.w * lerp(.07, .4, y), k = 1 - proof(t), n = 11; pen(g, s.a(s.c.ink, .75), 2); for (const q of [-1, 1]) line(g, X(0, q), 0, X(1, q), s.h);
    for (let i = 1; i < n; i++) { const y = (i / n) ** 1.9; pen(g, s.a(s.c.ink, .3), 1 + 3 * y); line(g, X(y, -1.15), y * s.h, X(y, 1.15), y * s.h); }
    const w = s.w * .1, h = max(5, s.h * .035); g.fillStyle = s.p[0]; g.fillRect(s.w / 2 - w, s.h * .78, 2 * w, h); g.fillStyle = s.p[1]; g.fillRect(s.w / 2 - w, s.h * lerp(.2, .72, k), 2 * w, h);
  },
});
add("Optical illusions", "Fraser's false spiral", "Tilted cords on plain circles look like one long spiral; a finger tracing one circle comes back to its start.", {
  src: "https://en.wikipedia.org/wiki/Fraser_spiral_illusion",
  draw(g, t, s) {
    const R = hypot(s.w, s.h) / 2, m = min(s.w, s.h) / 2; g.fillStyle = s.mix(s.c.panel, s.c.ink, .42); g.fillRect(0, 0, s.w, s.h); g.translate(s.w / 2, s.h / 2); let r = m * .1; const n = 30, L = [];
    while (r < R * 1.1) { L.push(r); r *= 1.2; }
    L.forEach((r, q) => { for (const pass of [0, 1]) { g.beginPath(); for (let i = 0; i < n; i++) { const a = ((i + (pass ? .5 : 0) + q * .25) / n) * TAU, d = r * .05, l = (TAU / n) * .36; const p = [cos(a - l) * (r - d), sin(a - l) * (r - d)], e = [cos(a + l) * (r + d), sin(a + l) * (r + d)]; g.moveTo(...p); g.quadraticCurveTo(cos(a) * r * 1.02, sin(a) * r * 1.02, ...e); } pen(g, pass ? "#f7f4ec" : "#1a1a17", r * .052); g.stroke(); } });
    const c = L[4], a = t * 1.1; pen(g, s.p[1], 2.4); g.beginPath(); g.arc(0, 0, c, a - min(TAU, (t * 1.1) % (TAU * 1.6)), a); g.stroke(); g.fillStyle = s.p[1]; disc(g, c * cos(a), c * sin(a), m * .035);
  },
});
add("Optical illusions", "Lilac chaser", "Look at the cross: a green dot seems to run around the ring where a lilac dot is missing.", {
  src: "https://en.wikipedia.org/wiki/Lilac_chaser",
  draw(g, t, s) {
    const n = 12, R = min(s.w, s.h) * .36, r = R * .2, m = floor(t * 9) % n; g.translate(s.w / 2, s.h / 2); g.fillStyle = s.mix(s.c.panel, s.c.ink, .1); g.fillRect(-s.w, -s.h, 2 * s.w, 2 * s.h);
    for (let i = 0; i < n; i++) if (i !== m) for (let q = 5; q > 0; q--) { g.fillStyle = s.a("#c26bb8", .13); disc(g, R * cos((i / n) * TAU), R * sin((i / n) * TAU), (r * q) / 5); }
    pen(g, s.c.ink, 1.5); line(g, -5, 0, 5, 0); line(g, 0, -5, 0, 5);
  },
});
add("Optical illusions", "Stepping feet", "Both bars move at one steady speed, but over the stripes they seem to step in turn.", {
  draw(g, t, s) {
    const n = 22, z = s.w / n, k = proof(t), u = t * .12 % 1, x = s.w * (.04 + .74 * (u < .5 ? 2 * u : 2 - 2 * u)), w = z * 4, h = s.h * .1; g.fillStyle = s.a("#1a1a17", .9 * k); for (let i = 0; i < n; i += 2) g.fillRect(i * z, 0, z, s.h);
    g.fillStyle = "#1d3a78"; g.fillRect(x, s.h * .3, w, h); g.fillStyle = "#f0d060"; g.fillRect(x, s.h * .6, w, h);
  },
});
add("Optical illusions", "Ouchi's floating disc", "A disc of upright bricks in a field of flat bricks seems to slide on its own.", {
  src: "https://en.wikipedia.org/wiki/Ouchi_illusion",
  draw(g, t, s) {
    const a = min(s.w, s.h) / 9, b = a / 4.2, R = min(s.w, s.h) * .31, dx = a * .1 * sin(t * 1.4), dy = a * .1 * cos(t * 1.1); g.fillStyle = s.c.ink;
    const bricks = (u, v, ox, oy) => { g.beginPath(); for (let i = -1; i * u < s.w + u; i++) for (let j = -1; j * v < s.h + v; j++) if ((i + j) % 2 === 0) g.rect(i * u + ox, j * v + oy, u, v); g.fill(); };
    bricks(a, b, dx, dy); g.save(); g.beginPath(); g.arc(s.w / 2, s.h / 2, R, 0, TAU); g.clip(); g.clearRect(0, 0, s.w, s.h); bricks(b, a, -dx, -dy); g.restore();
  },
});
add("Optical illusions", "Necker cube that flips", "The same twelve lines can be seen from above or from below; a shaded face pushes the eye one way, then the other.", {
  src: "https://en.wikipedia.org/wiki/Necker_cube",
  draw(g, t, s) {
    const a = min(s.w, s.h) * .4, d = a * .42, f = [[-a / 2 - d / 2, -a / 2 + d / 2], [-a / 2 + d / 2, -a / 2 - d / 2]], k = .5 + .5 * sin(t * .9); g.translate(s.w / 2, s.h / 2);
    f.forEach(([x, y], i) => { g.fillStyle = s.a(s.p[i ? 1 : 0], .5 * ease((i ? k : 1 - k) * 2 - 1)); g.fillRect(x, y, a, a); pen(g, s.c.ink, 2); g.strokeRect(x, y, a, a); });
    for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) line(g, f[0][0] + u * a, f[0][1] + v * a, f[1][0] + u * a, f[1][1] + v * a);
  },
});
add("Optical illusions", "Penrose triangle that comes apart", "Three beams that could never meet in space; pulled apart, each one is quite normal.", {
  src: "https://en.wikipedia.org/wiki/Penrose_triangle",
  draw(g, t, s) {
    const R = min(s.w, s.h) * .4, k = swing(t + 2.4, 1.3, 2.4), col = [[0, .85], [2, .8], [1, .8]]; g.translate(s.w / 2, s.h / 2 + R * .2);
    // Three families of parallel lines at distances d1 < d2 < d3 from the center; each beam is an L between them.
    const N = [0, 1, 2].map((i) => { const a = PI / 2 + (i * TAU) / 3; return [cos(a), sin(a)]; }), d1 = R * .16, d2 = R * .34, d3 = R * .52;
    const X = (i, a, j, b) => { const p = N[i % 3], q = N[j % 3], D = p[0] * q[1] - p[1] * q[0]; return [(a * q[1] - b * p[1]) / D, (b * p[0] - a * q[0]) / D]; };
    for (let i = 0; i < 3; i++) {
      const c = k * R * .2, n = N[i]; g.save(); g.translate(n[0] * c, n[1] * c);
      shape(g, [X(i, d2, i + 1, -d2 - d3), X(i, d3, i + 1, -d2 - d3), X(i, d3, i + 1, d2), X(i + 1, d2, i + 2, d1), X(i + 1, d1, i + 2, d1), X(i, d2, i + 1, d1)], s.mix(s.c.panel, s.p[col[i][0]], col[i][1]), s.c.ink, 1.4); g.restore();
    }
  },
});

// ---- Line drawings -------------------------------------------------------------------------------
add("Line and plotter drawings", "Evenly spaced flow lines", "Streamlines of a noise field, each stopped before it comes too close to an older one.", {
  src: "https://web.cs.ucdavis.edu/~ma/SIGGRAPH02/course23/notes/papers/Jobard.pdf",
  init(s) { s.st = { n: -1 }; },
  draw(g, t, s) {
    const L = loop(t, 6, 2.4), S = s.st;
    if (S.n !== L.n) {
      S.n = L.n; const f = makeNoise(s.rnd), m = min(s.w, s.h), d = m / 34, cw = ceil(s.w / d), grid = new Map(), out = [], q = 2.4 / m;
      const dir = (x, y) => f(x * q, y * q) * TAU * 1.3;
      const free = (x, y, k, r) => { const i = floor(x / d), j = floor(y / d); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const p of grid.get(i + a + (j + b) * (cw + 9)) || []) if (p[2] !== k && hypot(p[0] - x, p[1] - y) < r) return false; return true; };
      const trace = (x, y, k) => { const P = [[x, y]]; for (const sg of [1, -1]) { let a = x, b = y; for (let i = 0; i < 110; i++) { const th = dir(a, b); a += sg * cos(th) * d * .4; b += sg * sin(th) * d * .4; if (a < -d || b < -d || a > s.w + d || b > s.h + d || !free(a, b, k, d * .62)) break; sg > 0 ? P.push([a, b]) : P.unshift([a, b]); } } return P; };
      const seeds = [[s.w / 2, s.h / 2]];
      while (seeds.length && out.length < 420) {
        const [x, y] = seeds.shift(); if (x < 0 || y < 0 || x > s.w || y > s.h || !free(x, y, -1, d * .97)) continue;
        const k = out.length, P = trace(x, y, k); if (P.length < 8) continue; out.push(P);
        for (const p of P) { const c = floor(p[0] / d) + floor(p[1] / d) * (cw + 9); if (!grid.has(c)) grid.set(c, []); grid.get(c).push([...p, k]); }
        for (let i = 0; i < P.length - 1; i += 3) { const a = atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]); for (const e of [-1, 1]) seeds.push([P[i][0] - e * sin(a) * d, P[i][1] + e * cos(a) * d]); }
      }
      S.L = out;
    }
    g.globalAlpha = L.a; const n = S.L.length;
    [0, 1].forEach((c) => { g.beginPath(); S.L.forEach((P, i) => { if ((i % 7 === 3 ? 1 : 0) !== c) return; const e = ease((L.k * (n + 40) - i + 6) / 40) * (P.length - 1); for (let q = 0; q <= e; q++) g[q ? "lineTo" : "moveTo"](P[q][0], P[q][1]); }); pen(g, c ? s.p[1] : s.c.ink, max(1, min(s.w, s.h) / 190)); g.stroke(); });
  },
});
add("Line and plotter drawings", "Schotter, squares that lose their order", "Twelve columns of squares turn and shift more with every row, after Georg Nees, 1968.", {
  src: "https://en.wikipedia.org/wiki/Georg_Nees",
  init(s) { s.st = Array.from({ length: 12 * 24 }, () => [s.rnd() - .5, s.rnd() - .5, s.rnd() - .5]); },
  draw(g, t, s) {
    const wide = s.w > s.h, A = 24, B = 12, z = min((wide ? s.w : s.h) / (A + 3), (wide ? s.h : s.w) / (B + 2)), k = swing(t + 1.2, 3, 2); g.translate(s.w / 2, s.h / 2); g.beginPath();
    s.st.forEach(([a, b, c], i) => { const r = floor(i / B), q = (r / A) ** 1.4 * k, x = (r - A / 2 + .5 + a * q * 1.7) * z, y = ((i % B) - B / 2 + .5 + b * q * 1.7) * z, h = c * q * PI + PI / 4, l = z * .7071; for (let m = 0; m < 4; m++) { const X = x + l * cos(h + (m * PI) / 2), Y = y + l * sin(h + (m * PI) / 2); g[m ? "lineTo" : "moveTo"](wide ? X : Y, wide ? Y : X); } g.closePath(); });
    pen(g, s.c.ink, 1); g.stroke();
  },
});
add("Line and plotter drawings", "Trembling nested squares", "Squares inside squares whose corners move a little, stronger toward one side.", {
  init(s) { s.st = makeNoise(s.rnd); },
  draw(g, t, s) {
    const n = 5, z = s.h / (n + .6), nx = floor(s.w / z), x0 = (s.w - nx * z) / 2, y0 = (s.h - n * z) / 2, f = s.st; g.beginPath();
    for (let i = 0; i < nx; i++) for (let j = 0; j < n; j++) for (let k = 0; k < 7; k++) { const r = z * .46 * (1 - k / 7), w = z * .16 * (.1 + .9 * i / nx); for (let m = 0; m < 4; m++) { const u = [[-1, -1], [1, -1], [1, 1], [-1, 1]][m], q = i * 31 + j * 17 + k * 5 + m; g[m ? "lineTo" : "moveTo"](x0 + (i + .5) * z + u[0] * r + (f(q, t * .5) - .5) * w * 2, y0 + (j + .5) * z + u[1] * r + (f(q + 90, t * .5) - .5) * w * 2); } g.closePath(); }
    pen(g, s.a(s.c.ink, .85), 1); g.stroke();
  },
});
add("Line and plotter drawings", "Hidden-line ridges", "Stacked profiles of a moving landscape, where near lines hide the far ones.", {
  init(s) { s.st = makeNoise(s.rnd); },
  draw(g, t, s) {
    const n = 34, f = s.st, M = 110, a = s.h * .3;
    for (let j = 0; j < n; j++) {
      const y = s.h * (.24 + (.68 * j) / n); g.beginPath();
      for (let i = 0; i <= M; i++) { const u = i / M, e = Math.exp(-(((u - .5) / .19) ** 2)), v = f(u * 9 + 40, j * .32 - t * .7) * .65 + f(u * 22, j * .5 - t * .9 + 9) * .35; g.lineTo(s.w * (.06 + .88 * u), y - a * e * v ** 1.6 * 1.5 - f(u * 40, j) * 2); }
      g.globalCompositeOperation = "destination-out"; g.save(); g.lineTo(s.w * .94, y + a * .4); g.lineTo(s.w * .06, y + a * .4); g.fill(); g.restore(); g.globalCompositeOperation = "source-over";
      g.beginPath();
      for (let i = 0; i <= M; i++) { const u = i / M, e = Math.exp(-(((u - .5) / .19) ** 2)), v = f(u * 9 + 40, j * .32 - t * .7) * .65 + f(u * 22, j * .5 - t * .9 + 9) * .35; g.lineTo(s.w * (.06 + .88 * u), y - a * e * v ** 1.6 * 1.5 - f(u * 40, j) * 2); }
      pen(g, s.c.ink, 1.1); g.stroke();
    }
  },
});
add("Line and plotter drawings", "Guilloche rosette", "Many copies of one wavy ring, each shifted a little, as on old banknotes and watch dials.", {
  draw(g, t, s) {
    const R = min(s.w, s.h) * .47, n = 26, M = 240, k = .5 + .5 * sin(t * .35); g.translate(s.w / 2, s.h / 2);
    for (const [c, lo, hi, w] of [[3, .56, 1, 12], [1, .16, .52, 8]]) { g.beginPath(); for (let j = 0; j < n; j++) { const p = (j / n) * TAU; for (let i = 0; i <= M; i++) { const a = (i / M) * TAU, q = .5 + .5 * sin(w * a + p) * (.55 + .45 * cos(p * 2 + t * .4)) * (1 - .25 * k), r = R * lerp(lo, hi, q); g[i ? "lineTo" : "moveTo"](r * cos(a + t * .03), r * sin(a + t * .03)); } } pen(g, s.a(s.p[c], .75), .7); g.stroke(); }
  },
});
add("Line and plotter drawings", "Harmonograph trace", "Two damped pendulums move the pen and one moves the paper; near-simple ratios give calm loops.", {
  draw(g, t, s) {
    const L = loop(t, 11, 2.2), sets = [[2, 3, .01, 0], [3, 4, .008, 1], [1, 2, .006, .6], [3, 5, .01, .4]], [a, b, e, p] = sets[L.n % 4], R = min(s.w * .3, s.h * .3) * 1.5, N = floor(L.k * 4200) + 30;
    g.globalAlpha = L.a; g.translate(s.w / 2, s.h / 2); g.beginPath();
    for (let i = 0; i < N; i++) { const u = i * .03, d = Math.exp(-u * .014); g.lineTo(R * d * (.62 * sin(u * a + p) + .34 * sin(u * (b + e) + 1.1)), R * d * (.62 * sin(u * (b + e)) + .34 * cos(u * a + .3))); }
    pen(g, s.a(s.p[[3, 1, 0, 4][L.n % 4]], .85), .8); g.stroke();
  },
});
// A lit ball over a table: the shared picture for all tone drawings. Returns darkness 0..1.
const ball = (x, y, t) => {
  const lx = .55 * cos(t * .6), ly = -.62, lz = .56, r2 = x * x + y * y;
  if (r2 < .62) { const z = sqrt(.62 - r2) / .787, d = (x / .787) * lx + (y / .787) * ly + z * lz; return sat(.96 - max(0, d) * .98); }
  const sx = x + lx * .9, sy = (y - .84) * 4.2; return sat(.06 + .72 * Math.exp(-(sx * sx * 1.6 + sy * sy) * 1.1));
};
const toneAt = (s, x, y, t) => { const m = min(s.w, s.h) / 2 * .98; return ball((x - s.w / 2) / m, (y - s.h * .47) / m, t); };
add("Line and plotter drawings", "One spiral that shades a ball", "A single spiral line gets thicker where the picture is dark.", {
  draw(g, t, s) {
    const R = hypot(s.w, s.h) / 2, d = min(s.w, s.h) / 44, A = [], B = []; g.fillStyle = s.c.ink; g.beginPath(); let a = 0;
    while (true) { const r = (a / TAU) * d; if (r > R) break; const x = s.w / 2 + r * cos(a), y = s.h / 2 + r * sin(a), w = d * (.06 + .43 * toneAt(s, x, y, t)); A.push([x + w * cos(a), y + w * sin(a)]); B.push([x - w * cos(a), y - w * sin(a)]); a += min(.5, (d * 1.1) / max(r, d)); }
    A.forEach((p, i) => g[i ? "lineTo" : "moveTo"](...p)); for (let i = B.length - 1; i >= 0; i--) g.lineTo(...B[i]); g.fill();
  },
});
add("Line and plotter drawings", "Differential growth of a closed line", "Points push apart, neighbors pull together, and long edges split, so a circle folds like coral.", {
  init(s) { const r = min(s.w, s.h) * .08; s.st = { P: Array.from({ length: 24 }, (_, i) => [s.w / 2 + r * cos((i / 24) * TAU), s.h / 2 + r * sin((i / 24) * TAU)]), rest: 0 }; },
  draw(g, t, s) {
    const S = s.st, m = min(s.w, s.h), d = m / 38, R = m * .46, CAP = 620;
    for (let q = 0; q < 2 && S.P.length < CAP; q++) {
      const P = S.P, n = P.length, G = new Map(), key = (x, y) => floor(x / (d * 2)) + 4096 * floor(y / (d * 2));
      P.forEach((p, i) => { const k = key(...p); if (!G.has(k)) G.set(k, []); G.get(k).push(i); });
      const F = P.map((p, i) => {
        let fx = 0, fy = 0; const a = P[(i + n - 1) % n], b = P[(i + 1) % n]; fx += ((a[0] + b[0]) / 2 - p[0]) * .28; fy += ((a[1] + b[1]) / 2 - p[1]) * .28;
        for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) for (const j of G.get(key(p[0] + u * d * 2, p[1] + v * d * 2)) || []) { if (j === i) continue; const x = p[0] - P[j][0], y = p[1] - P[j][1], l = hypot(x, y) || 1; if (l < d * 2) { const w = ((d * 2 - l) / l) * .06; fx += x * w; fy += y * w; } }
        const cx = p[0] - s.w / 2, cy = p[1] - s.h / 2, l = hypot(cx, cy); if (l > R) { fx -= (cx / l) * (l - R); fy -= (cy / l) * (l - R); } return [fx, fy];
      });
      P.forEach((p, i) => { p[0] += F[i][0]; p[1] += F[i][1]; });
      const out = []; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; out.push(a); if (hypot(a[0] - b[0], a[1] - b[1]) > d * 1.05 || s.rnd() < .0035) out.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); } S.P = out;
    }
    if (S.P.length >= CAP) { S.rest += 1 / 60; if (S.rest > 3) { this.init(s); return; } }
    g.globalAlpha = sat((3 - S.rest) * 2); shape(g, chaikin(S.P, 1), s.a(s.p[1], .16), s.c.ink, max(1.2, m / 150));
  },
});
add("Line and plotter drawings", "Curved edge from straight threads", "Straight threads between two rows of pins touch a parabola that nobody drew.", {
  draw(g, t, s) {
    const n = 26, L = loop(t, 5, 2.6), a = .5 * sin(t * .35), R = min(s.w, s.h) * .46, C = [0, 1, 2, 3].map((i) => { const b = a + (i * PI) / 2 + PI / 4; return [R * 1.25 * cos(b), R * 1.25 * sin(b)]; });
    g.translate(s.w / 2, s.h / 2); g.globalAlpha = L.a; const m = L.k * 4 * n + 4;
    for (let q = 0; q < 4; q++) { const A = [C[q][0] * .75, C[q][1] * .75], B = [0, 0], D = [C[(q + 1) % 4][0] * .75, C[(q + 1) % 4][1] * .75]; g.beginPath(); for (let i = 0; i <= n; i++) { if (q * n + i > m) break; const u = lp(A, B, i / n), v = lp(B, D, i / n); g.moveTo(...u); g.lineTo(...v); } pen(g, s.a(s.p[[0, 1, 3, 2][q]], .9), .9); g.stroke(); }
    pen(g, s.c.ink, 1.6); for (const c of C) line(g, 0, 0, c[0] * .75, c[1] * .75);
  },
});
add("Line and plotter drawings", "Greedy thread portrait", "From the current pin, the thread always takes the chord that covers the most missing darkness; here it finds a crescent.", {
  src: "https://en.wikipedia.org/wiki/String_art",
  init(s) {
    const N = 96, T = new Float32Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i / (N - 1)) * 2 - 1, y = (j / (N - 1)) * 2 - 1; T[j * N + i] = hypot(x, y) < .97 ? (hypot(x, y) < .72 && hypot(x - .34, y + .12) > .56 ? 1 : .06) : 0; }
    s.st = { N, T, at: 0, L: [0], rest: 0 };
  },
  draw(g, t, s) {
    const S = s.st, { N, T, L } = S, n = 132, R = min(s.w, s.h) * .46, pin = (i) => [cos((i / n) * TAU), sin((i / n) * TAU)];
    for (let q = 0; q < 3 && L.length < 900; q++) {
      let best = -1, bi = 0; const a = pin(S.at);
      for (let j = 12; j < n - 11; j++) { const k = (S.at + j) % n, b = pin(k); let v = 0; for (let m = 1; m < 40; m++) { const u = m / 40, x = round(((lerp(a[0], b[0], u) + 1) / 2) * (N - 1)), y = round(((lerp(a[1], b[1], u) + 1) / 2) * (N - 1)); v += T[y * N + x]; } if (v > best) { best = v; bi = k; } }
      const b = pin(bi); for (let m = 0; m <= 90; m++) { const u = m / 90, k = round(((lerp(a[1], b[1], u) + 1) / 2) * (N - 1)) * N + round(((lerp(a[0], b[0], u) + 1) / 2) * (N - 1)); T[k] -= .13; }
      S.at = bi; L.push(bi);
    }
    if (L.length >= 900 && (S.rest += 1 / 60) > 3) { this.init(s); return; }
    g.translate(s.w / 2, s.h / 2); g.globalAlpha = sat((3 - S.rest) * 2); g.beginPath(); for (const i of L) { const p = pin(i); g.lineTo(p[0] * R, p[1] * R); } pen(g, s.a(s.c.ink, .42), max(.5, R / 200)); g.stroke();
    g.fillStyle = s.p[1]; for (let i = 0; i < n; i++) { const p = pin(i); g.fillRect(p[0] * R - .8, p[1] * R - .8, 1.6, 1.6); }
  },
});
add("Line and plotter drawings", "Whirl of shrinking triangles", "Each triangle starts a little way along the sides of the last, and the corners trace pursuit curves.", {
  draw(g, t, s) {
    const R = min(s.w, s.h) * .5, k = .05 + .035 * sin(t * .5), hex = Array.from({ length: 6 }, (_, i) => [R * .97 * cos((i * PI) / 3), R * .97 * sin((i * PI) / 3)]), cut = loop(t, 3, 40).k; g.translate(s.w / 2, s.h / 2); g.beginPath();
    for (let i = 0; i < 6; i++) { let P = i % 2 ? [[0, 0], hex[i], hex[(i + 1) % 6]] : [[0, 0], hex[(i + 1) % 6], hex[i]]; for (let q = 0; q < 26 * max(.1, cut); q++) { poly(g, P); P = P.map((p, m) => lp(p, P[(m + 1) % 3], k)); } }
    pen(g, s.c.ink, .9); g.stroke();
  },
});
add("Line and plotter drawings", "One closed tour through 260 dots", "A tour that starts badly gets shorter by undoing crossings, two edges at a time.", {
  init(s) {
    const P = []; let guard = 0; while (P.length < 260 && guard++ < 20000) { const p = [s.w * (.05 + .9 * s.rnd()), s.h * (.06 + .88 * s.rnd())], c = hypot(p[0] - s.w / 2, p[1] - s.h / 2) / (min(s.w, s.h) / 2), d = min(s.w, s.h) * (c < .75 ? .036 : .1); if (P.every((q) => hypot(p[0] - q[0], p[1] - q[1]) > d)) P.push(p); }
    const T = [0], left = new Set(P.map((_, i) => i).slice(1)); while (left.size) { const a = P[T[T.length - 1]]; let b = -1, m = 1e9; const skip = s.rnd() < .25; for (const i of left) { const d = hypot(a[0] - P[i][0], a[1] - P[i][1]) * (skip ? .4 + s.rnd() : 1); if (d < m) { m = d; b = i; } } T.push(b); left.delete(b); }
    s.st = { P, T, i: 0, quiet: 0, rest: 0 };
  },
  draw(g, t, s) {
    const S = s.st, { P, T } = S, n = T.length, D = (a, b) => hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]); let done = 0;
    for (let q = 0; q < 14 && !done; q++) { const i = S.i++ % n; for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; const a = T[i], b = T[i + 1], c = T[j], d = T[(j + 1) % n]; if (D(a, c) + D(b, d) < D(a, b) + D(c, d) - 1e-6) { let x = i + 1, y = j; while (x < y) { [T[x], T[y]] = [T[y], T[x]]; x++; y--; } done = 1; S.quiet = 0; break; } } if (!done) S.quiet++; }
    if (S.quiet > n) { S.rest += 1 / 60; if (S.rest > 3) { this.init(s); return; } }
    g.globalAlpha = sat((3 - S.rest) * 2); shape(g, T.map((i) => P[i]), S.quiet > n ? s.a(s.p[0], .3 * sat(S.rest * 2)) : null, s.c.ink, 1.3); g.fillStyle = s.p[1]; for (const p of P) disc(g, p[0], p[1], 1.4);
  },
});
add("Line and plotter drawings", "Sunflower dots and the golden angle", "Every dot is turned by one fixed angle; only near 137.5 degrees do the spokes disappear.", {
  src: "https://en.wikipedia.org/wiki/Fermat%27s_spiral",
  draw(g, t, s) {
    const R = min(s.w, s.h) * .45, n = 420, G = 137.50776, u = t % 12, a = u < 4 ? lerp(135, G, ease(u / 4)) : u < 7 ? G : u < 11 ? lerp(G, 140, ease((u - 7) / 4)) : lerp(140, 135, ease(u - 11)); g.translate(s.w / 2, s.h / 2 - s.h * .02); g.beginPath();
    for (let i = 1; i < n; i++) { const r = R * sqrt(i / n), b = (i * a * PI) / 180, q = R * .017 + R * .014 * (i / n), x = r * cos(b), y = r * sin(b); g.moveTo(x + q, y); g.arc(x, y, q, 0, TAU); } g.fillStyle = s.p[2]; g.fill();
    label(g, s, a.toFixed(2) + "°", s.w / 2 - 8, s.h / 2 - 6, max(10, s.h * .055), s.c.muted, "mono", "right");
  },
});
add("Line and plotter drawings", "Isometric blocks with drawn shadows", "Towers rise and sink; the two side faces are hatched, not filled.", {
  init(s) { s.st = makeNoise(s.rnd); },
  draw(g, t, s) {
    const n = 11, z = max(s.w / (n * 2 * H3), s.h / n / 1.15), f = s.st; g.translate(s.w / 2, s.h * .5 - (n * z) / 2 + z * 1.1); pen(g, s.c.ink, 1);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const h = (.25 + 2.6 * max(0, f(i * .55 + 3, j * .55 + t * .22) - .22)) * z, x = (j - i) * H3 * z, y = ((i + j) / 2) * z, P = (a, b, c) => [x + (b - a) * H3 * z * .92, y + ((a + b) / 2) * z * .92 - c];
      shape(g, [P(1, 0, h), P(1, 1, h), P(1, 1, 0), P(1, 0, 0)], s.c.panel, s.c.ink, 1); shape(g, [P(0, 1, h), P(1, 1, h), P(1, 1, 0), P(0, 1, 0)], s.c.panel, s.c.ink, 1); shape(g, [P(0, 0, h), P(1, 0, h), P(1, 1, h), P(0, 1, h)], s.mix(s.c.panel, s.p[2], sat(h / z / 1.6) * .8), s.c.ink, 1);
      g.beginPath(); for (let c = 3; c < h; c += 3.4) { g.moveTo(...P(1, 1, c)); g.lineTo(...P(0, 1, c)); } g.lineWidth = .7; g.stroke(); g.lineWidth = 1;
    }
  },
});

// ---- Packing and subdivision ---------------------------------------------------------------------
add("Packing and subdivision", "Circles that grow until they touch", "New circles start in free places and stop at the first contact.", {
  init(s) { s.st = { C: [], rest: 0, miss: 0 }; },
  draw(g, t, s, dt) {
    const S = s.st, m = min(s.w, s.h), v = m * .12 * dt, lim = m * .17;
    if (S.miss < 260) for (let q = 0; q < 8; q++) { const x = s.rnd() * s.w, y = s.rnd() * s.h; if (S.C.every((c) => hypot(c.x - x, c.y - y) > c.r + m * .014)) { S.C.push({ x, y, r: m * .006, on: true, c: floor(s.rnd() * 5) }); S.miss = 0; } else S.miss++; }
    for (const c of S.C) if (c.on) { c.r += v; if (c.r > lim) c.on = false; for (const d of S.C) if (d !== c && hypot(c.x - d.x, c.y - d.y) < c.r + d.r + 1.2) { c.on = false; c.r = max(m * .004, hypot(c.x - d.x, c.y - d.y) - d.r - 1.2); break; } }
    if (S.miss >= 260 && (S.rest += dt) > 2.6) { this.init(s); return; }
    g.globalAlpha = sat((2.6 - S.rest) * 2.5); for (const c of S.C) { g.fillStyle = s.a(s.p[[0, 2, 3, 1, 5][c.c]], .22); disc(g, c.x, c.y, c.r); pen(g, s.a(s.c.ink, .8), 1); ring(g, c.x, c.y, c.r); }
  },
});
add("Packing and subdivision", "Apollonian gasket, circle by circle", "Every gap between three touching circles takes the circle given by Descartes' theorem.", {
  src: "https://en.wikipedia.org/wiki/Apollonian_gasket",
  init(s) {
    // Curvature k and k times center; the other solution of Descartes' equation is 2(a + b + c) - d.
    const q = 1 + 2 / sqrt(3), r = 1 / q, d = 1 - r, C = [{ k: -1, x: 0, y: 0 }, ...[0, 1, 2].map((i) => ({ k: q, x: q * d * cos((i * TAU) / 3 - PI / 2), y: q * d * sin((i * TAU) / 3 - PI / 2) }))], out = C.map((o) => ({ ...o, l: 0 }));
    const rec = (a, b, e, f, l) => { const n = { k: 2 * (a.k + b.k + e.k) - f.k, x: 2 * (a.x + b.x + e.x) - f.x, y: 2 * (a.y + b.y + e.y) - f.y }; if (n.k > 90 || l > 9) return; out.push({ ...n, l }); rec(a, b, n, e, l + 1); rec(a, e, n, b, l + 1); rec(b, e, n, a, l + 1); };
    const [a, b, e, f] = C; rec(b, e, f, a, 1); rec(a, b, e, f, 1); rec(a, b, f, e, 1); rec(a, e, f, b, 1); s.st = out.sort((x, y) => abs(x.k) - abs(y.k));
  },
  draw(g, t, s) {
    const L = loop(t, 6, 2.6), R = min(s.w, s.h) * .47, n = s.st.length; g.translate(s.w / 2, s.h / 2); g.rotate(t * .05); g.globalAlpha = L.a;
    s.st.forEach((c, i) => { const e = ease(((L.k ** 1.7) * (n + 20) - i + 8) / 8); if (e <= 0) return; const r = abs(1 / c.k) * R * e, x = (c.x / c.k) * R, y = (c.y / c.k) * R; if (i) { g.fillStyle = s.a(s.p[[0, 2, 1, 3, 5, 4][c.l % 6]], .5); disc(g, x, y, r); } pen(g, s.c.ink, i ? .8 : 1.6); ring(g, x, y, r); });
  },
});
add("Packing and subdivision", "Rectangles split again and again", "One rule: cut the longer side at a random place, and color a few of the pieces.", {
  init(s) { s.st = { n: -1 }; },
  draw(g, t, s) {
    const L = loop(t, 5, 2.4), S = s.st; if (S.n !== L.n) { S.n = L.n; S.cuts = []; const m = min(s.w, s.h) * .13, Q = [{ x: 0, y: 0, w: s.w, h: s.h, l: 0 }]; S.leaf = []; while (Q.length) { const r = Q.shift(), v = r.w > r.h; if ((v ? r.w : r.h) < 2.2 * m || (r.l > 3 && s.rnd() < .22)) { S.leaf.push({ ...r, c: s.rnd() < .4 ? floor(s.rnd() * 4) : -1, at: S.cuts.length }); continue; } const f = .3 + .4 * s.rnd(); S.cuts.push({ v, ...r, f }); if (v) Q.push({ ...r, w: r.w * f, l: r.l + 1 }, { ...r, x: r.x + r.w * f, w: r.w * (1 - f), l: r.l + 1 }); else Q.push({ ...r, h: r.h * f, l: r.l + 1 }, { ...r, y: r.y + r.h * f, h: r.h * (1 - f), l: r.l + 1 }); } }
    const n = S.cuts.length, m = L.k * (n + 6) + .6; g.globalAlpha = L.a;
    for (const r of S.leaf) if (r.c >= 0) { g.fillStyle = s.a(s.p[r.c], .8 * ease((m - r.at) / 4)); g.fillRect(r.x, r.y, r.w, r.h); }
    pen(g, s.c.ink, max(1.6, min(s.w, s.h) / 90)); g.lineCap = "butt"; S.cuts.forEach((c, i) => { const e = ease((m - i) / 1.6); if (e <= 0) return; if (c.v) line(g, c.x + c.w * c.f, c.y, c.x + c.w * c.f, c.y + c.h * e); else line(g, c.x, c.y + c.h * c.f, c.x + c.w * e, c.y + c.h * c.f); });
  },
});
add("Packing and subdivision", "Quadtree that follows a point", "Squares split where the moving point is near, so detail travels with it.", {
  draw(g, t, s) {
    const z = max(s.w, s.h), x = s.mx ?? s.w * (.5 + .34 * cos(t * .6)), y = s.my ?? s.h * (.5 + .32 * sin(t * .97)); pen(g, s.a(s.c.ink, .8), 1);
    const rec = (a, b, q, l) => { if (a > s.w || b > s.h) return; const d = hypot(a + q / 2 - x, b + q / 2 - y); if (l < 7 && d < q * 1.05) { const h = q / 2; rec(a, b, h, l + 1); rec(a + h, b, h, l + 1); rec(a, b + h, h, l + 1); rec(a + h, b + h, h, l + 1); } else { g.fillStyle = s.a(s.p[l % 2 ? 0 : 3], .05 + l * .075); g.fillRect(a, b, q, q); g.strokeRect(a, b, q, q); } };
    rec(0, 0, z, 0); g.fillStyle = s.p[1]; disc(g, x, y, 3.5);
  },
});
add("Packing and subdivision", "Lloyd relaxation to a honeycomb", "Every point moves to the center of its Voronoi cell, and the cells slowly become even.", {
  src: "https://en.wikipedia.org/wiki/Lloyd%27s_algorithm",
  init(s) { s.st = { P: Array.from({ length: 64 }, () => [s.w * (.35 + .3 * s.rnd()), s.h * (.3 + .4 * s.rnd())]), n: 0 }; },
  draw(g, t, s, dt) {
    const S = s.st, P = S.P; S.t = (S.t || 0) + dt; if (S.t > 11) { this.init(s); return; } const go = min(1, dt * 5); g.globalAlpha = sat((11 - S.t) * 2);
    P.forEach((p, i) => {
      // Clip the page by the bisector with every other point.
      let C = [[0, 0], [s.w, 0], [s.w, s.h], [0, s.h]];
      for (let j = 0; j < P.length && C.length; j++) { if (j === i) continue; const q = P[j], nx = q[0] - p[0], ny = q[1] - p[1], c = (q[0] * q[0] + q[1] * q[1] - p[0] * p[0] - p[1] * p[1]) / 2; let cut = false; for (const v of C) if (v[0] * nx + v[1] * ny > c) { cut = true; break; } if (!cut) continue; const O = []; for (let k = 0; k < C.length; k++) { const a = C[k], b = C[(k + 1) % C.length], u = a[0] * nx + a[1] * ny - c, w = b[0] * nx + b[1] * ny - c; if (u <= 0) O.push(a); if (u * w < 0) O.push(lp(a, b, u / (u - w))); } C = O; }
      let A = 0, x = 0, y = 0; for (let k = 0; k < C.length; k++) { const a = C[k], b = C[(k + 1) % C.length], w = a[0] * b[1] - a[1] * b[0]; A += w; x += (a[0] + b[0]) * w; y += (a[1] + b[1]) * w; } if (abs(A) < 1e-6) return; x /= 3 * A; y /= 3 * A;
      const off = hypot(x - p[0], y - p[1]) / min(s.w, s.h); shape(g, C, s.mix(s.c.panel, s.mix(s.p[0], s.p[1], off * 22), .16 + .5 * sat(off * 16)), s.a(s.c.ink, .75), 1); g.fillStyle = s.c.ink; disc(g, p[0], p[1], 1.5); p[2] = x; p[3] = y;
    });
    for (const p of P) if (p[2] !== undefined) { p[0] += (p[2] - p[0]) * go; p[1] += (p[3] - p[1]) * go; }
  },
});
add("Packing and subdivision", "Poisson disc sampling by darts", "New dots are thrown in a ring around old ones and kept only if no neighbor is too close.", {
  src: "https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph07-poissondisk.pdf",
  init(s) { const p = [s.w / 2, s.h / 2, -1]; s.st = { P: [p], A: [0], rest: 0 }; },
  draw(g, t, s, dt) {
    const S = s.st, r = min(s.w, s.h) / 17; for (let q = 0; q < 3 && S.A.length; q++) { const a = floor(s.rnd() * S.A.length), i = S.A[a], p = S.P[i]; let ok = false; for (let k = 0; k < 24; k++) { const b = s.rnd() * TAU, d = r * (1 + s.rnd()), x = p[0] + d * cos(b), y = p[1] + d * sin(b); if (x < 3 || y < 3 || x > s.w - 3 || y > s.h - 3 || S.P.some((o) => hypot(o[0] - x, o[1] - y) < r)) continue; S.A.push(S.P.length); S.P.push([x, y, i]); ok = true; break; } if (!ok) S.A.splice(a, 1); }
    if (!S.A.length && (S.rest += dt) > 2.6) { this.init(s); return; } g.globalAlpha = sat((2.6 - S.rest) * 2);
    g.beginPath(); for (const p of S.P) if (p[2] >= 0) { g.moveTo(p[0], p[1]); g.lineTo(S.P[p[2]][0], S.P[p[2]][1]); } pen(g, s.a(s.c.ink, .28), 1); g.stroke(); const act = new Set(S.A); S.P.forEach((p, i) => { g.fillStyle = act.has(i) ? s.p[1] : s.p[0]; disc(g, p[0], p[1], r * .16); if (act.has(i)) { pen(g, s.a(s.p[1], .3), .8); ring(g, p[0], p[1], r / 2); } });
  },
});
add("Packing and subdivision", "Crack lines that start at right angles", "Each crack runs straight until it hits another one; then new cracks leave old ones at a right angle.", {
  src: "http://www.complexification.net/gallery/machines/substrate/", keep: true,
  init(s, g) { g.clearRect(0, 0, s.w, s.h); const W = ceil(s.w), H = ceil(s.h); s.st = { W, H, G: new Float32Array(W * H).fill(-99), C: [], seg: [], n: 0, t: 0 }; for (let i = 0; i < 3; i++) s.st.C.push({ x: s.w * (.2 + .6 * s.rnd()), y: s.h * (.2 + .6 * s.rnd()), a: s.rnd() * TAU }); },
  draw(g, t, s, dt) {
    const S = s.st, { W, H, G } = S; S.t += dt; if (S.t > 12) { if (S.t > 13) this.init(s, g); else { g.globalCompositeOperation = "destination-out"; g.fillStyle = "rgba(0,0,0,.1)"; g.fillRect(0, 0, s.w, s.h); } return; } if (S.t > 9.5) return;
    const spawn = () => { for (let k = 0; k < 400; k++) { const i = floor(s.rnd() * W), j = floor(s.rnd() * H), a = G[j * W + i]; if (a > -50) return { x: i, y: j, a: a + (s.rnd() < .5 ? 1 : -1) * PI / 2 + (s.rnd() - .5) * .07, skip: 3 }; } return { x: s.rnd() * W, y: s.rnd() * H, a: s.rnd() * TAU }; };
    for (let q = 0; q < 3; q++) S.C.forEach((c, m) => { const x = c.x + cos(c.a) * .9, y = c.y + sin(c.a) * .9, i = floor(x), j = floor(y); let end = i < 0 || j < 0 || i >= W || j >= H; if (!end) { const v = G[j * W + i]; if (v > -50 && abs(v - c.a) > .02 && !(c.skip > 0)) end = true; else G[j * W + i] = c.a; } if (c.skip) c.skip--; if (end) { S.C[m] = spawn(); if (S.C.length < 46) S.C.push(spawn()); return; } pen(g, s.c.ink, 1); line(g, c.x, c.y, x, y); const l = 16 * (.4 + .6 * abs(sin(m * 7.3))); for (let k = 1; k < l; k += 2) { g.fillStyle = s.a(s.p[m % 4], .16 * (1 - k / l)); g.fillRect(x - sin(c.a) * k, y + cos(c.a) * k, 1.6, 1.6); } c.x = x; c.y = y; });
  },
});
add("Packing and subdivision", "Squared square of 21 squares", "The smallest perfect squared square: 21 squares, all of different sizes, fill a square of side 112.", {
  src: "https://en.wikipedia.org/wiki/Squaring_the_square",
  init(s) {
    // Bouwkamp code by Duijvestijn: each number goes to the highest free place, leftmost first.
    const code = [50, 35, 27, 8, 19, 15, 17, 11, 6, 24, 29, 25, 9, 2, 7, 18, 16, 42, 4, 37, 33], top = new Array(112).fill(0); s.st = code.map((q) => { const y = min(...top), x = top.indexOf(y); for (let i = x; i < x + q; i++) top[i] = y + q; return { x, y, q }; });
  },
  draw(g, t, s) {
    const L = loop(t, 6, 3), z = (min(s.w, s.h) * .94) / 112, x0 = s.w / 2 - 56 * z, y0 = s.h / 2 - 56 * z; g.globalAlpha = L.a;
    s.st.forEach((r, i) => { const e = ease(L.k * 23 - i + .8); if (e <= 0) return; g.fillStyle = s.a(s.p[[0, 2, 3, 1, 5, 4][(i * 5) % 6]], .42); const d = (1 - e) * r.q * z / 2; g.fillRect(x0 + r.x * z + d, y0 + r.y * z + d, r.q * z - 2 * d, r.q * z - 2 * d); pen(g, s.c.ink, 1.2); g.strokeRect(x0 + r.x * z + d, y0 + r.y * z + d, r.q * z - 2 * d, r.q * z - 2 * d); const f = min(r.q * z * .42, 22); if (f >= 7.5 && e > .9) label(g, s, r.q, x0 + (r.x + r.q / 2) * z, y0 + (r.y + r.q / 2) * z, max(9, f), s.c.ink); });
  },
});
add("Packing and subdivision", "Maze in a ring of corridors", "A depth-first walk carves a circular maze, and then the only way to the center is drawn.", {
  init(s) {
    const K = 7, N = (r) => (r < 1 ? 1 : r < 2 ? 8 : r < 4 ? 16 : 32), id = (r, i) => r * 64 + i, link = new Map(), nb = (r, i) => { const n = N(r), o = []; if (r > 0) { o.push([r, (i + 1) % n], [r, (i + n - 1) % n]); o.push([r - 1, floor((i * N(r - 1)) / n)]); } if (r < K - 1) { const q = N(r + 1) / n; for (let j = 0; j < q; j++) o.push([r + 1, i * q + j]); } return o; };
    const seen = new Set([0]), st = [[0, 0]], from = new Map(); let far = [0, 0], fd = 0; const order = [];
    while (st.length) { const [r, i] = st[st.length - 1], o = nb(r, i).filter((c) => !seen.has(id(...c))); if (!o.length) { st.pop(); continue; } const c = o[floor(s.rnd() * o.length)]; seen.add(id(...c)); link.set(id(r, i) + "-" + id(...c), order.length); link.set(id(...c) + "-" + id(r, i), order.length); order.push(c); from.set(id(...c), [r, i]); st.push(c); if (c[0] === K - 1 && st.length > fd) { fd = st.length; far = c; } }
    const path = [far]; while (path[path.length - 1][0] || path[path.length - 1][1]) path.push(from.get(id(...path[path.length - 1]))); s.st = { K, N, id, link, n: order.length, path, far };
  },
  draw(g, t, s) {
    const { K, N, id, link, n, path, far } = s.st, L = loop(t, 7, 2.6), R = min(s.w, s.h) * .47, d = R / K, m = sat(L.k * 1.7 + .02) * n; g.translate(s.w / 2, s.h / 2); g.globalAlpha = L.a; const cut = (a, b) => { const v = link.get(a + "-" + b); return v !== undefined && v <= m; };
    g.beginPath();
    for (let r = 1; r < K; r++) for (let i = 0; i < N(r); i++) { const a = (i / N(r)) * TAU, b = ((i + 1) / N(r)) * TAU, c = id(r, i); if (!cut(c, id(r - 1, floor((i * N(r - 1)) / N(r))))) { g.moveTo(r * d * cos(a), r * d * sin(a)); g.arc(0, 0, r * d, a, b); } if (!cut(c, id(r, (i + 1) % N(r)))) { g.moveTo(r * d * cos(b), r * d * sin(b)); g.lineTo((r + 1) * d * cos(b), (r + 1) * d * sin(b)); } }
    const fa = (far[1] / N(K - 1)) * TAU, fb = ((far[1] + 1) / N(K - 1)) * TAU; g.moveTo(R * cos(fb), R * sin(fb)); g.arc(0, 0, R, fb, fa + TAU); pen(g, s.c.ink, max(1.4, R / 70)); g.stroke();
    const e = (L.k - .62) / .36; if (e > 0) { const P = []; path.forEach(([r, i], q) => { const a = r ? ((i + .5) / N(r)) * TAU : null, rr = r ? (r + .5) * d : 0; if (q && a !== null) { const p = path[q - 1], b = ((p[1] + .5) / N(p[0])) * TAU, D = mod(a - b + PI, TAU) - PI; if (p[0] !== r) P.push([rr * cos(b), rr * sin(b)]); for (let u = 1; u <= 6; u++) P.push([rr * cos(b + (D * u) / 6), rr * sin(b + (D * u) / 6)]); } else P.push(a === null ? [0, 0] : [rr * cos(a), rr * sin(a)]); }); pen(g, s.p[1], max(2, R / 36)); partial(g, P, e); }
  },
});
add("Packing and subdivision", "Random diagonals make a maze", "Each cell takes one of two slashes by a coin flip, as in the one-line program 10 PRINT.", {
  src: "https://10print.org/",
  init(s) { const n = 15, z = s.h / n, nx = ceil(s.w / z); s.st = { n, z, nx, b: Array.from({ length: n * nx }, () => s.rnd() < .5) }; },
  draw(g, t, s) {
    const { n, z, nx, b } = s.st, N = b.length, u = t * N / 6, x0 = (s.w - nx * z) / 2; if (floor(u / N) !== s.st.q) s.st.q = floor(u / N); const h = floor(u % N); if (s.st.h !== h) { for (let k = s.st.h ?? 0; k !== h; k = (k + 1) % N) b[k] = s.rnd() < .5; s.st.h = h; }
    g.beginPath(); for (let i = 0; i < N; i++) { const x = x0 + (i % nx) * z, y = floor(i / nx) * z; if (i >= h && i < h + 3) continue; if (b[i]) { g.moveTo(x, y); g.lineTo(x + z, y + z); } else { g.moveTo(x + z, y); g.lineTo(x, y + z); } } pen(g, s.c.ink, z * .2); g.stroke(); g.fillStyle = s.p[1]; g.fillRect(x0 + (h % nx) * z, floor(h / nx) * z, z, z);
  },
});

// ---- Halftone, stipple, hatching -----------------------------------------------------------------
add("Halftone and hatching", "Halftone dots on a turned grid", "Dots grow with darkness on a screen turned by 45 degrees, as in newspapers.", {
  draw(g, t, s) { const z = min(s.w, s.h) / 36, R = hypot(s.w, s.h) / 2, n = ceil(R / z), q = Math.SQRT1_2; g.fillStyle = s.c.ink; g.beginPath(); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const x = s.w / 2 + (i - j) * z * q, y = s.h / 2 + (i + j) * z * q; if (x < -z || y < -z || x > s.w + z || y > s.h + z) continue; const r = z * .72 * sqrt(toneAt(s, x, y, t)); g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); },
});
add("Halftone and hatching", "Three color screens and their rosettes", "Three dot screens at 15, 45 and 75 degrees overlap and make small rosettes, as in color print.", {
  draw(g, t, s) { const z = min(s.w, s.h) / 24, R = hypot(s.w, s.h) / 2, n = ceil(R / z), pull = swing(t, 2.2, 2) * z * 6; [[15, 3], [75, 1], [45, 2]].forEach(([d, c], k) => { const a = (d * PI) / 180, ca = cos(a), sa = sin(a); g.fillStyle = s.a(s.p[c], .62); g.beginPath(); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const x = (i * ca - j * sa) * z, y = (i * sa + j * ca) * z, r = z * (.2 + .24 * (.5 + .5 * sin((x / R) * 2.6 + k * 2 + t * .4))); if (abs(x) > s.w / 2 + z * 7 || abs(y) > s.h / 2 + z) continue; const X = s.w / 2 + x + (k - 1) * pull; g.moveTo(X + r, s.h / 2 + y); g.arc(X, s.h / 2 + y, r, 0, TAU); } g.fill(); }); },
});
add("Halftone and hatching", "Line screen engraving", "Parallel wavy lines swell in the shadows, the look of a steel engraving.", {
  draw(g, t, s) { const n = 40, d = s.h / n, M = 120; g.fillStyle = s.c.ink; g.beginPath(); for (let j = -2; j < n + 3; j++) { const Y = (x) => (j + .5) * d + d * 1.4 * sin((x / s.w) * 5 + .6), W = (x) => d * (.05 + .42 * toneAt(s, x, Y(x), t)); for (let i = 0; i <= M; i++) { const x = (i / M) * s.w; g[i ? "lineTo" : "moveTo"](x, Y(x) - W(x)); } for (let i = M; i >= 0; i--) { const x = (i / M) * s.w; g.lineTo(x, Y(x) + W(x)); } g.closePath(); } g.fill(); },
});
add("Halftone and hatching", "Cross-hatching by layers of tone", "Each darker level adds one more direction of strokes.", {
  draw(g, t, s) {
    const R = hypot(s.w, s.h) / 2, d = min(s.w, s.h) / 46, st = d * .9; g.beginPath();
    [[.22, -.7], [.42, .75], [.6, -.1], [.78, 1.5]].forEach(([lev, a]) => { const c = cos(a), q = sin(a); for (let v = -R; v < R; v += d) { let on = false; for (let u = -R; u < R; u += st) { const x = s.w / 2 + u * c - v * q, y = s.h / 2 + u * q + v * c, k = x > 0 && y > 0 && x < s.w && y < s.h && toneAt(s, x, y, t) > lev; if (k && !on) g.moveTo(x, y); if (k) g.lineTo(x, y); on = k; } } }); pen(g, s.c.ink, max(.8, d * .16)); g.stroke();
  },
});
const pixels = (s, g, n, f) => { const z = s.h / n, nx = ceil(s.w / z); g.fillStyle = s.c.ink; g.beginPath(); f(nx, z, (i, j) => g.rect(i * z, j * z, z + .3, z + .3)); g.fill(); };
add("Halftone and hatching", "Floyd-Steinberg error diffusion", "Each pixel becomes black or white and hands its error to four neighbors not yet visited.", {
  src: "https://en.wikipedia.org/wiki/Floyd%E2%80%93Steinberg_dithering",
  draw(g, t, s) { pixels(s, g, 84, (nx, z, put) => { const n = 84; let a = new Float32Array(nx + 2), b = new Float32Array(nx + 2); for (let j = 0; j < n; j++) { for (let i = 0; i < nx; i++) { const v = toneAt(s, (i + .5) * z, (j + .5) * z, t) + a[i + 1], q = v > .5 ? 1 : 0, e = v - q; if (q) put(i, j); a[i + 2] += (e * 7) / 16; b[i] += (e * 3) / 16; b[i + 1] += (e * 5) / 16; b[i + 2] += e / 16; } [a, b] = [b, a]; b.fill(0); } }); },
});
const BAYER = (() => { let M = [[0]]; for (let q = 0; q < 3; q++) { const n = M.length; M = Array.from({ length: 2 * n }, (_, j) => Array.from({ length: 2 * n }, (_, i) => 4 * M[j % n][i % n] + [[0, 2], [3, 1]][j < n ? 0 : 1][i < n ? 0 : 1])); } return M; })();
add("Halftone and hatching", "Ordered dither with a Bayer matrix", "A fixed 8 by 8 table of thresholds decides every pixel alone, so the texture is regular.", {
  src: "https://en.wikipedia.org/wiki/Ordered_dithering",
  draw(g, t, s) { pixels(s, g, 72, (nx, z, put) => { for (let j = 0; j < 72; j++) for (let i = 0; i < nx; i++) if (toneAt(s, (i + .5) * z, (j + .5) * z, t) > (BAYER[j % 8][i % 8] + .5) / 64) put(i, j); }); },
});
add("Halftone and hatching", "Weighted Voronoi stippling", "Dots move to the dark-weighted centers of their cells until they draw the ball by themselves.", {
  src: "https://www.cs.ubc.ca/labs/imager/tr/2002/secord2002b/secord.2002b.pdf",
  init(s) { const n = 76, z = s.h / n, nx = ceil(s.w / z), W = new Float32Array(n * nx), P = []; for (let j = 0; j < n; j++) for (let i = 0; i < nx; i++) W[j * nx + i] = toneAt(s, (i + .5) * z, (j + .5) * z, 2) ** 1.4 + .004; let k = 0; while (P.length < 620 && k++ < 60000) { const x = s.rnd() * nx, y = s.rnd() * n; if (s.rnd() < W[floor(y) * nx + floor(x)]) P.push([x + (s.rnd() - .5) * 3, y + (s.rnd() - .5) * 3]); } s.st = { n, nx, z, W, P, i: 0 }; },
  draw(g, t, s, dt) {
    const S = s.st, { n, nx, z, W, P } = S; S.t = (S.t || 0) + dt; if (S.t > 10) { this.init(s); return; }
    if (S.i++ % 4 === 0 && S.i < 260) {
      const c = 4, G = new Map(); P.forEach((p, i) => { const k = floor(p[0] / c) + 512 * floor(p[1] / c); if (!G.has(k)) G.set(k, []); G.get(k).push(i); }); const A = P.map(() => [0, 0, 0]);
      for (let j = 0; j < n; j++) for (let i = 0; i < nx; i++) { const x = i + .5, y = j + .5, u = floor(x / c), v = floor(y / c); let b = -1, m = 1e9; for (let r = 1; r < 4 && b < 0; r++) for (let a = -r; a <= r; a++) for (let e = -r; e <= r; e++) for (const q of G.get(u + a + 512 * (v + e)) || []) { const d = (P[q][0] - x) ** 2 + (P[q][1] - y) ** 2; if (d < m) { m = d; b = q; } } if (b < 0) continue; const w = W[j * nx + i]; A[b][0] += w; A[b][1] += w * x; A[b][2] += w * y; }
      P.forEach((p, i) => { if (A[i][0]) { p[2] = A[i][1] / A[i][0]; p[3] = A[i][2] / A[i][0]; } });
    }
    g.globalAlpha = sat((10 - S.t) * 2); g.fillStyle = s.c.ink; g.beginPath(); for (const p of P) { if (p[2] !== undefined) { p[0] += (p[2] - p[0]) * .25; p[1] += (p[3] - p[1]) * .25; } const r = z * .55; g.moveTo(p[0] * z + r, p[1] * z); g.arc(p[0] * z, p[1] * z, r, 0, TAU); } g.fill();
  },
});

// ---- Borders and dividers ------------------------------------------------------------------------
// Each border is one band across the page with two thin rules.
function border(name, note, o) {
  add("Borders and dividers", name, note, { src: o.src, init: o.init, draw(g, t, s) { const h = min(s.h * (o.h || .3), s.w * (o.hw || .24)), L = loop(t, o.T || 5, 3); g.translate(0, s.h / 2); g.globalAlpha = L.a; if (!o.bare) { pen(g, s.a(s.c.ink, .8), 1); const w = s.w * ease(L.k * 3 + .2); for (const q of [-1, 1]) line(g, s.w / 2 - w / 2, q * h * .72, s.w / 2 + w / 2, q * h * .72); } o.draw(g, s, h, L.k, t); } });
}
border("Greek key border", "One line turns inward and out again, unit after unit.", { draw(g, s, h, k) {
  const u = h / 6, w = 7 * u, n = ceil(s.w / w), x0 = (s.w - n * w) / 2, P = []; for (let i = 0; i < n; i++) for (const [x, y] of [[0, 6], [0, 0], [6, 0], [6, 4.8], [2.4, 4.8], [2.4, 2.4], [3.6, 2.4], [3.6, 3.6], [4.8, 3.6], [4.8, 1.2], [1.2, 1.2], [1.2, 6], [7, 6]]) P.push([x0 + i * w + x * u, (y - 3) * u]); pen(g, s.p[1], u * .55); g.lineJoin = "miter"; g.lineCap = "butt"; partial(g, P, k * 1.02 + .02);
} });
border("Running wave border", "A row of curling waves, also called running dog.", { draw(g, s, h, k) {
  const w = h * 1.25, n = ceil(s.w / w) + 1, x0 = (s.w - n * w) / 2; pen(g, s.p[3], h * .1); for (let i = 0; i < n; i++) { const e = ease(k * (n + 3) - i + 1); if (e <= 0) continue; const P = [], x = x0 + i * w; for (let q = 0; q <= 60; q++) { const u = q / 60; if (u < .4) { const v = u / .4; P.push([x + w * v * .78, h * .42 - h * .84 * ease(v)]); } else { const v = (u - .4) / .6, a = -PI / 2 + v * PI * 2.7, r = h * .38 * (1 - v * .8); P.push([x + w * .78 + r * cos(a), -h * .04 + r * sin(a)]); } } partial(g, P, e); }
  g.lineWidth = h * .06; line(g, 0, h * .47, s.w * ease(k * 2 + .1), h * .47);
} });
border("Two-strand twist border", "Two ribbons twist around a row of dots.", { draw(g, s, h, k) {
  const w = h * .95, E = s.w * ease(k * 1.05 + .05), y = (x, q) => q * h * .36 * cos((x / w) * PI); for (let pass = 0; pass < 2; pass++) for (let i = -1; i * w < E; i++) { const q = pass ? 1 : -1, sg = i % 2 ? -q : q; for (const [c, lw] of [[s.c.ink, h * .22 + 2.4], [s.mix(s.c.panel, s.p[sg > 0 ? 0 : 2], .75), h * .22]]) { g.beginPath(); const a = max(0, i * w - (lw === h * .22 ? 1 : 0)), b = min(E, (i + 1) * w + (lw === h * .22 ? 1 : 0)); if (b <= a) continue; for (let m = 0; m <= 14; m++) { const x = lerp(a, b, m / 14); g.lineTo(x, y(x, sg)); } g.strokeStyle = c; g.lineWidth = lw; g.lineCap = "butt"; g.stroke(); } } g.fillStyle = s.p[1]; for (let x = 0; x < E; x += w) disc(g, x, 0, h * .06);
} });
border("Vine border that grows leaves", "A stem swings up and down, and a leaf opens in every bend.", { T: 6, draw(g, s, h, k) {
  const w = h * 1.15, E = s.w * (k * 1.08 + .06), Y = (x) => h * .26 * sin((x / w) * PI); g.beginPath(); for (let x = 0; x <= min(E, s.w); x += 3) g.lineTo(x, Y(x)); pen(g, s.p[5], max(1.6, h * .045)); g.stroke();
  for (let i = 0; (i + .15) * w < s.w + w; i++) { const x = (i + .15) * w, e = ease((E - x) / (w * 1.4)), q = i % 2 ? 1 : -1; if (e <= 0) continue; g.save(); g.translate(x, Y(x)); g.rotate(q * (-.95 + (1 - e) * .5)); const l = h * .55 * e, c = new Path2D(); c.moveTo(0, 0); c.quadraticCurveTo(l * .45, -l * .42, l, 0); c.quadraticCurveTo(l * .45, l * .42, 0, 0); g.fillStyle = s.a(s.p[5], .6); g.fill(c); g.lineWidth = 1; g.stroke(c); line(g, 0, 0, l * .85, 0); g.restore(); if (i % 2) { g.fillStyle = s.p[1]; disc(g, x + w * .75, Y(x + w * .75) - q * h * .3 * e, h * .055 * e); } }
} });
border("Celtic knot border", "A long plait with a break in every fourth crossing.", { draw(g, s, h, k) {
  const n = 2, z = (h * .94) / (2 * n), m = ceil(s.w / z / 2 / 2) * 2 + 2, key = m; if (s.st.key !== key) s.st = { key, K: knotGrid(m, n, (i, j) => (j === 2 && mod(i, 8) === 1 ? "v" : j === 2 && mod(i, 8) === 5 ? "h" : null)) }; g.save(); g.beginPath(); g.rect(0, -h, s.w * ease(k * 1.05 + .05), 2 * h); g.clip(); g.translate(s.w / 2 - m * z, -n * z); drawKnot(g, s, s.st.K, (x, y) => [x * z, y * z], z * .48, () => s.mix(s.c.panel, s.p[0], .72)); g.restore();
} });
border("Diamond divider for a page", "Two lines grow from a small diamond in the middle; quiet enough for the end of a section.", { bare: true, T: 2.4, draw(g, s, h, k) {
  const m = min(s.w, s.h), e = ease(k * 1.6), r = m * .035 * ease(k * 4 + .3), w = s.w * .34 * e; shape(g, [[s.w / 2, -r], [s.w / 2 + r, 0], [s.w / 2, r], [s.w / 2 - r, 0]], s.p[1]); for (const q of [-1, 1]) { g.fillStyle = s.c.ink; g.beginPath(); const a = s.w / 2 + q * m * .07; g.moveTo(a, -1.2); g.lineTo(a + q * w, -.2); g.lineTo(a + q * w, .2); g.lineTo(a, 1.2); g.fill(); g.fillStyle = s.p[1]; disc(g, a + q * w, 0, m * .008 * ease(k * 3 - 1.6)); }
} });
border("Flourish divider with two scrolls", "A pen line rolls into a spiral on each side of the center.", { bare: true, T: 3.4, draw(g, s, h, k) {
  const l = min(s.w * .4, s.h * .75); for (const q of [-1, 1]) for (const v of [1, -1]) { const P = []; for (let i = 0; i <= 120; i++) { const u = i / 120; if (u < .5) { const w = u / .5; P.push([l * (1 - w * .8), v * l * .16 * sin(w * PI) * (1 - w * .2) * -1]); } else { const w = (u - .5) / .5, r = l * .13 * (1 - w * .86), a = PI * .5 * v + v * w * PI * 2.6; P.push([l * .2 + r * cos(a), v * -l * .13 + r * sin(a)]); } } g.save(); g.translate(s.w / 2, 0); g.scale(q, 1); pen(g, s.c.ink, max(1.3, l * .016)); partial(g, P, ease(k * 1.2)); g.restore(); } g.fillStyle = s.p[1]; disc(g, s.w / 2, 0, l * .025 * ease(k * 5));
} });
border("Rosette and leaf border", "Compass-drawn flowers with six petals, joined by leaves.", { draw(g, s, h, k) {
  const w = h * 1.5, n = ceil(s.w / w / 2) * 2 + 1, x0 = s.w / 2 - ((n - 1) / 2) * w; for (let i = 0; i < n; i++) { const e = ease(k * 3.2 - abs(i - (n - 1) / 2) * .3 + .2), x = x0 + i * w, r = h * .46 * e; if (e <= 0) continue; const petal = (a, l, f, c) => { g.save(); g.translate(x, 0); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -l * f, l, 0); g.quadraticCurveTo(l * .5, l * f, 0, 0); g.fillStyle = c; g.fill(); pen(g, s.c.ink, 1); g.stroke(); g.restore(); }; for (let q = 0; q < 6; q++) petal((q * PI) / 3 + PI / 6, r, .577, s.a(s.p[1], .55)); pen(g, s.a(s.c.ink, .6), 1); ring(g, x, 0, r); g.save(); g.translate(x + w / 2, 0); g.rotate(PI / 2); g.translate(-x, 0); petal(0, h * .4 * e, .4, s.a(s.p[5], .6)); petal(PI, h * .4 * e, .4, s.a(s.p[5], .6)); g.restore(); }
} });
border("Checker and triangle inlay band", "Triangles flip in turn between two rows of small squares.", { draw(g, s, h, k, t) {
  const z = h / 8, n = ceil(s.w / z), w = h * .62, m = ceil(s.w / w) + 1; g.fillStyle = s.c.ink; g.beginPath(); for (let i = 0; i < n * ease(k * 2 + .1); i++) { g.rect(i * z, -h * .62 + (i % 2) * z * .8, z, z * .8); g.rect(i * z, h * .62 - (1 + (i % 2)) * z * .8, z, z * .8); } g.fill(); for (let i = 0; i < m; i++) { const e = ease(k * 3 - i / m + .1), f = cos(PI * ease(sin(t * .8 - i * .25) * 2 + .5)); shape(g, [[(i - .5) * w, h * .34 * f * e], [(i + .5) * w, h * .34 * f * e], [i * w, -h * .34 * f * e]], s.a(s.p[i % 2 ? 0 : 2], .85)); }
} });
add("Borders and dividers", "All seven frieze groups", "The seven ways a strip can repeat, each made with the same small triangle flag.", {
  src: "https://en.wikipedia.org/wiki/Frieze_group",
  draw(g, t, s) {
    const names = ["p1", "p11g", "p1m1", "p2", "p2mg", "p11m", "p2mm"], F = [[[1, 1, 0]], [[1, 1, 0], [1, -1, .5]], [[1, 1, 0], [-1, 1, 0]], [[1, 1, 0], [-1, -1, 0]], [[1, 1, 0], [-1, 1, 0], [1, -1, .5], [-1, -1, .5]], [[1, 1, 0], [1, -1, 0]], [[1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0]]], L = loop(t, 6, 2.6), H = s.h / 7.4, fs = max(9, min(13, H * .42)), x0 = fs * 3.6, w = H * 1.9; g.globalAlpha = L.a; g.translate(0, H * .2);
    F.forEach((ops, r) => { const y = (r + .5) * H, e = L.k * 9 - r + 1; label(g, s, names[r], 8, y, fs, s.c.muted, "mono", "left"); g.save(); g.beginPath(); g.rect(x0, y - H / 2, s.w - x0, H); g.clip(); ops.forEach(([sx, sy, d], q) => { g.fillStyle = s.a(s.p[[0, 1, 2, 3][q]], .85); g.beginPath(); for (let i = -1; x0 + i * w < s.w + w; i++) { const k = ease(e * 1.4 - q * .3 - max(0, i) * .08), x = x0 + (i + .5 + d) * w, a = w * .06, b = H * .06; if (k <= 0) continue; g.moveTo(x + sx * a, y - sy * b); g.lineTo(x + sx * a, y - sy * (b + H * .32 * k)); g.lineTo(x + sx * (a + w * .3 * k), y - sy * (b + H * .3 * k)); g.lineTo(x + sx * (a + w * .1 * k), y - sy * (b + H * .16 * k)); g.closePath(); } g.fill(); }); pen(g, s.a(s.c.ink, .2), 1); line(g, x0, y, s.w, y); g.restore(); });
  },
});

// ---- Origami -------------------------------------------------------------------------------------
const view = (rx, rz) => { const a = cos(rz), b = sin(rz), c = cos(rx), d = sin(rx); return ([x, y, z]) => { const X = a * x - b * y, Y = b * x + a * y; return [X, -(Y * d + z * c), Y * c - z * d]; }; };
const drawFaces = (g, s, F, V, col, lw = 1) => {
  const L = [.35, -.5, .8], m = hypot(...L);
  F.map((f) => { const P = f.p.map(V), [a, b, c] = f.p, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = hypot(...n) || 1; return { P, d: P.reduce((q, p) => q + p[2], 0) / P.length, k: abs(n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / l / m, c: f.c }; })
    .sort((a, b) => b.d - a.d).forEach((f) => shape(g, f.P, s.mix(s.mix(s.c.panel, s.p[f.c ?? col], .28), s.mix(s.p[f.c ?? col], s.c.panel, .12), 1 - f.k), s.a(s.c.ink, .85), lw));
};
add("Origami", "Miura fold opens and closes", "A sheet of equal parallelograms folds flat in one motion; every panel stays rigid.", {
  src: "https://en.wikipedia.org/wiki/Miura_fold",
  draw(g, t, s) {
    const n = 10, m = 8, ga = PI / 3, th = lerp(.12, 1.42, .5 - .5 * cos(t * .6)), a = 1, b = 1, T = Math.tan(ga), q = sqrt(1 + (cos(th) * T) ** 2), H = a * sin(th) * sin(ga), S = (b * cos(th) * T) / q, W = a * sqrt(1 - (sin(th) * sin(ga)) ** 2), V0 = b / q;
    const pt = (i, j) => [(i - n / 2) * S, (j - m / 2) * W + (i % 2 ? V0 : 0) - V0 / 2, j % 2 ? H : 0], F = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) F.push({ p: [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)] }); const z = min(s.w / 9.4, s.h / 7.4), V = view(.95, .45); g.translate(s.w / 2, s.h / 2); drawFaces(g, s, F, (p) => { const r = V(p); return [r[0] * z, r[1] * z, r[2]]; }, 0);
  },
});
add("Origami", "Kresling tower that twists shut", "A paper tube with slanted folds turns as it gets shorter.", {
  draw(g, t, s) {
    const n = 7, K = 5, R = 1, k = .5 - .5 * cos(t * .8), ph0 = .55, l2 = .62 + 4 * sin(ph0 / 2) ** 2, ph = lerp(ph0, 1.28, k), h = sqrt(max(.01, l2 - 4 * sin(ph / 2) ** 2)), F = [], P = (q, i) => { const a = (i / n) * TAU + q * ph + t * .15; return [R * cos(a), R * sin(a), q * h]; };
    for (let q = 0; q < K; q++) for (let i = 0; i < n; i++) F.push({ p: [P(q, i), P(q, i + 1), P(q + 1, i)], c: 1 }, { p: [P(q, i + 1), P(q + 1, i + 1), P(q + 1, i)], c: 2 }); const z = min(s.w / 2.9, s.h / 5.1), V = view(.42, 0); g.translate(s.w / 2, s.h / 2 + (z * K * h * cos(.42)) / 2); drawFaces(g, s, F, (p) => { const r = V(p); return [r[0] * z, r[1] * z, r[2]]; }, 1);
  },
});
add("Origami", "Yoshimura tube of folded diamonds", "Diamonds folded along their long diagonal close into a stiff tube, the shape a thin can takes when it buckles.", {
  src: "https://en.wikipedia.org/wiki/Yoshimura_buckling",
  draw(g, t, s) {
    const n = 7, K = 6, h = .42, P = (q, i) => { const a = ((i + (q % 2) / 2) / n) * TAU + t * .25; return [cos(a), sin(a), (q - K / 2) * h]; }, F = []; for (let q = 0; q < K; q++) for (let i = 0; i < n; i++) { const o = q % 2; F.push({ p: [P(q, i), P(q, i + 1), P(q + 1, i + (o ? 1 : 0))] }, { p: [P(q + 1, i + (o ? 0 : -1)), P(q + 1, i + (o ? 1 : 0)), P(q, i)], c: 3 }); }
    const z = min(s.w / 2.6, s.h / 3.3), V = view(.35, 0); g.translate(s.w / 2, s.h / 2); g.rotate(.18 * sin(t * .4)); drawFaces(g, s, F, (p) => { const r = V(p); return [r[0] * z, r[1] * z, r[2]]; }, 3);
  },
});
add("Origami", "Crease pattern of the bird base", "The folds that stay on the sheet after the bird base, the start of the paper crane.", {
  draw(g, t, s) {
    const z = min(s.w, s.h) * .88, L = loop(t, 6, 2.6), q = Math.tan(PI / 8) / 2, c = .5, M = [[c, q], [1 - q, c], [c, 1 - q], [q, c]], C = [[0, 0], [1, 0], [1, 1], [0, 1]], E = [...C.map((p) => [p, [c, c], 0]), ...M.map((p) => [[c, c], p, 1]), ...C.flatMap((p, i) => [[p, M[i], 2], [p, M[(i + 3) % 4], 2]]), ...M.map((p, i) => [p, M[(i + 1) % 4], 3]), ...M.map((p, i) => [p, [[c, 0], [1, c], [c, 1], [0, c]][i], 1])];
    g.translate((s.w - z) / 2, (s.h - z) / 2); g.globalAlpha = L.a; g.fillStyle = s.a(s.p[2], .14); g.fillRect(0, 0, z, z); pen(g, s.c.ink, 1.4); g.strokeRect(0, 0, z, z); E.forEach(([a, b, k], i) => { const e = ease(L.k * 10 - i * .36 + .6); if (e <= 0) return; pen(g, s.p[[3, 0, 1, 4][k]], 1.5); g.setLineDash(k % 2 ? [5, 3.5] : []); const p = lp(a, b, e); line(g, a[0] * z, a[1] * z, p[0] * z, p[1] * z); }); g.setLineDash([]);
  },
});
add("Origami", "Flat-fold test at one vertex", "Four creases fold flat exactly when every other angle adds up to 180 degrees; then the folded edge closes.", {
  src: "https://en.wikipedia.org/wiki/Kawasaki%27s_theorem",
  draw(g, t, s) {
    const off = .5 * ease(sin(t * .7) * 2 - .6), a1 = 1.15 + .25 * sin(t * .5), a2 = 1.9 + .2 * cos(t * .4), A = [a1, a2, PI - a1 + off, PI - a2 - off], R = min(s.w * .21, s.h * .33), cy = s.h * .44, f = max(9, min(14, s.h * .06)), D = (x) => Math.round((x * 180) / PI);
    let a = -PI / 2 - a1 / 2; A.forEach((w, i) => { g.fillStyle = s.a(s.p[i % 2 ? 2 : 0], .4); g.beginPath(); g.moveTo(s.w * .27, cy); g.arc(s.w * .27, cy, R, a, a + w); g.closePath(); g.fill(); pen(g, s.c.ink, 1.3); g.stroke(); a += w; });
    let b = -PI / 2 - a1 / 2, sg = 1; const b0 = b; A.forEach((w, i) => { const e = b + sg * w; g.fillStyle = s.a(s.p[i % 2 ? 2 : 0], .3); g.beginPath(); g.moveTo(s.w * .73, cy); g.arc(s.w * .73, cy, R * (1 - i * .035), b, e, sg < 0); g.closePath(); g.fill(); pen(g, s.a(s.c.ink, .8), 1.1); g.stroke(); b = e; sg = -sg; });
    const ok = abs(b - b0) < .02; pen(g, s.p[1], 2.4); for (const q of [b0, b]) line(g, s.w * .73, cy, s.w * .73 + R * 1.12 * cos(q), cy + R * 1.12 * sin(q)); label(g, s, `${D(A[0])}° + ${D(A[2])}° = ${D(A[0] + A[2])}°`, s.w * .27, s.h * .9, f, s.p[0]); label(g, s, ok ? "closes" : "gap", s.w * .73, s.h * .9, f, ok ? s.p[0] : s.p[1]);
  },
});
add("Origami", "Pleated paper fan", "Equal pleats open around one pin.", {
  draw(g, t, s) {
    const n = 18, k = .5 - .5 * cos(t * .8), A = lerp(.35, 2.7, k), R = min(s.w * .46, s.h * .8), r0 = R * .32; g.translate(s.w / 2, s.h * .93); for (let i = 0; i < n; i++) { const a = -PI / 2 - A / 2 + (A * i) / n, b = a + A / n, z = (1 - k) * R * .02, up = i % 2; const p = (r, q, o) => [r * cos(q), r * sin(q) - (o ? z : 0)]; shape(g, [p(r0, a, up), p(R, a, up), p(R, b, !up), p(r0, b, !up)], s.mix(s.c.panel, s.p[1], up ? .72 : .42), s.a(s.c.ink, .8), 1); const m = (a + b) / 2; pen(g, s.a(s.c.ink, .7), 1); line(g, 0, 0, r0 * cos(m), r0 * sin(m)); shape(g, [p(R * .72, a, up), p(R * .78, a, up), p(R * .78, b, !up), p(R * .72, b, !up)], s.a(s.p[2], .85)); } g.fillStyle = s.c.ink; disc(g, 0, 0, R * .02);
  },
});

const cat = {
  id: "patterns", title: "Patterns and generative art",
  blurb: "Tilings, symmetry groups, star patterns, cloth, knots, op art, plotter drawings, packings, borders, folds and illusions, each built from its own rule.",
  items,
};
export default cat;
