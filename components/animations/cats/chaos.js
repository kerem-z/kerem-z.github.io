// Chaos and fractals: every item is computed live from its own equations.
const { PI, sin, cos, tan, tanh, abs, exp, log, sqrt, floor, ceil, round, sign, atan2, hypot, min, max, pow } = Math;
const TAU = 2 * PI;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (x) => { x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10); };
const seg = (t, a, b) => ease((t - a) / (b - a));
const fs = (s, k = 1) => max(9, min(s.w * 0.043, s.h * 0.056, 17) * k);
// Text that never gets wider than the stage.
const txt = (g, s, str, x, y, o = {}) => {
  let z = fs(s, o.k || 1);
  const f = (q) => { g.font = `${o.it ? "italic " : ""}${q}px ${s.font[o.f || "mono"]}`; };
  f(z);
  const room = o.max || s.w - 14, w = g.measureText(str).width;
  if (w > room) f(z * room / w);
  g.fillStyle = o.c || s.c.muted; g.textAlign = o.al || "left"; g.textBaseline = o.bl || "alphabetic";
  g.fillText(str, x, y);
};
const cap = (g, s, str, o = {}) => txt(g, s, str, s.w / 2, s.h - fs(s) * 0.75, { al: "center", ...o });
const pen = (g, c, w = 1) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = "round"; g.stroke(); };
const trace = (g, p, close) => { g.beginPath(); for (let i = 0; i < p.length; i++) i ? g.lineTo(p[i][0], p[i][1]) : g.moveTo(p[i][0], p[i][1]); if (close) g.closePath(); };
const poly = (g, p, c, w = 1, close = false) => { trace(g, p, close); pen(g, c, w); };
const area = (g, p, c) => { trace(g, p, true); g.fillStyle = c; g.fill(); };
const seg2 = (g, x0, y0, x1, y1, c, w = 1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); pen(g, c, w); };
const dot = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, max(0, r), 0, TAU); g.fillStyle = c; g.fill(); };
const ring = (g, x, y, r, c, w = 1) => { g.beginPath(); g.arc(x, y, max(0, r), 0, TAU); pen(g, c, w); };
const dash = (g, a = [3, 3]) => g.setLineDash(a);
// World box to pixels, with room for a caption line below. eq keeps the aspect ratio.
const view = (s, x0, x1, y0, y1, o = {}) => {
  const m = o.m ?? min(s.w, s.h) * 0.06, b = o.b ?? fs(s) * 2.2, W = s.w - 2 * m - (o.l || 0), H = s.h - m - max(b, m);
  let kx = W / (x1 - x0), ky = H / (y1 - y0);
  if (o.eq !== false) kx = ky = min(kx, ky);
  const ox = (o.l || 0) + m + (W - kx * (x1 - x0)) / 2, oy = m + (H - ky * (y1 - y0)) / 2;
  return { X: (x) => ox + (x - x0) * kx, Y: (y) => oy + (y1 - y) * ky, k: kx, ky, x0, x1, y0, y1, iX: (p) => x0 + (p - ox) / kx, iY: (p) => y1 - (p - oy) / ky };
};
const wipe = (g, s, a) => { g.save(); g.globalCompositeOperation = "destination-out"; g.fillStyle = `rgba(0,0,0,${a})`; g.fillRect(0, 0, s.w, s.h); g.restore(); };
const items = [];
const add = (group, name, note, def) => items.push({ name, group, note, ...def });

// ---- flows: one RK4 engine, three ways to show an orbit --------------------------------------------

const rk4 = (f, p, h) => {
  const [x, y, z] = p, a = f(x, y, z), b = f(x + a[0] * h / 2, y + a[1] * h / 2, z + a[2] * h / 2);
  const c = f(x + b[0] * h / 2, y + b[1] * h / 2, z + b[2] * h / 2), d = f(x + c[0] * h, y + c[1] * h, z + c[2] * h);
  return [x + h / 6 * (a[0] + 2 * b[0] + 2 * c[0] + d[0]), y + h / 6 * (a[1] + 2 * b[1] + 2 * c[1] + d[1]), z + h / 6 * (a[2] + 2 * b[2] + 2 * c[2] + d[2])];
};
const orbit = (f, h, p, n, sk = 1, skip = 3000) => {
  for (let i = 0; i < skip; i++) p = rk4(f, p, h);
  const q = new Float32Array(n * 3), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < sk; j++) p = rk4(f, p, h);
    for (let j = 0; j < 3; j++) { q[3 * i + j] = p[j]; lo[j] = min(lo[j], p[j]); hi[j] = max(hi[j], p[j]); }
  }
  return { q, n, mid: lo.map((v, i) => (v + hi[i]) / 2), r: hypot(...lo.map((v, i) => hi[i] - v)) / 2, sz: lo.map((v, i) => (hi[i] - v) / 2) };
};
// Turntable projection: rotation by a about the vertical (third) axis, camera raised by e.
const cam = (a, e, k, cx, cy) => {
  const ca = cos(a), sa = sin(a), ce = cos(e), se = sin(e);
  return (x, y, z, o) => { const u = x * ca - y * sa, v = x * sa + y * ca; o[0] = cx + u * k; o[1] = cy - (z * ce - v * se) * k; o[2] = v * ce + z * se; };
};
const FL = "Strange attractors";
let flowNo = 0;
const flow = (name, f, h, p0, eq, note, o = {}) => {
  const hue = flowNo++ % 6, N = o.n || 6500, style = o.style || "trace", ax = o.ax || [0, 1, 2];
  add(FL, name, note, {
    init(s) {
      const d = orbit(f, h, p0, N, o.sk || 3), q = d.q, st = s.st;
      st.v = new Float32Array(N * 3);
      let wide = 0; for (let i = 0; i < N; i++) wide = max(wide, hypot(q[3 * i + ax[0]] - d.mid[ax[0]], q[3 * i + ax[1]] - d.mid[ax[1]]));
      const top = s.h - fs(s) * (max(2, eq.length) * 1.2 + 0.8);
      st.k = min(s.w * 0.47 / wide, top * 0.5 / (d.sz[ax[2]] * 0.93 + wide * 0.27)) * (o.zoom || 1);
      st.cy = top / 2 + fs(s) * 0.4;
      st.mid = d.mid;
      for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) st.v[3 * i + j] = q[3 * i + ax[j]] - d.mid[ax[j]];
      if (style === "speed") {
        const sp = []; for (let i = 1; i < N; i++) sp.push(hypot(q[3 * i] - q[3 * i - 3], q[3 * i + 1] - q[3 * i - 2], q[3 * i + 2] - q[3 * i - 1]));
        const so = [...sp].sort((a, b) => a - b), cut = [1, 2, 3, 4].map((i) => so[floor(i * so.length / 5)]);
        st.cls = sp.map((v) => cut.filter((c) => v > c).length);
      }
    },
    draw(g, t, s, dt) {
      const st = s.st, v = st.v, o3 = [0, 0, 0], spin = (o.a || 0.5) + t * 0.14 + (s.mx === null ? 0 : (s.mx / s.w - 0.5) * 2);
      const pr = cam(spin, 0.36, st.k, s.w / 2, st.cy), col = s.p[hue];
      const strand = (a, b) => { g.beginPath(); for (let i = a; i <= b; i++) { pr(v[3 * i], v[3 * i + 1], v[3 * i + 2], o3); i > a ? g.lineTo(o3[0], o3[1]) : g.moveTo(o3[0], o3[1]); } };
      if (style === "trace") {
        const tail = 2400, rate = 170, T = (N - tail - 2) / rate, u = t % T, head = tail + floor(u * rate), B = 12;
        g.globalAlpha = min(1, u * 4 + 0.2, (T - u) * 2);
        for (let b = 0; b < B; b++) { strand(head - tail + floor(b * tail / B), head - tail + floor((b + 1) * tail / B)); pen(g, s.a(s.mix(s.c.ink, col, b / B), 0.08 + 0.8 * (b / B) ** 2), 0.7 + 0.5 * b / B); }
        dot(g, o3[0], o3[1], max(2, s.h * 0.012), col);
        g.globalAlpha = 1;
      } else if (style === "speed") {
        for (let c = 0; c < 5; c++) {
          g.beginPath();
          for (let i = 1; i < 3800; i++) if (st.cls[i - 1] === c) { const j = 3 * i; pr(v[j - 3], v[j - 2], v[j - 1], o3); g.moveTo(o3[0], o3[1]); pr(v[j], v[j + 1], v[j + 2], o3); g.lineTo(o3[0], o3[1]); }
          pen(g, s.a(s.mix(col, s.p[(hue + 1) % 6], c / 4), 0.62), 0.75);
        }
      } else {
        strand(0, 1500); pen(g, s.a(s.c.ink, 0.13), 0.6);
        const T = o.life || 16, u = t % T;
        if (!st.b || u < st.u) { const c = 3 * floor(s.rnd() * 1500); st.b = Array.from({ length: 420 }, () => [0, 1, 2].map((j) => { const back = ax.indexOf(j); return v[c + back] + st.mid[j] + (s.rnd() - 0.5) * 0.05 * o.r; })); }
        st.u = u;
        const n = max(1, round(min(dt, 0.034) * 60 * (o.sk || 3) / 2));
        for (let i = 0; i < st.b.length; i++) {
          for (let k = 0; k < min(n, 3); k++) st.b[i] = rk4(f, st.b[i], h);
          const p = st.b[i]; pr(p[ax[0]] - st.mid[ax[0]], p[ax[1]] - st.mid[ax[1]], p[ax[2]] - st.mid[ax[2]], o3);
          g.fillStyle = i % 5 ? s.a(col, 0.8) : s.a(s.p[(hue + 1) % 6], 0.9); const r = max(1.5, s.h * 0.008); g.fillRect(o3[0] - r / 2, o3[1] - r / 2, r, r);
        }
      }
      const z = fs(s) * 1.2;
      eq.forEach((e, i) => txt(g, s, e, fs(s) * 0.8, s.h - fs(s) * 0.7 - (eq.length - 1 - i) * z, { c: s.c.faint }));
    },
  });
};

flow("Lorenz butterfly", (x, y, z) => [10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z], 0.005, [1, 1, 1],
  ["ẋ = 10(y − x)", "ẏ = x(28 − z) − y", "ż = xy − 8z/3"], "The 1963 Lorenz system: an orbit circles one wing, then the other, and never repeats.", { sk: 3 });
flow("Rössler band", (x, y, z) => [-y - z, x + 0.2 * y, 0.2 + z * (x - 5.7)], 0.02, [1, 1, 0],
  ["ẋ = −y − z", "ẏ = x + 0.2y", "ż = 0.2 + z(x − 5.7)"], "Chaos from one nonlinear term: the orbit spirals out, lifts, folds and comes back in.", { sk: 3, style: "speed" });
flow("Chen attractor", (x, y, z) => [35 * (y - x), -7 * x - x * z + 28 * y, x * y - 3 * z], 0.002, [1, 1, 20],
  ["ẋ = 35(y − x)", "ẏ = −7x − xz + 28y", "ż = xy − 3z"], "A cousin of Lorenz that is not equivalent to it: a small cloud of points spreads over the whole set.", { sk: 3, style: "cloud", r: 40 });
flow("Thomas cyclic attractor", (x, y, z) => [sin(y) - 0.19 * x, sin(z) - 0.19 * y, sin(x) - 0.19 * z], 0.05, [1, 1.1, 0],
  ["ẋ = sin y − 0.19x", "ẏ = sin z − 0.19y", "ż = sin x − 0.19z"], "The three equations are the same after a cyclic change of names, so the set has a threefold axis.", { sk: 3 });
flow("Aizawa sphere", (x, y, z) => [(z - 0.7) * x - 3.5 * y, 3.5 * x + (z - 0.7) * y, 0.6 + 0.95 * z - z * z * z / 3 - (x * x + y * y) * (1 + 0.25 * z) + 0.1 * z * x * x * x], 0.01, [0.1, 0, 0],
  ["ẋ = (z − 0.7)x − 3.5y", "ẏ = 3.5x + (z − 0.7)y", "ż = 0.6 + 0.95z − z³/3 − …"], "The orbit wraps a ball from the outside and returns through a thin tube along the axis.", { sk: 3, style: "speed" });
flow("Halvorsen attractor", (x, y, z) => [-1.4 * x - 4 * y - 4 * z - y * y, -1.4 * y - 4 * z - 4 * x - z * z, -1.4 * z - 4 * x - 4 * y - x * x], 0.004, [-1.5, -1.5, 1],
  ["ẋ = −1.4x − 4y − 4z − y²", "ẏ = −1.4y − 4z − 4x − z²", "ż = −1.4z − 4x − 4y − x²"], "A flow with cyclic symmetry in x, y, z: three loops meet like the blades of a propeller.", { sk: 3 });
flow("Dadras attractor", (x, y, z) => [y - 3 * x + 2.7 * y * z, 1.7 * y - x * z + z, 2 * x * y - 9 * z], 0.005, [1, 1, 0],
  ["ẋ = y − 3x + 2.7yz", "ẏ = 1.7y − xz + z", "ż = 2xy − 9z"], "The Dadras and Momeni system, colored by the speed of the point.", { sk: 3, style: "speed" });
flow("Rabinovich-Fabrikant flow", (x, y, z) => [y * (z - 1 + x * x) + 0.87 * x, x * (3 * z + 1 - x * x) + 0.87 * y, -2 * z * (1.1 + x * y)], 0.005, [-1, 0, 0.5],
  ["ẋ = y(z − 1 + x²) + 0.87x", "ẏ = x(3z + 1 − x²) + 0.87y", "ż = −2z(1.1 + xy)"], "A model of waves in a plasma that is known to be hard to integrate well.", { sk: 6 });
flow("Nosé-Hoover oscillator", (x, y, z) => [y, -x + y * z, 1 - y * y], 0.02, [0, 5, 0],
  ["ẋ = y", "ẏ = −x + yz", "ż = 1 − y²"], "A conservative system: this orbit fills a chaotic sea and is not drawn to an attractor.", { sk: 4, style: "speed" });
flow("Sprott system S", (x, y, z) => [-x - 4 * y, x + z * z, 1 + x], 0.02, [0.05, 0.05, 0.05],
  ["ẋ = −x − 4y", "ẏ = x + z²", "ż = 1 + x"], "One of the very simple chaotic flows that Sprott found in 1994: six terms, one of them nonlinear.", { sk: 2, style: "cloud", r: 5 });
flow("Chua double scroll", (x, y, z) => { const v = -0.714 * x - 0.2145 * (abs(x + 1) - abs(x - 1)); return [15.6 * (y - x - v), x - y + z, -28 * y]; }, 0.005, [0.7, 0, 0],
  ["ẋ = 15.6(y − x − f(x))", "ẏ = x − y + z,  ż = −28y", "f piecewise linear"], "The state of a real electronic circuit with one piecewise linear resistor.", { sk: 5, ax: [1, 0, 2] });
flow("Simplest quadratic jerk flow", (x, y, z) => [y, z, -2.017 * z + y * y - x], 0.02, [-0.9, 0, 0.5],
  ["x''' = −2.017x'' + (x')² − x"], "Sprott's jerk equation has one quadratic term and one parameter, and it is still chaotic.", { sk: 4, style: "speed" });
flow("Burke-Shaw attractor", (x, y, z) => [-10 * (x + y), -y - 10 * x * z, 10 * x * y + 4.272], 0.004, [0.6, 0, 0],
  ["ẋ = −10(x + y)", "ẏ = −y − 10xz", "ż = 10xy + 4.272"], "A Lorenz-like flow that turns about a vertical axis in tight ribbons.", { sk: 3 });
flow("Shimizu-Morioka attractor", (x, y, z) => [y, (1 - z) * x - 0.75 * y, x * x - 0.45 * z], 0.02, [0.1, 0.1, 0],
  ["ẋ = y", "ẏ = (1 − z)x − 0.75y", "ż = x² − 0.45z"], "A reduced model for the Lorenz system at a large Rayleigh number.", { sk: 3, style: "cloud", r: 2, ax: [0, 1, 2] });
flow("Rucklidge convection flow", (x, y, z) => [-2 * x + 6.7 * y - y * z, x, -z + y * y], 0.01, [1, 0, 4.5],
  ["ẋ = −2x + 6.7y − yz", "ẏ = x", "ż = −z + y²"], "Two scrolls from a model of convection in a magnetic field.", { sk: 3 });
flow("Four-wing attractor", (x, y, z) => [0.2 * x + y * z, 0.01 * x - 0.4 * y - x * z, -z - x * y], 0.04, [1.3, -0.18, 0.01],
  ["ẋ = 0.2x + yz", "ẏ = 0.01x − 0.4y − xz", "ż = −z − xy"], "Three quadratic terms give an attractor with four wings.", { sk: 3, style: "speed" });
flow("Newton-Leipnik attractor", (x, y, z) => [-0.4 * x + y + 10 * y * z, -x - 0.4 * y + 5 * x * z, 0.175 * z - 5 * x * y], 0.01, [0.349, 0, -0.16],
  ["ẋ = −0.4x + y + 10yz", "ẏ = −x − 0.4y + 5xz", "ż = 0.175z − 5xy"], "Rigid body motion with linear feedback; this system has two strange attractors, and this is one of them.", { sk: 5 });
flow("Hindmarsh-Rose bursts in phase space", (x, y, z) => [y - x * x * x + 3 * x * x - z + 3.25, 1 - 5 * x * x - y, 0.005 * (4 * (x + 1.6) - z)], 0.03, [-1, 0, 3],
  ["ẋ = y − x³ + 3x² − z + 3.25", "ẏ = 1 − 5x² − y", "ż = 0.005(4(x + 1.6) − z)"], "A neuron model: fast loops are spikes, the slow drift between them is the rest between bursts.", { sk: 3, ax: [1, 2, 0] });
flow("Rikitake dynamo", (x, y, z) => [-2 * x + z * y, -2 * y + (z - 5) * x, 1 - x * y], 0.01, [1, 1, 1],
  ["ẋ = −2x + zy", "ẏ = −2y + (z − 5)x", "ż = 1 − xy"], "Two coupled disk dynamos, a toy model for the irregular flips of the magnetic field of the Earth.", { sk: 4, style: "cloud", r: 6 });
flow("Lorenz 1984 circulation", (x, y, z) => [-y * y - z * z - 0.25 * x + 2, x * y - 4 * x * z - y + 1, 4 * x * y + x * z - z], 0.01, [-1, 1, 1],
  ["ẋ = −y² − z² − x/4 + 2", "ẏ = xy − 4xz − y + 1", "ż = 4xy + xz − z"], "A tiny model of the atmosphere: x is the west wind and y, z are the phases of large eddies.", { sk: 3, style: "speed", ax: [1, 2, 0] });
flow("Sakarya attractor", (x, y, z) => [-x + y + y * z, -x - y + 0.4 * x * z, z - 0.3 * x * y], 0.01, [1, -1, 1],
  ["ẋ = −x + y + yz", "ẏ = −x − y + 0.4xz", "ż = z − 0.3xy"], "Two lobes that face away from each other and are joined by long, nearly straight flights.", { sk: 3 });
flow("Teacup food chain", (x, y, z) => { const a = 5 * x * y / (1 + 3 * x), b = 0.1 * y * z / (1 + 2 * y); return [x * (1 - x) - a, a - b - 0.4 * y, b - 0.01 * z]; }, 0.2, [0.7, 0.2, 9],
  ["prey x, predator y,", "top predator z", "(Hastings-Powell 1991)"], "A chaotic food chain with three species, known as the teacup because of its shape.", { sk: 5, ax: [0, 1, 2] });
flow("Moore-Spiegel oscillator", (x, y, z) => [y, z, -z - (6 - 20 + 20 * x * x) * y - 6 * x], 0.01, [0.1, 0, 0],
  ["x''' = −x'' − (20x² − 14)x' − 6x"], "A model of a fluid parcel in a stellar atmosphere, with slow drifts and sudden swings.", { sk: 2, style: "speed", ax: [0, 2, 1], zoom: 1 });
flow("Arnéodo attractor", (x, y, z) => [y, z, 5.5 * x - 3.5 * y - z - x * x * x], 0.01, [0.2, 0.2, -0.75],
  ["x''' = −x'' − 3.5x' + 5.5x − x³"], "A third-order equation with a cubic term: the orbit winds around two saddle-focus points.", { sk: 3, style: "cloud", r: 8 });
flow("Wimol-Banlue attractor", (x, y, z) => [y - x, -z * tanh(x), -2 + x * y + abs(y)], 0.02, [1, 0, 0],
  ["ẋ = y − x", "ẏ = −z tanh x", "ż = −2 + xy + |y|"], "Smooth and kinked nonlinear terms in one system give two folded lobes.", { sk: 3 });
flow("Three-scroll unified system", (x, y, z) => [40 * (y - x) + 0.16 * x * z, 55 * x + 20 * y - x * z, 0.833 * z + x * y - 0.65 * x * x], 0.0008, [0.349, 0, -0.16],
  ["ẋ = 40(y − x) + 0.16xz", "ẏ = 55x + 20y − xz", "ż = 0.833z + xy − 0.65x²"], "Li's system: two outer scrolls and a third one in the middle.", { sk: 4, style: "speed" });
flow("Chen-Lee gyro attractor", (x, y, z) => [5 * x - y * z, -10 * y + x * z, -0.38 * z + x * y / 3], 0.004, [1, 0, 4.5],
  ["ẋ = 5x − yz", "ẏ = −10y + xz", "ż = −0.38z + xy/3"], "Euler's equations for a turning rigid body with linear feedback added.", { sk: 5, ax: [0, 1, 2] });
flow("Chaotic finance model", (x, y, z) => [4.8 * x + z + x * y, -0.2 * y - x * x, -x - 1.2 * z], 0.01, [1, 0, 0.1],
  ["interest x, investment demand y,", "price index z"], "A small macroeconomic system in which the interest rate never settles.", { sk: 5, ax: [0, 2, 1] });

add(FL, "Nineteen simple chaotic flows", "Sprott's cases A to S from 1994: each has at most six terms, and each one is chaotic.", (() => {
  const F = [
    (x, y, z) => [y, -x + y * z, 1 - y * y], (x, y, z) => [y * z, x - y, 1 - x * y], (x, y, z) => [y * z, x - y, 1 - x * x],
    (x, y, z) => [-y, x + z, x * z + 3 * y * y], (x, y, z) => [y * z, x * x - y, 1 - 4 * x], (x, y, z) => [y + z, -x + 0.5 * y, x * x - z],
    (x, y, z) => [0.4 * x + z, x * z - y, -x + y], (x, y, z) => [-y + z * z, x + 0.5 * y, x - z], (x, y, z) => [-0.2 * y, x + z, x + y * y - z],
    (x, y, z) => [2 * z, -2 * y + z, -x + y + y * y], (x, y, z) => [x * y - z, x - y, x + 0.3 * z], (x, y, z) => [y + 3.9 * z, 0.9 * x * x - y, 1 - x],
    (x, y, z) => [-z, -x * x - y, 1.7 + 1.7 * x + y], (x, y, z) => [-2 * y, x + z * z, 1 + y - 2 * z], (x, y, z) => [y, x - z, x + x * z + 2.7 * y],
    (x, y, z) => [2.7 * y + z, -x + y * y, x + y], (x, y, z) => [-z, x - y, 3.1 * x + y * y + 0.5 * z], (x, y, z) => [0.9 - y, 0.4 + z, x * y - z],
    (x, y, z) => [-x - 4 * y, x + z * z, 1 + x]];
  return {
    init(s) {
      s.st.d = F.map((f, i) => { const d = orbit(f, 0.02, i ? [0.05, 0.05, 0.05] : [0, 5, 0], 900, 5, 2500); const m = d.sz.indexOf(min(...d.sz)); return { ...d, i: [0, 1, 2].filter((j) => j !== m) }; });
    },
    draw(g, t, s) {
      const C = s.w > s.h * 1.15 ? 5 : 4, R = ceil(19 / C), W = s.w / C, H = (s.h - 4) / R;
      s.st.d.forEach((d, n) => {
        const cx = (n % C + 0.55) * W, cy = (floor(n / C) + 0.5) * H + 2, [a, b] = d.i, kx = W * 0.36 / d.sz[a], ky = H * 0.38 / d.sz[b];
        const head = floor((t * 60 + n * 47) % 1000), P = (i) => [cx + (d.q[3 * i + a] - d.mid[a]) * kx, cy - (d.q[3 * i + b] - d.mid[b]) * ky];
        g.beginPath(); for (let i = 0; i < 900; i += 2) g.lineTo(...P(i)); pen(g, s.a(s.p[n % 6], 0.55), 0.6);
        if (head < 900) dot(g, ...P(head), 1.8, s.c.ink);
        if (n < 19) txt(g, s, String.fromCharCode(65 + n), (n % C) * W + 5, floor(n / C) * H + fs(s) + 2, { k: 0.9, c: s.c.faint });
      });
    },
  };
})());

add(FL, "Labyrinth walk", "Thomas's system with no friction: a deterministic orbit wanders through space like a random walk.", {
  init(s) { const f = (x, y, z) => [sin(y), sin(z), sin(x)]; s.st.o = [0, 1, 2, 3].map((i) => { let d = orbit(f, 0.05, [0.1 + i * 0.01, 0, 0], 2600, 6, 0); return d.q; }); s.st.b = 40; },
  draw(g, t, s) {
    const u = t % 14, n = floor(clamp(u / 11) * 2550) + 30, o = [0, 0, 0]; let r = 25;
    for (const q of s.st.o) for (let i = 0; i < n; i += 20) r = max(r, hypot(q[3 * i], q[3 * i + 1], q[3 * i + 2]));
    s.st.b += (r * 1.05 - s.st.b) * 0.08; if (u < 0.1) s.st.b = r;
    const pr = cam(0.7 + t * 0.1, 0.4, min(s.w, s.h) * 0.46 / s.st.b, s.w / 2, s.h / 2 - 4);
    s.st.o.forEach((q, j) => { g.beginPath(); for (let i = 0; i < n; i += 2) { pr(q[3 * i], q[3 * i + 1], q[3 * i + 2], o); g.lineTo(o[0], o[1]); } pen(g, s.a(s.p[j], 0.8), 0.9); dot(g, o[0], o[1], 2.4, s.p[j]); });
    cap(g, s, "ẋ = sin y,  ẏ = sin z,  ż = sin x", { c: s.c.faint });
  },
});

add(FL, "Mackey-Glass delay attractor", "A delay equation for blood cell counts, plotted as the value now against the value 17 time units ago.", {
  init(s) { const h = 0.1, D = 170, x = new Float32Array(26000).fill(1.2); for (let i = D; i < 25999; i++) { const d = x[i - D]; x[i + 1] = x[i] + h * (0.2 * d / (1 + d ** 10) - 0.1 * x[i]); } s.st.x = x; },
  draw(g, t, s) {
    const x = s.st.x, v = view(s, 0.2, 1.36, 0.2, 1.36, { eq: false }), n = 4000 + floor((t % 22) * 950), P = (i) => [v.X(x[i]), v.Y(x[i - 170])];
    g.beginPath(); for (let i = max(3000, n - 9000); i < n; i += 6) g.lineTo(...P(i)); pen(g, s.a(s.p[3], 0.35), 0.7);
    g.beginPath(); for (let i = n - 700; i < n; i += 5) g.lineTo(...P(i)); pen(g, s.p[1], 1.6); dot(g, ...P(n), 3, s.p[1]);
    cap(g, s, "ẋ = 0.2u/(1 + u¹⁰) − 0.1x,  u = x(t − 17)", { c: s.c.faint });
  },
});

// ---- maps of the plane: the picture is the visit count of one long orbit ----------------------------

const MP = "Maps of the plane";
let mapNo = 0;
const planeMap = (name, f, p0, eq, note, o = {}) => {
  const hue = mapNo++ % 6;
  add(MP, name, note, {
    keep: true,
    init(s) {
      let [x, y] = p0; const X = [], Y = [];
      for (let i = 0; i < (o.warm || 20000); i++) { [x, y] = f(x, y); if (i > 100) { X.push(x); Y.push(y); } }
      X.sort((a, b) => a - b); Y.sort((a, b) => a - b);
      const q = o.q || 0, e = (A, k) => A[clamp(floor(k * A.length), 0, A.length - 1)];
      const [a, b, c, d] = o.box || [e(X, q), e(X, 1 - q), e(Y, q), e(Y, 1 - q)], px = (b - a) * 0.02, py = (d - c) * 0.02;
      s.st = { x, y, u: 1e9, med: e(X, 0.5), v: view(s, a - px, b + px, c - py, d + py, { eq: o.eq }) };
    },
    draw(g, t, s) {
      const st = s.st, T = 15, u = t % T;
      if (u < st.u) { g.clearRect(0, 0, s.w, s.h); cap(g, s, eq, { c: s.c.faint }); }
      st.u = u;
      if (u > T - 1) { wipe(g, s, 0.07); return; }
      if (u > (o.dense ? 7 : T - 4)) return;
      const n = o.n || 900, big = min(s.w, s.h) > 330 ? 2 : 1, d = min(s.w, s.h) > 330 ? 0.9 : 0.75, a = o.alpha || 0.45;
      let { x, y } = st; const { X, Y } = st.v;
      // Two colors: was the point left or right of the median one step ago?
      const A = s.a(s.p[hue], a), B = s.a(s.p[(hue + 3) % 6], a), low = s.h - fs(s) * 2; let side;
      for (let i = 0; i < n * big; i++) { side = x > st.med; g.fillStyle = side ? A : B; [x, y] = f(x, y); const py = Y(y); if (py < low) g.fillRect(X(x), py, d, d); }
      st.x = x; st.y = y;
    },
  });
};

