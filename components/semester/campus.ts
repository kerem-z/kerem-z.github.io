// Places on the METU campus, drawn after photographs. A building stands on (0, 0) and is about 300 high.
import { clamp, dot, line, mix, person, rect, rnd, seg, shade, tube, type G, type Look } from "../story/art";

const CONCRETE = "#b3afa6";
const BRICK = "#a4543a";
const GLASS = "#3d4b52";

function slab(g: G, x: number, y: number, w: number, h: number, c: string, seed = 1) {
  const q = g.createLinearGradient(x, y, x + w, y + h);
  q.addColorStop(0, shade(c, 0.08));
  q.addColorStop(1, shade(c, -0.14));
  g.fillStyle = q;
  g.fillRect(x, y, w, h);
  // Marks of the wooden forms in the concrete
  g.strokeStyle = shade(c, -0.12);
  g.lineWidth = 0.8;
  g.beginPath();
  for (let i = 1; i < w / 17; i++) {
    const a = x + i * 17 + rnd(i + seed) * 4;
    g.moveTo(a, y + rnd(i + seed * 3) * h * 0.4);
    g.lineTo(a, y + h * (0.6 + rnd(i + seed * 5) * 0.4));
  }
  g.stroke();
}

function name(g: G, x: number, y: number, text: string, size: number, color: string) {
  g.fillStyle = color;
  g.font = `600 ${size}px Georgia, serif`;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.fillText(text, x, y);
}

const at = (g: G, x: number, y: number, k: number, paint: () => void) => {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  paint();
  g.restore();
};

/** Yüksel Proje: gray concrete, two deep openings with red balconies, and a corner of glass. */
export function yukselProje(g: G, x: number, y: number, k: number) {
  at(g, x, y, k, () => {
    slab(g, -330, -262, 660, 420, CONCRETE);
    rect(g, -336, -270, 672, 10, "#6c6a66");
    for (const l of [-176, -92]) line(g, [[-20, l], [330, l]], shade(CONCRETE, -0.25), 1.6);
    // The corner of glass, with the rows of chairs behind it
    rect(g, -330, -250, 236, 172, GLASS);
    for (let r = 0; r < 2; r++) {
      const q = g.createLinearGradient(0, -250 + r * 86, 0, -164 + r * 86);
      q.addColorStop(0, "#90a3aa");
      q.addColorStop(1, r ? "#c9a765" : "#6f8087");
      g.fillStyle = q;
      g.fillRect(-326, -246 + r * 86, 228, 78);
      for (let i = 0; i < 4; i++) line(g, [[-310 + i * 56, -232 + r * 86], [-282 + i * 56, -222 + r * 86]], "rgba(255,255,255,.75)", 2);
      for (let i = 0; i < 15; i++) rect(g, -320 + i * 15, -182 + r * 86, 9, 12, "#3a2d22", 2);
    }
    for (let i = 1; i < 5; i++) line(g, [[-330 + i * 47, -250], [-330 + i * 47, -78]], "#2a3236", 2.4);
    for (const l of [-207, -164, -121]) line(g, [[-330, l], [-94, l]], "#2a3236", l === -164 ? 6 : 2);
    rect(g, -330, -76, 236, 240, "#23292c");
    for (let i = 0; i < 6; i++) line(g, [[-316 + i * 40, -70], [-316 + i * 40, 60]], "#48545a", 2);
    // The openings
    for (const [a, w] of [[30, 62], [150, 62]]) {
      rect(g, a, -244, w, 410, "#25282a");
      rect(g, a + 6, -238, w - 12, 400, "#171a1c");
      for (const b of [-186, -104]) {
        rect(g, a - 4, b, w + 14, 34, "#b3221c");
        rect(g, a - 4, b, w + 14, 5, "#d2372c");
      }
    }
    "YÜKSEL|PROJE|AMFİSİ".split("|").forEach((s, i) => name(g, 121, -128 + i * 13, s, 11, "#2c2b29"));
    rect(g, 154, -52, 54, 100, "#0f1213");
    line(g, [[181, -52], [181, 40]], "#5a656a", 2);
  });
}

