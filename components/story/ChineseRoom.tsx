"use client";

import { press, storm } from "./extra";
import { useCallback, useRef, useState } from "react";
import { clamp, closeUp, dot, ease, film, line, mix, near, pen, person, rect, rnd, seg, veil, type G, type Look } from "./art";
import { Story, Tell, type Step } from "./Story";
import styles from "./story.module.css";

/** John Searle, who put himself in the room. */
const JOHN: Look = { skin: "#dcae8d", hair: "#a9a39a", brow: "#4a403a", cut: "receding", top: "#6f6a55", legs: "#3b3a3c", shoes: "#1c1a18", shirt: "#e9e2d0", portrait: { name: "searle", h: 185, x: 6, y: 34 } };
const LI: Look = { skin: "#e3b894", hair: "#1f1a1c", top: "#a8452a", legs: "#2c2f3a", shoes: "#17151a", coat: true, bob: true, scarf: "#e2b45c" };

type Who = "nobody" | "room" | "john" | "book" | null;

const ASK = ["你好！", "你懂中文吗？", "你快乐吗？"];
const SAY = ["你好！", "当然懂。", "很快乐，你呢？"];

function sheet(g: G, x: number, y: number, k: number, text: string, alpha: number, font: string) {
  if (alpha <= 0) return;
  g.save();
  g.globalAlpha *= alpha;
  g.translate(x, y);
  g.rotate(-0.025);
  g.scale(k, k);
  g.font = `40px ${font}`;
  const w = Math.max(150, g.measureText(text).width + 44);
  rect(g, -w / 2, -40, w, 80, "#f6eeda");
  g.fillStyle = "#1d1a17";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 0, 2);
  g.restore();
}

/** The small paper on its way: 0 is in Li's hand, 1 is on the desk. */
function slip(g: G, p: number) {
  const path = [
    [146, -101],
    [116, -3],
    [20, -3],
    [-58, -98],
  ];
  const u = clamp(p) * 3;
  const i = Math.min(2, Math.floor(u));
  const f = ease(u - i);
  const x = mix(path[i][0], path[i + 1][0], f);
  const y = mix(path[i][1], path[i + 1][1], f);
  g.save();
  g.translate(x, y);
  g.rotate(Math.sin(u * 2) * 0.12);
  rect(g, -12, -3, 24, 5, "#fff8e6", 1);
  g.restore();
}