planeMap("Hénon map", (x, y) => [1 - 1.4 * x * x + y, 0.3 * x], [0.1, 0.1], "x → 1 − 1.4x² + y,  y → 0.3x", "The classic folded curve: zoom in on one line and it splits into many.", { eq: false });
planeMap("Lozi map", (x, y) => [1 - 1.7 * abs(x) + y, 0.5 * x], [0.1, 0.1], "x → 1 − 1.7|x| + y,  y → 0.5x", "The Hénon map with |x| in place of x², so every fold is a sharp corner.", { eq: false });
planeMap("Ikeda laser map", (x, y) => { const r = 0.4 - 6 / (1 + x * x + y * y), c = cos(r), q = sin(r); return [1 + 0.9 * (x * c - y * q), 0.9 * (x * q + y * c)]; }, [0.1, 0.1], "z → 1 + 0.9 z exp(i(0.4 − 6/(1+|z|²)))", "Light that goes around a ring cavity: the turn of each step depends on the brightness.");
planeMap("Clifford attractor", (x, y) => [sin(-1.4 * y) + cos(-1.4 * x), sin(1.6 * x) + 0.7 * cos(1.6 * y)], [0.1, 0.1], "a = −1.4, b = 1.6, c = 1, d = 0.7", "x goes to sin(ay) + c cos(ax) and y goes to sin(bx) + d cos(by).", { src: "https://paulbourke.net/fractals/clifford/", n: 1300, alpha: 0.2, dense: 1 });
planeMap("Peter de Jong attractor", (x, y) => [sin(1.4 * y) - cos(-2.3 * x), sin(2.4 * x) - cos(-2.1 * y)], [0.1, 0.1], "a = 1.4, b = −2.3, c = 2.4, d = −2.1", "x goes to sin(ay) − cos(bx) and y goes to sin(cx) − cos(dy).", { n: 1300, alpha: 0.2, dense: 1 });
planeMap("Tinkerbell map", (x, y) => [x * x - y * y + 0.9 * x - 0.6013 * y, 2 * x * y + 2 * x + 0.5 * y], [-0.72, -0.64], "a = 0.9, b = −0.6013, c = 2, d = 0.5", "x goes to x² − y² + ax + by and y goes to 2xy + cx + dy, and the orbit flies in loops.", { eq: false });
planeMap("Gumowski-Mira map", (() => { const G = (x) => -0.7 * x + 3.4 * x * x / (1 + x * x); return (x, y) => { const a = y + 0.008 * y * (1 - 0.05 * y * y) + G(x); return [a, -x + G(a)]; }; })(), [0.1, 0.1], "G(x) = μx + 2(1−μ)x²/(1+x²),  μ = −0.7", "Made at CERN to study orbits in accelerators; the pictures look like sea animals.", { n: 1200 });
planeMap("Hopalong map", (x, y) => [y - sign(x) * sqrt(abs(x)), 0.4 - x], [0.1, 0], "x → y − sgn(x)√|x|,  y → 0.4 − x", "Barry Martin's map with b = 1 and c = 0: the point hops between nested cells as they grow.", { box: [-3.1, 3.1, -2.7, 3.45], n: 1400 });
planeMap("Holmes cubic map", (x, y) => [y, -0.2 * x + 2.75 * y - y * y * y], [0.5, 0.5], "x → y,  y → −0.2x + 2.75y − y³", "A discrete relative of the Duffing oscillator with two folded halves.");
planeMap("Delayed logistic map", (x, y) => [y, 2.27 * y * (1 - x)], [0.5, 0.5], "xₙ₊₁ = 2.27 xₙ(1 − xₙ₋₁)", "Growth limited by last year's population: a closed curve that has just broken up into chaos.");
planeMap("Burgers map", (x, y) => [0.75 * x - y * y, 1.75 * y + x * y], [-0.1, 0.1], "x → 0.75x − y²,  y → 1.75y + xy", "A discrete toy model of the coupling between a mean flow and turbulence.");
planeMap("Coupled logistic squares", (x, y) => [(3.7 - x - 0.1 * y) * x, (3.7 - y - 0.15 * x) * y], [0.1, 0.12], "x → (3.7−x−0.1y)x,  y → (3.7−y−0.15x)y", "Two populations with weak competition, also called the Ushiki map.");
const icon = (l, a, b, c, n) => (x, y) => { let u = 1, v = 0; for (let i = 0; i < n - 1; i++) [u, v] = [u * x - v * y, u * y + v * x]; const re = u * x - v * y, k = l + a * (x * x + y * y) + b * re; return [k * x + c * u, k * y - c * v]; };
planeMap("Fivefold symmetric icon", icon(-2.34, 2, 0.2, 0.1, 5), [0.1, 0.12], "z → (λ + α|z|² + β Re z⁵) z + γ z̄⁴", "A Field and Golubitsky map: chaos inside, exact fivefold symmetry on average.", { n: 1300, alpha: 0.22, dense: 1 });
planeMap("Ninefold symmetric icon", icon(-2.05, 3, -16.79, 1, 9), [0.1, 0.12], "z → (λ + α|z|² + β Re z⁹) z + γ z̄⁸", "The same family with n = 9, where the orbit weaves a round window.", { n: 1300, alpha: 0.22, dense: 1 });

// Area-preserving maps: many orbits at once, each with its own color.
const seaMap = (name, f, seeds, box, eq, note, o = {}) => add(MP, name, note, {
  keep: true,
  init(s) { s.st = { p: seeds(s), u: 1e9, v: view(s, ...box, { eq: o.eq }) }; },
  draw(g, t, s) {
    const st = s.st, u = t % 15, { X, Y } = st.v;
    if (u < st.u) { g.clearRect(0, 0, s.w, s.h); st.p = seeds(s); cap(g, s, eq, { c: s.c.faint }); }
    st.u = u;
    if (u > 14) return wipe(g, s, 0.07);
    if (u > 11) return;
    const d = min(s.w, s.h) > 330 ? 1.1 : 0.8, m = o.m || 14;
    st.p.forEach((p, i) => {
      g.fillStyle = s.a(i % 7 === 6 ? s.c.ink : s.p[i % 7], 0.6);
      for (let k = 0; k < m; k++) { p = f(p[0], p[1]); if (abs(p[0]) + abs(p[1]) > 1e4) break; if (p[0] >= box[0] && p[0] <= box[1] && p[1] >= box[2] && p[1] <= box[3]) g.fillRect(X(p[0]), Y(p[1]), d, d); }
      st.p[i] = abs(p[0]) + abs(p[1]) > 1e4 ? [1e9, 1e9] : p;
    });
  },
});
const wrap = (x) => { x %= TAU; return x < 0 ? x + TAU : x; };
seaMap("Chirikov standard map", (x, y) => { y = wrap(y + 0.971635 * sin(x)); return [wrap(x + y), y]; },
  (s) => Array.from({ length: 60 }, (_, i) => [i % 2 ? PI : s.rnd() * TAU, (i + 0.5) / 60 * TAU]), [0, TAU, 0, TAU], "p → p + K sin θ,  θ → θ + p,  K = 0.971635",
  "Near this K the last golden-ratio curve that separates the chaotic zones breaks.", { eq: false });
seaMap("Hénon quadratic twist map", (() => { const c = 0.24, q = sqrt(1 - c * c); return (x, y) => { const w = y - x * x; return [x * c - w * q, x * q + w * c]; }; })(),
  () => Array.from({ length: 34 }, (_, i) => [0.02 + i * 0.024, 0]).concat([[0.57, 0.16], [0.55, 0.18]]), [-1, 1, -1, 1], "area-preserving, cos α = 0.24",
  "Smooth curves around the center, five islands around them, then a thin chaotic belt.");
seaMap("Gingerbread man map", (x, y) => [1 - y + abs(x), x], (s) => Array.from({ length: 36 }, (_, i) => [-0.1 - i * 0.11 + s.rnd() * 0.02, 0.05]), [-4.5, 9, -4.5, 9], "x → 1 − y + |x|,  y → x",
  "A piecewise linear map: calm hexagons sit inside a chaotic region that looks like a cookie.");

add(MP, "Kicked rotor from order to chaos", "The standard map while K rises: straight curves bend, make islands, and dissolve into a chaotic sea.", {
  init(s) { s.st.q = Array.from({ length: 40 }, (_, i) => [i % 2 ? PI : s.rnd() * TAU, (i + 0.5) / 40 * TAU]); },
  draw(g, t, s) {
    const u = t % 16, K = 3 * ease(u / 13), v = view(s, 0, TAU, 0, TAU, { eq: false });
    s.st.q.forEach(([x, y], i) => { g.fillStyle = s.a(s.p[i % 6], 0.75); for (let k = 0; k < 85; k++) { y = wrap(y + K * sin(x)); x = wrap(x + y); g.fillRect(v.X(x), v.Y(y), 1.1, 1.1); } });
    cap(g, s, `K = ${K.toFixed(2)}`);
  },
});

add(MP, "De Jong attractor in motion", "The four parameters drift slowly, so the attractor flows from one shape to the next.", {
  draw(g, t, s) {
    const a = 1.6 + 0.5 * sin(t * 0.13), b = -2.2 + 0.35 * sin(t * 0.17 + 1), c = 2.2 + 0.4 * cos(t * 0.11), d = -2 + 0.4 * sin(t * 0.19 + 2);
    const v = view(s, -2, 2, -2, 2, { b: 0 }); let x = 0.1, y = 0.1; const big = min(s.w, s.h) > 330 ? 2 : 1;
    for (let q = 0; q < 2; q++) { g.fillStyle = s.a(s.p[q ? 4 : 0], 0.5); for (let i = 0; i < 2600 * big; i++) { const n = sin(a * y) - cos(b * x); y = sin(c * x) - cos(d * y); x = n; g.fillRect(v.X(x), v.Y(y), 0.9, 0.9); } }
  },
});

add(MP, "Arnold's cat map returns", "The map (x, y) to (2x + y, x + y) shuffles a 55 by 55 picture, and after 10 steps the picture is back.", {
  init(s) {
    const N = 55, a = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = (x + 0.5) / N * 2 - 1, v = 1 - (y + 0.5) / N * 2, r = hypot(u, v + 0.1), ear = v > 0.35 && v < 0.85 && abs(abs(u) - 0.42) < (0.85 - v) * 0.45;
      const eye = hypot(abs(u) - 0.24, v - 0.05) < 0.1, nose = abs(u) < 0.07 && abs(v + 0.18) < 0.05, wh = abs(u) > 0.2 && abs(u) < 0.62 && (abs(v + 0.2 + 0.0) < 0.02 || abs(v + 0.32) < 0.02);
      a.push(eye ? 2 : nose || wh ? 3 : r < 0.64 || ear ? 1 : 0);
    }
    s.st.a = a; s.st.N = N;
  },
  draw(g, t, s) {
    const { a, N } = s.st, u = t % 15, n = min(10, max(0, floor((u - 1.2) / 1.05) + 1)), S = min(s.w, s.h - fs(s) * 2.6) * 0.92, x0 = (s.w - S) / 2, y0 = (s.h - fs(s) * 2 - S) / 2, d = S / N;
    let A = 1, B = 0, C = 0, D = 1; for (let i = 0; i < n; i++) [A, B, C, D] = [(2 * A + C) % N, (2 * B + D) % N, (A + C) % N, (B + D) % N];
    for (let c = 1; c < 4; c++) { g.fillStyle = [0, s.p[0], s.p[2], s.c.ink][c]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (a[y * N + x] === c) g.fillRect(x0 + ((A * x + B * y) % N) * d, y0 + ((C * x + D * y) % N) * d, d + 0.3, d + 0.3); }
    g.strokeStyle = s.c.line; g.lineWidth = 1; g.strokeRect(x0, y0, S, S);
    cap(g, s, `step ${n} of 10`);
  },
});

add(MP, "Baker's map kneads the square", "Stretch to double width, cut in half, stack: points that start together are soon far apart.", {
  init(s) { s.st.p = Array.from({ length: 900 }, () => [s.rnd(), s.rnd()]).map(([x, y]) => ({ x, y, c: hypot(x - 0.5, y - 0.5) < 0.3 ? 1 : 0 })); s.st.n = 0; s.st.o = s.st.p.map((p) => ({ ...p })); },
  draw(g, t, s) {
    const st = s.st, per = 3.2, R = 6, n = floor(t / per) % (R + 1);
    if (n !== st.n) { st.n = n; if (!n) st.p = st.o.map((p) => ({ ...p })); else for (const p of st.p) { const r = p.x >= 0.5; p.x = 2 * p.x - (r ? 1 : 0); p.y = p.y / 2 + (r ? 0.5 : 0); } }
    const u = n === R ? 0 : t % per, a = seg(u, 0.5, 1.5), b = seg(u, 1.6, 2.6), H = min(s.h * 0.72, s.w * 0.44), x0 = s.w / 2 - H * (1 + a - b) / 2, y1 = s.h * 0.5 + H * 0.42;
    const P = (x, y) => { let X = x * (1 + a), Y = y * (1 - a / 2); if (x >= 0.5) { X -= b; Y += b * 0.5 + sin(b * PI) * 0.12; } return [x0 + X * H, y1 - Y * H]; };
    for (const h of [0, 1]) area(g, [P(h * 0.5, 0), P(h * 0.5 + 0.4999, 0), P(h * 0.5 + 0.4999, 1), P(h * 0.5, 1)], s.a(s.p[h ? 2 : 3], 0.13));
    for (const p of st.p) { const [x, y] = P(p.x, p.y); g.fillStyle = p.c ? s.p[1] : s.a(s.c.ink, 0.3); g.fillRect(x - 0.9, y - 0.9, 1.9, 1.9); }
    cap(g, s, `after ${n} ${n === 1 ? "step" : "steps"}`);
  },
});

add(MP, "Smale horseshoe", "Stretch the square, bend it, lay it over itself: the points that never leave form a Cantor set.", {
  draw(g, t, s) {
    const u = t % 9, a = seg(u, 0.6, 2.4), b = seg(u, 2.6, 5), S = min(s.w, s.h) * 0.42, cx = s.w / 2, cy = s.h * 0.5;
    g.strokeStyle = s.c.faint; g.lineWidth = 1; dash(g); g.strokeRect(cx - S / 2, cy - S / 2, S, S); g.setLineDash([]);
    const L = lerp(1, 3.3, a), W = lerp(1, 0.27, a), sep = 0.56, bend = b * PI;
    // The strip is a rectangle whose middle part (length = bend * radius) is turned into an arc.
    const P = (l, w) => {
      const y = (l - 0.5) * L, q = (w - 0.5) * W; if (b < 0.004) return [cx + q * S, cy - y * S];
      const al = sep / 2 * PI, R = al / bend, h = al / 2; let x, z, th;
      if (abs(y) <= h) { th = y / R; x = R * (1 - cos(th)) + q * cos(th); z = R * sin(th) - q * sin(th); } else { const e = sign(y); th = e * h / R; x = R * (1 - cos(th)) + (abs(y) - h) * sin(abs(th)) + q * cos(th); z = R * sin(th) + (y - e * h) * cos(th) - q * sin(th); }
      // Turn by 90 degrees while it bends so that the legs stand upright.
      const k = -b * PI / 2, X = (x - b * 1.03) * cos(k) - z * sin(k), Z = (x - b * 1.03) * sin(k) + z * cos(k); return [cx + X * S, cy - Z * S];
    };
    const n = 70, e1 = [], e2 = []; for (let i = 0; i <= n; i++) { e1.push(P(i / n, 0)); e2.push(P(i / n, 1)); }
    area(g, e1.concat(e2.reverse()), s.a(s.p[0], 0.2)); trace(g, e1.concat(e2), true); pen(g, s.p[0], 1.4);
    for (let j = 1; j < 10; j++) { g.beginPath(); for (let w = 0; w <= 1.01; w += 0.25) g.lineTo(...P(j / 10, w)); pen(g, s.a(s.p[1], 0.7), 1); }
    cap(g, s, u < 2.5 ? "stretch" : u < 5.1 ? "fold" : "two strips stay in the square");
  },
});

add(MP, "Search for strange maps", "Sprott's method: random quadratic maps are tested, and only those with a positive Lyapunov exponent stay.", {
  init(s) { s.st = { f: [], tried: 0, wait: 0, cur: 0 }; },
  draw(g, t, s) {
    const st = s.st, C = s.w > s.h * 1.2 ? 4 : 3, R = 3, M = C * R;
    if (st.f.length < M) {
      for (let q = 0; q < 14 && st.f.length < M; q++) {
        st.tried++;
        const a = Array.from({ length: 12 }, () => round((s.rnd() * 2.4 - 1.2) * 10) / 10), F = (x, y) => [a[0] + a[1] * x + a[2] * x * x + a[3] * x * y + a[4] * y + a[5] * y * y, a[6] + a[7] * x + a[8] * x * x + a[9] * x * y + a[10] * y + a[11] * y * y];
        let p = [0.05, 0.05], d = [1, 0], L = 0, n = 0, ok = true; const pts = [];
        for (; n < 2600; n++) {
          const [x, y] = p, dx = (a[1] + 2 * a[2] * x + a[3] * y) * d[0] + (a[3] * x + a[4] + 2 * a[5] * y) * d[1], dy = (a[7] + 2 * a[8] * x + a[9] * y) * d[0] + (a[9] * x + a[10] + 2 * a[11] * y) * d[1], r = hypot(dx, dy) || 1e-12;
          L += log(r); d = [dx / r, dy / r]; p = F(x, y); if (!(abs(p[0]) + abs(p[1]) < 100) || (n === 300 && L / n < 0.01)) { ok = false; break; } if (n > 200) pts.push(p);
        }
        if (!ok || L / n < 0.03) continue;
        const X = pts.map((z) => z[0]), Y = pts.map((z) => z[1]), b = [min(...X), max(...X), min(...Y), max(...Y)];
        st.f.push({ pts: pts.map(([x, y]) => [(x - b[0]) / (b[1] - b[0]), (y - b[2]) / (b[3] - b[2])]), n: 0, L: L / n });
      }
    } else if ((st.wait += 1 / 60) > 5) s.st = { f: [], tried: 0, wait: 0 };
    const H = (s.h - fs(s) * 2) / R, W = s.w / C;
    st.f.forEach((m, i) => { const x = (i % C) * W + W * 0.12, y = floor(i / C) * H + H * 0.12; m.n = min(1300, m.n + 40); g.fillStyle = s.a(s.p[i % 6], 0.8); for (let j = 0; j < m.n; j += 1) g.fillRect(x + m.pts[j][0] * W * 0.76, y + m.pts[j][1] * H * 0.78, 0.9, 0.9); });
    cap(g, s, `${st.f.length} chaotic of ${st.tried} tried`);
  },
});

// ---- bifurcations -----------------------------------------------------------------------------------

const BF = "Bifurcations";
let bifNo = 0;
const bif = (name, note, o) => {
  const hue = bifNo++ % 6;
  add(BF, name, note, {
    keep: true, init(s) { s.st = { i: 0, u: 1e9 }; },
    draw(g, t, s) {
      const st = s.st, T = 14, u = t % T, n = min(o.cols || 520, floor(s.w * 1.4)), v = view(s, o.r[0], o.r[1], o.x[0], o.x[1], { eq: false });
      if (u < st.u) { g.clearRect(0, 0, s.w, s.h); st.i = 0; cap(g, s, o.label, { c: s.c.faint }); }
      st.u = u;
      if (u > T - 1) return wipe(g, s, 0.07);
      const to = min(n, ceil(u / 8 * n) + 6), pts = o.n || 150;
      for (let c = 0; st.i < to && c < 14; st.i++, c++) {
        const r = lerp(o.r[0], o.r[1], st.i / n); let x = o.x0 ?? 0.4, y = 0;
        for (let k = 0; k < (o.tr || 500); k++) [x, y] = o.f(x, r, y);
        g.fillStyle = s.a(s.mix(s.p[hue], s.p[(hue + 1) % 6], st.i / n), o.alpha || 0.3);
        for (let k = 0; k < pts; k++) { [x, y] = o.f(x, r, y); if (x >= o.x[0] && x <= o.x[1]) g.fillRect(v.X(r), v.Y(x), 0.9, 0.9); }
      }
    },
  });
};
bif("Logistic map cascade", "The period doubles again and again as r grows, then chaos starts near 3.57 with windows of order inside.", { r: [2.8, 4], x: [0, 1], f: (x, r) => [r * x * (1 - x), 0], label: "x → r x(1 − x),  r from 2.8 to 4" });
bif("Tent map bifurcation", "No period doubling cascade here: the tent map becomes chaotic at once when the slope passes 1.", { r: [0.9, 2], x: [0, 1], f: (x, r) => [r * min(x, 1 - x) , 0], x0: 0.4123, label: "x → μ min(x, 1 − x),  μ from 0.9 to 2" });
bif("Gauss map bifurcation", "Also called the mouse map: the cascade opens and then closes again as β moves.", { r: [-1, 1], x: [-1, 1.5], f: (x, r) => [exp(-6.2 * x * x) + r, 0], x0: 0, label: "x → exp(−6.2x²) + β,  β from −1 to 1" });
bif("Ricker population model", "Fish stocks with exponential crowding: stable, then boom and bust, then chaos.", { r: [1.5, 4], x: [0, 5.2], f: (x, r) => [x * exp(r * (1 - x)), 0], x0: 0.5, label: "x → x exp(r(1 − x)),  r from 1.5 to 4" });
bif("Cubic map bifurcation", "An odd map has two attractors; at a = 2.6 they collide and join into one.", { r: [1.5, 3], x: [-1.2, 1.2], f: (x, r) => [r * x * (1 - x * x), 0], x0: 0.1, label: "x → a x(1 − x²),  a from 1.5 to 3" });
bif("Hénon map bifurcation", "The x values of the Hénon map with b = 0.3 while a goes from 0 to 1.4.", { r: [0, 1.4], x: [-1.5, 1.5], f: (x, r, y) => [1 - r * x * x + y, 0.3 * x], x0: 0, label: "b = 0.3,  a from 0 to 1.4" });

add(BF, "Rössler bifurcation by peaks", "For each c the flow is integrated, and the local maxima of x are plotted: a flow has the same cascade as a map.", {
  keep: true, init(s) { s.st = { i: 0, wait: 0 }; },
  draw(g, t, s) {
    const st = s.st, n = 220, v = view(s, 2.5, 6.2, 2, 13, { eq: false });
    if (st.i === 0) { g.clearRect(0, 0, s.w, s.h); cap(g, s, "a = b = 0.2,  c from 2.5 to 6.2", { c: s.c.faint }); st.p = [1, 1, 0]; }
    if (st.i >= n) { st.wait++; if (st.wait > 260) wipe(g, s, 0.08); if (st.wait > 310) { st.i = 0; st.wait = 0; } return; }
    const c = lerp(2.5, 6.2, st.i / n), f = (x, y, z) => [-y - z, x + 0.2 * y, 0.2 + z * (x - c)]; let p = st.p, a = p[0], up = false;
    g.fillStyle = s.a(s.mix(s.p[3], s.p[4], st.i / n), 0.75);
    for (let k = 0; k < 4200; k++) { p = rk4(f, p, 0.05); const w = p[0] > a; if (up && !w && k > 1400) g.fillRect(v.X(c), v.Y(a), max(1, v.k * 3.7 / n), 1); up = w; a = p[0]; }
    st.p = p; st.i++;
  },
});

add(BF, "Feigenbaum zoom", "Zooming in at the onset of chaos by 4.669 in r and by 2.503 in x gives nearly the same picture again.", {
  draw(g, t, s) {
    const T = 9, z = ease((t % T) / (T - 1.5)) * 2, dl = 4.669201609, al = 2.502907875, r0 = 3.5699456718, n = min(300, floor(s.w)), v = view(s, 0, 1, 0, 1, { eq: false });
    const kx = 1 / pow(dl, z), ky = 1 / pow(al, z), a = r0 - 0.75 * kx, b = r0 + 0.43 * kx, y0 = 0.5;
    g.beginPath(); g.rect(v.X(0), v.Y(1), v.k, v.ky); g.clip(); g.fillStyle = s.a(s.p[0], 0.55);
    for (let i = 0; i < n; i++) {
      const r = lerp(a, b, i / n); if (r > 4) continue; let x = 0.5; for (let k = 0; k < 256; k++) x = r * x * (1 - x);
      for (let k = 0; k < 64; k++) { x = r * x * (1 - x); const q = 0.5 + (x - y0) / ky; if (q > 0 && q < 1) g.fillRect(v.X(i / n), v.Y(q), max(1, v.k / n), 1); }
    }
    g.restore(); g.save(); cap(g, s, `r in [${a.toFixed(4)}, ${min(b, 4).toFixed(4)}],  x zoom ${(1 / ky).toFixed(1)}`);
  },
});

add(BF, "Lyapunov exponent under the cascade", "Above: the logistic map. Below: its Lyapunov exponent, which is positive exactly where nearby orbits separate.", {
  init(s) {
    const n = 420, L = [], P = []; for (let i = 0; i < n; i++) { const r = lerp(3.4, 4, i / (n - 1)); let x = 0.5123, q = 0; for (let k = 0; k < 400; k++) x = r * x * (1 - x); const c = []; for (let k = 0; k < 900; k++) { q += log(max(1e-9, abs(r * (1 - 2 * x)))); x = r * x * (1 - x); if (k < 24) c.push(x); } L.push(q / 900); P.push(c); }
    s.st = { L, P, n };
  },
  draw(g, t, s) {
    const { L, P, n } = s.st, u = t % 12, m = floor(clamp(u / 7 + 0.05) * n), M = s.w * 0.06, W = s.w - 2 * M, h1 = s.h * 0.48, X = (i) => M + i / (n - 1) * W, y0 = s.h * 0.68, ky = s.h * 0.2;
    g.fillStyle = s.a(s.c.ink, 0.5); for (let i = 0; i < m; i++) for (const x of P[i]) g.fillRect(X(i), 6 + (1 - x) * h1, 0.9, 0.9);
    seg2(g, M, y0, s.w - M, y0, s.c.line);
    for (let i = 0; i < m; i++) { const y = y0 - clamp(L[i], -1, 1) * ky; g.fillStyle = L[i] > 0 ? s.p[1] : s.p[0]; g.fillRect(X(i), min(y, y0), max(0.8, W / n), abs(y - y0)); }
    txt(g, s, "λ > 0", M, y0 - ky * 0.5, { c: s.p[1] }); cap(g, s, "r from 3.4 to 4", { c: s.c.faint });
  },
});

add(BF, "Intermittency before period three", "Just below r = 1 + √8 the orbit looks periodic for a long time, bursts, and is caught again.", {
  init(s) { const r = 1 + sqrt(8) - 0.00006; let x = 0.5; const a = []; for (let i = 0; i < 3000; i++) { x = r * x * (1 - x); a.push(x); } s.st.a = a; },
  draw(g, t, s) {
    const a = s.st.a, n = 330, off = floor(t * 45) % (a.length - n), v = view(s, 0, n, 0, 1, { eq: false });
    for (let i = 0; i < n; i++) { const j = i + off, calm = j > 3 && abs(a[j] - a[j - 3]) < 0.02; g.fillStyle = calm ? s.p[0] : s.p[1]; g.fillRect(v.X(i) - 0.9, v.Y(a[j]) - 0.9, 1.8, 1.8); }
    cap(g, s, "xₙ over n,  r = 1 + √8 − 0.00006", { c: s.c.faint });
  },
});

add(BF, "Devil's staircase of the circle map", "The rotation number of the critical circle map locks onto every rational number on a small interval of Ω.", {
  init(s) { const n = 700, W = []; for (let i = 0; i <= n; i++) { let x = 0; for (let k = 0; k < 700; k++) x = x + i / n - sin(TAU * x) / TAU; W.push(x / 700); } s.st.W = W; },
  draw(g, t, s) {
    const W = s.st.W, n = W.length - 1, u = t % 12, m = floor(clamp(u / 6 + 0.04) * n), v = view(s, 0, 1, 0, 1, { l: fs(s) * 2 });
    seg2(g, v.X(0), v.Y(0), v.X(1), v.Y(0), s.c.line); seg2(g, v.X(0), v.Y(0), v.X(0), v.Y(1), s.c.line);
    [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]].forEach(([p, q]) => { dash(g, [2, 3]); seg2(g, v.X(0), v.Y(p / q), v.X(1), v.Y(p / q), s.c.line); g.setLineDash([]); txt(g, s, `${p}/${q}`, v.X(0) - 4, v.Y(p / q), { al: "right", bl: "middle", k: 0.85 }); });
    g.beginPath(); for (let i = 0; i <= m; i++) g.lineTo(v.X(i / n), v.Y(W[i])); pen(g, s.p[0], 1.6); dot(g, v.X(m / n), v.Y(W[m]), 3, s.p[1]);
    cap(g, s, "winding number over Ω,  K = 1", { c: s.c.faint });
  },
});

add(BF, "Arnold tongues", "Regions of mode locking in the circle map: each tongue grows from one rational number on the bottom axis.", {
  frag: `vec3 scene(vec2 uv,float t){vec2 a=vec2(res.x/res.y,1.);vec2 p=uv/a*.5+.5;float O=p.x,K=p.y*(1.+.35*sin(t*.25)*0.+.0);
  float x=.2;for(int i=0;i<120;i++)x=fract(x+O-K*sin(TAU*x)/TAU);float s=x,y=x,w=0.,best=1.,q=0.;
  for(int i=1;i<=60;i++){float d=O-K*sin(TAU*y)/TAU;y+=d;float e=abs(y-s-floor(y-s+.5));if(e<.004&&q==0.){q=float(i);} }
  float show=fract(t/12.)*14.;vec3 c=bg;if(q>0.&&q<=8.){float on=sat((show-q)*2.)*sat((14.-show)*2.+.0)+.0;vec3 h=q<1.5?accent:q<2.5?c1:q<3.5?c2:q<4.5?c3:q<5.5?c4:c5;c=mix(bg,h,(.25+.75*max(on,.0))*(.9-.06*q));}return c;}`,
});

