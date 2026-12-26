"use client";

import { glasses, wheel } from "./extra";
import { useCallback, useEffect, useRef, useState } from "react";
import { cat, clamp, closeUp, dot, ease, film, line, mix, near, pen, person, rect, rnd, seg, veil, type G, type Look } from "./art";
import { Story, Tell, type Step } from "./Story";
import styles from "./story.module.css";

const GRAY: Look = { skin: "#d8d8d8", hair: "#3a3a3a", top: "#6b6b6b", legs: "#474747", shoes: "#2a2a2a", dress: true, bun: true, collar: "#ececec" };
const COLOR: Look = { ...GRAY, skin: "#adadad", hair: "#343434", top: "#d8d8d8", legs: "#999999", shoes: "#404040", collar: "#fdfdfd" };
/** The philosopher who wrote the story. */
const FRANK: Look = { skin: "#b5b5b5", hair: "#575757", cut: "slick", top: "#555555", legs: "#454545", shoes: "#1d1d1d", shirt: "#eaeaea", tie: "#8a2f22" };
const FRANK_GRAY: Look = { ...FRANK, skin: "#d2d2d2", hair: "#4e4e4e", top: "#565656", legs: "#3e3e3e", shoes: "#1d1d1d", shirt: "#ededed", tie: "#2b2b2b" };
const RED = "#d8161c";

/** The three color cells of the eye: peak in nanometers, width, height. */
const CONES = [
  [420, 24, 0.86],
  [530, 38, 1],
  [560, 42, 1],
];