function room(g: G, z: number, t: number, pick: Who, font: string) {
  const out = seg(z, 6.4, 7);
  // Outside: night, a lamp, a tree, snow
  g.globalAlpha = out;
  rect(g, 74, -330, 236, 330, "#22304a");
  const L = g.createRadialGradient(262, -214, 4, 262, -214, 190);
  L.addColorStop(0, "rgba(255,214,140,.75)");
  L.addColorStop(1, "rgba(255,214,140,0)");
  g.save();
  g.beginPath();
  g.rect(74, -330, 236, 332);
  g.clip();
  g.fillStyle = L;
  g.fillRect(74, -330, 236, 330);
  line(g, [[262, 0], [262, -206]], "#11151f", 6);
  dot(g, 262, -214, 11, "#ffe3a8");
  const cold = seg(z, 7.5, 8.1);
  rect(g, 74, -7 * cold, 236, 10, "#e8eef4");
  if (cold > 0)
    for (let i = 0; i < 70; i++) {
      const y = ((rnd(i) * 330 + t * (18 + rnd(i + 3) * 22)) % 330) - 330;
      g.globalAlpha = out * cold * 0.9;
      dot(g, 74 + ((rnd(i + 50) * 236 + Math.sin(t + i) * 8 + 236) % 236), y, 1 + rnd(i + 9) * 1.6, "#fff");
    }
  g.restore();
  g.globalAlpha = 1;
  // Inside
  rect(g, -292, -330, 354, 330, "#8a6243");
  rect(g, -292, -330, 354, 330, "rgba(40,20,10,.25)");
  const glow = g.createRadialGradient(-80, -236, 6, -80, -210, 270);
  glow.addColorStop(0, "rgba(255,220,150,.85)");
  glow.addColorStop(1, "rgba(255,200,120,0)");
  g.fillStyle = glow;
  g.fillRect(-292, -330, 354, 330);
  line(g, [[-80, -330], [-80, -262]], "#2a1a10", 3);
  g.fillStyle = "#2a1a10";
  g.beginPath();
  g.moveTo(-80, -270);
  g.lineTo(-116, -236);
  g.lineTo(-44, -236);
  g.fill();
  rect(g, -278, -230, 62, 230, "#4d3222");
  for (let r = 0; r < 4; r++)
    for (let i = 0; i < 6; i++) rect(g, -273 + i * 9, -222 + r * 56 + rnd(r * 6 + i) * 10, 7, 44 - rnd(r * 6 + i) * 10, ["#a8452a", "#c9a45c", "#4c6b68", "#d9c9a5"][(r + i * 3) % 4]);
  rect(g, -300, 0, 610, 12, "#2a1a10");
  rect(g, -300, -340, 374, 12, "#2a1a10");
  rect(g, 60, -330, 14, 136, "#2a1a10");
  rect(g, 62, -194, 10, 188, "#c08a4e", 2);
  dot(g, 58, -96, 4, "#2a1a10");
  // Desk, tea, the book that grows
  line(g, [[-196, -112], [-192, -52], [-152, -52], [-150, 0]], "#3a2416", 7);
  line(g, [[-188, -52], [-190, 0]], "#3a2416", 7);
  rect(g, -132, -88, 142, 9, "#3a2416", 2);
  line(g, [[-122, -80], [-122, 0]], "#3a2416", 7);
  line(g, [[0, -80], [0, 0]], "#3a2416", 7);
  rect(g, -18, -103, 15, 15, "#f1ead9", 3);
  [0, 1].forEach((i) => line(g, [0, 1, 2, 3].map((j) => [-14 + i * 6 + Math.sin(t * 2 + j + i) * 2.5, -109 - j * 7]), "rgba(255,255,255,.35)", 1.8));
  const big = 1 + seg(z, 3.4, 3.8) * 0.5 + seg(z, 3.9, 4.15) * 0.9 + seg(z, 4.2, 4.45) * 1.1;
  const bk = z > 3.4 ? mix(big, 1.5, seg(z, 4.6, 5)) : 1;
  const lift = Math.sin(t * 1.4) * 0.6;
  g.save();
  g.translate(-74, -89);
  g.scale(bk, bk);
  rect(g, -31, -7, 62, 7, "#7a2f1e", 2);
  g.fillStyle = "#f6eeda";
  g.beginPath();
  g.moveTo(0, -8);
  g.quadraticCurveTo(-16, -17 + lift, -29, -9);
  g.lineTo(-29, -5);
  g.lineTo(29, -5);
  g.lineTo(29, -9);
  g.quadraticCurveTo(16, -17 - lift, 0, -8);
  g.fill();
  g.restore();
  const busy = z > 5.4 ? 0.12 : 0.03;
  person(g, -176, 0, JOHN, {
    sit: true,
    reach: [58 + Math.sin(t * 5) * busy * 26, -95 + Math.cos(t * 7) * busy * 9],
    far: [47, -91],
    pose: "pen",
    farPose: "flat",
    tool: pen(),
    lean: 0.09,
    nod: 0.14 + Math.sin(t * 0.9) * 0.03,
    t,
  });
  if (out > 0) {
    g.globalAlpha = out;
    person(g, 178, 0, LI, { face: -1, reach: [31, -99 + Math.sin(t * 1.2)], far: [29, -97], nod: 0.14, t });
    g.globalAlpha = 1;
  }
  // Papers under the door
  if (z > 1.45 && z < 5.5) slip(g, seg(z, 1.5, 2.6));
  else if (z >= 5.5 && z < 7.5) slip(g, 1 - seg(z, 5.7, 6.9));
  else if (z >= 7.5 && z < 8.5) slip(g, 0.5 - 0.5 * Math.cos((z - 7.5) * Math.PI * 4));
  else if (z >= 8.5 && z < 11.5) slip(g, z < 9.1 ? seg(z, 8.5, 9.1) : 1 - seg(z, 9.2, 9.9));
  else if (z >= 11.5) slip(g, 1 - seg(z, 12.4, 13));
  // Large papers
  sheet(g, -100, -398, 1, ASK[0], seg(z, 2.5, 2.9) * (1 - seg(z, 3.3, 3.6)), font);
  const rule = seg(z, 4.6, 4.95) * (1 - seg(z, 5.4, 5.7));
  if (rule > 0) {
    sheet(g, -196, -398, 0.92, "你 好", rule, font);
    g.globalAlpha = rule;
    line(g, [[-108, -398], [-76, -398]], "#f1ead9", 3);
    line(g, [[-86, -406], [-76, -398], [-86, -390]], "#f1ead9", 3);
    g.globalAlpha = 1;
    sheet(g, 12, -398, 0.92, "你 好", rule * seg(z, 4.8, 5.1), font);
  }
  sheet(g, 160, -398, 0.95, SAY[0], seg(z, 6.6, 6.95) * (1 - seg(z, 7.4, 7.7)), font);
  sheet(g, 160, -398, 0.95, ASK[1], seg(z, 8.4, 8.7) * (1 - seg(z, 9.6, 9.9)), font);
  sheet(g, -130, -398, 0.95, SAY[1], seg(z, 9, 9.3) * (1 - seg(z, 9.7, 10)), font);
  sheet(g, 160, -398, 0.95, ASK[2], seg(z, 12.5, 12.7), font);
  sheet(g, -130, -398, 0.95, SAY[2], seg(z, 12.75, 13), font);
  // The reader's answer
  if (z > 10.4 && z < 11.6 && pick) {
    g.fillStyle = "rgba(12,13,18,.72)";
    g.beginPath();
    g.rect(-300, -342, 612, 356);
    if (pick === "room") g.rect(62, -342, -364, 356);
    if (pick === "john") g.arc(-170, -88, 78, 0, 7);
    if (pick === "book") g.arc(-74, -100, 62, 0, 7);
    g.fill("evenodd");
  }
}