/** The three lecture halls U1, U2, U3: brick boxes with round corners on concrete feet. */
export function threeHalls(g: G, x: number, y: number, k: number) {
  at(g, x, y, k, () => {
    const hall = (a: number, w: number, h: number, dark: number, sign: string) => {
      const top = -92 - h;
      // Glass roof
      g.fillStyle = "#7f9199";
      g.beginPath();
      g.moveTo(a + w * 0.2, top + 2);
      g.lineTo(a + w * 0.32, top - 24);
      g.lineTo(a + w * 0.7, top - 24);
      g.lineTo(a + w * 0.84, top + 2);
      g.fill();
      for (let i = 0; i < 7; i++) line(g, [[a + w * (0.24 + i * 0.09), top], [a + w * (0.33 + i * 0.06), top - 24]], "#4c5a60", 1.4);
      // The concrete foot is wider at the top
      g.fillStyle = shade(CONCRETE, -0.2 - dark);
      g.beginPath();
      g.moveTo(a + 3, -96);
      g.lineTo(a + w - 3, -96);
      g.bezierCurveTo(a + w - 8, -76, a + w - 22, -66, a + w - 34, -62);
      g.lineTo(a + w - 40, 60);
      g.lineTo(a + 40, 60);
      g.lineTo(a + 34, -62);
      g.bezierCurveTo(a + 22, -66, a + 8, -76, a + 3, -96);
      g.fill();
      const q = g.createLinearGradient(a, 0, a + w, 0);
      q.addColorStop(0, shade(BRICK, -0.42 - dark));
      q.addColorStop(0.16, shade(BRICK, -0.08 - dark));
      q.addColorStop(0.7, shade(BRICK, 0.05 - dark));
      q.addColorStop(1, shade(BRICK, -0.46 - dark));
      g.fillStyle = q;
      g.beginPath();
      g.roundRect(a, top, w, h, 7);
      g.fill();
      g.strokeStyle = "rgba(40,14,8,.2)";
      g.lineWidth = 0.9;
      g.beginPath();
      for (let b = top + 7; b < -94; b += 6.5) {
        g.moveTo(a + 2, b);
        g.lineTo(a + w - 2, b);
      }
      g.stroke();
      rect(g, a - 3, -100, w + 6, 9, shade(CONCRETE, 0.12 - dark), 3);
      rect(g, a - 2, top - 4, w + 4, 6, shade(CONCRETE, -dark), 2);
      name(g, a + w / 2, top + h * 0.6, sign, 34, "rgba(255,240,220,.78)");
    };
    hall(236, 118, 112, 0.2, "U1");
    hall(-318, 236, 142, 0.05, "U2");
    hall(-46, 262, 148, 0, "U3");
    // The low wall in front, and the stairs
    slab(g, -350, -44, 610, 200, CONCRETE, 4);
    rect(g, -354, -50, 618, 8, shade(CONCRETE, 0.14));
    for (let i = 0; i < 7; i++) rect(g, 262 + i * 13, -44 + i * 8, 130 - i * 13, 200, shade(CONCRETE, -0.05 - i * 0.03));
  });
}

/** The library: white walls, a round tower of concrete, and the entrance with its three wide columns. */
export function library(g: G, x: number, y: number, k: number, snow: number) {
  at(g, x, y, k, () => {
    const WALL = "#dcd8cd";
    slab(g, -360, -252, 70, 420, shade(WALL, -0.1), 3);
    slab(g, -286, -236, 40, 400, shade(WALL, -0.2), 5);
    slab(g, -240, -262, 330, 430, WALL, 7);
    for (let i = 0; i < 24; i++) rect(g, -226 + i * 13, -253, 8, 5, "#77736a");
    for (const a of [-244, 40]) for (let i = 0; i < 6; i++) rect(g, a, -240 + i * 34, a < 0 ? 14 : 44, 20, "#39434a");
    rect(g, -214, -74, 120, 54, "#242c31");
    // The tower
    const q = g.createLinearGradient(-86, 0, -14, 0);
    q.addColorStop(0, "#67635c");
    q.addColorStop(0.45, "#aca79c");
    q.addColorStop(1, "#5f5b55");
    g.fillStyle = q;
    g.beginPath();
    g.roundRect(-86, -286, 36, 440, 14);
    g.roundRect(-54, -290, 42, 440, 16);
    g.fill();
    for (let i = 0; i < 6; i++) line(g, [[-84, -246 + i * 44], [-14, -246 + i * 44]], "rgba(50,46,40,.35)", 1.2);
    // The low part and the entrance
    slab(g, 90, -92, 96, 240, "#a08f78", 9);
    for (let i = 0; i < 8; i++) rect(g, 96 + i * 11, -84, 7, 10, "#2f3437");
    rect(g, 186, -104, 178, 240, "#2b353a");
    for (let i = 0; i < 12; i++) line(g, [[192 + i * 15, -100], [192 + i * 15, 20]], "#59676d", 1.6);
    rect(g, 190, -98, 170, 80, "rgba(255,206,120,.42)");
    for (const a of [206, 272, 340]) {
      g.fillStyle = "#ece8dd";
      g.beginPath();
      g.moveTo(a - 6, 60);
      g.lineTo(a - 5, -84);
      g.quadraticCurveTo(a - 8, -106, a - 34, -108);
      g.lineTo(a + 34, -108);
      g.quadraticCurveTo(a + 8, -106, a + 5, -84);
      g.lineTo(a + 6, 60);
      g.fill();
    }
    rect(g, 170, -132, 206, 26, "#e6e2d6", 6);
    name(g, 273, -113, "LIBRARY", 16, "#5b564c");
    if (snow > 0) {
      g.globalAlpha = snow;
      for (const [a, b, w] of [[-362, -258, 74], [-242, -268, 334], [88, -97, 86], [168, -138, 210], [-88, -294, 78]]) rect(g, a, b, w, 9, "#fbfdff", 5);
      g.globalAlpha = 1;
    }
  });
}