function room(g: G, z: number, t: number) {
  // Light of the lamp on the wall
  const W = g.createRadialGradient(20, -150, 10, 20, -170, 620);
  W.addColorStop(0, "#e6e6e6");
  W.addColorStop(0.45, "#bdbdbd");
  W.addColorStop(1, "#7f7f7f");
  g.fillStyle = W;
  g.fillRect(-4000, -2000, 8000, 1996);
  for (let i = 1; i < 9; i++) line(g, [[-4000, i * i * 3.2], [4000, i * i * 3.2]], "rgba(0,0,0,.13)", 1);
  for (let i = -14; i < 15; i++) line(g, [[i * 60, 0], [i * 118, 200]], "rgba(0,0,0,.1)", 1);
  // The philosopher, in a round picture like in an old film
  const iris = near(z, 3, 0.3);
  if (iris > 0) {
    g.save();
    g.beginPath();
    g.arc(4, -304, 104 * iris, 0, 7);
    g.fillStyle = "#2a2a2a";
    g.fill();
    g.lineWidth = 5;
    g.strokeStyle = "#1a1a1a";
    g.stroke();
    g.clip();
    const L = g.createRadialGradient(46, -330, 4, 30, -310, 130);
    L.addColorStop(0, "#c9c9c9");
    L.addColorStop(1, "#4a4a4a");
    g.fillStyle = L;
    g.fillRect(-110, -420, 230, 230);
    person(g, -40, -170, FRANK_GRAY, { k: 1.22, sit: true, reach: [54 + Math.sin(t * 6) * 2.5, -88], far: [40, -86], pose: "pen", tool: pen("#111"), nod: 0.17, lean: 0.12, t });
    rect(g, 2, -277, 140, 8, "#1f1f1f");
    rect(g, 14, -281, 34, 4, "#f2f2f2");
    g.restore();
  }
  // Shelf
  rect(g, -262, -318, 128, 318, "#8d8d8d");
  for (let r = 0; r < 5; r++) {
    rect(g, -255, -311 + r * 62, 114, 54, "#6f6f6f");
    let x = -253;
    for (let i = 0; x < -152; i++) {
      const w = 7 + rnd(r * 31 + i) * 9;
      const h = 34 + rnd(r * 17 + i * 3) * 16;
      const v = Math.round(90 + rnd(r * 7 + i * 5) * 140);
      rect(g, x, -257 + r * 62 - h, w, h, `rgb(${v},${v},${v})`);
      x += w + 1.5;
    }
  }
  // Notes: at the end they cover the wall.
  const many = seg(z, 6.2, 7.2) * 74;
  for (let i = 0; i < many; i++) {
    const x = -118 + rnd(i) * 268;
    const y = -425 + rnd(i + 90) * 285;
    g.save();
    g.translate(x, y);
    g.rotate((rnd(i + 40) - 0.5) * 0.3);
    const k = ease(clamp(many - i));
    g.scale(k, k);
    rect(g, -21, -26, 42, 52, i % 4 ? "#f4f4f4" : "#e2e2e2");
    for (let j = 0; j < 5; j++) line(g, [[-15, -17 + j * 8], [j === 4 ? 2 : 14 - rnd(i + j) * 9, -17 + j * 8]], "#8a8a8a", 1.6);
    g.restore();
  }
  // The chart above the desk
  const show = seg(z, 3.4, 3.9) * (1 - seg(z, 6.3, 6.8));
  if (show > 0) {
    g.globalAlpha = show;
    rect(g, -112, -408, 256, 196, "#f7f7f7");
    const X = (n: number) => -96 + ((n - 380) / 350) * 224;
    const light = seg(z, 3.5, 4) * (1 - seg(z, 5.4, 5.8));
    g.globalAlpha = show * light;
    for (let i = 0; i < 112; i++) {
      const v = Math.round(125 + 85 * Math.sin(i * 0.07 + 1));
      rect(g, -96 + i * 2, -246, 2.4, 20, `rgb(${v},${v},${v})`);
    }
    g.fillStyle = "#1c1c1c";
    g.font = "13px Georgia, serif";
    g.textAlign = "right";
    line(g, [[X(700), -392], [X(700), -226]], "#1c1c1c", 1.6);
    g.fillText("700 nm", X(700) - 6, -382);
    const wave = 1 - seg(z, 4.4, 4.8);
    g.globalAlpha = show * light * wave;
    const pts: number[][] = [];
    for (let x = 0; x <= 172; x += 2) pts.push([-96 + x, -315 + Math.sin(x * 0.16 - t * 5) * 26]);
    line(g, pts, "#1c1c1c", 2.4);
    const grow = seg(z, 4.5, 5.2);
    g.globalAlpha = show * light;
    if (grow > 0)
      CONES.forEach(([m, s, a], j) => {
        const p: number[][] = [];
        for (let n = 380; n <= 380 + 350 * grow; n += 4) p.push([X(n), -250 - a * 118 * Math.exp(-((n - m) ** 2) / (2 * s * s * (n > m ? 1.6 : 1)))]);
        line(g, p, ["#9a9a9a", "#6a6a6a", "#1c1c1c"][j], j === 2 ? 3.4 : 2);
      });
    // Cars, flowers, warmth
    const life = seg(z, 5.5, 5.9);
    if (life > 0) {
      g.globalAlpha = show * life;
      line(g, [[-68, -236], [-68, -300]], "#444", 5);
      rect(g, -83, -376, 30, 78, "#444", 6);
      [0, 1, 2].forEach((i) => dot(g, -68, -362 + i * 25, 9, i ? "#777" : "#dedede"));
      g.fillStyle = "#6a6a6a";
      g.beginPath();
      g.moveTo(16, -262);
      g.bezierCurveTo(-52, -310, -14, -368, 16, -334);
      g.bezierCurveTo(46, -368, 84, -310, 16, -262);
      g.fill();
      rect(g, 100, -372, 14, 104, "#fff", 7);
      line(g, [[107, -262], [107, -300 - Math.sin(t * 2) * 3]], "#6a6a6a", 7);
      dot(g, 107, -258, 13, "#6a6a6a");
      g.strokeStyle = "#444";
      g.lineWidth = 2;
      g.strokeRect(100, -372, 14, 104);
    }
    g.globalAlpha = 1;
  }
  // Desk, chair, lamp
  line(g, [[-112, -52], [-112, 0]], "#5a5a5a", 7);
  line(g, [[-128, -110], [-124, -52], [-86, -52]], "#5a5a5a", 8);
  line(g, [[-80, -48], [-80, 0]], "#5a5a5a", 6);
  rect(g, -58, -88, 150, 10, "#5a5a5a", 2);
  line(g, [[-48, -80], [-48, 0]], "#5a5a5a", 8);
  line(g, [[82, -80], [82, 0]], "#5a5a5a", 8);
  line(g, [[70, -90], [74, -132], [50, -156]], "#333", 4);
  g.fillStyle = "#333";
  g.beginPath();
  g.moveTo(58, -166);
  g.lineTo(22, -150);
  g.lineTo(46, -132);
  g.fill();
  const G1 = g.createRadialGradient(20, -112, 2, 20, -112, 90);
  G1.addColorStop(0, "rgba(255,255,255,.75)");
  G1.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = G1;
  g.beginPath();
  g.arc(20, -112, 90, 0, 7);
  g.fill();
  for (let i = 0; i < 3; i++) rect(g, -20 + i * 3, -96 - i * 7, 46, 7, ["#444", "#999", "#c9c9c9"][i], 1);
}