function head(g: G, r: number) {
  g.beginPath();
  g.moveTo(-0.32 * r, r);
  g.quadraticCurveTo(-0.34 * r, 0.66 * r, -0.55 * r, 0.42 * r);
  g.bezierCurveTo(-1.02 * r, -0.14 * r, -0.74 * r, -r, 0.05 * r, -r);
  g.bezierCurveTo(0.6 * r, -r, 0.82 * r, -0.62 * r, 0.8 * r, -0.26 * r);
  g.lineTo(0.98 * r, 0.12 * r);
  g.lineTo(0.8 * r, 0.2 * r);
  g.lineTo(0.8 * r, 0.42 * r);
  g.quadraticCurveTo(0.78 * r, 0.66 * r, 0.34 * r, 0.6 * r);
  g.lineTo(0.36 * r, r);
  g.closePath();
}

function draw(g: G, w: number, h: number, z: number, t: number, pick: Who, font: string) {
  const phone = w < 860;
  const s = phone ? Math.min(w / 625, h / 760) : Math.min(h / 600, w / 1150);
  const cx = phone ? w / 2 : w * 0.72;
  const gy = h * (phone ? 0.93 : 0.87);
  g.fillStyle = "#14161c";
  g.fillRect(0, 0, w, h);
  const far = seg(z, 11.05, 11.75) * (1 - seg(z, 12.1, 12.6));
  const R = Math.min(h * 0.4, w * (phone ? 0.46 : 0.26));
  const cell = R / 9.5;
  if (far > 0) {
    // Many rooms like this one, inside one head
    g.save();
    g.translate(cx, h * 0.53);
    const k = Math.pow(330 / ((cell / s) * 0.8), 1 - far);
    g.scale(k, k);
    g.globalAlpha = seg(far, 0.35, 0.95);
    head(g, R);
    g.fillStyle = "#252a36";
    g.fill();
    const m = g.getTransform();
    for (let i = -10; i <= 10; i++)
      for (let j = -10; j <= 10; j++) {
        if (!i && !j) continue;
        const p = m.transformPoint(new DOMPoint(i * cell, j * cell));
        const q = m.transformPoint(new DOMPoint(i * cell + Math.sign(i) * cell * 0.6, j * cell + Math.sign(j) * cell * 0.6));
        if (!g.isPointInPath(p.x, p.y) || !g.isPointInPath(q.x, q.y)) continue;
        const on = Math.sin(t * (0.5 + rnd(i * 31 + j)) + rnd(i + j * 17) * 6.3);
        g.fillStyle = `rgba(255,${Math.round(190 + on * 20)},120,${0.3 + 0.55 * Math.max(0, on)})`;
        g.fillRect(i * cell - cell * 0.4, j * cell - cell * 0.4, cell * 0.8, cell * 0.8);
        head(g, R);
      }
    g.restore();
  }
  g.save();
  // The room shrinks to one light in the middle of the head.
  const place = [phone ? w / 2 : w * 0.72, h * (phone ? 0.64 : 0.5)];
  const shots: [number, number, number, number][] = [
    [1, -160, -122, 2.3],
    [6, -112, -98, 2.6],
    [7.05, 168, -128, 1.9],
    [13, -160, -122, 1.7],
  ];
  shots.forEach(([at, x, y, zoom]) => closeUp(g, near(z, at, 0.2), cx + x * s, gy + y * s, place[0], place[1], phone ? Math.min(zoom, 1.9) : zoom));
  const k = s * Math.pow((cell * 0.8) / (350 * s), far);
  const e = 1 - Math.pow(1 - far, 1.5);
  g.translate(mix(cx, cx, e), mix(gy, h * 0.53, e));
  g.scale(k, k);
  g.translate(mix(0, 110, e), mix(0, 165, e));
  room(g, z, t, pick, font);
  g.restore();
  veil(g, w, h, "#14161c");
  film(g, w, h, t, 0.8, 0.7);
}