add(BF, "Invariant density at r = 4", "A histogram of one orbit of the logistic map builds up to 1 / (π√(x(1 − x))).", {
  init(s) { s.st = { b: new Float32Array(60), n: 0, x: 0.31234 }; },
  draw(g, t, s) {
    const st = s.st, u = t % 12; if (u < (st.u || 0)) { st.b.fill(0); st.n = 0; } st.u = u; const v = view(s, 0, 1, 0, 4, { eq: false });
    if (u < 9) for (let i = 0; i < 3 + u * u * 6; i++) { st.x = 4 * st.x * (1 - st.x); if (st.x <= 0 || st.x >= 1) st.x = 0.3123; st.b[min(59, floor(st.x * 60))]++; st.n++; }
    for (let i = 0; i < 60; i++) { const y = min(4, st.b[i] / st.n * 60); g.fillStyle = s.a(s.p[0], 0.45); g.fillRect(v.X(i / 60) + 0.5, v.Y(y), v.k / 60 - 1, v.Y(0) - v.Y(y)); }
    g.beginPath(); for (let i = 1; i < 200; i++) { const x = i / 200, y = 1 / (PI * sqrt(x * (1 - x))); if (y < 4) g.lineTo(v.X(x), v.Y(y)); } pen(g, s.p[1], 1.6);
    seg2(g, v.X(0), v.Y(0), v.X(1), v.Y(0), s.c.line); cap(g, s, `${st.n} iterates`);
  },
});

add(BF, "Hopf bifurcation", "As μ passes 0 the rest point becomes unstable and a round limit cycle of radius √μ is born.", {
  init(s) { s.st.p = Array.from({ length: 26 }, () => ({ q: [s.rnd() * 3 - 1.5, s.rnd() * 3 - 1.5], h: [] })); },
  draw(g, t, s) {
    const mu = -0.6 * cos(t * 0.45) + 0.1, v = view(s, -1.3, 1.3, -1.1, 1.1);
    if (mu > 0) { dash(g); ring(g, v.X(0), v.Y(0), sqrt(mu) * v.k, s.p[1], 1.6); g.setLineDash([]); }
    for (const p of s.st.p) {
      let [x, y] = p.q; const h = 0.025; const r2 = x * x + y * y; x += h * (mu * p.q[0] - 2 * y - x * r2); y += h * (mu * y + 2 * p.q[0] - y * r2); p.q = [x, y]; p.h.push([v.X(x), v.Y(y)]); if (p.h.length > 34) p.h.shift();
      if (r2 < 0.0006 || s.rnd() < 0.004) { p.q = [s.rnd() * 2.6 - 1.3, s.rnd() * 2.2 - 1.1]; p.h = []; }
      if (p.h.length > 1) poly(g, p.h, s.a(s.p[0], 0.55), 1);
    }
    dot(g, v.X(0), v.Y(0), 3, mu < 0 ? s.c.ink : s.c.panel); ring(g, v.X(0), v.Y(0), 3, s.c.ink); cap(g, s, `μ = ${mu.toFixed(2).replace("-", "−")}`);
  },
});

add(BF, "Cusp catastrophe and hysteresis", "A ball in the well x⁴/4 − x²/2 + bx jumps at one value of b on the way out and at another on the way back.", {
  init(s) { s.st.x = 1; },
  draw(g, t, s) {
    const b = -0.62 * cos(t * 0.5), V = (x) => x ** 4 / 4 - x * x / 2 + b * x; for (let i = 0; i < 8; i++) s.st.x += -0.05 * (s.st.x ** 3 - s.st.x + b); const x = s.st.x;
    const land = s.w > s.h, A = { ...s, w: land ? s.w / 2 : s.w, h: land ? s.h : s.h / 2 }, v = view(A, -1.7, 1.7, -0.95, 1, { eq: false, b: 8 }), w = view(A, -0.75, 0.75, -1.5, 1.5, { eq: false, b: 8 });
    g.beginPath(); for (let q = -1.7; q <= 1.7; q += 0.04) g.lineTo(v.X(q), v.Y(clamp(V(q), -2, 1))); pen(g, s.c.ink, 1.4); dot(g, v.X(x), v.Y(V(x)) - 5, 5, s.p[1]);
    g.translate(land ? s.w / 2 : 0, land ? 0 : s.h / 2); const br = (a, c, d) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const q = lerp(a, c, i / 40); g.lineTo(w.X(q - q ** 3), w.Y(q)); } if (d) dash(g); pen(g, d ? s.c.faint : s.p[0], 1.6); g.setLineDash([]); }; const e = 1 / sqrt(3);
    br(-1.25, -e); br(-e, e, 1); br(e, 1.25); dot(g, w.X(b), w.Y(x), 4.5, s.p[1]); seg2(g, w.X(-0.75), w.Y(-1.5), w.X(0.75), w.Y(-1.5), s.c.line); txt(g, s, "b", w.X(0.73), w.Y(-1.5) - 4, { al: "right", it: 1, f: "serif" }); txt(g, s, "x", w.X(-0.75), w.Y(1.5) + 8, { it: 1, f: "serif" });
  },
});

// ---- cobwebs and sensitivity ------------------------------------------------------------------------

const CB = "Cobwebs and sensitivity";
let webNo = 0;
const cobweb = (name, f, box, starts, label, note, o = {}) => {
  const hue = webNo++ % 6;
  add(CB, name, note, {
    draw(g, t, s) {
      const per = o.per || 9, k = floor(t / per) % starts.length, u = t % per, [lo, hi] = box, v = view(s, lo, hi, lo, hi), P = (x, y) => [v.X(x), v.Y(y)];
      const steps = o.steps || 40, now = clamp(u / (per - 2)) ** 1.6 * steps + 0.35, st = starts[k], h = o.param ? (x) => f(x, st[0]) : f;
      seg2(g, ...P(lo, lo), ...P(hi, hi), s.c.line, 1); g.strokeStyle = s.c.line; g.strokeRect(v.X(lo), v.Y(hi), v.k * (hi - lo), v.k * (hi - lo));
      g.beginPath(); let up = false; for (let i = 0; i <= 260; i++) { const x = lerp(lo, hi, i / 260), y = h(x); if (y < lo - 1e-9 || y > hi + 1e-9 || (o.jump && i && abs(y - h(lerp(lo, hi, (i - 1) / 260))) > 0.4 * (hi - lo))) { up = false; if (!(o.jump && y >= lo && y <= hi)) continue; } up ? g.lineTo(...P(x, y)) : g.moveTo(...P(x, y)); up = true; } pen(g, s.c.ink, 1.4);
      let x = o.param ? st[1] : st, y = lo; g.beginPath(); g.moveTo(...P(x, lo));
      const n = floor(now); for (let i = 0; i <= n; i++) { const q = i === n ? now - n : 1, z = h(x), a = clamp(q * 2), b = clamp(q * 2 - 1); g.lineTo(...P(x, lerp(y, z, a))); if (b > 0) g.lineTo(...P(lerp(x, z, b), z)); if (i < n) { x = z; y = z; } else dot0 = P(lerp(x, z, b), lerp(y, z, a)); }
      pen(g, s.a(s.p[hue], 0.75), 1); dot(g, ...dot0, 3, s.p[1 + hue % 5]);
      cap(g, s, typeof label === "function" ? label(st) : label, { c: s.c.faint });
    },
  });
};
let dot0 = [0, 0];
const LG = (x, r) => r * x * (1 - x);
cobweb("Logistic cobweb by parameter", LG, [0, 1], [[2.8, 0.08], [3.2, 0.08], [3.5, 0.08], [3.9, 0.08]], (p) => `r = ${p[0]}`, "Up to the curve, across to the diagonal: a fixed point, a 2-cycle, a 4-cycle, then chaos.", { param: true, steps: 46, per: 7 });
cobweb("Tent map cobweb", (x) => 1.99 * min(x, 1 - x), [0, 1], [0.137, 0.29], "x → 1.99 min(x, 1 − x)", "Every step nearly doubles small distances, so the web fills the square.", { steps: 44 });
cobweb("Cosine fixed point", (x) => cos(x), [0, 1.6], [0.05, 1.5], "x → cos x  tends to 0.739085…", "Press the cosine key again and again: the web spirals into the one real solution of cos x = x.", { steps: 22 });
cobweb("Gauss continued fraction map", (x) => (x < 1e-6 ? 0 : 1 / x - floor(1 / x)), [0, 1], [PI - 3, sqrt(2) - 1 + 1e-9, exp(1) - 2], "x → 1/x − ⌊1/x⌋", "Each jump reads off one term of the continued fraction of the starting number.", { steps: 11, jump: true });
cobweb("Dyadic shift map", (x) => (2 * x) % 1, [0, 1], [0.2137, 0.4312], "x → 2x mod 1", "The map deletes the first binary digit of x, so any hidden digit soon matters.", { steps: 26, jump: true });

add(CB, "Butterfly effect in Lorenz time series", "Two orbits that differ by one part in 100 million agree for a while, and then have nothing in common.", {
  init(s) { const f = (x, y, z) => [10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z]; let p = [1, 1, 20]; for (let i = 0; i < 800; i++) p = rk4(f, p, 0.01); let q = [p[0] + 1e-8, p[1], p[2]]; const a = [], b = []; for (let i = 0; i < 4200; i++) { p = rk4(f, p, 0.01); q = rk4(f, q, 0.01); if (i % 4 === 0) { a.push(p[0]); b.push(q[0]); } } s.st = { a, b }; },
  draw(g, t, s) {
    const { a, b } = s.st, u = t % 14, n = floor(clamp(u / 10 + 0.03) * a.length), v = view(s, 0, a.length, -21, 21, { eq: false });
    for (const [d, c, w] of [[b, s.p[1], 1.5], [a, s.p[0], 1.5]]) { g.beginPath(); for (let i = 0; i < n; i++) g.lineTo(v.X(i), v.Y(d[i])); pen(g, c, w); dot(g, v.X(n - 1), v.Y(d[n - 1]), 2.6, c); }
    cap(g, s, `t = ${(n * 0.04).toFixed(1)},  |Δx| = ${abs(a[n - 1] - b[n - 1]).toExponential(0)}`);
  },
});
add(CB, "Lorenz separation on a log scale", "The distance of two nearby orbits grows along a straight line with slope 0.906 until it reaches the size of the attractor.", {
  init(s) { const f = (x, y, z) => [10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z], R = []; for (let k = 0; k < 7; k++) { let p = [1 + k, 1, 20]; for (let i = 0; i < 700 + 90 * k; i++) p = rk4(f, p, 0.01); let q = [p[0] + 1e-9, p[1], p[2]]; const a = []; for (let i = 0; i < 4000; i++) { if (i % 10 === 0) a.push(log(hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])) / Math.LN10); p = rk4(f, p, 0.01); q = rk4(f, q, 0.01); } R.push(a); } s.st.R = R; },
  draw(g, t, s) {
    const R = s.st.R, v = view(s, 0, 40, -10, 2.5, { eq: false, l: fs(s) * 2.4 }), n = floor(clamp((t % 12) / 8 + 0.03) * 400);
    for (const e of [-9, -6, -3, 0]) { seg2(g, v.X(0), v.Y(e), v.X(40), v.Y(e), s.c.line); txt(g, s, e ? `10${[..."" + -e].map((c) => "⁻" + "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("")}` : "1", v.X(0) - 4, v.Y(e), { al: "right", bl: "middle", k: 0.9 }); }
    R.forEach((a, k) => { g.beginPath(); for (let i = 0; i < n; i++) g.lineTo(v.X(i / 10), v.Y(a[i])); pen(g, s.a(s.p[k % 2 ? 3 : 0], 0.5), 1); });
    dash(g); seg2(g, v.X(0), v.Y(-9.2), v.X(27), v.Y(-9.2 + 27 * 0.9056 / Math.LN10), s.p[1], 1.6); g.setLineDash([]); cap(g, s, "distance over time", { c: s.c.faint });
  },
});
add(CB, "Lorenz cloud loses its shape", "A tiny ball of 1500 weather forecasts is stretched and folded over the whole attractor.", {
  init(s) { const f = (x, y, z) => [10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z]; s.st = { f, u: 1e9 }; },
  draw(g, t, s) {
    const st = s.st, u = t % 16; if (u < st.u) { let p = [1, 1, 20]; for (let i = 0; i < 1500; i++) p = rk4(st.f, p, 0.01); st.b = Array.from({ length: 1500 }, () => p.map((q) => q + (s.rnd() - 0.5) * 1.2)); } st.u = u;
    const k = min(s.w / 46, (s.h - fs(s) * 2) / 50), Y = s.h - fs(s) * 2; g.fillStyle = s.a(s.p[0], 0.7);
    if (u < 15) st.b = st.b.map((p) => rk4(st.f, p, 0.012)); for (const p of st.b) g.fillRect(s.w / 2 + p[0] * k, Y - p[2] * k, 1.3, 1.3);
    cap(g, s, "x and z of 1500 orbits", { c: s.c.faint });
  },
});
add(CB, "Symbolic dynamics of a chaotic orbit", "Write L or R for the side of 1/2: for r = 4 each finite word names a small interval of starting points.", {
  draw(g, t, s) {
    const u = t % 12, x0 = 0.3417, n = min(9, floor(u / 1.05)), M = s.w * 0.07, W = s.w - 2 * M, f = (x) => 4 * x * (1 - x), word = []; let x = x0; for (let i = 0; i < 9; i++) { word.push(x < 0.5 ? 0 : 1); x = f(x); }
    let a = 0, b = 1; const top = s.h * 0.1, H = (s.h * 0.68) / 9;
    // Preimages: the interval of points whose first k letters match the word.
    const iv = (k) => { let lo = 0, hi = 1; for (let i = k - 1; i >= 0; i--) { const p = (y) => (word[i] ? (1 + sqrt(1 - y)) / 2 : (1 - sqrt(1 - y)) / 2), c = p(lo), d = p(hi); lo = min(c, d); hi = max(c, d); } return [lo, hi]; };
    for (let k = 0; k <= n; k++) { [a, b] = iv(k); const y = top + k * H; g.fillStyle = s.c.raised; g.fillRect(M, y, W, H * 0.6); g.fillStyle = s.p[k % 2 ? 3 : 0]; g.fillRect(M + a * W, y, max(1.5, (b - a) * W), H * 0.6); }
    seg2(g, M + x0 * W, top - 5, M + x0 * W, top + (n + 0.6) * H, s.p[1], 1); cap(g, s, word.slice(0, n).map((q) => "LR"[q]).join(" ") || "the unit interval");
  },
});

// ---- escape time shaders ----------------------------------------------------------------------------

const JM = "Julia and Mandelbrot sets";
const CPX = `vec2 mul(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
vec2 dv(vec2 a,vec2 b){return vec2(a.x*b.x+a.y*b.y,a.y*b.x-a.x*b.y)/max(dot(b,b),1e-12);}
vec2 cexp(vec2 z){return exp(z.x)*vec2(cos(z.y),sin(z.y));}
vec2 csin(vec2 z){float a=exp(z.y),b=1./a;return .5*vec2(sin(z.x)*(a+b),cos(z.x)*(a-b));}
vec2 ccos(vec2 z){float a=exp(z.y),b=1./a;return .5*vec2(cos(z.x)*(a+b),-sin(z.x)*(a-b));}
vec2 cpw(vec2 z,float n){float r=length(z),a=atan(z.y,z.x);return pow(max(r,1e-9),n)*vec2(cos(n*a),sin(n*a));}
vec3 outer(float n,vec3 a,vec3 b){float k=1.-exp(-max(n,0.)*.075);vec3 h=mix(a,b,.5+.5*sin(n*.38));return mix(bg,h,k*k*1.05);}
vec3 inner(){return mix(bg,ink,.92);}
`;
// Aim: center and height of the view, body sets z and c, step is one iteration.
const escape = (name, note, o) => add(JM, name, note, {
  frag: `${CPX}vec3 scene(vec2 uv,float t){vec2 p=uv*float(${o.h || 1.3})+vec2(${(o.at || [0, 0]).map((x) => x.toFixed(5)).join(",")});${o.pre || ""}
  vec2 z=p,c=p;${o.set}float n=-1.;${o.init || ""}for(int i=0;i<${o.n || 90};i++){${o.step || "z=mul(z,z)+c;"}if(dot(z,z)>${o.r2 || "256."}){n=float(i);break;}}
  if(n<0.)return ${o.in || "inner()"};${o.smooth === false ? "" : `n+=1.-log(log(max(length(z),1.001))/log(${o.rr || "16."}))/log(${o.d || "2."});`}return ${o.out || `outer(n${o.add || ""},${o.c || "accent,c1"})`};}`,
});
escape("Mandelbrot set breathing zoom", "Dives to the seahorse valley and back; every point outside is colored by its escape time.", { set: "z=vec2(0);", n: 150, pre: "float zz=exp(-4.6*(.5-.5*cos(t*.22)));p=vec2(-.743643,.131825)+(uv*1.25+vec2(0.,0.))*zz+vec2(.1,-.131825)*zz;", c: "accent,c2" });
escape("Julia sets around the cardioid", "The parameter c walks just outside the main cardioid, and the Julia set changes shape all the way.", { set: "float a=t*.16+1.;c=(.5*vec2(cos(a),sin(a))-.25*vec2(cos(2.*a),sin(2.*a)))*1.03;", h: 1.25, c: "accent,c3" });
escape("Douady rabbit", "The filled Julia set at the center of the bulb of period three: three ears meet at each pinch point.", { set: "c=vec2(-.122561,.744862);", h: 1.15, pre: "p=rot(.08*sin(t*.3))*p*(1.-.25*sin(t*.35));", in: "mix(bg,accent,.9)", c: "c4,c1", add: "+.0" });
escape("Julia dendrite at c = i", "The orbit of 0 lands on a repelling cycle, so the Julia set is a tree with no interior.", { set: "c=vec2(0.,1.);", h: 1.3, pre: "p*=1.-.45*(.5-.5*cos(t*.3));p+=vec2(-.4,.45)*.4*(.5-.5*cos(t*.3));", c: "c3,accent" });
escape("San Marco Julia set", "At c = −3/4 the Julia set looks like the basilica and its reflection in the water.", { set: "c=vec2(-.75,0.);", h: 1.05, pre: "p*=1.+.12*sin(t*.4);", in: "mix(bg,c3,.9)", c: "c2,c1", n: 130 });
add(JM, "Siegel disk with golden rotation", "Inside the disk each point turns forever on its own closed curve; the rotation number is the golden mean.", {
  init(s) { const a = TAU * (sqrt(5) - 1) / 2, l = [cos(a), sin(a)], c = [l[0] / 2 - (l[0] ** 2 - l[1] ** 2) / 4, l[1] / 2 - l[0] * l[1] / 2]; s.st = { c, z0: [l[0] / 2, l[1] / 2] }; const J = []; let z = [1, 1]; for (let i = 0; i < 26000; i++) { const x = z[0] - c[0], y = z[1] - c[1], r = sqrt(hypot(x, y)), h = atan2(y, x) / 2 + (s.rnd() < 0.5 ? PI : 0); z = [r * cos(h), r * sin(h)]; if (i > 40) J.push(z); } s.st.J = J; },
  draw(g, t, s) {
    const { c, z0, J } = s.st, v = view(s, -1.35, 1.35, -1.15, 1.15), n = min(J.length, 5000); g.fillStyle = s.a(s.c.ink, 0.5); const o = floor(t * 20) % 20000; for (let i = 0; i < n; i++) { const z = J[(i + o) % J.length]; g.fillRect(v.X(z[0]), v.Y(z[1]), 0.9, 0.9); }
    // The critical orbit is dense in the boundary of the disk.
    for (let k = 0; k <= 7; k++) { let z = [lerp(z0[0], 0, k / 7), lerp(z0[1], 0, k / 7)]; if (!k) { dot(g, v.X(z[0]), v.Y(z[1]), 2.5, s.p[1]); continue; } g.fillStyle = s.a(s.p[k === 7 ? 1 : k % 2 ? 0 : 3], 0.75); for (let i = 0; i < 300; i++) { z = [z[0] * z[0] - z[1] * z[1] + c[0], 2 * z[0] * z[1] + c[1]]; g.fillRect(v.X(z[0]) - 0.6, v.Y(z[1]) - 0.6, 1.3, 1.3); }
      const m = floor(t * 3); let w = [lerp(z0[0], 0, k / 7), lerp(z0[1], 0, k / 7)]; for (let i = 0; i < m % 240; i++) w = [w[0] * w[0] - w[1] * w[1] + c[0], 2 * w[0] * w[1] + c[1]]; dot(g, v.X(w[0]), v.Y(w[1]), 2.6, s.p[k === 7 ? 1 : k % 2 ? 0 : 3]); }
    cap(g, s, "z → z² + c, orbits inside the disk", { c: s.c.faint });
  },
});
escape("Fatou dust", "For c far outside the Mandelbrot set the Julia set falls apart into a Cantor set of single points.", { set: "c=vec2(.45+.12*sin(t*.3),.35+.1*cos(t*.23));", h: 1.2, c: "c1,c4", n: 60 });
escape("Burning ship", "Absolute values are taken before squaring, and the fractal grows masts and rigging.", { set: "z=vec2(0);", step: "z=abs(z);z=mul(z,z)+c;", pre: "float zz=exp(-3.*(.5-.5*cos(t*.2)));p=vec2(uv.x,-uv.y)*1.4*zz+mix(vec2(-1.755,-.03),vec2(-.45,-.5),(zz-.0498)/.9502);", c: "c1,c2", n: 110 });
escape("Tricorn set", "Conjugate before squaring: the set has three corners and is also called the Mandelbar set.", { set: "z=vec2(0);", step: "z=vec2(z.x,-z.y);z=mul(z,z)+c;", at: [-0.25, 0], h: 1.75, pre: "p=(rot(t*.05)*(p+vec2(.25,0.)))-vec2(.1,0.);", c: "c3,c4" });
escape("Multibrot from power 2 to 5", "The exponent grows; for a whole number d the set has d − 1 lobes.", { set: "z=vec2(0);float e=3.5-1.5*cos(t*.2);", init: "z=c;", step: "z=cpw(z,e)+c;", h: 1.35, d: "3.", c: "c4,accent", n: 60 });
escape("Phoenix Julia set", "Ushiki's map also remembers the previous point: z goes to z² + p + q z₋₁.", { set: "z=vec2(p.y,p.x);vec2 w=vec2(0.),q;float pp=.5667+.012*sin(t*.4);", step: "q=mul(z,z)+vec2(pp,0.)-.5*w;w=z;z=q;", h: 1.3, c: "c1,c2", n: 110 });
escape("Magnet fractal", "Iterates ((z² + c − 1)/(2z + c − 2))², which comes from the renormalization of a magnet near its critical point.", { set: "z=vec2(0);float con=0.;", step: "vec2 a=mul(z,z)+c-vec2(1.,0.),b=2.*z+c-vec2(2.,0.);z=dv(a,b);z=mul(z,z);if(length(z-vec2(1.,0.))<.001){con=float(i)+1.;break;}", at: [1.35, 0], h: 2.3, pre: "p=(p-vec2(1.35,0.))*(1.-.3*sin(t*.25))+vec2(1.35,0.);", in: "con>0.?mix(bg,mix(c3,c4,.5+.5*sin(con*.5)),.75):inner()", c: "accent,c2", n: 80 });
escape("Lambda fractal", "The logistic family z → λz(1 − z) in the plane of λ: two mirrored disks with bulbs on them.", { set: "z=vec2(.5,0.);", step: "z=mul(c,mul(z,vec2(1.,0.)-z));", at: [1, 0], h: 2.1, pre: "p=(p-vec2(1.,0.))*(1.+.1*sin(t*.3))+vec2(1.,0.);", r2: "1024.", rr: "32.", c: "c3,accent", n: 100 });
escape("Exponential Julia set", "Iterates λ exp(z) with λ < 1/e: the Julia set is a bouquet of infinitely many hairs that run to the right.", { set: "", pre: "p=p+vec2(1.6,.3*t);", step: "z=(.34+.02*sin(t*.3))*cexp(z);if(z.x>40.){n=float(i);break;}", h: 3.2, r2: "1e12", smooth: false, in: "bg", out: "mix(mix(accent,c1,sat(n*.09)),bg,sat(.12+n*.045))", n: 40 });
escape("Sine Julia set", "Iterates λ sin z with a complex λ: the pattern repeats along the real axis with period 2π up to sign.", { set: "vec2 l=vec2(1.,.28+.12*sin(t*.25));", step: "z=mul(l,csin(z));if(abs(z.y)>40.){n=float(i);break;}", h: 2.1, pre: "p.x+=t*.12;", r2: "1e12", smooth: false, add: "+2.", c: "c4,c2", n: 60 });
add(JM, "Collatz map in the complex plane", "The 3n + 1 rule extended to complex numbers by a cosine; the integers sit on the middle line.", {
  frag: `${CPX}vec3 scene(vec2 uv,float t){vec2 z=uv*(.9+.3*sin(t*.2))+vec2(1.+t*.05-6.*floor(t/120.),0.);float n=-1.;for(int i=0;i<30;i++){vec2 k=ccos(PI*z);z=.25*(vec2(2.,0.)+7.*z-mul(vec2(2.,0.)+5.*z,k));if(abs(z.y)>12.||abs(z.x)>1e5){n=float(i);break;}}if(n<0.)return mix(bg,ink,.9);return outer(n*2.6+1.5,accent,c2);}`,
});
escape("McMullen Sierpinski carpet Julia set", "For z² + λ/z² with small λ the Julia set can be a Sierpinski carpet: a sieve of holes that never touch.", { set: "vec2 l=vec2(-.0625-.012*sin(t*.3),.0);", step: "vec2 q=mul(z,z);z=q+dv(l,q);", h: 1.15, pre: "p=rot(t*.03)*p;", in: "mix(bg,ink,.7)", c: "c1,c3", n: 40, r2: "64.", rr: "8." });
add(JM, "Pickover stalks", "Colors show how close the orbit comes to the two axes; this orbit trap draws thin stalks inside the set.", {
  frag: `${CPX}vec3 scene(vec2 uv,float t){float k=exp(-1.6*(.5-.5*cos(t*.2)));vec2 c=uv*1.25*k+mix(vec2(-.75,.1),vec2(-.6,0.),k),z=vec2(0);float d=1e9;for(int i=0;i<90;i++){z=mul(z,z)+c;if(i>0)d=min(d,min(abs(z.x),abs(z.y)));if(dot(z,z)>16.)break;}float v=sat(1.+log(d)*.13);return mix(mix(ink,accent,sat(v*1.6)),bg,smoothstep(.35,1.,v));}`,
});
add(JM, "Binary decomposition of the escape", "Black or white by the sign of the last imaginary part: the cell walls follow the external rays.", {
  frag: `${CPX}vec3 scene(vec2 uv,float t){vec2 c=uv*(1.45-.35*sin(t*.2))+vec2(-.65,0.),z=vec2(0);float n=-1.;for(int i=0;i<70;i++){z=mul(z,z)+c;if(dot(z,z)>1000.){n=float(i);break;}}if(n<0.)return accent;float e=z.y>0.?0.:1.;return mix(mix(bg,ink,.1+.03*sin(n-t*1.5)),mix(bg,ink,.62),e*smoothstep(0.,3.,n+1.)); }`,
});
add(JM, "Period map of the Mandelbrot set", "Each component is colored by the period of the attracting cycle it belongs to: 1, 2, 3, 4 and so on.", {
  frag: `${CPX}vec3 scene(vec2 uv,float t){float k=exp(-1.3*(.5-.5*cos(t*.17)));vec2 c=uv*1.25*k+mix(vec2(-.16,.85),vec2(-.6,0.),(k-.27)/.73),z=vec2(0);float n=-1.;for(int i=0;i<160;i++){z=mul(z,z)+c;if(dot(z,z)>64.){n=float(i);break;}}if(n>=0.){n+=1.-log2(log2(length(z))/3.);return mix(bg,ink,.5*(1.-exp(-n*.03)));}
  vec2 a=z;float p=0.;for(int i=1;i<=12;i++){z=mul(z,z)+c;if(p==0.&&length(z-a)<.004)p=float(i);}vec3 h=p<.5?ink:p<1.5?accent:p<2.5?c1:p<3.5?c2:p<4.5?c3:p<5.5?c4:p<6.5?c5:mix(accent,c3,.5);return mix(bg,h,.88);}`,
});
add(JM, "Buddhabrot by orbit density", "Where do escaping orbits spend their time? The visit counts of random points c build a seated figure.", {
  init(s) { const W = 120, H = 152; s.st = { W, H, d: new Float32Array(W * H), m: 1, n: 0, cv: document.createElement("canvas") }; s.st.cv.width = W; s.st.cv.height = H; s.st.x = s.st.cv.getContext("2d"); s.st.im = s.st.x.createImageData(W, H); s.st.f = 0; },
  draw(g, t, s) {
    const st = s.st, { W, H, d } = st, X = [], Y = [], burst = st.f < 8 ? 1500 : 500; st.f++;
    if (st.n < 5e5) for (let k = 0; k < burst; k++) { const a = s.rnd() * 3 - 2.1, b = s.rnd() * 1.3; st.n++; if ((a + 1) ** 2 + b * b < 0.0625) continue; const q = (a - 0.25) ** 2 + b * b; if (q * (q + a - 0.25) < b * b / 4) continue; let x = 0, y = 0, i = 0; for (; i < 110; i++) { const u = x * x - y * y + a; y = 2 * x * y + b; x = u; if (x * x + y * y > 8) break; X[i] = x; Y[i] = y; } if (i < 110) for (let j = 0; j < i; j++) { const v = floor((X[j] + 2) / 2.9 * H); if (v < 0 || v >= H) continue; for (const e of [-1, 1]) { const w = floor((e * Y[j] + 1.15) / 2.3 * W); if (w >= 0 && w < W) { const z = ++d[v * W + w]; if (z > st.m) st.m = z; } } } }
    if (st.f % 6 === 1) { const A = s.c.panel, C = s.c.ink, D = s.p[0], hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), a = hx(A), c = hx(C), e = hx(D), p = st.im.data; for (let i = 0; i < d.length; i++) { const k = min(1, pow(d[i] / st.m, 0.8) * 1.4), j = i * 4; for (let q = 0; q < 3; q++) p[j + q] = k < 0.5 ? lerp(a[q], e[q], k * 2) : lerp(e[q], c[q], k * 2 - 1); p[j + 3] = 255; } st.x.putImageData(st.im, 0, 0); }
    const h = s.h * 0.96, w = h * 2.3 / 2.9; g.drawImage(st.cv, (s.w - w) / 2, s.h * 0.02, w, h);
  },
});
add(JM, "Orbit explorer on the Mandelbrot set", "The point c moves (or follows the pointer) and the orbit of 0 is drawn: it settles, cycles or runs away.", {
  init(s) { const n = 120, m = 90, cv = document.createElement("canvas"); cv.width = n; cv.height = m; const x = cv.getContext("2d"); x.fillStyle = s.c.ink; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = -2.1 + i / n * 2.9, b = 1.1 - j / m * 2.2; let u = 0, v = 0, k = 0; for (; k < 80 && u * u + v * v < 4; k++) { const w = u * u - v * v + a; v = 2 * u * v + b; u = w; } if (k === 80) x.fillRect(i, j, 1, 1); } s.st.cv = cv; },
  draw(g, t, s) {
    const v = view(s, -2.1, 0.8, -1.1, 1.1); g.globalAlpha = 0.16; g.drawImage(s.st.cv, v.X(-2.1), v.Y(1.1), v.k * 2.9, v.k * 2.2); g.globalAlpha = 1;
    const a = t * 0.23 + 2, R = 0.98 + 0.06 * sin(t * 0.7); let c = [(cos(a) / 2 - cos(2 * a) / 4) * R, (sin(a) / 2 - sin(2 * a) / 4) * R]; if (s.mx !== null) c = [v.iX(s.mx), v.iY(s.my)];
    let z = [0, 0]; const P = [[v.X(0), v.Y(0)]]; let out = false; for (let i = 0; i < 90; i++) { z = [z[0] * z[0] - z[1] * z[1] + c[0], 2 * z[0] * z[1] + c[1]]; if (hypot(...z) > 2.2) { out = true; break; } P.push([v.X(z[0]), v.Y(z[1])]); }
    poly(g, P, s.a(s.p[out ? 1 : 0], 0.55), 0.9); P.forEach((p, i) => dot(g, ...p, i > 60 ? 2.2 : 1.4, s.p[out ? 1 : 0])); dot(g, v.X(c[0]), v.Y(c[1]), 3.5, s.c.ink);
    cap(g, s, `c = ${c[0].toFixed(3).replace("-", "−")} ${c[1] < 0 ? "−" : "+"} ${abs(c[1]).toFixed(3)}i${out ? "  escapes" : ""}`);
  },
});
add(JM, "Julia set by inverse iteration", "Go backward with random square roots: the points land on the Julia set and trace it out.", {
  keep: true, init(s) { s.st = { z: [1, 0], u: 1e9 }; },
  draw(g, t, s) {
    const C = [[-0.8, 0.156], [-0.4, 0.6], [0.285, 0.01], [-0.12, 0.74]], T = 8, k = floor(t / T) % 4, u = t % T, [a, b] = C[k], v = view(s, -1.65, 1.65, -1.2, 1.2), st = s.st;
    if (u < st.u) { g.clearRect(0, 0, s.w, s.h); cap(g, s, `c = ${a} + ${b}i`.replace("-", "−"), { c: s.c.faint }); } st.u = u; if (u > T - 0.8) return wipe(g, s, 0.1);
    let [x, y] = st.z; g.fillStyle = s.a(s.p[k], 0.55); for (let i = 0; i < 700; i++) { x -= a; y -= b; const r = sqrt(hypot(x, y)), h = atan2(y, x) / 2 + (s.rnd() < 0.5 ? PI : 0); x = r * cos(h); y = r * sin(h); g.fillRect(v.X(x), v.Y(y), 1, 1); } st.z = [x, y];
  },
});
add(JM, "Mandelbulb of power eight", "White and Nylander's 3D cousin of the Mandelbrot set, drawn by ray marching on a distance estimate.", {
  maxWidth: 460,
  frag: `float de(vec3 p){vec3 z=p;float d=1.,r=0.;for(int i=0;i<5;i++){r=length(z);if(r>2.)break;float a=acos(clamp(z.z/r,-1.,1.))*8.,b=atan(z.y,z.x)*8.,q=pow(r,7.);d=q*8.*d+1.;z=q*r*vec3(sin(a)*cos(b),sin(a)*sin(b),cos(a))+p;}return .5*log(r)*r/d;}
  vec3 scene(vec2 uv,float t){vec3 o=vec3(0,0,-2.75),d=normalize(vec3(uv*.5,1.));float a=t*.18;mat2 A=rot(a),B=rot(.9);float s=1.5,h=0.,n=0.;vec3 p;for(int i=0;i<60;i++){p=o+d*s;p.yz=B*p.yz;p.xy=A*p.xy;h=de(p);n=float(i);if(h<.0025||s>4.5)break;s+=h;}if(s>4.5)return bg;float ao=1.-n/60.,l=length(p);vec2 e=vec2(.003,0.);vec3 N=normalize(vec3(de(p+e.xyy)-h,de(p+e.yxy)-h,de(p+e.yyx)-h));N.xy=N.xy*A;N.yz=N.yz*B;float q=.5+.5*dot(N,normalize(vec3(-.5,.7,-.6)));return mix(mix(ink,mix(c3,accent,sat((l-.6)*2.)),sat(.35+q)),bg,.62*q*ao);}`,
});
add(JM, "Quaternion Julia set", "The rule z² + c with quaternions lives in four dimensions; this is a solid 3D slice of it.", {
  maxWidth: 460,
  frag: `float de(vec3 p,vec4 c){vec4 z=vec4(p,0.);float d=1.,m=dot(z,z);for(int i=0;i<9;i++){d*=4.*m;z=vec4(z.x*z.x-dot(z.yzw,z.yzw),2.*z.x*z.yzw)+c;m=dot(z,z);if(m>16.)break;}return .25*sqrt(m/d)*log(m);}
  vec3 scene(vec2 uv,float t){vec4 c=vec4(-.45,.45,.35+.2*sin(t*.2),-.3+.2*cos(t*.17))*.98;vec3 o=vec3(0,0,-3.),d=normalize(vec3(uv*.48,1.)),p;mat2 A=rot(t*.2);float s=1.4,h=0.;for(int i=0;i<70;i++){p=o+d*s;p.xz=A*p.xz;h=de(p,c);if(h<.002||s>4.6)break;s+=h;}if(s>4.6)return bg;vec2 e=vec2(.004,0.);vec3 N=normalize(vec3(de(p+e.xyy,c)-h,de(p+e.yxy,c)-h,de(p+e.yyx,c)-h));N.xz=N.xz*A;float q=.5+.5*dot(N,normalize(vec3(-.5,.8,-.5)));return mix(mix(ink,c1,sat(q*1.7)),bg,.6*q*q);}`,
});

