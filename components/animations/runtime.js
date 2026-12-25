// Runs one animation inside a host element. No dependencies.
// An item is one of: canvas (draw), shader (frag), DOM (html / css / run). See README.md here.

const LIGHT = {
  bg: "#f4f1ea", panel: "#faf8f3", raised: "#ebe6db", ink: "#1a1a17", muted: "#5c5a52", faint: "#8a877c",
  line: "#d9d4c8", accent: "#0f5c5c",
  p: ["#0f5c5c", "#b4532a", "#c08a1e", "#3d5a96", "#7d4470", "#5b7f3a"],
};
const DARK = {
  bg: "#12110f", panel: "#181714", raised: "#24231f", ink: "#ece8df", muted: "#b0aba0", faint: "#7a766c",
  line: "#33312b", accent: "#6db3b0",
  p: ["#6db3b0", "#e08a5f", "#dcb35a", "#8aa6e0", "#c48bb6", "#9dc07a"],
};

export const slug = (name) =>
  name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";
export const palette = () => (isDark() ? DARK : LIGHT);

export function alpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
}
export function mix(a, b, k) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  const f = (s) => Math.round(((x >> s) & 255) + (((y >> s) & 255) - ((x >> s) & 255)) * Math.min(1, Math.max(0, k)));
  return "#" + ((1 << 24) | (f(16) << 16) | (f(8) << 8) | f(0)).toString(16).slice(1);
}

