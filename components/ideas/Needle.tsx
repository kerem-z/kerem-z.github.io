"use client";

import { useCallback, useRef, useState } from "react";
import { clamp, dot, ease, film, line, mix, near, person, rect, rnd, seg, veil, type G, type Look } from "../story/art";
import { Story, Tell, type Step } from "../story/Story";
import story from "../story/story.module.css";
import styles from "./ideas.module.css";

const VERA: Look = { skin: "#d6a27c", hair: "#5b3524", bun: true, top: "#2f5c66", legs: "#33424c", shoes: "#1d1a1a", dress: true, collar: "#efe6d0" };

/** How bad the weather is, from 0 to 1. Nothing the reader does goes in here. */
function weather(z: number) {
  const bump = (a: number, b: number, c: number, d: number) => seg(z, a, b) * (1 - seg(z, c, d));
  return clamp(bump(1.4, 2, 2.5, 3) + 0.55 * bump(3.5, 4, 4.8, 5.2) + bump(4.7, 5.2, 9.4, 10));
}

const hex = (a: string, b: string, k: number) => {
  const p = (v: string) => [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16));
  const [A, B] = [p(a), p(b)];
  return `#${A.map((v, i) => Math.round(mix(v, B[i], k)).toString(16).padStart(2, "0")).join("")}`;
};

/** The dial. v = 0 is storm, v = 1 is fair. */
function dial(g: G, x: number, y: number, r: number, v: number, t: number, held = false) {
  dot(g, x + r * 0.06, y + r * 0.08, r * 1.2, "rgba(20,12,8,.35)");
  dot(g, x, y, r * 1.18, "#6d4426");
  dot(g, x, y, r * 1.07, "#c79a4b");
  dot(g, x, y, r, "#f6eeda");
  for (let i = 0; i <= 30; i++) {
    const a = Math.PI * (0.8 + (i / 30) * 1.4);
    const l = i % 5 ? 0.86 : 0.8;
    line(g, [[x + Math.cos(a) * r * l, y + Math.sin(a) * r * l], [x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92]], "#33291f", r * (i % 5 ? 0.012 : 0.026));
  }
  g.fillStyle = "#33291f";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `${r * 0.17}px Georgia, serif`;
  ["Storm", "Rain", "Fair"].forEach((s, i) => {
    const a = Math.PI * (0.95 + i * 0.55);
    g.fillText(s, x + Math.cos(a) * r * 0.53, y + Math.sin(a) * r * 0.56);
  });
  const a = Math.PI * (0.8 + 1.4 * clamp(v)) + (held ? 0 : Math.sin(t * 7) * 0.012);
  line(g, [[x - Math.cos(a) * r * 0.22, y - Math.sin(a) * r * 0.22], [x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78]], held ? "#b3372a" : "#1d1712", r * 0.045);
  dot(g, x, y, r * 0.075, "#c79a4b");
  g.textBaseline = "alphabetic";
}

function boat(g: G, x: number, y: number, k: number, a: number, light: number) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(k, k);
  line(g, [[2, -12], [2, -76]], "#3b2a1d", 3);
  g.fillStyle = "#efe4c8";
  g.beginPath();
  g.moveTo(6, -74);
  g.quadraticCurveTo(46, -44, 42, -18);
  g.lineTo(6, -18);
  g.fill();
  g.fillStyle = "#d8c8a4";
  g.beginPath();
  g.moveTo(-2, -66);
  g.quadraticCurveTo(-24, -40, -28, -18);
  g.lineTo(-2, -18);
  g.fill();
  g.fillStyle = "#a63f2c";
  g.beginPath();
  g.moveTo(-44, -14);
  g.lineTo(48, -14);
  g.quadraticCurveTo(38, 9, 24, 11);
  g.lineTo(-28, 11);
  g.quadraticCurveTo(-40, 4, -44, -14);
  g.fill();
  line(g, [[-44, -13], [48, -13]], "#e8d9b4", 3);
  if (light > 0) {
    const L = g.createRadialGradient(-34, -26, 1, -34, -26, 30);
    L.addColorStop(0, `rgba(255,214,130,${light})`);
    L.addColorStop(1, "rgba(255,214,130,0)");
    g.fillStyle = L;
    g.fillRect(-64, -56, 60, 60);
  }
  g.restore();
}