// ---- basins -----------------------------------------------------------------------------------------

const NB = "Newton fractals and basins";
const HUES = "float a=atan(z.y,z.x)/TAU;";
const newton = (name, note, f, df, o = {}) => add(NB, name, note, {
  frag: `${CPX}vec3 scene(vec2 uv,float t){vec2 z=uv*float(${o.h || 1.5});${o.pre || "z=rot(t*.04)*z*(1.+.25*sin(t*.2));"}float n=0.;for(int i=0;i<${o.n || 40};i++){vec2 d=dv(${f},${df});${o.sub || "z-=d;"}if(dot(d,d)<1e-7)break;n+=1.;}
  ${o.col || `float k=floor(fract(atan(z.y,z.x)/TAU+.5/${o.k || "3."})*${o.k || "3."});vec3 c=k<.5?accent:k<1.5?c1:k<2.5?c2:k<3.5?c3:k<4.5?c4:c5;`}return mix(c,bg,1.-exp(-n*${o.f || ".11"}));}`,
});
newton("Newton basins of z³ − 1", "Each start is colored by the root it finds; on the boundary all three colors meet at every point.", "mul(z,mul(z,z))-vec2(1.,0.)", "3.*mul(z,z)");
newton("Newton basins of z⁵ − 1", "Five roots, and still every boundary point touches all five basins.", "mul(z,mul(mul(z,z),mul(z,z)))-vec2(1.,0.)", "5.*mul(mul(z,z),mul(z,z))", { k: "5.", h: 1.4 });
newton("Newton's method that never arrives", "For z³ − 2z + 2 the starts in the dark regions fall into the cycle 0, 1, 0, 1 and find no root.", "mul(z,mul(z,z))-2.*z+vec2(2.,0.)", "3.*mul(z,z)-vec2(2.,0.)", { h: 1.4, pre: "z=z*(1.-.45*(.5-.5*cos(t*.25)))+vec2(0.,0.);", n: 50, col: "vec3 c=length(z-vec2(-1.7693,0.))<.02?accent:length(z-vec2(.8846,.5897))<.02?c1:length(z-vec2(.8846,-.5897))<.02?c2:ink;if(n>45.)return mix(bg,ink,.88);" });
newton("Newton basins of sin z", "A periodic function has infinitely many roots; the colors tell which multiple of π is found.", "csin(z)", "ccos(z)", { h: 1.6, pre: "z.x+=1.5708+.25*t;", col: "float k=mod(floor(z.x/PI+.5),5.);vec3 c=k<.5?accent:k<1.5?c1:k<2.5?c2:k<3.5?c3:c4;", f: ".14" });
newton("Halley basins of z³ − 1", "Halley's method uses the second derivative too; it is faster and its basin boundaries are much tamer.", "2.*mul(mul(z,mul(z,z))-vec2(1.,0.),3.*mul(z,z))", "2.*mul(3.*mul(z,z),3.*mul(z,z))-mul(mul(z,mul(z,z))-vec2(1.,0.),6.*z)", { f: ".2" });
newton("Over-relaxed Newton spirals", "The Newton step is multiplied by a complex number that turns, and the basins twist into spirals.", "mul(z,mul(z,z))-vec2(1.,0.)", "3.*mul(z,z)", { sub: "z-=mul(vec2(1.,.55*sin(t*.35)),d);", pre: "", f: ".07" });
add(NB, "Nova fractal", "Newton's method for z³ − 1 with a constant c added at each step, drawn in the plane of c.", {
  frag: `${CPX}vec3 scene(vec2 uv,float t){vec2 c=uv*(1.1-.6*(.5-.5*cos(t*.22)))+vec2(-.35,0.),z=vec2(1.,0.);float n=-1.;for(int i=0;i<80;i++){vec2 o=z,q=mul(z,z);z=z-dv(mul(z,q)-vec2(1.,0.),3.*q)+c;if(dot(z-o,z-o)<1e-6){n=float(i);break;}}if(n<0.)return inner();return outer(n+1.,accent,c2);}`,
});
add(NB, "Magnetic pendulum basins", "Over which of three magnets does the swinging bob stop? Each start point is integrated and gets the color of its magnet.", {
  init(s) { s.st = { n: 0, cv: document.createElement("canvas"), u: 0, live: null }; },
  draw(g, t, s) {
    const st = s.st, N = s.w > 400 ? 110 : 72, M = [0, 1, 2].map((i) => [cos(TAU * i / 3 + PI / 2), sin(TAU * i / 3 + PI / 2)]), S = min(s.w, s.h) * 0.94, ox = (s.w - S) / 2, oy = (s.h - S) / 2;
    if (!st.cv.width || st.cv.width !== N) { st.cv.width = st.cv.height = N; st.x = st.cv.getContext("2d"); st.ord = Array.from({ length: N * N }, (_, i) => i); st.ord.sort((a, b) => hypot(a % N - N / 2, floor(a / N) - N / 2) - hypot(b % N - N / 2, floor(b / N) - N / 2)); }
    const acc = (x, y, vx, vy) => { let ax = -0.5 * x - 0.2 * vx, ay = -0.5 * y - 0.2 * vy; for (const [a, b] of M) { const d = (a - x) ** 2 + (b - y) ** 2 + 0.04, q = 1 / (d * sqrt(d)); ax += (a - x) * q; ay += (b - y) * q; } return [ax, ay]; };
    for (let k = 0; k < (s.w > 400 ? 26 : 18) && st.n < N * N; k++, st.n++) {
      const id = st.ord[st.n], i = id % N, j = floor(id / N); let x = (i + 0.5) / N * 4 - 2, y = 2 - (j + 0.5) / N * 4, vx = 0, vy = 0, h = 0.05, q = 0;
      for (; q < 700; q++) { const [ax, ay] = acc(x, y, vx, vy); vx += ax * h; vy += ay * h; x += vx * h; y += vy * h; if (vx * vx + vy * vy < 0.02 && M.some(([a, b]) => hypot(a - x, b - y) < 0.15)) break; }
      let b = 0, bd = 9; M.forEach((m, z) => { const d = hypot(m[0] - x, m[1] - y); if (d < bd) { bd = d; b = z; } }); st.x.fillStyle = s.mix(s.p[[0, 1, 2][b]], s.c.panel, 0.18 + min(0.5, q / 700)); st.x.fillRect(i, j, 1, 1);
    }
    g.imageSmoothingEnabled = false; g.drawImage(st.cv, ox, oy, S, S); const P = (x, y) => [ox + (x + 2) / 4 * S, oy + (2 - y) / 4 * S];
    if (!st.live || st.live.q > 420) st.live = { x: s.rnd() * 3 - 1.5, y: s.rnd() * 3 - 1.5, vx: 0, vy: 0, q: 0, h: [] };
    const L = st.live; for (let k = 0; k < 2; k++) { const [ax, ay] = acc(L.x, L.y, L.vx, L.vy); L.vx += ax * 0.03; L.vy += ay * 0.03; L.x += L.vx * 0.03; L.y += L.vy * 0.03; } L.q++; L.h.push(P(L.x, L.y)); poly(g, L.h, s.a(s.c.ink, 0.65), 1); dot(g, ...P(L.x, L.y), 3.5, s.c.ink); for (const m of M) { dot(g, ...P(...m), 4, s.c.panel); ring(g, ...P(...m), 4, s.c.ink, 1.2); }
  },
});
add(NB, "Hénon map escape basin", "Which starting points stay bounded? The empty region feeds the attractor; the bands outside escape to infinity.", {
  frag: `vec3 scene(vec2 uv,float t){vec2 p=uv*(2.4+.3*sin(t*.2));float n=-1.,a=1.4-.12*(.5-.5*cos(t*.3));for(int i=0;i<60;i++){p=vec2(1.-a*p.x*p.x+p.y,.3*p.x);if(dot(p,p)>1e4){n=float(i);break;}}if(n<0.)return bg;return mix(mix(accent,c3,.5+.5*sin(n*1.3)),bg,.75*exp(-n*.22));}`,
});
add(NB, "Wada basins of three disks", "A light ray bounces between three disks; each color is one exit, and all three share one boundary.", {
  frag: `vec3 scene(vec2 uv,float t){vec2 p=uv*1.55;float R=.78+.06*sin(t*.3),e=0.,n=0.;vec2 m[3];for(int i=0;i<3;i++){float a=TAU*float(i)/3.+PI/2.;m[i]=vec2(cos(a),sin(a))-vec2(0.,.0);}
  for(int i=0;i<3;i++)if(length(p-m[i])<R)return mix(bg,ink,.13);float A=t*.12;vec2 d=vec2(cos(A),sin(A));
  for(int k=0;k<24;k++){float b=1e9;vec2 c=vec2(0.);for(int i=0;i<3;i++){vec2 q=p-m[i];float h=dot(q,d),D=h*h-dot(q,q)+R*R;if(D>0.){float s=-h-sqrt(D);if(s>1e-4&&s<b){b=s;c=m[i];}}}if(b>1e8)break;p+=d*b;vec2 N=(p-c)/R;d=reflect(d,N);n+=1.;}
  float H=dot(p,d),D=H*H-dot(p,p)+1.;vec2 e2=D>0.&&sqrt(D)>H?p+d*(sqrt(D)-H):d;float a=mod(atan(e2.y,e2.x)+PI*5./6.+TAU,TAU)/TAU*3.;vec3 h=a<1.?accent:a<2.?c1:c2;return mix(h,bg,.62*exp(-n*.35));}`,
});
add(NB, "Forced pendulum basins", "Damped, driven pendulum: starts are split by whether it ends up turning one way or the other over many periods.", {
  maxWidth: 420,
  frag: `vec3 scene(vec2 uv,float t){vec2 a=vec2(res.x/res.y,1.);vec2 p=uv/a;float x=p.x*PI,v=p.y*3.2,x0=x,ph=t*.12,f=1.66,h=TAU/24.;for(int i=0;i<240;i++){float T=float(i)*h+ph;v+=h*(-.2*v-sin(x)+f*cos(T));x+=h*v;}float w=(x-x0)/TAU/10.;float k=sat(.5+w*1.6);return mix(mix(accent,bg,.35),mix(c1,bg,.25),smoothstep(.42,.58,k));}`,
});

// ---- iterated function systems ----------------------------------------------------------------------

const IF = "Iterated function systems";
const ifs = (name, note, maps, box, label, o = {}) => add(IF, name, note, {
  keep: true, init(s) { s.st = { x: 0.1, y: 0.1, u: 1e9, v: view(s, ...box) }; },
  draw(g, t, s) {
    const st = s.st, v = st.v, T = 14, u = t % T; if (u < st.u) { g.clearRect(0, 0, s.w, s.h); cap(g, s, label, { c: s.c.faint }); } st.u = u; if (u > T - 0.8) return wipe(g, s, 0.1); if (u > 10) return;
    const m = o.live ? o.live(s) : maps; let { x, y } = st, last = 0; const d = min(s.w, s.h) > 330 ? 1.1 : 0.85, C = m.map((_, i) => s.a(s.p[(i + (o.hue || 0)) % 6], 0.6));
    for (let i = 0, n = min(s.w, s.h) > 330 ? 1300 : 650; i < n; i++) { let q = s.rnd(), k = 0; while (k < m.length - 1 && q > m[k][6]) q -= m[k++][6]; if (o.skip && o.skip(k, last)) continue; last = k; const [a, b, c, e, f, h] = m[k]; const X = a * x + b * y + f; y = c * x + e * y + h; x = X; g.fillStyle = C[k]; g.fillRect(v.X(x), v.Y(y), d, d); }
    st.x = x; st.y = y;
  },
});
ifs("Barnsley fern by chance", "Four affine maps chosen at random with weights 1, 85, 7 and 7 percent; the color tells which map made the point.", [[0.85, 0.04, -0.04, 0.85, 0, 1.6, 0.85], [0.2, -0.26, 0.23, 0.22, 0, 1.6, 0.07], [-0.15, 0.28, 0.26, 0.24, 0, 0.44, 0.07], [0, 0, 0, 0.16, 0, 0, 0.01]], [-2.7, 3.1, 0, 10.1], "four affine maps", { hue: 5 });
ifs("Heighway dragon as two maps", "Two copies, each shrunk by √2 and turned by 45 and 135 degrees, tile the dragon exactly.", [[0.5, -0.5, 0.5, 0.5, 0, 0, 0.5], [-0.5, -0.5, 0.5, -0.5, 1, 0, 0.5]], [-0.4, 1.2, -0.4, 0.72], "z → (1+i)z/2,   z → 1 − (1−i)z/2");
ifs("Lévy dragon as two maps", "The same two shrinking steps with other turns give a lace of small squares.", [[0.5, -0.5, 0.5, 0.5, 0, 0, 0.5], [0.5, 0.5, -0.5, 0.5, 0.5, 0.5, 0.5]], [-0.55, 1.55, -0.3, 1.05], "z → (1+i)z/2,   z → (1−i)z/2 + (1+i)/2", { hue: 1 });
ifs("Twindragon as a number system", "All fractions Σ dₖ(1 + i)⁻ᵏ with binary digits: this fractal tiles the plane.", [[0.5, 0.5, -0.5, 0.5, 0, 0, 0.5], [0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5]], [-0.75, 1, -1.35, 0.4], "z → (z + d)/(1 + i),   d = 0 or 1", { hue: 3 });
ifs("Vicsek cross fractal", "Five copies at scale 1/3; the dimension is log 5 / log 3 = 1.465.", [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]].map(([a, b]) => [1 / 3, 0, 0, 1 / 3, a / 3, b / 3, 0.2]), [0, 1, 0, 1], "5 copies at scale 1/3");
const ngon = (n, k) => Array.from({ length: n }, (_, i) => { const a = PI / 2 + TAU * i / n; return [k, 0, 0, k, (1 - k) * cos(a), (1 - k) * sin(a), 1 / n]; });
ifs("Pentagon chaos game", "Jump 0.618 of the way to a random corner: five small pentagons just touch, and so on at every scale.", ngon(5, 1 - 0.6180339887), [-1, 1, -0.85, 1.02], "jump 1/φ of the way to a corner");
ifs("Chaos game without repeats", "On a square, jump half way to a corner, but never to the same corner twice in a row.", [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => [0.5, 0, 0, 0.5, a / 2, b / 2, 0.25]), [0, 1, 0, 1], "no corner twice in a row", { skip: (k, l) => k === l });
ifs("Hexagon chaos game", "Six copies at scale 1/3 leave a gap in the shape of the Koch snowflake.", ngon(6, 1 / 3), [-1, 1, -1.02, 1.02], "jump 2/3 of the way to a corner", { hue: 0 });

add(IF, "Chaos game first steps", "Pick a corner at random, go half way, mark the point: the Sierpinski triangle appears from pure chance.", {
  init(s) { s.st = { u: 1e9 }; },
  draw(g, t, s) {
    const st = s.st, u = t % 15, v = view(s, 0, 1, 0, 0.87), C = [[0, 0], [1, 0], [0.5, 0.866]]; if (u < st.u) { st.P = [[0.31, 0.42]]; st.K = [0]; for (let i = 0; i < 9000; i++) { const k = floor(s.rnd() * 3), p = st.P[i]; st.K.push(k); st.P.push([(p[0] + C[k][0]) / 2, (p[1] + C[k][1]) / 2]); } } st.u = u;
    const w = u < 6 ? u * 1.7 : 10.2 + (u - 6) ** 2 * 260, n = min(9000, floor(w)); C.forEach((c, i) => { ring(g, v.X(c[0]), v.Y(c[1]), 4, s.p[i], 1.4); });
    for (let i = 0; i <= n; i++) { const [x, y] = st.P[i], r = n < 40 ? 2.2 : n < 900 ? 1.5 : 1.1; g.fillStyle = s.p[st.K[i]]; g.fillRect(v.X(x) - r / 2, v.Y(y) - r / 2, r, r); }
    if (n < 30) { const f = ease((w - n) * 1.6), p = st.P[n], q = st.P[n + 1], c = C[st.K[n + 1]]; dash(g, [2, 3]); seg2(g, v.X(p[0]), v.Y(p[1]), v.X(c[0]), v.Y(c[1]), s.c.faint); g.setLineDash([]); dot(g, v.X(lerp(p[0], q[0], f)), v.Y(lerp(p[1], q[1], f)), 3, s.p[st.K[n + 1]]); }
    cap(g, s, `${n} jumps`);
  },
});
add(IF, "Copy machine with three lenses", "Any start picture, reduced and copied three times again and again, tends to the same Sierpinski triangle.", {
  draw(g, t, s) {
    const v = view(s, 0, 1, 0, 0.87), per = 1.7, L = 7, all = per * (L + 1.5), k = floor(t / all) % 3, u = (t % all) / per, n = min(L, floor(u)), f = n === L ? 1 : ease((u - n) * 1.6);
    const S = [Array.from({ length: 24 }, (_, i) => [0.5 + 0.4 * cos(TAU * i / 24), 0.42 + 0.4 * sin(TAU * i / 24)]), [[0.1, 0.05], [0.9, 0.05], [0.9, 0.8], [0.1, 0.8]], Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.18 : 0.45, a = PI / 2 + PI * i / 5; return [0.5 + r * cos(a), 0.4 + r * sin(a)]; })][k], C = [[0, 0], [0.5, 0], [0.25, 0.433]];
    const rec = (d, m, x, y, c) => { if (d === 0) return area(g, S.map(([a, b]) => [v.X(x + a * m), v.Y(y + b * m)]), s.a(s.p[c], n ? 0.8 : 0.85)); C.forEach(([a, b], i) => { const last = d === 1 ? f : 1; rec(d - 1, m * lerp(1, 0.5, last), x + a * m * last, y + b * m * last, d === n + 0 ? i : c); }); };
    rec(min(n, 6), 1, 0, 0, 0); cap(g, s, `pass ${n}`);
  },
});
add(IF, "Fern to tree by changing the maps", "The numbers in the affine maps are blended, so one plant grows into another.", {
  init(s) { s.st.r = new Float32Array(8000).map(() => s.rnd()); },
  draw(g, t, s) {
    const A = [[0, 0, 0, 0.16, 0, 0], [0.85, 0.04, -0.04, 0.85, 0, 1.6], [0.2, -0.26, 0.23, 0.22, 0, 1.6], [-0.15, 0.28, 0.26, 0.24, 0, 0.44]], c = cos(0.55) * 0.62, q = sin(0.55) * 0.62, B = [[0.05, 0, 0, 0.45, 0, 0], [0.55, 0, 0, 0.62, 0, 3.6], [c, -q, q, c, 0, 3], [c, q, -q, c, 0, 3]], P = [0.03, 0.55, 0.775, 1], k = 0.5 - 0.5 * cos(t * 0.45), v = view(s, -5, 5, 0, 10.2, { b: 8 });
    const m = A.map((a, i) => a.map((x, j) => lerp(x, B[i][j], k))); let x = 0, y = 0; const R = s.st.r, N = min(s.w, s.h) > 330 ? 8000 : 4500; let L = -1;
    for (let i = 0; i < N; i++) { let j = 0; while (R[i] > P[j]) j++; const [a, b, d, e, f, h] = m[j], X = a * x + b * y + f; y = d * x + e * y + h; x = X; if (j !== L) { g.fillStyle = s.a(s.p[[2, 0, 5, 3][j]], 0.75); L = j; } g.fillRect(v.X(x), v.Y(y), 1, 1); }
  },
});
add(IF, "Fractal flame", "Draves's method: after each affine map the point goes through a nonlinear swirl, and density is drawn on a log scale.", {
  init(s) { const W = 160, H = 120, cv = document.createElement("canvas"); cv.width = W; cv.height = H; s.st = { W, H, cv, x2: cv.getContext("2d"), d: new Float32Array(W * H), c: new Float32Array(W * H), x: 0.1, y: 0.1, k: 0, f: 0 }; },
  draw(g, t, s) {
    const st = s.st, { W, H, d } = st, dr = 0.12 * sin(t * 0.12), F = [[0.7, -0.45, 0.35, 0.62, 0.35 + dr, 0.1], [-0.5, 0.32, -0.42, -0.5, -0.55, 0.42 - dr], [0.35, 0.25, -0.25, 0.35, 0.2, -0.75]];
    let { x, y, k } = st; for (let i = 0; i < d.length; i++) { d[i] *= 0.985; st.c[i] *= 0.985; }
    for (let i = 0; i < 9000; i++) { const j = floor(s.rnd() * 3), [a, b, c, e, f, h] = F[j], u = a * x + b * y + f, v = c * x + e * y + h, r = u * u + v * v; if (j === 0) { x = u * sin(r) - v * cos(r); y = u * cos(r) + v * sin(r); } else if (j === 1) { x = sin(u); y = sin(v); } else { x = u / (r + 0.35); y = v / (r + 0.35); } k = (k + j / 2) / 2; const p = floor((x + 1.7) / 3.4 * W), q = floor((y + 1.3) / 2.6 * H); if (p >= 0 && p < W && q >= 0 && q < H) { d[q * W + p]++; st.c[q * W + p] += k; } }
    st.x = x; st.y = y; st.k = k;
    if (st.f++ % 2 === 0) { const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), b = hx(s.c.panel), A = hx(s.p[0]), B = hx(s.p[1]), im = st.im || (st.im = st.x2.createImageData(W, H)), p = im.data; let m = 0; for (const z of d) if (z > m) m = z; const lm = log(1 + m); for (let i = 0; i < d.length; i++) { const a = min(1, log(1 + d[i]) / lm * 1.15), q = d[i] > 0.01 ? st.c[i] / d[i] : 0; for (let z = 0; z < 3; z++) p[4 * i + z] = lerp(b[z], lerp(A[z], B[z], q), a); p[4 * i + 3] = 255; } st.x2.putImageData(im, 0, 0); }
    const k2 = max(s.w / W, s.h / H); g.drawImage(st.cv, (s.w - W * k2) / 2, (s.h - H * k2) / 2, W * k2, H * k2);
  },
});
add(IF, "Pythagoras tree in the wind", "Two squares stand on the legs of a right triangle, again and again; the angle sways and the total area per level stays 1.", {
  draw(g, t, s) {
    const a = PI / 4 + 0.2 * sin(t * 0.7), grow = clamp(t % 16 / 5 + 0.12) * 10.2, k = min(s.w / 7.4, s.h / 5.1), B = Array.from({ length: 11 }, () => []);
    const rec = (x, y, dx, dy, d) => { const f = clamp(grow - d); if (f <= 0 || d > 10) return; const px = -dy * f, py = dx * f; B[d].push([x, y, x + dx, y + dy, x + dx + px, y + dy + py, x + px, y + py]); if (f < 1) return; const c = cos(a), q = sin(a), X = x + px, Y = y + py, ux = (dx * c - dy * q) * c, uy = (dx * q + dy * c) * c; rec(X, Y, ux, uy, d + 1); rec(X + ux, Y + uy, dx - ux, dy - uy, d + 1); };
    rec(-0.5, 0, 1, 0, 0); const X = (x) => s.w / 2 + x * k, Y = (y) => s.h - 8 - y * k;
    B.forEach((l, d) => { g.beginPath(); for (const q of l) { g.moveTo(X(q[0]), Y(q[1])); for (let i = 2; i < 8; i += 2) g.lineTo(X(q[i]), Y(q[i + 1])); g.closePath(); } g.fillStyle = s.a(s.mix(s.c.ink, s.p[5], d / 8), 0.75 - d * 0.03); g.fill(); });
  },
});
add(IF, "T-square fractal", "Put a half-size square on every free corner: the boundary becomes a fractal while the area fills the big square.", {
  draw(g, t, s) {
    const S = min(s.w, s.h - fs(s) * 1.5) * 0.46, u = clamp((t % 13) / 9) * 6.99, cx = s.w / 2, cy = (s.h - fs(s) * 1.4) / 2, L = Array.from({ length: 7 }, () => []);
    const rec = (x, y, r, d) => { if (d > u || d > 6) return; const f = ease((u - d) * 1.5); L[d].push([x, y, r * f]); for (const i of [-1, 1]) for (const j of [-1, 1]) rec(x + i * r, y + j * r, r / 2, d + 1); };
    rec(cx, cy, S / 2, 0); for (let d = 6; d >= 0; d--) { g.fillStyle = s.mix(s.p[3], s.c.panel, d * 0.1); g.beginPath(); for (const [x, y, r] of L[d]) g.rect(x - r, y - r, 2 * r, 2 * r); g.fill(); } cap(g, s, `step ${floor(u)}`);
  },
});