function outside(g: G, w: number, h: number, z: number, t: number, s: number, cx: number, gy: number) {
  const sky = g.createLinearGradient(0, 0, 0, h * 0.75);
  sky.addColorStop(0, "#c3c3c3");
  sky.addColorStop(1, "#e8e8e8");
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  dot(g, w * 0.86, h * 0.2, h * 0.05, "#f3f3f3");
  const hill = (y: number, a: number, c: string, o: number) => {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w + 12; x += 12) g.lineTo(x, y + Math.sin(x / (170 * s) + o) * a);
    g.lineTo(w, h);
    g.fill();
  };
  hill(h * 0.6, h * 0.035, "#b5b5b5", 1);
  hill(h * 0.68, h * 0.03, "#9c9c9c", 3);
  // The gray house, with the door still open
  g.save();
  g.translate(cx + 190 * s, h * 0.7);
  g.scale(s * 0.62, s * 0.62);
  rect(g, -120, -190, 240, 200, "#a5a5a5");
  g.fillStyle = "#6f6f6f";
  g.beginPath();
  g.moveTo(-142, -186);
  g.lineTo(0, -270);
  g.lineTo(142, -186);
  g.fill();
  rect(g, -26, -118, 58, 126, "#2b2b2b");
  g.fillStyle = "#8b8b8b";
  g.beginPath();
  g.moveTo(-26, -118);
  g.lineTo(-62, -104);
  g.lineTo(-62, 18);
  g.lineTo(-26, 8);
  g.fill();
  g.restore();
  hill(h * 0.78, h * 0.02, "#858585", 5);
  const poppy = (i: number) => {
    const d = (i + 0.5) / 230;
    const y = mix(h * 0.72, h * 1.02, Math.pow(d, 1.25));
    const k = mix(0.16, 1, d) * s;
    const x = rnd(i + 5) * w;
    const sway = Math.sin(t * 1.3 + x * 0.01 + i) * 4 * k;
    line(g, [[x, y], [x + sway, y - 34 * k]], "#656565", 2.6 * k);
    const bx = x + sway;
    const by = y - 38 * k;
    dot(g, bx - 6 * k, by, 8 * k, "#c80f17");
    dot(g, bx + 6 * k, by, 8 * k, "#e0252a");
    dot(g, bx, by + 2.5 * k, 8 * k, RED);
    dot(g, bx, by, 3 * k, "#191919");
  };
  const walk = seg(z, 12.6, 15.4);
  const mx = cx + mix(120, -60, walk) * s;
  const moving = Math.min(1, Math.abs(z - Math.round(z)) * 5) * (z > 12.6 ? 1 : 0);
  for (let i = 0; i < 175; i++) poppy(i);
  person(g, mx, gy, COLOR, { k: s, face: -1, walk: walk * 26, amp: moving * 0.7, reach: moving > 0.4 ? undefined : [40, -66], pose: "open", nod: 0.12, t });
  cat(g, mx + 74 * s, gy + 5, "#3c3c3c", { k: s, face: -1, walk: walk * 30, amp: moving, t });
  const frank = seg(z, 13.3, 13.9);
  if (frank > 0) {
    g.globalAlpha = frank;
    const doubt = near(z, 14.1, 0.35);
    person(g, cx + 172 * s, gy - 34 * s, FRANK, { k: s * 0.92, face: -1, reach: doubt > 0.3 ? [mix(10, 14, doubt), mix(-70, -148, doubt)] : undefined, pose: "relax", nod: 0.1 + Math.sin(t * 1.6) * 0.07 * doubt, t });
    g.globalAlpha = 1;
  }
  for (let i = 175; i < 230; i++) poppy(i);
}

const DOOR = [212, -108];