function lighthouse(g: G, x: number, y: number, k: number) {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.fillStyle = "#4a4d4e";
  g.beginPath();
  g.moveTo(-62, 14);
  g.quadraticCurveTo(-46, -16, -14, -12);
  g.quadraticCurveTo(30, -18, 60, 14);
  g.fill();
  const q = g.createLinearGradient(-18, 0, 18, 0);
  q.addColorStop(0, "#a89f90");
  q.addColorStop(0.6, "#f0e8d8");
  q.addColorStop(1, "#cfc6b5");
  g.fillStyle = q;
  g.beginPath();
  g.moveTo(-17, -10);
  g.lineTo(-11, -134);
  g.lineTo(11, -134);
  g.lineTo(17, -10);
  g.fill();
  for (const [a, b] of [[-46, -76], [-104, -128]]) {
    g.fillStyle = "#a63f2c";
    g.beginPath();
    const wd = (v: number) => 17 + ((v + 10) / 124) * 6;
    g.moveTo(-wd(a), a);
    g.lineTo(-wd(b), b);
    g.lineTo(wd(b), b);
    g.lineTo(wd(a), a);
    g.fill();
  }
  rect(g, -15, -138, 30, 5, "#2c2b2b");
  rect(g, -9, -156, 18, 18, "#d9c27f");
  g.fillStyle = "#2c2b2b";
  g.beginPath();
  g.moveTo(-14, -156);
  g.lineTo(0, -170);
  g.lineTo(14, -156);
  g.fill();
  g.restore();
}