// ---- curves by substitution -------------------------------------------------------------------------

const LS = "L-systems and space-filling curves";
// Edge replacement with a bend parameter: the newest level unfolds from a straight line.
let foldNo = 0;
const unfold = (name, note, gen, box, maxd, o = {}) => {
  const hue = foldNo++ % 6;
  add(LS, name, note, {
    draw(g, t, s) {
      const per = o.per || 1.9, u = (t % (per * (maxd + 1.6))) / per, d = min(maxd, floor(u) + 1), k = u >= maxd ? 1 : ease((u - floor(u)) * 1.35), v = view(s, ...box);
      let P = o.base || [[0, 0], [1, 0]], F = P.map(() => 1);
      for (let l = 1; l <= d; l++) {
        const q = l === d ? k : 1, N = [P[0]], G = [];
        for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], dx = P[i][0] - x0, dy = P[i][1] - y0, f = F[i - 1]; for (let j = 1; j < gen.length; j++) { const [a, b] = gen[j], A = lerp(j / (gen.length - 1), a, q), B = b * q * f; N.push([x0 + dx * A - dy * B, y0 + dy * A + dx * B]); G.push(f * (gen[j - 1][2] ?? 1)); } }
        P = N; F = G;
      }
      trace(g, P.map(([x, y]) => [v.X(x), v.Y(y)]), o.close); if (o.fill) { g.fillStyle = s.a(s.p[hue], 0.12); g.fill(); } pen(g, s.p[hue], P.length > 1500 ? 0.9 : 1.4); cap(g, s, `step ${d},  dimension ${o.dim}`, { c: s.c.faint });
    },
  });
};
const h3 = sqrt(3) / 2;
unfold("Koch snowflake growth", "Each side gets a bump of one third: the length grows without bound, the area tends to 8/5 of the first triangle.", [[0, 0], [1 / 3, 0], [0.5, h3 / 3], [2 / 3, 0], [1, 0]], [-0.05, 1.05, -0.3, 0.88], 5, { base: [[0, 0], [0.5, h3], [1, 0], [0, 0]], dim: "log 4/log 3", fill: 1 });
unfold("Dragon curve unfolding", "Fold a strip of paper in half many times and open every crease to 90 degrees.", [[0, 0, 1], [0.5, 0.5, -1], [1, 0]], [-0.4, 1.22, -0.72, 0.42].map((x, i) => (i > 1 ? [-0.36, 0.7][i - 2] : x)), 12, { dim: "2", per: 1 });
unfold("Lévy C curve unfolding", "Every segment becomes the two legs of a right triangle, always on the same side.", [[0, 0], [0.5, 0.5], [1, 0]], [-0.55, 1.55, -0.28, 1.05], 11, { dim: "2", per: 1 });
unfold("Terdragon unfolding", "Three segments with turns of 120 degrees replace each one; the curve touches itself but never crosses.", [[0, 0], [0.5, 1 / sqrt(12)], [0.5, -1 / sqrt(12)], [1, 0]], [-0.25, 1.25, -0.52, 0.52], 7, { dim: "2", per: 1.5 });
unfold("Minkowski sausage", "Eight segments of length 1/4 replace each segment: the bumps cancel and the area below does not change.", [[0, 0], [0.25, 0], [0.25, 0.25], [0.5, 0.25], [0.5, 0], [0.5, -0.25], [0.75, -0.25], [0.75, 0], [1, 0]], [-0.02, 1.02, -0.4, 0.4], 4, { dim: "3/2", per: 2.2 });
unfold("Cesàro torn square", "Koch's rule with an angle of 85 degrees tears thin slits into the sides of a square.", (() => { const a = 85 * PI / 180, r = 1 / (2 + 2 * cos(a)); return [[0, 0], [r, 0], [0.5, r * sin(a)], [1 - r, 0], [1, 0]]; })(), [-0.03, 1.03, -0.03, 1.03], 5, { base: [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]], dim: "1.785", fill: 1 });

// Turtle graphics.
const turtle = (ax, rules, n, ang, draw = "FAB") => { let w = ax; for (let i = 0; i < n; i++) w = [...w].map((c) => rules[c] ?? c).join(""); let x = 0, y = 0, a = 0, cur = [[0, 0]]; const out = [cur], st = []; for (const c of w) { if (draw.includes(c)) { x += cos(a); y += sin(a); cur.push([x, y]); } else if (c === "+") a += ang; else if (c === "-") a -= ang; else if (c === "[") st.push([x, y, a]); else if (c === "]") { [x, y, a] = st.pop(); cur = [[x, y]]; out.push(cur); } } return out; };
const bounds = (L) => { const b = [1e9, -1e9, 1e9, -1e9]; for (const l of L) for (const [x, y] of l) { b[0] = min(b[0], x); b[1] = max(b[1], x); b[2] = min(b[2], y); b[3] = max(b[3], y); } return b; };
let turNo = 2;
const lsys = (name, note, ax, rules, gens, deg, label, o = {}) => {
  const hue = o.hue ?? turNo++ % 6;
  add(LS, name, note, {
    init(s) { s.st.G = gens.map((n) => { const L = turtle(ax, rules, n, deg * PI / 180, o.draw); let b = bounds(L); if (o.rot) { for (const l of L) for (const p of l) [p[0], p[1]] = [-p[1], p[0]]; b = bounds(L); } return { P: L[0], v: view(s, ...b, { m: min(s.w, s.h) * 0.09 }) }; }); },
    draw(g, t, s) {
      const G = s.st.G, per = 4.2, u = t % (per * G.length), k = floor(u / per), { P, v } = G[k], f = ease((u - k * per) / 2.9 * 0.96 + 0.04), m = f * (P.length - 1), n = floor(m), B = 24, X = (p) => [v.X(p[0]), v.Y(p[1])];
      for (let b = 0; b < B; b++) { const i0 = floor(b * (P.length - 1) / B), i1 = min(n, floor((b + 1) * (P.length - 1) / B)); if (i1 <= i0 && i0 > n) break; g.beginPath(); g.moveTo(...X(P[i0])); for (let i = i0 + 1; i <= i1; i++) g.lineTo(...X(P[i])); if (i1 === n && n < P.length - 1) { const q = m - n; g.lineTo(v.X(lerp(P[n][0], P[n + 1][0], q)), v.Y(lerp(P[n][1], P[n + 1][1], q))); } pen(g, s.mix(s.p[hue], s.p[(hue + 1) % 6], b / B), max(0.9, min(3, v.k * 0.22))); }
      cap(g, s, label, { c: s.c.faint });
    },
  });
};
lsys("Hilbert curve orders", "A continuous curve that visits every small square; each order is made of four copies of the last one.", "A", { A: "+BF-AFA-FB+", B: "-AF+BFB+FA-" }, [2, 3, 4, 5], 90, "A → +BF−AFA−FB+,  B → −AF+BFB+FA−", { draw: "F" });
lsys("Moore closed curve", "Four Hilbert curves joined into a loop, so the tour ends next to the place where it began.", "LFL+F+LFL", { L: "-RF+LFL+FR-", R: "+LF-RFR-FL+" }, [1, 2, 3, 4], 90, "axiom LFL+F+LFL", { draw: "F" });
lsys("Peano curve of 1890", "The first space-filling curve: every square is split into nine and crossed in a snake.", "X", { X: "XFYFX+F+YFXFY-F-XFYFX", Y: "YFXFY-F-XFYFX+F+YFXFY" }, [1, 2, 3], 90, "nine copies at scale 1/3", { draw: "F" });
lsys("Gosper flowsnake", "Seven copies on a hexagonal grid; the region it fills has a fractal edge and tiles the plane.", "A", { A: "A-B--B+A++AA+B-", B: "+A-BB--B-A++A+B" }, [2, 3, 4], 60, "A → A−B−−B+A++AA+B−", { draw: "AB" });
lsys("Sierpinski arrowhead curve", "One unbroken line that tends to the Sierpinski triangle.", "A", { A: "B-A-B", B: "A+B+A" }, [2, 4, 6, 7], 60, "A → B−A−B,  B → A+B+A", { draw: "AB" });
lsys("Sierpinski closed curve", "Sierpiński's own space-filling curve: a closed line with diagonal corners that fills a square.", "F--XF--F--XF", { X: "XF+G+XF--F--XF+G+X" }, [1, 2, 3, 4], 45, "X → XF+G+XF−−F−−XF+G+X", { draw: "FG" });

const bush = (name, note, ax, rule, n, deg, o = {}) => add(LS, name, note, {
  init(s) { let w = ax; for (let i = 0; i < n; i++) w = [...w].map((c) => { const r = rule[c]; return r === undefined ? c : Array.isArray(r) ? r[floor(s.rnd() * r.length)] : r; }).join(""); s.st.w = w.slice(0, 26000); let m = 0; for (const c of s.st.w) if (c === "F") m++; s.st.m = m; const run = this.walk(s.st.w, deg * PI / 180, 0, 1e9, () => {}); s.st.b = run; },
  walk(w, a0, sway, lim, f) { let x = 0, y = 0, a = PI / 2, d = 0, i = 0; const S = [], b = [0, 0, 0, 0.1]; for (const c of w) { if (c === "F") { if (i++ >= lim) break; const q = a + sway * y * 0.012; const X = x + cos(q), Y = y + sin(q); f(x, y, X, Y, d); x = X; y = Y; b[0] = min(b[0], x); b[1] = max(b[1], x); b[3] = max(b[3], y); } else if (c === "+") a += a0; else if (c === "-") a -= a0; else if (c === "[") { S.push([x, y, a, d]); d++; } else if (c === "]") [x, y, a, d] = S.pop(); } return b; },
  draw(g, t, s) {
    const b = s.st.b, k = min(s.w * 0.86 / (b[1] - b[0]), (s.h * 0.9) / b[3]), cx = s.w / 2 - (b[0] + b[1]) / 2 * k, L = [[], [], [], []], u = t % 16, sw = (0.6 * sin(t * 0.9) + 0.3 * sin(t * 1.7)) * 9 / b[3];
    this.walk(s.st.w, deg * PI / 180, sw, (0.04 + 0.96 * ease(u / 7)) * s.st.m, (x, y, X, Y, d) => L[min(3, d)].push(x, y, X, Y));
    L.forEach((l, d) => { g.beginPath(); for (let i = 0; i < l.length; i += 4) { g.moveTo(cx + l[i] * k, s.h * 0.96 - l[i + 1] * k); g.lineTo(cx + l[i + 2] * k, s.h * 0.96 - l[i + 3] * k); } pen(g, s.mix(s.c.ink, s.p[o.hue ?? 5], d / 2.4), [1.8, 1.3, 1, 0.8][d]); });
  },
});
bush("Bracketed L-system shrub", "Brackets save and restore the state of the turtle, so one rewriting rule grows a branching plant.", "F", { F: "FF-[-F+F+F]+[+F-F-F]" }, 4, 22.5);
bush("L-system weed", "Two symbols, one that branches and one that only grows longer.", "X", { X: "F+[[X]-X]-F[-FX]+X", F: "FF" }, 5, 25, { hue: 0 });
bush("Stochastic L-system twig", "The rule is drawn at random at each step, so every plant from the same grammar is different.", "F", { F: ["F[+F]F[-F]F", "F[+F]F", "F[-F]F"] }, 5, 25.7, { hue: 2 });

const hilb = (n, d) => { let x = 0, y = 0; for (let q = 1, z = d; q < n; q *= 2) { const rx = 1 & (z >> 1), ry = 1 & (z ^ rx); if (!ry) { if (rx) { x = q - 1 - x; y = q - 1 - y; } [x, y] = [y, x]; } x += q * rx; y += q * ry; z >>= 2; } return [x, y]; };
const mort = (d) => { let x = 0, y = 0; for (let i = 0; i < 8; i++) { x |= ((d >> (2 * i)) & 1) << i; y |= ((d >> (2 * i + 1)) & 1) << i; } return [x, y]; };
add(LS, "Hilbert and Z-order locality", "The same window of the line on two curves: Hilbert keeps it in one piece, Z-order makes long jumps.", {
  init(s) { s.st.H = Array.from({ length: 1024 }, (_, i) => hilb(32, i)); s.st.Z = Array.from({ length: 1024 }, (_, i) => mort(i)); },
  draw(g, t, s) {
    const S = min(s.w * 0.44, s.h * 0.74), y0 = (s.h - S) / 2 - fs(s) * 0.6, a = floor((0.5 - 0.5 * cos(t * 0.25)) * 860);
    [[s.st.H, "Hilbert", s.w * 0.27], [s.st.Z, "Z-order", s.w * 0.73]].forEach(([P, n, cx], j) => { const x0 = cx - S / 2, d = S / 32; g.beginPath(); for (const [x, y] of P) g.lineTo(x0 + (x + 0.5) * d, y0 + (y + 0.5) * d); pen(g, s.a(s.c.ink, 0.22), 0.6); g.fillStyle = s.a(s.p[j], 0.85); for (let i = a; i < a + 164; i++) g.fillRect(x0 + P[i][0] * d, y0 + P[i][1] * d, d * 0.86, d * 0.86); txt(g, s, n, cx, y0 + S + fs(s) * 1.6, { al: "center" }); });
    seg2(g, s.w * 0.08, s.h - 5, s.w * 0.92, s.h - 5, s.c.line, 2); seg2(g, s.w * (0.08 + 0.84 * a / 1024), s.h - 5, s.w * (0.08 + 0.84 * (a + 164) / 1024), s.h - 5, s.c.ink, 2);
  },
});
add(LS, "Hilbert curve in a cube", "The same idea in three dimensions: a line through all 512 cells of an 8 by 8 by 8 cube.", {
  init(s) {
    // Skilling's transform from the index to the axes.
    const b = 3, P = []; for (let i = 0; i < 512; i++) { const X = [0, 0, 0]; for (let k = 0; k < 9; k++) if (i >> (8 - k) & 1) X[k % 3] |= 1 << (b - 1 - floor(k / 3)); let q = X[2] >> 1; for (let k = 2; k > 0; k--) X[k] ^= X[k - 1]; X[0] ^= q; for (let Q = 2; Q !== 8; Q <<= 1) { const m = Q - 1; for (let k = 2; k >= 0; k--) if (X[k] & Q) X[0] ^= m; else { const z = (X[0] ^ X[k]) & m; X[0] ^= z; X[k] ^= z; } } P.push(X.map((x) => x - 3.5)); } s.st.P = P;
  },
  draw(g, t, s) { const P = s.st.P, o = [0, 0, 0], pr = cam(t * 0.2, 0.45, min(s.w, s.h) * 0.075, s.w / 2, s.h / 2), n = floor(clamp((t % 14) / 9 + 0.04) * 511), Q = []; for (let i = 0; i <= n; i++) { pr(...P[i], o); Q.push([o[0], o[1], o[2], i]); } const S = []; for (let i = 1; i <= n; i++) S.push([Q[i - 1], Q[i], Q[i][2] + Q[i - 1][2]]); S.sort((a, b) => b[2] - a[2]); for (const [a, b, z] of S) seg2(g, a[0], a[1], b[0], b[1], s.mix(s.mix(s.p[0], s.p[1], b[3] / 511), s.c.panel, clamp(z / 26 + 0.36, 0, 0.75)), 2); },
});

// ---- circles and inversion --------------------------------------------------------------------------

const CI = "Circle inversion";
const cx = { add: (a, b) => [a[0] + b[0], a[1] + b[1]], sub: (a, b) => [a[0] - b[0], a[1] - b[1]], mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], div: (a, b) => { const d = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }, k: (r, a) => [r * a[0], r * a[1]], sqrt: (a) => { const r = sqrt(hypot(...a)), h = atan2(a[1], a[0]) / 2; return [r * cos(h), r * sin(h)]; } };
add(CI, "Apollonian gasket by curvature", "Descartes's theorem gives the fourth circle: from curvatures −1, 2, 2, 3 every circle in the gasket has a whole number.", {
  init(s) {
    const C = [[-1, 0, 0], [2, 1, 0], [2, -1, 0], [3, 0, 2]], out = C.map((c) => [...c, 0]); // curvature, curvature times center
    const go = (a, b, c, d, l) => { const n = [0, 1, 2].map((i) => 2 * (a[i] + b[i] + c[i]) - d[i]); if (n[0] > 260 || l > 12) return; out.push([...n, l]); go(a, b, n, c, l + 1); go(a, c, n, b, l + 1); go(b, c, n, a, l + 1); };
    const [a, b, c, d] = C; go(a, b, c, d, 1); go(a, b, d, c, 1); go(a, c, d, b, 1); go(b, c, d, a, 1); s.st.o = out.sort((x, y) => x[0] - y[0]);
  },
  draw(g, t, s) { const R = min(s.w, s.h) * 0.47, X = s.w / 2, Y = s.h / 2, n = 4 + (s.st.o.length - 4) * ease((t % 13) / 9) ** 2, o = s.st.o; for (let i = 0; i < n; i++) { const [k, x, y, l] = o[i], r = R / abs(k), px = X + x / k * R, py = Y - y / k * R; if (k > 0) { g.beginPath(); g.arc(px, py, max(0.3, r - 0.6), 0, TAU); g.fillStyle = s.a(s.p[l % 6], 0.3); g.fill(); if (r > 3) pen(g, s.p[l % 6], 0.9); if (r > fs(s) * 0.95) txt(g, s, `${round(k)}`, px, py, { al: "center", bl: "middle", c: s.c.ink }); } else ring(g, px, py, r, s.c.ink, 1.3); } },
});
add(CI, "Steiner chain porism", "If one chain of tangent circles closes between two circles, then it closes from every starting position.", {
  draw(g, t, s) {
    const n = 7, q = sin(PI / n), r1 = (1 - q) / (1 + q), rm = (1 + r1) / 2, rr = (1 - r1) / 2, a = 0.42 * sin(t * 0.3), K = min(s.w, s.h) * 0.46;
    // Disk automorphism z → (z + a)/(1 + az) keeps the unit circle and maps circles to circles.
    const M = ([x, y]) => cx.div([x + a, y], [1 + a * x, a * y]), im = (u, v, r) => { const h = atan2(v, u), A = M([u + r * cos(h), v + r * sin(h)]), B = M([u - r * cos(h), v - r * sin(h)]), C = M([u - r * sin(h), v + r * cos(h)]); const d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1])), z = (p) => p[0] ** 2 + p[1] ** 2, X = (z(A) * (B[1] - C[1]) + z(B) * (C[1] - A[1]) + z(C) * (A[1] - B[1])) / d, Y = (z(A) * (C[0] - B[0]) + z(B) * (A[0] - C[0]) + z(C) * (B[0] - A[0])) / d; return [X, Y, hypot(X - A[0], Y - A[1])]; };
    const P = ([x, y, r]) => [s.w / 2 + x * K, s.h / 2 - y * K, r * K]; ring(g, s.w / 2, s.h / 2, K, s.c.ink, 1.4); const c0 = P(im(1e-9, 0, r1)); g.beginPath(); g.arc(...c0, 0, TAU); g.fillStyle = s.c.raised; g.fill(); pen(g, s.c.ink, 1.4);
    for (let i = 0; i < n; i++) { const h = TAU * i / n + t * 0.35, c = P(im(rm * cos(h), rm * sin(h), rr)); g.beginPath(); g.arc(...c, 0, TAU); g.fillStyle = s.a(s.p[i % 6], 0.3); g.fill(); pen(g, s.p[i % 6], 1.3); }
  },
});
add(CI, "Inversion of a chessboard", "Reflection in the moving circle sends far cells close to its center; lines become circles.", {
  draw(g, t, s) {
    const K = min(s.w, s.h) * 0.17, X = s.w / 2, Y = s.h / 2, px = s.mx === null ? 0.6 * cos(t * 0.4) : (s.mx - X) / K, py = s.mx === null ? 0.45 * sin(t * 0.6) : (s.my - Y) / K, R = 1.75, n = 4;
    const I = (x, y) => { const dx = x - px, dy = y - py, d = dx * dx + dy * dy + 1e-6, q = R * R / d; return [X + (px + dx * q) * K, Y + (py + dy * q) * K]; };
    g.beginPath(); g.rect(0, 0, s.w, s.h); g.clip();
    for (let i = -n * 2; i < n * 2; i++) for (let j = -n * 2; j < n * 2; j++) { if ((i + j) & 1) continue; const p = []; for (let k = 0; k < 32; k++) { const e = (k % 8) / 8, q = floor(k / 8), [u, v] = q === 0 ? [e, 0] : q === 1 ? [1, e] : q === 2 ? [1 - e, 1] : [0, 1 - e]; p.push(I((i + u) * 0.55, (j + v) * 0.55)); } if (px > i * 0.55 - 0.02 && px < (i + 1) * 0.55 + 0.02 && py > j * 0.55 - 0.02 && py < (j + 1) * 0.55 + 0.02) { g.beginPath(); g.rect(-9, -9, s.w + 18, s.h + 18); for (let k = 0; k < p.length; k++) k ? g.lineTo(...p[k]) : g.moveTo(...p[k]); g.closePath(); g.fillStyle = s.a(s.p[0], 0.55); g.fill("evenodd"); } else area(g, p, s.a(s.p[0], 0.55)); }
    ring(g, X + px * K, Y + py * K, R * K, s.p[1], 1.6); dot(g, X + px * K, Y + py * K, 2.5, s.p[1]);
  },
});
add(CI, "Limit set of five mirrors", "Reflect in five disjoint circles in all orders: the nested images shrink to a Cantor set.", {
  draw(g, t, s) {
    const K = min(s.w, s.h) * 0.3, X = s.w / 2, Y = s.h / 2, n = 5, M = Array.from({ length: n }, (_, i) => { const a = TAU * i / n + t * 0.1; return [cos(a), sin(a), sin(PI / n) * (0.88 + 0.1 * sin(t * 0.4))]; });
    const refl = ([x, y, r], [a, b, q]) => { const dx = x - a, dy = y - b, k = q * q / (dx * dx + dy * dy - r * r); return [a + dx * k, b + dy * k, abs(k) * r]; }, L = [[], [], [], [], [], []];
    let cur = M.map((m, i) => [m, i]); cur.forEach(([c]) => L[0].push(c)); for (let d = 1; d < 5; d++) { const nx = []; for (const [c, f] of cur) for (let i = 0; i < n; i++) if (i !== f) { const e = refl(c, M[i]); if (e[2] * K > 0.35) nx.push([e, i]); } nx.forEach(([c]) => L[d].push(c)); cur = nx; }
    L.forEach((l, d) => { g.beginPath(); for (const [x, y, r] of l) { g.moveTo(X + (x + r) * K, Y - y * K); g.arc(X + x * K, Y - y * K, r * K, 0, TAU); } if (!l.length) return; g.fillStyle = s.a(s.p[[0, 3, 4, 1, 2][d % 5]], d < 1 ? 0.12 : 0.28); g.fill(); pen(g, s.p[[0, 3, 4, 1, 2][d % 5]], 0.8); });
  },
});
add(CI, "Quasicircle of a Kleinian group", "Two Möbius maps with a parabolic commutator: as their traces move away from 2√2, the limit set changes from a circle to a fractal loop.", {
  draw(g, t, s) {
    // Grandma's recipe (Indra's Pearls): from the traces ta, tb to the matrices; then a depth-first walk in cyclic order a, b, A, B.
    const { add: A, sub: S, mul: M, div: D, k, sqrt: Q } = cx, f = 0.5 - 0.5 * cos(t * 0.35), ta = [lerp(2.828, 1.92, f), 0.09 * f], tb = [ta[0], -ta[1]], p = M(ta, tb), dq = Q(S(M(p, p), k(4, A(M(ta, ta), M(tb, tb))))), tab = k(0.5, S(p, dq)), z0 = D(M(S(tab, [2, 0]), tb), A(S(M(tb, tab), k(2, ta)), M([0, 2], tab)));
    const a = [k(0.5, ta), D(A(S(M(ta, tab), k(2, tb)), [0, 4]), M(A(k(2, tab), [4, 0]), z0)), D(M(S(S(M(ta, tab), k(2, tb)), [0, 4]), z0), S(k(2, tab), [4, 0])), k(0.5, ta)], b = [k(0.5, S(tb, [0, 2])), k(0.5, tb), k(0.5, tb), k(0.5, A(tb, [0, 2]))];
    const inv = (m) => [m[3], k(-1, m[1]), k(-1, m[2]), m[0]], mm = (m, n) => [A(M(m[0], n[0]), M(m[1], n[2])), A(M(m[0], n[1]), M(m[1], n[3])), A(M(m[2], n[0]), M(m[3], n[2])), A(M(m[2], n[1]), M(m[3], n[3]))], ap = (m, z) => D(A(M(m[0], z), m[1]), A(M(m[2], z), m[3])), G = [a, b, inv(a), inv(b)];
    const fix = (i) => { const m = mm(mm(G[i % 4], G[(i + 1) % 4]), mm(G[(i + 2) % 4], G[(i + 3) % 4])); return D(S(m[0], m[3]), k(2, m[2])); }, E = [fix(3), fix(0), fix(1), fix(2)], P = []; // the commutator is parabolic: one fixed point
    const eps = min(s.w, s.h) > 330 ? 0.014 : 0.024, rec = (w, h, d) => { const u = ap(w, E[h]), v = ap(w, E[(h + 1) % 4]); if (d > 26 || P.length > 5000 || (d > 2 && hypot(u[0] - v[0], u[1] - v[1]) < eps)) { P.push(v); return; } const n = mm(w, G[h]); for (const j of [h + 3, h, h + 1]) rec(n, j % 4, d + 1); };
    const I = [[1, 0], [0, 0], [0, 0], [1, 0]], C = []; for (let h = 0; h < 4; h++) { rec(I, h, 0); C.push(P.length); } const v = view(s, -1.15, 1.15, -1.15, 1.15, { b: 0 }), X = (z) => [v.X(z[0]), v.Y(z[1])];
    trace(g, P.map(X), true); g.fillStyle = s.a(s.p[0], 0.1); g.fill(); let q = P.length - 1; for (let h = 0, i = 0; h < 4; h++) { g.beginPath(); g.moveTo(...X(P[q])); for (; i < C[h]; i++) g.lineTo(...X(P[i])); q = i - 1; pen(g, s.p[[0, 1, 3, 2][h]], 1.2); }
  },
});
add(CI, "Doyle spiral of tangent circles", "Every circle touches six others, and the whole picture is mapped to itself by a turn and a zoom.", {
  init(s) {
    // Unknowns: ln|A|, arg A, ln|B|, arg B, r. Newton's method for tangency and closure with p = 9, q = 24.
    const p = 9, q = 24, F = ([a, b, c, d, r]) => { const A = [exp(a) * cos(b), exp(a) * sin(b)], B = [exp(c) * cos(d), exp(c) * sin(d)]; return [hypot(1 - A[0], A[1]) - r * (1 + exp(a)), hypot(1 - B[0], B[1]) - r * (1 + exp(c)), hypot(A[0] - B[0], A[1] - B[1]) - r * (exp(a) + exp(c)), p * a - q * c, p * b - q * d - TAU]; };
    let v = [0.1, PI / p, 0.1 * p / q, -PI / q, 0.3]; for (let it = 0; it < 120; it++) { const f = F(v), J = f.map((x) => [0, 0, 0, 0, 0, -x]); for (let j = 0; j < 5; j++) { const w = [...v]; w[j] += 1e-7; F(w).forEach((x, i) => { J[i][j] = (x - f[i]) / 1e-7; }); } for (let c = 0; c < 5; c++) { let m = c; for (let r = c; r < 5; r++) if (abs(J[r][c]) > abs(J[m][c])) m = r; [J[c], J[m]] = [J[m], J[c]]; for (let r = 0; r < 5; r++) if (r !== c) { const z = J[r][c] / J[c][c]; for (let k = c; k < 6; k++) J[r][k] -= z * J[c][k]; } } v = v.map((x, i) => x + 0.5 * J[i][5] / J[i][i]); } s.st.v = v;
  },
  draw(g, t, s) {
    const [a, b, c, d, r] = s.st.v, K = hypot(s.w, s.h) / 2, f = (t * 0.22) % 1; for (let i = 0; i < 9; i++) for (let j = -60; j < 20; j++) { const e = (i + f) * a + j * c, R = exp(e) * K; if (R < 1.2 || R > K * 1.25) continue; const h = (i + f) * b + j * d, x = s.w / 2 + R * cos(h), y = s.h / 2 + R * sin(h); g.beginPath(); g.arc(x, y, R * r, 0, TAU); const m = ((j % 3) + 3) % 3; g.fillStyle = s.a(s.p[[0, 2, 1][m]], [0.75, 0.55, 0.65][m]); g.fill(); }
  },
});
add(CI, "Gasket by nearest-circle folding", "Every pixel is inverted in the circles of an Apollonian packing until it lands in a gap; the count gives the shade.", {
  frag: `vec3 scene(vec2 uv,float t){vec2 z=uv*1.08;float a=.35*sin(t*.3);z=rot(t*.06)*z;if(dot(z,z)<1.){vec2 b=vec2(a,0.),n=z+b,d=vec2(1.+dot(b,z),b.x*z.y);z=vec2(dot(n,d),n.y*d.x-n.x*d.y)/dot(d,d);}
  float R=sqrt(3.)*.4641016,q=2.*.4641016/2.;float r=.4641016,m=.5358984,c=0.;vec2 C[3];for(int i=0;i<3;i++){float h=TAU*float(i)/3.+PI/2.;C[i]=m*vec2(cos(h),sin(h));}
  if(length(z)>1.)return bg;float hit=-1.;for(int k=0;k<14;k++){bool f=false;for(int i=0;i<3;i++){vec2 w=z-C[i];float l=dot(w,w);if(l<r*r){hit=float(i);z=C[i]+w*r*r/l;f=true;c+=1.;break;}}if(length(z)>1.){z/=dot(z,z);f=true;c+=1.;}if(!f)break;}
  vec3 h=hit<0.?c2:hit<.5?accent:hit<1.5?c1:c3;float o=mod(c,2.);return c<.5?mix(bg,c2,.25):mix(h,bg,mix(.12,.72,o)*(.55+.45*exp(-c*.12)));}`,
});

