// Data storage: from punched cards to query plans. Every structure and policy here runs for real.
// ---- helpers ---------------------------------------------------------------------------------
// Everything is laid out on a 260 x 195 board that is scaled to the stage and centered.
const TAU = Math.PI * 2, { min, max, abs, floor, ceil, sin, cos, sqrt, PI, round, hypot, atan2 } = Math;
const cl = (x, a = 0, b = 1) => min(b, max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
const rng = (h) => () => {
  h = (h + 0x6d2b79f5) | 0;
  let t = Math.imul(h ^ (h >>> 15), 1 | h);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const shuffled = (list, r) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const bits = (v, n) => range(n, (i) => (v >> (n - 1 - i)) & 1);

function size(s) {
  s.k = min(s.w / 260, s.h / 195);
  s.X = (s.w / s.k - 260) / 2; s.Y = (s.h / s.k - 195) / 2;
  s.tint = (h, k) => s.mix(s.c.panel, h, k);
}
const board = (g, s) => { g.scale(s.k, s.k); g.translate(s.X, s.Y); g.lineWidth = 1; g.lineJoin = g.lineCap = "round"; };
// A hand-drawn picture: init returns the state, paint draws one frame.
const pic = (init, paint) => ({
  init(s) { size(s); s.st = (init && init(s)) || {}; },
  draw(g, t, s, dt) { board(g, s); paint(g, t, s, s.st, dt); },
});
function tx(g, s, str, x, y, o = {}) {
  g.font = `${o.b ? 600 : 400} ${o.z || 10}px ${s.font[o.f || "mono"]}`;
  g.fillStyle = o.c || s.c.ink; g.textAlign = o.al || "center"; g.textBaseline = "middle";
  if (o.max) g.fillText(str, x, y, o.max); else g.fillText(str, x, y);
}
const cap = (g, s, str) => tx(g, s, str, 130, 185, { f: "serif", z: 11.5, c: s.c.muted, max: 250 });
function rr(g, x, y, w, h, r, fill, stroke, lw = 1) {
  g.beginPath(); g.roundRect(x, y, max(0, w), max(0, h), max(0, r));
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function dot(g, x, y, r, fill, stroke, lw = 1) {
  g.beginPath(); g.arc(x, y, max(0, r), 0, TAU);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function ln(g, x, y, x2, y2, c, lw = 1) { g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); }
function path(g, pts, stroke, lw = 1, fill, close) {
  g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
  if (close) g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}

// Film: the builder runs the real algorithm and takes a picture after each step.
// Things with the same key glide from one picture to the next; new ones fade in, old ones fade out.
function film(build) {
  return {
    init(s) {
      size(s);
      const fr = [];
      let m = new Map(), last = "";
      const base = { x: 0, y: 0, w: 0, h: 0, r: 3, x2: 0, y2: 0, a: 1, lw: 1, cv: 0, z: 10, fill: null, stroke: null, tc: s.c.ink, t: "", al: "center", f: "mono" };
      const F = {
        box: (k, x, y, w, h, o) => m.set(k, { ...base, stroke: s.c.line, kind: 1, x, y, w, h, ...o }),
        dot: (k, x, y, r, o) => m.set(k, { ...base, stroke: s.c.line, fill: s.c.panel, kind: 2, x, y, r, ...o }),
        line: (k, x, y, x2, y2, o) => m.set(k, { ...base, stroke: s.c.faint, kind: 0, x, y, x2, y2, ...o }),
        text: (k, x, y, t, o) => m.set(k, { ...base, kind: 3, x, y, t: String(t), ...o }),
        cut(d = 0.8, c) { if (c !== undefined) last = c; fr.push({ m, d, cap: last }); m = new Map(); },
        on: (c) => ({ fill: c, stroke: c, tc: s.c.panel }),
        soft: (c, k = 0.16) => ({ fill: s.tint(c, k), stroke: c }),
      };
      build(F, s, s.c, s.p);
      fr[fr.length - 1].d += 2;
      let T = 0;
      for (const f of fr) { f.t0 = T; T += f.d; }
      s.st = { fr, T };
    },
    draw(g, t, s) {
      const { fr, T } = s.st, tm = t % T;
      let i = fr.length - 1;
      while (fr[i].t0 > tm) i--;
      const now = fr[i], was = i ? fr[i - 1] : t >= T ? fr[fr.length - 1] : now;
      const e = was === now ? 1 : ease((tm - now.t0) / min(0.55, now.d * 0.75));
      board(g, s);
      for (let kind = 0; kind < 4; kind++) {
        if (e < 1) for (const [k, n] of was.m) if (n.kind === kind && !same(now.m.get(k), n)) node(g, s, n, n, 1, 1 - e);
        for (const [k, n] of now.m) {
          if (n.kind !== kind) continue;
          const o = was.m.get(k);
          if (e >= 1) node(g, s, n, n, 1, 1); else if (same(o, n)) node(g, s, o, n, e, 1); else node(g, s, n, n, 1, e);
        }
      }
      g.globalAlpha = 1;
      if (now.cap) cap(g, s, now.cap);
    },
  };
}
const same = (a, b) => a && b && a.kind === b.kind;
function node(g, s, a, b, e, al) {
  const L = (p) => (a[p] === b[p] ? b[p] : a[p] + (b[p] - a[p]) * e);
  const C = (p) => (a[p] === b[p] ? b[p] : !a[p] ? s.a(b[p], e) : !b[p] ? s.a(a[p], 1 - e) : s.mix(a[p], b[p], e));
  const op = al * L("a"), x = L("x"), y = L("y");
  if (op <= 0.003) return;
  g.globalAlpha = op;
  let cx = x, cy = y;
  if (b.kind === 0) {
    const x2 = L("x2"), y2 = L("y2"), cv = L("cv"), c = C("stroke");
    const mx = (x + x2) / 2 - (y2 - y) * cv, my = (y + y2) / 2 + (x2 - x) * cv;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(mx, my, x2, y2);
    g.strokeStyle = c; g.lineWidth = L("lw");
    if (b.dash) g.setLineDash(b.dash);
    g.stroke(); g.setLineDash([]);
    if (b.ar && hypot(x2 - x, y2 - y) > 3) {
      const q = atan2(y2 - my, x2 - mx);
      g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - 5 * cos(q - 0.45), y2 - 5 * sin(q - 0.45)); g.lineTo(x2 - 5 * cos(q + 0.45), y2 - 5 * sin(q + 0.45));
      g.fillStyle = c; g.fill();
    }
    return;
  }
  if (b.kind === 1) { const w = L("w"), h = L("h"); rr(g, x, y, w, h, min(L("r"), w / 2, h / 2), C("fill"), C("stroke"), L("lw")); cx = b.al === "left" ? x + 4 : x + w / 2; cy = y + h / 2 + 0.5; }
  if (b.kind === 2) { dot(g, x, y, L("r"), C("fill"), C("stroke"), L("lw")); cy += 0.5; }
  const o = { z: b.z, f: b.f, al: b.al, b: b.b, c: C("tc"), max: b.max };
  if (a.t === b.t) { if (b.t !== "") tx(g, s, b.t, cx, cy, o); return; }
  g.globalAlpha = op * abs(1 - 2 * e); tx(g, s, e < 0.5 ? a.t : b.t, cx, cy, o);
}
// Live: make() returns a state with a generator `run`; it is counted once and then played in `secs` seconds.
const live = (make, paint, secs = 8, rest = 2) => ({
  init(s) {
    size(s);
    const a = make(s);
    let n = 0;
    while (!a.run.next().done && n < 3e5) n++;
    s.st = { n: n + 1, cyc: 0, i: 0, cur: make(s) };
  },
  draw(g, t, s) {
    const q = s.st, T = secs + rest, cyc = floor(t / T), tt = t - cyc * T;
    if (cyc !== q.cyc) { q.cyc = cyc; q.i = 0; q.cur = make(s); }
    const goal = min(q.n, ceil((tt / secs) * q.n));
    while (q.i < goal) { q.cur.run.next(); q.i++; }
    q.cur.done = q.i >= q.n;
    board(g, s); paint(g, s, q.cur, min(1, tt / secs), t);
  },
});
const group = (name, list) => list.map(([n, note, impl, more]) => ({ name: n, group: name, note, ...impl, ...more }));

// ---- physical media ----------------------------------------------------------------------------
const HOLLERITH = (ch) => {
  const n = ch.charCodeAt(0);
  if (n >= 48 && n < 58) return [n - 48 + 2];
  if (n >= 65 && n < 74) return [0, n - 65 + 3];
  if (n >= 74 && n < 83) return [1, n - 74 + 3];
  if (n >= 83 && n < 91) return [2, n - 83 + 4];
  return [];
};
const ITA2 = { A: 3, B: 25, C: 14, D: 9, E: 1, F: 13, G: 26, H: 20, I: 6, J: 11, K: 15, L: 18, M: 28, N: 12, O: 24, P: 22, Q: 23, R: 10, S: 5, T: 16, U: 7, V: 30, W: 19, X: 29, Y: 21, Z: 17, " ": 4 };

// QR code, version 1-L, byte mode, mask 0. Returns the cells with the stage in which each one is drawn.
function qr(text) {
  const N = 21, m = range(N, () => Array(N).fill(-1)), stage = range(N, () => Array(N).fill(0));
  const put = (r, c, v, k) => { m[r][c] = v ? 1 : 0; stage[r][c] = k; };
  for (const [R, C] of [[0, 0], [0, 14], [14, 0]]) for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) {
    const r = R + i, c = C + j;
    if (r < 0 || c < 0 || r >= N || c >= N) continue;
    const d = max(abs(i - 3), abs(j - 3));
    put(r, c, d !== 2 && d !== 4, 1);
  }
  for (let i = 8; i < 13; i++) { put(6, i, i % 2 === 0, 2); put(i, 6, i % 2 === 0, 2); }
  let f = 0b01000 << 10;
  for (let i = 14; i >= 10; i--) if ((f >> i) & 1) f ^= 0x537 << (i - 10);
  f = ((0b01000 << 10) | f) ^ 0x5412;
  const fb = (i) => (f >> i) & 1;
  for (let i = 0; i < 6; i++) { put(i, 8, fb(i), 3); put(8, i, fb(14 - i), 3); }
  put(7, 8, fb(6), 3); put(8, 8, fb(7), 3); put(8, 7, fb(8), 3);
  for (let i = 0; i < 8; i++) put(8, 20 - i, fb(i), 3);
  for (let i = 8; i < 15; i++) put(6 + i, 8, fb(i), 3);
  put(13, 8, 1, 3);
  const b = [0, 1, 0, 0, ...bits(text.length, 8)];
  for (const ch of text) b.push(...bits(ch.charCodeAt(0), 8));
  while (b.length < 152 && b.length % 8 !== 0 || (b.length < 152 && b.length < 12 + text.length * 8 + 4)) b.push(0);
  const data = range(b.length / 8, (i) => parseInt(b.slice(i * 8, i * 8 + 8).join(""), 2));
  for (let k = 0; data.length < 19; k++) data.push(k % 2 ? 17 : 236);
  const mul = (x, y) => { let z = 0; for (; y; y >>= 1) { if (y & 1) z ^= x; x <<= 1; if (x & 256) x ^= 285; } return z; };
  let gen = [1], a = 1;
  for (let i = 0; i < 7; i++) { const q = [...gen, 0]; gen.forEach((v, j) => (q[j + 1] ^= mul(v, a))); gen = q; a = mul(a, 2); }
  const rem = [...data, ...Array(7).fill(0)];
  for (let i = 0; i < 19; i++) { const v = rem[i]; gen.forEach((q, j) => (rem[i + j] ^= mul(q, v))); }
  const all = [...data, ...rem.slice(19)].flatMap((v) => bits(v, 8));
  const order = [];
  for (let c = 20, up = true; c > 0; c -= 2, up = !up) {
    if (c === 6) c--;
    for (let q = 0; q < N; q++) for (const cc of [c, c - 1]) { const r = up ? N - 1 - q : q; if (m[r][cc] < 0) { m[r][cc] = 2 + (all[order.length] || 0); order.push([r, cc]); } }
  }
  return { m, stage, order };
}
const EANL = ["0001101", "0011001", "0010011", "0111101", "0100011", "0110001", "0101111", "0111011", "0110111", "0001011"];
const EANP = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];
const ean = (num) => {
  const inv = (x) => [...x].map((q) => 1 - q).join("");
  const code = (d, k) => (k === "L" ? EANL[d] : k === "R" ? inv(EANL[d]) : [...inv(EANL[d])].reverse().join(""));
  return "101" + range(6, (i) => code(num[i + 1], EANP[num[0]][i])).join("") + "01010" + range(6, (i) => code(num[i + 7], "R")).join("") + "101";
};

// Disk arm scheduling: the head position is plotted against the travelled distance.
const SEEKS = [98, 183, 37, 122, 14, 124, 65, 67];
const armPlot = (plan) => pic(() => {
  const list = plan(SEEKS, 53), pts = [53, ...list];
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + abs(pts[i] - pts[i - 1]));
  return { pts, cum };
}, (g, t, s, { pts, cum }) => {
  const c = s.c, x = (v) => 22 + (v / 199) * 216, y = (i) => 40 + (i / (pts.length - 1)) * 118, total = cum[cum.length - 1];
  const d = min(total, (t % 9) * 105);
  ln(g, 22, 28, 238, 28, c.line);
  tx(g, s, "0", 22, 17, { c: c.faint }); tx(g, s, "cylinder 199", 238, 17, { c: c.faint, al: "right" });
  for (const v of SEEKS) ln(g, x(v), 24, x(v), 32, s.p[1], 1.4);
  let i = 1; while (i < pts.length - 1 && cum[i] < d) i++;
  const k = cl((d - cum[i - 1]) / max(1, cum[i] - cum[i - 1]));
  const hx = lerp(x(pts[i - 1]), x(pts[i]), k), hy = lerp(y(i - 1), y(i), k);
  path(g, [...range(i, (j) => [x(pts[j]), y(j)]), [hx, hy]], c.accent, 1.6);
  for (let j = 0; j < i; j++) dot(g, x(pts[j]), y(j), 2.6, c.panel, c.accent, 1.4);
  g.setLineDash([2, 3]); ln(g, hx, 32, hx, hy, c.faint); g.setLineDash([]);
  dot(g, hx, hy, 4, c.accent);
  rr(g, hx - 5, 22, 10, 12, 2, c.accent);
  cap(g, s, `head travelled ${round(d)} cylinders`);
});
const DISK = { cx: 108, cy: 90, R: 76, px: 214, py: 150, L: 104 };
const headAt = (r) => {
  const { cx, cy, px, py, L } = DISK, d = hypot(px - cx, py - cy), b = atan2(py - cy, px - cx);
  const q = b - Math.acos(cl((r * r + d * d - L * L) / (2 * r * d), -1, 1));
  return [cx + r * cos(q), cy + r * sin(q), q];
};

const media = group("Physical media", [
  ["Punched card, column by column", "Text becomes holes in the Hollerith code: a zone punch and a digit punch in each column.", pic(null, (g, t, s) => {
    const c = s.c, str = "DATA STORAGE BY NAME 1928", n = str.length, x0 = 15, y0 = 26, cw = 232 / n, rh = 11, at = (t % 9) * 5.5;
    path(g, [[18, 12], [252, 12], [252, 168], [8, 168], [8, 22]], c.faint, 1, c.raised, true);
    for (let i = 0; i < n; i++) {
      const on = i < at, x = x0 + (i + 0.5) * cw, h = HOLLERITH(str[i]);
      if (on) tx(g, s, str[i], x, y0, { z: 10.5 });
      for (let r = 0; r < 12; r++) {
        const y = y0 + 14 + r * rh, hit = on && h.includes(r);
        if (hit) rr(g, x - 2.2, y - 4, 4.4, 8, 0.8, c.ink); else if (r > 1) dot(g, x, y, 0.7, c.faint);
      }
      if (floor(at) === i) rr(g, x - cw / 2, y0 - 8, cw, 150, 2, null, s.p[1], 1.2);
    }
    cap(g, s, "rows 12, 11, 0 to 9 from top to bottom");
  })],
  ["Jacquard loom cards", "Each card is one row of the cloth: a hole lets a warp thread rise.", pic(null, (g, t, s) => {
    const c = s.c, N = 26, M = 22, q = 7.4, x0 = 34, y0 = 48, step = t * 2.4, row = floor(step), pat = (i, j) => { const a = abs((i % 13) - 6), b = abs((((j % 12) + 12) % 12) - 6); return (a + b) % 4 < 2 ? 1 : 0; };
    for (let k = -1; k < 3; k++) {
      const y = 13 + (k - (step - row)) * 15;
      if (y < -2 || y > 34) continue;
      g.globalAlpha = k === 0 ? 1 : 0.45;
      rr(g, x0 - 6, y, N * q + 12, 12, 2, c.raised, c.faint, 0.7);
      for (let i = 0; i < N; i++) if (pat(i, row + k)) dot(g, x0 + (i + 0.5) * q, y + 6, 2, c.ink);
    }
    g.globalAlpha = 1;
    const seen = min(row, M - 5), off = 0;
    g.save(); g.beginPath(); g.rect(0, y0, 260, 126); g.clip();
    for (let i = 0; i < N; i++) ln(g, x0 + (i + 0.5) * q, y0, x0 + (i + 0.5) * q, 172, c.line, 0.7);
    for (let j = 0; j <= seen; j++) for (let i = 0; i < N; i++) {
      const r = row - 1 - j;
      if (r < 0) continue;
      const y = y0 + off + (j + (step - row) - 0.5) * q;
      rr(g, x0 + i * q + 0.4, y, q - 0.8, q - 0.8, 1, pat(i, r) ? c.accent : s.tint(s.p[2], 0.35));
    }
    g.restore();
    cap(g, s, "one card, one row of weave");
  })],
  ["Paper tape in five bits", "A message runs through a tape reader in the ITA2 telegraph code, with small feed holes between tracks.", pic(null, (g, t, s) => {
    const c = s.c, str = "PAPER TAPE HOLDS FIVE BITS IN A ROW    ", q = 15, pos = t * 2.6, x0 = 150;
    rr(g, -200, 40, 700, 88, 0, c.raised, c.faint, 0.8);
    const f = floor(pos);
    for (let k = -14; k < 26; k++) {
      const i = f - k; if (i < 0) continue;
      const x = x0 + (k + pos - f - 1) * -q * -1 - 0, v = ITA2[str[i % str.length]];
      for (let b = 0; b < 5; b++) if ((v >> b) & 1) dot(g, x, 52 + (b + (b > 2 ? 1 : 0)) * 12.8, 4.2, c.panel, c.ink, 1);
      dot(g, x, 52 + 3 * 12.8, 1.7, c.ink);
      if (k >= 1 && k < 9) { g.globalAlpha = cl(1.1 - k * 0.1); tx(g, s, str[i % str.length], x, 146, { z: 13 }); g.globalAlpha = 1; }
    }
    rr(g, x0 - 8, 34, 16, 100, 3, null, s.p[1], 1.4);
    tx(g, s, "reader", x0, 24, { c: s.p[1] });
    cap(g, s, "32 patterns, so digits need a shift code");
  })],
  ["Quipu knots in base ten", "Knots on hanging cords store decimal digits by height, and the last cord holds the sum of the others.", pic(null, (g, t, s) => {
    const c = s.c, r = floor(t / 6), rnd = rng(r * 77 + 5), v = range(4, () => 101 + floor(rnd() * 140)), all = [...v, v.reduce((a, b) => a + b, 0)], tt = t % 6;
    g.beginPath(); g.moveTo(14, 24); g.quadraticCurveTo(130, 34, 246, 22); g.strokeStyle = c.ink; g.lineWidth = 3; g.stroke();
    all.forEach((n, i) => {
      const x = 38 + i * 46, sw = (yy) => x + sin(t * 1.1 + i * 0.8 + yy * 0.02) * yy * 0.02, col = i === 4 ? s.p[1] : s.p[[0, 3, 2, 5][i]];
      path(g, range(15, (j) => [sw(j * 9.2), 27 + j * 9.2]), col, 1.8);
      [100, 10, 1].forEach((p, k) => {
        const d = floor(n / p) % 10;
        for (let j = 0; j < d; j++) {
          const y = 18 + k * 39 + j * 4.1, on = ease((tt - i * 0.35 - k * 0.2 - j * 0.04) * 4);
          g.save(); g.translate(sw(y), 27 + y); g.scale(on, on);
          g.beginPath(); g.ellipse(0, 0, 4.2, 1.7, -0.25, 0, TAU); g.fillStyle = col; g.fill(); g.restore();
        }
      });
      tx(g, s, String(n), x, 169, { z: 11, c: i === 4 ? col : c.ink });
    });
    cap(g, s, "hundreds, tens, units from the top");
  })],
  ["Williams tube refresh", "Bits are charge spots on a CRT face that leak away, so the beam must visit and rewrite every spot.", pic(() => { const r = rng(4); return { b: range(144, () => r() < 0.5) }; }, (g, t, s, st) => {
    const c = s.c, cx = 130, cy = 90, step = t * 60, now = floor(step) % 144;
    dot(g, cx, cy, 80, c.raised, c.faint, 1.2);
    for (let i = 0; i < 144; i++) {
      const age = ((now - i + 144) % 144) / 144, x = cx + ((i % 12) - 5.5) * 9.6, y = cy + (floor(i / 12) - 5.5) * 9.6;
      const col = s.mix(c.accent, c.raised, age * 0.8);
      if (st.b[i]) rr(g, x - 3.6, y - 1.3, 7.2, 2.6, 1.3, col); else dot(g, x, y, 1.5, col);
      if (i === now) dot(g, x, y, 6, null, s.p[1], 1.4);
    }
    cap(g, s, "a dot is 0, a dash is 1, both fade in time");
  })],
  ["Mercury delay line loop", "Bits travel as sound pulses through mercury and are amplified and sent in again, so memory is a loop.", pic(null, (g, t, s) => {
    const c = s.c, word = bits(0b1011001110100101, 16), per = 5;
    rr(g, 26, 92, 208, 40, 6, s.tint(s.p[3], 0.1), c.faint, 1.2);
    rr(g, 16, 88, 10, 48, 2, c.ink); rr(g, 234, 88, 10, 48, 2, c.ink);
    path(g, [[239, 88], [239, 40], [165, 40]], c.faint, 1.2); path(g, [[95, 40], [21, 40], [21, 88]], c.faint, 1.2);
    rr(g, 95, 26, 70, 28, 4, c.panel, c.ink); tx(g, s, "amplify", 130, 40);
    for (let i = 0; i < 16; i++) {
      const u = ((t / per + i / 16) % 1) * 1.25;
      if (!word[i]) { if (u < 1) dot(g, 28 + u * 204, 112, 1, c.faint); continue; }
      if (u < 1) { const x = 28 + u * 204; for (let k = 0; k < 3; k++) { g.globalAlpha = 1 - k * 0.32; g.beginPath(); g.arc(x - 14 - k * 3, 112, 16, -0.75, 0.75); g.strokeStyle = c.accent; g.lineWidth = 1.6; g.stroke(); } g.globalAlpha = 1; }
      else { const v = (u - 1) / 0.25, L = 48 + 218 + 48, d = v * L; const [x, y] = d < 48 ? [239, 88 - d] : d < 266 ? [239 - (d - 48), 40] : [21, 40 + d - 266]; if (x < 95 || x > 165) dot(g, x, y, 2.6, s.p[1]); }
    }
    const k = floor((t / per) * 16) % 16; // the bit at the far end now
    tx(g, s, "speaker", 22, 148, { al: "left", c: c.muted }); tx(g, s, "microphone", 238, 148, { al: "right", c: c.muted });
    tx(g, s, range(16, (i) => word[(32 - k + i - 1) % 16]).join(""), 130, 72, { z: 11, c: c.accent });
    cap(g, s, "wait for your bit to come around");
  })],
  ["Magnetic drum with fixed heads", "Every track has its own head, so the only delay is the turn of the drum.", pic(() => { const r = rng(9); return { b: range(12, () => range(28, () => r() < 0.5)) }; }, (g, t, s, st) => {
    const c = s.c, x0 = 36, w = 188, cy = 96, R = 58, th = t * 0.8;
    rr(g, x0 - 6, cy - R, w + 12, R * 2, 8, c.raised, c.faint, 1);
    for (let a = 0; a < 28; a++) {
      const q = ((a / 28) * TAU + th) % TAU, z = sin(q); if (z < 0) continue;
      const y = cy - cos(q) * R, h = max(0.8, z * 9);
      for (let k = 0; k < 12; k++) if (st.b[k][a]) rr(g, x0 + (k + 0.18) * w / 12, y - h / 2, (w / 12) * 0.64, h, 1.5, s.mix(c.raised, c.accent, 0.25 + z * 0.75));
    }
    g.beginPath(); g.ellipse(x0 + w + 6, cy, 9, R, 0, 0, TAU); g.fillStyle = c.panel; g.fill(); g.strokeStyle = c.faint; g.stroke();
    ln(g, x0 + w + 6, cy, 254, cy, c.ink, 3);
    ln(g, x0 - 6, 20, x0 + w + 6, 20, c.ink, 3);
    const cur = ((-th / TAU) * 28 + 0.5 * 28 * 0 + 280000) % 28;
    for (let k = 0; k < 12; k++) {
      const x = x0 + (k + 0.5) * w / 12, on = st.b[k][floor(cur + 0.5 + 1) % 28];
      path(g, [[x - 5, 22], [x + 5, 22], [x, 35]], null, 1, on ? s.p[1] : c.faint, true);
    }
    cap(g, s, "twelve tracks, twelve heads, no seek");
  })],
  ["Core memory coincident current", "Two half currents meet at one core and flip it; the read destroys the bit, so it is written back.", pic(() => { const r = rng(21); return { b: range(64, () => (r() < 0.5 ? 1 : 0)), o: shuffled(range(64), r) }; }, (g, t, s, st) => {
    const c = s.c, q = 18.5, x0 = 65, y0 = 24, n = floor(t / 2.4), f = (t / 2.4) % 1, id = st.o[n % 64], X = id % 8, Y = floor(id / 8), sel = f > 0.12 && f < 0.8, read = f > 0.3 && f < 0.6;
    for (let i = 0; i < 8; i++) {
      const hx = sel && i === X, hy = sel && i === Y;
      ln(g, x0 + i * q, y0 - 10, x0 + i * q, y0 + 7 * q + 10, hx ? s.p[1] : c.line, hx ? 2 : 1);
      ln(g, x0 - 10, y0 + i * q, x0 + 7 * q + 10, y0 + i * q, hy ? s.p[1] : c.line, hy ? 2 : 1);
    }
    for (let i = 0; i < 64; i++) {
      const x = x0 + (i % 8) * q, y = y0 + floor(i / 8) * q, v = st.b[i] && !(i === id && read), up = (i + floor(i / 8)) % 2 ? 0.8 : -0.8;
      g.beginPath(); g.ellipse(x, y, 7, 3.6, up, 0, TAU); g.strokeStyle = v ? c.accent : c.faint; g.lineWidth = v ? 3 : 1.6; g.stroke();
    }
    if (sel) dot(g, x0 + X * q, y0 + Y * q, 11, null, s.p[1], 1.2);
    tx(g, s, "X " + X, 26, 60, { c: c.muted }); tx(g, s, "Y " + Y, 26, 76, { c: c.muted });
    if (f > 0.3) tx(g, s, String(st.b[id]), 26, 100, { z: 20, c: c.accent });
    cap(g, s, f < 0.3 ? "select one core" : f < 0.6 ? (st.b[id] ? "it flips: sense wire sees a 1" : "no flip: it was a 0") : "write the bit back");
  })],
  ["Core rope memory weave", "Read-only memory made by hand: a wire through a core is a 1, a wire around it is a 0.", pic(() => ({ w: [0b10110100, 0b01101001, 0b11100010, 0b00011101, 0b10101011, 0b01010110] }), (g, t, s, st) => {
    const c = s.c, n = floor(t / 1.5) % 6, x = (i) => 36 + i * 32, y = (j) => 26 + j * 18, on = (t / 1.5) % 1 < 0.85;
    for (let i = 0; i < 6; i++) { const a = i === n && on; for (let j = 0; j < 8; j++) { g.beginPath(); g.ellipse(x(i), y(j), 5, 6.4, 0, 0, TAU); g.strokeStyle = a ? s.p[1] : c.line; g.lineWidth = a ? 3 : 2.4; g.stroke(); } }
    for (let j = 0; j < 8; j++) {
      const bit = (i) => (st.w[i] >> (7 - j)) & 1, one = on && bit(n);
      g.beginPath(); g.moveTo(12, y(j));
      for (let i = 0; i < 6; i++) { const d = bit(i) ? 0 : 9; g.bezierCurveTo(x(i) - 8, y(j), x(i) - 8, y(j) - d, x(i), y(j) - d); g.bezierCurveTo(x(i) + 8, y(j) - d, x(i) + 8, y(j), x(i) + 16, y(j)); }
      g.lineTo(224, y(j)); g.strokeStyle = one ? c.accent : c.faint; g.lineWidth = one ? 1.8 : 0.9; g.stroke();
      tx(g, s, String(on ? bit(n) : 0), 238, y(j), { z: 12, c: one ? c.accent : c.faint });
    }
    cap(g, s, `pulse core ${n}: a whole word comes out`);
  })],
  ["Reel to reel tape", "The tape is a line, so reaching a far record means winding; the two spools always hold the same total area.", pic(() => ({ x: 0.1, goal: 0.8, v: 0, a: 0, b: 0, wait: 0, i: 0 }), (g, t, s, st, dt) => {
    const c = s.c, stops = [0.8, 0.25, 0.6, 0.12, 0.92, 0.4];
    if (st.wait > 0) st.wait -= dt; else { const d = st.goal - st.x; st.v += (cl(d * 1.6, -0.34, 0.34) - st.v) * min(1, dt * 5); st.x += st.v * dt; if (abs(d) < 0.004) { st.v = 0; st.wait = 0.9; st.goal = stops[++st.i % 6]; } }
    const r = (u) => sqrt(14 * 14 + u * (44 * 44 - 14 * 14)), ra = r(1 - st.x), rb = r(st.x);
    st.a -= (st.v * dt * 700) / ra; st.b -= (st.v * dt * 700) / rb;
    const reel = (x, R, a) => {
      dot(g, x, 62, 50, null, c.line, 1); dot(g, x, 62, R, s.tint(s.p[1], 0.5), s.p[1], 1); dot(g, x, 62, 12, c.panel, c.ink, 1.2);
      for (let k = 0; k < 3; k++) { const q = a + (k * TAU) / 3; ln(g, x + 4 * cos(q), 62 + 4 * sin(q), x + 11 * cos(q), 62 + 11 * sin(q), c.ink, 2); }
    };
    path(g, [[66 - ra, 62], [40, 140], [112, 140], [148, 140], [220, 140], [194 + rb, 62]], s.p[1], 1.4);
    reel(66, ra, st.a); reel(194, rb, st.b);
    dot(g, 40, 136, 5, c.panel, c.ink); dot(g, 220, 136, 5, c.panel, c.ink);
    rr(g, 116, 142, 28, 14, 2, st.wait > 0 ? c.accent : c.panel, c.ink);
    rr(g, 50, 167, 160, 3, 1.5, c.line); dot(g, 50 + st.goal * 160, 168.5, 3.4, c.panel, c.accent, 1.4); dot(g, 50 + st.x * 160, 168.5, 3.4, c.accent);
    cap(g, s, st.wait > 0 ? "read the record" : "wind to the record");
  })],
  ["Helical scan tape", "Heads on a tilted drum draw slanted tracks, so a slow tape gets a fast head speed.", pic(null, (g, t, s) => {
    const c = s.c, sp = 15, v = 1.5, pos = t * v, f = floor(pos), k = pos - f, top = 58, bot = 142, sl = 62, x0 = 86;
    g.fillStyle = c.raised; g.fillRect(-300, top - 8, 900, bot - top + 16); ln(g, -300, top - 8, 600, top - 8, c.faint); ln(g, -300, bot + 8, 600, bot + 8, c.faint);
    for (let i = 0; i < 40; i++) {
      const x = x0 - i * sp - k * sp + sp; if (f - i < 0) break;
      const u = i ? 1 : k, col = (f - i) % 2 ? s.p[3] : c.accent;
      ln(g, x, bot, x + sl * u, lerp(bot, top, u), col, 6);
      if (!i) { dot(g, x + sl * u, lerp(bot, top, u), 5, c.panel, s.p[1], 2); }
    }
    g.beginPath(); g.ellipse(x0 + 30, 100, 62, 74, 0.62, 0, TAU); g.strokeStyle = s.a(c.ink, 0.35); g.lineWidth = 1; g.setLineDash([3, 4]); g.stroke(); g.setLineDash([]);
    for (let q = 0; q < 2; q++) tx(g, s, q ? "head B" : "head A", 196, 18 + q * 13, { al: "left", c: f % 2 === q ? (q ? s.p[3] : c.accent) : c.faint });
    ln(g, 214, 164, 188, 164, c.muted, 1); path(g, [[192, 161], [188, 164], [192, 167]], c.muted); tx(g, s, "tape", 234, 164, { c: c.muted, al: "center" });
    cap(g, s, "each stroke is one track");
  })],
  ["Serpentine tape tracks", "The tape runs end to end many times and the head moves one track over at each turn.", pic(null, (g, t, s) => {
    const c = s.c, n = 9, u = min(n, (t % 14) * 0.78), y = (i) => 26 + i * 16;
    rr(g, 14, 14, 232, 146, 4, c.raised, c.faint, 0.8);
    for (let i = 0; i < n; i++) {
      ln(g, 28, y(i), 232, y(i), c.line, 6);
      const k = cl(u - i); if (!k) continue;
      const a = i % 2 ? 232 : 28, b = i % 2 ? 28 : 232;
      ln(g, a, y(i), lerp(a, b, k), y(i), i % 2 ? s.p[3] : c.accent, 6);
    }
    const i = min(n - 1, floor(u)), k = u - i, x = i % 2 ? lerp(232, 28, k) : lerp(28, 232, k);
    rr(g, x - 4, y(i) - 9, 8, 18, 2, c.panel, s.p[1], 1.6);
    cap(g, s, `wrap ${i + 1} of ${n}`);
  })],
  ["Hard disk seek and rotation", "Each read pays for the arm movement, then for the turn until the sector arrives, then for the transfer.", pic(() => ({ th: 0, r: 40, from: 40, q: null, ph: 0, u: 0, rnd: rng(3), log: [0, 0, 0] }), (g, t, s, st, dt) => {
    const c = s.c, { cx, cy, R, px, py } = DISK, W = 2.6;
    st.th += dt * W;
    if (!st.q) { st.q = { r: 26 + floor(st.rnd() * 5) * 11, a: st.rnd() * TAU }; st.from = st.r; st.ph = 0; st.u = 0; st.log = [0, 0, 0]; }
    st.log[st.ph] += dt;
    const D = 0.25 + abs(st.q.r - st.from) / 60;
    if (st.ph === 0) { st.u += dt / D; st.r = lerp(st.from, st.q.r, ease(st.u)); if (st.u >= 1) st.ph = 1; }
    const [hx, hy, ha] = headAt(st.r), rel = ((((ha - st.q.a - st.th) % TAU) + TAU) % TAU);
    if (st.ph === 1 && rel < 0.6 && rel > 0) st.ph = 2;
    if (st.ph === 2 && (rel > 0.6)) { st.ph = 3; st.u = 0; st.log[3] = 0; }
    if (st.ph === 3 && (st.u += dt) > 0.7) st.q = null;
    dot(g, cx, cy, R, c.raised, c.faint, 1);
    for (let i = 0; i < 5; i++) dot(g, cx, cy, 26 + i * 11, null, c.line, 0.8);
    for (let i = 0; i < 12; i++) { const a = st.th + (i * TAU) / 12; ln(g, cx + 16 * cos(a), cy + 16 * sin(a), cx + R * cos(a), cy + R * sin(a), c.line, 0.6); }
    dot(g, cx, cy, 12, c.panel, c.faint);
    if (st.q) { g.beginPath(); g.arc(cx, cy, st.q.r, st.q.a + st.th, st.q.a + st.th + 0.6); g.strokeStyle = st.ph === 3 ? c.accent : s.p[1]; g.lineWidth = 7; g.lineCap = "butt"; g.stroke(); g.lineCap = "round"; }
    path(g, [[px, py], [hx, hy]], c.ink, 3); dot(g, px, py, 8, c.panel, c.ink, 2); dot(g, hx, hy, 3.4, c.ink);
    ["seek", "rotate", "read"].forEach((n, i) => { tx(g, s, n, 208, 24 + i * 17, { al: "left", c: st.ph === i ? s.p[1] : c.muted }); rr(g, 208, 31 + i * 17, min(44, st.log[i] * 20), 2, 1, st.ph === i ? s.p[1] : c.faint); });
    cap(g, s, ["the arm moves to the track", "wait for the sector", "read as it passes", "done"][st.ph]);
  })],
  ["Zoned bit recording", "Outer tracks are longer, so they get more sectors, and the same turn reads more data there.", pic(null, (g, t, s) => {
    const c = s.c, Z = [[24, 8], [36, 12], [48, 16], [60, 20], [72, 24]], cx = 96, cy = 88, z = floor(t / 2.5) % 5, th = t * 0.9;
    Z.forEach(([r, n], i) => { for (let k = 0; k < n; k++) { const a = th + (k * TAU) / n; g.beginPath(); g.arc(cx, cy, r, a + 0.02, a + TAU / n - 0.04 * (40 / r)); g.strokeStyle = i === z ? (k % 2 ? c.accent : s.mix(c.accent, c.panel, 0.35)) : k % 2 ? c.line : c.raised; g.lineWidth = 9; g.lineCap = "butt"; g.stroke(); } });
    ln(g, cx + 14, cy, cx + 80, cy, c.ink, 1);
    Z.forEach(([, n], i) => { const y = 142 - i * 26; rr(g, 188, y, n * 1.7, 5, 1, i === z ? c.accent : c.line); tx(g, s, `${n} per turn`, 188, y - 7, { al: "left", c: i === z ? c.ink : c.faint }); });
    cap(g, s, "constant turn rate, more sectors outside");
  })],
  ["Sector interleave race", "With slow electronics, consecutive sectors miss the head each time; spacing them 3 apart reads the track in fewer turns.", pic(null, (g, t, s) => {
    const c = s.c, N = 17, lay = (k) => { const a = Array(N).fill(-1); let p = 0; for (let i = 0; i < N; i++) { while (a[p] >= 0) p = (p + 1) % N; a[p] = i; p = (p + k) % N; } return a; };
    const speed = 14, tt = min(t % 15, 13);
    [[1, 68], [3, 192]].forEach(([k, cx]) => {
      const a = lay(k), pos = tt * speed; let next = 0, free = 0, doneAt = 0;
      for (let q = 0; q < pos && next < N; q++) if (q >= free && a[q % N] === next && q + 1 <= pos) { next++; free = q + 3; doneAt = q + 1; }
      const rot = -(pos / N) * TAU - PI / 2;
      for (let i = 0; i < N; i++) {
        const q = rot + (i * TAU) / N, rd = a[i] < next;
        g.beginPath(); g.arc(cx, 86, 42, q + 0.02, q + TAU / N - 0.02); g.strokeStyle = rd ? c.accent : c.line; g.lineWidth = 15; g.lineCap = "butt"; g.stroke();
        tx(g, s, String(a[i]), cx + 42 * cos(q + PI / N), 86 + 42 * sin(q + PI / N), { z: 9.6, c: rd ? c.panel : c.muted });
      }
      path(g, [[cx - 4, 24], [cx + 4, 24], [cx, 33]], null, 1, s.p[1], true);
      tx(g, s, `${(next === N ? doneAt / N : pos / N).toFixed(1)}`, cx, 82, { z: 15 }); tx(g, s, "turns", cx, 96, { c: c.muted });
      tx(g, s, k === 1 ? "in a row" : "3 to 1", cx, 152, { z: 11 });
    });
    cap(g, s, "17 sectors, two sector times to process one");
  })],
  ["First come disk scheduling", "Serving requests in arrival order drags the head back and forth across the disk.", armPlot((q) => q)],
  ["Shortest seek first", "The head always takes the nearest waiting request, which is short but can starve the far ones.", armPlot((q, h) => { const l = [...q], o = []; while (l.length) { l.sort((a, b) => abs(a - h) - abs(b - h)); h = l.shift(); o.push(h); } return o; })],
  ["Elevator disk scheduling", "The head keeps one direction to the last request, then turns, like an elevator.", armPlot((q, h) => [...q.filter((v) => v >= h).sort((a, b) => a - b), ...q.filter((v) => v < h).sort((a, b) => b - a)])],
  ["Perpendicular recording", "Standing the magnetic domains up packs more bits into the same length than laying them flat.", pic(() => { const r = rng(5); return { b: range(60, () => r() < 0.5) }; }, (g, t, s, st) => {
    const c = s.c, u = t * 0.9;
    const arrow = (x, y, dx, dy, col) => { const q = atan2(dy, dx); ln(g, x - dx, y - dy, x + dx, y + dy, col, 1.2); path(g, [[x + dx - 4 * cos(q - 0.6), y + dy - 4 * sin(q - 0.6)], [x + dx, y + dy], [x + dx - 4 * cos(q + 0.6), y + dy - 4 * sin(q + 0.6)]], col, 1.2); };
    [[24, 44, 28], [11, 118, 42]].forEach(([w, y, h], k) => {
      g.save(); g.beginPath(); g.rect(16, y - 20, 228, h + 30); g.clip();
      for (let i = 0; i < 40; i++) {
        const x = 16 + i * w - (u * 24) % (w * 20), v = st.b[i % 20], col = v ? c.accent : s.p[1];
        rr(g, x + 0.5, y, w - 1, h, 1, s.tint(col, 0.2));
        if (k) arrow(x + w / 2, y + h / 2, 0, v ? -13 : 13, col); else arrow(x + w / 2, y + h / 2, v ? 8 : -8, 0, col);
      }
      g.restore();
      tx(g, s, k ? "standing up" : "lying flat", 16, y - 28, { al: "left" }); tx(g, s, `${floor(228 / w)} bits`, 244, y - 28, { al: "right", c: c.muted });
      path(g, k ? [[126, y - 14], [134, y - 14], [131, y - 2], [129, y - 2]] : [[118, y - 14], [142, y - 14], [134, y - 2], [126, y - 2]], c.ink, 1.2, c.panel, true);
    });
    cap(g, s, "same length of track");
  })],
  ["Shingled track rewrite", "Write heads are wider than read heads, so tracks overlap like shingles and one change rewrites the band after it.", film((F, s, c, p) => {
    const N = 7, ver = Array(N).fill(0);
    const show = (hd, bad, msg, d) => {
      for (let i = 0; i < N; i++) { const lost = bad === i; F.box("b" + i, 40, 22 + i * 17, 180, i === N - 1 || i === hd ? 28 : 17, { ...(lost ? { fill: s.tint(p[1], 0.35), stroke: p[1] } : ver[i] ? { fill: s.tint(c.accent, 0.35), stroke: c.accent } : { fill: c.raised, stroke: c.faint }), r: 1 }); F.text("t" + i, 26, 31 + i * 17, i); }
      if (hd >= 0) F.box("hd", 224, 22 + hd * 17, 16, 28, { ...F.on(p[1]), r: 2 });
      F.cut(d, msg);
    };
    show(-1, -1, "tracks overlap by design", 1.4);
    ver[2] = 1; show(2, 3, "writing track 2 also covers track 3", 1.8);
    for (let i = 3; i < N; i++) { ver[i] = 1; show(i, i + 1 < N ? i + 1 : -1, `so track ${i} is written again`, 0.9); }
    show(-1, -1, "one update, five track writes", 1.4);
  })],
  ["CD pits and lands", "The laser sees no ones and zeros in the pits: a change of height is a 1, no change is a 0.", pic(() => { const b = []; const r = rng(12); while (b.length < 90) { b.push(1); for (let k = 2 + floor(r() * 5); k > 0; k--) b.push(0); } let h = 0; return { b, lvl: b.map((v) => (h ^= v)) }; }, (g, t, s, { b, lvl }) => {
    const c = s.c, q = 13, n = b.length, pos = t * 4, f = floor(pos), k = pos - f, x0 = 130;
    const at = (i) => ((i % n) + n) % n;
    for (let i = -12; i < 13; i++) {
      const j = f + i, x = x0 + (i - k) * q; if (j < 0) continue;
      const v = lvl[at(j)], last = lvl[at(j - 1)], yb = v ? 66 : 54;
      g.fillStyle = c.raised; g.fillRect(x, yb, q + 0.5, 86 - yb);
      if (v) rr(g, x - (last ? 2 : 0), 22, q + (last ? 2 : 0), 9, 0, s.p[3]);
      path(g, j && v !== last ? [[x, last ? 66 : 54], [x, yb], [x + q, yb]] : [[x, yb], [x + q, yb]], c.ink, 1.2);
      if (i < 0) { const lo = v ? 120 : 106; path(g, j && v !== last ? [[x, last ? 120 : 106], [x, lo], [x + q, lo]] : [[x, lo], [x + q, lo]], c.accent, 1.4); tx(g, s, String(b[at(j)]), x + 1, 140, { z: 11, c: b[at(j)] ? s.p[1] : c.faint }); }
    }
    path(g, [[x0 - 7, 166], [x0 + 7, 166], [x0, lvl[at(f)] ? 66 : 54]], null, 1, s.a(s.p[1], 0.22), true);
    rr(g, x0 - 9, 158, 18, 9, 2, s.p[1]);
    tx(g, s, "from below", 12, 12, { al: "left", c: c.faint, z: 9.6 }); tx(g, s, "laser", x0 + 14, 163, { al: "left", c: c.muted });
    cap(g, s, "at least two zeros between ones");
  })],
  ["Disc at constant linear speed", "A CD player slows down as it reads outward, so the track passes the laser at the same speed.", pic(() => ({ a: 0 }), (g, t, s, st, dt) => {
    const c = s.c, cx = 100, cy = 88, u = (t % 10) / 10, r = lerp(25, 58, u), v = 1.3, rpm = (v / ((TAU * r) / 1000)) * 60, sc = 1.28;
    st.a += dt * (rpm / 60) * 1.2;
    dot(g, cx, cy, 60 * sc, c.raised, c.faint, 1);
    g.beginPath(); for (let i = 0; i <= 700; i++) { const q = i / 700, rr2 = lerp(25, 58, q) * sc, a = q * TAU * 14 + st.a; g[i ? "lineTo" : "moveTo"](cx + rr2 * cos(a), cy + rr2 * sin(a)); } g.strokeStyle = c.line; g.lineWidth = 1.2; g.stroke();
    dot(g, cx, cy, 23 * sc, c.panel, c.faint); dot(g, cx, cy, 7.5 * sc, c.panel, c.ink);
    ln(g, cx, cy, cx + 20 * sc * cos(st.a), cy + 20 * sc * sin(st.a), c.accent, 1.6);
    ln(g, cx, 170, cx + 60 * sc, 170, c.line, 2); rr(g, cx + r * sc - 5, 165, 10, 8, 2, s.p[1]); ln(g, cx + r * sc, 165, cx + r * sc, cy, s.a(s.p[1], 0.5), 1); dot(g, cx + r * sc, cy, 2.6, s.p[1]);
    tx(g, s, String(round(rpm / 5) * 5), 221, 70, { z: 22 }); tx(g, s, "rpm", 221, 88, { c: c.muted }); tx(g, s, "1.3 m/s", 221, 110, { c: c.accent });
    cap(g, s, "inner turns are fast, outer turns are slow");
  })],
  ["Floating gate electrons", "A high voltage pulls electrons through the oxide onto an insulated gate, and there they stay for years.", pic(() => { const r = rng(8); return { e: range(26, () => [r(), r(), r()]) }; }, (g, t, s, { e }) => {
    const c = s.c, T = 9, u = t % T, ph = u < 3 ? 0 : u < 5 ? 1 : u < 7.4 ? 2 : 3, x0 = 62, w = 136;
    const lay = (y, h, n, col, on) => { rr(g, x0, y, w, h, 2, on ? s.tint(col, 0.45) : c.raised, on ? col : c.faint); tx(g, s, n, x0 + w + 8, y + h / 2, { al: "left", c: c.muted, z: 9.6 }); };
    lay(24, 20, "control", s.p[1], ph === 0); lay(56, 24, "floating", c.accent, false);
    rr(g, 26, 100, 208, 48, 3, s.tint(s.p[3], 0.1), c.faint); rr(g, 26, 100, 40, 20, 2, s.tint(s.p[3], 0.4)); rr(g, 194, 100, 40, 20, 2, s.tint(s.p[3], 0.4));
    tx(g, s, "source", 46, 134, { c: c.muted, z: 9.6 }); tx(g, s, "drain", 214, 134, { c: c.muted, z: 9.6 });
    tx(g, s, ["+20 V", "0 V", "0 V", "read"][ph], 32, 34, { c: ph === 0 ? s.p[1] : c.muted }); if (ph === 2) tx(g, s, "+20 V", 130, 160, { c: s.p[1] });
    for (const [a, b, d] of e) {
      const x = x0 + 10 + a * (w - 20), up = 61 + b * 14, lo = 106 + b * 8;
      const k = ph === 0 ? ease((u - d * 2.2) * 1.4) : ph === 1 ? 1 : ph === 2 ? 1 - ease((u - 5 - d * 1.6) * 1.4) : 0;
      dot(g, x + sin(t * 3 + a * 40) * 0.7, lerp(lo, up, k), 2, c.accent);
    }
    if (ph === 3 || ph === 1) { const on = ph === 3; g.setLineDash([3, 3]); g.lineDashOffset = -t * 20; ln(g, 66, 102, 194, 102, on ? s.p[1] : s.a(c.faint, 0.4), 1.6); g.setLineDash([]); }
    cap(g, s, ["program: electrons tunnel up", "charge stays: the channel is closed, 0", "erase: electrons leave", "no charge: current flows, 1"][ph]);
  })],
  ["Bits per flash cell", "Each extra bit doubles the number of voltage levels that must fit in the same window.", pic(null, (g, t, s) => {
    const c = s.c, k = floor(t / 2.6) % 4, e = ease(((t / 2.6) % 1) * 3), n = 2 ** (k + 1), pn = k ? 2 ** k : 1, x0 = 16, w = 228;
    ln(g, x0, 140, x0 + w, 140, c.faint);
    for (let i = 0; i < n; i++) {
      const par = floor((i * pn) / n), mu = lerp((par + 0.5) / pn, (i + 0.5) / n, e) * w + x0, sg = lerp(k ? 0.13 / pn : 0.13, 0.14 / n, e) * w, top = 92;
      const code = ((i ^ (i >> 1)) ^ (n - 1)).toString(2).padStart(k + 1, "0"), col = s.p[[0, 3, 4, 1][k]];
      const pts = range(25, (j) => { const z = (j / 12 - 1) * 3; return [mu + z * sg, 140 - top * Math.exp((-z * z) / 2)]; });
      path(g, pts, col, 1.3, s.a(col, 0.15));
      if (k < 3) { g.globalAlpha = e; tx(g, s, code, mu, 151, { z: 10 }); g.globalAlpha = 1; }
    }
    for (let i = 1; i < n; i++) { g.setLineDash([2, 3]); ln(g, x0 + (i / n) * w, 60, x0 + (i / n) * w, 140, c.faint, 0.8); g.setLineDash([]); }
    tx(g, s, ["SLC", "MLC", "TLC", "QLC"][k], 16, 20, { al: "left", z: 14 }); tx(g, s, `${k + 1} bit${k ? "s" : ""}, ${n} levels`, 244, 20, { al: "right", c: c.muted });
    if (k === 3) tx(g, s, "1111 to 1000 in Gray code", 130, 152, { c: c.ink });
    cap(g, s, "cell voltage");
  })],
  ["Flash pages and block erase", "Pages can be written only once; to use them again the whole block has to be erased.", film((F, s, c, p) => {
    const B = 3, P = 8, st = range(B * P, () => 0), wh = {}; let ptr = 0, er = [0, 0, 0];
    const show = (msg, d = 0.75, hot = -1) => {
      for (let b = 0; b < B; b++) { F.box("B" + b, 14 + b * 80, 24, 72, 130, { fill: hot === b ? s.tint(p[1], 0.25) : c.raised, stroke: hot === b ? p[1] : c.faint }); F.text("e" + b, 50 + b * 80, 164, `erased ${er[b]}`, { tc: c.muted }); }
      st.forEach((v, i) => F.box("p" + i, 20 + floor(i / P) * 80 + (i % 2) * 31, 30 + floor((i % P) / 2) * 30, 29, 26, v === 0 ? { fill: c.panel, stroke: c.line } : v < 0 ? { fill: s.tint(c.faint, 0.35), stroke: c.line, t: "old", tc: c.faint } : { ...F.soft(c.accent, 0.3), t: "ABCDEF"[v - 1], z: 12 }));
      F.cut(d, msg);
    };
    const write = (id, msg) => { if (wh[id] !== undefined) st[wh[id]] = -1; st[ptr] = id; wh[id] = ptr++; show(msg); };
    show("empty pages", 0.8);
    for (let i = 1; i <= 6; i++) write(i, `write page ${"ABCDEF"[i - 1]}`);
    for (const i of [1, 3, 1, 2, 4, 1, 3]) write(i, `update ${"ABCDEF"[i - 1]}: new page, old one is stale`);
    const live = range(8, (i) => i).filter((i) => st[i] > 0);
    for (const i of live) { const id = st[i]; write(id, "copy live pages out of block 0"); }
    for (let i = 0; i < 8; i++) st[i] = 0; er[0]++;
    show("erase the whole block", 1.2, 0); show("eight clean pages again", 1);
  })],
  ["Wear leveling counters", "Hot data wears out a few blocks quickly unless the controller keeps moving writes to the least worn block.", live((s) => {
    const r = rng(6), a = Array(48).fill(0), b = Array(48).fill(0), st = { a, b, n: 0 };
    st.run = (function* () { for (let i = 0; i < 2400; i++) { const l = floor(r() ** 3.2 * 48); a[l]++; let m = 0; for (let j = 1; j < 48; j++) if (b[j] < b[m]) m = j; b[m]++; st.n++; if (i % 8 === 0) yield; } })();
    return st;
  }, (g, s, q) => {
    const c = s.c;
    [[q.a, 14, "fixed place"], [q.b, 136, "wear leveling"]].forEach(([a, x, n]) => {
      a.forEach((v, i) => { const k = cl(v / 160), dead = v > 160; rr(g, x + (i % 8) * 14, 34 + floor(i / 8) * 21, 12, 18, 1.5, dead ? s.p[1] : s.mix(c.raised, c.accent, k), dead ? s.p[1] : c.line, 0.7); if (dead) { const X = x + (i % 8) * 14; ln(g, X + 3, 39 + floor(i / 8) * 21, X + 9, 47 + floor(i / 8) * 21, c.panel, 1.2); } });
      tx(g, s, n, x, 20, { al: "left" }); tx(g, s, `max ${max(...a)}`, x + 110, 168, { al: "right", c: c.muted });
    });
    cap(g, s, `${q.n} erases, limit 160 per block`);
  }, 9)],
  ["DRAM refresh sweep", "A bit is charge on a tiny capacitor that leaks, so rows are read and rewritten in turn.", pic(() => { const r = rng(31); return { b: range(12 * 16, () => r() < 0.55), k: range(12 * 16, () => 0.5 + r() * 0.7) }; }, (g, t, s, st) => {
    const c = s.c, R = 12, row = (t * 5) % R, now = floor(row), q = 13;
    for (let i = 0; i < R * 16; i++) {
      const y = floor(i / 16), age = (row - y + R) % R, lv = st.b[i] ? 1 - (age / R) * 0.62 * st.k[i] : 0, x = 26 + (i % 16) * q, yy = 16 + y * q;
      rr(g, x, yy, q - 3, q - 3, 1.5, c.panel, c.line, 0.8);
      const h = lv * (q - 3); if (h > 0) rr(g, x, yy + q - 3 - h, q - 3, h, 1, y === now ? s.p[1] : c.accent);
    }
    rr(g, 23, 13 + now * q, 16 * q + 3, q + 3, 3, null, s.p[1], 1.3);
    cap(g, s, `refresh row ${now}`);
  })],
  ["DNA storage strand", "Two bits choose one of four bases, and the partner strand holds the complement.", pic(() => ({ b: [..."bits in DNA "].flatMap((ch) => bits(ch.charCodeAt(0), 8)) }), (g, t, s, { b }) => {
    const c = s.c, n = b.length / 2, col = [s.p[0], s.p[1], s.p[2], s.p[3]], L = "ACGT", sp = 11, off = t * 14, i0 = floor(off / sp), A = 34, cy = 84;
    const P = (i, q) => { const a = i * 0.52 + t * 0.5 + q; return [14 + i * sp - off, cy + sin(a) * A, cos(a)]; };
    for (const back of [true, false]) for (let i = i0 - 2; i < i0 + 27; i++) {
      const j = ((i % n) + n) % n, v = b[2 * j] * 2 + b[2 * j + 1], [x, y, z] = P(i, 0), [x2, y2] = P(i, PI);
      const mid = (y + y2) / 2;
      if (back) { ln(g, x, y, x, mid, s.a(col[v], 0.75), 3); ln(g, x2, y2, x2, mid, s.a(col[3 - v], 0.75), 3); }
      for (const q of [0, PI]) { const a = P(i, q), e = P(i + 1, q); if ((a[2] > 0) !== back) ln(g, a[0], a[1], e[0], e[1], back ? c.line : c.ink, back ? 2 : 2.4); }
      if (!back && i % 2 === 0 && i > i0 && i < i0 + 22) { tx(g, s, L[v], x, 140, { z: 12, c: col[v] }); tx(g, s, `${b[2 * j]}${b[2 * j + 1]}`, x, 157, { c: c.muted }); }
      void z;
    }
    cap(g, s, "00 A, 01 C, 10 G, 11 T");
  })],
  ["Magnetic bubble loops", "Small magnetic domains circulate in minor loops; the right ones are copied to a major loop and read.", pic(() => { const r = rng(17); return { b: range(7, () => range(16, () => r() < 0.55)) }; }, (g, t, s, { b }) => {
    const c = s.c, st = t * 4, k = floor(st), f = ease((st - k) * 1.6);
    const loop = (u) => { u = ((u % 16) + 16) % 16; return u < 7 ? [0, u * 14] : u < 8 ? [(u - 7) * 12, 98] : u < 15 ? [12, 98 - (u - 8) * 14] : [12 - (u - 15) * 12, 0]; };
    for (let l = 0; l < 7; l++) {
      const x = 30 + l * 30, y = 18;
      rr(g, x - 5, y - 5, 22, 108, 11, null, c.line, 1);
      for (let i = 0; i < 16; i++) { const p0 = loop(i + k + f); dot(g, x + p0[0], y + p0[1], b[l][i] ? 3.6 : 1, b[l][i] ? c.accent : c.faint); }
    }
    rr(g, 18, 140, 224, 22, 11, null, c.faint, 1.2);
    const phase = k % 16, src = (l) => b[l][(23 - (k - phase) - 0 + 160000) % 16];
    for (let l = 0; l < 7; l++) { const u = 30 + l * 30 + 6 - (phase + f) * 15; if (src(l)) { if (u > 24) dot(g, u, 140, 3.6, s.p[1]); else { const v = min(200, 24 - u); dot(g, 24 + v, 162, 3.6, s.p[1]); } } }
    rr(g, 28, 154, 14, 16, 2, null, s.p[1], 1.4); tx(g, s, "read", 48, 172, { al: "left", c: s.p[1], z: 9.6 });
    cap(g, s, "a rotating field moves every bubble one step");
  })],
  ["Record groove and stylus", "Sound is stored as the shape of a groove wall, and the needle turns the shape back into motion.", pic(null, (g, t, s) => {
    const c = s.c, f = (u) => sin(u * 0.9) * 0.5 + sin(u * 2.3 + 1) * 0.28 + sin(u * 5.1) * 0.16 * (0.5 + 0.5 * sin(u * 0.21)), v = 7, x0 = 92;
    for (let k = -1; k < 3; k++) { const y = 44 + k * 34; for (const w of [-7, 7]) path(g, range(90, (i) => [i * 3 - 4, y + w + f((i * 3 - x0) / 9 + t * v - k * 53) * 8]), k === 1 ? c.ink : c.faint, k === 1 ? 1.4 : 0.8); }
    const y = 78 + f(t * v) * 8; ln(g, x0, y, 226, 14, c.ink, 3); dot(g, x0, y, 5, s.p[1]); dot(g, 226, 14, 6, c.panel, c.ink, 2);
    path(g, range(120, (i) => [x0 - i, 154 + f(t * v - i / 9) * 13]).filter((q) => q[0] > 4), c.accent, 1.6); dot(g, x0, 154 + f(t * v) * 13, 3, c.accent);
    tx(g, s, "signal", x0 + 12, 154, { al: "left", c: c.accent });
    cap(g, s, "analog: the wave itself is the record");
  })],
  ["QR code in layers", "A real version 1 code: finder squares, timing lines, format bits, then data in a zigzag with a mask.", pic(() => qr("bits that last"), (g, t, s, { m, stage, order }) => {
    const c = s.c, q = 7, x0 = 24, y0 = 16, tt = t % 13, k = order.length, n = floor(cl((tt - 2.6) / 5.5) * k), mask = cl((tt - 8.6) / 1.4) * 42;
    rr(g, x0 - 6, y0 - 6, 21 * q + 12, 21 * q + 12, 3, "#ffffff", c.line);
    for (let r = 0; r < 21; r++) for (let cc = 0; cc < 21; cc++) { const d = stage[r][cc]; if (d && tt > (d - 1) * 0.8 && m[r][cc]) { g.fillStyle = tt > 10 ? "#1a1a17" : ["", "#1a1a17", "#b4532a", "#3d5a96"][d]; g.fillRect(x0 + cc * q, y0 + r * q, q + 0.2, q + 0.2); } }
    for (let i = 0; i < n; i++) { const [r, cc] = order[i], v = m[r][cc] - 2, f = r + cc < mask && (r + cc) % 2 === 0 ? 1 - v : v; if (f) { g.fillStyle = tt > 10 ? "#1a1a17" : i < 152 ? "#0f5c5c" : "#7d4470"; g.fillRect(x0 + cc * q, y0 + r * q, q + 0.2, q + 0.2); } }
    [["finder", "#1a1a17", 0], ["timing", s.p[1], 0.8], ["format", s.p[3], 1.6], ["data", s.p[0], 2.6], ["repair", s.p[4], 6.6], ["mask", c.muted, 8.6]].forEach(([w, col, a], i) => { if (tt > a) { rr(g, 192, 20 + i * 22, 8, 8, 1, i ? col : c.ink); tx(g, s, w, 206, 24.5 + i * 22, { al: "left" }); } });
    cap(g, s, tt > 10 ? "it reads: bits that last" : "21 by 21 modules");
  })],
  ["EAN barcode scan", "Bars of one to four units carry the digits, and the first digit hides in the pattern of the left half.", pic(() => ({ d: [4, 0, 0, 6, 3, 8, 1, 3, 3, 3, 9, 3, 1], b: ean([4, 0, 0, 6, 3, 8, 1, 3, 3, 3, 9, 3, 1]) }), (g, t, s, { d, b }) => {
    const c = s.c, q = 2.2, x0 = 28, u = cl((t % 7) / 5), x = x0 + u * 95 * q;
    for (let i = 0; i < 95; i++) if (b[i] === "1") { const guard = i < 3 || i > 91 || (i > 44 && i < 50); g.fillStyle = x0 + i * q < x ? c.accent : c.ink; g.fillRect(x0 + i * q, 18, q + 0.1, guard ? 82 : 74); }
    d.forEach((v, i) => { const X = i === 0 ? x0 - 9 : x0 + (i < 7 ? 3 + (i - 0.5) * 7 : 50 + (i - 6.5) * 7) * q; if (i === 0 ? u > 0.5 : x > X + 6) tx(g, s, String(v), X, 103, { z: 12 }); });
    ln(g, x, 12, x, 110, s.p[1], 1.4);
    g.beginPath(); for (let i = 0; i <= u * 95; i++) { const y = b[min(94, floor(i))] === "1" ? 150 : 128; g[i ? "lineTo" : "moveTo"](x0 + i * q, y); g.lineTo(x0 + min(u * 95, i + 1) * q, y); } g.strokeStyle = s.p[1]; g.lineWidth = 1; g.stroke();
    tx(g, s, "reflection", x0, 163, { al: "left", c: c.muted });
    cap(g, s, "the last digit checks the other twelve");
  })],
  ["Phase change memory pulses", "A short hot pulse melts the spot into glass, a longer warm pulse lets it grow back into a crystal.", pic(() => { const r = rng(2); return { a: range(81, () => [r() - 0.5, r() - 0.5]) }; }, (g, t, s, { a }) => {
    const c = s.c, T = 8, u = t % T, hot = u < 4, v = hot ? u : u - 4;
    const temp = hot ? (v > 0.8 && v < 1.5 ? 1 : v >= 1.5 ? Math.exp(-(v - 1.5) * 9) : cl((v - 0.6) * 5)) : v > 0.8 && v < 2.8 ? 0.55 * cl((v - 0.8) * 4) : v >= 2.8 ? 0.55 * Math.exp(-(v - 2.8) * 4) : 0;
    const dis = hot ? ease((v - 0.8) * 2) : 1 - ease((v - 1) / 1.8), jig = temp > 0.9 ? 2.4 : temp;
    a.forEach(([x, y], i) => { const X = 26 + (i % 9) * 12, Y = 26 + floor(i / 9) * 12; dot(g, X + x * 13 * dis + sin(t * 23 + i) * jig, Y + y * 13 * dis + cos(t * 19 + i * 2) * jig, 3, s.mix(c.accent, s.p[1], temp)); });
    ln(g, 150, 124, 246, 124, c.faint); ln(g, 150, 124, 150, 22, c.faint);
    [["melt", 34], ["crystal", 75]].forEach(([w, y]) => { g.setLineDash([2, 3]); ln(g, 150, y, 246, y, c.line); g.setLineDash([]); tx(g, s, w, 246, y - 7, { al: "right", c: c.faint, z: 9.6 }); });
    const f = (q) => (hot ? (q > 0.8 && q < 1.5 ? 1 : q >= 1.5 ? Math.exp(-(q - 1.5) * 9) : cl((q - 0.6) * 5)) : q > 0.8 && q < 2.8 ? 0.55 * cl((q - 0.8) * 4) : q >= 2.8 ? 0.55 * Math.exp(-(q - 2.8) * 4) : 0);
    path(g, range(60, (i) => [150 + (i / 59) * (v / 4) * 96, 124 - 96 * f((i / 59) * v)]), s.p[1], 1.6);
    tx(g, s, "heat over time", 198, 136, { c: c.muted, z: 9.6 });
    tx(g, s, dis > 0.5 ? "glass: high resistance, 0" : "crystal: low resistance, 1", 130, 160, { z: 10.5 });
    cap(g, s, hot ? "melt and cool quickly" : "warm and wait");
  })],
]);

// ---- memory and caches -------------------------------------------------------------------------
// One cache with `sets` x `ways` lines and LRU inside each set; block addresses come from a fixed trace.
const cacheFilm = (sets, ways, trace) => film((F, s, c, p) => {
  const L = range(sets, () => []), hit = [0, 0], sb = Math.log2(sets), W = ways === 1 ? 120 : 126 / ways;
  const show = (a, st, msg, d) => {
    const x0 = 118, h = 116 / sets;
    for (let i = 0; i < sets; i++) {
      F.text("s" + i, 105, 46 + (i + 0.5) * h, i.toString(2).padStart(sb, "0"), { tc: a >= 0 && a % sets === i ? p[1] : c.faint });
      for (let w = 0; w < ways; w++) F.box(`l${i}.${w}`, x0 + w * W, 47 + i * h, W - 3, h - 2, a >= 0 && a % sets === i ? { stroke: p[1] } : {});
      L[i].forEach((v, w) => F.box("v" + v, x0 + w * W + 2, 49 + i * h, W - 7, h - 6, { ...F.soft(v === a && st ? (st === 1 ? c.accent : p[1]) : c.faint, v === a ? 0.35 : 0.14), stroke: null, r: 2, t: "block " + v }));
    }
    if (a >= 0) {
      const b = a.toString(2).padStart(5, "0"), k = 5 - sb;
      F.box("tag", 14, 14, k * 14, 20, { ...F.soft(c.accent), t: b.slice(0, k), z: 12 }); F.box("idx", 14 + k * 14 + 3, 14, sb * 14, 20, { ...F.soft(p[1]), t: b.slice(k), z: 12 });
      F.text("tl", 100, 24, "tag, then set", { al: "left", tc: c.muted, f: "serif", z: 11 });
    }
    F.text("h", 14, 66, `hits`, { al: "left", tc: c.muted }); F.text("hn", 14, 82, hit[0], { al: "left", z: 17, tc: c.accent });
    F.text("m", 14, 110, `misses`, { al: "left", tc: c.muted }); F.text("mn", 14, 126, hit[1], { al: "left", z: 17, tc: p[1] });
    F.cut(d, msg);
  };
  show(-1, 0, "empty cache", 0.5);
  for (const a of trace) {
    const S = L[a % sets], i = S.indexOf(a);
    show(a, 0, `look up block ${a}`, 0.55);
    if (i >= 0) { hit[0]++; S.splice(i, 1); S.unshift(a); show(a, 1, "hit", 0.6); } else { hit[1]++; const out = S.length === ways ? S.pop() : null; S.unshift(a); show(a, 2, out === null ? "miss: load it" : `miss: block ${out} is evicted`, 0.8); }
  }
});
// A page trace and a policy that yields its lists after each access.
const TRACE = [..."ABCADEABCDEAABFA"];
const policyHead = (F, s, i, hit, n) => {
  TRACE.forEach((v, j) => F.text("q" + j, 14 + j * 13.4, 17, v, { z: 12, tc: j === i ? (hit ? s.c.accent : s.p[1]) : j < i ? s.c.faint : s.c.muted, b: j === i }));
  if (i >= 0) F.line("qm", 9 + i * 13.4, 27, 19 + i * 13.4, 27, { stroke: hit ? s.c.accent : s.p[1], lw: 2 });
  F.text("hits", 246, 17, `${n}`, { z: 14, al: "right", tc: s.c.accent });
};

const memory = group("Memory and caches", [
  ["Memory latency echoes", "A request travels to each level and back at its true relative delay, slowed about fifty million times.", pic(null, (g, t, s) => {
    const c = s.c, L = [["L1", 1], ["L2", 4], ["L3", 15], ["DRAM", 90]], x0 = 58, w = 150;
    L.forEach(([n, ns], i) => {
      const y = 32 + i * 34, u = (t * 18) / ns, k = u % 1, x = x0 + (k < 0.5 ? k * 2 : 2 - k * 2) * w;
      ln(g, x0, y, x0 + w, y, c.line, 1); dot(g, x0, y, 3, c.ink); rr(g, x0 + w - 3, y - 8, 6, 16, 1.5, s.p[[0, 3, 2, 1][i]]);
      if (ns > 2) dot(g, x, y, 4.4, s.p[[0, 3, 2, 1][i]]); else { ln(g, x0, y, x0 + w, y, s.a(s.p[0], 0.4), 5); dot(g, x, y, 4.4, s.p[0]); }
      tx(g, s, n, 46, y, { al: "right", z: 11 }); tx(g, s, `${floor(u)}`, 246, y, { al: "right", c: c.muted });
      tx(g, s, `${ns} ns`, x0 + w - 8, y - 11, { al: "right", c: c.faint, z: 9.6 });
    });
    cap(g, s, "answers so far, typical delays");
  })],
  ["Latency in human time", "If one nanosecond lasted one second, a disk seek would take almost four months.", film((F, s, c, p) => {
    const L = [["L1 cache", "1 ns", "1 second"], ["main memory", "100 ns", "1.7 minutes"], ["NVMe read", "100 us", "1.2 days"], ["disk seek", "10 ms", "3.8 months"], ["ocean round trip", "80 ms", "2.5 years"]];
    for (let n = 1; n <= L.length; n++) {
      L.slice(0, n).forEach(([a, b, d], i) => { const y = 26 + i * 31, on = i === n - 1; F.text("a" + i, 14, y, a, { al: "left", f: "serif", z: 13 }); F.text("b" + i, 160, y, b, { al: "right", tc: c.muted }); F.text("d" + i, 246, y, d, { al: "right", z: 11, tc: on ? p[1] : c.accent }); F.line("l" + i, 14, y + 15, 246, y + 15, { stroke: c.line }); });
      F.cut(1.4, "one nanosecond becomes one second");
    }
  })],
  ["Direct mapped cache", "Each block has exactly one place, so two hot blocks with the same index keep throwing each other out.", cacheFilm(4, 1, [1, 5, 1, 5, 2, 1, 2, 9, 2])],
  ["Two way set associative cache", "The same requests with two places in each set: the conflict between blocks 1 and 5 is gone.", cacheFilm(2, 2, [1, 5, 1, 5, 2, 1, 2, 9, 2])],
  ["LRU as a stack of pages", "Every use moves a page to the top; the page at the bottom is the one to drop.", film((F, s, c, p) => {
    const st = []; let h = 0;
    const show = (i, hit, out, msg, d) => { policyHead(F, s, i, hit, h); for (let k = 0; k < 4; k++) F.box("f" + k, 70, 40 + k * 32, 120, 28, { dash: 1, r: 4 }); st.forEach((v, k) => F.box("v" + v, 72, 42 + k * 32, 116, 24, { ...F.soft(k === 0 && i >= 0 ? (hit ? c.accent : p[1]) : c.faint, 0.2), r: 3, t: v, z: 13 })); if (out) F.box("v" + out, 200, 42 + 3 * 32, 46, 24, { t: out, tc: c.faint, z: 13, a: 0.6 }); F.text("mru", 60, 54, "newest", { al: "right", tc: c.muted }); F.text("lru", 60, 150, "oldest", { al: "right", tc: c.muted }); F.cut(d, msg); };
    show(-1, false, null, "requests in, four frames", 0.6);
    TRACE.forEach((v, i) => { const k = st.indexOf(v), hit = k >= 0; let out = null; if (hit) { st.splice(k, 1); h++; } else if (st.length === 4) out = st.pop(); st.unshift(v); show(i, hit, out, hit ? `${v} is here: move it to the top` : out ? `${v} is missing: drop ${out}` : `load ${v}`, 0.85); });
  })],
  ["CLOCK page replacement", "A hand sweeps the frames, clears reference bits, and evicts the first page that was not used since.", film((F, s, c, p) => {
    const N = 6, fr = Array(N).fill(null), ref = Array(N).fill(0); let hand = 0, turn = 0, h = 0;
    const show = (req, hit, msg, d, hot) => { const cx = 112, cy = 88; for (let i = 0; i < N; i++) { const a = (i / N) * TAU - PI / 2, x = cx + 51 * cos(a), y = cy + 51 * sin(a); F.dot("n" + i, x, y, 16, { ...(fr[i] ? F.soft(i === hot ? (hit ? c.accent : p[1]) : c.faint, 0.22) : {}), t: fr[i] || "", z: 13 }); if (fr[i]) F.text("r" + i, cx + 77 * cos(a), cy + 75 * sin(a), ref[i], { z: 12, tc: ref[i] ? c.accent : c.faint }); }
      const a = (turn / N) * TAU - PI / 2; F.line("hand", cx, cy, cx + 34 * cos(a), cy + 34 * sin(a), { ar: 1, stroke: c.ink, lw: 2 }); F.text("req", 226, 40, "request", { tc: c.muted }); F.text("rq", 226, 62, req, { z: 22, tc: hit ? c.accent : p[1] }); F.text("ht", 226, 124, "hits", { tc: c.muted }); F.text("hn", 226, 140, h, { z: 14 }); F.cut(d, msg); };
    for (const v of "ABCDEFAGBHCAB") {
      const k = fr.indexOf(v);
      if (k >= 0) { ref[k] = 1; h++; show(v, true, `${v} is here: set its bit`, 0.7, k); continue; }
      while (fr[hand] && ref[hand]) { ref[hand] = 0; hand = (hand + 1) % N; turn++; show(v, false, "bit 1: clear it and move on", 0.42); }
      const old = fr[hand]; fr[hand] = v; ref[hand] = 1; const at = hand; hand = (hand + 1) % N; turn++;
      show(v, false, old ? `bit 0: ${old} leaves, ${v} enters` : `${v} takes a free frame`, 0.75, at);
    }
  })],
  ["LFU with use counts", "Pages are ranked by how often they were used, so an old favorite can stay long after it is useful.", film((F, s, c, p) => {
    const m = new Map(); let h = 0, clk = 0;
    TRACE.concat().forEach((v, i) => {
      const hit = m.has(v); let out = null;
      if (hit) { m.get(v)[0]++; h++; } else { if (m.size === 4) { out = [...m].sort((a, b) => a[1][0] - b[1][0] || a[1][1] - b[1][1])[0][0]; m.delete(out); } m.set(v, [1, 0]); }
      m.get(v)[1] = ++clk;
      policyHead(F, s, i, hit, h);
      [..."ABCDEF"].forEach((k, j) => { const x = 28 + j * 36, q = m.get(k), n = q ? q[0] : 0; F.box("b" + k, x, 146 - n * 19, 24, n * 19 + 1, q ? { ...F.soft(k === v ? (hit ? c.accent : p[1]) : c.faint, 0.3), r: 2 } : { a: 0.3, stroke: c.line }); F.text("t" + k, x + 12, 157, k, { z: 13, tc: q ? c.ink : c.faint }); F.text("n" + k, x + 12, 138 - n * 19, n || "", { tc: c.muted }); });
      F.line("base", 20, 147, 240, 147); F.cut(0.9, hit ? `${v} was used again` : out ? `${out} has the lowest count: out` : `load ${v}`);
    });
  })],
  ["Optimal page replacement", "Belady's rule drops the page whose next use is farthest away; it needs the future, so it is only a yardstick.", film((F, s, c, p) => {
    const fr = []; let h = 0; const next = (v, i) => { const k = TRACE.indexOf(v, i + 1); return k < 0 ? 99 : k; };
    const show = (i, hit, bad, msg, d) => { policyHead(F, s, i, hit, h); fr.forEach((v, k) => { const n = next(v, i), x = 44 + k * 58, X = n > 20 ? 252 : 14 + n * 13.4; F.box("v" + v, x - 20, 118, 40, 34, { ...F.soft(v === TRACE[i] ? (hit ? c.accent : p[1]) : c.faint, 0.22), t: v, z: 14, a: v === bad ? 0.5 : 1 }); F.line("l" + v, x, 118, X, 30, { stroke: v === bad ? p[1] : c.faint, cv: -0.05, dash: [3, 3], ar: 1, lw: v === bad ? 1.6 : 0.9, a: n > 20 ? 0.45 : 1 }); }); F.cut(d, msg); };
    TRACE.forEach((v, i) => { const hit = fr.includes(v); if (hit) { h++; show(i, true, null, `${v}: hit`, 0.6); return; } if (fr.length === 4) { const bad = [...fr].sort((a, b) => next(b, i) - next(a, i))[0]; show(i, false, bad, `${bad} is needed last, or never`, 1); fr[fr.indexOf(bad)] = v; } else fr.push(v); show(i, false, null, `load ${v}`, 0.6); });
  })],
  ["ARC adaptive cache lists", "Two real lists, seen once and seen again, plus two ghost lists that tell the cache how to split its space.", film((F, s, c, p) => {
    const C = 4; let P = 0, h = 0, T1 = [], T2 = [], B1 = [], B2 = [];
    const show = (v, msg, d = 0.95) => { [["seen once", T1, 34, p[3], "g"], ["ghosts", B1, 68, c.faint], ["seen again", T2, 108, c.accent], ["ghosts", B2, 142, c.faint]].forEach(([n, l, y, col], r) => { F.text("n" + r, 12, y + 11, n, { al: "left", tc: c.muted, f: "serif", z: 11 }); for (let i = 0; i < C; i++) F.box(`s${r}.${i}`, 84 + i * 34, y, 30, 24, { a: 0.7 }); l.forEach((x, i) => F.box("v" + x, 85 + i * 34, y + 1, 28, 22, { ...(r % 2 ? { stroke: c.faint, tc: c.faint, fill: c.panel } : F.soft(col, x === v ? 0.45 : 0.18)), t: x, z: 12 })); });
      F.text("req", 238, 34, v, { z: 20, tc: p[1] }); F.text("pl", 238, 84, "target", { tc: c.muted, z: 9.6 }); F.text("pv", 238, 100, P, { z: 15 }); F.text("hl", 238, 138, "hits", { tc: c.muted, z: 9.6 }); F.text("hv", 238, 154, h, { z: 15, tc: c.accent }); F.cut(d, msg); };
    const replace = (x) => { if (T1.length && (T1.length > P || (B2.includes(x) && T1.length === P))) B1.unshift(T1.pop()); else B2.unshift(T2.pop()); };
    const rm = (l, x) => l.splice(l.indexOf(x), 1);
    for (const x of "ABACDEFCGAHBDAG") {
      let msg;
      if (T1.includes(x) || T2.includes(x)) { rm(T1.includes(x) ? T1 : T2, x); T2.unshift(x); h++; msg = `${x} hit: now in seen again`; }
      else if (B1.includes(x)) { P = min(C, P + max(1, floor(B2.length / B1.length))); replace(x); rm(B1, x); T2.unshift(x); msg = `${x} was a ghost: favor new pages`; }
      else if (B2.includes(x)) { P = max(0, P - max(1, floor(B1.length / B2.length))); replace(x); rm(B2, x); T2.unshift(x); msg = `${x} was a ghost: favor old friends`; }
      else {
        if (T1.length + B1.length === C) { if (T1.length < C) { B1.pop(); replace(x); } else T1.pop(); }
        else if (T1.length + T2.length + B1.length + B2.length >= C) { if (T1.length + T2.length + B1.length + B2.length === 2 * C) B2.pop(); replace(x); }
        T1.unshift(x); msg = `${x} is new`;
      }
      show(x, msg);
    }
  })],
  ["SIEVE eviction hand", "Hits only set a bit and nothing moves; a hand walks from old to new and removes the first unvisited page.", film((F, s, c, p) => {
    let q = [], vis = {}, hand = null, h = 0; const N = 6;
    const show = (v, hit, msg, d) => { q.forEach((x, i) => { const X = 18 + i * 38; F.box("v" + x, X, 78, 33, 33, { ...F.soft(x === v ? (hit ? c.accent : p[1]) : c.faint, 0.2), t: x, z: 14 }); F.dot("d" + x, X + 16.5, 121, 3.4, vis[x] ? { fill: c.accent, stroke: c.accent } : {}); }); F.text("a", 18, 140, "newest", { al: "left", tc: c.muted }); F.text("b", 241, 140, "oldest", { al: "right", tc: c.muted }); F.text("rq", 130, 24, `request ${v}`, { z: 13, tc: hit ? c.accent : p[1] }); const i = hand ? q.indexOf(hand) : q.length - 1; if (q.length) F.line("hand", 34.5 + i * 38, 50, 34.5 + i * 38, 73, { ar: 1, stroke: c.ink, lw: 2 }); F.text("h", 246, 24, h, { al: "right", tc: c.accent, z: 14 }); F.cut(d, msg); };
    for (const v of "ABCDAEFBGAHCBIA") {
      if (q.includes(v)) { vis[v] = 1; h++; show(v, true, "hit: only a bit is set", 0.7); continue; }
      if (q.length === N) { let i = hand ? q.indexOf(hand) : N - 1; while (vis[q[i]]) { vis[q[i]] = 0; i = i ? i - 1 : N - 1; hand = q[i]; show(v, false, "visited: clear the bit, step on", 0.5); } const out = q[i]; hand = i ? q[i - 1] : null; q.splice(i, 1); q.unshift(v); vis[v] = 0; show(v, false, `${out} leaves, ${v} joins at the front`, 0.9); } else { q.unshift(v); vis[v] = 0; show(v, false, `insert ${v}`, 0.6); }
    }
  }), { src: "https://cachemon.github.io/SIEVE-website/" }],
  ["Belady's anomaly", "With first in, first out, four frames can miss more often than three on the same requests.", film((F, s, c, p) => {
    const seq = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5], run = (n) => { const q = [], out = []; let f = 0; for (const v of seq) { const hit = q.includes(v); if (!hit) { f++; q.push(v); if (q.length > n) q.shift(); } out.push([[...q], hit, f]); } return out; }, A = run(3), B = run(4);
    for (let n = 0; n <= 12; n++) {
      seq.forEach((v, i) => F.text("q" + i, 30 + i * 16.5, 16, v, { z: 12, b: i === n - 1, tc: i < n ? c.ink : c.faint }));
      [[A, 28, 3], [B, 96, 4]].forEach(([R, y, m], r) => { for (let i = 0; i < n; i++) { R[i][0].forEach((v, k) => F.box(`${r}.${i}.${k}`, 22 + i * 16.5, y + (m - 1 - k) * 15, 15.5, 14, { r: 1.5, t: v, z: 10, stroke: null, fill: R[i][1] ? s.tint(c.accent, 0.2) : k === R[i][0].length - 1 ? s.tint(p[1], 0.35) : c.raised })); } F.text("n" + r, 239, y + 14, n ? R[n - 1][2] : 0, { z: 17, tc: p[1] }); F.text("w" + r, 239, y + 30, "misses", { z: 9.6, tc: c.muted }); });
      F.cut(n ? 0.55 : 0.4, n === 12 ? "9 misses with 3 frames, 10 with 4" : "three frames above, four below");
    }
  })],
  ["Row order against column order", "The same matrix in memory by rows: walking down the columns misses the cache on every step.", live((s) => {
    const N = 16, mk = () => ({ hot: new Map(), miss: 0, n: 0, seen: new Uint8Array(N * N), at: 0 }), A = mk(), B = mk(), st = { A, B, N };
    const touch = (m, r, cc) => { const l = r * 2 + floor(cc / 8); if (m.hot.has(l)) m.hot.delete(l); else { m.miss++; if (m.hot.size >= 6) m.hot.delete(m.hot.keys().next().value); } m.hot.set(l, 1); m.seen[r * N + cc] = 1; m.at = r * N + cc; m.n++; };
    st.run = (function* () { for (let i = 0; i < N * N; i++) { touch(A, floor(i / N), i % N); touch(B, i % N, floor(i / N)); yield; } })();
    return st;
  }, (g, s, { A, B, N }) => {
    const c = s.c, q = 6.9;
    [[A, 14, "by row"], [B, 136, "by column"]].forEach(([m, x0, n]) => {
      for (let i = 0; i < N * N; i++) { const r = floor(i / N), cc = i % N, l = r * 2 + floor(cc / 8); g.fillStyle = i === m.at ? s.p[1] : m.hot.has(l) ? c.accent : m.seen[i] ? s.tint(c.accent, 0.3) : c.raised; g.fillRect(x0 + cc * q, 32 + r * q, q - 1, q - 1); }
      tx(g, s, n, x0, 19, { al: "left" }); tx(g, s, `${m.miss} misses`, x0, 155, { al: "left", c: s.p[1], z: 11 });
    });
    cap(g, s, "dark: lines in cache, 8 values per line");
  }, 9)],
  ["Cache blocking in a transpose", "Working through small tiles keeps both matrices in the cache, so far fewer lines are loaded.", live((s) => {
    const N = 24, B = 4, mk = () => ({ hot: new Map(), miss: 0, seen: new Uint8Array(N * N), at: 0, id: 0 }), A = mk(), T = mk();
    const touch = (m, l) => { if (m.hot.has(l)) m.hot.delete(l); else { m.miss++; if (m.hot.size >= 10) m.hot.delete(m.hot.keys().next().value); } m.hot.set(l, 1); };
    const step = (m, i, j) => { touch(m, i * 6 + (j >> 2)); touch(m, 1000 + j * 6 + (i >> 2)); m.seen[i * N + j] = 1; m.at = i * N + j; };
    const order = []; for (let a = 0; a < N; a += B) for (let b = 0; b < N; b += B) for (let i = a; i < a + B; i++) for (let j = b; j < b + B; j++) order.push([i, j]);
    return { A, T, N, run: (function* () { for (let k = 0; k < N * N; k++) { step(A, floor(k / N), k % N); step(T, ...order[k]); if (k % 2) yield; } })() };
  }, (g, s, { A, T, N }) => {
    const c = s.c, q = 4.6;
    [[A, 14, "plain loops"], [T, 136, "4 by 4 tiles"]].forEach(([m, x0, n]) => {
      for (let i = 0; i < N * N; i++) { const r = floor(i / N), cc = i % N; g.fillStyle = m.hot.has(r * 6 + (cc >> 2)) ? c.accent : m.seen[i] ? s.tint(c.accent, 0.3) : c.raised; g.fillRect(x0 + cc * q, 32 + r * q, q - 0.6, q - 0.6); }
      dot(g, x0 + (m.at % N + 0.5) * q, 32 + (floor(m.at / N) + 0.5) * q, 3.4, s.p[1]);
      tx(g, s, n, x0, 19, { al: "left" }); tx(g, s, `${m.miss} loads`, x0, 155, { al: "left", c: s.p[1], z: 11 });
    });
    cap(g, s, "source matrix, ten cache lines in total");
  }, 9)],
  ["Four level page table walk", "A 48 bit virtual address is cut into four table indexes and an offset, and each table points to the next.", film((F, s, c, p) => {
    const col = [p[0], p[3], p[4], p[2]], idx = [3, 1, 4, 2], nm = ["9", "9", "9", "9", "12"], val = ["PML4", "PDPT", "PD", "PT"];
    for (let k = 0; k <= 5; k++) {
      let x = 14; nm.forEach((n, i) => { const w = i === 4 ? 56 : 42; F.box("a" + i, x, 14, w, 20, { ...(i < k ? F.soft(i === 4 ? p[1] : col[i], 0.3) : { fill: c.raised }), t: n + " bits", z: 9.6 }); x += w + 2; });
      for (let i = 0; i < 4; i++) {
        const X = 14 + i * 50, on = i < k; F.text("n" + i, X + 17, 53, val[i], { tc: on ? c.ink : c.faint, z: 9.6 });
        for (let r = 0; r < 6; r++) F.box(`t${i}.${r}`, X, 62 + r * 15, 34, 13, { r: 1.5, ...(on && r === idx[i] ? F.on(col[i]) : { fill: on ? c.raised : null }) });
        if (on) F.line("l" + i, X + 35, 68.5 + idx[i] * 15, X + 48, i === 3 ? 100 : 63, { ar: 1, stroke: col[i], a: k > i + 1 || i < 3 ? 1 : 0.9 });
      }
      F.box("pg", 214, 62, 34, 88, { ...(k > 3 ? F.soft(p[1], 0.1) : {}), r: 2 }); F.text("pn", 231, 53, "page", { z: 9.6, tc: k > 3 ? c.ink : c.faint });
      if (k > 4) F.box("byte", 216, 118, 30, 7, { ...F.on(p[1]), r: 1 });
      F.cut(1.1, ["a virtual address", "first index: top table", "second index: next table", "third index: next table", "last index: the page frame", "offset: the byte, after four reads"][k]);
    }
  })],
  ["Write through and write back", "Write through sends every store to memory; write back marks the line dirty and pays once on eviction.", film((F, s, c, p) => {
    let v = 0, w = [0, 0], mem = [0, 0], dirty = false;
    const show = (msg, fly, d = 0.8) => { ["write through", "write back"].forEach((n, k) => { const x = 18 + k * 122, cx = x + 51; F.text("n" + k, cx, 16, n, { f: "serif", z: 12 }); F.box("c" + k, x + 16, 32, 70, 34, { ...F.soft(k && dirty ? p[1] : c.accent, 0.2), t: v, z: 15 }); F.text("cl" + k, cx, 76, k && dirty ? "dirty" : "clean", { tc: k && dirty ? p[1] : c.muted }); F.box("m" + k, x, 122, 102, 26, { fill: c.raised, t: mem[k], z: 13 }); F.text("w" + k, cx, 162, `${w[k]} memory writes`, { tc: c.muted }); if (fly[k]) F.line("f" + k, cx, 86, cx, 119, { ar: 1, stroke: p[1], lw: 2 }); }); F.cut(d, msg); };
    show("cache above, memory below", [0, 0]);
    for (let i = 1; i <= 5; i++) { v = i * 7; w[0]++; mem[0] = v; dirty = true; show(`store ${v}`, [1, 0]); }
    w[1]++; mem[1] = v; show("the line is evicted", [0, 1], 1.2); dirty = false; show("five writes against one", [0, 0], 1);
  })],
  ["MESI cache coherence", "Each cache line is Modified, Exclusive, Shared or Invalid, and a write makes every other copy invalid.", film((F, s, c, p) => {
    const st = ["I", "I", "I"], val = [0, 0, 0]; let mem = 5; const col = { M: p[1], E: p[2], S: c.accent, I: c.faint }, nm = { M: "modified", E: "exclusive", S: "shared", I: "invalid" };
    const show = (msg, act, bus, d = 1.25) => { for (let i = 0; i < 3; i++) { const x = 16 + i * 80; F.text("c" + i, x + 34, 16, `core ${i}`, { tc: act === i ? c.ink : c.muted, b: act === i }); F.box("b" + i, x, 28, 68, 56, { ...F.soft(col[st[i]], st[i] === "I" ? 0.05 : 0.2), lw: act === i ? 2 : 1 }); F.text("s" + i, x + 20, 50, st[i], { z: 22, tc: col[st[i]] }); F.text("v" + i, x + 50, 50, st[i] === "I" ? "" : val[i], { z: 15 }); F.text("n" + i, x + 34, 73, nm[st[i]], { tc: c.muted, z: 9.6 }); F.line("u" + i, x + 34, 85, x + 34, 112, { stroke: bus && bus.includes(i) ? p[1] : c.line, lw: bus && bus.includes(i) ? 2 : 1 }); } F.line("bus", 16, 112, 244, 112, { stroke: bus ? p[1] : c.line, lw: 3 }); F.line("um", 130, 112, 130, 132, { stroke: bus && bus.includes(9) ? p[1] : c.line }); F.box("mem", 80, 132, 100, 28, { fill: c.raised, t: `memory ${mem}`, z: 11 }); F.cut(d, msg); };
    show("nobody has the line", -1);
    st[0] = "E"; val[0] = 5; show("core 0 reads: the only copy", 0, [0, 9]);
    st[0] = st[1] = "S"; val[1] = 5; show("core 1 reads: now it is shared", 1, [0, 1]);
    st[1] = "M"; st[0] = "I"; val[1] = 8; show("core 1 writes 8: others become invalid", 1, [0, 1]);
    val[1] = 9; show("core 1 writes 9: no bus needed", 1);
    st[1] = st[2] = "S"; val[2] = 9; mem = 9; show("core 2 reads: the dirty line is written back", 2, [1, 2, 9], 1.6);
    st[0] = "M"; val[0] = 3; st[1] = st[2] = "I"; show("core 0 writes 3: two copies die", 0, [0, 1, 2]);
  })],
  ["False sharing", "Two cores change different numbers in the same cache line, and the line still jumps between them.", film((F, s, c, p) => {
    let a = 0, b = 0, moves = 0, own = 0;
    const show = (msg, pad, d = 0.6) => {
      for (let i = 0; i < 2; i++) { F.dot("c" + i, 50 + i * 160, 34, 20, { t: `core ${i}`, z: 9.6, ...F.soft(i ? p[1] : p[3], 0.12) }); F.box("h" + i, 14 + i * 122, 66, 110, 40, { dash: 1, r: 4 }); }
      const ln2 = (k, x, y, va, vb) => { F.box(k, x, y, 100, 30, { fill: c.raised, stroke: c.ink, r: 3 }); if (va !== null) F.box(k + "a", x + 4, y + 4, 26, 22, { ...F.soft(p[3], 0.3), t: va, z: 11 }); if (vb !== null) F.box(k + "b", x + 34, y + 4, 26, 22, { ...F.soft(p[1], 0.3), t: vb, z: 11 }); };
      if (!pad) ln2("L", 19 + own * 122, 71, a, b); else { ln2("L", 19, 71, a, null); ln2("M", 141, 71, null, b); }
      F.text("m", 130, 134, moves, { z: 24, tc: moves ? p[1] : c.accent }); F.text("mt", 130, 154, "line transfers", { tc: c.muted }); F.cut(d, msg);
    };
    show("one line holds both counters", false, 1);
    for (let i = 0; i < 8; i++) { const w = i % 2; if (w !== own) moves++; own = w; if (w) b++; else a++; show(`core ${w} adds one`, false); }
    a = b = moves = 0; show("fix: give each counter its own line", true, 1.2);
    for (let i = 0; i < 8; i++) { if (i % 2) b++; else a++; show(`core ${i % 2} adds one`, true, 0.4); }
  })],
  ["Miss ratio curve from one pass", "The depth of each hit in one LRU stack tells the miss rate for every cache size at once.", live((s) => {
    const r = rng(44), stack = [], hist = Array(61).fill(0), st = { hist, n: 0, stack, last: 0 };
    const zipf = () => { const u = r(); return floor(80 ** u) - 1; };
    let scan = 0; st.run = (function* () { for (let i = 0; i < 4000; i++) { const x = i % 400 > 330 ? 100 + (scan++ % 38) : zipf(), k = stack.indexOf(x); if (k >= 0) stack.splice(k, 1); stack.unshift(x); if (k >= 0 && k < 60) hist[k]++; else hist[60]++; st.last = k; st.n++; if (i % 8 === 0) yield; } })();
    return st;
  }, (g, s, st) => {
    const c = s.c, x0 = 34, w = 210, y0 = 150, h = 122, m = max(...st.hist.slice(0, 60), 1);
    ln(g, x0, y0, x0 + w, y0, c.faint); ln(g, x0, y0, x0, y0 - h, c.faint);
    for (let i = 0; i < 60; i++) { const v = (st.hist[i] / m) * 60; rr(g, x0 + (i * w) / 60 + 0.5, y0 - v, w / 60 - 1, v, 0.5, i === st.last ? s.p[1] : c.line); }
    let left = st.n; path(g, [[x0, y0 - h], ...range(60, (i) => { left -= st.hist[i]; return [x0 + ((i + 1) * w) / 60, y0 - (left / st.n) * h]; })], c.accent, 2);
    tx(g, s, "1", 26, y0 - h, { c: c.muted }); tx(g, s, "0", 26, y0, { c: c.muted }); tx(g, s, "miss rate", x0 + 6, 18, { al: "left", c: c.accent }); tx(g, s, "cache size", x0 + w, 164, { al: "right", c: c.muted }); tx(g, s, `${st.n} requests`, x0 + w, 18, { al: "right", c: c.muted });
    cap(g, s, "bars: how deep the hits were");
  }, 7)],
  ["Buffer pool pins and dirty pages", "A database keeps disk pages in frames; pinned pages cannot leave and dirty ones are written before they go.", film((F, s, c, p) => {
    const fr = [], disk = range(10, () => 1); let clk = 0;
    const show = (msg, fly, d = 1) => { for (let i = 0; i < 4; i++) F.box("f" + i, 16 + i * 58, 26, 52, 56, { dash: 1, r: 4 }); fr.forEach((q, i) => { F.box("p" + q.id, 20 + i * 58, 30, 44, 34, { ...F.soft(q.d ? p[1] : c.accent, 0.2), t: "P" + q.id, z: 12 }); F.text("s" + i, 42 + i * 58, 73, q.pin ? `${q.pin} pin` : q.d ? "dirty" : "free", { z: 9.6, tc: q.pin ? c.ink : q.d ? p[1] : c.muted }); }); disk.forEach((v, i) => { const inn = fr.some((q) => q.id === i); F.box("d" + i, 16 + i * 23, 134, 20, 24, { r: 2, fill: c.raised, t: i, tc: inn ? c.faint : c.ink, z: 9.6 }); }); if (fly) { const a = 26 + fly[0] * 23, b = 42 + fly[1] * 58; if (fly[2]) F.line("w", b, 84, a, 132, { ar: 1, stroke: p[1], lw: 1.6 }); else F.line("r", a, 132, b, 84, { ar: 1, stroke: c.accent, lw: 1.6 }); } F.text("a", 16, 14, "memory", { al: "left", tc: c.muted }); F.text("b", 16, 170, "disk", { al: "left", tc: c.muted }); F.cut(d, msg); };
    const get = (id, w, hold) => { let i = fr.findIndex((q) => q.id === id); if (i < 0) { if (fr.length < 4) { i = fr.length; fr.push({}); } else { i = fr.reduce((b, q, k) => (!q.pin && (b < 0 || q.u < fr[b].u) ? k : b), -1); if (fr[i].d) { fr[i].d = false; show(`write dirty page ${fr[i].id} first`, [fr[i].id, i, 1]); } } fr[i] = { id, pin: 1, d: false, u: ++clk }; show(`read page ${id} from disk`, [id, i, 0]); } else { fr[i].pin++; fr[i].u = ++clk; show(`page ${id} is already in memory`); } if (w) fr[i].d = true; if (!hold) fr[i].pin--; if (w) show(`page ${id} changed`, null, 0.7); };
    get(3, 0, 1); get(7, 1); get(1, 0); get(4, 1); get(7, 0); get(9, 0); get(2, 0); get(5, 0);
  })],
]);

// ---- files and allocation ----------------------------------------------------------------------
const blockGrid = (F, s, st, o = {}) => { const n = o.n || 12, q = o.q || 19, x0 = o.x || 130 - (n * q) / 2, y0 = o.y || 34; st.forEach((v, i) => F.box("g" + i, x0 + (i % n) * q, y0 + floor(i / n) * q, q - 3, q - 3, { r: 2, z: 9.6, ...(v ? { fill: s.tint(v.c, v.k || 0.4), stroke: v.c, t: v.t === undefined ? "" : v.t } : {}) })); return (i) => [x0 + (i % n) * q + (q - 3) / 2, y0 + floor(i / n) * q + (q - 3) / 2]; };
const squarify = (list, x, y, w, h) => {
  const out = [], tot = list.reduce((a, b) => a + b.v, 0), k = (w * h) / tot; let rest = [...list].sort((a, b) => b.v - a.v);
  while (rest.length) {
    const side = min(w, h); let row = [], best = Infinity;
    while (rest.length) { const t = [...row, rest[0]], S = t.reduce((a, b) => a + b.v * k, 0), worst = max(...t.map((q) => { const l = (q.v * k) / (S / side), d = S / side; return max(l / d, d / l); })); if (worst > best) break; best = worst; row = t; rest = rest.slice(1); }
    const S = row.reduce((a, b) => a + b.v * k, 0), d = S / side; let o = 0;
    for (const q of row) { const l = (q.v * k) / d; out.push(w >= h ? { ...q, x, y: y + o, w: d, h: l } : { ...q, x: x + o, y, w: l, h: d }); o += l; }
    if (w >= h) { x += d; w -= d; } else { y += d; h -= d; }
  }
  return out;
};
const fitFilm = (pick, label) => film((F, s, c, p) => {
  const S = 100; let holes = [[0, 18], [26, 32], [66, 12], [84, 16]]; const used = [], old = [[18, 8], [58, 8], [78, 6]]; const X = (v) => 14 + v * 2.32;
  const show = (msg, req, look, d = 0.8) => { F.box("bg", 14, 74, 232, 40, { fill: c.panel, r: 3 }); old.forEach(([a, n], i) => F.box("o" + i, X(a), 74, n * 2.32, 40, { fill: c.raised, stroke: c.faint, r: 2 })); used.forEach(([a, n], i) => F.box("u" + i, X(a), 74, n * 2.32, 40, { ...F.soft(p[[0, 3, 4, 2, 1][i]], 0.35), t: n, z: 10, r: 2 })); holes.forEach(([a, n]) => F.text("h" + a, X(a + n / 2), 126, n, { tc: look === a ? p[1] : c.faint })); if (look !== undefined && look !== null) F.line("lk", X(look) + 3, 138, X(look) + 3, 118, { ar: 1, stroke: p[1], lw: 1.8 }); if (req) F.box("u" + used.length, X(50) - req * 1.16, 24, req * 2.32, 30, { ...F.on(p[[0, 3, 4, 2, 1][used.length]]), t: req, z: 11 }); F.cut(d, msg); };
  show("holes between used blocks", null, null, 1);
  for (const n of [10, 14, 15, 11, 12]) {
    show(`allocate ${n}`, n, null, 0.6);
    const [look, best] = pick(holes, n); for (const a of look) show(`allocate ${n}: ${label}`, n, a, 0.42);
    if (best < 0) { const free = holes.reduce((a, h) => a + h[1], 0); show(`no hole fits ${n}, though ${free} are free`, n, null, 1.6); break; }
    const h = holes[best]; used.push([h[0], n]); h[0] += n; h[1] -= n; holes = holes.filter((q) => q[1] > 0); show(`placed ${n}`, null, null, 0.7);
  }
});

const files = group("Files and allocation", [
  ["Inode direct and indirect blocks", "Small files use direct pointers; bigger files add a block full of pointers, then a tree of them.", film((F, s, c, p) => {
    let n = 0; const X = 14;
    const show = (msg, d) => { F.text("i", X + 27, 14, "inode", { f: "serif", z: 12 }); for (let i = 0; i < 6; i++) F.box("p" + i, X, 24 + i * 23, 54, 20, { ...(i < 4 ? (n > i ? F.soft(c.accent, 0.25) : {}) : i === 4 ? (n > 4 ? F.soft(p[2], 0.25) : {}) : n > 8 ? F.soft(p[1], 0.25) : {}), t: i < 4 ? "block" : i === 4 ? "single" : "double", z: 9.6 });
      const D = (i, x, y) => F.box("d" + i, x, y, 24, 14, { ...F.on(c.accent), t: i, z: 9.6, r: 2 });
      for (let i = 0; i < min(4, n); i++) { F.line("l" + i, 69, 34 + i * 23, 88, 34 + i * 23, { stroke: c.accent }); D(i, 90, 27 + i * 23); }
      if (n > 4) { F.box("s", 90, 118, 28, 20, { ...F.soft(p[2], 0.35), r: 2 }); F.line("ls", 69, 126, 89, 126, { stroke: p[2] }); for (let i = 4; i < min(8, n); i++) { F.line("l" + i, 119, 128, 140, 87 + (i - 4) * 16, { stroke: p[2] }); D(i, 142, 80 + (i - 4) * 16); } }
      if (n > 8) { F.box("w", 90, 146, 28, 20, { ...F.soft(p[1], 0.35), r: 2 }); F.line("lw", 69, 149, 89, 155, { stroke: p[1] }); for (let k = 0; k < 2; k++) if (n > 8 + k * 4) { F.box("w" + k, 184, 86 + k * 54 - 54 * (1 - k), 24, 20, { ...F.soft(p[2], 0.35), r: 2 }); const wy = 86 + k * 54 - 54 * (1 - k); F.line("x" + k, 119, 156, 183, wy + 10, { stroke: p[1], cv: 0.08 }); for (let i = 8 + k * 4; i < min(12 + k * 4, n); i++) { F.line("l" + i, 209, wy + 10, 220, wy - 17 + (i - 8 - k * 4) * 16 + 7, { stroke: p[2] }); D(i, 222, wy - 17 + (i - 8 - k * 4) * 16); } } }
      F.cut(d, msg); };
    show("an empty file", 0.6); for (n = 1; n <= 16; n++) show(n <= 4 ? "direct pointers" : n <= 8 ? "one more hop: a block of pointers" : "two more hops: pointers to pointers", n === 4 || n === 8 ? 1 : 0.5);
    n = 16; show("few hops for small files, room for big ones", 0.8);
  })],
  ["FAT cluster chain", "The table has one cell per cluster, and each cell names the next cluster of the same file.", film((F, s, c, p) => {
    const chain = [[2, 3, 7, 12, 13], [5, 6, 4, 15]], fat = Array(16).fill(null); chain.forEach((q) => q.forEach((v, i) => (fat[v] = q[i + 1] ?? "end")));
    const P = (i) => [16 + (i % 8) * 29, 36 + floor(i / 8) * 62];
    const show = (f, k, msg, d = 0.75) => { fat.forEach((v, i) => { const [x, y] = P(i), own = chain.findIndex((q) => q.includes(i)), on = own >= 0 && own === f && chain[own].indexOf(i) <= k; F.box("b" + i, x, y, 26, 26, { ...(on ? F.on(own ? p[1] : c.accent) : own >= 0 ? F.soft(own ? p[1] : c.accent, 0.12) : {}), t: v ?? "", z: v === "end" ? 9.6 : 12, r: 3 }); F.text("n" + i, x + 13, y + 35, i, { tc: c.faint, z: 9.6 }); }); if (f >= 0) for (let i = 0; i < k; i++) { const [x, y] = P(chain[f][i]), [a, b] = P(chain[f][i + 1]); F.line("l" + i, x + 13, y - 1, a + 13, b - 1, { stroke: f ? p[1] : c.accent, ar: 1, cv: a > x ? -0.4 : 0.35, lw: 1.4 }); } F.cut(d, msg); };
    show(-1, 0, "two files in one table", 1); chain.forEach((q, f) => q.forEach((v, k) => show(f, k, k === q.length - 1 ? "end of the file" : `cluster ${v}, then ${q[k + 1]}`, k === q.length - 1 ? 1.3 : 0.7)));
  })],
  ["Extents against block lists", "An extent says start and length, so a contiguous file needs one entry instead of one per block.", film((F, s, c, p) => {
    const runs = [[2, 9], [15, 5], [24, 8]], bl = runs.flatMap(([a, n]) => range(n, (i) => a + i));
    for (let k = 0; k <= bl.length; k++) { const st = range(36, () => null); bl.slice(0, k).forEach((b) => (st[b] = { c: c.accent })); blockGrid(F, s, st, { q: 19, y: 14 }); bl.slice(0, k).forEach((b, i) => F.box("p" + i, 16 + (i % 11) * 11.2, 96 + floor(i / 11) * 15, 10, 13, { fill: s.tint(p[1], 0.4), stroke: p[1], r: 1.5 })); runs.forEach(([a, n], i) => { const at = runs.slice(0, i).reduce((q, r) => q + r[1], 0); if (k > at) F.box("e" + i, 160, 92 + i * 22, 84, 18, { ...F.soft(c.accent, 0.2), t: `${a}, len ${min(n, k - at)}` }); }); F.text("x", 78, 154, `${k} pointers`, { tc: p[1] }); F.text("y", 202, 165, `${runs.filter((r, i) => k > runs.slice(0, i).reduce((q, u) => q + u[1], 0)).length} extents`, { tc: c.accent }); F.cut(0.28, "the same file described twice"); }
  })],
  ["Fragmentation and defragmentation", "Files that grow and shrink leave holes; moving blocks together makes every file one run again.", film((F, s, c, p) => {
    const r = rng(9), N = 60, st = Array(N).fill(null), cnt = {}, col = { A: p[0], B: p[1], C: p[3], D: p[2] };
    const show = (msg, d) => { const n = 12, q = 19, X = (i) => 17 + (i % n) * q, Y = (i) => 24 + floor(i / n) * q; for (let i = 0; i < N; i++) F.box("g" + i, X(i), Y(i), 16, 16, { r: 2 }); st.forEach((v, i) => v && F.box(v[0] + v[1], X(i), Y(i), 16, 16, { r: 2, ...F.soft(col[v[0]], 0.55), stroke: null })); let fr = 0; for (let i = 0; i < N; i++) if (st[i] && (!i || !st[i - 1] || st[i - 1][0] !== st[i][0])) fr++; F.text("f", 130, 148, `${fr} fragments`, { z: 13 }); F.cut(d, msg); };
    const add = (f, k) => { for (let i = 0; i < N && k; i++) if (!st[i]) { cnt[f] = (cnt[f] || 0) + 1; st[i] = [f, cnt[f]]; k--; } }, del = (f, k) => { const l = range(N).filter((i) => st[i] && st[i][0] === f); shuffled(l, r).slice(0, k).forEach((i) => (st[i] = null)); };
    show("empty disk", 0.3); for (const [f, k] of [["A", 12], ["B", 10], ["C", 12], ["D", 8], ["B", -6], ["A", 7], ["C", -7], ["D", 8], ["A", -6], ["B", 9]]) { if (k > 0) add(f, k); else del(f, -k); show(`file ${f} ${k > 0 ? "grows" : "shrinks"}`, 0.75); }
    show("fragmented", 0.8); const goal = st.filter(Boolean).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] - b[1]));
    for (let i = 0; i < goal.length; i++) { const j = st.indexOf(goal[i]); if (j !== i) { [st[i], st[j]] = [st[j], st[i]]; if (i % 3 === 0) show("move blocks into place", 0.22); } } show("each file is one run", 0.8);
  })],
  ["Journaling after a crash", "Changes go to a journal first; after a crash, complete records are replayed and torn ones are ignored.", film((F, s, c, p) => {
    let j = [], disk = ["a", "b", "c", "d"], dead = false;
    const show = (msg, d = 1.1) => { F.text("jl", 16, 18, "journal", { al: "left", f: "serif", z: 12 }); F.text("dl", 16, 104, "file system", { al: "left", f: "serif", z: 12 }); for (let i = 0; i < 6; i++) F.box("js" + i, 16 + i * 38.5, 30, 35, 40, { dash: 1 }); j.forEach((q, i) => F.box("j" + q.id, 16 + i * 38.5, 30, 35, 40, { ...F.soft(q.ok ? c.accent : q.t === "commit" ? c.accent : p[2], 0.25), t: q.t, z: 9.6 })); disk.forEach((v, i) => F.box("d" + i, 16 + i * 58, 116, 53, 36, { ...(v.length > 1 ? F.soft(c.accent, 0.25) : { fill: c.raised }), t: v, z: 13 })); if (dead) F.line("cr", 10, 90, 250, 90, { stroke: p[1], lw: 2, dash: [5, 4] }); F.cut(d, msg); };
    show("old state"); j.push({ id: 1, t: "b2" }); show("write the new block to the journal", 0.8); j.push({ id: 2, t: "c2" }); show("and the next one", 0.6); j.push({ id: 3, t: "commit", ok: 1 }); show("commit record: the change is durable"); j.push({ id: 4, t: "d2" }); show("a second change begins", 0.8); disk[1] = "b2"; show("checkpoint copies blocks into place", 0.9); dead = true; show("power fails", 1.5); dead = false; j = j.slice(0, 3); show("no commit for d2: drop it"); disk[1] = "b2"; disk[2] = "c2"; show("replay the committed change", 1.2); j = []; show("consistent again", 0.8);
  })],
  ["Copy on write tree", "Nothing is overwritten: a change copies the path to the root, and swapping the root commits it.", film((F, s, c, p) => {
    const X = (d, i) => 34 + ((i + 0.5) / 2 ** d) * 192, Y = [30, 76, 122];
    const nodes = {}; for (let d = 0; d < 3; d++) for (let i = 0; i < 2 ** d; i++) nodes[`${d}.${i}`] = { x: X(d, i), y: Y[d], k: [], v: d === 2 ? "abcd"[i] : "" }; for (let d = 0; d < 2; d++) for (let i = 0; i < 2 ** d; i++) nodes[`${d}.${i}`].k = [`${d + 1}.${2 * i}`, `${d + 1}.${2 * i + 1}`];
    let root = "0.0", fresh = new Set(); const reach = (r, S = new Set()) => { S.add(r); nodes[r].k.forEach((q) => reach(q, S)); return S; };
    const show = (msg, d = 1) => { const L = reach(root); for (const [k, n] of Object.entries(nodes)) { const on = L.has(k); n.k.forEach((q, i) => F.line(k + i, n.x, n.y, nodes[q].x, nodes[q].y, { stroke: fresh.has(k) ? p[1] : c.faint, a: on || fresh.has(k) ? 1 : 0.35 })); F.dot("n" + k, n.x, n.y, 12, { ...(fresh.has(k) ? F.soft(p[1], 0.3) : on ? F.soft(c.accent, 0.2) : { stroke: c.line }), t: n.v, z: 11, tc: on || fresh.has(k) ? c.ink : c.faint }); } const r = nodes[root]; F.line("root", r.x, 6, r.x, 17, { ar: 1, stroke: c.ink, lw: 1.8 }); F.cut(d, msg); };
    show("the live tree"); let old = root;
    const upd = (path2, v) => { fresh = new Set(); const ks = path2.map((k, i) => { const id = k + "'"; nodes[id] = { ...nodes[k], x: nodes[k].x + (i ? 15 : 30), y: nodes[k].y + 20, k: [...nodes[k].k] }; return id; }); void ks; for (let i = path2.length - 1; i >= 0; i--) { const id = path2[i] + "'"; if (i === path2.length - 1) nodes[id].v = v; else nodes[id].k = nodes[id].k.map((q) => (q === path2[i + 1] ? path2[i + 1] + "'" : q)); } const all = path2.map((k) => k + "'"); const hide = {}; all.forEach((k) => { hide[k] = nodes[k]; delete nodes[k]; }); for (let i = all.length - 1; i >= 0; i--) { nodes[all[i]] = hide[all[i]]; fresh.add(all[i]); show(["new root, still unused", "copy its parent", `write ${v} in a new block`][i]); } root = all[0]; show("switch the root: committed", 1.3); fresh = new Set(); };
    upd(["0.0", "1.0", "2.1"], "B"); show("the old tree is still a snapshot", 1.2); void old;
  })],
  ["Snapshots that share blocks", "A snapshot is only a list of references, so each one costs just the blocks that changed later.", film((F, s, c, p) => {
    const V = [], live = [0, 1, 2, 3, 4, 5]; let nid = 6;
    const show = (msg, d = 0.9) => { const rows = [...V, live], col = (b) => p[[0, 0, 0, 0, 0, 0, 1, 3, 4, 2, 5][b] ?? 1]; rows.forEach((r, i) => { const y = 20 + i * 34; F.text("n" + i, 14, y + 10, i === rows.length - 1 ? "live" : `snap ${i + 1}`, { al: "left", tc: i === rows.length - 1 ? c.ink : c.muted }); r.forEach((b, k) => { const own = rows.findIndex((q) => q[k] === b); F.box(`b${i}.${k}`, 62 + k * 31, y, 26, 21, own === i ? { ...F.soft(col(b), 0.45) } : { stroke: s.tint(col(b), 0.6), fill: null, dash: 1 }); if (own !== i) F.line(`l${i}.${k}`, 75 + k * 31, y, 75 + k * 31, 20 + (i - 1) * 34 + 21, { stroke: s.tint(col(b), 0.6) }); }); }); F.text("u", 246, 167, `${new Set(rows.flat()).size} blocks for ${rows.length * 6} references`, { al: "right", tc: c.muted }); F.cut(d, msg); };
    show("six blocks"); V.push([...live]); show("snapshot: copy references only"); live[2] = nid++; show("change one block"); live[4] = nid++; show("change another"); V.push([...live]); show("second snapshot"); live[2] = nid++; live[0] = nid++; show("two more changes"); V.push([...live]); live[5] = nid++; show("third snapshot, one change", 1.2);
  })],
  ["Buddy allocator", "Memory is halved until a block fits, and when both halves are free again they merge.", film((F, s, c, p) => {
    let bl = [{ a: 0, n: 64, u: null }]; const W = 232, X = (v) => 14 + (v / 64) * W, col = { A: p[0], B: p[1], C: p[3], D: p[2] };
    const show = (msg, d = 0.75) => { for (let k = 0; k < 4; k++) for (let i = 1; i < 2 ** k; i += 2) F.line(`t${k}.${i}`, X((64 / 2 ** k) * i), 116 + k * 12, X((64 / 2 ** k) * i), 124 + k * 12, { stroke: c.line }); bl.forEach((b) => { F.box("b" + b.a, X(b.a) + 1, 56, (b.n / 64) * W - 2, 44, { ...(b.u ? F.soft(col[b.u[0]], 0.35) : { fill: c.raised, stroke: c.faint }), t: b.u ? b.u[0] : b.n, z: b.u ? 14 : 10, tc: b.u ? c.ink : c.faint }); if (b.u) F.box("w" + b.a, X(b.a) + 1 + (b.u[1] / 64) * W, 58, ((b.n - b.u[1]) / 64) * W - 4, 40, { fill: s.tint(c.faint, 0.18), stroke: null, r: 0, a: 0.8 }); F.text("n" + b.a, X(b.a + b.n / 2), 112, b.u ? b.n : "", { tc: c.muted }); }); F.cut(d, msg); };
    show("one block of 64"); const get = (id, n) => { let need = 4; while (need < n) need *= 2; for (;;) { const f = bl.filter((b) => !b.u && b.n >= need).sort((a, b) => a.n - b.n || a.a - b.a)[0]; if (f.n === need) { f.u = [id, n]; show(`${id} needs ${n}: gets ${need}`, 0.95); return; } f.n /= 2; bl.push({ a: f.a + f.n, n: f.n, u: null }); show(`${id} needs ${n}: split ${f.n * 2}`, 0.6); } };
    const free = (id) => { let b = bl.find((q) => q.u && q.u[0] === id); b.u = null; show(`free ${id}`, 0.75); for (;;) { const m = bl.find((q) => q.a === (b.a ^ b.n) && q.n === b.n && !q.u); if (!m || b.n === 64) break; const lo = b.a < m.a ? b : m, hi = lo === b ? m : b; bl = bl.filter((q) => q !== hi); lo.n *= 2; b = lo; show("both halves free: merge", 0.65); } };
    get("A", 7); get("B", 14); get("C", 5); free("A"); get("D", 16); free("C"); free("B"); free("D");
  })],
  ["First fit allocation", "The allocator takes the first hole that is large enough, which is quick but chips the front holes.", fitFilm((h, n) => { const i = h.findIndex((q) => q[1] >= n); return [h.slice(0, i < 0 ? h.length : i + 1).map((q) => q[0]), i]; }, "first hole that fits")],
  ["Best fit allocation", "The allocator checks every hole and takes the tightest one, which leaves tiny scraps.", fitFilm((h, n) => { let b = -1; h.forEach((q, i) => { if (q[1] >= n && (b < 0 || q[1] < h[b][1])) b = i; }); return [h.map((q) => q[0]), b]; }, "check them all")],
  ["Slab allocator", "Each slab holds objects of one size, so a freed slot is reused at once and nothing fragments.", film((F, s, c, p) => {
    const K = [[16, 12, 9.2], [32, 6, 20.4], [64, 3, 42.8]], sl = K.map(([, n]) => [Array(n).fill(0), null]), r = rng(14);
    const show = (msg, hot, d = 0.5) => { K.forEach(([z, n, w], k) => { F.text("k" + k, 12, 30 + k * 50, `${z} B`, { al: "left", tc: c.muted }); sl[k].forEach((a, q) => a && (F.box(`s${k}.${q}`, 48 + q * 0, 14 + k * 50 + q * 21, 138 - 4, 19, { fill: c.raised, r: 2 }), a.forEach((v, i) => F.box(`o${k}.${q}.${i}`, 50 + i * (w + 2), 16 + k * 50 + q * 21, w, 15, { r: 1.5, ...(v ? { fill: s.tint(p[[0, 3, 1][k]], hot === `${k}.${q}.${i}` ? 0.9 : 0.5), stroke: null } : { fill: c.panel }) })))); const u = sl[k].flat().filter((v) => v === 1).length; F.text("u" + k, 246, 30 + k * 50, `${u} used`, { al: "right", tc: c.muted }); }); F.cut(d, msg); };
    show("one slab for each size", "", 0.7);
    for (let i = 0; i < 38; i++) { const k = [0, 0, 1, 2, 0, 1][floor(r() * 6)], free = r() < 0.34; const L = []; sl[k].forEach((a, q) => a && a.forEach((v, j) => { if (!!v === free) L.push([q, j]); })); if (free && L.length) { const [q, j] = L[floor(r() * L.length)]; sl[k][q][j] = 0; show(`free a ${K[k][0]} byte object`, "", 0.35); } else if (!free) { if (!L.length) { if (sl[k][1]) continue; sl[k][1] = Array(K[k][1]).fill(0); L.push([1, 0]); show("slab is full: add another", "", 0.6); } const [q, j] = L[0]; sl[k][q][j] = 1; show(`allocate ${K[k][0]} bytes`, `${k}.${q}.${j}`, 0.35); } }
  })],
  ["Path lookup through directories", "Opening a path reads an inode, then a directory, then the next inode, one name at a time.", film((F, s, c, p) => {
    const st = [["i", "inode 2", "root"], ["d", "/", ["etc  8", "home 12"], 1], ["i", "inode 12", "dir"], ["d", "home", ["ada  31", "alan 47"], 0], ["i", "inode 31", "dir"], ["d", "ada", ["a.txt 90", "notes 53"], 1], ["i", "inode 53", "file"]];
    const parts = ["/", "home", "/ada", "/notes"], P = [[14, 54], [80, 46], [14, 100], [80, 92], [160, 100], [160, 46], [160, 140]];
    P[4] = [178, 100]; const pos = [[14, 44, 52], [88, 44, 74], [186, 44, 60], [14, 98, 74], [108, 98, 60], [186, 98, 66], [100, 150, 64]];
    for (let k = 0; k < st.length; k++) { parts.forEach((q, i) => F.text("p" + i, [76, 95.5, 126.7, 165.6][i], 20, q, { z: 13, tc: i <= ceil(k / 2) ? c.accent : c.faint })); for (let i = 0; i <= k; i++) { const [x, y, w] = pos[i], q = st[i]; if (q[0] === "i") F.box("n" + i, x, y, w, 28, { ...F.soft(p[2], i === k ? 0.4 : 0.15), t: q[1], z: 9.6 }); else { F.box("n" + i, x, y, w, 36, { ...F.soft(c.accent, i === k ? 0.2 : 0.06) }); q[2].forEach((e, j) => F.text(`e${i}.${j}`, x + w / 2, y + 10 + j * 16, e, { z: 9.6, tc: j === q[3] ? p[1] : c.faint })); } if (i) { const [a, b, v] = pos[i - 1]; if (abs(b - y) < 5) F.line("l" + i, a + v + 1, y + 14, x - 2, y + 14, { ar: 1 }); else F.line("l" + i, a + v / 2, b + (st[i - 1][0] === "i" ? 29 : 37), x + w / 2, y - 2, { ar: 1 }); } } F.cut(1, k === 6 ? "seven reads before the first data block" : `read ${k + 1}: ${st[k][0] === "i" ? st[k][1] : "directory " + st[k][1]}`); }
  })],
  ["Hard links and link counts", "Several names can point to one inode, and the data goes away only when the count reaches zero.", film((F, s, c, p) => {
    const nm = []; let sym = false, alive = true; const Y = (i) => 40 + i * 40;
    const show = (msg, d = 1.1) => { nm.forEach((n, i) => { F.box("n" + n, 14, Y(i) - 13, 78, 26, { ...F.soft(p[3], 0.15), t: n }); F.line("l" + n, 93, Y(i), 135, 80, { ar: 1, stroke: p[3] }); }); if (sym) { F.box("sy", 14, 147, 78, 24, { dash: 1, stroke: c.faint, t: "alias", tc: c.muted }); F.text("sa", 100, 159, "-> a.txt", { al: "left", tc: nm.includes("a.txt") ? c.muted : p[1] }); } if (alive) { F.box("ino", 137, 60, 46, 40, { ...F.soft(p[2], 0.25), t: "" }); F.text("cn", 160, 75, nm.length, { z: 16 }); F.text("cl", 160, 91, "links", { z: 9.6, tc: c.muted }); for (let i = 0; i < 3; i++) { F.box("d" + i, 212, 44 + i * 26, 34, 20, F.on(c.accent)); F.line("dl" + i, 184, 80, 211, 54 + i * 26, { stroke: c.accent }); } } F.cut(d, msg); };
    nm.push("a.txt"); show("one name, one inode"); nm.push("b.txt"); show("ln a.txt b.txt"); nm.push("c.txt"); show("ln a.txt c.txt"); sym = true; show("a symbolic link only stores a path", 1.4); nm.shift(); show("rm a.txt: data stays, the alias breaks", 1.6); nm.shift(); show("rm b.txt"); nm.shift(); alive = false; show("count is zero: blocks are freed", 1.2);
  })],
  ["Sparse file holes", "A file can claim a huge size while only the written parts use disk blocks; holes read as zeros.", film((F, s, c, p) => {
    const w = [], disk = []; const show = (msg, r, d = 0.9) => { F.text("a", 16, 22, "file: 1 TB", { al: "left" }); for (let i = 0; i < 22; i++) F.box("f" + i, 16 + i * 10.4, 34, 9.4, 26, { r: 1, ...(w.includes(i) ? { fill: s.tint(p[w.indexOf(i) % 4], 0.6), stroke: null } : { fill: i === r ? s.tint(p[1], 0.3) : null }) }); F.text("b", 16, 157, `disk: ${disk.length * 4} KB`, { al: "left" }); for (let i = 0; i < 8; i++) F.box("e" + i, 16 + i * 29, 118, 26, 26, { dash: 1 }); disk.forEach((v, i) => { F.box("d" + v, 16 + i * 29, 118, 26, 26, { ...F.soft(p[i % 4], 0.6), stroke: null }); F.line("l" + v, 21 + v * 10.4, 61, 29 + i * 29, 116, { stroke: p[i % 4], a: 0.7 }); }); F.cut(d, msg); };
    show("set the size, write nothing", -1); for (const i of [3, 4, 15, 21, 9]) { w.push(i); disk.push(i); show("write a few bytes: one block is used", -1); } show("read a hole: zeros, no disk access", 12, 1.6);
  })],
  ["Block deduplication", "Blocks are named by their hash, so equal blocks from different files are stored once.", film((F, s, c, p) => {
    const fl = ["ABCAD", "BCAEB", "DABCA"], store = [], refs = {}; const hash = (ch) => { let h = 2166136261; for (const q of "block " + ch) h = Math.imul(h ^ q.charCodeAt(0), 16777619); return (h >>> 24).toString(16).padStart(2, "0"); }; const col = (ch) => p["ABCDE".indexOf(ch)]; let tot = 0;
    const show = (f, k, msg, d) => { fl.forEach((w, i) => [...w].forEach((ch, j) => F.box(`f${i}.${j}`, 16 + j * 24, 22 + i * 40, 21, 26, { ...F.soft(col(ch), i < f || (i === f && j <= k) ? 0.14 : 0.5), t: ch, z: 12, a: i < f || (i === f && j <= k) ? 0.6 : 1 }))); store.forEach((ch, i) => { const y = 18 + i * 28, on = f < 3 && fl[f][k] === ch; F.box("s" + ch, 196, y, 26, 22, { ...F.soft(col(ch), 0.6), t: ch, z: 12, lw: on ? 2 : 1 }); F.text("h" + ch, 190, y + 11, hash(ch), { al: "right", tc: c.muted }); F.text("r" + ch, 228, y + 11, `x${refs[ch]}`, { al: "left" }); if (on) F.line("go", 16 + k * 24 + 21, 35 + f * 40, 172, y + 11, { ar: 1, stroke: col(ch) }); }); F.text("t", 16, 154, `${tot} written, ${store.length} stored`, { al: "left", z: 11 }); F.cut(d, msg); };
    show(-1, 0, "three files", 0.7); fl.forEach((w, f) => [...w].forEach((ch, k) => { tot++; const n = !store.includes(ch); if (n) store.push(ch); refs[ch] = (refs[ch] || 0) + 1; show(f, k, n ? "new hash: store the block" : "known hash: add a reference", 0.7); })); show(3, 0, "15 blocks became 5", 0.6);
  })],
  ["Content defined chunking", "A rolling hash picks the cut points, so inserting a few bytes changes one chunk and not all the rest.", pic(() => {
    const r = rng(77), a = range(150, () => floor(r() * 256)), gear = range(256, () => floor(r() * 2 ** 31)), b = [...a.slice(0, 41), 9, 200, 77, 13, 88, ...a.slice(41)];
    const cut = (d) => { const o = [0]; let h = 0; d.forEach((v, i) => { h = ((h << 1) + gear[v]) | 0; if (((h >>> 8) & 15) === 0 && i - o[o.length - 1] > 5) o.push(i + 1); }); o.push(d.length); return o; };
    const ch = (d) => { const o = cut(d); return range(o.length - 1, (i) => ({ a: o[i], b: o[i + 1], k: d.slice(o[i], o[i + 1]).join() })); }, fx = (d) => range(ceil(d.length / 14), (i) => ({ a: i * 14, b: min(d.length, i * 14 + 14), k: d.slice(i * 14, i * 14 + 14).join() }));
    return { A: ch(a), B: ch(b), C: fx(a), D: fx(b) };
  }, (g, t, s, { A, B, C, D }) => {
    const c = s.c, T = 8, u = t % T, k = 228 / 156, e = ease((u - 1.8) * 1.2), scan = cl((u - 3.2) / 2.6) * 156;
    const row = (L, y, ref) => L.forEach((q, i) => { const x = 16 + q.a * k, w = (q.b - q.a) * k - 1.4, ok = !ref || ref.some((z) => z.k === q.k), seen = ref && q.b <= scan + 1; rr(g, x, y, w, 20, 2, seen ? (ok ? s.tint(c.accent, 0.45) : s.p[1]) : c.raised, seen ? null : c.faint, 0.7); void i; });
    tx(g, s, "fixed blocks", 16, 16, { al: "left" }); row(C, 26); if (e > 0) { g.globalAlpha = e; row(D, 50, C); g.globalAlpha = 1; }
    tx(g, s, "cut by content", 16, 94, { al: "left" }); row(A, 104); if (e > 0) { g.globalAlpha = e; row(B, 128, A); g.globalAlpha = 1; path(g, [[16 + 43 * k - 4, 84], [16 + 43 * k + 4, 84], [16 + 43 * k, 76]], null, 1, s.p[1], true); }
    if (u > 5.8) { tx(g, s, `${D.filter((q) => !C.some((z) => z.k === q.k)).length} new blocks`, 244, 16, { al: "right", c: s.p[1] }); tx(g, s, `${B.filter((q) => !A.some((z) => z.k === q.k)).length} new`, 244, 94, { al: "right", c: s.p[1] }); }
    cap(g, s, u < 1.8 ? "one file, two ways to cut it" : u < 3.2 ? "insert five bytes" : "green blocks are already stored");
  })],
  ["Merkle tree finds a bad block", "Each parent hashes its children, so one wrong block is found by checking a single path.", film((F, s, c, p) => {
    const H = (x) => { let h = 2166136261; for (const q of x) h = Math.imul(h ^ q.charCodeAt(0), 16777619); h ^= h >>> 13; return (h >>> 0).toString(16).slice(-3).padStart(3, "0"); }, D = "abcdefgh", tree = (d) => { const l = [[...d].map((q) => H("leaf" + q))]; while (l[0].length > 1) l.unshift(range(l[0].length / 2, (i) => H(l[0][2 * i] + l[0][2 * i + 1]))); return l; }, G = tree(D), B = tree("abcdeXgh");
    const show = (lv, bad, msg, d = 1) => { for (let q = 0; q < 4; q++) for (let i = 0; i < 2 ** q; i++) { const x = 14 + ((i + 0.5) / 2 ** q) * 232, y = 24 + q * 36, T2 = bad ? B : G, chk = bad && q <= lv && (q === 0 || floor(5 / 2 ** (4 - q)) === floor(i / 2)), wrong = chk && B[q][i] !== G[q][i]; if (q < 3) for (const z of [0, 1]) F.line(`l${q}.${i}.${z}`, x, y + 10, 14 + ((2 * i + z + 0.5) / 2 ** (q + 1)) * 232, y + 27, { stroke: c.line }); F.box(`n${q}.${i}`, x - 13, y - 10, 26, 20, { ...(chk ? F.soft(wrong ? p[1] : c.accent, 0.35) : { fill: c.panel }), t: T2[q][i] }); } [...D].forEach((ch, i) => F.box("d" + i, 18.5 + i * 29, 150, 20, 18, { r: 2, ...(bad && i === 5 ? F.soft(p[1], lv > 2 ? 0.7 : 0.15) : { fill: c.raised }), t: bad && i === 5 ? "x" : ch, z: 11 })); F.cut(d, msg); };
    show(-1, false, "hashes of hashes"); show(-1, true, "one block changes silently", 1.2); show(0, true, "the root differs from the good root"); show(1, true, "right half differs"); show(2, true, "then its left half"); show(3, true, "block f, after 7 compared hashes", 1.2);
  })],
  ["Git objects for two commits", "A commit points to a tree and a tree points to blobs; an unchanged file is shared by both commits.", film((F, s, c, p) => {
    const n = { c1: [40, 30, "commit", p[1]], t1: [40, 84, "tree", p[2]], a: [40, 140, "a.txt", c.accent], b: [104, 140, "b.txt", c.accent], c2: [150, 30, "commit", p[1]], t2: [150, 84, "tree", p[2]], b2: [168, 140, "b.txt v2", c.accent], h: [222, 30, "main", c.ink] };
    const E = [["c1", "t1"], ["t1", "a"], ["t1", "b"], ["c2", "t2"], ["c2", "c1"], ["t2", "a"], ["t2", "b2"]], show = (ks, msg, d = 1.1, at = 40) => { E.forEach(([a, b]) => { if (ks.includes(a) && ks.includes(b)) { const [x, y] = n[a], [u, v] = n[b], q = hypot(u - x, v - y), r = y === v ? 26 : 13; F.line(a + b, x + ((u - x) / q) * r, y + ((v - y) / q) * r, u - ((u - x) / q) * (y === v ? 28 : 14), v - ((v - y) / q) * 14, { ar: 1, stroke: c.muted }); } }); ks.forEach((k) => { const [x, y, t, col] = n[k], w = k === "b2" ? 58 : 48; if (k !== "h") F.box(k, x - w / 2, y - 11, w, 22, { ...F.soft(col, 0.2), t, r: k[0] === "c" ? 11 : 3 }); }); if (ks.includes("h")) F.text("h", at, 10, "main", { b: 1 }); F.cut(d, msg); };
    show(["a"], "a blob for each file"); show(["a", "b"], "named by the hash of its content"); show(["a", "b", "t1"], "a tree lists names and blobs"); show(["a", "b", "t1", "c1", "h"], "a commit points to the tree"); show(["a", "b", "t1", "c1", "h", "b2"], "b.txt changes: a new blob"); show(["a", "b", "t1", "c1", "h", "b2", "t2"], "the new tree reuses a.txt"); show(["a", "b", "t1", "c1", "h", "b2", "t2", "c2"], "new commit, parent is the old one"); show(["a", "b", "t1", "c1", "h", "b2", "t2", "c2"], "the branch name moves", 1, 150);
  })],
  ["Log structured segment cleaning", "All writes append to a log, and a cleaner copies the live blocks out of old segments to free them.", film((F, s, c, p) => {
    const S = 6, K = 6, seg = range(S, () => []), wh = {}; let cur = 0; const r = rng(5); const used = new Set([0]);
    const show = (msg, hot, d = 0.45) => { seg.forEach((a, i) => { const x = 16 + (i % 3) * 78, y = 20 + floor(i / 3) * 70; F.box("S" + i, x, y, 72, 50, { fill: hot === i ? s.tint(p[1], 0.18) : c.raised, stroke: i === cur ? c.ink : hot === i ? p[1] : c.line }); a.forEach((q, j) => F.box("b" + q.u, x + 4 + (j % 3) * 22, y + 4 + floor(j / 3) * 22, 20, 20, { r: 2, ...(q.live ? F.soft(p[q.id % 6], 0.45) : { fill: null, stroke: c.line }), t: "ABCDEFGHIJ"[q.id], tc: q.live ? c.ink : c.faint })); }); F.text("w", 130, 167, `${seg.filter((a) => !a.length).length} free segments`, { tc: c.muted }); F.cut(d, msg); };
    let u = 0; const app = (id) => { if (seg[cur].length === K) { cur = range(S).find((i) => !seg[i].length); used.add(cur); } if (wh[id]) wh[id].live = false; const q = { u: u++, id, live: true }; wh[id] = q; seg[cur].push(q); };
    for (let i = 0; i < 24; i++) { app(i < 8 ? i : floor(r() ** 1.6 * 8)); show("append new versions to the log", -1, 0.3); }
    const vic = range(S).filter((i) => i !== cur && seg[i].length).sort((a, b) => seg[a].filter((q) => q.live).length - seg[b].filter((q) => q.live).length).slice(0, 2);
    for (const v of vic) { show("pick a segment with few live blocks", v, 1); for (const q of seg[v].filter((z) => z.live)) { app(q.id); show("copy a live block forward", v, 0.7); } seg[v] = []; show("the old segment is free", v, 0.8); }
  })],
  ["Disk usage treemap", "Folders become rectangles with area equal to their size, laid out to stay close to squares.", film((F, s, c, p) => {
    const L = [["video", 46], ["photos", 27], ["apps", 21], ["music", 13], ["mail", 8], ["code", 7], ["docs", 5], ["tmp", 3]].map(([n, v], i) => ({ n, v, i }));
    const show = (l, x, y, w, h, msg, d) => { squarify(l, x, y, w, h).forEach((q) => { const col = p[q.i % 6]; F.box("t" + q.n, q.x + 1, q.y + 1, q.w - 2, q.h - 2, { ...F.soft(col, 0.3), stroke: null, r: 2, t: q.w > q.n.length * 6 + 6 && q.h > 13 ? q.n : "" }); }); F.cut(d, msg); };
    show(L, 14, 12, 232, 156, "130 GB in eight folders", 2); show(L.map((q) => (q.n === "video" ? { ...q, v: 14 } : q)), 14, 12, 232, 156, "delete old videos", 1.8); show(L.map((q) => (q.n === "video" ? { ...q, v: 14 } : q.n === "code" ? { ...q, v: 38 } : q)), 14, 12, 232, 156, "build folders grow", 1.8); show(L.map((q) => (q.n === "photos" ? { ...q, v: 70 } : q)), 14, 12, 232, 156, "a camera import", 1.2);
  }), { src: "https://vanwijk.win.tue.nl/stm.pdf" }],
]);

// ---- index structures --------------------------------------------------------------------------
// Draws a tree of nodes { id, keys, ch } with leaves packed side by side; keys glide on their own.
function drawKeys(F, s, root, o = {}) {
  const kw = o.kw || 15, dy = o.dy || 44, y0 = o.y || 26, leaves = [], c = s.c;
  const walk = (n, d) => { n.d = d; n.ww = max(1, n.keys.length) * kw + 6; if (n.ch && n.ch.length) n.ch.forEach((q) => walk(q, d + 1)); else leaves.push(n); };
  walk(root, 0);
  const tot = leaves.reduce((a, n) => a + n.ww, 0), gap = min(12, (244 - tot) / max(1, leaves.length - 1)); let x = 130 - (tot + gap * (leaves.length - 1)) / 2;
  leaves.forEach((n) => { n.x = x + n.ww / 2; x += n.ww + gap; });
  const place = (n) => { if (n.ch && n.ch.length) { n.ch.forEach(place); n.x = (n.ch[0].x + n.ch[n.ch.length - 1].x) / 2; } n.y = y0 + n.d * dy; };
  place(root);
  const emit = (n) => {
    const x0 = n.x - n.ww / 2, hot = o.hot && o.hot(n), over = o.over && o.over(n);
    F.box("N" + n.id, x0, n.y - 10, n.ww, 20, { fill: over ? s.tint(s.p[1], 0.25) : hot ? s.tint(c.accent, 0.2) : c.raised, stroke: over ? s.p[1] : hot ? c.accent : c.faint, r: 4 });
    n.keys.forEach((k, i) => F.text("K" + (o.dup && n.ch && n.ch.length ? "i" : "") + k, x0 + 3 + (i + 0.5) * kw, n.y + 0.5, k, { z: o.z || 10.5, tc: o.key && o.key(k, n) ? s.p[1] : c.ink, b: !!(o.key && o.key(k, n)) }));
    (n.ch || []).forEach((q, i) => { F.line("E" + q.id, x0 + 3 + i * kw, n.y + 10, q.x, q.y - 10, { stroke: hot && o.hot(q) ? c.accent : c.line, lw: hot && o.hot(q) ? 1.8 : 1 }); emit(q); });
  };
  emit(root);
  return leaves;
}
const keyFiles = (F, s, name, keys, x, y, w, o = {}) => { F.box("F" + name, x, y, keys.length * w + 4, 20, { fill: s.c.raised, stroke: s.c.faint, ...o }); keys.forEach((k, i) => F.box("k" + k.id, x + 2 + i * w, y + 2, w - 1, 16, { r: 2, z: 9.6, t: k.t ?? k.k, stroke: null, fill: s.tint(k.c || s.c.accent, 0.35) })); };
const cloud = (seed, n, x, y, w, h, gap = 8) => { const r = rng(seed), o = []; let tries = 0; while (o.length < n && tries++ < 9000) { const q = [x + r() * w, y + r() * h]; if (o.every((z) => hypot(z[0] - q[0], z[1] - q[1]) > gap)) o.push(q); } return o; };
const curveItem = (fn, label) => pic((s) => { const N = 16, pts = range(N * N, (i) => fn(i, N)); return { N, pts, s }; }, (g, t, s, { N, pts }) => {
  const c = s.c, q = 9.2, x0 = 18, y0 = 16, T = 10, u = min(1, (t % T) / 6), n = u * (N * N - 1), P = (i) => [x0 + (pts[i][0] + 0.5) * q, y0 + (pts[i][1] + 0.5) * q];
  const bx = [3, 5, 9, 10], inside = pts.map(([x, y]) => x >= bx[0] && x <= bx[2] && y >= bx[1] && y <= bx[3]); let runs = 0;
  for (let i = 0; i <= n; i++) { const [x, y] = P(i); if (inside[i]) { rr(g, x - q / 2 + 0.6, y - q / 2 + 0.6, q - 1.2, q - 1.2, 1, s.tint(s.p[1], 0.35)); if (!i || !inside[i - 1]) runs++; } else dot(g, x, y, 0.8, c.faint); }
  path(g, range(floor(n) + 1, P), c.accent, 1.2); const [hx, hy] = P(floor(n)); dot(g, hx, hy, 3, s.p[1]);
  const box = 186; for (let i = 0; i <= n; i++) if (inside[i]) { g.fillStyle = s.p[1]; g.fillRect(box, y0 + (i / 256) * 147, 22, 0.9); } rr(g, box, y0, 22, 147, 2, null, c.faint); rr(g, x0 + bx[0] * q, y0 + bx[1] * q, (bx[2] - bx[0] + 1) * q, (bx[3] - bx[1] + 1) * q, 1, null, s.p[1], 1.2);
  tx(g, s, `${runs}`, 230, 80, { z: 18, c: s.p[1] }); tx(g, s, "ranges", 232, 97, { c: c.muted, z: 9.6 }); cap(g, s, label);
});
const hilbert = (d, n) => { let x = 0, y = 0; for (let k = 1, t = d; k < n; k *= 2) { const rx = 1 & (t >> 1), ry = 1 & (t ^ rx); if (!ry) { if (rx) { x = k - 1 - x; y = k - 1 - y; } [x, y] = [y, x]; } x += k * rx; y += k * ry; t >>= 2; } return [x, y]; };
const unzip = (d) => { let x = 0, y = 0; for (let i = 0; i < 8; i++) { x |= ((d >> (2 * i)) & 1) << i; y |= ((d >> (2 * i + 1)) & 1) << i; } return [x, y]; };

const indexes = group("Index structures", [
  ["B-tree split", "Keys go into leaves; a node that gets too full splits and pushes its middle key up.", film((F, s, c, p) => {
    let id = 0; const M = 3, mk = (keys, ch) => ({ id: id++, keys, ch: ch || [] }); let root = mk([]);
    const show = (k, msg, d, over) => { drawKeys(F, s, root, { y: 34, key: (q) => q === k, over: (n) => n === over }); F.cut(d, msg); };
    show(null, "at most three keys in a node", 0.5);
    for (const k of [30, 12, 48, 21, 7, 55, 39, 62, 16, 26, 44, 70, 3]) {
      const up = []; let n = root; while (n.ch.length) { const i = n.keys.filter((q) => q < k).length; up.push([n, i]); n = n.ch[i]; }
      n.keys.push(k); n.keys.sort((a, b) => a - b); show(k, `insert ${k}`, 0.75, n.keys.length > M ? n : null);
      while (n.keys.length > M) { const m = 2, mid = n.keys[m], R = mk(n.keys.slice(m + 1), n.ch.slice(m + 1)); n.keys = n.keys.slice(0, m); n.ch = n.ch.slice(0, m + 1); let P = up.pop(); if (P) { P[0].keys.splice(P[1], 0, mid); P[0].ch.splice(P[1] + 1, 0, R); } else { root = mk([mid], [n, R]); P = [root]; } show(mid, `too full: ${mid} moves up`, 1, P[0].keys.length > M ? P[0] : null); n = P[0]; }
    }
  })],
  ["B+ tree range scan", "Search goes down once to the first key, and then the linked leaves are read from left to right.", film((F, s, c, p) => {
    const L = [[3, 7, 11], [14, 18, 22], [25, 31, 36], [40, 43, 47]].map((keys, i) => ({ id: i, keys })), root = { id: 9, keys: [14, 25, 40], ch: L };
    const show = (path2, got, msg, d = 0.9, at) => { const lv = drawKeys(F, s, root, { y: 44, dy: 62, kw: 16, dup: 1, hot: (n) => path2.includes(n.id), key: (k, n) => n.id !== 9 && got.includes(k) }); lv.forEach((n, i) => { if (i < 3) F.line("s" + i, n.x + n.ww / 2, n.y, lv[i + 1].x - lv[i + 1].ww / 2, n.y, { ar: 1, stroke: at > i ? p[1] : c.faint, lw: at > i ? 1.8 : 1 }); }); F.text("q", 130, 15, "keys from 18 to 41", { z: 11 }); got.forEach((k, i) => F.box("g" + i, 48 + i * 28, 142, 25, 20, { ...F.soft(p[1], 0.2), t: k })); F.cut(d, msg); };
    show([], [], "find 18"); show([9], [], "14 <= 18 < 25: second child"); show([9, 1], [], "walk down to the leaf"); const all = [18, 22, 25, 31, 36, 40]; all.forEach((k, i) => show([9, 1], all.slice(0, i + 1), "follow the leaf links", 0.55, k < 24 ? 1 : k < 40 ? 2 : 3)); show([9, 1], all, "43 is past the end: stop", 1, 3);
  })],
  ["Bulk loading a B+ tree", "With sorted input the leaves are filled one after another and each level is built from the level below.", film((F, s, c, p) => {
    const keys = range(12, (i) => i * 7 + 5), lv = [range(6, (i) => keys.slice(i * 2, i * 2 + 2))];
    const show = (n, up, top, msg, d = 0.4) => { const X = (i) => 13 + i * 40; for (let i = 0; i < 6; i++) if (n > i * 2) { F.box("L" + i, X(i), 122, 36, 20, { fill: c.raised, stroke: c.faint }); lv[0][i].forEach((k, j) => n > i * 2 + j && F.text("k" + k, X(i) + 10 + j * 16, 132.5, k, { z: 10.5 })); } [[0, 1, 2], [3, 4, 5]].forEach((g2, i) => { const u = up - i * 3; if (u > 0) { const x = X(g2[1]) - 6; F.box("U" + i, x, 76, 48, 20, { ...F.soft(c.accent, 0.2) }); g2.slice(0, u).forEach((q, j) => { F.text("u" + q, x + 9 + j * 15, 86.5, lv[0][q][0], { z: 10 }); F.line("e" + q, x + 9 + j * 15, 96, X(q) + 18, 122, { stroke: c.accent }); }); } }); if (top) { F.box("T", 113, 30, 34, 20, F.soft(p[1], 0.2)); [0, 3].forEach((q, j) => { F.text("t" + q, 122 + j * 16, 40.5, lv[0][q][0], { z: 9.6 }); F.line("f" + q, 122 + j * 16, 50, X(j ? 4 : 1) + 18, 76, { stroke: p[1] }); }); } F.cut(d, msg); };
    for (let i = 1; i <= 12; i++) show(i, 0, 0, "fill the leaves in order", 0.3); for (let i = 1; i <= 6; i++) show(12, i, 0, "one key for each child", 0.4); show(12, 6, 1, "the root: no split was needed", 1.2);
  })],
  ["LSM tree write path", "Writes go to a log and a sorted memory table, full tables are flushed to files, and files are merged later.", film((F, s, c, p) => {
    let id = 0; const col = [p[0], p[1], p[3], p[2], p[4]]; let mem = [], wal = [], L0 = [], L1 = [], gen = 0;
    const show = (msg, d = 0.6) => { [["log", 20], ["memory", 50], ["level 0", 94], ["level 1", 150]].forEach(([n, y], i) => F.text("n" + i, 12, y + 1, n, { al: "left", tc: c.muted, f: "serif", z: 11 })); F.line("sep", 12, 72, 248, 72, { stroke: c.line, dash: [3, 3] }); wal.forEach((k, i) => F.box("w" + k.id, 62 + i * 20, 11, 18, 18, { r: 2, fill: c.raised, stroke: null, t: k.k, z: 9.6, tc: c.muted })); F.box("mem", 60, 38, 4 * 21 + 4, 24, { ...F.soft(col[gen % 5], 0.06) }); mem.forEach((k, i) => F.box("k" + k.id, 62 + i * 21, 41, 19, 18, { r: 2, t: k.k, stroke: null, fill: s.tint(k.c, 0.4) })); L0.forEach((f, i) => keyFiles(F, s, f.n, f.k, 60 + (i % 2) * 94, 84 + floor(i / 2) * 24, 21)); if (L1.length) keyFiles(F, s, "one", L1, 60, 140, 184 / max(9, L1.length)); F.cut(d, msg); };
    const keys = [31, 8, 45, 17, 22, 8, 50, 31, 12, 45, 27, 3]; show("an empty tree", 0.5);
    for (const k of keys) { const q = { id: id++, k, c: col[gen % 5] }; wal.push(q); mem = [...mem.filter((z) => z.k !== k), q].sort((a, b) => a.k - b.k); show(`put ${k}`, 0.55); if (mem.length === 4) { L0.push({ n: gen, k: mem }); mem = []; wal = []; gen++; show("memory is full: write a sorted file", 0.9); } }
    show("three files, some keys appear twice", 0.9); const best = new Map(); L0.forEach((f) => f.k.forEach((q) => best.set(q.k, q))); L1 = [...best.values()].sort((a, b) => a.k - b.k); L0 = []; show("merge: the newest version of each key wins", 1.6);
  }), { src: "https://aalhour.com/animations/lsm-tree/" }],
  ["Leveled compaction", "One file is merged with the files below that overlap its key range, so each level stays free of overlap.", film((F, s, c, p) => {
    const r = rng(23), CAPA = 9; let id = 0, L = [[], [], []]; const X = (k) => 34 + (k / 400) * 212;
    const show = (hot, msg, d = 0.8) => { L.forEach((fs, l) => { F.text("n" + l, 12, 40 + l * 50, `L${l}`, { al: "left", tc: c.muted }); fs.forEach((f, i) => { const y = l ? 32 + l * 50 : 20 + i * 11, a = X(f.k[0]), b = X(f.k[f.k.length - 1]); F.box("f" + f.id, a, y, max(5, b - a), l ? 16 : 9, { r: 2, ...(hot.includes(f) ? { fill: s.tint(p[1], 0.5), stroke: p[1] } : F.soft(p[[2, 3, 0][l]], 0.35)) }); }); }); F.line("ax", 34, 160, 246, 160, { stroke: c.line }); F.text("a0", 34, 169, "key 0", { al: "left", tc: c.faint, z: 9.6 }); F.text("a1", 246, 169, "399", { al: "right", tc: c.faint, z: 9.6 }); F.cut(d, msg); };
    const cutf = (ks) => { const o = []; for (let i = 0; i < ks.length; i += CAPA) o.push({ id: id++, k: ks.slice(i, i + CAPA) }); if (o.length > 1 && o[o.length - 1].k.length < 3) o[o.length - 2].k.push(...o.pop().k); return o; };
    const ov = (f, l) => L[l].filter((q) => q.k[0] <= f.k[f.k.length - 1] && q.k[q.k.length - 1] >= f.k[0]);
    const merge = (from, l) => { const lo = min(...from.map((f) => f.k[0])), hi = max(...from.map((f) => f.k[f.k.length - 1])), under = ov({ k: [lo, hi] }, l + 1); show([...from, ...under], `merge ${from.length} from L${l} with ${under.length} from L${l + 1}`, 1.1); const ks = [...new Set([...from, ...under].flatMap((f) => f.k))].sort((a, b) => a - b); L[l] = L[l].filter((f) => !from.includes(f)); L[l + 1] = [...L[l + 1].filter((f) => !under.includes(f)), ...cutf(ks)].sort((a, b) => a.k[0] - b.k[0]); show([], `new files in L${l + 1}`, 0.8); };
    show([], "files are key ranges", 0.4); for (let n = 0; n < 12; n++) { L[0].push({ id: id++, k: [...new Set(range(CAPA, () => floor(r() * 400)))].sort((a, b) => a - b) }); show([], "flush a file to L0", 0.45); if (L[0].length === 3) { merge([...L[0]], 0); while (L[1].length > 4) merge([L[1][floor(r() * L[1].length)]], 1); } }
  })],
  ["Size tiered compaction", "Four files of similar size become one bigger file, so each byte is rewritten only once per tier.", film((F, s, c, p) => {
    let id = 0, T3 = [[], [], []], flush = 0, wr = 0;
    const show = (msg, d = 0.4, hot = -1) => { T3.forEach((fs, l) => { const h = [16, 34, 78][l], x0 = [20, 92, 176][l]; F.line("b" + l, x0 - 4, 142, x0 + [58, 74, 66][l], 142, { stroke: c.faint }); F.text("n" + l, x0 + [27, 32, 30][l], 153, ["16 MB", "64 MB", "256 MB"][l], { tc: c.muted }); fs.forEach((f, i) => F.box("f" + f, x0 + i * [14, 16, 16][l], 140 - h, [12, 14, 16][l], h, { r: 2, ...F.soft(hot === l ? p[1] : p[[2, 3, 0][l]], 0.45) })); }); F.text("w", 16, 16, `flushed ${flush * 16} MB`, { al: "left" }); F.text("v", 246, 16, `rewritten ${wr} MB`, { al: "right", tc: p[1] }); F.cut(d, msg); };
    show("empty tiers", 0.3); for (let i = 0; i < 20; i++) { flush++; T3[0].push(id++); show("flush one table", 0.25); for (let l = 0; l < 2; l++) if (T3[l].length === 4) { show("four of the same size", 0.5, l); T3[l] = []; wr += [64, 256][l]; T3[l + 1].push(id++); show("merged into the next tier", 0.6); } }
  })],
  ["LSM lookup from new to old", "A read checks the newest place first and stops at the first match; filters skip files that cannot have the key.", film((F, s, c, p) => {
    const T2 = [["memory", [9, 27, 40]], ["file 3", [5, 14, 33]], ["file 2", [11, 27, 52]], ["file 1", [5, 18, 27, 44]], ["file 0", [2, 11, 18, 60]]], sig = (k) => [k % 8, (k * 5 + 3) % 8], filt = T2.map(([, ks]) => { const b = Array(8).fill(0); ks.forEach((k) => sig(k).forEach((q) => (b[q] = 1))); return b; });
    const show = (key, lv, st, msg, d = 0.9) => { T2.forEach(([n, ks], i) => { const y = 38 + i * 27, st2 = i < lv ? st[i] : i === lv ? "now" : ""; F.text("n" + i, 12, y + 10, n, { al: "left", tc: i === lv ? c.ink : c.muted }); F.box("b" + i, 62, y, 104, 21, { fill: st2 === "now" ? s.tint(c.accent, 0.2) : c.raised, stroke: st2 === "now" ? c.accent : c.line, a: st2 === "skip" ? 0.45 : 1 }); ks.forEach((k, j) => F.text(`k${i}.${j}`, 78 + j * 24, y + 11, k, { tc: k === key && (st2 === "now") && st[i] === "hit" ? p[1] : st2 === "skip" ? c.faint : c.ink, b: k === key && st[i] === "hit" && i <= lv })); if (i) filt[i].forEach((v, j) => F.box(`f${i}.${j}`, 174 + j * 9, y + 4, 7.5, 13, { r: 1, stroke: null, fill: sig(key).includes(j) && i === lv ? (v ? p[1] : p[2]) : v ? c.faint : c.raised })); }); F.text("q", 12, 18, `get ${key}`, { al: "left", z: 13 }); F.text("ft", 210, 24, "filter bits", { tc: c.muted, z: 9.6 }); F.cut(d, msg); };
    for (const key of [18, 27, 44]) { const st = T2.map(([, ks], i) => (ks.includes(key) ? "hit" : i && !sig(key).every((q) => filt[i][q]) ? "skip" : "miss")); for (let i = 0; i < 5; i++) { show(key, i, st, st[i] === "hit" ? `found ${key}: stop here` : st[i] === "skip" ? "a filter bit is 0: skip the file" : i ? "filter says maybe, but it is not there" : "not in memory", st[i] === "hit" ? 1.5 : 0.95); if (st[i] === "hit") break; } }
  })],
  ["Sparse index into a sorted file", "Only the first key of each block is kept in memory; one search there leaves one block to read.", film((F, s, c, p) => {
    const B = range(6, (b) => range(5, (i) => b * 31 + i * 6 + 4 + ((b * i) % 4))), nm = B.map((b) => b[0]);
    const show = (lo, hi, m, bl, at, key, msg, d = 0.9) => { F.text("t", 14, 16, `find ${key}`, { al: "left", z: 13 }); nm.forEach((k, i) => { const inn = i >= lo && i <= hi; F.box("i" + i, 14 + i * 39.5, 34, 34, 24, { ...(i === m ? F.on(p[1]) : inn ? F.soft(p[2], 0.3) : { fill: c.raised, tc: c.faint }), t: k, z: 11 }); F.line("l" + i, 31 + i * 39.5, 59, 31 + i * 39.5, 78, { stroke: i === bl ? c.accent : c.line, ar: i === bl, lw: i === bl ? 2 : 1 }); B[i].forEach((v, j) => F.box(`b${i}.${j}`, 14 + i * 39.5, 80 + j * 17, 34, 15, { r: 2, ...(i === bl ? (j === at ? F.on(c.accent) : F.soft(c.accent, 0.18)) : { stroke: c.line, tc: c.faint }), t: v })); }); F.cut(d, msg); };
    for (const key of [B[3][3], B[1][2]]) { let lo = 0, hi = 5; show(0, 5, -1, -1, -1, key, "index in memory, blocks on disk", 0.8); while (lo < hi) { const m = ceil((lo + hi) / 2); show(lo, hi, m, -1, -1, key, `${nm[m]} ${nm[m] <= key ? "<=" : ">"} ${key}`, 0.8); if (nm[m] <= key) lo = m; else hi = m - 1; } show(lo, lo, lo, lo, -1, key, "read this block only"); for (let j = 0; j <= B[lo].indexOf(key); j++) show(lo, lo, lo, lo, j, key, "scan inside the block", 0.4); }
  })],
  ["Skip list insert", "Express lanes above a sorted list let a search jump far, and coin flips decide how tall a node is.", film((F, s, c, p) => {
    const N = [[0, 4], [7, 1], [12, 3], [19, 1], [26, 2], [33, 1], [37, 4], [45, 1], [52, 2]].map(([k, h]) => ({ k, h }));
    const show = (vis, cur, lv, msg, d = 0.75) => { const w = 232 / N.length, X = (i) => 14 + (i + 0.5) * w; for (let l = 0; l < 4; l++) { let q = 0; const T2 = N.map((n, i) => [n, i]).filter(([n]) => n.h > l); T2.forEach(([n, i]) => { if (i) F.line(`e${l}.${n.k}`, X(q) + 9, 140 - l * 30, X(i) - 9, 140 - l * 30, { stroke: vis.has(`${l}.${n.k}`) ? p[1] : c.line, lw: vis.has(`${l}.${n.k}`) ? 2 : 1 }); q = i; }); } N.forEach((n, i) => { for (let l = 0; l < n.h; l++) F.box(`n${n.k}.${l}`, X(i) - 9, 131 - l * 30, 18, 18, { r: 3, ...(n.k === cur && l === lv ? F.on(p[1]) : n.isNew ? F.soft(c.accent, 0.45) : { fill: c.raised }), t: i ? n.k : "", z: 10 }); }); F.cut(d, msg); };
    show(new Set(), -1, 0, "four levels of links", 0.8);
    for (const [key, h] of [[40, 3], [22, 1]]) { const vis = new Set(); let i = 0; for (let l = 3; l >= 0; l--) { for (;;) { let j = i + 1; while (j < N.length && N[j].h <= l) j++; if (j < N.length && N[j].k < key) { vis.add(`${l}.${N[j].k}`); i = j; show(vis, N[i].k, l, `insert ${key}: move right`, 0.7); } else break; } show(vis, N[i].k, l, l ? `next is past ${key}: go down` : `place for ${key} found`, 0.6); } N.splice(i + 1, 0, { k: key, h, isNew: 1 }); show(new Set(), -1, 0, `coin flips give height ${h}`, 1.2); N.forEach((n) => (n.isNew = 0)); }
  })],
  ["Trie of words", "Words that start the same share a path, so a lookup takes one step per letter.", film((F, s, c, p) => {
    const root = { id: "", ch: {}, l: "" }; const show = (hot, msg, d = 0.4) => { let x = 0; const out = []; const lay = (n, dep) => { const ks = Object.keys(n.ch).sort(); if (!ks.length) n.x = x++; else { ks.forEach((k) => lay(n.ch[k], dep + 1)); n.x = (n.ch[ks[0]].x + n.ch[ks[ks.length - 1]].x) / 2; } n.d = dep; out.push(n); }; lay(root, 0); const W = min(30, 220 / max(1, x)), X = (n) => 130 + (n.x - (x - 1) / 2) * W, Y = (n) => 20 + n.d * 30; out.forEach((n) => { Object.values(n.ch).forEach((q) => F.line("e" + q.id, X(n), Y(n), X(q), Y(q), { stroke: hot.startsWith(q.id) ? c.accent : c.line, lw: hot.startsWith(q.id) ? 2 : 1 })); F.dot("n" + n.id, X(n), Y(n), n.id ? 9.5 : 4, { ...(n.id && hot.startsWith(n.id) ? F.soft(c.accent, 0.35) : { stroke: n.end ? p[1] : c.faint, fill: n.id ? c.panel : c.ink }), lw: n.end ? 2 : 1, t: n.l, z: 11.5 }); }); F.cut(d, msg); };
    show("", "an empty trie", 0.3); for (const w of ["tea", "ten", "to", "in", "inn", "tent", "int"]) { let n = root; for (const ch of w) { n = n.ch[ch] ??= { id: n.id + ch, ch: {}, l: ch }; show(n.id, `insert ${w}`, 0.38); } n.end = 1; show(n.id, `${w} ends here`, 0.5); }
  })],
  ["Radix tree path compression", "A chain of single children is folded into one edge, and an edge is cut only when words part.", film((F, s, c, p) => {
    let id = 0; const root = { id: id++, l: "", ch: [] }; const show = (msg, hot, d = 1) => { let y = 0; const out = []; const lay = (n, x) => { n.x = x; if (!n.ch.length) n.y = y++; else { n.ch.forEach((q) => lay(q, x + max(56, q.l.length * 7 + 22))); n.y = n.ch.reduce((a, q) => a + q.y, 0) / n.ch.length; } out.push(n); }; lay(root, 14); const Y = (n) => 90 + (n.y - (y - 1) / 2) * min(26, 140 / y); out.forEach((n) => { n.ch.forEach((q) => { F.line("e" + q.id, n.x + 4, Y(n), q.x - 5, Y(q), { stroke: hot === q.id ? p[1] : c.faint }); const m = 0.62; F.text("t" + q.id, lerp(n.x, q.x, m), lerp(Y(n), Y(q), m) - 7, q.l, { z: 11, tc: hot === q.id ? p[1] : c.ink }); }); F.dot("n" + n.id, n.x, Y(n), 4.5, n.end ? { fill: c.accent, stroke: c.accent } : {}); }); F.cut(d, msg); };
    show("empty", -1, 0.3);
    for (const w of ["romane", "romanus", "romulus", "rubens", "ruber", "rubicon"]) { let n = root, r = w, hot = -1; for (;;) { const q = n.ch.find((z) => z.l[0] === r[0]); if (!q) { const nn = { id: id++, l: r, ch: [], end: 1 }; n.ch.push(nn); n.ch.sort((a, b) => (a.l < b.l ? -1 : 1)); hot = nn.id; break; } let k = 0; while (k < q.l.length && q.l[k] === r[k]) k++; if (k < q.l.length) { const m = { id: id++, l: q.l.slice(0, k), ch: [q] }; q.l = q.l.slice(k); n.ch[n.ch.indexOf(q)] = m; show(`${w}: cut the edge after "${m.l}"`, m.id, 0.9); n = m; } else n = q; r = r.slice(k); } show(`add ${w}`, hot, 1); }
  })],
  ["R-tree of nested boxes", "Nearby points share a box and nearby boxes share a bigger box; full nodes split in two.", film((F, s, c, p) => {
    let id = 0; const M = 4, pts = cloud(41, 26, 16, 14, 226, 150, 15), bb = (l) => [min(...l.map((q) => q.b[0])), min(...l.map((q) => q.b[1])), max(...l.map((q) => q.b[2])), max(...l.map((q) => q.b[3]))], ar = (b) => (b[2] - b[0]) * (b[3] - b[1]), un = (a, b) => [min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3])];
    let root = { id: id++, leaf: 1, k: [] };
    const split = (n) => { const k = n.k; let w = -1e9, A, B; for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) { const d = ar(un(k[i].b, k[j].b)) - ar(k[i].b) - ar(k[j].b); if (d > w) { w = d; A = [k[i]]; B = [k[j]]; } } for (const e of k) { if (e === A[0] || e === B[0]) continue; if (A.length >= M - 1) { B.push(e); continue; } if (B.length >= M - 1) { A.push(e); continue; } const da = ar(un(bb(A), e.b)) - ar(bb(A)), db = ar(un(bb(B), e.b)) - ar(bb(B)); (da < db ? A : B).push(e); } n.k = A; n.b = bb(A); return { id: id++, leaf: n.leaf, k: B, b: bb(B) }; };
    const ins = (n, e) => { if (n.leaf) n.k.push(e); else { let best = null, g0 = 1e9; for (const q of n.k) { const g1 = ar(un(q.b, e.b)) - ar(q.b); if (g1 < g0) { g0 = g1; best = q; } } const sp = ins(best, e); if (sp) n.k.push(sp); } n.b = bb(n.k); return n.k.length > M ? split(n) : null; };
    const done = [];
    pts.forEach((q, i) => { const e = { b: [q[0], q[1], q[0], q[1]] }, sp = ins(root, e); if (sp) root = { id: id++, k: [root, sp], b: bb([root, sp]) }; done.push(q); const dep = (n) => (n.leaf ? 1 : 1 + dep(n.k[0])), D = dep(root), walk = (n) => { const h = dep(n), pad = 2 + h * 2.2, col = p[[0, 0, 1, 3][h]]; if (n !== root || D === 1) F.box("r" + n.id, n.b[0] - pad, n.b[1] - pad, n.b[2] - n.b[0] + 2 * pad, n.b[3] - n.b[1] + 2 * pad, { stroke: col, fill: h === 1 ? s.tint(col, 0.09) : null, lw: h === 1 ? 1 : 1.5, r: 3 }); if (!n.leaf) n.k.slice().forEach(walk); }; walk(root); done.forEach((z, j) => F.dot("p" + j, z[0], z[1], 2.6, { fill: j === i ? p[1] : c.ink, stroke: null })); F.cut(sp ? 0.8 : 0.5, `${i + 1} points, ${D} levels`); });
  })],
  ["Quadtree subdivision", "A square with too many points is cut into four, so detail goes where the data is.", live((s) => {
    const r = rng(12), pts = range(170, () => { const k = floor(r() * 3), [x, y, z] = [[70, 60, 26], [185, 100, 34], [120, 130, 40]][k], a = r() * TAU, d = z * sqrt(-2 * Math.log(1 - r() * 0.95)) * 0.7; return [cl(x + cos(a) * d, 8, 252), cl(y + sin(a) * d * 0.7, 10, 168)]; }); const st = { P: [], root: { x: 6, y: 8, w: 248, h: 162, k: [] }, n: 1 };
    const add = (n, q) => { if (n.ch) { add(n.ch[(q[0] > n.x + n.w / 2 ? 1 : 0) + (q[1] > n.y + n.h / 2 ? 2 : 0)], q); return; } n.k.push(q); if (n.k.length > 4 && n.w > 6) { n.ch = range(4, (i) => ({ x: n.x + (i & 1) * n.w / 2, y: n.y + (i >> 1) * n.h / 2, w: n.w / 2, h: n.h / 2, k: [] })); st.n += 3; const l = n.k; n.k = []; l.forEach((z) => add(n, z)); } };
    st.run = (function* () { for (const q of pts) { st.P.push(q); add(st.root, q); yield; } })(); return st;
  }, (g, s, st) => { const c = s.c; const w = (n) => { if (n.ch) { n.ch.forEach(w); return; } rr(g, n.x, n.y, n.w, n.h, 0, n.k.length ? s.tint(c.accent, 0.05 * n.k.length) : null, c.line, 0.8); }; w(st.root); st.P.forEach((q, i) => dot(g, q[0], q[1], i === st.P.length - 1 ? 3.4 : 1.7, i === st.P.length - 1 ? s.p[1] : c.ink)); cap(g, s, `${st.P.length} points, ${st.n} cells of at most 4`); }, 7)],
  ["k-d tree partition", "The plane is cut at the median, left and right first, then top and bottom, and so on.", film((F, s, c, p) => {
    const pts = cloud(8, 31, 14, 14, 232, 150, 13), cuts = []; let lv = [{ l: pts, b: [8, 8, 252, 170] }]; const show = (msg, d) => { cuts.forEach((q, i) => F.line("c" + i, q[0], q[1], q[2], q[3], { stroke: p[[0, 1, 3, 2][q[4]]], lw: 2.4 - q[4] * 0.5 })); pts.forEach((q, i) => { const on = cuts.some((z) => z[5] === q); F.dot("p" + i, q[0], q[1], on ? 3.4 : 2.4, { stroke: null, fill: on ? c.ink : c.faint }); }); F.cut(d, msg); };
    show("31 points", 0.6);
    for (let d = 0; d < 4; d++) { const nx = []; lv.forEach(({ l, b }) => { const ax = d % 2, o = [...l].sort((u, v) => u[ax] - v[ax]), m = floor(o.length / 2), v = o[m][ax]; cuts.push(ax ? [b[0], v, b[2], v, d, o[m]] : [v, b[1], v, b[3], d, o[m]]); nx.push({ l: o.slice(0, m), b: ax ? [b[0], b[1], b[2], v] : [b[0], b[1], v, b[3]] }, { l: o.slice(m + 1), b: ax ? [b[0], v, b[2], b[3]] : [v, b[1], b[2], b[3]] }); if (d < 3) show(ax ? "cut at the median height" : "cut at the median width", d ? 0.5 : 1); }); if (d === 3) show("each point sits on one cut", 1); lv = nx; }
  })],
  ["Z-order index ranges", "Interleaving the bits of x and y turns a box query into a few ranges of one sorted key.", curveItem((i) => unzip(i), "bits of x and y, interleaved")],
  ["Hilbert order index ranges", "The Hilbert curve never jumps, so the same box usually needs fewer key ranges than in Z-order.", curveItem((i, n) => hilbert(i, n), "neighbors on the curve stay neighbors")],
  ["Inverted index intersection", "Each word keeps a sorted list of documents, and two moving pointers find the documents with both words.", film((F, s, c, p) => {
    const A = [2, 5, 9, 14, 17, 21, 28, 33], B = [3, 5, 8, 14, 20, 21, 30, 33], out = []; let i = 0, j = 0; const row = (n, L, y, at, col) => { F.text("w" + n, 14, y - 13, n, { al: "left", f: "serif", z: 12 }); L.forEach((v, k) => F.box(n + k, 14 + k * 29, y, 26, 22, { ...(k === at ? F.on(col) : k < at ? { tc: c.faint, stroke: c.line } : F.soft(col, 0.12)), t: v })); };
    const show = (msg, d = 0.75) => { row("disk", A, 28, i, p[3]); row("tape", B, 84, j, p[1]); F.text("o", 14, 126, "both", { al: "left", f: "serif", z: 12 }); out.forEach((v, k) => F.box("o" + v, 50 + k * 36, 132, 30, 24, { ...F.on(c.accent), t: v, z: 12 })); F.cut(d, msg); };
    while (i < 8 && j < 8) { if (A[i] === B[j]) { out.push(A[i]); show(`${A[i]} is in both lists`, 1); i++; j++; } else { show(A[i] < B[j] ? `${A[i]} < ${B[j]}: move the top` : `${A[i]} > ${B[j]}: move the bottom`); if (A[i] < B[j]) i++; else j++; } } show("one pass over two lists", 0.6);
  })],
  ["Bitmap index AND", "One bit per row for each value; a query with several conditions is a few word-wide operations.", film((F, s, c, p) => {
    const N = 16, city = [..."IAAIBAIIBAABIAIA"], kind = [..."xyxxyxxyxyxxyxxx"], B = [["city = A", city.map((v) => v === "A")], ["kind = x", kind.map((v) => v === "x")]]; B.push(["AND", B[0][1].map((v, i) => v && B[1][1][i])]);
    const show = (n, k, msg, d = 0.5) => { for (let i = 0; i < N; i++) { const x = 15 + i * 14.5, hit = n > 2 && B[2][1][i] && k > i; F.text("c" + i, x + 6.5, 20, city[i], { tc: hit ? p[1] : c.ink, b: hit }); F.text("k" + i, x + 6.5, 36, kind[i], { tc: hit ? p[1] : c.ink, b: hit }); } B.forEach(([t, b], r) => { if (r >= n) return; const y = 60 + r * 36; F.text("t" + r, 14, y, t, { al: "left", tc: r === 2 ? p[1] : c.muted }); b.forEach((v, i) => { const on = r < n - 1 || i < k; F.box(`b${r}.${i}`, 15 + i * 14.5, y + 8, 13, 15, { r: 1.5, stroke: on ? null : c.line, fill: on ? (v ? (r === 2 ? p[1] : c.accent) : c.raised) : null }); }); }); F.cut(d, msg); };
    show(0, 0, "16 rows, two columns", 0.8); for (let r = 1; r < 3; r++) for (let k = 2; k <= N; k += 2) show(r, k, `bitmap for ${B[r - 1][0]}`, 0.16); show(3, N, "AND of the two words", 1); show(3, N, `${B[2][1].filter(Boolean).length} rows match both`, 1);
  })],
  ["HNSW layered search", "The search starts in a sparse top layer, walks greedily toward the query, and drops to a denser layer.", pic(() => {
    const pts = cloud(19, 60, 0, 0, 1, 1, 0.085), r = rng(4), lev = pts.map((_, i) => (i % 13 === 5 ? 2 : i % 4 === 1 ? 1 : 0)); void r;
    const L = range(3, (l) => { const ids = range(pts.length).filter((i) => lev[i] >= l), E = new Set(); ids.forEach((i) => ids.filter((j) => j !== i).sort((a, b) => hypot(pts[a][0] - pts[i][0], pts[a][1] - pts[i][1]) - hypot(pts[b][0] - pts[i][0], pts[b][1] - pts[i][1])).slice(0, l === 2 ? 3 : 4).forEach((j) => E.add(min(i, j) * 100 + max(i, j)))); return { ids, E: [...E].map((e) => [floor(e / 100), e % 100]) }; });
    const runs = [[0.82, 0.76], [0.2, 0.85], [0.9, 0.15]].map((q) => { const D = (i) => hypot(pts[i][0] - q[0], pts[i][1] - q[1]); let cur = L[2].ids[0]; const w = [[cur, 2]]; for (let l = 2; l >= 0; l--) { for (;;) { const nb = L[l].E.filter((e) => e.includes(cur)).map((e) => (e[0] === cur ? e[1] : e[0])).sort((a, b) => D(a) - D(b))[0]; if (nb !== undefined && D(nb) < D(cur)) { cur = nb; w.push([cur, l]); } else break; } if (l) w.push([cur, l - 1]); } return { q, w }; });
    return { pts, L, runs };
  }, (g, t, s, { pts, L, runs }) => {
    const c = s.c; let k = floor(t / 7) % 3; const { q, w } = runs[k], u = (t % 7) * 1.7, n = min(w.length - 1, floor(u)), P = ([x, y], l) => [40 + x * 150 + y * 44, 128 - l * 48 + y * 38];
    for (let l = 0; l < 3; l++) { path(g, [P([-0.04, -0.06], l), P([1.04, -0.06], l), P([1.04, 1.06], l), P([-0.04, 1.06], l)], c.line, 1, s.a(c.raised, 0.6), true); L[l].E.forEach(([a, b]) => { const A = P(pts[a], l), B = P(pts[b], l); ln(g, ...A, ...B, c.line, 0.8); }); L[l].ids.forEach((i) => dot(g, ...P(pts[i], l), 1.7, c.faint)); }
    const [qx, qy] = P(q, 0); ln(g, qx - 5, qy, qx + 5, qy, s.p[1], 1.6); ln(g, qx, qy - 5, qx, qy + 5, s.p[1], 1.6);
    const pt = w.map(([i, l]) => P(pts[i], l)); path(g, pt.slice(0, n + 1), c.accent, 2); if (n < w.length - 1) { const f = ease(u - n); ln(g, ...pt[n], lerp(pt[n][0], pt[n + 1][0], f), lerp(pt[n][1], pt[n + 1][1], f), c.accent, 2); } dot(g, ...pt[n], 3.6, c.accent);
    for (let l = 0; l < 3; l++) tx(g, s, `${L[l].ids.length}`, 26, 142 - l * 48, { c: c.muted }); cap(g, s, n === w.length - 1 ? "the nearest point it can reach" : w[n + 1][1] !== w[n][1] ? "no closer neighbor: one layer down" : "step to the closest neighbor");
  }), { src: "https://arxiv.org/abs/1603.09320" }],
  ["Learned index prediction", "A small model of the key distribution predicts the position, and a short search fixes the error.", pic(() => {
    const r = rng(15); let v = 0; const keys = range(90, (i) => (v += 0.4 + r() * (i > 30 && i < 55 ? 5 : 1.4))), S = 6, seg = range(S, (k) => { const I = range(15, (i) => k * 15 + i), mx = I.reduce((a, i) => a + keys[i], 0) / 15, my = I.reduce((a, i) => a + i, 0) / 15, b = I.reduce((a, i) => a + (keys[i] - mx) * (i - my), 0) / I.reduce((a, i) => a + (keys[i] - mx) ** 2, 0); return { a: my - b * mx, b, lo: keys[k * 15], hi: keys[min(89, k * 15 + 15)], e: max(...I.map((i) => abs(my + b * (keys[i] - mx) - i))) }; }); return { keys, seg, ask: [40, 71, 12, 50, 84] };
  }, (g, t, s, { keys, seg, ask }) => {
    const c = s.c, K = keys[89], X = (v) => 26 + (v / K) * 216, Y = (i) => 154 - (i / 90) * 134, n = floor(t / 3.2) % 5, u = (t % 3.2) / 3.2, i = ask[n], k = keys[i], q = seg[floor(i / 15)], guess = q.a + q.b * k;
    ln(g, 26, 158, 242, 158, c.faint); ln(g, 26, 158, 26, 16, c.faint); keys.forEach((v, j) => dot(g, X(v), Y(j), 1.4, c.faint)); seg.forEach((z) => ln(g, X(z.lo), Y(z.a + z.b * z.lo), X(z.hi), Y(z.a + z.b * z.hi), s.p[3], 1.4));
    const a = ease(u * 4), b = ease(u * 4 - 1); ln(g, X(k), 158, X(k), lerp(158, Y(guess), a), s.p[1], 1.4); if (b > 0) ln(g, X(k), Y(guess), lerp(X(k), 26, b), Y(guess), s.p[1], 1.4); if (u > 0.5) { rr(g, 21, Y(guess + q.e), 10, Y(guess - q.e) - Y(guess + q.e), 2, s.a(s.p[2], 0.4), s.p[2]); dot(g, 26, Y(i), 3, c.accent); }
    tx(g, s, "key", 242, 168, { al: "right", c: c.muted }); tx(g, s, "position", 32, 14, { al: "left", c: c.muted }); cap(g, s, u < 0.5 ? "predict the position from the key" : `off by ${abs(guess - i).toFixed(1)}, search within ${q.e.toFixed(1)}`);
  }), { src: "https://arxiv.org/abs/1712.01208" }],
  ["Buffered tree flush", "Updates wait in buffers inside the tree and move down in batches, so one write carries many keys.", film((F, s, c, p) => {
    let id = 0, rootB = [], mid = [[], []], leaf = range(4, () => []), io = 0; const r = rng(33); const dots = (l, x, y, n) => l.forEach((q, i) => F.dot("d" + q.id, x + 6 + (i % n) * 9, y + 6 + floor(i / n) * 9, 3.4, { stroke: null, fill: p[[0, 1, 3, 2][floor(q.k / 25)]] }));
    const show = (msg, d = 0.3, hot = "") => { for (let i = 0; i < 2; i++) F.line("a" + i, 130, 44, 72 + i * 116, 66, { stroke: c.line }); for (let i = 0; i < 4; i++) F.line("b" + i, 72 + floor(i / 2) * 116, 92, 43 + i * 58, 118, { stroke: c.line }); F.box("R", 88, 18, 84, 26, { fill: hot === "R" ? s.tint(p[1], 0.2) : c.raised, stroke: hot === "R" ? p[1] : c.faint }); dots(rootB, 90, 21, 9); mid.forEach((m, i) => { F.box("M" + i, 40 + i * 116, 66, 64, 26, { fill: hot === "M" + i ? s.tint(p[1], 0.2) : c.raised, stroke: hot === "M" + i ? p[1] : c.faint }); dots(m, 42 + i * 116, 69, 7); }); leaf.forEach((l, i) => { F.box("L" + i, 18 + i * 58, 118, 50, 34, { fill: c.panel }); dots(l, 20 + i * 58, 121, 5); }); F.text("io", 246, 167, `${id} updates, ${io} node writes`, { al: "right", tc: c.muted }); F.cut(d, msg); };
    show("empty buffers", 0.4); for (let n = 0; n < 40; n++) { rootB.push({ id: id++, k: floor(r() * 100) }); show("updates wait in the root", 0.12); if (rootB.length === 10) { show("root buffer is full", 0.4, "R"); const L2 = rootB.filter((q) => q.k < 50), R2 = rootB.filter((q) => q.k >= 50), i = L2.length >= R2.length ? 0 : 1; mid[i].push(...(i ? R2 : L2)); rootB = i ? L2 : R2; io++; show("flush the largest group one level down", 0.7); if (mid[i].length > 9) { show("this buffer is full too", 0.4, "M" + i); mid[i].forEach((q) => leaf[floor(q.k / 25)].push(q)); mid[i] = []; io += 2; show("a batch reaches the leaves", 0.7); } } }
  })],
  ["Tombstones in an LSM tree", "A delete writes a marker, and the old value disappears only when a merge meets the marker.", film((F, s, c, p) => {
    let mem = [], fs = [[{ id: 1, k: 4 }, { id: 2, k: 9 }, { id: 3, k: 15 }, { id: 4, k: 21 }], [{ id: 5, k: 7 }, { id: 6, k: 12 }, { id: 7, k: 18 }]]; const show = (msg, d = 1.1) => { F.text("m", 14, 28, "memory", { al: "left", f: "serif", z: 12, tc: c.muted }); F.box("mb", 70, 16, 116, 26, { dash: 1 }); const it = (q, x, y) => F.box("k" + q.id, x, y, 23, 20, { r: 3, ...(q.x ? { fill: c.panel, stroke: p[1], tc: p[1] } : { ...F.soft(c.accent, 0.3), stroke: null }), t: q.x ? `${q.k}x` : q.k }); mem.forEach((q, i) => it(q, 73 + i * 28, 19)); fs.forEach((f, i) => { const y = 74 + i * 38; F.text("f" + i, 14, y + 13, fs.length === 1 ? "merged" : i ? "newer" : "oldest", { al: "left", f: "serif", z: 12, tc: c.muted }); F.box("fb" + i, 70, y, f.length * 25 + 6, 26, { fill: c.raised }); f.forEach((q, j) => it(q, 74 + j * 25, y + 3)); }); F.cut(d, msg); };
    show("two files on disk"); mem.push({ id: 8, k: 9, x: 1 }); show("delete 9: write a marker", 1.3); mem.push({ id: 9, k: 18, x: 1 }); show("delete 18: another marker"); show("reads see the marker first: not found", 1.2); fs.push(mem); mem = []; show("flush the markers too"); const m = new Map(); fs.forEach((f) => f.forEach((q) => m.set(q.k, q))); fs = [[...m.values()].sort((a, b) => a.k - b.k)]; show("merge: the marker replaces the value", 1.3); fs = [fs[0].filter((q) => !q.x)]; show("oldest level: markers can go", 1);
  })],
]);

// ---- hash tables and filters ---------------------------------------------------------------------
const PAL = (s, k) => s.p[k % 6];
const probeFilm = (M, keys, step, o) => film((F, s, c, p) => {
  const T2 = Array(M).fill(null); let probes = 0;
  const show = (key, at, bad, trail, msg, d) => {
    const ring = o.ring; const P = (i) => { if (ring) { const a = (i / M) * TAU - PI / 2; return [130 + 62 * cos(a), 90 + 62 * sin(a)]; } return [130 + (i - (M - 1) / 2) * (232 / M), 100]; };
    const w = ring ? 25 : 232 / M - 3;
    for (let i = 0; i < M; i++) { const [x, y] = P(i); F.box("s" + i, x - w / 2, y - 12, w, 24, { r: 4, stroke: i === at ? (bad ? p[1] : c.accent) : c.line, lw: i === at ? 2 : 1 }); if (T2[i] !== null) F.box("k" + T2[i], x - w / 2 + 1.5, y - 10.5, w - 3, 21, { r: 3, stroke: null, fill: s.tint(i === at && bad ? p[1] : c.accent, T2[i] === key ? 0.5 : 0.22), t: T2[i], z: 11 }); if (ring) F.text("i" + i, 130 + 40 * cos((i / M) * TAU - PI / 2), 90 + 40 * sin((i / M) * TAU - PI / 2), i, { tc: c.faint, z: 9.6 }); else F.text("i" + i, x, y + 22, i, { tc: c.faint, z: 9.6 }); }
    if (!ring) for (let i = 1; i < trail.length; i++) { const a = P(trail[i - 1])[0], b = P(trail[i])[0]; F.line("t" + i, a, 87, b, 87, { stroke: p[1], ar: 1, cv: b > a ? -0.32 : 0.32, lw: 1.3 }); }
    if (key !== null && !T2.includes(key)) { const [x, y] = ring ? [130, 90] : [P(at)[0], 36]; F.box("k" + key, x - 15, y - 12, 30, 24, { ...F.on(p[1]), t: key, z: 13 }); }
    F.text("n", 246, 166, `${probes} probes`, { al: "right", tc: c.muted }); if (!ring && o.f) F.text("f", 14, 166, o.f, { al: "left", tc: c.muted }); F.cut(d, msg);
  };
  show(null, -1, 0, [], o.start, 0.5);
  for (const k of keys) { let h = k % M; const tr = [h]; probes++; show(k, h, T2[h] !== null, tr, `${k} mod ${M} = ${h}`, 0.65); for (let j = 1; T2[h] !== null; j++) { h = (k % M + step(k, j)) % M; tr.push(h); probes++; show(k, h, T2[h] !== null, tr, o.next, 0.5); } T2[h] = k; show(k, h, 0, tr, `${k} goes to slot ${h}`, 0.65); }
});
const hashing = group("Hash tables and filters", [
  ["Hash table with chains", "Each bucket holds a list, so a collision only makes that one list longer.", film((F, s, c, p) => {
    const M = 7, B = range(M, () => []); const show = (k, h, msg, d) => { for (let i = 0; i < M; i++) { const y = 14 + i * 22; F.box("b" + i, 60, y, 24, 19, { fill: i === h ? s.tint(p[1], 0.35) : c.raised, stroke: i === h ? p[1] : c.faint, t: i, z: 10, tc: c.muted }); B[i].forEach((v, j) => { F.line("l" + v, j ? 104 + (j - 1) * 30 + 23 : 84, y + 9.5, 104 + j * 30 - 1, y + 9.5, { ar: 1, stroke: c.faint }); F.box("k" + v, 104 + j * 30, y, 23, 19, { ...F.soft(c.accent, v === k ? 0.5 : 0.2), t: v, z: 11 }); }); } if (k !== null && !B[h].includes(k)) F.box("k" + k, 14, 14 + h * 22, 30, 19, { ...F.on(p[1]), t: k, z: 11 }); F.cut(d, msg); };
    show(null, -1, "seven buckets", 0.4); for (const k of [31, 12, 45, 24, 19, 60, 26, 52, 8, 38, 41]) { show(k, k % M, `${k} mod 7 = ${k % M}`, 0.6); B[k % M].push(k); show(k, k % M, B[k % M].length > 1 ? "bucket in use: extend the chain" : "empty bucket", 0.6); }
  })],
  ["Linear probing on a ring", "A taken slot sends the key to the next one, and full runs of slots grow longer and longer.", probeFilm(13, [18, 41, 22, 44, 59, 32, 31, 73, 5], (k, j) => j, { ring: 1, start: "13 slots in a ring", next: "taken: try the next slot" })],
  ["Double hashing jumps", "A second hash sets the jump length, so keys that collide once take different paths.", probeFilm(11, [22, 33, 14, 25, 47, 36, 58, 69], (k, j) => j * (1 + (k % 7)), { start: "11 slots", next: "taken: jump by the second hash", f: "step = 1 + k mod 7" })],
  ["Robin Hood hashing", "A key far from home takes the slot of a key that is closer to its own, so probe lengths stay even.", film((F, s, c, p) => {
    const M = 11, T2 = Array(M).fill(null), W = 21; const X = (i) => 15 + i * W, dist = (k, i) => (i - (k % M) + M) % M;
    const show = (k, at, msg, d) => { for (let i = 0; i < M; i++) { F.box("s" + i, X(i), 78, 19, 24, { stroke: i === at ? p[1] : c.line }); F.text("i" + i, X(i) + 9.5, 164, i, { tc: c.faint, z: 9.6 }); if (T2[i] !== null) { const q = dist(T2[i], i); F.box("k" + T2[i], X(i) + 1, 79, 17, 22, { r: 2, stroke: null, fill: s.tint(c.accent, 0.25), t: T2[i], z: 10.5 }); F.box("d" + T2[i], X(i) + 4, 110, 11, 1 + q * 10, { r: 1, stroke: null, fill: q ? p[1] : c.line }); } } if (k !== null) { const q = dist(k, at); F.box("k" + k, X(at) - 3, 26, 25, 24, { ...F.on(p[1]), t: k, z: 12 }); F.box("d" + k, X(at) + 4, 56, 11, 1 + q * 5, { r: 1, stroke: null, fill: p[1] }); } F.cut(d, msg); };
    show(null, -1, "bars show the distance from home", 0.8); for (let k of [22, 13, 24, 33, 35, 44, 28, 2]) { let i = k % M; show(k, i, `insert ${k}, home is slot ${i}`, 0.65); while (T2[i] !== null) { if (dist(T2[i], i) < dist(k, i)) { const o = T2[i]; const was = k; T2[i] = k; k = o; show(k, i, `${was} is farther from home: ${o} moves on`, 1); } i = (i + 1) % M; show(k, i, "try the next slot", 0.45); } T2[i] = k; show(null, i, `${k} is placed`, 0.6); }
  })],
  ["Cuckoo hashing evictions", "Each key has one place in each of two tables, and a newcomer pushes the old key to its other place.", film((F, s, c, p) => {
    const M = 7, T2 = [Array(M).fill(null), Array(M).fill(null)], h = [(k) => k % M, (k) => floor(k / M) % M]; const X = (i) => 28 + i * 30, Y = [44, 116];
    const show = (k, t, i, msg, d) => { for (let r = 0; r < 2; r++) { F.text("n" + r, 16, Y[r] + 13, r ? "B" : "A", { z: 12, tc: c.muted }); for (let j = 0; j < M; j++) { F.box(`s${r}.${j}`, X(j), Y[r], 26, 26, { stroke: k !== null && r === t && j === i ? p[1] : c.line, lw: k !== null && r === t && j === i ? 2 : 1 }); const v = T2[r][j]; if (v !== null) F.box("k" + v, X(j) + 2, Y[r] + 2, 22, 22, { r: 3, stroke: null, fill: s.tint(r ? p[3] : c.accent, 0.3), t: v, z: 11 }); } } if (k !== null) F.box("k" + k, X(i) + 1, t ? 82 : 10, 24, 24, { ...F.on(p[1]), t: k, z: 11 }); F.cut(d, msg); };
    show(null, 0, 0, "two tables, two hash functions", 0.6); for (let k of [23, 36, 50, 9, 31, 16, 44, 30]) { let t = 0; show(k, 0, h[0](k), `insert ${k}`, 0.65); for (let n = 0; n < 12; n++) { const i = h[t](k), o = T2[t][i]; T2[t][i] = k; if (o === null) { show(null, t, i, `${k} has a place`, 0.6); break; } show(o, t, i, `${o} is pushed out`, 0.7); k = o; t = 1 - t; show(k, t, h[t](k), `${k} tries table ${t ? "B" : "A"}`, 0.6); } }
  })],
  ["Extendible hashing directory", "The directory doubles when a full bucket needs one more hash bit, but only that bucket is split.", film((F, s, c, p) => {
    let G2 = 1, id = 2; const b0 = { id: 0, d: 1, k: [] }, b1 = { id: 1, d: 1, k: [] }; let dir = [b0, b1]; const rev = (i, n) => parseInt(bits(i, n).reverse().join(""), 2);
    const show = (msg, hot, d = 0.8) => { const n = dir.length, h = min(24, 144 / n), ord = range(n, (i) => rev(i, G2)); F.text("g", 46, 12, `${G2} bits`, { tc: c.muted }); const seen = []; ord.forEach((i) => { if (!seen.includes(dir[i])) seen.push(dir[i]); }); const Y = (r) => 92 + (r - (n - 1) / 2) * h, BY = (b) => { const rows = ord.map((i, r) => (dir[i] === b ? r : -1)).filter((r) => r >= 0); return Y((rows[0] + rows[rows.length - 1]) / 2); }; ord.forEach((i, r) => { F.box("d" + r, 24, Y(r) - h / 2 + 1, 44, h - 2, { fill: c.raised, t: i.toString(2).padStart(G2, "0"), z: 10 }); F.line("l" + r, 69, Y(r), 118, BY(dir[i]), { ar: 1, stroke: c.faint }); }); seen.forEach((b) => { const y = BY(b); F.box("b" + b.id, 120, y - 12, 94, 24, { ...(b === hot ? F.soft(p[1], 0.2) : { fill: c.panel }), }); F.text("t" + b.id, 230, y, `${b.d} bit`, { tc: c.muted, z: 9.6 }); b.k.forEach((k, j) => F.text("k" + k, 136 + j * 31, y + 0.5, k, { z: 11.5 })); }); F.cut(d, msg); };
    show("low bits of the key pick the bucket", null, 0.7);
    for (const k of [4, 13, 22, 9, 16, 10, 7, 12, 20, 3]) { for (;;) { const b = dir[k & ((1 << G2) - 1)]; if (b.k.length < 3) { b.k.push(k); show(`insert ${k} = ${k.toString(2).padStart(5, "0")}`, b, 0.75); break; } show(`${k}: bucket is full`, b, 0.8); if (b.d === G2) { dir = [...dir, ...dir]; G2++; show("double the directory", b, 1); } const n = { id: id++, d: b.d + 1, k: [] }; b.d++; const old = b.k; b.k = []; dir = dir.map((q, i) => (q === b && (i >> (b.d - 1)) & 1 ? n : q)); old.forEach((q) => ((q >> (b.d - 1)) & 1 ? n : b).k.push(q)); show("split by one more bit", b, 0.9); } }
  })],
  ["Linear hashing split pointer", "Buckets split one at a time in a fixed order, so the table grows without ever doubling at once.", film((F, s, c, p) => {
    let lv = 0, sp = 0; const N0 = 2; let B = range(N0, () => []); const A = (k) => { const m = N0 << lv; let i = k % m; if (i < sp) i = k % (2 * m); return i; };
    const show = (msg, k, hot, d = 0.6) => { const n = B.length, w = min(34, 232 / n), X = (i) => 130 + (i - n / 2) * w; B.forEach((l, i) => { F.box("b" + i, X(i) + 1, 40, w - 3, 104, { fill: i === hot ? s.tint(p[1], 0.18) : c.raised, stroke: i === hot ? p[1] : c.line }); F.text("i" + i, X(i) + w / 2, 154, i, { tc: c.muted }); l.forEach((v, j) => F.box("k" + v, X(i) + 3, 124 - j * 19, w - 7, 17, { r: 2, stroke: null, fill: s.tint(j > 1 ? p[2] : c.accent, 0.35), t: v, z: 10 })); }); F.line("sp", X(sp) + w / 2, 18, X(sp) + w / 2, 37, { ar: 1, stroke: c.ink, lw: 2 }); F.text("st", X(sp) + w / 2, 11, "next split", { z: 9.6, tc: c.muted }); F.cut(d, msg); };
    show("two buckets", null, -1, 0.5); let n = 0; for (const k of [6, 11, 3, 8, 15, 22, 5, 12, 9, 18, 27, 14]) { const i = A(k); B[i].push(k); n++; show(`insert ${k} in bucket ${i}`, k, -1, 0.5); if (n / B.length > 1.6) { const m = N0 << lv; show("too full: split the next bucket", null, sp, 0.7); B.push([]); const old = B[sp]; B[sp] = []; const a = sp; sp++; if (sp === m) { sp = 0; lv++; } old.forEach((q) => B[q % (2 * m)].push(q)); show(`bucket ${a} shares with ${a + m}`, null, a, 0.8); } }
  })],
  ["Incremental rehash", "A bigger table is filled a little with each request, so no single request has to pay for the whole move.", film((F, s, c, p) => {
    let A = range(6, () => []), B = null, mv = 0; const all = (T2) => T2.flat().length; const show = (msg, k, d = 0.7) => { F.text("a", 14, 14, "old table", { al: "left", f: "serif", z: 12, tc: c.muted }); A.forEach((l, i) => { F.box("a" + i, 14 + i * 38.6, 24, 35, 40, { fill: B && i < mv ? null : c.raised, stroke: c.line, a: B && i < mv ? 0.5 : 1 }); l.forEach((v, j) => F.box("k" + v, 17 + i * 38.6 + (j % 2) * 15, 27 + floor(j / 2) * 17, 14, 15, { r: 2, stroke: null, fill: s.tint(c.accent, v === k ? 0.6 : 0.28), t: v, z: 9.6 })); }); if (B) { F.text("b", 14, 84, "new table", { al: "left", f: "serif", z: 12, tc: c.muted }); B.forEach((l, i) => { F.box("b" + i, 14 + i * 19.4, 94, 17.4, 56, {}); l.forEach((v, j) => F.box("k" + v, 15.5 + i * 19.4, 133 - j * 17, 14.4, 15, { r: 2, stroke: null, fill: s.tint(v === k ? p[1] : p[3], v === k ? 0.6 : 0.3), t: v, z: 9.6 })); }); } F.cut(d, msg); };
    const ks = [14, 7, 27, 40, 33, 18, 9, 52, 23, 46]; show("six buckets", null, 0.4); ks.forEach((k) => { A[k % 6].push(k); show(`insert ${k}`, k, 0.25); }); B = range(12, () => []); show("start a table twice as big", null, 1); for (const k of [31, 20, 5, 66, 71, 38]) { B[k % 12].push(k); show(`insert ${k} into the new table`, k, 0.55); A[mv].forEach((q) => B[q % 12].push(q)); A[mv] = []; mv++; show(`and move bucket ${mv - 1}`, k, 0.6); } show("the old table is empty: drop it", null, 0.8); void all;
  })],
  ["Two level perfect hashing", "Each bucket with n keys gets its own table of n squared slots and a hash function without collisions.", film((F, s, c, p) => {
    const P = 101, keys = [10, 22, 37, 52, 60, 70, 72, 75], M = 6, h1 = (k) => ((3 * k + 42) % P) % 9 % M, B = range(M, () => []); const pick = (l) => { const m = l.length ** 2; for (let a = 1; a < P; a++) { const u = new Set(l.map((k) => ((a * k) % P) % m)); if (u.size === l.length) return [a, m]; } };
    const show = (n, lv, msg, d = 0.5) => { for (let i = 0; i < M; i++) { const y = 14 + i * 25.5; F.box("b" + i, 14, y, 24, 21, { fill: c.raised, t: i, tc: c.muted }); if (B[i].length && lv > i) { const [a, m] = pick(B[i]), w = min(20, 196 / m); for (let j = 0; j < m; j++) F.box(`s${i}.${j}`, 48 + j * w, y, w - 1.5, 21, { r: 2 }); B[i].forEach((k) => F.box("k" + k, 48 + (((a * k) % P) % m) * w + 1, y + 1, w - 3.5, 19, { r: 2, stroke: null, fill: s.tint(c.accent, 0.4), t: k, z: 10 })); F.line("l" + i, 38, y + 10.5, 47, y + 10.5, { stroke: c.faint }); } else B[i].forEach((k, j) => F.box("k" + k, 48 + j * 23, y + 1, 20, 19, { r: 2, stroke: null, fill: s.tint(p[1], 0.35), t: k, z: 10 })); } F.cut(d, msg); };
    show(0, 0, "level one: ordinary buckets", 0.5); keys.forEach((k, i) => { B[h1(k)].push(k); show(i, 0, `insert ${k}`, 0.35); }); show(0, 0, "some buckets have collisions", 1); for (let i = 1; i <= M; i++) if (B[i - 1].length) show(0, i, B[i - 1].length > 1 ? `${B[i - 1].length} keys: ${B[i - 1].length ** 2} slots, no collision` : "one key: one slot", 0.8);
  })],
  ["Swiss table control bytes", "Seven hash bits per slot are compared for a whole group at once, so most keys are never touched.", film((F, s, c, p) => {
    const hx = (k) => { let h = Math.imul(k ^ 0x9e37, 2654435761) >>> 0; return h >>> 25; }, G2 = range(16, (i) => ([3, 9, 14].includes(i) ? null : [512, 87, 340, 0, 911, 640, 275, 133, 702, 0, 458, 829, 96, 571, 0, 384][i])), key = 829, tag = hx(key); const show = (lv, msg, d = 1.2) => { F.text("q", 14, 18, `find ${key}`, { al: "left", z: 13 }); F.text("t", 246, 18, `tag ${tag.toString(16).padStart(2, "0")}`, { al: "right", z: 13, tc: p[1] }); G2.forEach((k, i) => { const x = 14 + (i % 8) * 29.2, y = 40 + floor(i / 8) * 66, h = k === null ? null : hx(k), m = h === tag; F.box("c" + i, x, y, 27, 17, { r: 2, ...(lv > 0 ? (m ? F.on(p[1]) : { fill: s.tint(c.faint, 0.15) }) : { fill: c.raised }), t: h === null ? "--" : h.toString(16).padStart(2, "0") }); F.box("k" + i, x, y + 19, 27, 24, { r: 2, ...(lv > 1 && m ? F.soft(k === key ? c.accent : p[1], 0.35) : {}), t: k ?? "", tc: lv > 1 && m ? c.ink : c.faint }); }); F.cut(d, msg); };
    show(0, "one control byte above each slot", 1.4); show(1, "compare 16 bytes in one instruction", 1.6); show(2, "check the full key only on a match", 1.4);
  }), { src: "https://abseil.io/about/design/swisstables" }],
  ["Bloom filter bits", "Each word sets three bits; if any of its bits is 0 the word was never added, if all are 1 it may have been.", film((F, s, c, p) => {
    const M = 24, B = Array(M).fill(0), H = (w) => { let h = 2166136261; for (const q of w) h = Math.imul(h ^ q.charCodeAt(0), 16777619); h = (h ^ (h >>> 15)) >>> 0; const a = h % M, b = 1 + ((h >>> 8) % 11) * 2; return [a, (a + b) % M, (a + 2 * b) % M]; };
    const show = (w, on, col, msg, d) => { for (let i = 0; i < M; i++) F.box("b" + i, 14 + i * 9.75, 92, 8.4, 26, { r: 1.5, stroke: on.includes(i) ? col : c.line, lw: on.includes(i) ? 2 : 1, fill: B[i] ? s.tint(c.accent, 0.7) : null }); if (w) { F.text("w", 130, 26, w, { f: "serif", z: 18, tc: col }); on.forEach((i, j) => F.line("l" + j, 130, 38, 18.2 + i * 9.75, 90, { ar: 1, stroke: col })); } F.text("n", 130, 140, `${B.reduce((a, b) => a + b)} of ${M} bits are 1`, { tc: c.muted }); F.cut(d, msg); };
    show("", [], c.accent, "24 bits, all 0", 0.5); for (const w of ["oak", "pine", "maple", "birch"]) { show(w, H(w), c.accent, `add ${w}`, 0.7); H(w).forEach((i) => (B[i] = 1)); show(w, H(w), c.accent, "set its three bits", 0.7); } for (const w of ["pine", "elm", "cedar", "ash", "willow", "rowan", "beech", "aspen"]) { const h = H(w), m = h.every((i) => B[i]), t = ["oak", "pine", "maple", "birch"].includes(w); show(w, h, m ? (t ? c.accent : p[2]) : p[1], m ? (t ? "all ones: probably there" : "all ones by chance: false positive") : "a zero bit: surely not there", 1.2); }
  })],
  ["Bloom filter false positives", "Measured and predicted error for 1, 2, 4 and 8 hash functions as the filter fills up.", live(() => {
    const M = 512, K = [1, 2, 4, 8], F2 = K.map(() => new Uint8Array(M)), r = rng(90), pts = K.map(() => []), st = { K, pts, M, n: 0 };
    st.run = (function* () { for (let n = 0; n <= 256; n++) { K.forEach((k, i) => { if (n) for (let j = 0; j < k; j++) F2[i][floor(r() * M)] = 1; if (n % 4 === 0) { let h = 0; for (let q = 0; q < 400; q++) { let ok = 1; for (let j = 0; j < k && ok; j++) ok = F2[i][floor(r() * M)]; h += ok; } pts[i].push([n, h / 400]); } }); st.n = n; yield; } })(); return st;
  }, (g, s, st) => { const c = s.c, X = (n) => 34 + (n / 256) * 200, Y = (v) => 152 - (v / 0.9) * 128; ln(g, 34, 152, 236, 152, c.faint); ln(g, 34, 152, 34, 20, c.faint); [0, 0.25, 0.5].forEach((v) => { tx(g, s, v ? String(v).slice(1) : "0", 28, Y(v), { al: "right", c: c.muted, z: 9.6 }); ln(g, 34, Y(v), 236, Y(v), c.line, 0.6); }); st.K.forEach((k, i) => { const col = s.p[[2, 3, 0, 1][i]]; path(g, range(65, (j) => [X(j * 4), Y((1 - Math.exp((-k * j * 4) / st.M)) ** k)]), s.a(col, 0.35), 1); st.pts[i].forEach(([n, v]) => dot(g, X(n), Y(v), 1.5, col)); tx(g, s, `k = ${k}`, 42, 26 + i * 14, { al: "left", c: col }); }); tx(g, s, "items in 512 bits", 236, 163, { al: "right", c: c.muted }); cap(g, s, "dots: measured, lines: theory"); }, 7)],
  ["Cuckoo filter fingerprints", "Only a short fingerprint is stored, in one of two buckets, so items can also be deleted.", film((F, s, c, p) => {
    const M = 8, B = range(M, () => []), hh = (x) => (Math.imul(x + 1, 2654435761) >>> 0) >>> 8, fp = (k) => 16 + (hh(k * 7 + 3) % 239), i1 = (k) => hh(k) % M, alt = (i, f) => (i ^ (hh(f) % M)) % M; let id = 0;
    const show = (a, b, msg, hand, d = 0.8) => { for (let i = 0; i < M; i++) { const y = 12 + i * 19.5; F.text("i" + i, 72, y + 8.5, i, { tc: i === a || i === b ? p[1] : c.faint }); for (let j = 0; j < 4; j++) F.box(`s${i}.${j}`, 84 + j * 34, y, 31, 17, { r: 2, stroke: i === a || i === b ? p[1] : c.line }); B[i].forEach((q, j) => F.box("f" + q.id, 85 + j * 34, y + 1, 29, 15, { r: 2, stroke: null, fill: s.tint(c.accent, 0.35), t: q.f.toString(16) })); } if (hand) F.box("f" + hand.id, 14, 78, 36, 20, { ...F.on(p[1]), t: hand.f.toString(16), z: 11 }); F.cut(d, msg); };
    show(-1, -1, "eight buckets of four", null, 0.5); for (const k of [5, 18, 27, 33, 41, 56, 64, 72, 85, 91]) { const q = { id: id++, f: fp(k) }, a = i1(k), b = alt(a, q.f); show(a, b, `key ${k}: bucket ${a} or ${b}`, q, 0.7); B[B[a].length <= B[b].length ? a : b].push(q); show(a, b, "store the fingerprint", null, 0.45); } const a = i1(27), f = fp(27), b = alt(a, f); show(a, b, "delete 27: look in its two buckets", null, 1); for (const i of [a, b]) { const j = B[i].findIndex((q) => q.f === f); if (j >= 0) { B[i].splice(j, 1); break; } } show(a, b, "remove one matching fingerprint", null, 1);
  })],
  ["Probe length against load", "Average probes for a missing key in a real table: fine at half full, terrible near full.", live(() => {
    const M = 1024, T2 = new Uint8Array(M), D = new Uint8Array(M), r = rng(6), a = [], b = [], st = { a, b, T2, n: 0 }; st.run = (function* () { for (let n = 1; n < 940; n++) { let i = floor(r() * M); while (T2[i]) i = (i + 1) % M; T2[i] = 1; let q = floor(r() * M), e = 1 + 2 * floor(r() * 512); while (D[q]) q = (q + e) % M; D[q] = 1; st.n = n; if (n % 10 === 0) { let tot = 0; for (let z = 0; z < M; z++) { let y = z, k = 1; while (T2[y]) { y = (y + 1) % M; k++; } tot += k; } let td = 0; for (let z = 0; z < 500; z++) { let y = floor(r() * M), e2 = 1 + 2 * floor(r() * 512), k = 1; while (D[y]) { y = (y + e2) % M; k++; } td += k; } a.push([n / M, tot / M]); b.push([n / M, td / 500]); } if (n % 5 === 0) yield; } })(); return st;
  }, (g, s, st) => { const c = s.c, X = (v) => 30 + v * 214, Y = (v) => 122 - (min(v, 30) / 30) * 104; for (let i = 0; i < 1024; i++) if (st.T2[i]) { g.fillStyle = c.accent; g.fillRect(30 + (i / 1024) * 214, 138, 0.3, 14); } rr(g, 30, 138, 214, 14, 1, null, c.faint, 0.7); ln(g, 30, 122, 244, 122, c.faint); ln(g, 30, 122, 30, 16, c.faint); [[st.a, s.p[1], "linear probing"], [st.b, s.p[0], "double hashing"]].forEach(([l, col, n], i) => { path(g, l.map(([x, y]) => [X(x), Y(y)]), col, 1.8); tx(g, s, n, 38, 22 + i * 14, { al: "left", c: col }); }); tx(g, s, "30", 25, 18, { al: "right", c: c.muted }); tx(g, s, "0", 25, 122, { al: "right", c: c.muted }); cap(g, s, `${round((st.n / 1024) * 100)}% full, clusters below`); }, 7)],
]);

// ---- rows and columns --------------------------------------------------------------------------
const ROWS = [["ada", "UK", 36], ["blaise", "FR", 39], ["carl", "DE", 77], ["emmy", "DE", 53], ["kurt", "AT", 71], ["alan", "UK", 41]];
const cellFill = (s, j) => ({ stroke: null, fill: s.tint([s.p[0], s.p[1], s.p[3]][j], 0.25) });
const rowsCols = group("Rows and columns", [
  ["Row store turns into column store", "The same table written to disk by rows, then by columns; the cells are equal, only the order changes.", film((F, s, c, p) => {
    const P = (mode, i, j) => (mode === 0 ? [50 + j * 54, 14 + i * 16, 52] : (() => { const n = mode === 1 ? i * 3 + j : j * 6 + i; return [15 + (n % 6) * 39, 122 + floor(n / 6) * 16, 37]; })());
    const show = (m, k, msg, d) => { ROWS.forEach((r, i) => r.forEach((v, j) => { const n = m === 1 ? i * 3 + j : j * 6 + i, q = n < k ? m : 0, [x, y, w] = P(q, i, j); F.box(`c${i}.${j}`, x, y, w, 14, { ...cellFill(s, j), r: 2, t: v, z: 9.6 }); if (q) F.box(`g${i}.${j}`, 50 + j * 54, 14 + i * 16, 52, 14, { r: 2, stroke: c.line, fill: null, a: 0.6 }); })); F.box("disk", 13, 119, 236, 51, { fill: null, stroke: c.faint }); F.cut(d, msg); };
    show(0, 0, "a table with three columns", 1); for (let k = 3; k <= 18; k += 3) show(1, k, "row store: one row after another", 0.35); show(1, 18, "good for reading whole rows", 1.2); show(0, 0, "the same table again", 0.7); for (let k = 6; k <= 18; k += 6) show(2, k, "column store: one column after another", 0.55); show(2, 18, "good for scans, and equal types pack well", 1);
  })],
  ["Column scan reads less", "To average one column of eight, a row store still loads every page, a column store loads one in eight.", live(() => { const st = { n: 0 }; st.run = (function* () { for (; st.n < 96; st.n++) yield; })(); return st; }, (g, s, st) => {
    const c = s.c, n = st.n; [[14, "row store"], [138, "column store"]].forEach(([x0, t], k) => { tx(g, s, t, x0, 16, { al: "left" }); for (let i = 0; i < 128; i++) { const col = k ? floor(i / 16) : i % 8, r = floor(i / 8), want = col === 2, read = k ? want && (i % 16) < (n / 96) * 16 * 1 : r < (n / 96) * 16; rr(g, x0 + (i % 8) * 13.4, 28 + r * 7.6, 12, 6.2, 1, read ? (want ? c.accent : s.tint(s.p[1], 0.45)) : want ? s.tint(c.accent, 0.25) : c.raised); } tx(g, s, `${k ? min(2, ceil((n / 96) * 2)) : ceil((n / 96) * 16)} of 16 pages`, x0, 163, { al: "left", c: k ? c.accent : s.p[1] }); }); cap(g, s, "green is needed, orange is wasted");
  }, 5)],
  ["PAX page layout", "Rows stay on the same page, but inside the page each column sits in its own small block.", film((F, s, c, p) => {
    const show = (m, msg, d = 1.5) => { for (let q = 0; q < 2; q++) { F.box("P" + q, 14 + q * 120, 18, 112, 140, { fill: c.raised, stroke: c.faint }); F.text("t" + q, 70 + q * 120, 168, `page ${q + 1}`, { tc: c.muted, z: 9.6 }); } for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) { let x, y; if (m === 0) { const q = floor(i / 6), n = (i % 6) * 3 + j; x = 20 + q * 120 + (n % 3) * 34; y = 26 + floor(n / 3) * 21; } else if (m === 1) { const n = j * 12 + i, q = floor(n / 18), l = n % 18; x = 20 + q * 120 + (l % 3) * 34; y = 26 + floor(l / 3) * 21; } else { const q = floor(i / 6), l = i % 6; x = 20 + q * 120 + (l % 3) * 34; y = 26 + j * 44 + floor(l / 3) * 19; } F.box(`c${i}.${j}`, x, y, 32, 17, { ...F.soft(p[[0, 1, 3][j]], i === 4 ? 0.7 : 0.25), stroke: null, r: 2, t: `${"abc"[j]}${i + 1}`, z: 9.6 }); } F.cut(d, msg); };
    show(0, "rows: a scan of a reads everything"); show(1, "columns: row 5 is spread over pages"); show(2, "PAX: one page per row group, columns inside");
  }), { src: "https://www.vldb.org/conf/2001/P169.pdf" }],
  ["Dictionary encoding", "Repeated strings are replaced by small codes, and each distinct string is stored once.", film((F, s, c, p) => {
    const L = ["Paris", "Rome", "Paris", "Oslo", "Rome", "Paris", "Oslo", "Paris"], D = []; const show = (k, msg, d = 0.85) => { L.forEach((w, i) => { const y = 16 + i * 19, on = i < k; F.box("w" + i, 14, y, 56, 17, { ...(i === k - 1 ? F.soft(p[1], 0.3) : on ? { tc: c.faint } : { fill: c.raised }), t: w, r: 2 }); if (on) F.box("c" + i, 104, y, 26, 17, { ...F.soft(p[D.indexOf(w) % 6], 0.4), t: bits(D.indexOf(w), 2).join(""), r: 2 }); }); D.forEach((w, i) => { F.box("d" + w, 180, 42 + i * 26, 62, 22, { ...F.soft(p[i], 0.3), t: w }); F.text("n" + w, 170, 53 + i * 26, bits(i, 2).join(""), { tc: c.muted, al: "right" }); }); F.text("dt", 211, 28, "dictionary", { f: "serif", z: 12, tc: c.muted }); if (k > 0 && k <= 8) F.line("l", 131, 24.5 + (k - 1) * 19, 152, 53 + D.indexOf(L[k - 1]) * 26, { ar: 1, stroke: p[D.indexOf(L[k - 1])] }); F.cut(d, msg); };
    show(0, "eight strings"); L.forEach((w, i) => { const n = !D.includes(w); if (n) D.push(w); show(i + 1, n ? `${w} is new: next code` : `${w} is known: code ${bits(D.indexOf(w), 2).join("")}`); }); show(9, "2 bits per row plus three strings", 1);
  })],
  ["Run length encoding of a sorted column", "Sorting first makes long runs, and a run costs only a value and a count.", film((F, s, c, p) => {
    const r = rng(3), A = range(24, (i) => ({ i, v: floor(r() * 4) })); const runs = (l) => l.reduce((o, q) => { const e = o[o.length - 1]; if (e && e.v === q.v) e.n++; else o.push({ v: q.v, n: 1 }); return o; }, []); const show = (l, k, tag, msg, d = 1) => { l.forEach((q, i) => F.box("a" + q.i, 14 + i * 9.7, 30, 9, 34, { r: 1, stroke: null, fill: s.tint(p[q.v], 0.65) })); const R = runs(l); let x = 0; R.slice(0, k).forEach((q, i) => { const w = R.length > 8 ? 25 : 48, X = 14 + (i % (R.length > 8 ? 9 : 4)) * (w + 1), Y = 90 + floor(i / 9) * 26; F.box(`${tag}r${i}`, X, Y, w - 1, 21, { ...F.soft(p[q.v], 0.3), t: `${"ABCD"[q.v]}${q.n > 1 || w > 30 ? "x" + q.n : ""}`, z: w > 30 ? 12 : 10 }); x += q.n; }); F.text("t", 14, 18, "24 values", { al: "left", tc: c.muted }); F.text("n", 246, 18, `${R.length} runs`, { al: "right", tc: p[1] }); F.cut(d, msg); };
    show(A, 0, "u", "a column in arrival order"); show(A, 99, "u", "short runs do not help", 1.5); const S = [...A].sort((a, b) => a.v - b.v || a.i - b.i); show(S, 0, "s", "sort the column", 1.2); show(S, 99, "s", "four runs hold everything", 1.2);
  })],
  ["Frame of reference bit packing", "Subtract the smallest value, and the rest fits in a few bits instead of thirty two.", film((F, s, c, p) => {
    const V = [1042, 1047, 1040, 1053, 1045, 1051], m = 1040; const show = (st, msg, d = 1.5) => { V.forEach((v, i) => { const y = 34 + i * 20, t = st > 0 ? v - m : v; F.box("v" + i, 14, y, 42, 17, { fill: c.raised, t, z: 10.5, r: 2 }); const n = st > 1 ? 4 : 32, B = bits(t, 32); B.forEach((b, j) => { const keep = j >= 28, k = i * 4 + j - 28; if (st < 2) F.box(`b${i}.${j}`, 64 + j * 5.7, y + 2, 4.9, 13, { r: 0.5, stroke: null, fill: b ? (st ? c.accent : p[1]) : c.raised }); else if (keep) F.box(`b${i}.${j}`, st > 2 ? 64 + (k % 12) * 13 : 64 + j * 5.7, st > 2 ? 60 + floor(k / 12) * 26 : y + 2, st > 2 ? 12 : 4.9, st > 2 ? 22 : 13, { r: 1, stroke: null, fill: s.tint(b ? c.accent : c.faint, b ? 1 : 0.25), ...(st > 2 ? { t: b, tc: b ? c.panel : c.muted } : {}) }); void n; }); }); if (st > 0) F.box("base", 170, 12, 76, 17, { ...F.soft(p[1], 0.25), t: `base ${m}` }); F.text("h", 14, 20, ["6 x 32 bits", "small offsets", "only 4 bits matter", "24 bits + base"][st], { al: "left", tc: c.muted }); F.cut(d, msg); };
    show(0, "nearby numbers share their high bits"); show(1, "subtract the minimum"); show(2, "drop the leading zeros"); show(3, "pack what is left", 1);
  })],
  ["Zone maps skip blocks", "Each block remembers its minimum and maximum, so a filter can rule out whole blocks unread.", film((F, s, c, p) => {
    const r = rng(10), B = range(8, (b) => range(5, () => floor(b * 11 + r() * 20))), Z = B.map((b) => [min(...b), max(...b)]), lo = 38, hi = 47; const X = (v) => 60 + (v / 100) * 184;
    const show = (k, msg, d = 0.55) => { F.box("q", X(lo), 12, X(hi) - X(lo), 152, { fill: s.tint(p[1], 0.13), stroke: null, r: 0 }); B.forEach((b, i) => { const y = 16 + i * 18.5, ok = Z[i][1] >= lo && Z[i][0] <= hi, seen = i < k; F.text("n" + i, 12, y + 7, `block ${i}`, { al: "left", tc: seen && !ok ? c.faint : c.muted, z: 9.6 }); F.box("z" + i, X(Z[i][0]), y, X(Z[i][1]) - X(Z[i][0]), 14, { r: 7, ...(seen ? (ok ? F.soft(c.accent, 0.35) : { stroke: c.line, fill: null }) : { fill: c.raised }) }); if (seen && ok) b.forEach((v, j) => F.dot(`d${i}.${j}`, X(v), y + 7, 2.4, { stroke: null, fill: v >= lo && v <= hi ? p[1] : c.accent })); }); F.cut(d, msg); };
    show(0, `where value is ${lo} to ${hi}`, 1.2); for (let i = 1; i <= 8; i++) show(i, Z[i - 1][1] >= lo && Z[i - 1][0] <= hi ? `block ${i - 1} may match: read it` : `block ${i - 1} cannot match: skip`, 0.7); show(8, `${Z.filter((z) => z[1] >= lo && z[0] <= hi).length} of 8 blocks were read`, 0.8);
  })],
  ["Slotted page layout", "Slots grow from the front and records from the back, so records can move while their slot number stays.", film((F, s, c, p) => {
    const R = []; const U = 2.2, W = 232, X0 = 14; const end = () => R.filter((q) => q.live).reduce((a, q) => min(a, q.at), 100); const show = (msg, d = 0.9) => { F.box("pg", X0, 60, W, 44, { fill: c.panel, stroke: c.faint }); F.box("hd", X0 + 2, 62, 16, 40, { fill: c.raised, t: "H", tc: c.muted, stroke: null }); R.forEach((q, i) => { F.box("s" + i, X0 + 20 + i * 13, 62, 12, 40, { r: 2, stroke: null, fill: s.tint(q.live ? p[i % 6] : c.faint, 0.3), t: i, z: 10 }); if (q.live) { const x = X0 + W - 2 - (100 - q.at) * U + 0, w = q.n * U; F.box("r" + i, x, 62, w - 1.5, 40, { r: 2, ...F.soft(p[i % 6], 0.45), stroke: null, t: q.t, z: 10 }); F.line("l" + i, X0 + 26 + i * 13, 61, x + w / 2, 61, { stroke: p[i % 6], ar: 1, cv: -0.22 }); } }); const f = end() - 9 - R.length * 6; F.text("f", 130, 130, `free: ${max(0, f)}`, { tc: c.muted }); F.cut(d, msg); };
    const add = (t, n) => { R.push({ t, n, at: end() - n, live: 1 }); show(`insert ${t}`); }; show("an empty page", 0.5); add("ada", 13); add("blaise", 20); add("carl", 14); R[1].live = 0; show("delete record 1: a hole appears", 1.2); let at = 100; R.forEach((q) => { if (q.live) { at -= q.n; q.at = at; } }); show("compact: record 2 moves, its slot does not", 1.5); add("emmy", 15); 
  })],
  ["Column file with footer", "Row groups hold column chunks, and the footer at the end tells a reader exactly which bytes to fetch.", film((F, s, c, p) => {
    const show = (st, msg, d = 1.3) => { const x = 84; F.box("f", x - 4, 10, 100, 160, { fill: c.raised, stroke: c.faint }); for (let g2 = 0; g2 < 3; g2++) { const y = 14 + g2 * 42; F.text("g" + g2, x - 10, y + 19, `group ${g2 + 1}`, { al: "right", tc: st > 1 && g2 === 0 ? c.faint : c.muted, z: 9.6 }); for (let j = 0; j < 3; j++) { const hit = st > 2 && j === 1 && g2 > 0; F.box(`c${g2}.${j}`, x, y + j * 13, 92, 12, { r: 1.5, stroke: hit ? c.ink : null, ...(st > 1 && !hit ? { fill: s.tint(p[[0, 1, 3][j]], 0.1) } : { fill: s.tint(p[[0, 1, 3][j]], hit ? 0.7 : 0.35) }) }); } } F.box("ft", x, 142, 92, 24, { ...(st > 0 ? F.on(c.accent) : F.soft(c.accent, 0.2)), t: "footer" }); if (st > 0) F.line("a", 214, 154, 179, 154, { ar: 1, stroke: c.accent, lw: 2 }); if (st > 1) { F.text("s1", 188, 34, "max 12", { al: "left", tc: c.faint }); F.text("s2", 188, 76, "max 57", { al: "left" }); F.text("s3", 188, 118, "max 90", { al: "left" }); } F.cut(d, msg); };
    show(0, "three row groups, three columns"); show(1, "1. read the footer first"); show(2, "2. use the statistics: value > 40", 1.6); show(3, "3. fetch two chunks of one column", 1.2);
  }), { src: "https://parquet.apache.org/docs/file-format/" }],
]);

// ---- encodings and numbers -----------------------------------------------------------------------
const f32 = (x) => { const d = new DataView(new ArrayBuffer(4)); d.setFloat32(0, x); return d.getUint32(0); };
const toF32 = (b) => { const d = new DataView(new ArrayBuffer(4)); d.setUint32(0, b >>> 0); return d.getFloat32(0); };
const bitBox = (g, s, v, x, y, w, h, on) => { rr(g, x, y, w, h, 1.5, v ? on : s.c.raised, v ? null : s.c.line, 0.7); };
const encodings = group("Encodings and numbers", [
  ["Two's complement wheel", "Four bits on a circle: counting past 7 lands on minus 8, and subtracting is just turning back.", pic(null, (g, t, s) => {
    const c = s.c, st = t * 1.4, k = floor(st), e = ease((st - k) * 1.8), a = ((k + e) / 16) * TAU - PI / 2, cx = 130, cy = 88, v = (k + (e > 0.5 ? 1 : 0)) % 16;
    for (let i = 0; i < 16; i++) { const q = (i / 16) * TAU - PI / 2, neg = i > 7, on = i === v; dot(g, cx + 56 * cos(q), cy + 56 * sin(q), 9, on ? (neg ? s.p[1] : c.accent) : s.tint(neg ? s.p[1] : c.accent, 0.14)); tx(g, s, String(neg ? i - 16 : i), cx + 56 * cos(q), cy + 56.5 * sin(q), { c: on ? c.panel : c.ink }); tx(g, s, bits(i, 4).join(""), cx + 82 * cos(q) * 1.08, cy + 76 * sin(q), { c: on ? c.ink : c.faint, z: 9.6 }); }
    ln(g, cx, cy, cx + 40 * cos(a), cy + 40 * sin(a), c.ink, 2); dot(g, cx, cy, 3, c.ink); g.setLineDash([3, 3]); const q = (7.5 / 16) * TAU - PI / 2; ln(g, cx, cy, cx + 66 * cos(q), cy + 66 * sin(q), s.p[1], 1.2); g.setLineDash([]);
    cap(g, s, v === 8 ? "overflow: 7 + 1 = -8" : "each step adds one");
  })],
  ["Binary odometer", "Each wheel shows one bit; the last one turns at every step, the next at every second step.", pic(null, (g, t, s) => {
    const c = s.c, st = t * 1.6, k = floor(st) % 256, e = ease((st - floor(st)) * 2);
    for (let i = 0; i < 8; i++) { const w = 7 - i, a = (k >> w) & 1, b = ((k + 1) >> w) & 1, x = 22 + i * 27.4; g.save(); g.beginPath(); g.roundRect(x, 50, 24, 50, 4); g.clip(); g.fillStyle = c.raised; g.fillRect(x, 50, 24, 50); const m = a !== b ? e : 0; tx(g, s, String(a), x + 12, 75 - m * 50, { z: 26, c: a ? c.accent : c.faint }); if (m) tx(g, s, String(b), x + 12, 125 - m * 50, { z: 26, c: b ? c.accent : c.faint }); g.restore(); tx(g, s, String(2 ** w), x + 12, 114, { c: c.muted }); }
    tx(g, s, String((k + (e > 0.5 ? 1 : 0)) % 256), 130, 26, { z: 20 }); cap(g, s, "the sum of the lit powers of two");
  })],
  ["Float anatomy", "The 32 bits of a float: a sign, an exponent that picks the scale, and a fraction that picks the point.", film((F, s, c, p) => {
    const V = [1, 2, 3, 0.5, 0.15625, -6.25, 0.1, 16777216]; V.forEach((v) => { const b = bits(f32(v), 32).map((q) => q & 1), e = (f32(v) >>> 23) & 255, m = f32(v) & 0x7fffff; const col = (i) => (i === 0 ? p[1] : i < 9 ? p[3] : c.accent); b.forEach((q, i) => F.box("b" + i, 14 + i * 7.3, 40, 6.4, 26, { r: 1, stroke: q ? null : s.tint(col(i), 0.4), fill: q ? col(i) : null })); F.text("v", 130, 20, v, { z: 17 }); F.text("s", 14, 82, "sign", { al: "left", tc: p[1] }); F.text("e", 72, 82, "exponent", { al: "center", tc: p[3] }); F.text("m", 246, 82, "fraction", { al: "right", tc: c.accent }); F.text("f", 130, 112, `${v < 0 ? "-" : "+"} 2^${e - 127} x ${(1 + m / 2 ** 23).toFixed(6).replace(/0+$/, "").replace(/\.$/, "")}`, { z: 13 }); F.text("x", 130, 140, `stored: ${Number(toF32(f32(v)).toPrecision(9))}`, { tc: c.muted, z: 10.5 }); F.cut(1.7, v === 0.1 ? "0.1 has no exact binary form" : v === 16777216 ? "from here on, odd integers are lost" : "sign, power of two, fraction"); });
  })],
  ["Floating point spacing", "Representable numbers are dense near zero, and the gap doubles at every power of two.", pic(null, (g, t, s) => {
    const c = s.c, mb = 3, z = 0.5 + 0.5 * cos(t * 0.45), top = lerp(1.05, 8.4, ease(z) * 1), X = (v) => 16 + (v / top) * 228, y = 96; ln(g, 14, y, 248, y, c.ink, 1.2);
    for (let e = -6; e < 4; e++) for (let m = 0; m < 2 ** mb; m++) { const v = 2 ** e * (1 + m / 2 ** mb), x = X(v); if (x > 246) continue; ln(g, x, y - (m ? 14 : 28), x, y, m ? s.p[((e + 12) * 3) % 6 === 0 ? 0 : 0] : s.p[1], m ? 1 : 1.6); if (!m && x > 30 && (e >= -1 || top < 3) && (X(2 ** (e + 1)) - x > 22 || e === 3)) tx(g, s, e < 0 ? `1/${2 ** -e}` : String(2 ** e), x, y - 37, { c: s.p[1] }); }
    tx(g, s, "0", 16, y + 14, { c: c.muted }); for (let i = 1; i <= 8; i++) if (X(i) < 246) { ln(g, X(i), y, X(i), y + 5, c.faint); if (top < 3 || i % 2 === 0) tx(g, s, String(i), X(i), y + 14, { c: c.muted }); }
    tx(g, s, "8 steps between powers of two", 130, 138, { c: c.muted }); cap(g, s, "a tiny float with 3 fraction bits");
  })],
  ["Byte order in memory", "The number 0x0A0B0C0D is stored with its large end first or its small end first.", film((F, s, c, p) => {
    const B = ["0A", "0B", "0C", "0D"]; const show = (st, msg, d = 1.2) => { B.forEach((b, i) => { F.box("s" + i, 74 + i * 29, 14, 26, 24, { ...F.soft(p[[0, 3, 2, 1][i]], 0.35), t: b, z: 12 }); [[62, 0, "big"], [124, 1, "little"]].forEach(([y, k, n]) => { F.box(`c${k}.${i}`, 74 + i * 29, y, 26, 26, {}); F.text(`a${k}.${i}`, 87 + i * 29, y + 36, `+${i}`, { tc: c.faint, z: 9.6 }); F.text("n" + k, 14, y + 13, n, { al: "left", f: "serif", z: 13 }); const done = k ? st > 4 + i : st > i; F.box(`b${k}.${i}`, done ? 74 + (k ? 3 - i : i) * 29 : 74 + i * 29, done ? y : 14, 26, 26, { ...F.soft(p[[0, 3, 2, 1][i]], 0.35), t: b, z: 12, a: done ? 1 : 0 }); }); }); F.cut(d, msg); };
    show(0, "one 32 bit number"); for (let i = 1; i <= 4; i++) show(i, "big endian: high byte at the low address", 0.55); show(4, "the order people write", 0.7); for (let i = 5; i <= 8; i++) show(i, "little endian: low byte first", 0.55); show(8, "same value, mirrored bytes", 1);
  })],
  ["Gray code position disk", "Neighboring sectors differ in one ring only, so a sensor between two sectors is never far off.", pic(null, (g, t, s) => {
    const c = s.c, cx = 96, cy = 88, N = 32, a = -t * 0.35; for (let r = 0; r < 5; r++) for (let i = 0; i < N; i++) { const v = ((i ^ (i >> 1)) >> (4 - r)) & 1; if (!v) continue; g.beginPath(); g.arc(cx, cy, 24 + r * 12, a + (i / N) * TAU - 0.004, a + ((i + 1) / N) * TAU + 0.004); g.strokeStyle = c.accent; g.lineWidth = 11; g.lineCap = "butt"; g.stroke(); }
    dot(g, cx, cy, 78.5, null, c.faint); dot(g, cx, cy, 18, null, c.faint); const i = floor((((-a / TAU) % 1) + 1) % 1 * N), G2 = i ^ (i >> 1); for (let r = 0; r < 5; r++) dot(g, cx + 24 + r * 12, cy, 3, c.panel, s.p[1], 1.6);
    tx(g, s, bits(G2, 5).join(""), 219, 74, { z: 15, c: s.p[1] }); tx(g, s, "Gray", 219, 58, { c: c.muted }); tx(g, s, String(i), 219, 116, { z: 20 }); tx(g, s, "position", 219, 98, { c: c.muted }); cap(g, s, "five sensors read one radius");
  })],
  ["UTF-8 byte patterns", "The first bits of each byte say how long the character is, and the rest carry its code point.", film((F, s, c, p) => {
    for (const [ch, nm] of [["A", "1 byte"], ["ş", "2 bytes"], ["∀", "3 bytes"], ["𝔸", "4 bytes"]]) { const cp = ch.codePointAt(0), B = cp < 128 ? [cp] : cp < 2048 ? [192 | (cp >> 6), 128 | (cp & 63)] : cp < 65536 ? [224 | (cp >> 12), 128 | ((cp >> 6) & 63), 128 | (cp & 63)] : [240 | (cp >> 18), 128 | ((cp >> 12) & 63), 128 | ((cp >> 6) & 63), 128 | (cp & 63)], head = [1, 3, 4, 5]; for (const st of [0, 1]) { F.text("c", 46, 34, ch, { f: "serif", z: 32 }); F.text("u", 90, 28, `U+${cp.toString(16).toUpperCase().padStart(4, "0")}`, { al: "left", z: 13 }); F.text("n", 90, 46, nm, { al: "left", tc: c.muted }); B.forEach((b, r) => bits(b, 8).forEach((v, i) => { const h = r ? i < 2 : i < head[B.length - 1]; F.box(`b${r}.${i}`, 46 + i * 20, 68 + r * 26, 18, 22, { r: 2, ...(h ? F.soft(p[1], st ? 0.35 : 0.1) : F.soft(c.accent, st ? 0.12 : 0.3)), t: v, z: 11 }); })); B.forEach((b, r) => F.text("h" + r, 214, 79 + r * 26, b.toString(16).toUpperCase(), { al: "left", tc: c.muted })); F.cut(st ? 1.3 : 0.9, st ? "orange bits only tell the length" : "code point bits, spread over bytes"); } }
  })],
  ["Varint bytes", "Seven bits per byte carry the number, and the top bit says that more bytes follow.", film((F, s, c, p) => {
    for (const v of [5, 300, 70000]) { const n = max(1, ceil(v.toString(2).length / 7)), B = range(n, (i) => (v >> (7 * i)) & 127); for (let st = 0; st < 3; st++) { F.text("v", 130, 22, v, { z: 18 }); B.forEach((b, r) => { const W = 72, X = st < 2 ? 130 + ((n - 1) / 2 - r) * (W + 6) - W / 2 : 130 + (r - (n - 1) / 2) * (W + 6) - W / 2, y = st < 2 ? 56 : 104; bits(b, 7).forEach((q, i) => F.box(`b${r}.${i}`, X + 9 + i * 9, y, 8, 22, { r: 1.5, stroke: null, fill: s.tint(p[[0, 3, 4][r]], q ? 0.9 : 0.2), t: q, z: 10, tc: q ? c.panel : c.ink })); if (st > 0) F.box("m" + r, X, y, 8, 22, { r: 1.5, stroke: null, fill: s.tint(p[1], r < n - 1 ? 1 : 0.2), t: r < n - 1 ? 1 : 0, z: 10, tc: r < n - 1 ? c.panel : c.ink }); if (st > 1) F.text("h" + r, X + W / 2, y + 36, ((r < n - 1 ? 128 : 0) | b).toString(16).toUpperCase().padStart(2, "0"), { z: 13 }); }); F.cut(1.1, ["cut into groups of seven bits", "orange bit: 1 means more to come", `lowest group first: ${n} byte${n > 1 ? "s" : ""}, not 4`][st]); } }
  }), { src: "https://protobuf.dev/programming-guides/encoding/" }],
  ["Base64 regrouping", "Three bytes are 24 bits, read again as four groups of six, and each group becomes one letter.", film((F, s, c, p) => {
    const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"; for (const w of ["Man", "bit", "DNA"]) { const B = [...w].flatMap((q) => bits(q.charCodeAt(0), 8)); for (let st = 0; st < 3; st++) { [...w].forEach((q, i) => F.text("c" + i, 53 + i * 77, 24, q, { z: 20, f: "serif", tc: p[[0, 1, 3][i]] })); B.forEach((b, i) => { const gp = st ? floor(i / 6) : floor(i / 8); F.box("b" + i, st ? 16 + i * 9 + gp * 4.5 : 16 + i * 9 + gp * 6, 62, 8, 24, { r: 1.5, stroke: null, fill: s.tint(p[[0, 1, 3][floor(i / 8)]], b ? 0.85 : 0.18), t: b, z: 10, tc: b ? c.panel : c.ink }); }); if (st > 1) range(4, (i) => { const v = parseInt(B.slice(i * 6, i * 6 + 6).join(""), 2), x = 43 + i * 58.5; F.text("n" + i, x, 102, v, { tc: c.muted }); F.text("o" + i, x, 134, A[v], { z: 24, f: "serif" }); F.line("l" + i, x - 24, 91, x + 24, 91, { stroke: c.faint }); }); F.cut([0.9, 0.9, 1.5][st], ["three bytes", "cut every six bits", "look up each number in the alphabet"][st]); } }
  })],
  ["LZ77 sliding window", "A repeated piece is replaced by a pointer: go back this far and copy this many characters.", film((F, s, c, p) => {
    const T2 = "abracadabra abracad", out = []; let i = 0; const w = 12.2, show = (k, len, back, msg, d = 0.85) => { [...T2].forEach((ch, j) => F.box("c" + j, 14 + j * w, 44, w - 1, 22, { r: 1.5, stroke: null, z: 12, t: ch, fill: len && j >= k && j < k + len ? s.tint(p[1], 0.45) : len > 0 && back && j >= k - back && j < k - back + len ? s.tint(c.accent, 0.4) : j < k ? c.raised : null, tc: j < k + len ? c.ink : c.faint })); if (back) F.line("a", 14 + (k + len / 2) * w, 42, 14 + (k - back + len / 2) * w, 42, { ar: 1, cv: 0.35, stroke: p[1] }); let x = 14, y = 98; out.forEach((q, j) => { const W = q.length * 6 + 9; if (x + W > 248) { x = 14; y += 24; } F.box("o" + j, x, y, W, 20, { ...F.soft(q.length > 1 ? p[1] : c.accent, 0.18), t: q }); x += W + 3; }); F.cut(d, msg); };
    show(0, 0, 0, "text to pack", 0.6); while (i < T2.length) { let L = 0, B = 0; for (let j = 0; j < i; j++) { let l = 0; while (i + l < T2.length && T2[j + l] === T2[i + l]) l++; if (l >= L) { L = l; B = i - j; } } if (L >= 3) { out.push(`(${B},${L})`); show(i, L, B, `go back ${B}, copy ${L}`, 1.5); i += L; } else { out.push(T2[i]); show(i, 1, 0, "no match: write the letter", 0.4); i++; } } show(i, 0, 0, `${T2.length} letters became ${out.length} symbols`, 1);
  })],
  ["Time series XOR compression", "Consecutive measurements share most bits, so the XOR with the previous value is mostly zeros.", film((F, s, c, p) => {
    const V = [15.5, 15.5, 15.25, 15.375, 15.375, 15.5, 15.75]; const show = (x, k, msg, d) => { V.forEach((v, i) => { if (i >= k) return; const B = bits(x && i ? f32(v) ^ f32(V[i - 1]) : f32(v), 32).map((q) => q & 1), y = 28 + i * 18; F.text("v" + i, 12, y + 7, v, { al: "left" }); const a = B.indexOf(1), b = B.lastIndexOf(1); B.forEach((q, j) => { const u = x && i && (j < a || j > b || a < 0); F.box(`b${i}.${j}`, 60 + j * 5.8, y, 5, 14, { r: 0.5, stroke: null, fill: u ? s.tint(c.faint, 0.12) : q ? (x && i ? p[1] : c.accent) : c.line }); }); }); F.text("h", 246, 14, x ? "XOR with the row above" : "raw 32 bit floats", { al: "right", tc: c.muted }); F.cut(d, msg); };
    for (let k = 1; k <= 7; k++) show(0, k, "sensor values", 0.25); show(0, 7, "the high bits hardly change", 1.4); show(1, 7, "keep only the few bits that differ", 2);
  }), { src: "https://www.vldb.org/pvldb/vol8/p1816-teller.pdf" }],
  ["Struct padding", "Fields must start at multiples of their size, so changing their order can remove the gaps.", film((F, s, c, p) => {
    const f = { a: ["char", 1, 1], b: ["double", 8, 0], c: ["int", 4, 3], d: ["short", 2, 2], e: ["char", 1, 4] }; const show = (ord, k, msg, d = 0.8) => { let at = 0; const N = 32; for (let i = 0; i < N; i++) F.box("g" + i, 18 + (i % 8) * 28, 18 + floor(i / 8) * 28, 26, 25, { r: 2, stroke: s.tint(c.faint, 0.35) }); ord.slice(0, k).forEach((q) => { const [t, n, col] = f[q], st = ceil(at / n) * n; for (let i = at; i < st; i++) F.box("x" + i, 18 + (i % 8) * 28, 18 + floor(i / 8) * 28, 26, 25, { r: 2, fill: s.tint(c.faint, 0.3), stroke: null, t: "x", tc: c.faint }); F.box("f" + q, 18 + (st % 8) * 28, 18 + floor(st / 8) * 28, n * 28 - 2, 25, { r: 2, ...F.soft(p[col], 0.4), stroke: null, t: t }); at = st + n; }); if (k > 5) { const e = ceil(at / 8) * 8; for (let i = at; i < e; i++) F.box("x" + i, 18 + (i % 8) * 28, 18 + floor(i / 8) * 28, 26, 25, { r: 2, fill: s.tint(c.faint, 0.3), stroke: null, t: "x", tc: c.faint }); at = e; } F.text("n", 130, 150, `${at} bytes`, { z: 13 }); F.cut(d, msg); };
    for (let k = 1; k <= 6; k++) show(["a", "b", "c", "e", "d"], k, k > 5 ? "x marks bytes that hold nothing" : "fields in the order you wrote them", k > 5 ? 1.6 : 0.6); show(["b", "c", "d", "a", "e"], 6, "largest first: no gaps", 1.6);
  })],
  ["Eight bit weight quantization", "Numbers are snapped to 256 evenly spaced levels; here with few levels, so that the steps show.", pic(() => { const r = rng(27); return { v: range(40, (i) => 0.55 * sin(i * 0.31) + 0.35 * sin(i * 0.83 + 1) + (r() - 0.5) * 0.25) }; }, (g, t, s, { v }) => {
    const c = s.c, k = floor(t / 2.4) % 4, n = [2, 3, 4, 8][k], L = 2 ** n, e = ease(((t / 2.4) % 1) * 2.4), m = max(...v.map(abs)), st = (2 * m) / (L - 1), Y = (q) => 88 - (q / m) * 58; let err = 0;
    if (L <= 16) for (let i = 0; i < L; i++) ln(g, 14, Y(-m + i * st), 246, Y(-m + i * st), c.line, 0.7);
    v.forEach((q, i) => { const z = -m + round((q + m) / st) * st, x = 18 + i * 5.75; err += (z - q) ** 2; ln(g, x, Y(q), x, Y(lerp(q, z, e)), s.p[1], 1); dot(g, x, Y(lerp(q, z, e)), 2.2, c.accent); });
    tx(g, s, `${n} bits`, 14, 14, { al: "left", z: 13 }); tx(g, s, `rms error ${sqrt(err / 40).toFixed(4)}`, 246, 14, { al: "right", c: s.p[1] }); cap(g, s, n === 8 ? "at 8 bits the steps cannot be seen" : `${L} levels`);
  })],
]);

// ---- redundancy --------------------------------------------------------------------------------
const disks = (F, s, n, h, o = {}) => { const w = o.w || 40, g = o.g || 14, x0 = 130 - (n * w + (n - 1) * g) / 2; for (let i = 0; i < n; i++) { const dead = o.dead === i; F.box("D" + i, x0 + i * (w + g), o.y || 30, w, h, { r: 6, fill: dead ? s.tint(s.p[1], 0.1) : s.c.raised, stroke: dead ? s.p[1] : s.c.faint }); F.text("Dn" + i, x0 + i * (w + g) + w / 2, (o.y || 30) + h + 11, o.nm ? o.nm[i] : `disk ${i}`, { tc: dead ? s.p[1] : s.c.muted, z: 9.6 }); } return (d, r) => [x0 + d * (w + g) + 4, (o.y || 30) + 5 + r * 20, w - 8, 17]; };
const redundancy = group("Redundancy", [
  ["RAID 0 striping", "Blocks are dealt out to all disks, so reads run in parallel but one failure loses everything.", film((F, s, c, p) => {
    const show = (k, msg, d, dead = -1) => { const P = disks(F, s, 4, 86, { dead }); for (let i = 0; i < 16; i++) if (i < k) { const [x, y, w, h] = P(i % 4, floor(i / 4)); F.box("b" + i, x, y, w, h, { ...F.soft(p[floor(i / 4) % 4], i % 4 === dead ? 0.05 : 0.4), stroke: null, r: 2, t: i, tc: i % 4 === dead ? c.faint : c.ink }); } else F.box("b" + i, 14 + i * 14.6, 146, 13, 17, { r: 2, stroke: null, fill: s.tint(p[floor(i / 4) % 4], 0.4), t: i, z: 9.6 }); F.cut(d, msg); };
    show(0, "a file of 16 blocks", 0.8); for (let k = 4; k <= 16; k += 4) show(k, "one stripe on four disks", 0.7); show(16, "disk 2 fails: every stripe has a hole", 1.4, 2);
  })],
  ["RAID 1 mirroring", "Every block is on two disks; after a failure the copy keeps working and refills the new disk.", film((F, s, c, p) => {
    const show = (a, b, msg, d = 0.7, dead = -1, rd = -1) => { const P = disks(F, s, 2, 106, { w: 66, g: 46, dead }); [a, b].forEach((l, k) => l.forEach((v) => { const [x, y, w, h] = P(k, v); F.box(`b${k}.${v}`, x, y, w, h, { ...F.soft(p[v % 6], rd === v && dead !== k ? 0.8 : 0.35), stroke: null, r: 2, t: v, a: dead === k ? 0.25 : 1 }); })); F.cut(d, msg); };
    let L = []; for (let i = 0; i < 5; i++) { L = [...L, i]; show(L, L, "each write goes to both", 0.45); } show(L, L, "disk 0 fails", 1, 0); show(L, L, "reads go to the mirror", 1, 0, 3); let N = []; show(N, L, "a new empty disk", 0.7); for (let i = 0; i < 5; i++) { N = [...N, i]; show(N, L, "copy everything back", 0.4); } show(L, L, "two copies again", 0.5);
  })],
  ["RAID 5 parity rebuild", "Parity is the XOR of the other blocks, so any one lost disk can be computed back.", film((F, s, c, p) => {
    const r = rng(2), D = range(4, () => range(3, () => floor(r() * 16))), par = D.map((x) => x[0] ^ x[1] ^ x[2]); const cell = (row, d) => { const q = 3 - row; return d === q ? [par[row], 1] : [D[row][d < q ? d : d - 1], 0]; };
    const show = (rows, dead, back, hot, msg, d = 0.9) => { const P = disks(F, s, 4, 86, { dead: back < 4 ? dead : -1 }); for (let q = 0; q < rows; q++) for (let k = 0; k < 4; k++) { const gone = dead === k && q >= back, [x, y, w, h] = P(k, q), [v, isP] = cell(q, k); if (!gone) F.box(`b${q}.${k}`, x, y, w, h, { ...F.soft(isP ? p[1] : c.accent, hot === q ? 0.6 : 0.25), stroke: null, r: 2, t: bits(v, 4).join(""), z: 10 }); } if (hot >= 0) F.text("e", 130, 156, range(4).filter((k) => k !== dead).map((k) => bits(cell(hot, k)[0], 4).join("")).join(" ^ ") + ` = ${bits(cell(hot, dead)[0], 4).join("")}`, { z: 10.5 }); F.cut(d, msg); };
    for (let q = 1; q <= 4; q++) show(q, -1, 4, -1, "orange: parity, on a different disk each time", 0.6); show(4, 1, 0, -1, "disk 1 is gone", 1.2); for (let q = 0; q < 4; q++) show(4, 1, q + 1, q, "XOR of the other three", 1); show(4, 1, 4, -1, "nothing was lost", 0.6);
  })],
  ["Parity disk hot spot", "With one fixed parity disk every write hits it; rotating the parity spreads that load.", live(() => { const st = { a: Array(5).fill(0), b: Array(5).fill(0), n: 0, last: [0, 4, 0, 1] }, r = rng(51); st.run = (function* () { for (let i = 0; i < 400; i++) { const st2 = floor(r() * 50), d = floor(r() * 4), q = 4 - (st2 % 5); st.a[d]++; st.a[4]++; const e = d < q ? d : d + 1; st.b[e]++; st.b[q]++; st.last = [d, 4, e, q]; st.n++; yield; } })(); return st; }, (g, s, st) => {
    const c = s.c; [[st.a, 18, "RAID 4"], [st.b, 142, "RAID 5"]].forEach(([a, x0, n], k) => { tx(g, s, n, x0, 16, { al: "left" }); a.forEach((v, i) => { const h = (v / 400) * 118, on = st.last[k * 2] === i || st.last[k * 2 + 1] === i, x = x0 + i * 21; rr(g, x, 148 - h, 17, h, 2, k === 0 && i === 4 ? s.p[1] : s.tint(c.accent, 0.7)); rr(g, x, 152, 17, 7, 2, on ? c.ink : c.raised, c.faint, 0.6); }); ln(g, x0 - 2, 148.5, x0 + 103, 148.5, c.faint); }); cap(g, s, `writes per disk after ${st.n} updates`);
  }, 7)],
  ["Reed-Solomon points on a curve", "Three data points fix one parabola; extra points on it let any three of the five rebuild the rest.", film((F, s, c, p) => {
    const y = [6, 3, 2], f = (x) => y[0] * ((x - 2) * (x - 3)) / 2 - y[1] * (x - 1) * (x - 3) + y[2] * ((x - 1) * (x - 2)) / 2; const X = (v) => 24 + v * 38, Y = (v) => 110 - v * 9.5; const V = range(5, (i) => f(i + 1)); const show = (n, lost, curve, msg, d = 1.3) => { F.line("ax", 24, Y(0), 246, Y(0), { stroke: c.line }); if (curve) for (let i = 0; i < 40; i++) { const a = 0.6 + i * 0.12, b = a + 0.12; F.line("c" + i, X(a), Y(f(a)), X(b), Y(f(b)), { stroke: c.accent, lw: 1.6 }); } V.forEach((v, i) => { if (i >= n) return; const g2 = lost.includes(i); F.dot("p" + i, X(i + 1), Y(v), 5, g2 ? { stroke: p[1], fill: c.panel } : { fill: i < 3 ? c.ink : p[2], stroke: null }); F.text("t" + i, X(i + 1), 24, g2 ? "?" : v, { z: 13, tc: g2 ? p[1] : i < 3 ? c.ink : p[2] }); }); F.cut(d, msg); };
    show(3, [], 0, "data: 6, 3, 2"); show(3, [], 1, "one parabola passes through them"); show(5, [], 1, "store two more points of it"); show(5, [1, 2], 0, "two values are lost"); show(5, [1, 2], 1, "the three left fix the same curve", 1.4); show(5, [], 1, "read the lost values from it");
  })],
  ["Erasure coding against three copies", "Both layouts below survive two lost machines, but one stores 3 bytes per byte and the other 1.5.", film((F, s, c, p) => {
    const show = (dead, msg, d = 1.3) => { F.text("a", 14, 14, "three copies", { al: "left", f: "serif", z: 12 }); for (let i = 0; i < 12; i++) { const x = 14 + (i % 4) * 28, y = 26 + floor(i / 4) * 40; F.box("r" + i, x, y, 25, 34, { ...F.soft(p[i % 4], 0.35), t: "ABCD"[i % 4], z: 13, a: dead > 0 && (i === 1 || i === 9) ? 0.15 : 1 }); } F.text("x", 68, 158, "12 blocks", { tc: c.muted }); F.text("b", 146, 14, "4 + 2 code", { al: "left", f: "serif", z: 12 }); for (let i = 0; i < 6; i++) { const x = 146 + (i % 2) * 36, y = 26 + floor(i / 2) * 40, gone = dead > 0 && (i === 1 || i === 2); F.box("e" + i, x, y, 33, 34, { ...F.soft(i < 4 ? p[i] : c.faint, gone ? 0.05 : dead > 1 ? 0.6 : 0.35), t: "ABCDPQ"[i], z: 13, a: gone && dead < 3 ? 0.2 : 1 }); } F.text("y", 181, 158, "6 blocks", { tc: c.accent }); F.cut(d, msg); };
    show(0, "the same four data blocks"); show(1, "two machines fail in each"); show(2, "read any four of the six"); show(3, "and compute the missing two", 1);
  })],
  ["Hamming code finds the flipped bit", "Three parity checks over seven bits; the checks that fail spell the position of the error.", film((F, s, c, p) => {
    const C0 = [[62, 74], [100, 74], [81, 106]], col = [p[0], p[1], p[3]]; const pos = { 1: [44, 58], 2: [120, 58], 4: [81, 130], 3: [81, 66], 5: [62, 98], 6: [100, 98], 7: [81, 86] }; const enc = (d) => { const b = [0, 0, 0, d[0], 0, d[1], d[2], d[3]]; b[1] = b[3] ^ b[5] ^ b[7]; b[2] = b[3] ^ b[6] ^ b[7]; b[4] = b[5] ^ b[6] ^ b[7]; return b; };
    const show = (b, chk, bad, msg, d = 1.1) => { C0.forEach(([x, y], k) => F.dot("C" + k, x, y, 37, { fill: null, stroke: chk ? (synd(b)[k] ? p[1] : c.accent) : c.faint, lw: chk ? 2.2 : 1.2 })); for (let i = 1; i <= 7; i++) { const [x, y] = pos[i]; F.dot("b" + i, x, y, 9, { ...(b[i] ? F.on(i === bad ? p[1] : [1, 2, 4].includes(i) ? p[2] : c.ink) : { stroke: i === bad ? p[1] : c.faint }), t: b[i], z: 11 }); F.box("r" + i, 160 + (i - 1) * 12.4, 40, 11.4, 20, { r: 2, ...(i === bad ? F.soft(p[1], 0.5) : [1, 2, 4].includes(i) ? F.soft(p[2], 0.3) : { fill: c.raised }), t: b[i], z: 11 }); } if (chk) { const q = synd(b); ["1,3,5,7", "2,3,6,7", "4,5,6,7"].forEach((t, k) => { F.text("s" + k, 160, 82 + k * 16, t, { al: "left", tc: c.muted }); F.text("v" + k, 240, 82 + k * 16, q[k] ? "odd" : "even", { al: "right", tc: q[k] ? p[1] : c.accent }); }); F.text("sy", 200, 138, `position ${q[2]}${q[1]}${q[0]} = ${q[0] + 2 * q[1] + 4 * q[2]}`, { z: 10 }); } F.cut(d, msg); };
    const synd = (b) => [b[1] ^ b[3] ^ b[5] ^ b[7], b[2] ^ b[3] ^ b[6] ^ b[7], b[4] ^ b[5] ^ b[6] ^ b[7]];
    for (const [d, e] of [[[1, 0, 1, 1], 6], [[0, 1, 1, 0], 3]]) { const b = enc(d); show(b, 1, 0, "each circle holds an even count of ones"); const x = [...b]; x[e] ^= 1; show(x, 0, e, "noise flips one bit"); show(x, 1, e, "the odd circles point to the bit", 1.7); show(b, 1, 0, "flip it back"); }
  })],
  ["CRC long division", "The message is divided by a fixed bit pattern with XOR, and the remainder travels as a check.", film((F, s, c, p) => {
    const msg = [1, 0, 1, 0, 0, 1, 0, 1], G2 = [1, 0, 1, 1], w = [...msg, 0, 0, 0], q = 17, X = (i) => 34 + i * q; let row = 0; const L = []; const show = (txt, d = 0.8) => { L.forEach((r) => r.b.forEach((v, i) => v !== null && F.text(`r${r.id}.${i}`, X(i), 20 + r.y * 15, v, { z: 12, tc: r.g ? p[1] : i > 7 ? c.accent : c.ink }))); F.cut(d, txt); };
    L.push({ id: 0, y: row++, b: [...w] }); show("message, then three zeros", 1); let id = 1; for (let i = 0; i < 8; i++) { if (!w[i]) continue; L.push({ id: id++, y: row++, g: 1, b: range(11, (j) => (j >= i && j < i + 4 ? G2[j - i] : null)) }); show("write 1011 under the first 1", 0.6); G2.forEach((v, j) => (w[i + j] ^= v)); L.push({ id: id++, y: row++, b: range(11, (j) => (j > i ? w[j] : null)) }); show("XOR", 0.6); } L.splice(1); row = 0; L.push({ id: 99, y: 2, b: [...msg, ...w.slice(8)] }); show(`remainder ${w.slice(8).join("")} replaces the zeros`, 1.6);
  })],
  ["Interleaving against scratches", "A scratch hits neighbors on the disc, but after sorting back it is one small error in each codeword.", film((F, s, c, p) => {
    const R = 6, C = 8, W = 26; const show = (mode, hurt, msg, d = 1.3) => { for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) { const n = mode ? k * R + r : r * C + k, bad = hurt && k * R + r >= 20 && k * R + r < 26, i = mode ? [n % 12, floor(n / 12)] : [k, r]; F.box(`b${r}.${k}`, mode ? 14 + i[0] * 19.5 : 26 + k * W, mode ? 34 + i[1] * 27 : 20 + r * 23, mode ? 18 : 24, mode ? 22 : 20, { r: 2, stroke: null, fill: bad ? p[1] : s.tint(p[r], 0.35), t: `${"abcdef"[r]}${k}`, z: 9.6, tc: bad ? c.panel : c.ink }); } F.cut(d, msg); };
    show(0, 0, "six codewords, one per row"); show(1, 0, "written column by column", 1.5); show(1, 1, "a scratch destroys six in a row", 1.5); show(0, 1, "back in rows: one error in each", 1.4);
  })],
]);

// ---- replication and sharding --------------------------------------------------------------------
const h32 = (x) => { let h = 2166136261; for (const q of String(x)) h = Math.imul(h ^ q.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; h = Math.imul(h, 3266489917); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const ringFilm = (V) => film((F, s, c, p) => {
  const keys = range(28, (i) => ({ i, a: h32("key" + i) })), nm = "ABCD"; const show = (on, msg, d = 1.3) => { const vs = on.flatMap((n) => range(V, (v) => ({ n, v, a: h32(`node${nm[n]}${v}`) }))).sort((a, b) => a.a - b.a), own = (a) => (vs.find((q) => q.a >= a) || vs[0]).n, cx = 104, cy = 90; F.dot("ring", cx, cy, 62, { fill: null, stroke: c.line, lw: 2 }); const cnt = [0, 0, 0, 0]; keys.forEach((k) => { const o = own(k.a), a = k.a * TAU - PI / 2; cnt[o]++; F.dot("k" + k.i, cx + 50 * cos(a), cy + 50 * sin(a), 3.6, { stroke: null, fill: p[[0, 1, 3, 2][o]] }); }); vs.forEach((q) => { const a = q.a * TAU - PI / 2; F.dot(`v${q.n}.${q.v}`, cx + 66 * cos(a), cy + 66 * sin(a), V > 1 ? 5 : 11, { fill: p[[0, 1, 3, 2][q.n]], stroke: c.panel, t: V > 1 ? "" : nm[q.n], tc: c.panel, z: 11 }); }); on.forEach((n) => { F.text("n" + n, 200, 46 + n * 24, nm[n], { z: 12, tc: p[[0, 1, 3, 2][n]] }); F.box("c" + n, 210, 40 + n * 24, cnt[n] * 2.4 + 1, 11, { r: 2, stroke: null, fill: p[[0, 1, 3, 2][n]] }); }); F.text("h", 194, 24, "keys", { al: "left", tc: c.muted }); F.cut(d, msg); };
  show([0, 1, 2], "a key belongs to the next node clockwise", 1.6); show([0, 1, 2, 3], V > 1 ? "D joins and takes a bit from everyone" : "D joins: only one arc changes", 1.8); show([0, 2, 3], V > 1 ? "B leaves and the others share its keys" : "B leaves: its neighbor gets all its keys", 1.8);
});
const replication = group("Replication and sharding", [
  ["Consistent hashing ring", "Nodes and keys share one circle, and a new node takes over only the arc in front of it.", ringFilm(1)],
  ["Virtual nodes on the hash ring", "Every machine appears many times on the ring, so load is more even and a change touches everyone a little.", ringFilm(9)],
  ["Resharding with modulo", "With key mod n, adding a fifth machine moves most of the keys at once.", film((F, s, c, p) => {
    const N = 24, ks = range(N, (i) => floor(h32("m" + i) * 900) + 100); const show = (n, old, msg, d = 1.6) => { const w = 232 / 5, cnt = Array(n).fill(0); let mv = 0; for (let i = 0; i < n; i++) { F.box("n" + i, 14 + i * w, 14, w - 4, 128, { fill: c.raised }); F.text("t" + i, 14 + i * w + w / 2 - 2, 152, i, { tc: c.muted }); } ks.forEach((k, i) => { const h = k % n, j = cnt[h]++, m = old && k % old !== h; if (m) mv++; F.box("k" + i, 17 + h * w + (j % 2) * 20, 122 - floor(j / 2) * 19, 19, 17, { r: 2, stroke: null, fill: s.tint(m ? p[1] : c.accent, 0.4), t: k, z: 9.6 }); }); F.cut(d, msg.replace("#", mv)); };
    show(4, 0, "24 keys on 4 machines"); show(5, 4, "5 machines: # of 24 keys moved", 2.2); show(5, 0, "consistent hashing would move about 5", 1);
  })],
  ["Rendezvous hashing", "Each machine gets a score for each key and the highest wins; without the winner, the second takes over.", film((F, s, c, p) => {
    const K = range(6, (i) => "k" + i), N = 5; const show = (k, dead, msg, d = 0.7) => { for (let n = 0; n < N; n++) F.text("n" + n, 72 + n * 38, 16, "ABCDE"[n], { z: 12, tc: n === dead ? c.faint : c.ink }); K.forEach((q, i) => { const y = 30 + i * 22, sc = range(N, (n) => (n === dead ? -1 : h32(`${q}/${n}`))), w = sc.indexOf(max(...sc)); F.text("k" + i, 26, y + 9, q, { z: 11, tc: c.muted }); if (i < k) sc.forEach((v, n) => { const o = h32(`${q}/${n}`); F.box(`c${i}.${n}`, 54 + n * 38, y, 36, 18, { r: 2, stroke: null, fill: n === dead ? s.tint(c.faint, 0.1) : n === w ? c.accent : s.tint(c.accent, 0.1), t: floor(o * 100), tc: n === dead ? c.faint : n === w ? c.panel : c.ink }); }); }); F.cut(d, msg); };
    for (let k = 0; k <= 6; k++) show(k, -1, "score = hash(key, machine)", 0.4); show(6, -1, "the best score in each row wins", 1.2); const w0 = range(N, (n) => K.filter((q) => range(N).every((m) => h32(`${q}/${m}`) <= h32(`${q}/${n}`))).length), d0 = w0.indexOf(max(...w0)); show(6, d0, `${"ABCDE"[d0]} fails: only its keys move`, 1.8);
  })],
  ["Range shard split", "Shards hold key ranges; when one gets too big or too hot it is cut in the middle and one half moves.", film((F, s, c, p) => {
    const r = rng(71), ks = []; let sh = [{ id: 0, a: 0, b: 100, n: 0 }, ]; let id = 1; const X = (v) => 14 + v * 2.32; const show = (msg, d = 0.3) => { sh.forEach((q) => { const m = ks.filter((k) => k >= q.a && k < q.b).length; F.box("s" + q.id, X(q.a) + 1, 58, (q.b - q.a) * 2.32 - 2, 30, { ...F.soft(p[[0, 1, 3][q.n]], 0.3) }); F.text("c" + q.id, X((q.a + q.b) / 2), 48, m, { tc: c.muted }); }); ks.forEach((k, i) => F.line("k" + i, X(k), 96, X(k), 106, { stroke: c.ink, lw: 0.8, a: 0.7 })); [0, 1, 2].forEach((n) => { const L = sh.filter((q) => q.n === n), t = ks.filter((k) => L.some((q) => k >= q.a && k < q.b)).length; F.text("m" + n, 30 + n * 80, 142, `node ${"ABC"[n]}`, { al: "left", tc: p[[0, 1, 3][n]] }); F.box("l" + n, 30 + n * 80, 150, t * 0.75 + 1, 8, { r: 2, stroke: null, fill: p[[0, 1, 3][n]] }); }); F.cut(d, msg); };
    show("one shard holds all keys", 0.6); for (let i = 0; i < 80; i++) { ks.push(cl(floor(100 * (r() < 0.6 ? 0.62 + (r() - 0.5) * 0.25 : r())), 0, 99)); if (i % 4 === 3) show("keys arrive", 0.18); const big = sh.find((q) => ks.filter((k) => k >= q.a && k < q.b).length > 22); if (big) { const l = ks.filter((k) => k >= big.a && k < big.b).sort((a, b) => a - b), m = l[floor(l.length / 2)]; if (m <= big.a) continue; const load = [0, 1, 2].map((n) => ks.filter((k) => sh.some((q) => q.n === n && k >= q.a && k < q.b)).length); show("too big", 0.5); sh.push({ id: id++, a: m, b: big.b, n: load.indexOf(min(...load)) }); big.b = m; sh.sort((a, b) => a.a - b.a); show(`split at key ${m} and move one half`, 1); } }
  })],
  ["Replication lag", "Followers copy the leader's log a little later, so a read from a follower can return an old value.", pic(null, (g, t, s) => {
    const c = s.c, T = 11, u = t % T, L = [["leader", 0], ["follower 1", 0.55], ["follower 2", 1.9]], rate = 1.05, val = (d) => max(0, min(8, floor((u - d) * rate))); L.forEach(([n, d], i) => { const y = 24 + i * 46, v = val(d); tx(g, s, n, 14, y, { al: "left", f: "serif", z: 12 }); for (let k = 0; k < 8; k++) { rr(g, 14 + k * 21, y + 10, 19, 18, 2, k < v ? s.tint(i ? s.p[3] : c.accent, 0.4) : null, c.line, 0.8); if (k < v) tx(g, s, String(k + 1), 23.5 + k * 21, y + 19.5); } tx(g, s, `x = ${v}`, 246, y + 19, { al: "right", z: 13, c: i && v < val(0) ? s.p[1] : c.ink }); if (i) for (let k = 0; k < 8; k++) { const st = (k + 1) / rate, f = (u - st) / d; if (f > 0 && f < 1) dot(g, 23 + k * 21 + (i - 1) * 4, lerp(43, y + 10, f), 2.6, s.p[1]); } });
    cap(g, s, val(1.9) < val(0) ? "follower 2 answers with an old x" : "all copies agree");
  })],
  ["Quorum reads and writes", "With 5 copies, writes to 3 and reads from 3 always share at least one copy, which has the newest value.", film((F, s, c, p) => {
    const v = [1, 1, 1, 1, 1], P = (i) => { const a = (i / 5) * TAU - PI / 2; return [130 + 58 * cos(a), 90 + 54 * sin(a)]; }, r = rng(9); const show = (W, R, msg, d = 1.2) => { const top = max(...v); v.forEach((q, i) => { const [x, y] = P(i), w = W.includes(i), rd = R.includes(i); if (w || rd) F.line("l" + i, lerp(130, x, 0.28), lerp(90, y, 0.28), lerp(130, x, 0.7), lerp(90, y, 0.7), { stroke: w ? p[1] : p[3], ar: 1, lw: 1.6 }); F.dot("n" + i, x, y, 16, { ...F.soft(rd ? p[3] : w ? p[1] : q === top ? c.accent : c.faint, 0.25), lw: rd || w ? 2 : 1, t: `v${q}`, z: 12 }); }); F.dot("cl", 130, 90, 14, { fill: c.ink, stroke: c.ink, t: W.length ? "W" : R.length ? "R" : "", tc: c.panel, z: 12 }); F.cut(d, msg); };
    show([], [], "five copies", 0.6); for (let q = 2; q < 6; q++) { const W = shuffled(range(5), r).slice(0, 3); show(W, [], `write version ${q} to three copies`, 0.9); W.forEach((i) => (v[i] = q)); show(W, [], "three acknowledgments are enough", 0.7); const R = shuffled(range(5), r).slice(0, 3), n = R.filter((i) => v[i] === q).length; show([], R, `read three: ${n} ${n > 1 ? "have" : "has"} version ${q}`, 1.4); }
  })],
  ["Chain replication", "Writes enter at the head and flow to the tail; the tail answers reads, so it never shows an unfinished write.", pic(null, (g, t, s) => {
    const c = s.c, X = [40, 100, 160, 220], T = 1.7, st = t / T; ["head", "", "", "tail"].forEach((n, i) => { if (i < 3) ln(g, X[i] + 20, 90, X[i + 1] - 20, 90, c.line, 1.4); const v = max(0, floor(st - i * 0.5)); rr(g, X[i] - 20, 68, 40, 44, 5, s.tint(i === 3 ? s.p[3] : c.accent, 0.16), i === 3 ? s.p[3] : c.accent); tx(g, s, String(v), X[i], 90, { z: 16 }); if (n) tx(g, s, n, X[i], 105, { c: c.muted, z: 9.6 }); });
    for (let k = max(0, floor(st) - 4); k <= floor(st); k++) { const u = (st - k) * 2; if (u > 0 && u < 2 && k > 0) void 0; for (let i = 0; i < 3; i++) { const f = u - i - 0; if (k > 0 && f > 0 && f < 1) dot(g, lerp(X[i] + 20, X[i + 1] - 20, f), 90, 4, s.p[1]); } const back = u - 3; if (k > 0 && back > 0 && back < 1.6) { const f = back / 1.6, x = lerp(220, 40, f); dot(g, x, 68 - sin(f * PI) * 34, 3, c.muted); } }
    const w = st % 1; if (w > 0.6) dot(g, 40, lerp(20, 64, (w - 0.6) / 0.4), 4, s.p[1]); const q = (t * 0.9) % 1; dot(g, 214, lerp(166, 116, min(1, q * 2)), q < 0.5 ? 3 : 0, s.p[3]); if (q > 0.5) dot(g, 226, lerp(116, 166, (q - 0.5) * 2), 3, s.p[3]);
    tx(g, s, "writes", 54, 24, { al: "left", c: s.p[1] }); tx(g, s, "reads", 204, 158, { al: "right", c: s.p[3] }); tx(g, s, "done", 130, 28, { c: c.muted }); cap(g, s, "one version at a time moves right");
  })],
  ["Vector clocks and conflicts", "Each copy counts the writes it has seen per node, which shows whether two versions are ordered or in conflict.", film((F, s, c, p) => {
    const N = { 0: [40, 90, "1 0 0", 0], 1: [96, 90, "2 0 0", 0], 2: [160, 44, "2 1 0", 1], 3: [160, 136, "2 0 1", 3], 4: [222, 90, "3 1 1", 0] }, E = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4]]; const show = (n, hot, msg, d = 1.4) => { E.forEach(([a, b]) => { if (b < n) { const [x, y] = N[a], [u, v] = N[b], q = hypot(u - x, v - y); F.line(`e${a}${b}`, x + ((u - x) / q) * 26, y + ((v - y) / q) * (y === v ? 1 : 22), u - ((u - x) / q) * 28, v - ((v - y) / q) * (y === v ? 1 : 24), { ar: 1, stroke: c.faint }); } }); for (let i = 0; i < n; i++) { const [x, y, t, k] = N[i]; F.box("n" + i, x - 24, y - 13, 48, 26, { ...F.soft(p[k], hot.includes(i) ? 0.45 : 0.15), lw: hot.includes(i) ? 2 : 1, t, z: 11 }); } F.text("h", 14, 16, "writes seen from A B C", { al: "left", tc: c.muted }); F.cut(d, msg); };
    show(1, [0], "A writes"); show(2, [1], "A writes again: 2 0 0 follows 1 0 0"); show(3, [2], "B changes the value it read"); show(4, [3], "C also changes the old value"); show(4, [2, 3], "neither covers the other: a conflict", 2); show(5, [4], "a merge covers both", 1);
  })],
  ["Grow only counter merge", "Each copy counts its own additions; merging takes the maximum per column, in any order and any number of times.", film((F, s, c, p) => {
    const V = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; const show = (a, b, msg, d = 0.8) => { V.forEach((v, i) => { const y = 24 + i * 48; F.text("n" + i, 18, y + 14, "ABC"[i], { z: 14, tc: p[[0, 1, 3][i]] }); v.forEach((q, j) => F.box(`c${i}.${j}`, 40 + j * 40, y, 36, 28, { ...F.soft(p[[0, 1, 3][j]], 0.12 + q * 0.09), stroke: i === a ? p[[0, 1, 3][j]] : null, t: q, z: 14 })); F.text("s" + i, 196, y + 14, `= ${v.reduce((x, y2) => x + y2)}`, { z: 16, al: "left" }); }); if (b !== undefined) F.line("m", 170, 38 + b * 48, 170, 38 + a * 48, { ar: 1, stroke: c.ink, lw: 1.6, cv: a > b ? -0.2 : 0.2 }); F.cut(d, msg); };
    show(-1, undefined, "three copies of one counter"); for (const [a, b] of [[0], [0], [1], [2], [2], [2], [1, 0], [0, 2], [1], [2, 1], [0, 1], [1, 2], [0, 2], [1, 2]]) { if (b === undefined) { V[a][a]++; show(a, undefined, `${"ABC"[a]} adds one to its own cell`, 0.6); } else { V[a] = V[a].map((q, j) => max(q, V[b][j])); show(a, b, `${"ABC"[a]} merges ${"ABC"[b]}: column maximum`, 1); } } show(-1, undefined, "all copies agree", 0.6);
  })],
  ["Hinted handoff", "When a copy is down, another node keeps its writes with a note and delivers them later.", film((F, s, c, p) => {
    const P = [[52, 56], [130, 56], [208, 56], [130, 134]], D = [[], [], [], []]; let down = false; const show = (msg, L, d = 1) => { P.forEach(([x, y], i) => { F.box("n" + i, x - 32, y - 22, 64, 44, { ...(i === 2 && down ? { stroke: p[1], fill: s.tint(p[1], 0.08) } : { fill: c.raised, stroke: c.faint }) }); F.text("t" + i, x, y - 31, i === 2 && down ? "C is down" : "ABCD"[i], { tc: i === 2 && down ? p[1] : c.muted }); D[i].forEach((q, j) => F.box(`d${i}.${q}`, x - 28 + (j % 3) * 19, y - 18 + floor(j / 3) * 19, 17, 17, { r: 2, stroke: i === 3 ? p[1] : null, fill: s.tint(i === 3 ? p[1] : c.accent, 0.3), t: q })); }); if (L) L.forEach(([a, b], i) => F.line("l" + i, ...P[a].map((v, j) => lerp(v, P[b][j], 0.42)), ...P[a].map((v, j) => lerp(v, P[b][j], 0.62)), { ar: 1, stroke: p[1], lw: 2 })); F.cut(d, msg); };
    const w = (q) => [0, 1].concat(down ? [3] : [2]).forEach((i) => D[i].push(q)); show("keys live on A, B and C", 0, 0.6); w(1); show("write 1 to all three"); w(2); show("write 2"); down = true; show("C stops answering", 0, 1.2); w(3); show("write 3: D keeps a hint for C"); w(4); show("write 4: another hint"); down = false; show("C is back", 0, 0.9); D[2].push(3, 4); D[3] = []; show("D hands the writes over", [[3, 2]], 1.6);
  }), { src: "https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf" }],
]);

// ---- logs and transactions -----------------------------------------------------------------------
const transactions = group("Logs and transactions", [
  ["Write-ahead log recovery", "After a crash the log is read once to find the losers, once to redo everything, and backward to undo them.", film((F, s, c, p) => {
    const L = [["T1", "a", 0, 5], ["T2", "b", 0, 7], ["T1", "ok"], ["T3", "c", 0, 9], ["T2", "a", 5, 8], ["T3", "ok"]], win = ["T1", "T3"]; let pg = { a: 0, b: 7, c: 0 }; const show = (n, at, ph, msg, d = 0.8, dead) => { L.slice(0, n).forEach((q, i) => { const lose = ph && !win.includes(q[0]); F.box("l" + i, 14 + i * 39, 26, 36, 44, { ...F.soft(q[1] === "ok" ? c.accent : lose ? p[1] : p[3], i === at ? 0.55 : 0.15), lw: i === at ? 2 : 1 }); F.text("t" + i, 32 + i * 39, 39, q[0]); F.text("u" + i, 32 + i * 39, 57, q[1] === "ok" ? "commit" : `${q[1]}=${q[3]}`, { z: 9.6 }); }); if (at >= 0) F.line("ar", 32 + at * 39, 90, 32 + at * 39, 73, { ar: 1, stroke: c.ink, lw: 1.6 }); F.text("h", 14, 14, "log on disk", { al: "left", tc: c.muted }); F.text("ph", 246, 14, ph || "", { al: "right", tc: p[1] }); Object.keys(pg).forEach((k, i) => F.box("p" + k, 34 + i * 70, 112, 52, 34, { fill: dead ? c.panel : c.raised, stroke: dead ? p[1] : c.faint, t: `${k} = ${pg[k]}`, z: 12 })); F.text("pt", 130, 158, "data pages", { tc: c.muted }); F.cut(d, msg); };
    for (let i = 1; i <= 6; i++) show(i, -1, "", "every change is logged before the page", 0.45); show(6, -1, "", "crash: only page b was written", 1.4, 1); for (let i = 0; i < 6; i += 1) show(6, i, "1 analysis", "who committed? T1 and T3", 0.32); for (let i = 0; i < 6; i++) { const q = L[i]; if (q[1] !== "ok") pg = { ...pg, [q[1]]: q[3] }; show(6, i, "2 redo", "repeat history, losers too", 0.5); } for (let i = 5; i >= 0; i--) { const q = L[i]; if (q[1] === "ok" || q[0] !== "T2") continue; pg = { ...pg, [q[1]]: q[2] }; show(6, i, "3 undo", `T2 did not commit: ${q[1]} back to ${q[2]}`, 1.1); } show(6, -1, "", "T1 and T3 are kept, T2 is gone", 0.8);
  }), { src: "https://cs.stanford.edu/people/chrismre/cs345/rl/aries.pdf" }],
  ["Group commit", "Transactions that finish close together share one disk flush, so many commits cost one slow write.", pic(() => { const r = rng(18); let a = 0; const arr = range(40, () => (a += 0.05 + r() * 0.32)); const sim = (gp) => { let free = 0, i = 0; const f = [], done = []; while (i < arr.length) { const st = max(free, arr[i]); let j = i + 1; if (gp) while (j < arr.length && arr[j] <= st) j++; f.push([st, st + 0.5, j - i]); for (; i < j; i++) done.push(st + 0.5); free = st + 0.5; } return { f, done }; }; return { arr, A: sim(0), B: sim(1) }; }, (g, t, s, { arr, A, B }) => {
    const c = s.c, u = min(t % 11, 9), k = 24, x0 = 200, X = (v) => x0 + (v - u) * k; g.save(); g.beginPath(); g.rect(10, 0, 240, 175); g.clip(); [[A, 26, "one flush each"], [B, 100, "group commit"]].forEach(([q, y, n]) => { tx(g, s, n, 14, y - 11, { al: "left" }); arr.forEach((a, i) => { if (a > u) return; const e = q.done[i]; ln(g, X(a), y + 6 + (i % 6) * 4, min(x0, X(e)), y + 6 + (i % 6) * 4, e > u ? s.p[1] : s.a(c.faint, 0.6), 1.6); }); q.f.forEach(([a, b, m]) => { if (a > u) return; rr(g, X(a) + 0.5, y + 34, (min(b, u) - a) * k - 1, 14, 2, s.tint(c.accent, 0.3 + min(0.6, m * 0.12))); if (b < u) tx(g, s, String(m), X((a + b) / 2), y + 41.5, { c: m > 3 ? c.panel : c.ink, z: 9.6 }); }); }); g.restore(); ln(g, x0, 12, x0, 160, c.ink, 1); [[A, 58], [B, 132]].forEach(([q, y]) => { tx(g, s, String(q.done.filter((d) => d <= u).length), 226, y - 12, { z: 17, c: c.accent }); tx(g, s, "done", 226, y + 4, { c: c.muted, z: 9.6 }); }); cap(g, s, "long lines above: waiting for the disk");
  })],
  ["Checkpoint shortens the log", "Writing out dirty pages lets recovery start at the checkpoint, and older log can be dropped.", live(() => { const st = { log: [], dirty: new Set(), n: 0, cut: 0, ck: 0 }, r = rng(8); st.run = (function* () { for (let i = 0; i < 90; i++) { const q = floor(r() * 24); st.log.push(q); st.dirty.add(q); st.n++; st.ck = 0; yield; if (i % 30 === 29) { for (const d of [...st.dirty]) { st.dirty.delete(d); st.ck = 1; yield; } st.cut = st.n; for (let z = 0; z < 5; z++) yield; } } })(); return st; }, (g, s, st) => {
    const c = s.c; tx(g, s, "pages in memory", 14, 16, { al: "left", c: c.muted }); for (let i = 0; i < 24; i++) rr(g, 14 + (i % 12) * 19.5, 26 + floor(i / 12) * 24, 17, 20, 2, st.dirty.has(i) ? s.tint(s.p[1], 0.6) : c.raised, c.line, 0.7); tx(g, s, "log", 14, 92, { al: "left", c: c.muted }); st.log.forEach((q, i) => rr(g, 14 + (i % 45) * 5.2, 102 + floor(i / 45) * 20, 4.2, 16, 0.8, i < st.cut ? s.a(c.faint, 0.18) : c.accent)); for (let k = 30; k <= st.cut; k += 30) { const i = k % 45; ln(g, 14 + i * 5.2 - 0.5, 100 + floor(k / 45) * 20, 14 + i * 5.2 - 0.5, 120 + floor(k / 45) * 20, c.ink, 1.6); } tx(g, s, `replay after a crash: ${st.n - st.cut} records`, 14, 156, { al: "left" }); cap(g, s, st.ck ? "checkpoint: write the dirty pages" : "changes dirty pages and grow the log");
  }, 10)],
  ["MVCC version chain", "An update adds a new version instead of overwriting, and each reader follows the chain to its own moment.", film((F, s, c, p) => {
    const V = [{ v: 10, a: 1, b: null }]; const rd = {}; const show = (msg, d = 1.2) => { const n = V.length; V.forEach((q, i) => { const x = 246 - (n - i) * 58; F.box("v" + i, x, 40, 50, 46, { ...F.soft(i === n - 1 ? c.accent : p[3], 0.2) }); F.text("x" + i, x + 25, 55, q.v, { z: 15 }); F.text("r" + i, x + 25, 75, `${q.a}-${q.b ?? "now"}`, { tc: c.muted }); if (i) F.line("l" + i, x - 1, 63, x - 7, 63, { ar: 1 }); }); Object.entries(rd).forEach(([k, ts]) => { const i = V.findIndex((q) => q.a <= ts && (q.b === null || q.b > ts)), x = 246 - (n - i) * 58 + 25, off = k === "R1" ? -12 : 12; F.box("R" + k, x - 24, k === "R1" ? 112 : 136, 48, 20, { ...F.on(k === "R1" ? p[1] : p[2]), t: `${k} @${ts}` }); F.line("a" + k, x + off, k === "R1" ? 111 : 135, x + off, 89, { ar: 1, stroke: k === "R1" ? p[1] : p[2] }); }); F.text("h", 14, 20, "row 7, newest on the right", { al: "left", tc: c.muted }); F.cut(d, msg); };
    const up = (v, ts) => { V[V.length - 1].b = ts; V.push({ v, a: ts, b: null }); }; show("one version, valid from time 1"); rd.R1 = 2; show("reader R1 starts at time 2"); up(25, 3); show("a write at time 3 does not block R1", 1.5); rd.R2 = 4; show("R2 starts at time 4 and sees 25"); up(31, 5); show("another write: three versions", 1.5); delete rd.R1; show("R1 ends"); V.shift(); show("nobody needs the first one: vacuum", 1);
  })],
  ["Vacuum of dead row versions", "Updates leave dead rows behind and the table swells until vacuum marks their space free again.", live(() => { const N = 120, sl = Array(N).fill(0), at = range(36), st = { sl, N, ph: "", hi: 36 }, r = rng(13); at.forEach((i) => (sl[i] = 1)); st.run = (function* () { for (let k = 0; k < 3; k++) { st.ph = "updates write new versions elsewhere"; for (let i = 0; i < 60; i++) { const q = floor(r() * 36), f = sl.indexOf(0); if (f < 0) break; sl[at[q]] = 2; at[q] = f; sl[f] = 1; st.hi = max(st.hi, f + 1); yield; } st.ph = "vacuum frees the dead rows"; for (let i = 0; i < N; i++) { st.scan = i; if (sl[i] === 2) sl[i] = 0; if (i % 4 === 0) yield; } st.scan = -1; for (let i = 0; i < 8; i++) yield; } })(); return st; }, (g, s, st) => {
    const c = s.c; st.sl.forEach((v, i) => { const x = 16 + (i % 15) * 15.4, y = 14 + floor(i / 15) * 17; rr(g, x, y, 13.4, 14.5, 2, v === 1 ? c.accent : v === 2 ? s.tint(s.p[1], 0.35) : null, i < st.hi ? c.line : s.a(c.line, 0.4), 0.8); if (i === st.scan) rr(g, x - 1.5, y - 1.5, 16.4, 17.5, 3, null, c.ink, 1.5); }); const L = st.sl.filter((v) => v === 1).length, D = st.sl.filter((v) => v === 2).length; tx(g, s, `${L} live`, 16, 160, { al: "left", c: c.accent }); tx(g, s, `${D} dead`, 130, 160, { c: s.p[1] }); tx(g, s, `file: ${st.hi} slots`, 246, 160, { al: "right", c: c.muted }); cap(g, s, st.ph);
  }, 10)],
  ["Two phase locking", "A transaction only takes locks, then only releases them, which keeps the result equal to some serial order.", pic(null, (g, t, s) => {
    const c = s.c, T = 10, u = min(9, t % T), X = (v) => 60 + v * 20.5, A = [[0.5, 1, "a"], [1.6, 1, "b"], [2.7, 1, "c"], [4.3, -1, "a"], [5, -1, "b"], [5.7, -1, "c"]], B = [[1.1, 1, "d"], [2.1, 0, "b"], [5, 1, "b"], [6.4, -1, "d"], [7.4, -1, "b"]]; [[A, 72, "T1", c.accent], [B, 150, "T2", s.p[1]]].forEach(([E, y, n, col]) => { tx(g, s, n, 24, y - 20, { z: 13, c: col }); ln(g, 60, y, 246, y, c.line); let h = 0, px = X(0); const pts = [[px, y]]; E.forEach(([a, d, k]) => { if (a > u) return; pts.push([X(a), y - h * 13]); if (d) { h += d; pts.push([X(a), y - h * 13]); tx(g, s, `${d > 0 ? "+" : "-"}${k}`, X(a) + (d > 0 ? -9 : 9), y - (h + (d < 0 ? 1 : 0)) * 13 - 3, { c: c.muted }); } }); pts.push([X(u), y - h * 13]); path(g, pts, col, 2); }); if (u > 2.1) { const e = min(u, 5); g.setLineDash([3, 3]); ln(g, X(2.1), 143, X(e), 143, s.p[1], 1.4); g.setLineDash([]); tx(g, s, "waits", X(3.5), 132, { c: s.p[1], z: 9.6 }); } ln(g, X(u), 14, X(u), 158, s.a(c.ink, 0.4)); tx(g, s, "locks held", 60, 16, { al: "left", c: c.muted }); cap(g, s, "up, then down, never up again");
  })],
  ["Deadlock in the wait graph", "Two transactions wait for each other's lock; the cycle is found and one of them has to give up.", film((F, s, c, p) => {
    const P = { T1: [48, 90], T2: [212, 90], A: [130, 40], B: [130, 140] }; const show = (E, dead, msg, d = 1.3) => { E.forEach(([a, b, w]) => { const [x, y] = P[a], [u, v] = P[b], q = hypot(u - x, v - y); F.line(a + b, x + ((u - x) / q) * 20, y + ((v - y) / q) * 20, u - ((u - x) / q) * 20, v - ((v - y) / q) * 20, { ar: 1, stroke: w ? p[1] : c.accent, lw: 1.8, dash: w ? [4, 3] : undefined }); }); for (const k of ["T1", "T2"]) F.dot(k, ...P[k], 17, { ...F.soft(dead === k ? p[1] : p[3], dead === k ? 0.5 : 0.18), t: k, z: 12 }); for (const k of ["A", "B"]) F.box(k, P[k][0] - 16, P[k][1] - 13, 32, 26, { fill: c.raised, stroke: c.faint, t: k, z: 13 }); F.cut(d, msg); };
    show([], "", "two transactions, two rows", 0.8); show([["A", "T1"]], "", "T1 locks row A"); show([["A", "T1"], ["B", "T2"]], "", "T2 locks row B"); show([["A", "T1"], ["B", "T2"], ["T1", "B", 1]], "", "T1 wants B and waits"); show([["A", "T1"], ["B", "T2"], ["T1", "B", 1], ["T2", "A", 1]], "", "T2 wants A: a cycle", 1.8); show([["A", "T1"], ["T1", "B", 1]], "T2", "T2 is rolled back and drops its lock"); show([["A", "T1"], ["B", "T1"]], "", "T1 can finish", 1);
  })],
  ["Write skew under snapshots", "Two doctors each see the other on call and both leave: each step looks fine, the result breaks the rule.", film((F, s, c, p) => {
    const show = (db, a, b, msg, d = 1.4) => { F.text("d", 130, 14, "on call", { f: "serif", z: 12 }); ["Ann", "Ben"].forEach((n, i) => F.box("d" + i, 62 + i * 72, 24, 64, 26, { ...(db[i] ? F.soft(c.accent, 0.35) : { stroke: p[1], tc: p[1] }), t: `${n} ${db[i] ? "yes" : "no"}`, z: 10.5 })); [[a, 14, 0], [b, 136, 1]].forEach(([v, x, k]) => { if (!v) return; F.box("s" + k, x, 74, 110, 78, { stroke: c.faint, fill: c.raised }); F.text("t" + k, x + 55, 88, `${["Ann", "Ben"][k]}'s snapshot`, { z: 9.6, tc: c.muted }); F.text("c" + k, x + 55, 110, "2 on call", { z: 12 }); if (v > 1) F.text("w" + k, x + 55, 134, `${["Ann", "Ben"][k]} := no`, { z: 11, tc: p[1] }); if (v > 2) F.line("l" + k, x + 55, 73, 94 + k * 72, 53, { ar: 1, stroke: p[1], lw: 1.6 }); }); F.cut(d, msg); };
    show([1, 1], 0, 0, "rule: at least one doctor on call"); show([1, 1], 1, 1, "both ask to leave at the same time"); show([1, 1], 2, 2, "each one sees two, so leaving is allowed"); show([0, 1], 3, 2, "Ann commits"); show([0, 0], 3, 3, "Ben commits: different rows, no clash", 1.6); show([0, 0], 0, 0, "nobody is on call", 1.2);
  })],
  ["Two phase commit", "First everyone promises, then everyone commits; one refusal cancels the change everywhere.", film((F, s, c, p) => {
    const X = [46, 130, 214]; const show = (co, st, dir, msg, d = 1.05, bad = -1) => { F.box("co", 92, 18, 76, 30, { ...F.soft(c.ink, 0.08), stroke: c.ink, t: co, z: 11 }); X.forEach((x, i) => { const v = st[i], col = v === "yes" ? p[2] : v === "commit" ? c.accent : v === "no" || v === "abort" ? p[1] : c.faint; F.box("n" + i, x - 30, 116, 60, 32, { ...F.soft(col, v ? 0.3 : 0.05), t: v || "ready", z: 11 }); F.line("l" + i, 130 + (x - 130) * 0.25, 52, x, 113, { stroke: dir ? (i === bad ? p[1] : c.ink) : c.line, lw: dir ? 1.6 : 1 }); if (dir) F.line("a" + i, ...(dir > 0 ? [lerp(130 + (x - 130) * 0.25, x, 0.35), lerp(52, 113, 0.35), lerp(130 + (x - 130) * 0.25, x, 0.65), lerp(52, 113, 0.65)] : [lerp(130 + (x - 130) * 0.25, x, 0.65), lerp(52, 113, 0.65), lerp(130 + (x - 130) * 0.25, x, 0.35), lerp(52, 113, 0.35)]), { ar: 1, stroke: i === bad ? p[1] : c.ink, lw: 2 }); }); F.cut(d, msg); };
    show("begin", ["", "", ""], 0, "one coordinator, three databases"); show("prepare?", ["", "", ""], 1, "phase one: can you commit?"); show("prepare?", ["yes", "yes", "yes"], -1, "each saves its work and says yes"); show("commit", ["yes", "yes", "yes"], 1, "phase two: commit"); show("done", ["commit", "commit", "commit"], 0, "all committed", 1.4); show("prepare?", ["", "", ""], 1, "the next transaction"); show("prepare?", ["yes", "no", "yes"], -1, "one of them says no", 1.2, 1); show("abort", ["abort", "abort", "abort"], 1, "so all of them abort", 1);
  })],
]);

// ---- garbage collection --------------------------------------------------------------------------
const heapGraph = (seed) => { const r = rng(seed), P = range(18, (i) => [34 + (i % 6) * 38 + (r() - 0.5) * 14, 34 + floor(i / 6) * 48 + (r() - 0.5) * 14]), E = [[0, 1], [1, 7], [7, 8], [8, 2], [0, 6], [6, 12], [4, 5], [5, 11], [11, 10], [3, 9], [9, 15], [15, 3], [13, 14], [14, 13], [16, 17], [10, 16], [2, 1]]; return { P, E, roots: [0, 4] }; };
const collectors = group("Garbage collection", [
  ["Mark and sweep", "Everything reachable from the roots is marked; whatever stays unmarked is swept away, cycles included.", film((F, s, c, p) => {
    const { P, E, roots } = heapGraph(3), col = Array(18).fill(0), gone = new Set(); const show = (at, msg, d = 0.45) => { E.forEach(([a, b]) => { if (gone.has(a) || gone.has(b)) return; const [x, y] = P[a], [u, v] = P[b], q = hypot(u - x, v - y); F.line(`e${a}.${b}`, x + ((u - x) / q) * 9, y + ((v - y) / q) * 9, u - ((u - x) / q) * 11, v - ((v - y) / q) * 11, { ar: 1, stroke: col[a] ? c.accent : c.faint }); }); P.forEach(([x, y], i) => { if (!gone.has(i)) F.dot("n" + i, x, y, 8, { fill: col[i] ? c.accent : c.panel, stroke: i === at ? p[1] : col[i] ? c.accent : c.faint, lw: i === at ? 2.5 : 1.2 }); }); roots.forEach((q) => F.line("r" + q, P[q][0], 6, P[q][0], P[q][1] - 11, { ar: 1, stroke: c.ink, lw: 2 })); F.cut(d, msg); };
    show(-1, "arrows from above are the roots", 1); const q = [...roots]; while (q.length) { const n = q.shift(); if (col[n]) continue; col[n] = 1; show(n, "mark what can be reached"); E.filter((e) => e[0] === n).forEach((e) => q.push(e[1])); } show(-1, "white objects cannot be reached", 1.2); range(18).filter((i) => !col[i]).forEach((i) => gone.add(i)); show(-1, "sweep", 1.2);
  })],
  ["Tri-color marking", "White is unseen, gray is waiting, black is finished; the work ends when no gray is left.", film((F, s, c, p) => {
    const { P, E, roots } = heapGraph(3), col = Array(18).fill(0); const show = (msg, d = 0.55) => { E.forEach(([a, b]) => { const [x, y] = P[a], [u, v] = P[b], q = hypot(u - x, v - y); F.line(`e${a}.${b}`, x + ((u - x) / q) * 9, y + ((v - y) / q) * 9, u - ((u - x) / q) * 11, v - ((v - y) / q) * 11, { ar: 1, stroke: c.line }); }); P.forEach(([x, y], i) => F.dot("n" + i, x, y, 8, { fill: [c.panel, p[2], c.ink][col[i]], stroke: [c.faint, p[2], c.ink][col[i]], lw: 1.2 })); ["white", "gray", "black"].forEach((n, k) => F.text("c" + k, 50 + k * 80, 166, `${n} ${col.filter((q) => q === k).length}`, { tc: [c.muted, p[2], c.ink][k] })); F.cut(d, msg); };
    show("all white", 0.7); roots.forEach((q) => (col[q] = 1)); show("roots turn gray", 0.8); const q = [...roots]; while (q.length) { const n = q.shift(); E.filter((e) => e[0] === n && !col[e[1]]).forEach((e) => { col[e[1]] = 1; q.push(e[1]); }); col[n] = 2; show("scan a gray object: its children turn gray"); } show("no gray left: white is garbage", 1);
  })],
  ["Copying collector semispaces", "Live objects are copied to the empty half, side by side, and then the two halves change roles.", film((F, s, c, p) => {
    const r = rng(6); let id = 0, A = [], sp = 0; const alive = new Set(); const W = 11.6, show = (from, to, msg, d = 0.7) => { for (let h = 0; h < 2; h++) { F.box("h" + h, 13, 28 + h * 66, 234, 42, { fill: h === sp ? c.raised : null, stroke: c.faint }); F.text("t" + h, 14, 18 + h * 66, h === sp ? "in use" : "empty", { al: "left", tc: c.muted }); } from.forEach((q) => F.box("o" + q.id + (q.c ? "x" : ""), 15 + q.x * W, 31 + sp * 66, q.n * W - 1.5, 36, { r: 2, stroke: null, fill: alive.has(q.id) ? s.tint(c.accent, 0.6) : s.tint(c.faint, 0.35), a: q.c ? 0.3 : 1 })); to.forEach((q) => F.box("o" + q.id, 15 + q.x * W, 31 + (1 - sp) * 66, q.n * W - 1.5, 36, { r: 2, stroke: null, fill: c.accent })); F.cut(d, msg); };
    for (let k = 0; k < 3; k++) { let x = A.reduce((a, q) => a + q.n, 0); while (x < 18) { const n = 1 + floor(r() * 3); if (x + n > 20) break; const q = { id: id++, x, n }; alive.add(q.id); A.push(q); x += n; show(A, [], "allocate by moving a pointer", 0.2); } A.forEach((q) => { if (r() < 0.55) alive.delete(q.id); }); show(A, [], "full: gray objects are dead", 1); const to = []; let y = 0; for (const q of A) if (alive.has(q.id)) { to.push({ ...q, x: y }); y += q.n; q.c = 1; show(A, to, "copy the live ones", 0.35); } A = to; sp = 1 - sp; show(A, [], "swap: the rest is free in one step", 1); }
  })],
  ["Reference counts and a cycle", "Objects die when their count reaches zero, but two objects that point to each other never do.", film((F, s, c, p) => {
    const P = { r: [34, 34], a: [96, 54], b: [96, 124], c: [160, 90], d: [220, 54], e: [220, 124] }; let E = ["ra", "ab", "ac", "cd", "de", "ed"], L = ["a", "b", "c", "d", "e"]; const show = (msg, d = 1.2, hot) => { E.forEach((e) => { const [x, y] = P[e[0]], [u, v] = P[e[1]], q = hypot(u - x, v - y), cv = e === "de" || e === "ed" ? 0.2 : 0; F.line(e, x + ((u - x) / q) * 15, y + ((v - y) / q) * 15, u - ((u - x) / q) * 17, v - ((v - y) / q) * 17, { ar: 1, stroke: c.muted, cv }); }); F.dot("r", ...P.r, 5, { fill: c.ink, stroke: c.ink }); F.text("rt", 34, 18, "root", { tc: c.muted }); L.forEach((k) => { const n = E.filter((e) => e[1] === k).length; F.dot(k, ...P[k], 14, { ...F.soft(n && !(hot && "de".includes(k)) ? c.accent : p[1], 0.25), t: n, z: 13 }); }); F.cut(d, msg); };
    show("each object counts its arrows in", 1.4); E = E.filter((e) => e !== "ra"); show("the root lets go: a drops to 0"); L = L.filter((k) => k !== "a"); E = E.filter((e) => e[0] !== "a"); show("free a, and b and c drop to 0"); L = ["d", "e"]; E = E.filter((e) => e === "de" || e === "ed"); show("free both"); show("d and e keep each other at 1: a leak", 1.6, 1);
  })],
  ["Generational collection", "Most objects die young, so the small young area is cleaned often and survivors move to the old area.", live(() => { const r = rng(5), st = { Y: [], O: [], minor: 0, freed: 0, flash: 0 }; st.run = (function* () { for (let i = 0; i < 260; i++) { st.Y.push({ d: r() < 0.88 ? 6 + r() * 14 : 400, a: 0 }); st.Y.forEach((q) => q.a++); st.flash = max(0, st.flash - 1); if (st.Y.length === 40) { const L = st.Y.filter((q) => q.a < q.d); st.freed += 40 - L.length; st.O.push(...L); st.Y = []; st.minor++; st.flash = 6; for (let k = 0; k < 6; k++) { st.flash = 6 - k; yield; } } yield; } })(); return st; }, (g, s, st) => {
    const c = s.c; tx(g, s, "young", 14, 18, { al: "left", f: "serif", z: 12 }); rr(g, 13, 28, 109, 124, 4, st.flash ? s.tint(s.p[1], 0.15) : c.raised, st.flash ? s.p[1] : c.faint); st.Y.forEach((q, i) => dot(g, 23 + (i % 7) * 15, 39 + floor(i / 7) * 19, 5, q.a < q.d ? c.accent : null, q.a < q.d ? null : c.faint)); tx(g, s, "old", 138, 18, { al: "left", f: "serif", z: 12 }); rr(g, 137, 28, 109, 124, 4, c.raised, c.faint); st.O.forEach((q, i) => dot(g, 146 + (i % 10) * 10.1, 37 + floor(i / 10) * 10.6, 3.5, s.p[3])); tx(g, s, `${st.minor} quick cleanings`, 14, 165, { al: "left", c: c.muted }); tx(g, s, `${st.freed} freed`, 246, 165, { al: "right", c: s.p[1] }); cap(g, s, st.flash ? "move the survivors, drop the rest" : "hollow circles are already dead");
  }, 9)],
  ["Mark compact sliding", "Live objects slide to the start of the heap in the same order, so free space becomes one block.", film((F, s, c, p) => {
    const r = rng(20), A = []; let x = 0, id = 0; while (x < 58) { const n = 2 + floor(r() * 4); A.push({ id: id++, x, n, live: r() < 0.5 }); x += n; } const X = (v) => [15 + (v % 20) * 11.6, 26 + floor(v / 20) * 40]; const show = (msg, d = 0.7, lv = 0) => { for (let i = 0; i < 3; i++) F.box("r" + i, 13, 23 + i * 40, 235, 32, { fill: c.raised, stroke: c.line }); A.forEach((q) => { for (let k = 0; k < q.n; k++) { const [a, b] = X(q.x + k); F.box(`c${q.id}.${k}`, a, b, 10.4, 26, { r: 1, stroke: null, fill: lv && !q.live ? s.tint(c.faint, 0.25) : s.tint(p[q.id % 6], 0.55) }); } }); F.text("f", 130, 156, lv > 1 ? `free block: ${60 - A.filter((q) => q.live).reduce((a, q) => a + q.n, 0)} cells` : "", { tc: c.muted }); F.cut(d, msg); };
    show("a heap with many small objects", 1); show("mark: gray objects are dead", 1.3, 1); for (let i = A.length - 1; i >= 0; i--) if (!A[i].live) A.splice(i, 1); show("free them: only small gaps", 1, 1); let at = 0; for (const q of A) { if (q.x !== at) { q.x = at; show("slide the next object down", 0.45, 1); } at += q.n; } show("one large free block", 1, 2);
  })],
]);

// ---- queries -----------------------------------------------------------------------------------
const joinSide = (F, s, k, L, x, n, st) => { F.text("h" + k, x + 27, 14, n, { f: "serif", z: 12 }); L.forEach((v, i) => F.box(`${k}${i}`, x, 24 + i * 21, 54, 18, { r: 2, ...(st(i) || { fill: s.c.raised }), t: v, z: 10.5 })); };
const queries = group("Queries", [
  ["Nested loop join", "Every row on the left is compared with every row on the right: simple, and slow for big tables.", film((F, s, c, p) => {
    const A = [3, 7, 1, 9], B = [7, 2, 3, 9, 7, 4], out = []; let n = 0; for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) { n++; const m = A[i] === B[j]; if (m) out.push([i, j]); joinSide(F, s, "a", A, 14, "orders", (q) => (q === i ? F.soft(p[3], 0.45) : null)); joinSide(F, s, "b", B, 104, "items", (q) => (q === j ? F.soft(m ? c.accent : p[1], 0.45) : null)); F.line("l", 69, 33 + i * 21, 102, 33 + j * 21, { stroke: m ? c.accent : c.faint, lw: m ? 2 : 1 }); F.text("ho", 219, 14, "result", { f: "serif", z: 12 }); out.forEach(([a], q) => F.box("o" + q, 192, 24 + q * 21, 54, 18, { r: 2, ...F.on(c.accent), t: `${A[a]} = ${A[a]}` })); F.text("n", 14, 164, `${n} comparisons`, { al: "left", tc: c.muted }); F.cut(m ? 0.7 : 0.3, "for each left row, scan the right side"); }
  })],
  ["Hash join build and probe", "The smaller table goes into a hash table once, and each row of the other table looks up its bucket.", film((F, s, c, p) => {
    const A = [3, 7, 1, 9], B = [7, 2, 3, 9, 7, 4], H = [[], [], [], []], out = []; const show = (i, j, bk, msg, d = 0.75) => { joinSide(F, s, "a", A, 12, "build", (q) => (q < i ? { a: 0.35 } : q === i ? F.soft(p[3], 0.4) : null)); joinSide(F, s, "b", B, 196, "probe", (q) => (q === j ? F.soft(p[1], 0.4) : q < j ? { a: 0.35 } : null)); H.forEach((l, k) => { F.text("i" + k, 86, 38 + k * 26, k, { tc: c.muted }); F.box("h" + k, 94, 26 + k * 26, 76, 23, { fill: k === bk ? s.tint(p[2], 0.3) : c.raised, stroke: k === bk ? p[2] : c.line }); l.forEach((v, q) => F.box("e" + v, 97 + q * 24, 29 + k * 26, 21, 17, { r: 2, ...F.soft(p[3], 0.4), t: v })); }); out.forEach((v, q) => F.box("o" + q, 86 + q * 23, 144, 21, 18, { r: 2, ...F.on(c.accent), t: v })); F.cut(d, msg); };
    show(-1, -1, -1, "two tables, one key", 0.6); A.forEach((v, i) => { H[v % 4].push(v); show(i, -1, v % 4, `build: ${v} goes to bucket ${v % 4}`); }); B.forEach((v, j) => { const m = H[v % 4].includes(v); if (m) out.push(v); show(4, j, v % 4, `probe ${v}: bucket ${v % 4}, ${m ? "match" : "no match"}`, 0.9); });
  })],
  ["Sort merge join", "Both sides are sorted, so two pointers walk down together and never go back.", film((F, s, c, p) => {
    const A = [1, 3, 5, 7, 8, 9], B = [2, 3, 4, 7, 9, 11], out = []; let i = 0, j = 0; const show = (m, msg, d = 0.8) => { joinSide(F, s, "a", A, 24, "left", (q) => (q === i ? F.soft(m ? c.accent : p[3], 0.45) : q < i ? { a: 0.35 } : null)); joinSide(F, s, "b", B, 112, "right", (q) => (q === j ? F.soft(m ? c.accent : p[1], 0.45) : q < j ? { a: 0.35 } : null)); if (i < 6 && j < 6) F.line("l", 80, 33 + i * 21, 110, 33 + j * 21, { stroke: m ? c.accent : c.faint, lw: m ? 2 : 1 }); out.forEach((v, q) => F.box("o" + v, 200, 24 + q * 21, 40, 18, { r: 2, ...F.on(c.accent), t: v })); F.cut(d, msg); };
    while (i < 6 && j < 6) { if (A[i] === B[j]) { out.push(A[i]); show(1, `${A[i]} = ${B[j]}: output`, 1); i++; j++; } else if (A[i] < B[j]) { show(0, `${A[i]} < ${B[j]}: move left`); i++; } else { show(0, `${A[i]} > ${B[j]}: move right`); j++; } } show(0, "each row was read once", 0.6);
  })],
  ["External merge sort", "Data larger than memory is sorted in pieces that fit, and then the sorted runs are merged.", film((F, s, c, p) => {
    const r = rng(30), A = shuffled(range(24, (i) => i + 1), r).map((v) => ({ v })), M = 6; const bar = (q, x, base, w, o) => F.box("v" + q.v, x, base - q.v * 1.7 - 2, w, q.v * 1.7 + 2, { r: 1, stroke: null, fill: o }); let runs = []; const col = (q) => s.tint(p[q.r ?? 0], q.r === undefined ? 0 : 0.7); const show = (inn, mem, rs, out, msg, d = 0.6) => { F.text("m", 208, 58, "memory", { tc: c.muted, z: 9.6 }); F.box("mb", 178, 3, 62, 47, { fill: null, stroke: c.ink }); inn.forEach((q, i) => bar(q, 14 + i * 6.2, 50, 5, c.faint)); mem.forEach((q, i) => bar(q, 181 + i * 9.6, 47, 8, p[1])); rs.forEach((l, k) => { l.forEach((q, i) => bar(q, 14 + k * 60 + i * 8.6, 112, 7.4, s.tint(p[[0, 3, 4, 5][k]], 0.7))); F.line("b" + k, 13 + k * 60, 113, 66 + k * 60, 113, { stroke: c.line }); }); out.forEach((q, i) => bar(q, 14 + i * 9.7, 170, 8.6, c.accent)); F.cut(d, msg); }; void col;
    const h2 = 0.7; let inn = [...A]; show(inn, [], [], [], "24 values, memory for 6", 0.9); for (let k = 0; k < 4; k++) { const m = inn.splice(0, M); show(inn, m, runs, [], "load a piece", h2); m.sort((a, b) => a.v - b.v); show(inn, m, runs, [], "sort it in memory", h2); runs = [...runs, m]; show(inn, [], runs, [], "write a sorted run", 0.5); } const out = []; while (runs.some((l) => l.length)) { const hd = runs.filter((l) => l.length).sort((a, b) => a[0].v - b[0].v)[0]; out.push(hd.shift()); show([], [], runs, out, "merge: take the smallest head", 0.22); }
  })],
  ["Group by with a hash table", "One pass over the rows updates a running total in the cell of each group.", film((F, s, c, p) => {
    const r = rng(16), R = range(12, () => [floor(r() * 4), 1 + floor(r() * 9)]), T2 = {}; const show = (k, msg, d = 0.65) => { R.forEach(([a, v], i) => { const x = 14 + floor(i / 6) * 50, y = 16 + (i % 6) * 24; F.box("r" + i, x, y, 45, 20, { r: 3, ...F.soft(p[a], i === k ? 0.55 : i < k ? 0.06 : 0.2), stroke: i === k ? p[a] : null, t: `${"wxyz"[a]}  ${v}`, tc: i < k ? c.faint : c.ink }); }); Object.keys(T2).forEach((a) => { const y = 24 + a * 32; F.text("k" + a, 142, y + 11, "wxyz"[a], { z: 13, tc: p[a] }); F.box("b" + a, 154, y, T2[a] * 2.4, 22, { r: 2, stroke: null, fill: s.tint(p[a], 0.5) }); F.text("t" + a, 160 + T2[a] * 2.4, y + 11, T2[a], { al: "left", z: 12 }); }); F.cut(d, msg); };
    show(-1, "sum(amount) group by letter", 0.9); R.forEach(([a, v], i) => { T2[a] = (T2[a] || 0) + v; show(i, `add ${v} to group ${"wxyz"[a]}`); }); show(12, "one row per group", 0.8);
  })],
  ["Top k with a small heap", "To keep the five largest of many rows, a new value only has to beat the smallest one kept.", film((F, s, c, p) => {
    const r = rng(38), V = shuffled(range(99, (i) => i + 1), r).slice(0, 22), H = []; let skip = 0; const P = [[186, 36], [152, 82], [220, 82], [132, 128], [172, 128]]; const show = (i, v, msg, d = 0.55) => { V.forEach((q, j) => F.text("s" + j, 26 + (j % 4) * 24, 22 + floor(j / 4) * 25, q, { z: 11.5, tc: j === i ? p[1] : j < i ? c.faint : c.ink, b: j === i })); H.forEach((q, j) => { if (j) F.line("e" + j, ...P[(j - 1) >> 1], ...P[j], { stroke: c.line }); F.dot("h" + q, ...P[j], 14, { ...F.soft(j ? c.accent : p[1], q === v ? 0.55 : 0.2), t: q, z: 12 }); }); F.text("k", 246, 164, `${skip} skipped at once`, { al: "right", tc: c.muted }); F.cut(d, msg); };
    V.forEach((v, i) => { if (H.length < 5) { H.push(v); let j = H.length - 1; while (j && H[j] < H[(j - 1) >> 1]) { const q = (j - 1) >> 1; [H[j], H[q]] = [H[q], H[j]]; j = q; } show(i, v, `${v}: the heap has room`); } else if (v > H[0]) { const o = H[0]; H[0] = v; let j = 0; for (;;) { let m = j; for (const q of [2 * j + 1, 2 * j + 2]) if (q < 5 && H[q] < H[m]) m = q; if (m === j) break; [H[j], H[m]] = [H[m], H[j]]; j = m; } show(i, v, `${v} replaces ${o}`, 0.9); } else { skip++; show(i, null, `${v} is below ${H[0]}: skip`, 0.35); } }); show(99, null, "the five largest", 0.8);
  })],
  ["Index or full scan", "An index wins when few rows match, but its random reads soon cost more than reading the whole table.", pic(null, (g, t, s) => {
    const c = s.c, sel = 0.5 - 0.5 * cos(t * 0.55), X = (v) => 30 + v * 214, pages = 1000, rows = 50000, rnd = 4, full = pages, idx = (q) => { const k = q * 0.1 * rows; return 3 + pages * (1 - Math.exp(-k / pages)) * rnd; }, Y = (v) => 150 - (v / 4200) * 126, q = sel, w = idx(q) < full; ln(g, 30, 150, 246, 150, c.faint); ln(g, 30, 150, 30, 18, c.faint); path(g, [[X(0), Y(full)], [X(1), Y(full)]], s.p[3], 1.8); path(g, range(80, (i) => [X(i / 79), Y(idx(i / 79))]), s.p[1], 1.8); tx(g, s, "index", X(0.75), Y(idx(0.75)) - 10, { c: s.p[1] }); tx(g, s, "full scan", X(0.8), Y(full) + 11, { c: s.p[3] }); ln(g, X(q), 150, X(q), 18, s.a(c.ink, 0.25)); dot(g, X(q), Y(idx(q)), 4, w ? s.p[1] : c.panel, s.p[1], 1.6); dot(g, X(q), Y(full), 4, w ? c.panel : s.p[3], s.p[3], 1.6); tx(g, s, "0%", 30, 162, { c: c.muted }); tx(g, s, "rows that match", 137, 162, { c: c.muted }); tx(g, s, "10%", 238, 162, { c: c.muted }); tx(g, s, "cost", 36, 14, { al: "left", c: c.muted }); cap(g, s, `${(q * 10).toFixed(1)}% match: use the ${w ? "index" : "full scan"}`);
  })],
  ["Predicate pushdown in a plan", "Moving the filter below the join gives the same answer with far fewer rows on the way.", film((F, s, c, p) => {
    const N = (F2, k, x, y, t, r, hot) => { F2.box(k, x - 36, y - 12, 72, 24, { ...F2.soft(hot ? p[1] : c.accent, 0.18), t, z: 10.5 }); if (r) F2.text(k + "r", x + 40, y, r, { al: "left", tc: c.muted, z: 9.6 }); }; const W = (n) => 1 + Math.log10(n) * 1.6; const show = (m, msg, d = 2) => { const e = (k, a, b, n) => F.line(k, a[0], a[1] - 12, b[0], b[1] + 12, { stroke: s.tint(c.accent, 0.5), lw: W(n) }); if (m === 0) { e("1", [66, 138], [110, 98], 1e6); e("2", [174, 138], [130, 98], 1e4); e("3", [120, 86], [120, 56], 1e6); N(F, "scA", 66, 138, "orders", ""); N(F, "scB", 180, 138, "users", ""); N(F, "jo", 120, 86, "join", "1,000,000"); N(F, "fi", 120, 44, "city = X", "2,000", 1); } else { e("1", [66, 138], [110, 56], 1e6); e("2", [180, 138], [180, 102], 1e4); e("3", [180, 90], [130, 56], 20); N(F, "scA", 66, 138, "orders", ""); N(F, "scB", 180, 138, "users", ""); N(F, "jo", 120, 44, "join", "2,000"); N(F, "fi", 180, 90, "city = X", "20", 1); } F.text("na", 66, 159, "1,000,000", { tc: c.muted, z: 9.6 }); F.text("nb", 180, 159, "10,000", { tc: c.muted, z: 9.6 }); F.text("c", 14, 16, m ? "2,000 joined rows" : "1,000,000 joined rows", { al: "left", tc: p[1] }); F.cut(d, msg); }; show(0, "filter at the end: join everything first"); show(1, "filter first: only 20 users reach the join", 1.6);
  })],
  ["Join order by dynamic programming", "The best plan for each set of tables is built from the best plans of its smaller sets.", film((F, s, c, p) => {
    const R = [1000, 200, 50, 400], sel = { "01": 0.005, 12: 0.02, 23: 0.01 }, nm = "ABCD", card = (m) => { let v = 1; for (let i = 0; i < 4; i++) if (m >> i & 1) v *= R[i]; for (const k in sel) { const [a, b] = [...k]; if ((m >> a & 1) && (m >> b & 1)) v *= sel[k]; } return v; }, best = {}, nmOf = (m) => [...nm].filter((_, i) => m >> i & 1).join(""); const sets = range(15, (i) => i + 1).sort((a, b) => bits(a, 4).filter(Boolean).length - bits(b, 4).filter(Boolean).length || a - b), conn = (m) => { const on = range(4).filter((i) => m >> i & 1); return on[on.length - 1] - on[0] === on.length - 1; }, use = sets.filter(conn), pos = {}; [1, 2, 3, 4].forEach((k) => use.filter((m) => bits(m, 4).filter(Boolean).length === k).forEach((m, i, l) => (pos[m] = [130 + (i - (l.length - 1) / 2) * 60, 148 - (k - 1) * 42])));
    const show = (n, hot, tr, msg, d = 0.8) => { use.slice(0, n).forEach((m) => { const b = best[m], [x, y] = pos[m]; if (b && b.l) [b.l, b.r].forEach((q, i) => F.line(`e${m}.${i}`, x, y + 13, pos[q][0], pos[q][1] - 13, { stroke: tr.includes(m) ? p[1] : c.line, lw: tr.includes(m) ? 2 : 1 })); F.box("s" + m, x - 26, y - 13, 52, 26, { ...F.soft(m === hot || tr.includes(m) ? p[1] : c.accent, 0.2) }); F.text("n" + m, x, y - 5, nmOf(m), { z: 11 }); F.text("c" + m, x, y + 7, round(b.c), { z: 9.6, tc: c.muted }); }); F.cut(d, msg); };
    let n = 0; for (const m of use) { n++; const k = bits(m, 4).filter(Boolean).length; if (k === 1) best[m] = { c: 0 }; else { best[m] = { c: Infinity }; for (let a = (m - 1) & m; a; a = (a - 1) & m) { const b = m ^ a; if (a < b || !best[a] || !best[b]) continue; const v = best[a].c + best[b].c + card(m); if (v < best[m].c) best[m] = { c: v, l: a, r: b }; } } if (k > 1 || n === 4) show(n, m, [], k === 1 ? "four tables in a chain" : `best way to join ${nmOf(m)}`, 1); } const tr = []; const w = (m) => { if (best[m].l) { tr.push(m); w(best[m].l); w(best[m].r); } }; w(15); show(n, 15, tr, "number: rows made on the way", 1.2);
  })],
  ["Partition pruning", "The table is split by month, and the filter touches only the partitions it can match.", film((F, s, c, p) => {
    const M = "JFMAMJJASOND", r = rng(4), H = range(12, () => 30 + floor(r() * 60)); const show = (a, b, k, msg, d = 0.9) => { let tot = 0, rd = 0; H.forEach((h, i) => { const x = 16 + i * 19.4, on = i >= a && i <= b; tot += h; if (on) rd += h; F.box("b" + i, x, 136 - h, 16.4, h, { r: 2, ...(k && !on ? { stroke: c.line, fill: null } : F.soft(c.accent, k && on ? 0.25 : 0.12)) }); if (k > 1 && on) F.box("f" + i, x, 136 - h, 16.4, h, { r: 2, stroke: null, fill: c.accent }); F.text("m" + i, x + 8.2, 148, M[i], { tc: k && on ? c.ink : c.muted }); }); F.text("q", 16, 16, k ? `where month in ${M[a]}..${M[b]}` : "one partition per month", { al: "left" }); F.text("r", 246, 164, k > 1 ? `${round((rd / tot) * 100)}% of the table read` : "", { al: "right", tc: p[1] }); F.cut(d, msg); };
    show(0, 11, 0, "twelve partitions"); show(2, 4, 1, "nine cannot match", 1.2); show(2, 4, 2, "read the other three", 1.4); show(8, 8, 1, "a single month", 1); show(8, 8, 2, "one partition is enough", 0.8);
  })],
]);

const cat = {
  id: "storage", title: "Data storage",
  blurb: "How bits are kept, found, packed, copied and cleaned up, from punched cards to query plans.",
  items: [...media, ...memory, ...files, ...indexes, ...hashing, ...rowsCols, ...encodings, ...redundancy, ...replication, ...transactions, ...collectors, ...queries],
};
export default cat;