function draw(g: G, w: number, h: number, z: number, t: number, hold: number | null) {
  const phone = w < 860;
  const s = phone ? Math.min(w / 600, h / 780) : Math.min(h / 640, w / 1240);
  const cx = phone ? w / 2 : w * 0.755;
  const gy = h * (phone ? 0.86 : 0.8);
  const bad = weather(z);
  const dawn = seg(z, 9.5, 10);
  const calm = dawn > 0 ? "#e9b98c" : "#9cc3cf";
  const S = g.createLinearGradient(0, 0, 0, gy);
  S.addColorStop(0, hex(dawn > 0 ? "#8fb0c4" : "#7fb0c2", "#2b3440", bad));
  S.addColorStop(1, hex(dawn > 0.5 ? calm : "#efe3c6", "#76808a", bad));
  g.fillStyle = S;
  g.fillRect(0, 0, w, h);
  // Clouds
  for (let i = 0; i < 26; i++) {
    const x = ((rnd(i) * w * 1.5 + t * (6 + bad * 46) * (0.6 + rnd(i + 3))) % (w * 1.5)) - w * 0.25;
    const y = (0.04 + rnd(i + 9) * 0.3) * h;
    const r = (0.06 + rnd(i + 5) * 0.09) * h * (0.5 + bad);
    g.globalAlpha = i < 6 ? 0.5 : bad * 0.75;
    const c = hex("#fbf6ea", i % 2 ? "#39424e" : "#4d5762", bad);
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(x, y, r * 2.2, r * 0.6, 0, 0, 7);
    g.ellipse(x + r * 0.7, y - r * 0.3, r * 1.1, r * 0.62, 0, 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
  const sea = (y: number, a: number, l: number, v: number, c: string) => {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w + 10; x += 10) {
      const q = x / (l * s) - t * v;
      g.lineTo(x, y - (Math.pow(0.5 + 0.5 * Math.sin(q), 2) + 0.35 * Math.sin(q * 0.43 + 1)) * a);
    }
    g.lineTo(w, h);
    g.fill();
  };
  const A = (5 + bad * 26) * s;
  sea(gy - 66 * s, A * 0.4, 44, 0.8, hex("#7fa9ad", "#4a5a64", bad));
  lighthouse(g, cx + 238 * s, gy - 52 * s, s * 1.05);
  // The beam: the one thing that Vera can change
  const lamp = seg(z, 8.4, 8.9) * (1 - seg(z, 9.6, 9.95));
  if (lamp > 0) {
    const lx = cx + 238 * s;
    const ly = gy - 52 * s - 147 * 1.05 * s;
    const target = [cx + 112 * s, gy - 30 * s];
    const base = Math.atan2(target[1] - ly, target[0] - lx);
    const a = base + Math.sin(t * 0.5) * 0.12;
    const B = g.createRadialGradient(lx, ly, 0, lx, ly, 560 * s);
    B.addColorStop(0, `rgba(255,236,178,${0.85 * lamp})`);
    B.addColorStop(1, "rgba(255,236,178,0)");
    g.fillStyle = B;
    g.beginPath();
    g.moveTo(lx, ly);
    g.arc(lx, ly, 560 * s, a - 0.17, a + 0.17);
    g.fill();
  }
  const out = seg(z, 3.5, 4);
  const home = seg(z, 8.7, 9.9);
  const bx = cx + mix(mix(96, 172, out), 104, home) * s;
  const roll = Math.sin(t * 1.3) * (0.03 + bad * 0.17);
  boat(g, bx, gy - (26 + Math.sin(t * 1.3 + 1) * (2 + bad * 11)) * s, s * mix(0.78, 0.6, out * (1 - home)), roll, bad * 0.8);
  sea(gy - 22 * s, A * 0.7, 62, 1.1, hex("#5c9099", "#35454f", bad));

  g.save();
  g.translate(cx, gy);
  g.scale(s, s);
  const F = 8;
  // Quay
  rect(g, -(w / s) * 1.5, F, (w / s) * 1.5 + 44, 900, hex("#a8977b", "#565752", bad * 0.7));
  g.strokeStyle = "rgba(30,24,16,.2)";
  g.lineWidth = 1.2;
  for (let r = 0; r < 8; r++) for (let i = -40; i < 1; i++) g.strokeRect(i * 46 + (r % 2) * 23 - 25, F + r * 24, 46, 24);
  rect(g, -(w / s) * 1.5, F - 5, (w / s) * 1.5 + 50, 11, hex("#cdbb99", "#7a7a72", bad * 0.7), 2);
  // The house, open like a doll's house
  g.fillStyle = "#7c3f2e";
  g.beginPath();
  g.moveTo(-300, -246);
  g.lineTo(-132, -338);
  g.lineTo(36, -246);
  g.fill();
  for (let i = 1; i < 6; i++) line(g, [[-132 - i * 27, -338 + i * 15], [-132 + i * 27, -338 + i * 15]], "rgba(0,0,0,.17)", 2);
  rect(g, -286, -250, 308, 258, "#e6dcc6");
  const W = g.createRadialGradient(-150, -160, 10, -140, -130, 230);
  W.addColorStop(0, hex("#f4d79b", "#f2c878", bad));
  W.addColorStop(1, hex("#c99f62", "#7c5530", bad));
  g.fillStyle = W;
  g.fillRect(-274, -240, 284, 244);
  rect(g, -274, -4, 284, 10, "#5c3d28");
  // Window
  rect(g, -262, -196, 64, 78, "#5c3d28");
  rect(g, -257, -191, 54, 68, hex("#a9ced4", "#434e59", bad));
  line(g, [[-230, -191], [-230, -123]], "#5c3d28", 3);
  // Table, notebook, lamp
  rect(g, -262, -74, 74, 8, "#5c3d28", 2);
  line(g, [[-254, -70], [-254, -4]], "#5c3d28", 6);
  line(g, [[-196, -70], [-196, -4]], "#5c3d28", 6);
  rect(g, -246, -80, 36, 6, "#f6eeda", 1);
  line(g, [[-150, -240], [-150, -214]], "#3a2a1e", 2.5);
  g.fillStyle = "#3a2a1e";
  g.beginPath();
  g.moveTo(-172, -198);
  g.quadraticCurveTo(-150, -226, -128, -198);
  g.fill();
  // The needle follows the air, unless somebody holds it
  const early = clamp(Math.max(weather(z + 0.35), bad));
  let v = 1 - early * 0.93;
  const asks = seg(z, 4.6, 4.85) * (1 - seg(z, 9.3, 9.6));
  const held = hold !== null && z > 4.6;
  if (held) v = mix(v, hold, z < 9.3 ? asks : 1);
  else if (z > 9.3) v = 0.95;
  dial(g, -36, -148, 33, v, t, held && z < 9.6);
  const touch = near(z, 5, 0.3);
  person(g, mix(-150, -88, Math.max(touch, near(z, 1, 0.25), near(z, 10, 0.3) * 0.5)), -4, VERA, {
    reach: touch > 0.6 ? [32, -134] : undefined,
    pose: "point",
    nod: near(z, 1, 0.3) > 0.5 || touch > 0.5 ? -0.06 : 0.06,
    walk: z * 9,
    amp: Math.min(0.5, Math.abs(z - Math.round(z)) * 1.4) * (z < 1.2 || (z > 4 && z < 6) ? 1 : 0),
    t,
  });
  g.restore();

  // Rain in front of everything, but not inside the house
  if (bad > 0.02) {
    g.save();
    g.beginPath();
    g.rect(0, 0, w, h);
    g.rect(cx + 10 * s, gy - 240 * s, -284 * s, 244 * s);
    g.clip("evenodd");
    g.strokeStyle = `rgba(214,226,232,${0.42 * bad})`;
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 0; i < 230; i++) {
      const y = ((rnd(i) * h * 1.2 + t * (760 + rnd(i + 7) * 380)) % (h * 1.2)) - h * 0.1;
      const x = ((rnd(i + 300) * w * 1.3 + y * 0.28) % (w * 1.3)) - w * 0.1;
      g.moveTo(x, y);
      g.lineTo(x + 6, y + 21);
    }
    g.stroke();
    g.restore();
  }

  // Large pictures over the scene
  const over = (a: number, f: () => void) => {
    if (a <= 0) return;
    g.save();
    g.globalAlpha = a;
    g.translate(cx, h * (phone ? 0.66 : 0.5));
    const k = phone ? Math.min(w / 470, h / 760) : Math.min(h / 600, w / 1080);
    g.scale(k, k);
    rect(g, -204, -174, 420, 360, "rgba(16,18,22,.34)", 3);
    rect(g, -210, -180, 420, 360, "#f8f1df", 3);
    g.fillStyle = "#2a2a2a";
    g.textAlign = "center";
    f();
    g.restore();
  };
  // Her notebook: 31 years of needles and wind
  over(seg(z, 2.55, 2.85) * (1 - seg(z, 3.3, 3.55)), () => {
    line(g, [[-160, 130], [170, 130]], "#2a2a2a", 1.6);
    line(g, [[-160, 130], [-160, -130]], "#2a2a2a", 1.6);
    g.font = "italic 16px Georgia, serif";
    g.fillText("needle", 4, 158);
    g.save();
    g.translate(-178, 0);
    g.rotate(-Math.PI / 2);
    g.fillText("wind on the next day", 0, 0);
    g.restore();
    const n = ease(seg(z, 2.6, 3)) * 150;
    for (let i = 0; i < n; i++) {
      const u = rnd(i + 2);
      const e = rnd(i + 70) + rnd(i + 140) + rnd(i + 210) - 1.5;
      dot(g, -140 + u * 296, clamp(-104 + u * 214 + e * 66, -122, 124), 3.3, hex("#a63f2c", "#2f5c66", u));
    }
  });
  const graph = (cut: number) => {
    const node = (x: number, y: number, a: string, c: string) => {
      g.font = "21px Georgia, serif";
      const wd = g.measureText(a).width + 34;
      rect(g, x - wd / 2, y - 23, wd, 44, c, 22);
      g.fillStyle = "#fffaf0";
      g.fillText(a, x, y + 6);
    };
    const arrow = (x1: number, y1: number, x2: number, y2: number, a: number) => {
      const l = Math.hypot(x2 - x1, y2 - y1);
      g.save();
      g.globalAlpha *= a;
      g.translate(x1, y1);
      g.rotate(Math.atan2(y2 - y1, x2 - x1));
      line(g, [[0, 0], [l, 0]], "#2a2a2a", 2.6);
      line(g, [[l - 11, -7], [l, 0], [l - 11, 7]], "#2a2a2a", 2.6);
      g.restore();
    };
    arrow(-22, -76, -92, 38, 1 - 0.86 * cut);
    arrow(22, -76, 92, 38, 1);
    if (cut > 0) line(g, [[-78, -30], [mix(-78, -38, cut), mix(-30, -8, cut)]], "#b3372a", 4);
    node(0, -102, "air pressure", "#2f5c66");
    node(-100, 66, "needle", cut > 0.5 ? "#b3372a" : "#6d4426");
    node(100, 66, "storm", "#3d4650");
    g.fillStyle = "#2a2a2a";
    g.font = "italic 17px Georgia, serif";
    g.fillText(cut > 0.5 ? "she holds the needle" : "she looks at the needle", 0, 144);
  };
  over(seg(z, 6.6, 6.85) * (1 - seg(z, 8.25, 8.5)), () => graph(seg(z, 7.35, 7.8)));
  veil(g, w, h, hex("#d9dccf", "#aab2b5", bad), 0.95);
  film(g, w, h, t, 0.45, 0.45);
}