// ---- growth and dimension ---------------------------------------------------------------------------

const GD = "Growth and fractal dimension";
const dla = (name, note, o) => add(GD, name, note, {
  keep: true,
  init(s) { const c = max(1.6, min(s.w, s.h) / 130), W = floor(s.w / c), H = floor((s.h) / c); s.st = { c, W, H, g: new Uint8Array(W * H), n: 0, r: 3, top: 2, rest: 0 }; if (o.floor) for (let x = 0; x < W; x++) s.st.g[x + (H - 1) * W] = 1; else s.st.g[floor(W / 2) + floor(H / 2) * W] = 1; },
  draw(g, t, s) {
    const st = s.st, { c, W, H, g: G } = st, X = floor(W / 2), Y = floor(H / 2), full = o.floor ? st.top > H * 0.9 : st.r > min(W, H) / 2 - 3; if (full) { st.rest++; if (st.rest > 200) wipe(g, s, 0.08); if (st.rest > 260) { g.clearRect(0, 0, s.w, s.h); this.init(s); } return; }
    if (!st.n) { g.fillStyle = s.c.ink; if (!o.floor) g.fillRect(X * c, Y * c, c, c); }
    let work = o.floor ? 6000 : 14000; while (work > 0) {
      let x, y; if (o.floor) { x = floor(s.rnd() * W); y = max(0, H - 1 - st.top - 4); } else { const a = s.rnd() * TAU; x = round(X + (st.r + 2) * cos(a)); y = round(Y + (st.r + 2) * sin(a)); }
      let ok = false; for (; work > 0; work--) {
        const q = s.rnd() * 4 | 0; if (q === 0) x++; else if (q === 1) x--; else if (q === 2) y++; else y--; if (o.floor) { x = (x + W) % W; if (y < 0 || y < H - 1 - st.top - 16) break; } else { const d = hypot(x - X, y - Y); if (d > st.r + 14) break; }
        if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) { if (o.floor) { if (y < 1 || y >= H - 1) break; } else break; }
        const i = x + y * W, l = o.floor ? ((x - 1 + W) % W) + y * W : i - 1, r = o.floor ? ((x + 1) % W) + y * W : i + 1; if (G[l] || G[r] || G[i + W] || G[i - W]) { if (!o.stick || s.rnd() < o.stick) { if (!G[i]) { G[i] = 1; ok = true; } break; } }
      }
      if (ok) { st.n++; const d = o.floor ? H - 1 - y : hypot(x - X, y - Y); st.r = max(st.r, d); st.top = max(st.top, d); g.fillStyle = s.mix(s.p[o.hue], s.p[o.hue2], o.floor ? d / H : st.r / (min(W, H) / 2)); g.fillRect(x * c, y * c, c * 0.94, c * 0.94); }
    }
  },
});
dla("Diffusion-limited aggregation", "Random walkers stick where they first touch the cluster; tips shield the inside, and the dimension is about 1.71.", { hue: 0, hue2: 3 });
dla("Mineral dendrites on an edge", "The same sticking walkers rain on a line, and trees compete for them as they do on real rock.", { floor: 1, hue: 1, hue2: 4 });
add(GD, "Dielectric breakdown pattern", "Lichtenberg figures: the next bond breaks with a chance given by the electric field, solved from Laplace's equation.", {
  init(s) { const N = 61; s.st = { N, f: new Float32Array(N * N).fill(1), m: new Uint8Array(N * N), B: [], rest: 0, done: false }; const c = (N * N - 1) / 2; s.st.m[c] = 1; s.st.f[c] = 0; for (let i = 0; i < N * N; i++) { const x = i % N - 30, y = floor(i / N) - 30; if (x * x + y * y >= 29 * 29) s.st.m[i] = 2; else if (i !== c) s.st.f[i] = log(1 + hypot(x, y)) / log(30); } },
  draw(g, t, s) {
    const st = s.st, { N, f, m, B } = st;
    if (!st.done) { for (let k = 0; k < 7; k++) for (let i = N + 1 + (k & 1); i < N * N - N; i++) if (!m[i]) f[i] += 1.5 * ((f[i - 1] + f[i + 1] + f[i - N] + f[i + N]) / 4 - f[i]); for (let r = 0; r < 2; r++) { const C = []; let S = 0; for (let i = N; i < N * N - N; i++) if (m[i] === 1) for (const d of [1, -1, N, -N]) if (m[i + d] !== 1) { const w = max(0, f[i + d]) ** 1.3; S += w; C.push([i, i + d, S]); } const q = s.rnd() * S, e = C.find((z) => z[2] >= q); if (!e) break; B.push([e[0], e[1], B.length]); if (m[e[1]] === 2) { st.done = true; st.hit = e[1]; break; } m[e[1]] = 1; f[e[1]] = 0; } } else if (++st.rest > 260) this.init(s);
    const K = min(s.w, s.h) * 0.94 / 58, P = (i) => [s.w / 2 + (i % N - 30) * K, s.h / 2 + (floor(i / N) - 30) * K]; ring(g, s.w / 2, s.h / 2, K * 29, s.c.line, 1.2);
    for (let b = 0; b < 4; b++) { g.beginPath(); for (let i = b; i < B.length; i += 4) { g.moveTo(...P(B[i][0])); g.lineTo(...P(B[i][1])); } pen(g, s.p[3], 1.1); }
    if (st.done) { const par = new Map(B.map(([a, b]) => [b, a])); g.beginPath(); let i = st.hit; g.moveTo(...P(i)); while (par.has(i)) { i = par.get(i); g.lineTo(...P(i)); } pen(g, s.p[1], 2.4); }
  },
});
add(GD, "Percolation at the threshold", "Sites open one by one; near p = 0.593 one cluster suddenly joins the top to the bottom.", {
  init(s) { const W = s.w > s.h ? 76 : 50, H = round(W * (s.h - fs(s) * 2) / s.w); s.st = { W, H, ord: Array.from({ length: W * H }, (_, i) => [s.rnd(), i]).sort((a, b) => a[0] - b[0]), p: Int32Array.from({ length: W * H + 2 }, (_, i) => i), o: new Uint8Array(W * H), n: 0, rest: 0, C: [] }; },
  draw(g, t, s) {
    const st = s.st, { W, H, p, o } = st, find = (a) => { while (p[a] !== a) a = p[a] = p[p[a]]; return a; }, T = W * H, B = T + 1, span = find(T) === find(B);
    if (!span) { const k = st.n / T; for (let q = 0, m = k < 0.45 ? 16 : 5; q < m && st.n < T; q++) { const i = st.ord[st.n++][1], x = i % W, y = floor(i / W); o[i] = 1; const U = (j) => { p[find(j)] = find(i); }; if (x && o[i - 1]) U(i - 1); if (x < W - 1 && o[i + 1]) U(i + 1); if (y ? o[i - W] : true) U(y ? i - W : T); if (y < H - 1 ? o[i + W] : true) U(y < H - 1 ? i + W : B); } } else if (++st.rest > 260) { this.init(s); return; }
    const d = s.w / W, L = [0, 1, 2, 3, 4, 5].map(() => []), big = span ? find(T) : -1, sz = new Int32Array(T + 2); for (let i = 0; i < T; i++) if (o[i]) sz[find(i)]++;
    for (let i = 0; i < T; i++) if (o[i]) { const r = find(i); L[r === big ? 5 : sz[r] < 6 ? 0 : 1 + (r % 4)].push(i); }
    L.forEach((l, k) => { g.fillStyle = k === 5 ? s.p[1] : k ? s.a(s.p[[0, 0, 3, 5, 2][k]], 0.6) : s.a(s.c.ink, 0.16); g.beginPath(); for (const i of l) g.rect((i % W) * d, floor(i / W) * d, d * 0.9, d * 0.9); g.fill(); });
    cap(g, s, `p = ${(st.n / T).toFixed(3)}${span ? ", it percolates" : ""}`);
  },
});
add(GD, "Invasion percolation", "The fluid always enters the weakest pore on its border: it finds the critical cluster with no parameter to tune.", {
  keep: true, init(s) { const c = max(2, min(s.w, s.h) / 90), W = floor(s.w / c), H = floor(s.h / c); s.st = { c, W, H, r: Float32Array.from({ length: W * H }, () => s.rnd()), v: new Uint8Array(W * H), h: [], n: 0, rest: 0 }; const i = floor(W / 2) + floor(H / 2) * W; s.st.v[i] = 1; s.st.h.push([0, i]); },
  draw(g, t, s) {
    const st = s.st, { c, W, H, r, v, h } = st; if (st.end) { if (++st.rest > 200) wipe(g, s, 0.08); if (st.rest > 260) { g.clearRect(0, 0, s.w, s.h); this.init(s); } return; }
    const push = (e) => { let i = h.push(e) - 1; while (i) { const q = (i - 1) >> 1; if (h[q][0] <= e[0]) break; h[i] = h[q]; i = q; } h[i] = e; }, pop = () => { const a = h[0], e = h.pop(); if (h.length) { let i = 0; for (;;) { let k = 2 * i + 1; if (k >= h.length) break; if (k + 1 < h.length && h[k + 1][0] < h[k][0]) k++; if (h[k][0] >= e[0]) break; h[i] = h[k]; i = k; } h[i] = e; } return a; };
    for (let k = 0; k < 6 && !st.end; k++) { const i = pop()[1], x = i % W, y = floor(i / W); st.n++; g.fillStyle = s.mix(s.p[3], s.p[2], min(1, st.n / (W * H * 0.32))); g.fillRect(x * c, y * c, c * 0.92, c * 0.92); if (!x || !y || x === W - 1 || y === H - 1) { st.end = true; break; } for (const j of [i - 1, i + 1, i - W, i + W]) if (!v[j]) { v[j] = 1; push([r[j], j]); } }
  },
});
add(GD, "Abelian sandpile from one source", "Grains fall on one cell; a cell with four topples to its neighbors, and an exact pattern grows.", {
  init(s) { const N = 91; s.st = { N, a: new Int32Array(N * N), n: 0, rest: 0, cv: document.createElement("canvas") }; s.st.cv.width = s.st.cv.height = N; s.st.x = s.st.cv.getContext("2d"); s.st.im = s.st.x.createImageData(N, N); },
  draw(g, t, s) {
    const st = s.st, { N, a } = st, c = (N * N - 1) / 2; if (st.n < 11000) { const m = 45; a[c] += m; st.n += m; const Q = [c]; let guard = 60000; while (Q.length && guard--) { const i = Q.pop(); if (a[i] < 4) continue; const k = a[i] >> 2; a[i] -= 4 * k; for (const d of [1, -1, N, -N]) { const j = i + d; a[j] += k; if (a[j] >= 4) Q.push(j); } } } else if (++st.rest > 260) return this.init(s);
    const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), C = [s.c.panel, s.p[2], s.p[0], s.c.ink].map(hx), p = st.im.data; for (let i = 0; i < N * N; i++) { const q = C[min(3, a[i])]; p[4 * i] = q[0]; p[4 * i + 1] = q[1]; p[4 * i + 2] = q[2]; p[4 * i + 3] = 255; } st.x.putImageData(st.im, 0, 0);
    const S = s.h - fs(s) * 2.2; g.imageSmoothingEnabled = false; const z = max(24, N * min(1, 0.3 + sqrt(st.n / 11000) * 0.7)); g.drawImage(st.cv, (N - z) / 2, (N - z) / 2, z, z, (s.w - S) / 2, 4, S, S); cap(g, s, `${st.n} grains`);
  },
});
add(GD, "Midpoint displacement ridge", "Split every segment and move the middle by a random amount that shrinks by 2⁻ᴴ: a mountain line with roughness H.", {
  init(s) { s.st.k = -1; },
  draw(g, t, s) {
    const T = 11, k = floor(t / T); if (k !== s.st.k) { s.st.k = k; s.st.L = [0.35, 0.6, 0.85].map((H) => { let a = [0, 0]; const lv = [a]; for (let l = 1; l <= 8; l++) { const b = []; for (let i = 0; i < a.length - 1; i++) b.push(a[i], (a[i] + a[i + 1]) / 2 + (s.rnd() + s.rnd() + s.rnd() - 1.5) * 0.75 * pow(2, -H * l)); b.push(a[a.length - 1]); a = b; lv.push(a); } return lv; }); }
    const u = (t % T) / 1; const l = min(8, floor(u) + 1), f = l === 8 && u > 8 ? 1 : ease((u - floor(u)) * 1.5); [0.35, 0.6, 0.85].forEach((H, j) => { const a = s.st.L[j][l], b = s.st.L[j][l - 1], y0 = s.h * (0.18 + 0.3 * j), n = a.length, P = a.map((y, i) => { const o = i % 2 ? (b[(i - 1) / 2] + b[(i + 1) / 2]) / 2 : b[i / 2]; return [s.w * (0.05 + 0.9 * i / (n - 1)), y0 - lerp(o, y, f) * s.h * 0.2]; }); poly(g, P, s.p[[1, 0, 3][j]], 1.2); txt(g, s, `H = ${H}`, s.w * 0.05, y0 + s.h * 0.1, { k: 0.9, c: s.c.faint }); });
  },
});
add(GD, "Brownian path zoomed out", "Twice the picture size needs four times the steps: a random walk looks the same on every scale.", {
  init(s) { const x = new Float32Array(40001), y = new Float32Array(40001); for (let i = 1; i <= 40000; i++) { const r = sqrt(-2 * log(1 - s.rnd())), a = TAU * s.rnd(); x[i] = x[i - 1] + r * cos(a); y[i] = y[i - 1] + r * sin(a); } s.st = { x, y }; },
  draw(g, t, s) { const { x, y } = s.st, z = (t % 14) / 12, n = floor(60 * pow(640, clamp(z))), st = max(1, floor(n / 2600)), k = min(s.w, s.h) * 0.3 / sqrt(n), cx0 = s.w / 2, cy0 = s.h / 2; let mx = 0, my = 0, c = 0; for (let i = 0; i < n; i += max(1, floor(n / 200))) { mx += x[i]; my += y[i]; c++; } mx /= c; my /= c; for (let b = 0; b < 8; b++) { g.beginPath(); for (let i = floor(b * n / 8 / st) * st; i <= (b + 1) * n / 8 + st && i <= 40000; i += st) g.lineTo(cx0 + (x[i] - mx) * k, cy0 + (y[i] - my) * k); pen(g, s.mix(s.p[0], s.p[1], b / 7), 0.8); } cap(g, s, `${n} steps`); },
});
add(GD, "Lévy flight and normal walk", "Same number of steps: heavy-tailed jumps make islands of islands, a normal walk stays in one cloud.", {
  init(s) { const mk = (f) => { const P = [[0, 0]]; for (let i = 0; i < 2400; i++) { const a = TAU * s.rnd(), r = f(); P.push([P[i][0] + r * cos(a), P[i][1] + r * sin(a)]); } return P; }; s.st.P = [mk(() => pow(1 - s.rnd(), -1 / 1.4)), mk(() => sqrt(-2 * log(1 - s.rnd())))]; },
  draw(g, t, s) { const n = 40 + floor(clamp((t % 13) / 10) * 2360); s.st.P.forEach((P, j) => { const b = bounds([P]), W = s.w / 2, k = min(W * 0.86 / (b[1] - b[0]), (s.h - fs(s) * 3) * 0.95 / (b[3] - b[2])), X = (p) => W * (j + 0.5) + (p[0] - (b[0] + b[1]) / 2) * k, Y = (p) => (s.h - fs(s) * 1.6) / 2 + (p[1] - (b[2] + b[3]) / 2) * k; g.beginPath(); for (let i = 0; i < n; i++) g.lineTo(X(P[i]), Y(P[i])); pen(g, s.a(s.p[j ? 3 : 1], 0.7), 0.7); dot(g, X(P[n - 1]), Y(P[n - 1]), 2.5, s.c.ink); txt(g, s, j ? "Gaussian steps" : "Lévy, α = 1.4", W * (j + 0.5), s.h - fs(s) * 0.7, { al: "center", max: W - 8 }); }); },
});
const kochPts = (n) => { let P = [[0, 0], [1, 0]]; for (let l = 0; l < n; l++) { const N = [P[0]]; for (let i = 1; i < P.length; i++) { const [x, y] = P[i - 1], dx = (P[i][0] - x) / 3, dy = (P[i][1] - y) / 3; N.push([x + dx, y + dy], [x + 1.5 * dx - dy * h3, y + 1.5 * dy + dx * h3], [x + 2 * dx, y + 2 * dy], P[i]); } P = N; } return P; };
add(GD, "Box counting on the Koch curve", "Halve the boxes and count again: the slope of log N against log 1/ε tends to log 4 / log 3 = 1.262.", {
  init(s) { const P = kochPts(7); s.st.P = P; s.st.B = [2, 3, 4, 5, 6, 7].map((k) => { const n = 2 ** k, S = new Set(); for (const [x, y] of P) S.add(min(n - 1, floor(x * n)) + 1000 * floor(y * n)); return { n, S: [...S] }; }); },
  draw(g, t, s) {
    const per = 1.8, k = min(5, floor((t % (per * 7.5)) / per)), { n, S } = s.st.B[k], land = s.w > s.h * 0.9, v = land ? view({ ...s, w: s.w * 0.6 }, 0, 1, 0, 0.3) : view({ ...s, h: s.h * 0.5 }, 0, 1, 0, 0.3), d = v.k / n;
    g.beginPath(); for (const q of S) { const x = q % 1000, y = floor(q / 1000); g.rect(v.X(x / n), v.Y((y + 1) / n), d, d); } g.fillStyle = s.a(s.p[2], 0.25); g.fill(); pen(g, s.a(s.p[2], 0.8), 0.6); g.beginPath(); for (let i = 0; i < s.st.P.length; i += 16) g.lineTo(v.X(s.st.P[i][0]), v.Y(s.st.P[i][1])); pen(g, s.c.ink, 0.9);
    const A = land ? { ...s, w: s.w * 0.36 } : { ...s, h: s.h * 0.5 }; g.save(); g.translate(land ? s.w * 0.62 : 0, land ? 0 : s.h * 0.45); const p = view(A, 1.2, 7.5, 1.5, 10, { eq: false }); seg2(g, p.X(1.2), p.Y(1.5), p.X(7.5), p.Y(1.5), s.c.line); seg2(g, p.X(1.2), p.Y(1.5), p.X(1.2), p.Y(10), s.c.line); s.st.B.forEach((b, i) => { if (i <= k) dot(g, p.X(i + 2), p.Y(log(b.S.length) / log(2)), 3, i === k ? s.p[1] : s.p[0]); }); dash(g); const y0 = log(s.st.B[5].S.length) / log(2); seg2(g, p.X(1.6), p.Y(y0 - 5.4 * 1.2619), p.X(7.3), p.Y(y0 + 0.3 * 1.2619), s.c.faint); g.restore(); cap(g, s, `ε = 1/${n},  N = ${S.length}`);
  },
});
add(GD, "Coastline paradox with a ruler", "Walk along a rough coast with shorter and shorter steps: the measured length keeps growing.", {
  init(s) { let P = Array.from({ length: 7 }, (_, i) => [cos(TAU * i / 6), sin(TAU * i / 6)]); P[6] = P[0]; for (let l = 0; l < 9; l++) { const N = [P[0]]; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], q = (s.rnd() + s.rnd() - 1) * 0.62; N.push([(a + c) / 2 - (d - b) * q, (b + d) / 2 + (c - a) * q], P[i]); } P = N; } s.st.P = P; s.st.b = bounds([P]); s.st.R = [0.8, 0.5, 0.3, 0.18, 0.1, 0.06].map((r) => { const W = [P[0]]; let i = 0; for (;;) { const c = W[W.length - 1]; while (i < P.length && hypot(P[i][0] - c[0], P[i][1] - c[1]) < r) i++; if (i >= P.length) break; W.push(P[i]); } return { r, W, L: (W.length - 1) * r + hypot(W[W.length - 1][0] - P[0][0], W[W.length - 1][1] - P[0][1]) }; }); },
  draw(g, t, s) { const { P, b, R } = s.st, v = view(s, ...b), per = 2.6, u = t % (per * 6), k = floor(u / per), { r, W, L } = R[k], n = 1 + floor(ease((u - k * per) / 1.7) * (W.length - 1)); g.beginPath(); for (let i = 0; i < P.length; i += 1) g.lineTo(v.X(P[i][0]), v.Y(P[i][1])); g.fillStyle = s.a(s.p[5], 0.14); g.fill(); pen(g, s.a(s.c.ink, 0.45), 0.6); g.beginPath(); for (let i = 0; i <= n && i < W.length; i++) g.lineTo(v.X(W[i][0]), v.Y(W[i][1])); if (n >= W.length - 1) g.closePath(); pen(g, s.p[1], 1.5); if (k < 4) for (let i = 0; i <= n && i < W.length; i++) dot(g, v.X(W[i][0]), v.Y(W[i][1]), 2, s.p[1]); cap(g, s, `ruler ${r},  length ${L.toFixed(1)}`); },
});
add(GD, "Similarity dimension by copies", "Shrink by r and count the copies N: the dimension is log N / log(1/r) for a line, a square and a fractal.", {
  draw(g, t, s) {
    const R = [["line", 2, 1, "1"], ["square", 4, 2, "2"], ["triangle", 3, 2, "1.585"], ["carpet", 8, 3, "1.893"]], per = 3.4, k = floor(t / per) % 4, u = t % per, f = ease((u - 0.4) / 1.4), [n, N, , D] = R[k], S = min(s.w, s.h - fs(s) * 4) * 0.86, x0 = (s.w - S) / 2, y0 = (s.h - fs(s) * 2.6 - S) / 2, gap = f * S * 0.06, col = s.p[k];
    const box = (x, y, w) => { g.beginPath(); g.rect(x, y, w, w); g.fillStyle = s.a(col, 0.35); g.fill(); pen(g, col, 1); }, tri = (x, y, w, d) => { if (!d) { area(g, [[x, y], [x + w, y], [x + w / 2, y - w * h3]], s.a(col, 0.75)); return; } tri(x, y, w / 2, d - 1); tri(x + w / 2, y, w / 2, d - 1); tri(x + w / 4, y - w * h3 / 2, w / 2, d - 1); }, crp = (x, y, w, d) => { if (!d) { g.fillStyle = s.a(col, 0.75); g.fillRect(x, y, w, w); return; } for (let i = 0; i < 9; i++) if (i !== 4) crp(x + (i % 3) * w / 3, y + floor(i / 3) * w / 3, w / 3, d - 1); };
    if (k === 0) for (const i of [0, 1]) { seg2(g, x0 + i * (S / 2) + (i ? gap : -gap) , y0 + S / 2, x0 + (i + 1) * S / 2 + (i ? gap : -gap), y0 + S / 2, col, 3); } if (k === 1) for (let i = 0; i < 4; i++) box(x0 + (i % 2) * (S / 2 + gap) - gap / 2, y0 + (i >> 1) * (S / 2 + gap) - gap / 2, S / 2); if (k === 2) { tri(x0 - gap, y0 + S * 0.95, S / 2, 3); tri(x0 + S / 2 + gap, y0 + S * 0.95, S / 2, 3); tri(x0 + S / 4, y0 + S * 0.95 - S * h3 / 2 - gap, S / 2, 3); } if (k === 3) for (let i = 0; i < 9; i++) if (i !== 4) crp(x0 + (i % 3) * S / 3 + ((i % 3) - 1) * gap, y0 + floor(i / 3) * S / 3 + (floor(i / 3) - 1) * gap, S / 3, 2);
    txt(g, s, `N = ${N},  r = 1/${k === 3 ? 3 : 2}`, s.w / 2, s.h - fs(s) * 2, { al: "center" }); txt(g, s, `${n}: D = ${D}`, s.w / 2, s.h - fs(s) * 0.7, { al: "center", c: s.c.ink }); },
});
add(GD, "Correlation dimension of the Hénon attractor", "Count the pairs of points closer than r: on log axes the slope is about 1.2, between a curve and a surface.", {
  init(s) { let x = 0.1, y = 0.1; const P = []; for (let i = 0; i < 1500; i++) { [x, y] = [1 - 1.4 * x * x + y, 0.3 * x]; if (i >= 200) P.push([x, y]); } const H = new Float64Array(11); for (let i = 0; i < 1300; i++) for (let j = 0; j < i; j++) { const d = hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]); for (let k = 0; k < 11; k++) if (d < 0.8 * pow(2, -k * 0.7)) H[k]++; else break; } s.st = { P, C: [...H].map((c) => log(c / (1300 * 1299 / 2)) / log(2)) }; },
  draw(g, t, s) { const { P, C } = s.st, k = min(10, floor((t % 11) * 1.1)), r = 0.8 * pow(2, -k * 0.7), A = { ...s, w: s.w * 0.56 }, v = view(A, -1.35, 1.35, -0.8, 0.8), i0 = 40 + floor(t / 11) % 200, c = P[i0]; g.fillStyle = s.a(s.c.ink, 0.45); for (const p of P) g.fillRect(v.X(p[0]), v.Y(p[1]), 1, 1); g.fillStyle = s.p[1]; for (const p of P) if (hypot(p[0] - c[0], p[1] - c[1]) < r) g.fillRect(v.X(p[0]) - 0.8, v.Y(p[1]) - 0.8, 1.9, 1.9); ring(g, v.X(c[0]), v.Y(c[1]), r * v.k, s.p[1], 1); g.save(); g.translate(s.w * 0.56, 0); const w = view({ ...s, w: s.w * 0.44 }, -7.6, 0.2, -10, 0, { eq: false }); seg2(g, w.X(-7.6), w.Y(-10), w.X(0.2), w.Y(-10), s.c.line); seg2(g, w.X(-7.6), w.Y(-10), w.X(-7.6), w.Y(0), s.c.line); for (let i = 0; i <= k; i++) dot(g, w.X(-0.32 - i * 0.7), w.Y(C[i]), 2.6, i === k ? s.p[1] : s.p[0]); g.restore(); cap(g, s, `r = ${r.toFixed(3)}`); },
});
add(GD, "Multifractal binomial cascade", "Split the mass 70 to 30 again and again: the total stays 1, but it gathers on a set of many dimensions.", {
  draw(g, t, s) { const per = 1.15, u = (t % (per * 10.5)) / per, d = min(9, floor(u)), f = d === 9 ? 1 : ease((u - d) * 1.5); let a = [1]; for (let l = 0; l < d; l++) a = a.flatMap((m) => [m * 0.7, m * 0.3]); if (d < 9) a = a.flatMap((m) => [m * lerp(0.5, 0.7, f), m * lerp(0.5, 0.3, f)]); const v = view(s, 0, 1, 0, 1, { eq: false }), n = a.length, mx = max(...a) * n; g.fillStyle = s.a(s.p[4], 0.75); g.beginPath(); a.forEach((m, i) => { const h = pow(m * n / mx, 0.6) * lerp(0.35, 1, clamp(log(mx) / 3)); g.rect(v.X(i / n), v.Y(h), max(0.6, v.k / n * 0.94), v.Y(0) - v.Y(h)); }); g.fill(); cap(g, s, `level ${min(9, d + 1)}`); },
});
add(GD, "Weierstrass function zoom", "Continuous everywhere and smooth nowhere: a zoom by 3 in x and by 2 in y shows the same kind of curve.", {
  draw(g, t, s) { const z = pow(3, (t * 0.35) % 1), zy = pow(2, (t * 0.35) % 1), n = min(700, floor(s.w * 1.5)), v = view(s, -1, 1, -2.1, 2.1, { eq: false }), W = (x) => { let y = 0; for (let k = -6; k < 9; k++) y += pow(0.5, k) * (cos(pow(3, k) * PI * x) - 1); return y; }; g.beginPath(); for (let i = 0; i <= n; i++) { const x = lerp(-1, 1, i / n); g.lineTo(v.X(x), v.Y(W(x / z) * zy * 0.75 + 1.9)); } pen(g, s.p[0], 1); cap(g, s, `Σ 2⁻ᵏ(cos 3ᵏπx − 1),  zoom ${z.toFixed(2)}`, { c: s.c.faint }); },
});
add(GD, "Menger sponge flight", "Each cube loses its center and the middle of each face: the volume tends to 0 and the surface to infinity.", {
  maxWidth: 460,
  frag: `float bx(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
  float de(vec3 p){float d=bx(p,vec3(1.)),s=1.;for(int i=0;i<4;i++){vec3 a=mod(p*s,2.)-1.;s*=3.;vec3 r=abs(1.-3.*abs(a));float c=(min(max(r.x,r.y),min(max(r.y,r.z),max(r.z,r.x)))-1.)/s;d=max(d,c);}return d;}
  vec3 scene(vec2 uv,float t){float a=t*.2;vec3 o=vec3(0.,0.,-3.5+.5*sin(t*.3)),d=normalize(vec3(uv*.62,1.)),p;mat2 A=rot(a),B=rot(.55+.15*sin(t*.23));float s=.4,h=0.,n=0.;for(int i=0;i<70;i++){p=o+d*s;p.yz=B*p.yz;p.xz=A*p.xz;h=de(p);n=float(i);if(h<.0015*s||s>7.)break;s+=h;}if(s>7.)return bg;vec2 e=vec2(.002,0.);vec3 N=normalize(vec3(de(p+e.xyy)-h,de(p+e.yxy)-h,de(p+e.yyx)-h));float f=abs(N.x)>.6?.25:abs(N.y)>.6?.62:.42;float ao=1.-n/70.;return mix(mix(ink,accent,.8*ao),bg,f*ao*1.1);}`,
});
add(GD, "Cantor set and devil's steps", "Remove middle thirds: the length left goes to 0, yet the Cantor function climbs from 0 to 1 only on what is left.", {
  draw(g, t, s) { const u = clamp((t % 12) / 8) * 6.99, d = floor(u), f = ease((u - d) * 1.4), v = view(s, 0, 1, 0, 1, { eq: false }), top = v.Y(1), H = s.h * 0.36 / 7; for (let l = 0; l <= min(6, d); l++) { let S = [[0, 1]]; for (let k = 0; k < l; k++) { const q = k === l - 1 && l === d ? f : 1; S = S.flatMap(([a, b]) => { const c = (a + b) / 2, h = (b - a) / 6 * q; return [[a, c - h], [c + h, b]]; }); } g.fillStyle = s.mix(s.p[3], s.p[0], l / 6); for (const [a, b] of S) g.fillRect(v.X(a), top + l * H, max(0.7, (b - a) * v.k), H * 0.62); } const C = (x, n) => (n === 0 ? x : x < 1 / 3 ? C(3 * x, n - 1) / 2 : x > 2 / 3 ? 0.5 + C(3 * x - 2, n - 1) / 2 : 0.5), y0 = s.h * 0.5, h = v.Y(0) - y0; g.beginPath(); for (let i = 0; i <= 486; i++) { const x = i / 486; g.lineTo(v.X(x), v.Y(0) - h * lerp(C(x, max(0, d - 1)), C(x, d), f)); } pen(g, s.p[1], 1.5); cap(g, s, `length left ${pow(2 / 3, d).toFixed(3)}`); },
});