const REPLY: Record<Exclude<Who, null>, [string, string]> = {
  nobody: [
    "Nobody",
    "This is what John Searle says. (He is the John in the room. He put himself there.) A computer also moves shapes by rules. So if John does not understand, then no computer understands only because it runs a program.",
  ],
  room: [
    "The whole room",
    "John is only one part. Maybe John, the book, the papers, and the pen understand together. (Many people like this answer.) Searle says: good, then John learns the book by heart and goes for a walk. Now the whole room is inside John. (Also the tea.) And he still does not know what he is saying.",
  ],
  john: ["John", "You can ask him. (In English, please.) He will tell you that he has no idea, and that his hand hurts."],
  book: ["The book", "The book has every answer and it never heard a question. (Close it, and it is quiet. (Is that what you wanted to call understanding?))"],
};

function Question({ onPick }: { onPick: (w: Who) => void }) {
  const [a, setA] = useState<Who>(null);
  return (
    <>
      <p>So somebody understood Li. Who was it?</p>
      <div className={styles.choices}>
        {(Object.keys(REPLY) as Exclude<Who, null>[]).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={a === k}
            onClick={() => {
              setA(k);
              onPick(k);
            }}
          >
            {REPLY[k][0]}
          </button>
        ))}
      </div>
      <div className={styles.answer} aria-live="polite">
        {a ? <Tell key={a}>{REPLY[a][1]}</Tell> : <Tell>(Press one, and look at the picture. You can change your mind. Philosophers do it all the time.)</Tell>}
      </div>
    </>
  );
}