const HAIR = ["#2a1d16", "#4a3020", "#17120f", "#6b4526", "#8a5a30", "#33241c", "#a9814c"];
const TOPS = ["#5b6f82", "#a8452a", "#3f5d4c", "#c9b48a", "#6b4a63", "#8f9aa0", "#2f3b4a", "#b98232", "#7b2f2f", "#d6cfc0"];
const SKIN = ["#d9a47e", "#c98f68", "#e6b995", "#b87d58"];

/** Somebody at a desk. Every number gives another person. */
export function student(i: number): Look {
  const lady = rnd(i + 3) < 0.5;
  return {
    skin: SKIN[Math.floor(rnd(i + 40) * 4)],
    hair: HAIR[Math.floor(rnd(i + 11) * 7)],
    top: TOPS[Math.floor(rnd(i + 23) * 10)],
    legs: ["#2f3b4a", "#3b3a3d", "#4c5a6b"][i % 3],
    shoes: "#1b1a17",
    bob: lady && rnd(i + 5) < 0.6,
    bun: lady && rnd(i + 5) >= 0.6,
    glasses: rnd(i + 17) < 0.35,
    scarf: rnd(i + 29) < 0.2 ? "#c08f35" : undefined,
  };
}

/** Inside U3, from the last row: the curved benches are full. p goes from 0 to 1 while the lecture goes on. */
export function hallInside(g: G, w: number, h: number, p: number, t: number, walker: (k: number, x: number, y: number) => void) {
  const wall = g.createLinearGradient(0, 0, 0, h);
  wall.addColorStop(0, "#5a2f22");
  wall.addColorStop(1, "#2c1712");
  g.fillStyle = wall;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(20,6,3,.3)";
  g.lineWidth = 1;
  g.beginPath();
  for (let y = 0; y < h * 0.6; y += 9) {
    g.moveTo(0, y);
    g.lineTo(w, y);
  }
  g.stroke();
  // Light falls between the wooden panels of the ceiling
  for (let i = 0; i < 4; i++) {
    const y = h * (0.03 + i * 0.062);
    const d = w * (0.02 + i * 0.075);
    g.fillStyle = `rgba(255,236,200,${0.85 - i * 0.12})`;
    g.fillRect(d, y - h * 0.016, w - 2 * d, h * 0.02);
    const c = g.createLinearGradient(0, y, 0, y + h * 0.05);
    c.addColorStop(0, "#8a5a34");
    c.addColorStop(1, "#4d2f1b");
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(d, y);
    g.lineTo(w - d, y);
    g.lineTo(w - d - w * 0.03, y + h * 0.045);
    g.lineTo(d + w * 0.03, y + h * 0.045);
    g.fill();
  }
  // The round lamps on the wall, like small umbrellas
  for (const s of [0.09, 0.2, 0.8, 0.91]) {
    const x = w * s;
    const y = h * 0.4;
    const q = g.createRadialGradient(x, y, 2, x, y, h * 0.12);
    q.addColorStop(0, "rgba(255,214,140,.7)");
    q.addColorStop(1, "rgba(255,214,140,0)");
    g.fillStyle = q;
    g.fillRect(x - h * 0.12, y, h * 0.24, h * 0.12);
    g.fillStyle = "#1a1210";
    g.beginPath();
    g.arc(x, y, h * 0.028, Math.PI, 0);
    g.fill();
    line(g, [[x, y], [x, y + h * 0.05]], "#1a1210", 2);
  }
  // Board
  const bw = Math.min(w * 0.56, h * 0.8);
  const bx = w / 2 - bw / 2;
  const by = h * 0.29;
  const bh = h * 0.2;
  rect(g, bx - 6, by - 6, bw + 12, bh + 12, "#6b4327", 3);
  rect(g, bx, by, bw, bh, "#1f3a31");
  g.save();
  g.beginPath();
  g.rect(bx, by, bw * clamp(p * 1.9), bh);
  g.clip();
  g.fillStyle = "rgba(240,244,236,.92)";
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  const f = bh * 0.17;
  g.font = `italic ${f}px Georgia, serif`;
  g.fillText("∫ u dv  =  u v  −  ∫ v du", bx + bw * 0.06, by + bh * 0.3);
  g.fillText("∫ x eˣ dx  =  x eˣ − eˣ + C", bx + bw * 0.06, by + bh * 0.58);
  g.fillText("(do not forget the C)", bx + bw * 0.06, by + bh * 0.86);
  g.restore();
  const lk = (h * 0.17) / 172;
  const teach = { skin: "#c98f68", hair: "#8d8a85", top: "#39424e", legs: "#2b2b2f", shoes: "#16130f", shirt: "#e8e6df", cut: "receding" as const };
  const lx = bx + bw * mix(0.62, 0.86, seg(p, 0.1, 0.5));
  person(g, lx, h * 0.565, teach, { k: lk, face: -1, reach: [44, -132 + Math.sin(t * 5) * 6], pose: "point", t });
  rect(g, bx + bw * 0.9, h * 0.5, bw * 0.1, h * 0.075, "#5b3a22", 2);

  // Curved rows, from the front to the back
  const ROWS = 6;
  for (let r = 0; r < ROWS; r++) {
    const d = r / (ROWS - 1);
    const y0 = h * mix(0.6, 1.06, Math.pow(d, 1.25));
    const s = h * mix(0.034, 0.1, d);
    const arc = h * mix(0.02, 0.06, d);
    const yy = (x: number) => y0 - arc * ((2 * x) / w - 1) ** 2;
    const n = Math.ceil(w / (s * 2.15)) + 1;
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 * (r % 2)) * s * 2.15;
      const id = r * 41 + i;
      const y = yy(x) - s * 0.95;
      const sleep = rnd(id + 9) < 0.09;
      const nod = sleep ? s * 0.4 : Math.sin(t * (0.6 + rnd(id)) + id) * s * 0.03;
      const look = student(id);
      tube(g, [[x - s * 0.72, y + s * 1.5], [x - s * 0.5, y + s * 0.78], [x + s * 0.5, y + s * 0.78], [x + s * 0.72, y + s * 1.5]], [s * 0.6, s * 0.72, s * 0.72, s * 0.6], look.top, { n: 3 });
      rect(g, x - s * 0.7, y + s * 0.8, s * 1.4, s, shade(look.top, -0.08), s * 0.2);
      tube(g, [[x, y + s * 0.6], [x + nod * 0.4, y + s * 0.2 + nod]], [s * 0.38, s * 0.36], shade(look.skin, -0.2), { n: 2 });
      const hx = x + nod * 0.5;
      const hy = y + nod;
      g.fillStyle = look.hair;
      g.beginPath();
      if (look.bob) g.roundRect(hx - s * 0.48, hy - s * 0.55, s * 0.96, s * 1.16, s * 0.42);
      else g.ellipse(hx, hy - s * 0.02, s * 0.43, s * 0.54, 0, 0, 7);
      g.fill();
      if (look.bun) dot(g, hx, hy - s * 0.5, s * 0.24, shade(look.hair, 0.1));
      g.strokeStyle = shade(look.hair, 0.22);
      g.lineWidth = s * 0.05;
      g.beginPath();
      g.arc(hx - s * 0.05, hy + s * 0.05, s * 0.34, -2.2, -0.9);
      g.stroke();
      if (sleep && r > 2) name(g, hx + s * 0.8, hy - s * (0.4 + ((t * 0.3 + rnd(id)) % 1) * 0.5), "z z", s * 0.42, "#f1dfba");
    }
    // The bench behind them
    g.fillStyle = shade("#8a5a34", -0.2 + 0.25 * d);
    g.beginPath();
    for (let x = 0; x <= w; x += w / 24) g.lineTo(x, yy(x) + s * 0.05);
    for (let x = w; x >= 0; x -= w / 24) g.lineTo(x, yy(x) + s * 1.2);
    g.fill();
    g.strokeStyle = shade("#c48a52", 0.1 * d);
    g.lineWidth = s * 0.1;
    g.beginPath();
    for (let x = 0; x <= w; x += w / 24) g.lineTo(x, yy(x) + s * 0.07);
    g.stroke();
  }
  const k = (h * 0.44) / 172;
  walker(k, w * mix(-0.05, 0.3, seg(p, 0.08, 0.4)) - w * 0.2 * seg(p, 0.86, 1), h * (w < 700 ? 0.86 : 0.93));
}