function seeded(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One requestAnimationFrame loop for the whole page.
const ticks = new Set();
let loop = 0;
function beat(now) {
  for (const f of [...ticks]) f(now);
  loop = ticks.size ? requestAnimationFrame(beat) : 0;
}
function onTick(f) {
  ticks.add(f);
  if (!loop) loop = requestAnimationFrame(beat);
  return () => ticks.delete(f);
}

const FONT = {
  serif: 'var(--font-newsreader, "Newsreader"), Palatino, serif',
  mono: 'var(--font-ibm-plex-mono, "IBM Plex Mono"), ui-monospace, monospace',
};
function canvasFonts(host) {
  const cs = getComputedStyle(host);
  const pick = (v, rest) => (cs.getPropertyValue(v).trim() ? cs.getPropertyValue(v).trim() + ", " : "") + rest;
  return {
    serif: pick("--font-newsreader", "Newsreader, Palatino, serif"),
    mono: pick("--font-ibm-plex-mono", '"IBM Plex Mono", ui-monospace, monospace'),
  };
}

const fail = (host, item, e) => {
  host.dataset.error = String((e && e.message) || e);
  console.error(`[animations] ${item.name}:`, e);
};

export function mount(host, item, opts = {}) {
  let stop = start(host, item, opts);
  return {
    replay() { stop(); stop = start(host, item, opts); },
    destroy() { stop(); },
  };
}

function start(host, item, opts) {
  host.replaceChildren();
  delete host.dataset.error;
  try {
    if (item.draw) return startCanvas(host, item, opts);
    if (item.frag) return startShader(host, item, opts);
    return startDom(host, item, opts);
  } catch (e) {
    fail(host, item, e);
    return () => {};
  }
}

// ---- canvas and shader -------------------------------------------------------------------------

function surface(host, opts) {
  const cv = document.createElement("canvas");
  cv.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y";
  host.append(cv);
  const s = { w: 0, h: 0, mx: null, my: null, down: false, taps: 0 };
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const size = () => {
    const w = host.clientWidth || 320, h = host.clientHeight || 240;
    if (w === s.w && h === s.h) return false;
    s.w = w; s.h = h;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    return true;
  };
  size();
  const move = (e) => { const r = cv.getBoundingClientRect(); s.mx = e.clientX - r.left; s.my = e.clientY - r.top; };
  const out = () => { s.mx = s.my = null; s.down = false; };
  const down = (e) => { move(e); s.down = true; s.taps++; };
  const up = () => { s.down = false; };
  cv.addEventListener("pointermove", move);
  cv.addEventListener("pointerleave", out);
  cv.addEventListener("pointerdown", down);
  cv.addEventListener("pointerup", up);
  void opts;
  return { cv, s, dpr, size };
}

function clock(item, opts, frame, host) {
  let last = null, t = opts.at || 0, dead = false;
  const off = onTick((now) => {
    if (dead) return;
    if (last === null) last = now;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (opts.paused && opts.paused() && t > (opts.at || 0)) return;
    t += dt || 1e-6;
    try { frame(t, dt); } catch (e) { dead = true; off(); fail(host, item, e); }
  });
  return () => { dead = true; off(); };
}

function startCanvas(host, item, opts) {
  const { cv, s, dpr, size } = surface(host, opts);
  const g = cv.getContext("2d");
  const setup = () => {
    s.c = palette(); s.p = s.c.p; s.a = alpha; s.mix = mix; s.font = canvasFonts(host);
    s.rnd = seeded(item.name); s.st = {};
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (item.init) item.init(s, g);
  };
  setup();
  let t0 = 0;
  const off = clock(item, opts, (t, dt) => {
    if (size()) { setup(); t0 = t; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!item.keep) g.clearRect(0, 0, s.w, s.h);
    g.save();
    item.draw(g, t - t0, s, dt);
    g.restore();
  }, host);
  return off;
}

const GLSL = `precision highp float;
uniform vec2 res; uniform float time; uniform vec2 mouse;
uniform vec3 bg, ink, accent, c1, c2, c3, c4, c5;
#define PI 3.14159265359
#define TAU 6.28318530718
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 hash2(vec2 p){return vec2(hash(p),hash(p+57.31));}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=rot(.5)*p*2.03+7.1;a*=.5;}return v;}
float sat(float x){return clamp(x,0.,1.);}
vec3 ramp(float x){x=fract(x)*5.;return x<1.?mix(accent,c1,x):x<2.?mix(c1,c2,x-1.):x<3.?mix(c2,c3,x-2.):x<4.?mix(c3,c4,x-3.):mix(c4,accent,x-4.);}
`;
let GL = null;
function gl() {
  if (GL) return GL;
  const cv = document.createElement("canvas");
  const g = cv.getContext("webgl", { antialias: false, preserveDrawingBuffer: true });
  if (!g) throw new Error("WebGL is not available");
  const buf = g.createBuffer();
  g.bindBuffer(g.ARRAY_BUFFER, buf);
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  cv.addEventListener("webglcontextlost", () => { GL = null; });
  return (GL = { cv, g, programs: new Map() });
}
function program(frag) {
  const { g, programs } = gl();
  if (programs.has(frag)) return programs.get(frag);
  const make = (type, src) => {
    const sh = g.createShader(type);
    g.shaderSource(sh, src); g.compileShader(sh);
    if (!g.getShaderParameter(sh, g.COMPILE_STATUS)) throw new Error("GLSL: " + g.getShaderInfoLog(sh));
    return sh;
  };
  const pr = g.createProgram();
  g.attachShader(pr, make(g.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
  g.attachShader(pr, make(g.FRAGMENT_SHADER, GLSL + frag +
    "\nvoid main(){vec2 uv=(2.*gl_FragCoord.xy-res)/res.y;gl_FragColor=vec4(clamp(scene(uv,time),0.,1.),1.);}"));
  g.bindAttribLocation(pr, 0, "a");
  g.linkProgram(pr);
  if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw new Error("GLSL link: " + g.getProgramInfoLog(pr));
  const u = {};
  for (const n of ["res", "time", "mouse", "bg", "ink", "accent", "c1", "c2", "c3", "c4", "c5"]) u[n] = g.getUniformLocation(pr, n);
  const out = { pr, u };
  programs.set(frag, out);
  return out;
}
const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };

function startShader(host, item, opts) {
  const { cv, s, size } = surface(host, opts);
  const g2 = cv.getContext("2d");
  const c = palette();
  let mx = 0, my = 0;
  return clock(item, opts, (t) => {
    size();
    const { pr, u } = program(item.frag);
    const { cv: big, g } = gl();
    const k = Math.min(1, (item.maxWidth || 720) / cv.width);
    const w = Math.max(2, Math.round(cv.width * k)), h = Math.max(2, Math.round(cv.height * k));
    if (big.width < w || big.height < h) { big.width = Math.max(big.width, w); big.height = Math.max(big.height, h); }
    const tx = s.mx === null ? 0 : (2 * s.mx - s.w) / s.h, ty = s.mx === null ? 0 : (s.h - 2 * s.my) / s.h;
    mx += (tx - mx) * 0.08; my += (ty - my) * 0.08;
    g.viewport(0, 0, w, h);
    g.useProgram(pr);
    g.enableVertexAttribArray(0);
    g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.uniform2f(u.res, w, h); g.uniform1f(u.time, t); g.uniform2f(u.mouse, mx, my);
    g.uniform3fv(u.bg, rgb(c.panel)); g.uniform3fv(u.ink, rgb(c.ink)); g.uniform3fv(u.accent, rgb(c.accent));
    for (let i = 1; i < 6; i++) g.uniform3fv(u["c" + i], rgb(c.p[i]));
    g.drawArrays(g.TRIANGLES, 0, 3);
    g2.drawImage(big, 0, big.height - h, w, h, 0, 0, cv.width, cv.height);
  }, host);
}

// ---- DOM ---------------------------------------------------------------------------------------

const baseCss = (c) => `:host{all:initial;display:block;width:100%;height:100%}
*,*::before,*::after{box-sizing:border-box}
.stage{--bg:${c.bg};--panel:${c.panel};--raised:${c.raised};--ink:${c.ink};--muted:${c.muted};--faint:${c.faint};--line:${c.line};--accent:${c.accent};
${c.p.map((x, i) => `--p${i}:${x}`).join(";")};--serif:${FONT.serif};--mono:${FONT.mono};--ease:cubic-bezier(.22,1,.36,1);
position:relative;width:100%;height:100%;overflow:hidden;display:grid;place-items:center;padding:14px;
font:400 14px/1.45 var(--serif);color:var(--ink);-webkit-font-smoothing:antialiased}
table{border-collapse:collapse}button{font:inherit;color:inherit}p,h1,h2,h3,h4,ul,ol,figure,blockquote,pre{margin:0;padding:0}`;

function startDom(host, item, opts) {
  const box = document.createElement("div");
  box.style.cssText = "width:100%;height:100%";
  host.append(box);
  const shadow = box.attachShadow({ mode: "open" });
  const c = palette();
  const style = document.createElement("style");
  style.textContent = baseCss(c) + (item.css || "");
  const root = document.createElement("div");
  root.className = "stage";
  shadow.append(style, root);
  root.innerHTML = typeof item.html === "function" ? item.html({ c, rnd: seeded(item.name) }) : item.html || "";

  let dead = false;
  const undo = [], timers = new Set(), anims = new Set();
  const guard = (f) => (...a) => { if (dead) return; try { return f(...a); } catch (e) { fail(host, item, e); } };
  const held = () => !!(opts.paused && opts.paused());
  const api = {
    c, p: c.p, a: alpha, mix, rnd: seeded(item.name),
    $: (q) => root.querySelector(q),
    $$: (q) => [...root.querySelectorAll(q)],
    get w() { return root.clientWidth; }, get h() { return root.clientHeight; },
    on(el, ev, f, o) { const h = guard(f); el.addEventListener(ev, h, o); undo.push(() => el.removeEventListener(ev, h, o)); },
    after(ms, f) {
      const go = () => { timers.delete(id); if (dead) return; if (held()) { id = setTimeout(go, 150); timers.add(id); } else guard(f)(); };
      let id = setTimeout(go, ms); timers.add(id);
    },
    every(ms, f) { const id = setInterval(() => { if (!held()) guard(f)(); }, ms); undo.push(() => clearInterval(id)); },
    wait: (ms) => new Promise((r) => api.after(ms, r)),
    raf(f) { undo.push(clock(item, opts, f, host)); },
    // Runs an async function again and again; the loop dies with the tile.
    async loop(f) {
      try { for (let i = 0; !dead; i++) { await f(i); await api.wait(30); } } catch (e) { if (!dead) fail(host, item, e); }
    },
    animate(el, frames, o) {
      const an = el.animate(frames, { duration: 600, easing: "cubic-bezier(.22,1,.36,1)", fill: "both", ...(typeof o === "number" ? { duration: o } : o) });
      anims.add(an); an.finished.then(() => anims.delete(an), () => anims.delete(an));
      return an;
    },
    // FLIP: measures the elements, runs change(), and animates them from the old place to the new one.
    flip(els, change, o = {}) {
      const list = [...els], was = new Map(list.map((e) => [e, e.getBoundingClientRect()]));
      change();
      list.forEach((e, i) => {
        const a = was.get(e), b = e.getBoundingClientRect();
        const dx = a.left - b.left, dy = a.top - b.top;
        if (dx || dy) e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }],
          { duration: o.duration || 600, delay: (o.stagger || 0) * i, easing: o.easing || "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
      });
    },
  };
  if (item.run) Promise.resolve(item.run(root, api)).catch((e) => { if (!dead) fail(host, item, e); });
  if (opts.paused) {
    let was = false;
    const id = setInterval(() => {
      const now = held();
      if (now === was) return;
      was = now;
      for (const a of root.getAnimations({ subtree: true })) if (now) a.pause(); else a.play();
    }, 150);
    undo.push(() => clearInterval(id));
  }
  return () => {
    dead = true;
    undo.forEach((f) => f());
    timers.forEach(clearTimeout);
    anims.forEach((a) => a.cancel());
    box.remove();
  };
}