export function ChineseRoomStory({ children }: { children: React.ReactNode }) {
  const pick = useRef<Who>(null);
  const font = useRef("");
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => {
    font.current ||= `${getComputedStyle(document.body).fontFamily}, "Noto Serif CJK SC", "Songti SC", SimSun, serif`;
    draw(g, w, h, z, t, pick.current, font.current);
  }, []);
  const onPick = useCallback((w: Who) => {
    pick.current = w;
  }, []);

  const steps: Step[] = [
    {
      kind: "title",
      body: (
        <>
          <h1>Shapes under the door</h1>
          <Tell>A story about a very good listener. (Please scroll. Somebody is writing to you.)</Tell>
        </>
      ),
    },
    { body: <Tell>This is John. He is a philosopher, and he sits alone in a room. (It is not a prison. There is tea. (The tea is not important. I only did not want you to worry.))</Tell> },
    { body: <Tell>The door stays closed. But sometimes a piece of paper comes in under it.</Tell> },
    { body: <Tell note={<>The papers in the picture are real Chinese, and simple. If you can read them, you know more than John.</>}>There are shapes on the paper. John does not know them. (They are Chinese. John knows no Chinese. (To him they could also be very small houses.))</Tell> },
    { body: <Tell>On the desk there is a book. It is big. (Bigger. (No, bigger than that.))</Tell> },
    { body: <Tell note={<>For Searle, the book is the program, and John is the computer. That is the whole trick of the story.</>}>The book is in English, and it only has rules. If you see this shape and then that shape, draw these two. It never says why. (I once had a teacher like this.)</Tell> },
    { body: <Tell>So John looks, and finds, and draws, and pushes the paper back under the door. (He gets fast. After some months he does not even put down his tea.)</Tell> },
    { hold: true, body: <Tell>He is never wrong, because there is nothing that he could be wrong about. He can only copy badly. (Think about this for a moment. It is a great relief. (Whole offices are built on it.))</Tell> },
    { body: <Tell>On the other side stands a woman. Her name is Li. She reads the answer, and she smiles. (It was a good answer. It even had a small joke in it. (John does not know that he made a joke.))</Tell> },
    { body: <Tell>She writes again, and he answers again. Winter comes. (Only on her side. John has no window.) She tells him things that she does not tell other people.</Tell> },
    { hold: true, body: <Tell>One paper says that her mother has died. John finds the page. It is a good page. Somebody thought about it for a long time, years ago, and did not know for whom. He copies it without a mistake. (She keeps it. (He has soup.))</Tell> },
    { body: <Tell>One night she asks him: do you understand Chinese? John opens the book, finds the page, and copies the shapes with care. (The shapes say: of course I do.)</Tell> },
    { kind: "quote", body: <Tell>The room said yes. (John did not know that it was a question.)</Tell> },
    { body: <Question onPick={onPick} /> },
    { body: <Tell note={<>This is close to an old answer to Searle, the brain simulator reply. He did not accept it.</>}>But do not laugh too fast. In your head there are billions of small cells, and not one of them understands Chinese. (Or English. (Or you.)) And still, somebody is reading this.</Tell> },
    { scene: storm, body: <Tell note={<>The point about the storm is Searle’s own. The reply about adding is an old one, and it is discussed under the story.</>}>John has an answer. A storm in a computer makes nobody wet. So why should an understanding in a computer understand anything? It sounds final. But a sum in a computer is a sum. (So is understanding more like rain, or more like adding? (That is the whole question. Everything else is furniture.))</Tell> },
    { scene: press, body: <Tell>In 1980 the book was a joke. Nobody could write such a book. Then somebody took almost everything that people have ever typed, and pressed it until only the rules were left. Now it exists, and nobody can read it, not even the people who sell it. (It answers in good Chinese. (It also says that it understands. It learned this from us. We say it all the time.))</Tell> },
    { body: <Tell>Li still writes. Last week she asked him if he was happy. John looked for the page for a long time. (I will not tell you what the paper said. (John would also like to know.))</Tell> },
  ];

  return (
    <Story
      steps={steps}
      draw={scene}
      theme={{ "--story-ink": "#eaeaea", "--story-back": "#161616", "--story-panel": "rgba(22,22,22,.86)" } as React.CSSProperties}
    >
      {children}
    </Story>
  );
}