// ---- pendulums and mechanics ------------------------------------------------------------------------

const PD = "Pendulums and mechanics";
// Any number of equal point masses on equal rods: solve M(θ) θ'' = f for g = 9.81, l = 1, m = 1.
const chain = (n) => {
  const M = Array.from({ length: n }, () => new Float64Array(n + 1)), w = (i, j) => n - max(i, j);
  const acc = (q, out) => {
    for (let i = 0; i < n; i++) { let f = -w(i, i) * 9.81 * sin(q[i]); for (let j = 0; j < n; j++) { const d = q[i] - q[j]; M[i][j] = w(i, j) * cos(d); f -= w(i, j) * sin(d) * q[n + j] * q[n + j]; } M[i][n] = f; }
    for (let c = 0; c < n; c++) for (let r = c + 1; r < n; r++) { const k = M[r][c] / M[c][c]; for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j]; }
    for (let i = n - 1; i >= 0; i--) { let v = M[i][n]; for (let j = i + 1; j < n; j++) v -= M[i][j] * out[n + j]; out[n + i] = v / M[i][i]; out[i] = q[n + i]; }
  };
  const k = [0, 1, 2, 3].map(() => new Float64Array(2 * n)), z = new Float64Array(2 * n);
  return (q, h) => { acc(q, k[0]); for (let s = 1; s < 4; s++) { const e = s === 3 ? h : h / 2; for (let i = 0; i < 2 * n; i++) z[i] = q[i] + e * k[s - 1][i]; acc(z, k[s]); } for (let i = 0; i < 2 * n; i++) q[i] += h / 6 * (k[0][i] + 2 * k[1][i] + 2 * k[2][i] + k[3][i]); };
};
const chainItem = (name, note, n, starts, o = {}) => add(PD, name, note, {
  init(s) { s.st.step = chain(n); s.st.q = starts(s); s.st.h = []; s.st.u = 0; },
  draw(g, t, s, dt) {
    const st = s.st, u = t % (o.T || 24); if (u < st.u) { st.q = starts(s); st.h = []; } st.u = u; const K = min(s.w, s.h) * 0.46 / n, X = s.w / 2, Y = s.h * 0.48;
    const N = 4; for (let i = 0; i < N; i++) for (const q of st.q) st.step(q, min(dt, 0.033) / N * (o.v || 1)); const many = st.q.length > 1; let tip = [];
    st.q.forEach((q, i) => { let x = X, y = Y; g.beginPath(); g.moveTo(x, y); const J = []; for (let j = 0; j < n; j++) { x += K * sin(q[j]); y += K * cos(q[j]); g.lineTo(x, y); J.push([x, y]); } const c = many ? s.mix(s.p[0], s.p[1], i / (st.q.length - 1)) : s.c.ink; tip = [x, y]; if (many) { pen(g, s.a(c, 0.55), 1); dot(g, x, y, 1.8, c); } else { st.link = J; } });
    if (!many) { st.h.push(tip); if (st.h.length > 420) st.h.shift(); const L = st.h.length; for (let b = 0; b < 10; b++) { g.beginPath(); for (let i = floor(b * L / 10); i <= min(L - 1, (b + 1) * L / 10); i++) g.lineTo(...st.h[i]); pen(g, s.a(s.p[o.hue || 0], 0.1 + 0.075 * b), 1.2); } poly(g, [[X, Y], ...st.link], s.c.ink, 1.8); st.link.forEach((p, i) => dot(g, ...p, 4.5, i === n - 1 ? s.p[1] : s.c.ink)); }
    dot(g, X, Y, 2.5, s.c.ink);
  },
});
chainItem("Double pendulum with a long trail", "Two rods, no friction: the energy is fixed, but the path of the lower mass never settles.", 2, () => [[2.2, 2.6, 0, 0]]);
chainItem("Fifty double pendulums fan out", "Fifty copies start within a millionth of a radian of each other and move as one, until they do not.", 2, () => Array.from({ length: 50 }, (_, i) => [2.3, 2.5 + i * 2e-8, 0, 0]), { T: 20, v: 1.35 });
chainItem("Triple pendulum", "Three masses give three coupled equations; the mass matrix is solved in every step.", 3, () => [[2, 2.4, 1.2, 0, 0, 0]], { hue: 3 });
chainItem("Whip of eight pendulums", "A chain with eight joints falls from the side and cracks like a whip.", 8, () => [Array.from({ length: 16 }, (_, i) => (i < 8 ? 1.9 : 0))], { hue: 4, T: 18, v: 0.8 });

add(PD, "Flip time map of double pendulums", "Each pixel is one start (θ₁, θ₂) at rest; the shade tells how soon one of the rods flips over.", {
  init(s) { const N = s.w > 400 ? 128 : 88; s.st = { N, i: 0, cv: document.createElement("canvas"), step: chain(2), o: Array.from({ length: N * N / 2 }, (_, i) => i) }; s.st.cv.width = s.st.cv.height = N; s.st.x = s.st.cv.getContext("2d"); s.st.x.fillStyle = s.c.raised; s.st.x.fillRect(0, 0, N, N); for (let i = s.st.o.length - 1; i > 0; i--) { const j = floor(s.rnd() * (i + 1)); [s.st.o[i], s.st.o[j]] = [s.st.o[j], s.st.o[i]]; } },
  draw(g, t, s) {
    const st = s.st, { N } = st, q = new Float64Array(4); let work = 1900;
    while (work > 0 && st.i < st.o.length) {
      const id = st.o[st.i++], a = id % N, b = floor(id / N), A = ((a + 0.5) / N * 2 - 1) * PI, B = ((b + 0.5) / N * 2 - 1) * PI; q[0] = A; q[1] = B; q[2] = q[3] = 0; let k = 0; const lim = 330;
      if (3 - 2 * cos(A) - cos(B) >= 2 - 1e-9) for (; k < lim; k++) { st.step(q, 0.035); work--; if (abs(q[0]) > PI || abs(q[1]) > PI) break; } else k = lim;
      const c = k === lim ? s.c.ink : s.mix(s.mix(s.p[1], s.p[0], min(1, k / 70)), s.c.panel, clamp(log(1 + k / 30) / 2.6)); st.x.fillStyle = c; st.x.fillRect(a, b, 1, 1); st.x.fillRect(N - 1 - a, N - 1 - b, 1, 1);
    }
    const S = min(s.w, s.h - fs(s) * 2) * 0.96; g.imageSmoothingEnabled = false; g.drawImage(st.cv, (s.w - S) / 2, (s.h - fs(s) * 1.8 - S) / 2, S, S); cap(g, s, "θ₁ across, θ₂ down, from −π to π", { c: s.c.faint });
  },
});
add(PD, "Swinging Atwood machine", "The left mass is three times heavier and only moves up and down: at this mass ratio the system is integrable, so the weave of the other one is not chaotic.", {
  init(s) { s.st = { q: [1, 0, PI / 2, 0], h: [] }; },
  draw(g, t, s, dt) {
    const st = s.st, F = ([r, v, a, w]) => [v, (r * w * w + 9.81 * (cos(a) - 3)) / 4, w, (-2 * v * w - 9.81 * sin(a)) / r], n = 12, h = min(dt, 0.033) / n * 0.9, add4 = (a, b, k) => a.map((x, i) => x + k * b[i]);
    for (let i = 0; i < n; i++) { const a = F(st.q), b = F(add4(st.q, a, h / 2)), c = F(add4(st.q, b, h / 2)), d = F(add4(st.q, c, h)); st.q = st.q.map((x, j) => x + h / 6 * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); }
    const K = min(s.w * 0.3, s.h * 0.46), X = s.w * 0.6, Y = s.h * 0.4, L = s.w * 0.22, [r, , a] = st.q, p = [X + K * r * sin(a), Y + K * r * cos(a)]; st.h.push(p); if (st.h.length > 1500) st.h.shift(); poly(g, st.h, s.a(s.p[0], 0.55), 0.9); poly(g, [p, [X, Y], [L, Y], [L, Y + K * (1.35 - r)]], s.c.ink, 1.2); ring(g, X, Y, 3, s.c.ink); ring(g, L, Y, 3, s.c.ink); dot(g, ...p, 4.5, s.p[1]); dot(g, L, Y + K * (1.35 - r), 8, s.c.ink);
  },
});
add(PD, "Spring pendulum", "A mass on a spring that also swings: energy flows between the bounce and the swing in an irregular way.", {
  init(s) { s.st = { q: [1.05, 0.1, 0, 0], h: [] }; },
  draw(g, t, s, dt) {
    const st = s.st, h = min(dt, 0.033) / 8; let [x, y, u, v] = st.q; for (let i = 0; i < 8; i++) { const r = hypot(x, y), f = -40 * (r - 0.75) / r; u += h * f * x; v += h * (f * y + 9.81); x += h * u; y += h * v; } st.q = [x, y, u, v];
    const K = min(s.w, s.h) * 0.42, X = s.w / 2, Y = s.h * 0.24, P = [X + K * x, Y + K * y]; st.h.push(P); if (st.h.length > 700) st.h.shift(); poly(g, st.h, s.a(s.p[3], 0.45), 0.9); const c = [], r = hypot(x, y), nx = -y / r, ny = x / r; for (let i = 0; i <= 60; i++) { const q = i / 60, w = q < 0.08 || q > 0.92 ? 0 : 0.045 * sin(q * 60); c.push([X + K * (x * q + nx * w), Y + K * (y * q + ny * w)]); } poly(g, c, s.c.ink, 1.1); dot(g, X, Y, 2.5, s.c.ink); dot(g, ...P, 6, s.p[1]);
  },
});
add(PD, "Malkus waterwheel", "Water runs into the top cup and leaks from all of them: the wheel turns, stops and reverses like the Lorenz system.", {
  init(s) { s.st = { a: 0.3, w: 0.4, m: new Float32Array(12), h: [] }; },
  draw(g, t, s, dt) {
    const st = s.st, n = 12, k = 6, h = min(dt, 0.033) / k; for (let q = 0; q < k; q++) { let T = 0, I = 0.3; for (let i = 0; i < n; i++) { const a = st.a + TAU * i / n, y = cos(a); if (y > 0.88) st.m[i] += 2.6 * h; st.m[i] -= 0.15 * st.m[i] * h; T += st.m[i] * sin(a) * 9.81 * 0.25; I += st.m[i] * 0.25; } st.w += h * (T - 3 * st.w) / I; st.a += st.w * h; }
    const R = min(s.w * 0.6, s.h * 0.8) * 0.42, X = s.w * 0.4, Y = s.h * 0.52, c = R * 0.17; ring(g, X, Y, R, s.c.ink, 1.3); for (let i = 0; i < n; i++) { const a = st.a + TAU * i / n, x = X + R * sin(a), y = Y - R * cos(a); seg2(g, X, Y, x, y, s.c.line); const f = min(1, st.m[i] / 7.5) * c * 1.5; g.fillStyle = s.c.panel; g.fillRect(x - c, y, 2 * c, c * 1.5); g.fillStyle = s.a(s.p[3], 0.6); g.fillRect(x - c, y + c * 1.5 - f, 2 * c, f); poly(g, [[x - c, y], [x - c, y + c * 1.5], [x + c, y + c * 1.5], [x + c, y]], s.c.ink, 1); } g.fillStyle = s.a(s.p[3], 0.5); g.fillRect(X - 1.5, 0, 3, Y - R); dot(g, X, Y, 3, s.c.ink);
    st.h.push(st.w); if (st.h.length > 260) st.h.shift(); const x0 = s.w * 0.7, W = s.w * 0.27; seg2(g, x0, Y, x0 + W, Y, s.c.line); poly(g, st.h.map((w, i) => [x0 + W * i / 260, Y - clamp(w, -3, 3) * s.h * 0.12]), s.p[1], 1.4); txt(g, s, "speed", x0, s.h - fs(s), { c: s.c.faint });
  },
});
add(PD, "Ball on a shaking table", "The height of each jump is set by the phase of the table: small shaking gives a steady beat, stronger shaking gives chaos.", {
  init(s) { const w = 14, A = 0.045; s.st = { T: Math.acos(0.2177 / (A * w)) / w, v: 2.2, h: [], u: 0, top: 0.35 }; s.st.y = A * sin(w * s.st.T); },
  draw(g, t, s, dt) {
    if (t % 21 < s.st.u) this.init(s); s.st.u = t % 21; const st = s.st, u = (t % 21) / 7, k = floor(u), A = [0.045, 0.06, 0.072][k], w = 14, n = 30, h = min(dt, 0.033) / n * 0.8; for (let i = 0; i < n; i++) { st.T += h; st.v -= 9.81 * h; st.y += st.v * h; const f = A * sin(w * st.T), fv = A * w * cos(w * st.T); if (st.y < f) { st.y = f; if (st.v < fv) st.v = fv + 0.82 * (fv - st.v); } }
    const Y = s.h * 0.8, f = A * sin(w * st.T), X = s.w * 0.17; st.h.push([st.y, f]); if (st.h.length > 260) st.h.shift(); st.top += (max(0.35, ...st.h.map((q) => q[0])) - st.top) * 0.06; const x0 = s.w * 0.34, W = s.w * 0.62, off = 260 - st.h.length, yy = (y) => Y - y / st.top * s.h * 0.68; poly(g, st.h.map((q, i) => [x0 + W * (i + off) / 260, yy(q[1])]), s.c.faint, 1); poly(g, st.h.map((q, i) => [x0 + W * (i + off) / 260, yy(q[0]) - 5]), s.p[0], 1.3); g.fillStyle = s.c.ink; g.fillRect(X - s.w * 0.1, yy(f), s.w * 0.2, 4); dot(g, X, yy(st.y) - 5, 5, s.p[1]); cap(g, s, `peak table acceleration ${(A * w * w / 9.81).toFixed(2)} g`);
  },
});
add(PD, "Pythagorean three-body problem", "Masses 3, 4 and 5 start at rest on a 3-4-5 triangle: after many close passes the lightest one is thrown out.", {
  init(s) {
    const m = [3, 4, 5]; let q = [1, 3, -2, -1, 1, -1], v = [0, 0, 0, 0, 0, 0], T = 0; const P = [], acc = (q) => { const a = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== j) { const x = q[2 * j] - q[2 * i], y = q[2 * j + 1] - q[2 * i + 1], d = x * x + y * y, k = m[j] / (d * sqrt(d)); a[2 * i] += k * x; a[2 * i + 1] += k * y; } return a; };
    const f = (a, b, k) => a.map((x, i) => x + k * b[i]); let nx = 0; for (let c = 0; c < 120000 && T < 66; c++) { let d = 1e9; for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) d = min(d, hypot(q[2 * i] - q[2 * j], q[2 * i + 1] - q[2 * j + 1])); const h = min(0.01, 0.012 * d * sqrt(d)), k1 = acc(q), v2 = f(v, k1, h / 2), k2 = acc(f(q, v, h / 2)), v3 = f(v, k2, h / 2), k3 = acc(f(q, v2, h / 2)), v4 = f(v, k3, h), k4 = acc(f(q, v3, h)); q = q.map((x, i) => x + h / 6 * (v[i] + 2 * v2[i] + 2 * v3[i] + v4[i])); v = v.map((x, i) => x + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])); T += h; if (T >= nx) { P.push(q); nx += 0.03; } } s.st.P = P;
  },
  draw(g, t, s) { const P = s.st.P, n = min(P.length - 1, floor((t % 40) * 60)), k = min(s.w / 9.5, s.h / 8), z = clamp((n - 1950) / 200) * 0.35, K = k * (1 - z), X = s.w / 2, Y = s.h / 2; [0, 1, 2].forEach((i) => { const c = s.p[[1, 0, 2][i]]; for (let b = 0; b < 5; b++) { g.beginPath(); for (let j = max(0, n - 300 + b * 60); j <= max(0, n - 240 + b * 60); j++) g.lineTo(X + P[j][2 * i] * K, Y - P[j][2 * i + 1] * K); pen(g, s.a(c, 0.15 + b * 0.16), 1); } dot(g, X + P[n][2 * i] * K, Y - P[n][2 * i + 1] * K, [3.2, 3.8, 4.4][i], c); }); cap(g, s, `t = ${(n * 0.03).toFixed(1)}`, { c: s.c.faint }); },
});
add(PD, "Duffing oscillator in two wells", "A driven ball in a double well hops between the sides with no fixed rhythm.", {
  init(s) { s.st = { x: 1, v: 0, T: 0, h: [] }; },
  draw(g, t, s, dt) {
    const st = s.st, h = min(dt, 0.033) / 10 * 2.2; for (let i = 0; i < 10; i++) { st.v += h * (-0.3 * st.v + st.x - st.x ** 3 + 0.5 * cos(1.2 * st.T)); st.x += h * st.v; st.T += h; } st.h.push(st.x); if (st.h.length > 300) st.h.shift();
    const F = 0.5 * cos(1.2 * st.T), V = (x) => x ** 4 / 4 - x * x / 2 - F * x, X = (x) => s.w / 2 + x * s.w * 0.25, Y = (y) => s.h * 0.34 - y * s.h * 0.24; g.beginPath(); for (let x = -1.75; x <= 1.75; x += 0.05) g.lineTo(X(x), Y(V(x))); pen(g, s.c.ink, 1.3); dot(g, X(st.x), Y(V(st.x)) - 5, 5, s.p[1]); seg2(g, X(0), s.h * 0.56, X(0), s.h * 0.97, s.c.line); poly(g, st.h.map((x, i) => [X(x), s.h * (0.56 + 0.41 * (st.h.length - 1 - i) / 300)]), s.p[0], 1.2);
  },
});

// ---- sections ---------------------------------------------------------------------------------------

const SB = "Sections, billiards and synchrony";
const kneaded = (name, note, acc, w, box, label, o = {}) => add(SB, name, note, {
  init(s) { const T = TAU / w, n = 160, h = T / n, P = []; let x = 0.5, v = 0.1; for (let k = 0; k < 2700; k++) { for (let i = 0; i < 80; i++) { const H = T / 80, t0 = i * H, a = acc(x, v, t0), b = acc(x + v * H / 2, v + a * H / 2, t0 + H / 2), c = acc(x + (v + a * H / 2) * H / 2, v + b * H / 2, t0 + H / 2), d = acc(x + (v + b * H / 2) * H, v + c * H, t0 + H), nx = x + H * (v + H * (a + b + c) / 6); v += H / 6 * (a + 2 * b + 2 * c + d); x = nx; } if (o.wrap) x = ((x + PI) % TAU + TAU) % TAU - PI; if (k > 100) P.push([x, v]); } s.st = { P, h, n, i: 0 }; },
  draw(g, t, s) {
    const st = s.st, vw = view(s, ...box, { eq: false }), { h } = st; const t0 = st.i * h; for (const p of st.P) { let [x, v] = p; const a = acc(x, v, t0), xm = x + v * h / 2, vm = v + a * h / 2, b = acc(xm, vm, t0 + h / 2); x += vm * h; v += b * h; p[0] = x; p[1] = v; } st.i = (st.i + 1) % st.n;
    g.fillStyle = s.a(s.p[o.hue || 0], 0.75); for (const p of st.P) { let x = p[0]; if (o.wrap) { if (x > PI) p[0] = x -= TAU; else if (x < -PI) p[0] = x += TAU; } g.fillRect(vw.X(x), vw.Y(p[1]), 1.1, 1.1); } const r = fs(s) * 0.8, X = s.w - r * 2, Y = r * 2; ring(g, X, Y, r, s.c.line); const f = TAU * st.i / st.n - PI / 2; seg2(g, X, Y, X + r * cos(f), Y + r * sin(f), s.p[1], 1.4); cap(g, s, label, { c: s.c.faint });
  },
});
kneaded("Duffing attractor over one period", "2600 states move together: the drive stretches and folds the set, and after one period it lies on itself again.", (x, v, t) => -0.3 * v + x - x * x * x + 0.5 * cos(1.2 * t), 1.2, [-1.65, 1.65, -1.25, 1.25], "ẍ + 0.3ẋ − x + x³ = 0.5 cos 1.2t");
kneaded("Ueda's broken egg", "The Japanese attractor, seen by Ueda in 1961 on an analog computer, turned through all phases of the drive.", (x, v, t) => -0.05 * v - x * x * x + 7.5 * cos(t), 1, [-3.7, 3.7, -9, 9], "ẍ + 0.05ẋ + x³ = 7.5 cos t", { hue: 1 });
kneaded("Driven pendulum attractor", "A pendulum with friction and a periodic push, drawn as angle against speed on a cylinder.", (x, v, t) => -0.5 * v - sin(x) + 1.15 * cos(2 * t / 3), 2 / 3, [-PI, PI, -2.7, 2.9], "θ'' + θ'/2 + sin θ = 1.15 cos(2t/3)", { hue: 3, wrap: 1 });

add(SB, "Lorenz peaks make a map", "Plot each maximum of z against the next one: the flow hides a map that looks like a sharp tent.", {
  init(s) { const f = (x, y, z) => [10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z]; let p = [1, 1, 20], a = 20, up = false; const Z = [], M = []; for (let i = 0; i < 42000; i++) { p = rk4(f, p, 0.01); if (i < 1000) { a = p[2]; continue; } if (i < 9000) Z.push(p[2]); const w = p[2] > a; if (up && !w) M.push([i - 1001, a]); up = w; a = p[2]; } s.st = { Z, M }; },
  draw(g, t, s) { const { Z, M } = s.st, land = s.w > s.h * 0.9, A = land ? { ...s, w: s.w * 0.5 } : { ...s, h: s.h * 0.45 }, n = 330, u = floor((t * 60) % 7600), v = view(A, 0, n, 3, 48, { eq: false }); g.beginPath(); for (let i = 0; i < n; i++) g.lineTo(v.X(i), v.Y(Z[i + u])); pen(g, s.c.ink, 1.2); for (const [i, z] of M) if (i >= u && i < u + n) { dot(g, v.X(i - u), v.Y(z), 2.8, s.p[1]); } g.translate(land ? s.w * 0.5 : 0, land ? 0 : s.h * 0.43); const w = view(land ? A : { ...s, h: s.h * 0.57 }, 28, 48, 28, 48); g.strokeStyle = s.c.line; g.strokeRect(w.X(28), w.Y(48), w.k * 20, w.k * 20); seg2(g, w.X(28), w.Y(28), w.X(48), w.Y(48), s.c.line); const m = min(M.length - 1, floor(12 + (t % 15) ** 2 * 5)); g.fillStyle = s.p[0]; for (let i = 0; i < m; i++) g.fillRect(w.X(M[i][1]) - 0.9, w.Y(M[i + 1][1]) - 0.9, 1.8, 1.8); txt(g, s, "zₙ₊₁ over zₙ", w.X(38), w.Y(28) + fs(s) * 1.4, { al: "center", max: s.w * 0.45, c: s.c.faint }); },
});
add(SB, "Rössler return map", "Cut the band with a half plane: the next crossing radius is a function of this one, with a single hump.", {
  init(s) { const f = (x, y, z) => [-y - z, x + 0.2 * y, 0.2 + z * (x - 5.7)]; let p = [1, 1, 0]; for (let i = 0; i < 3000; i++) p = rk4(f, p, 0.02); const P = [], R = []; for (let i = 0; i < 90000; i++) { const q = rk4(f, p, 0.02); if (i < 9000) P.push([q[0], q[1]]); if (p[1] < 0 && q[1] >= 0 && q[0] < 0) R.push([i, -(p[0] + (q[0] - p[0]) * -p[1] / (q[1] - p[1]))]); if (p[1] > 0 && q[1] <= 0 && q[0] < 0) R.push([i, -(p[0] + (q[0] - p[0]) * p[1] / (p[1] - q[1]))]); p = q; } s.st = { P, R }; },
  draw(g, t, s) { const { P, R } = s.st, land = s.w > s.h * 0.9, A = land ? { ...s, w: s.w * 0.5 } : { ...s, h: s.h * 0.48 }, v = view(A, -10, 12.5, -11.5, 9), n = 900 + floor((t * 110) % 8000); g.beginPath(); for (let i = max(0, n - 1500); i < n; i += 3) g.lineTo(v.X(P[i][0]), v.Y(P[i][1])); pen(g, s.a(s.c.ink, 0.45), 0.8); dot(g, v.X(P[n - 1][0]), v.Y(P[n - 1][1]), 3, s.p[1]); seg2(g, v.X(0), v.Y(0), v.X(-10), v.Y(0), s.p[0], 2); g.translate(land ? s.w * 0.5 : 0, land ? 0 : s.h * 0.46); const w = view(land ? A : { ...s, h: s.h * 0.54 }, 2, 9.5, 2, 9.5); g.strokeStyle = s.c.line; g.strokeRect(w.X(2), w.Y(9.5), w.k * 7.5, w.k * 7.5); seg2(g, w.X(2), w.Y(2), w.X(9.5), w.Y(9.5), s.c.line); g.fillStyle = s.p[0]; const m = min(R.length - 1, 5 + floor((t % 16) ** 2 * 2)); for (let i = 0; i < m; i++) g.fillRect(w.X(R[i][1]) - 1, w.Y(R[i + 1][1]) - 1, 2, 2); txt(g, s, "rₙ₊₁ over rₙ", w.X(5.75), w.Y(2) + fs(s) * 1.4, { al: "center", max: s.w * 0.45, c: s.c.faint }); },
});
add(SB, "Hénon-Heiles section by energy", "A star in a model galaxy: at E = 1/12 the section shows smooth curves, at 1/8 islands, at 1/6 mostly chaos.", {
  keep: true, init(s) { s.st = { k: -1 }; },
  draw(g, t, s) {
    const st = s.st, T = 14, k = floor(t / T) % 3, E = [1 / 12, 1 / 8, 1 / 6 - 1e-4][k], u = t % T, v = view(s, -0.5, 1.02, -0.62, 0.62); if (k !== st.k) { g.clearRect(0, 0, s.w, s.h); st.k = k; cap(g, s, `E = 1/${[12, 8, 6][k]},  p over y at x = 0`, { c: s.c.faint }); st.o = []; for (let i = 0; i < 22; i++) for (let j = 0; j < 60; j++) { const y = s.rnd() * 1.4 - 0.45, p = i % 3 ? (s.rnd() - 0.5) * 1.1 : 0, q = 2 * E - p * p - y * y + 2 * y * y * y / 3; if (q > 0 && y < 0.99) { st.o.push([0, y, sqrt(q), p]); break; } } }
    if (u > T - 0.8) return wipe(g, s, 0.1); const h = 0.06;
    st.o.forEach((q, i) => { g.fillStyle = s.a(s.p[i % 6], 0.9); for (let n = 0; n < 46; n++) { let [x, y, a, b] = q; const x0 = x, y0 = y, b0 = b; a += h / 2 * (-x - 2 * x * y); b += h / 2 * (-y - x * x + y * y); x += h * a; y += h * b; a += h / 2 * (-x - 2 * x * y); b += h / 2 * (-y - x * x + y * y); q[0] = x; q[1] = y; q[2] = a; q[3] = b; if (x0 < 0 && x >= 0) { const f = -x0 / (x - x0); g.fillRect(v.X(lerp(y0, y, f)), v.Y(lerp(b0, b, f)), 1.3, 1.3); } } });
  },
});
add(SB, "Attractor from one signal", "Takens's idea: plot x(t), x(t − τ), x(t − 2τ) from a single recorded signal, and a copy of the Lorenz butterfly comes back.", {
  init(s) { const f = (x, y, z) => [10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z]; let p = [1, 1, 20]; const X = []; for (let i = 0; i < 9000; i++) { p = rk4(f, p, 0.01); if (i > 1000) X.push(p[0]); } s.st.X = X; },
  draw(g, t, s) { const X = s.st.X, d = 11, u = 900 + floor((t * 70) % 6800), k = min(s.w / 56, (s.h * 0.68) / 42), o = [0, 0, 0], pr = cam(0.5 + 0.35 * sin(t * 0.2), 0.3, k, s.w / 2, s.h * 0.37), H = s.h * 0.17, y0 = s.h * 0.88; for (let b = 0; b < 8; b++) { g.beginPath(); for (let i = u - 880 + b * 110; i <= u - 770 + b * 110; i++) { if (i < 2 * d) continue; pr(X[i], X[i - d], X[i - 2 * d] * 0.9, o); g.lineTo(o[0], o[1]); } pen(g, s.a(s.p[0], 0.12 + b * 0.11), 1); } dot(g, o[0], o[1], 3, s.p[1]); const W = s.w * 0.9, x0 = s.w * 0.05, n = 420; g.beginPath(); for (let i = 0; i < n; i += 2) g.lineTo(x0 + W * i / n, y0 - X[u - n + 1 + i] / 20 * H * 0.6); pen(g, s.c.ink, 1.1); [0, d, 2 * d].forEach((e, i) => { const j = n - 1 - e * 1.7 | 0; dot(g, x0 + W * j / n, y0 - X[u - e] / 20 * H * 0.6, 2.4, s.p[[1, 2, 4][i]]); }); },
});
add(SB, "Recurrence plot", "A dot at (i, j) means that the orbit at time i is close to where it was at time j; short diagonals are the sign of chaos.", {
  init(s) { const N = 170, sig = [(() => { const a = []; for (let i = 0; i < N; i++) a.push([sin(i * 0.21), cos(i * 0.21)]); return a; })(), (() => { const f = (x, y, z) => [10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z]; let p = [1, 1, 20]; const a = []; for (let i = 0; i < 400 + N * 9; i++) { p = rk4(f, p, 0.01); if (i >= 400 && i % 9 === 0) a.push(p.map((x) => x / 20)); } return a; })(), Array.from({ length: N }, () => [s.rnd() * 2.4, s.rnd() * 2.4])]; s.st.I = sig.map((a, k) => { const cv = document.createElement("canvas"); cv.width = cv.height = N; const x = cv.getContext("2d"); x.fillStyle = s.p[[3, 0, 1][k]]; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { let d = 0; for (let q = 0; q < a[i].length; q++) d += (a[i][q] - a[j][q]) ** 2; if (d < 0.07) x.fillRect(i, N - 1 - j, 1, 1); } return cv; }); s.st.N = N; },
  draw(g, t, s) { const k = floor(t / 6) % 3, N = s.st.N, S = min(s.w, s.h - fs(s) * 2) * 0.95, f = max(0.15, ease((t % 6) / 3.6)), x0 = (s.w - S) / 2, y0 = (s.h - fs(s) * 1.8 - S) / 2; g.imageSmoothingEnabled = false; g.drawImage(s.st.I[k], 0, N * (1 - f), N * f, N * f, x0, y0 + S * (1 - f), S * f, S * f); g.strokeStyle = s.c.line; g.strokeRect(x0, y0, S, S); cap(g, s, ["periodic signal", "Lorenz system", "random noise"][k]); },
});