const SEAT = 214;

/** The reading room in January. It moves to the left while the hiker looks for a chair. */
export function readingRoom(g: G, w: number, h: number, p: number, t: number, floor: number, walker: (k: number, x: number, y: number) => void) {
  const k = clamp(h / 900, 0.6, 1.1) * (w < 700 ? 0.86 : 1.12);
  const go = seg(p, 0.06, 0.8);
  const shift = go * SEAT * 7.2 * k;
  const back = g.createLinearGradient(0, 0, 0, floor);
  back.addColorStop(0, "#d8cdb6");
  back.addColorStop(1, "#c1ad8a");
  g.fillStyle = back;
  g.fillRect(0, 0, w, h);
  // The ceiling of concrete squares
  for (let i = -1; i < w / (92 * k) + 1; i++) {
    const x = i * 92 * k - ((shift * 0.5) % (92 * k));
    rect(g, x, 0, 84 * k, 26 * k, "#a49b89");
    rect(g, x + 10 * k, 5 * k, 64 * k, 13 * k, i % 2 ? "#fff6d8" : "#8d8473");
  }
  // Windows with snow, and shelves between them
  const step = 460 * k;
  for (let i = -1; i < w / step + 2; i++) {
    const n = i + Math.floor((shift * 0.5) / step);
    const x = i * step - ((shift * 0.5) % step);
    const top = floor - 330 * k;
    rect(g, x, top, 190 * k, 210 * k, "#5a4c3a");
    rect(g, x + 7 * k, top + 7 * k, 176 * k, 196 * k, "#9fb4c6");
    for (let j = 0; j < 18; j++) dot(g, x + (12 + rnd(n * 9 + j) * 166) * k, top + (10 + ((rnd(j + n) + t * 0.07 * (0.6 + rnd(j))) % 1) * 186) * k, 1.8 * k, "#fff");
    rect(g, x + 7 * k, top + 170 * k, 176 * k, 33 * k, "#eef3f7");
    line(g, [[x + 95 * k, top], [x + 95 * k, top + 210 * k]], "#5a4c3a", 5 * k);
    const bx = x + 214 * k;
    rect(g, bx, top - 20 * k, 220 * k, floor - top + 20 * k, "#4c3524");
    for (let r = 0; r < 5; r++) {
      const y = top + (r * 66 - 10) * k;
      rect(g, bx + 7 * k, y, 206 * k, 56 * k, "#2b1d14");
      for (let j = 0, a = 9; a < 198; j++) {
        const id = n * 97 + r * 31 + j;
        const b = 6 + rnd(id) * 9;
        const u = 34 + rnd(id + 5) * 18;
        rect(g, bx + a * k, y + (56 - u) * k, (b - 1) * k, u * k, ["#7b3a2c", "#3f5d5c", "#b08a45", "#d2c6ab", "#46506b", "#5f4a34"][Math.floor(rnd(id + 2) * 6)]);
        a += b;
      }
    }
  }
  // The clock
  const cx = w * (w < 700 ? 0.82 : 0.6);
  const cy = 76 * k + (w < 700 ? 190 : 60);
  dot(g, cx, cy, 34 * k, "#3a2d22");
  dot(g, cx, cy, 30 * k, "#fbf6e8");
  const hour = 9 + p * 13.5;
  for (const [a, l, b] of [[hour / 12, 16, 4], [hour % 1, 24, 2.5]]) line(g, [[cx, cy], [cx + Math.sin(a * 6.283) * l * k, cy - Math.cos(a * 6.283) * l * k]], "#1d1a17", b * k);
  // Floor
  const fl = g.createLinearGradient(0, floor, 0, h);
  fl.addColorStop(0, "#8b7355");
  fl.addColorStop(1, "#54432f");
  g.fillStyle = fl;
  g.fillRect(0, floor, w, h - floor);

  const table = (x: number, i: number) => {
    at(g, x, floor, k, () => {
      // Chair, then its owner
      const chair = "#6e4a2c";
      line(g, [[-26, 0], [-22, -56], [-31, -112]], chair, 6);
      line(g, [[18, 0], [18, -54]], chair, 5);
      rect(g, -28, -58, 50, 7, chair, 3);
      const look = student(i * 7 + 2);
      if (i === 4) {
        // Nobody, only a coat and a note
        tube(g, [[-30, -110], [-34, -80], [-32, -40]], [22, 28, 24], "#39506b", { n: 5 });
        tube(g, [[-22, -100], [-12, -76], [-14, -50]], [12, 12, 10], "#39506b", { n: 4 });
        rect(g, 48, -89, 60, 8, "#fdf6d6", 1);
        rect(g, 44, -134, 74, 44, "#fdf0a8", 2);
        name(g, 81, -116, "back in", 13, "#3a2d22");
        name(g, 81, -101, "5 minutes", 13, "#3a2d22");
      } else if (i === 6) {
        // The cat was here first
        const c = "#c98b4b";
        tube(g, [[-18, -62], [0, -70], [16, -64]], [16, 26, 16], c, { n: 5 });
        dot(g, 18, -78, 10.5, c);
        for (const s of [11, 22]) {
          g.fillStyle = shade(c, -0.15);
          g.beginPath();
          g.moveTo(s - 4, -84);
          g.lineTo(s, -95);
          g.lineTo(s + 5, -85);
          g.fill();
        }
        line(g, [[19, -78], [24, -78]], "#2b1a10", 1.6);
        tube(g, [[-20, -60], [-6, -52], [12, -56]], [6, 6, 4], shade(c, -0.12), { n: 3 });
        name(g, 34, -100 - ((t * 9) % 14), "z", 15, "#5b4630");
      } else {
        const asleep = i % 5 === 2;
        const wr = Math.sin(t * 6 + i) * 3;
        const type = i % 3 === 1;
        person(g, -4, 0, look, asleep ? { sit: true, lean: 0.62, nod: 0.5, reach: [62, -86], far: [66, -86], pose: "flat", t: 0 } : { sit: true, lean: 0.12, nod: 0.12, reach: [54 + wr * 0.6, -92 + (type ? Math.abs(wr) * 0.5 : wr * 0.4)], far: [50, -90], pose: type ? "flat" : "pen", t: t + i });
        if (asleep) name(g, 84, -122 - ((t * 9) % 14), "z z", 16, "#5b4630");
      }
      // Desk
      rect(g, 30, -86, 158, 8, "#8f6239", 2);
      rect(g, 30, -78, 158, 5, "#5f3f24");
      rect(g, 172, -78, 8, 78, "#5f3f24");
      rect(g, 40, -78, 7, 78, "#5f3f24");
      if (i !== 4) {
        if (i % 3 === 1) {
          line(g, [[64, -88], [98, -88]], "#33383d", 4);
          line(g, [[98, -88], [112, -120]], "#4a5157", 4);
        } else {
          rect(g, 60, -92, 46, 6, "#f4eedd", 1);
          rect(g, 60, -88, 46, 3, "#8c3b28");
        }
      }
      for (let j = 0; j < 1 + (i % 4); j++) rect(g, 128 + (rnd(i + j) - 0.5) * 6, -95 - j * 9, 40, 9, ["#7b3a2c", "#3f5d5c", "#b08a45", "#46506b"][(i + j) % 4], 1);
      if (i % 2) {
        rect(g, 112, -100, 11, 14, "#e9e4d6", 2);
        line(g, [[116, -104], [118 + Math.sin(t * 2 + i) * 2, -116]], "rgba(255,255,255,.5)", 2);
      }
    });
  };
  const x0 = w * (w < 700 ? 0.62 : 0.6);
  for (let i = 0; i < 12; i++) {
    const x = x0 + i * SEAT * k - shift - SEAT * k * 1.9;
    if (x > -260 * k && x < w + 60 * k) table(x, i);
  }
  walker(k, w * (w < 700 ? 0.34 : 0.42), floor + 34 * k);
}