function draw(g: G, w: number, h: number, z: number, t: number) {
  const phone = w < 860;
  const s = phone ? Math.min(w / 540, h / 760) : Math.min(h / 640, w / 1060);
  const cx = phone ? w / 2 : w * 0.73;
  const gy = h * (phone ? 0.95 : 0.88);
  if (z < 11.5) {
    const open = seg(z, 9.35, 10);
    const into = Math.pow(seg(z, 9.7, 10.55), 2);
    const slow = seg(z, 0, 2) * 0.06;
    const k = s * (1 + slow + into * 24);
    g.fillStyle = "#d2d2d2";
    g.fillRect(0, 0, w, h);
    g.save();
    g.save();
    const to = [phone ? w / 2 : w * 0.7, h * (phone ? 0.62 : 0.5)];
    closeUp(g, near(z, 2), cx - 86 * s, gy - 118 * s, to[0], to[1], phone ? 1.9 : 2.3);
    closeUp(g, near(z, 8.98, 0.16), cx + 172 * s, gy - 104 * s, to[0], to[1], phone ? 1.9 : 2.5);
    // The camera walks into the door.
    const dx = cx + DOOR[0] * s;
    const dy = gy + DOOR[1] * s;
    g.translate(mix(dx, w / 2, into), mix(dy, h / 2, into));
    g.scale(k, k);
    g.translate(-DOOR[0], -DOOR[1]);
    rect(g, -4000, 0, 8000, 2000, "#a9a9a9");
    rect(g, -4000, -4, 8000, 5, "#8f8f8f");
    room(g, z, t);
    // Door
    rect(g, 160, -224, 104, 224, "#5c5c5c");
    rect(g, 168, -216, 88, 216, open > 0 ? RED : "#5c5c5c");
    const crack = seg(z, 7.5, 8);
    const fold = Math.cos(open * 1.4);
    const lean = Math.sin(open * 1.4) * 16;
    g.fillStyle = "#8e8e8e";
    g.beginPath();
    g.moveTo(256, -216);
    g.lineTo(256 - 88 * fold, -216 - lean);
    g.lineTo(256 - 88 * fold, lean);
    g.lineTo(256, 0);
    g.fill();
    dot(g, 256 - 76 * fold, -100, 4.5, "#2f2f2f");
    if (crack > 0 && open < 0.02) {
      g.globalAlpha = crack * (0.75 + 0.25 * Math.sin(t * 3));
      line(g, [[168, 0], [168, -216], [256, -216]], "#fff", 2.5);
      g.globalAlpha = 1;
    }
    const go = seg(z, 8.2, 8.9);
    if (go < 0.02) person(g, -98, 0, GRAY, { sit: true, reach: [51, -92], far: [46, -90], pose: Math.sin(t * 0.7) > 0.8 ? "point" : "relax", lean: 0.07, nod: 0.13 + Math.sin(t * 0.8) * 0.03, t });
    else person(g, mix(-60, 142, go), 0, GRAY, { walk: go * 14, amp: go < 0.98 ? 0.75 : 0, reach: go > 0.93 ? [mix(14, 36, seg(go, 0.93, 1)), mix(-66, -100, seg(go, 0.93, 1))] : undefined, pose: go > 0.93 ? "grip" : "relax", t });
    cat(g, mix(-8, 72, seg(z, 8.7, 9.4)), 0, "#2c2c2c", { t, walk: z * 20, amp: go > 0.05 && z < 9.4 ? 0.8 : 0 });
    g.restore();
    g.restore();
    veil(g, w, h, "#c6c6c6", 0.9 * (1 - into));
    film(g, w, h, t, 1 - into, 0.6);
    if (into > 0.9) {
      g.globalAlpha = clamp((into - 0.9) * 10);
      g.fillStyle = RED;
      g.fillRect(0, 0, w, h);
      g.globalAlpha = 1;
    }
    return;
  }
  outside(g, w, h, z, t, s, cx, gy);
  film(g, w, h, t, 0.45, 0.35);
  // The red closes to one flower.
  const r = Math.pow(1 - seg(z, 11.55, 12.35), 2) * Math.hypot(w, h);
  if (r > 1) dot(g, cx - 90 * s, gy - 30 * s, r, RED);
}

function Question() {
  const [a, setA] = useState<"yes" | "no" | null>(null);
  return (
    <>
      <p>So here is the question. Did Mary learn something new?</p>
      <div className={styles.choices}>
        <button type="button" aria-pressed={a === "yes"} onClick={() => setA("yes")}>
          Yes
        </button>
        <button type="button" aria-pressed={a === "no"} onClick={() => setA("no")}>
          No
        </button>
      </div>
      <div className={styles.answer} aria-live="polite">
        {a === "yes" ? (
          <Tell>
            Then something about red was not on her list. But her list had every physical fact. So there is more in the world than the physical facts. (This is what Frank Jackson wanted to show. (It is a lot to carry for one field of flowers.))
          </Tell>
        ) : a === "no" ? (
          <Tell>
            Then maybe she only got a new skill. Now she can remember red, and imagine it, and find it again. (David Lewis and Laurence Nemirow said something like this.) Or she met an old fact in new clothes. (You can also know a friend for years by letters, and then see the face.)
          </Tell>
        ) : (
          <Tell>(You have to press one. I will not tell anyone.)</Tell>
        )}
      </div>
    </>
  );
}