// Billiards: exact hits on segments and arcs.
const hit = (W, x, y, dx, dy) => { let b = 1e9, w = null; for (const e of W) { if (e.length === 4) { const [a, c, u, v] = e, ex = u - a, ey = v - c, D = dx * ey - dy * ex; if (abs(D) < 1e-12) continue; const q = ((a - x) * ey - (c - y) * ex) / D, r = ((a - x) * dy - (c - y) * dx) / D; if (q > 1e-7 && q < b && r >= -1e-9 && r <= 1 + 1e-9) { b = q; const l = hypot(ex, ey); w = [-ey / l, ex / l]; } } else { const [cx0, cy0, R, a0, a1] = e, ox = x - cx0, oy = y - cy0, h = ox * dx + oy * dy, D = h * h - (ox * ox + oy * oy - R * R); if (D <= 0) continue; for (const q of [-h - sqrt(D), -h + sqrt(D)]) if (q > 1e-7 && q < b) { const px = ox + dx * q, py = oy + dy * q; let a = atan2(py, px); while (a < a0 - 1e-9) a += TAU; if (a <= a1 + 1e-9) { b = q; w = [px / R, py / R]; } } } } return [b, w]; };
const billiard = (name, note, walls, box, rays, o = {}) => add(SB, name, note, {
  init(s) { s.st = { r: rays(s).map(([x, y, a]) => ({ x, y, dx: cos(a), dy: sin(a), P: [[x, y]] })), u: 0 }; },
  draw(g, t, s, dt) {
    const st = s.st, T = o.T || 20, u = t % T; if (u < st.u) this.init(s); s.st.u = u; const v = view(s, ...box, { b: 0, m: min(s.w, s.h) * 0.07 }), sp = (o.v || 1.5) * min(dt, 0.034);
    s.st.r.forEach((r, i) => { let L = sp * (1 + u * (o.acc || 0)); for (let k = 0; k < 40 && L > 0; k++) { const [d, w] = hit(walls, r.x, r.y, r.dx, r.dy); if (!w || d > L) { r.x += r.dx * L; r.y += r.dy * L; break; } r.x += r.dx * d; r.y += r.dy * d; L -= d; const q = 2 * (r.dx * w[0] + r.dy * w[1]); r.dx -= q * w[0]; r.dy -= q * w[1]; const l = hypot(r.dx, r.dy); r.dx /= l; r.dy /= l; r.P.push([r.x, r.y]); if (r.P.length > (o.keep || 60)) r.P.shift(); } const c = s.p[(i + (o.hue || 0)) % 6]; poly(g, [...r.P, [r.x, r.y]].map(([x, y]) => [v.X(x), v.Y(y)]), s.a(o.many ? s.mix(s.p[0], s.p[1], i / s.st.r.length) : c, o.al || 0.55), o.lw || 0.9); });
    for (const r of s.st.r) dot(g, v.X(r.x), v.Y(r.y), o.many ? 1.8 : 3, s.c.ink);
    for (const e of walls) { if (e.length === 4) seg2(g, v.X(e[0]), v.Y(e[1]), v.X(e[2]), v.Y(e[3]), s.c.ink, 1.6); else { g.beginPath(); g.arc(v.X(e[0]), v.Y(e[1]), e[2] * v.k, -e[4], -e[3]); if (e[5]) { g.fillStyle = s.c.raised; g.fill(); } pen(g, s.c.ink, 1.6); } }
  },
});
const STAD = [[-0.7, 1, 0.7, 1], [0.7, -1, -0.7, -1], [0.7, 0, 1, -PI / 2, PI / 2], [-0.7, 0, 1, PI / 2, 1.5 * PI]];
billiard("Stadium billiard", "Bunimovich proved that straight walls between two half circles are enough to make almost every path fill the table evenly.", STAD, [-1.7, 1.7, -1, 1], () => [[0.1, 0.2, 0.7]], { v: 2.4, keep: 90, acc: 0.25 });
billiard("Forty rays in the stadium", "Forty rays start in almost the same direction; the round ends focus them, then spread them over the table.", STAD, [-1.7, 1.7, -1, 1], () => Array.from({ length: 40 }, (_, i) => [-0.4, -0.3, 0.62 + i * 1.2e-3]), { v: 2.4, keep: 1, many: 1, al: 0.35, T: 15 });
billiard("Sinai billiard", "A round post in a square table: every hit on it spreads nearby paths, and the motion is ergodic.", [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1], [0, 0, 0.42, -PI, PI, 1]], [-1, 1, -1, 1], () => [[-0.8, -0.55, 0.46]], { v: 2, keep: 60, hue: 1, acc: 0.2 });
billiard("Circle billiard rosette", "In a circle the angle of impact never changes, so all chords touch one inner circle, the caustic.", [[0, 0, 1, -PI, PI]], [-1, 1, -1, 1], () => [[0.62, 0, PI / 2]], { v: 2.2, keep: 170, hue: 3, acc: 0.6 });
billiard("Mushroom billiard", "One table with both kinds of motion: some paths stay in the cap on a regular rosette, others visit the stem and are chaotic.", [[0, 0, 1, 0, PI], [-1, 0, -0.36, 0], [0.36, 0, 1, 0], [-0.36, 0, -0.36, -0.9], [0.36, -0.9, 0.36, 0], [-0.36, -0.9, 0.36, -0.9]], [-1.05, 1.05, -0.92, 1], () => [[0.72, 0.2, PI / 2 + 0.1], [0.1, -0.5, 1.1]], { v: 1.9, keep: 50, acc: 0.15 });
add(SB, "Elliptic billiard caustics", "Paths that miss the segment between the foci touch a smaller confocal ellipse; paths that cross it touch a hyperbola.", {
  draw(g, t, s) {
    const a = 1.5, b = 1, c = sqrt(a * a - b * b), T = 10, k = floor(t / T) % 2, u = t % T, v = view(s, -1.55, 1.55, -1.05, 1.05); let x = k ? 0.35 : 1.32, y = 0, d = [cos(k ? 1.2 : 1.62), sin(k ? 1.2 : 1.62)]; const n = 3 + ease(u / 8) * 110, P = [[x, y]];
    for (let i = 0; i < n; i++) { const A = d[0] ** 2 / a ** 2 + d[1] ** 2 / b ** 2, B = x * d[0] / a ** 2 + y * d[1] / b ** 2, C = x * x / a ** 2 + y * y / b ** 2 - 1, q = (-B + sqrt(max(0, B * B - A * C))) / A; x += d[0] * q; y += d[1] * q; let N = [x / a ** 2, y / b ** 2]; const l = hypot(...N); N = N.map((z) => z / l); const e = 2 * (d[0] * N[0] + d[1] * N[1]); d = [d[0] - e * N[0], d[1] - e * N[1]]; P.push([x, y]); }
    poly(g, P.map(([x, y]) => [v.X(x), v.Y(y)]), s.a(s.p[k ? 1 : 0], 0.5), 0.8); g.beginPath(); g.ellipse(v.X(0), v.Y(0), a * v.k, b * v.k, 0, 0, TAU); pen(g, s.c.ink, 1.6); for (const e of [-c, c]) dot(g, v.X(e), v.Y(0), 3, s.c.ink); cap(g, s, k ? "between the foci: hyperbola" : "around the foci: ellipse", { c: s.c.faint });
  },
});
add(SB, "Oval billiard phase portrait", "Each bounce becomes one dot (place, angle): islands are stable paths, and the gray sea between them is chaos.", {
  keep: true,
  init(s) { s.st = { o: Array.from({ length: 34 }, (_, i) => ({ h: i % 2 ? PI / 2 : s.rnd() * TAU, p: -0.96 + 1.92 * (i + 0.5) / 34 })), u: 1e9 }; },
  draw(g, t, s) {
    // Boundary r(h) = 1 + e cos 2h; the next hit is found by bisection on the outside test.
    const e = 0.09, st = s.st, u = t % 17, v = view(s, 0, TAU, -1, 1, { eq: false }); if (u < st.u) { g.clearRect(0, 0, s.w, s.h); this.init(s); cap(g, s, "r = 1 + 0.09 cos 2θ", { c: s.c.faint }); } s.st.u = u; if (u > 16) return wipe(g, s, 0.08); if (u > 13) return;
    const R = (h) => 1 + e * cos(2 * h), tn = (h) => { const r = R(h), q = -2 * e * sin(2 * h), x = q * cos(h) - r * sin(h), y = q * sin(h) + r * cos(h), l = hypot(x, y); return [x / l, y / l]; };
    s.st.o.forEach((o, i) => { g.fillStyle = s.a(s.p[i % 6], 0.7); for (let k = 0; k < 5; k++) { const T = tn(o.h), N = [-T[1], T[0]], c = sqrt(max(0, 1 - o.p * o.p)), d = [T[0] * o.p + N[0] * c, T[1] * o.p + N[1] * c], x = R(o.h) * cos(o.h), y = R(o.h) * sin(o.h); let a = 0.02, b = 2.4; const out = (q) => { const X = x + d[0] * q, Y = y + d[1] * q; return hypot(X, Y) > R(atan2(Y, X)); }; while (!out(a) && a < 2.4) a += 0.12; b = a; a = max(1e-4, a - 0.12); for (let z = 0; z < 26; z++) { const m = (a + b) / 2; if (out(m)) b = m; else a = m; } const h = wrap(atan2(y + d[1] * a, x + d[0] * a)), T2 = tn(h); o.h = h; o.p = clamp(d[0] * T2[0] + d[1] * T2[1], -0.9999, 0.9999); g.fillRect(v.X(h), v.Y(o.p), 1.2, 1.2); } });
  },
});
add(SB, "Lorentz gas", "A point particle runs through a lattice of fixed disks: a deterministic path that spreads like a random walk.", {
  init(s) { s.st = { r: [0, 1, 2].map((i) => ({ x: 0.5, y: 0.35, dx: cos(0.7 + i * 0.001), dy: sin(0.7 + i * 0.001), P: [[0.5, 0.35]] })), u: 0 }; },
  draw(g, t, s, dt) {
    const u = t % 18; if (u < s.st.u) this.init(s); s.st.u = u; const R = 0.451, K = min(s.w, s.h) / 9, X = s.w / 2 - 0.5 * K, Y = s.h / 2 - 0.5 * K; g.beginPath(); for (let i = -ceil(s.w / K / 2) - 1; i < s.w / K / 2 + 1; i++) for (let j = -7; j < 8; j++) { const x = X + (i + (((j % 2) + 2) % 2) * 0.5) * K, y = Y + j * K * 0.9; g.moveTo(x + R * K, y); g.arc(x, y, R * K, 0, TAU); } g.fillStyle = s.c.raised; g.fill();
    s.st.r.forEach((r, i) => { let L = min(dt, 0.034) * 3.4; for (let k = 0; k < 12 && L > 0; k++) { let b = 1e9, c = null; const j0 = round(r.y / 0.9); for (let j = j0 - 2; j <= j0 + 2; j++) { const e = (((j % 2) + 2) % 2) * 0.5, i0 = round(r.x - e); for (let q = i0 - 2; q <= i0 + 2; q++) { const ox = r.x - q - e, oy = r.y - j * 0.9, h = ox * r.dx + oy * r.dy, D = h * h - (ox * ox + oy * oy - R * R); if (D > 0) { const z = -h - sqrt(D); if (z > 1e-6 && z < b) { b = z; c = [q + e, j * 0.9]; } } } } if (!c || b > L) { r.x += r.dx * L; r.y += r.dy * L; break; } r.x += r.dx * b; r.y += r.dy * b; L -= b; const nx = (r.x - c[0]) / R, ny = (r.y - c[1]) / R, z = 2 * (r.dx * nx + r.dy * ny); r.dx -= z * nx; r.dy -= z * ny; r.P.push([r.x, r.y]); } poly(g, [...r.P, [r.x, r.y]].map(([x, y]) => [X + x * K, Y + y * K]), s.a(s.p[i], 0.8), 1.2); dot(g, X + r.x * K, Y + r.y * K, 3, s.p[i]); });
  },
});

// ---- synchrony --------------------------------------------------------------------------------------

add(SB, "Kuramoto oscillators lock together", "Sixty clocks with different speeds feel each other through the mean field; above a critical coupling they gather.", {
  init(s) { const n = 60; s.st = { th: Array.from({ length: n }, () => s.rnd() * TAU), w: Array.from({ length: n }, (_, i) => 0.5 * tan(PI * ((i + 0.5) / n - 0.5) * 0.93)), h: [] }; },
  draw(g, t, s, dt) {
    const st = s.st, K = 2.2 * (0.5 - 0.5 * cos(t * 0.3)), n = 60, h = min(dt, 0.033) * 2; let x = 0, y = 0; for (const a of st.th) { x += cos(a) / n; y += sin(a) / n; } const r = hypot(x, y), p = atan2(y, x); st.th = st.th.map((a, i) => a + h * (st.w[i] + K * r * sin(p - a))); st.h.push(r); if (st.h.length > 240) st.h.shift();
    const R = min(s.w * 0.5, s.h - fs(s) * 2) * 0.42, X = s.w * 0.3, Y = (s.h - fs(s) * 1.5) / 2; ring(g, X, Y, R, s.c.line, 1.2); st.th.forEach((a, i) => dot(g, X + R * cos(a), Y - R * sin(a), 3, s.a(s.mix(s.p[3], s.p[1], i / n), 0.8))); seg2(g, X, Y, X + R * x, Y - R * y, s.c.ink, 1.8); dot(g, X + R * x, Y - R * y, 3, s.c.ink); const x0 = s.w * 0.6, W = s.w * 0.35, y1 = Y + R; seg2(g, x0, y1, x0 + W, y1, s.c.line); seg2(g, x0, y1 - 2 * R, x0 + W, y1 - 2 * R, s.c.line); poly(g, st.h.map((q, i) => [x0 + W * i / 240, y1 - 2 * R * q]), s.p[0], 1.5); txt(g, s, `K = ${K.toFixed(2)}`, X, s.h - fs(s) * 0.7, { al: "center" }); txt(g, s, "order r", x0 + W / 2, s.h - fs(s) * 0.7, { al: "center", c: s.c.faint });
  },
});
add(SB, "Kuramoto phase transition", "For speeds with a Lorentz distribution the order is √(1 − Kc/K); 800 simulated oscillators follow the curve.", {
  init(s) { const n = 800; s.st = { th: Float32Array.from({ length: n }, () => s.rnd() * TAU), w: Float32Array.from({ length: n }, (_, i) => 0.5 * tan(PI * ((i + 0.5) / n - 0.5))), P: [], k: 0, i: 0, m: 0 }; },
  draw(g, t, s) {
    const st = s.st, n = 800, N = 26; if (st.k < N) { const K = 0.15 + 2.85 * st.k / (N - 1); for (let q = 0; q < 6; q++) { let x = 0, y = 0; for (let i = 0; i < n; i++) { x += cos(st.th[i]); y += sin(st.th[i]); } const r = hypot(x, y) / n, p = atan2(y, x); for (let i = 0; i < n; i++) st.th[i] = (st.th[i] + 0.08 * (clamp(st.w[i], -20, 20) + K * r * sin(p - st.th[i]))) % TAU; st.i++; if (st.i > 60) st.m += r; } if (st.i >= 120) { st.P.push([K, st.m / (st.i - 60)]); st.k++; st.i = 0; st.m = 0; } } else if (++st.i > 300) this.init(s);
    const v = view(s, 0, 3, 0, 1, { eq: false }); seg2(g, v.X(0), v.Y(0), v.X(3), v.Y(0), s.c.line); seg2(g, v.X(0), v.Y(0), v.X(0), v.Y(1), s.c.line); g.beginPath(); g.moveTo(v.X(0), v.Y(0)); for (let i = 0; i <= 100; i++) { const K = 1 + i / 50; g.lineTo(v.X(K), v.Y(sqrt(1 - 1 / K))); } pen(g, s.a(s.p[0], 0.6), 1.6); for (const [K, r] of s.st.P) dot(g, v.X(K), v.Y(r), 2.8, s.p[1]); cap(g, s, "order r over coupling K,  Kc = 1", { c: s.c.faint });
  },
});
add(SB, "Two Lorenz systems in step", "The second system gets only x from the first one; its own y and z forget their start and lock on.", {
  init(s) { s.st = { p: [1, 1, 20], q: [0, -15, 40], A: [], B: [], u: 0 }; },
  draw(g, t, s) {
    const st = s.st, u = t % 13; if (u < st.u) { st.q = [0, st.p[1] - 24, st.p[2] + 18]; st.A = []; st.B = []; } st.u = u;
    for (let i = 0; i < 2; i++) { const h = 0.004, x = st.p[0], [, b, c] = st.q; st.p = rk4((x, y, z) => [10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z], st.p, h); st.q = rk4((_, y, z) => [0, x * (28 - z) - y, x * y - 8 / 3 * z], [0, b, c], h); } st.A.push([st.p[1], st.p[2]]); st.B.push([st.q[1], st.q[2]]); if (st.A.length > 420) { st.A.shift(); st.B.shift(); }
    const v = view(s, -29, 29, 0, 52, { b: fs(s) * 2 }), D = (P, c, w) => { poly(g, P.map(([a, b]) => [v.X(a), v.Y(b)]), s.a(c, 0.5), w); dot(g, v.X(P[P.length - 1][0]), v.Y(P[P.length - 1][1]), 3.6, c); }; D(st.A, s.p[0], 2.2); D(st.B, s.p[1], 1); cap(g, s, `distance ${hypot(st.p[1] - st.q[1], st.p[2] - st.q[2]).toPrecision(2)}`.replace(/e-(\d+)/, " × 10^−$1"));
  },
});
add(SB, "Pulse-coupled fireflies", "Each cell charges and flashes; a flash pushes all others a little closer to theirs, and in the end they flash as one.", {
  init(s) { const n = 11, m = max(6, round(n * s.h / s.w)); s.st = { n, m, ph: Array.from({ length: n * m }, () => s.rnd()), f: new Float32Array(n * m), u: 0 }; },
  draw(g, t, s, dt) {
    const st = s.st, u = t % 24; if (u < st.u) this.init(s); s.st.u = u; const { n, m, ph, f } = s.st, U = (p) => log(1 + (exp(3) - 1) * p) / 3, V = (x) => (exp(3 * x) - 1) / (exp(3) - 1), N = n * m; for (let i = 0; i < N; i++) { ph[i] += min(dt, 0.033) * 0.8; f[i] *= 0.9; }
    // One flash can set off others in the same instant (absorption).
    let go = true; const done = new Set(); while (go) { go = false; let k = 0; for (let i = 0; i < N; i++) if (ph[i] >= 1 && !done.has(i)) { done.add(i); k++; f[i] = 1; } if (k) { go = true; for (let i = 0; i < N; i++) if (!done.has(i)) ph[i] = min(1, V(min(1, U(min(1, ph[i])) + 0.001 * k))); } } for (const i of done) ph[i] = 0;
    const W = s.w / n, H = s.h / m; for (let i = 0; i < N; i++) { const x = ((i % n) + 0.5) * W, y = (floor(i / n) + 0.5) * H, r = min(W, H) * 0.28; dot(g, x, y, r * (0.3 + 0.35 * ph[i] + 0.6 * f[i]), s.mix(s.c.line, s.p[2], f[i] * 1.2)); }
  },
});
add(SB, "Coupled map lattice", "A row of logistic maps that leak into their neighbors: space runs across, time runs down, order and turbulence mix.", {
  keep: true, init(s) { s.st = { x: null, e: 0 }; },
  draw(g, t, s) {
    const c = max(2, s.w / 200), n = floor(s.w / c) + 1, st = s.st, E = [0.1, 0.2, 0.3, 0.4][floor(t / 9) % 4], a = [1.44, 1.75, 1.8, 1.9][floor(t / 9) % 4]; if (!st.x) st.x = Float64Array.from({ length: n }, () => s.rnd() * 2 - 1); const f = (x) => 1 - a * x * x; for (let k = 0; k < 2; k++) { const y = st.x, z = new Float64Array(n); for (let i = 0; i < n; i++) z[i] = (1 - E) * f(y[i]) + E / 2 * (f(y[(i + 1) % n]) + f(y[(i + n - 1) % n])); st.x = z; }
    g.drawImage(g.canvas, 0, 0, g.canvas.width, g.canvas.height, 0, -c, s.w, s.h); g.clearRect(0, s.h - c, s.w, c); for (let i = 0; i < n; i++) { const v = (st.x[i] + 1) / 2; g.fillStyle = v < 0.5 ? s.mix(s.p[0], s.c.panel, v * 2) : s.mix(s.c.panel, s.p[1], v * 2 - 1); g.fillRect(i * c, s.h - c, c + 0.5, c + 0.5); }
  },
});
add(SB, "Chimera state on a ring", "Identical oscillators with identical coupling split in two: one part moves in step, the rest never does.", {
  init(s) { const n = 220; s.st = { n, th: Float64Array.from({ length: n }, (_, i) => { const x = (i / n * 2 - 1) * PI; return 6 * (s.rnd() - 0.5) * exp(-0.76 * x * x); }) }; const st = s.st; st.step = () => { const { th } = st, B = PI / 2 - 0.18; let C = 0, S = 0, cc = 0, cs = 0, sc = 0, ss = 0; for (let i = 0; i < n; i++) { const x = (i / n * 2 - 1) * PI, c = cos(th[i]), q = sin(th[i]), a = cos(x), b = sin(x); C += c; S += q; cc += c * a; cs += c * b; sc += q * a; ss += q * b; } for (let i = 0; i < n; i++) { const x = (i / n * 2 - 1) * PI, a = cos(x), b = sin(x), u = (C + 0.995 * (cc * a + cs * b)) / n, v = (S + 0.995 * (sc * a + ss * b)) / n; th[i] -= 0.05 * (sin(th[i] + B) * u - cos(th[i] + B) * v); } }; for (let i = 0; i < 1500; i++) st.step(); },
  draw(g, t, s) { const { n, th, step } = s.st; for (let i = 0; i < 4; i++) step(); const v = view(s, 0, n, -PI, PI, { eq: false }); let a = 0, b = 0; for (let i = 0; i < n; i++) { a += cos(th[i]); b += sin(th[i]); } const m = atan2(b, a); for (const y of [-PI, PI]) seg2(g, v.X(0), v.Y(y), v.X(n), v.Y(y), s.c.line); for (let i = 0; i < n; i++) { const p = ((th[i] - m + PI) % TAU + TAU) % TAU - PI, w = [th[(i + 1) % n], th[(i + n - 1) % n], th[(i + 2) % n]].every((q) => cos(q - th[i]) > 0.985); dot(g, v.X(i), v.Y(p), 1.9, w ? s.p[0] : s.p[1]); } cap(g, s, "phase over position", { c: s.c.faint }); },
});
add(SB, "Kuramoto-Sivashinsky spacetime", "A flame front equation with chaos in space and time: cells split and merge as time runs up the page.", {
  keep: true, init(s) { const n = 128, L = 70; s.st = { n, u: Float64Array.from({ length: n }, (_, i) => cos(TAU * i / n * 3) + 0.3 * s.rnd()), C: [], S: [], k: [] }; for (let m = 0; m < 43; m++) { s.st.k.push(TAU * m / L); s.st.C.push(Float64Array.from({ length: n }, (_, i) => cos(TAU * m * i / n))); s.st.S.push(Float64Array.from({ length: n }, (_, i) => sin(TAU * m * i / n))); } s.st.a = new Float64Array(43); s.st.b = new Float64Array(43); s.st.first = true; },
  draw(g, t, s) {
    const st = s.st, { n, u, C, S, k, a, b } = st, h = 0.1, step = () => { // u_t = −(u²/2)_x − u_xx − u_xxxx, spectral, linear part implicit
      const w = u.map((x) => x * x / 2); for (let m = 1; m < 43; m++) { let ua = 0, ub = 0, wa = 0, wb = 0; const c = C[m], q = S[m]; for (let i = 0; i < n; i++) { ua += u[i] * c[i]; ub += u[i] * q[i]; wa += w[i] * c[i]; wb += w[i] * q[i]; } const d = 1 - h * (k[m] ** 2 - k[m] ** 4), f = 2 / n / d; a[m] = f * (ua - h * k[m] * wb); b[m] = f * (ub + h * k[m] * wa); } u.fill(0); for (let m = 1; m < 43; m++) { const c = C[m], q = S[m]; for (let i = 0; i < n; i++) u[i] += a[m] * c[i] + b[m] * q[i]; } };
    if (st.first) { st.first = false; for (let i = 0; i < 300; i++) step(); } step(); step(); const c = max(1, s.h / 200); g.drawImage(g.canvas, 0, 0, g.canvas.width, g.canvas.height, 0, -c, s.w, s.h); g.clearRect(0, s.h - c, s.w, c + 1); const W = s.w / n; for (let i = 0; i < n; i++) { const v = clamp(u[i] / 5 + 0.5); g.fillStyle = v < 0.5 ? s.mix(s.p[3], s.c.panel, v * 2) : s.mix(s.c.panel, s.p[1], v * 2 - 1); g.fillRect(i * W, s.h - c, W + 0.6, c + 0.6); }
  },
});

const cat = {
  id: "chaos",
  title: "Chaos and fractals",
  blurb: "Flows, maps, fractals and pendulums where simple rules make complicated pictures.",
  items,
};
export default cat;