function Hold({ onHold }: { onHold: (v: number | null) => void }) {
  const [v, setV] = useState<number | null>(null);
  return (
    <>
      <p>Go on, take the needle. Put it where you want.</p>
      <label className={styles.slider}>
        <span>
          <i>Storm</i> <i>Fair</i>
        </span>
        <input
          type="range"
          min={0}
          max={100}
          value={v ?? 8}
          aria-label="Position of the needle"
          onChange={(e) => {
            const x = +e.target.value;
            setV(x);
            onHold(x / 100);
          }}
        />
      </label>
      <div className={story.answer} aria-live="polite">
        <Tell key={v === null ? "a" : v > 66 ? "b" : v > 30 ? "c" : "d"}>
          {v === null
            ? "(She has a small screwdriver. She is not proud of it.)"
            : v > 66
              ? "The needle says fair. (Now look at the sea. (The sea has not read it.))"
              : v > 30
                ? "Rain, says the needle. (You are trying to make a deal. The sky does not make deals.)"
                : "Storm. Now the needle is right again. (Not because of the storm. Because of you.)"}
        </Tell>
      </div>
    </>
  );
}

export function NeedleStory({ children }: { children: React.ReactNode }) {
  const hold = useRef<number | null>(null);
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => draw(g, w, h, z, t, hold.current), []);
  const onHold = useCallback((v: number | null) => {
    hold.current = v;
  }, []);
  const steps: Step[] = [
    {
      kind: "title",
      body: (
        <>
          <h1>The needle and the storm</h1>
          <Tell>A story about a woman who wanted good weather. (Please scroll. The wind is still quiet.)</Tell>
        </>
      ),
    },
    { panel: true, body: <Tell>This is Vera. She looks after a small harbor, and on her wall there is a barometer. (It was there before her. It is the only thing in the house that never asked for anything.)</Tell> },
    { panel: true, body: <Tell>When the needle falls, a storm comes. Not always at once, but it comes. (The boats know this, too. They look at Vera’s window. (Vera looks at the wall.))</Tell> },
    { panel: true, body: <Tell note={<>The points are generated, not measured. Vera and her harbor are invented.</>}>For thirty-one years she wrote down the needle, and the wind of the next day. You could give this notebook to a machine. It would be very good at storms. (It would never have to see one.)</Tell> },
    { panel: true, body: <Tell>One evening her brother is late, out on the water, and the needle begins to fall. Vera thinks: every storm came after a low needle. So if the needle were not low… (You see where this is going. (She was tired. Be kind.))</Tell> },
    { panel: true, body: <Hold onHold={onHold} /> },
    { panel: true, kind: "quote", body: <p>To see a low needle is one thing. To make it low is another.</p> },
    { panel: true, body: <Tell>The air is heavy or light. The needle listens to the air, and the storm listens to the air. They never spoke to each other. (Thirty-one years on the same page, and they never met.)</Tell> },
    { panel: true, body: <Tell note={<>In the notation of Judea Pearl, P(storm | needle low) is large, but P(storm | do(needle low)) is only P(storm).</>}>When she holds the needle, she cuts one arrow, and it is not the arrow to the storm. A model can show you which needle it watches. (This is useful.) It cannot promise that the needle is a handle. (This is where people buy screwdrivers.)</Tell> },
    { panel: true, body: <Tell>So she puts the needle down and goes to light the lamp. It does nothing to the wind. (But a boat can see it. (That arrow is real. She checked it many times, with her own brother.))</Tell> },
    { panel: true, body: <Tell>In the morning the sea is flat, her brother is asleep in a chair, and the sun is shining. The needle says fair. (It would be nice to stop here. (But somebody should take a look at that needle.))</Tell> },
  ];
  return (
    <Story steps={steps} draw={scene} theme={{ "--story-ink": "#1f2428", "--story-back": "#f8f1df", "--story-panel": "rgba(248,241,223,.9)" } as React.CSSProperties}>
      {children}
    </Story>
  );
}