const DARK = "#1c1c1c";
const STEPS: Step[] = [
  {
    kind: "title",
    body: (
      <>
        <h1>What Mary had not seen</h1>
        <Tell>A story with one color in it. (Please scroll. The color comes late.)</Tell>
      </>
    ),
  },
  { body: <Tell>Mary lives in a gray room. (It is not a sad room. It has a desk, a lamp, a cat, and a very good library.)</Tell> },
  { body: <Tell>Everything in the room is black, or white, or something in between. (The books too. Mary too. (The cat was the easy part.))</Tell> },
  { body: <Tell note={<>He is Frank Jackson. He wrote two short papers about her. Both are at the end of this page.</>}>She has never been outside. (Do not ask me who does this to a person. A philosopher called Frank did it, in 1982, and nobody called the police.)</Tell> },
  { body: <Tell>So Mary reads. She reads that there is a light with a wavelength of about 700 nanometers, and that people outside call it red. (She writes the word down. It is a short word. It looks like all the other words.)</Tell> },
  { body: <Tell note={<>The peaks are near 420, 530, and 560 nanometers. So the third kind is called “red”, but it likes yellow-green most.</>}>She reads about the eye. It has three kinds of cells for color, and each kind likes some light more than other light. (She can draw the curves from memory. She is proud of the third one. (The cat is not interested.))</Tell> },
  { body: <Tell>She reads about people. They stop their cars for red. They give it to each other in February. They say that it is warm. (It is not warm. She looked it up.)</Tell> },
  { scene: wheel, body: <Tell note={<>If the space of colors has a symmetry, then no list of relations can say which color is which. The real one is probably uneven enough. You can try it under the story.</>}>One night she has a bad thought. Her notes say how the colors stand to each other: nearer, farther, opposite. What if one turned the whole circle? Every line in the notebook would still be true. (She measures again, and finds that the circle is a little uneven. (She sleeps better. She should not.))</Tell> },
  { body: <Tell>And one evening there is nothing left to read. Mary knows every fact about red: the light, the eye, the brain, the cars. (Every single one. You have to give me this part. (I know. It is a big part. Most of the argument is hiding in it.))</Tell> },
  { kind: "quote", body: <p>If it can be written down, Mary knows it.</p> },
  { body: <Tell>Then the door makes a small sound. Mary stands up. The cat stands up. She puts her hand on the handle and thinks: I already know what is out there. (And she could write you the whole list.)</Tell> },
  { kind: "blank" },
  { kind: "word", ink: "#fff", body: <p>Oh.</p> },
  { panel: true, body: <Tell>That is all she says. (The cat says nothing. Cats do not see red very well, so for the cat this is a normal Tuesday.)</Tell> },
  { panel: true, body: <Question /> },
  { panel: true, body: <Tell note={<>He came to think that the physical story is the whole story, and that the feeling of learning something new misleads us.</>}>Many years later, Frank changed his mind about his own story. (Really. He still found it beautiful. He just thought that it had to be wrong somewhere. (He did not ask Mary.))</Tell> },
  { scene: glasses, body: <Tell note={<>Knut Nordby, “Vision in a complete achromat: a personal account”, 1990. The sentence is his, and I shortened it. The whole one is under the story.</>}>And there was a real one. Knut studied the eye, and he knew the physics of colors as well as anybody. He never saw one. He was born that way, and daylight hurt him. He wrote that nothing of all this could help him to understand what colors are. (He was not an argument. (He was a man with very dark glasses, and people kept asking him what red is.))</Tell> },
  { panel: true, body: <Tell>Mary did not go back to her books that day. But she left the door open. (For the cat.)</Tell> },
];

export function MaryStory({ children }: { children: React.ReactNode }) {
  const gray = useRef<boolean | null>(null);
  // No color anywhere on the page before the door opens, so the site header waits too.
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => {
    const now = z < 9.6;
    if (gray.current !== now) {
      gray.current = now;
      const bar = document.querySelector<HTMLElement>("body > header");
      if (bar) bar.style.filter = now ? "grayscale(1)" : "";
    }
    draw(g, w, h, z, t);
  }, []);
  useEffect(
    () => () => {
      const bar = document.querySelector<HTMLElement>("body > header");
      if (bar) bar.style.filter = "";
    },
    [],
  );
  return (
    <Story
      steps={STEPS}
      draw={scene}
      color={9.3}
      theme={{ "--story-ink": DARK, "--story-back": "#fff", "--story-panel": "rgba(250,250,250,.88)" } as React.CSSProperties}
    >
      {children}
    </Story>
  );
}
