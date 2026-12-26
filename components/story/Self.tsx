"use client";

import { doors, soup } from "./extra";
import { useCallback, useRef, useState } from "react";
import { clamp, closeUp, dot, ease, film, hand, line, mix, near, pen, person, rect, rnd, seg, tube, veil, type G, type Look } from "./art";
import { Story, Tell, type Step } from "./Story";
import styles from "./story.module.css";

/** Kurt Gödel, in Vienna. */
const KURT: Look = { skin: "#d4d4d4", hair: "#2b2b2b", cut: "slick", top: "#4a4a4a", legs: "#3a3a3a", shoes: "#161616", shirt: "#f1f1f1", tie: "#222222", glasses: true, portrait: { name: "godel", h: 190, x: 4, y: 40 } };
/** Albert Einstein, on the way home. */
const ALBERT: Look = { skin: "#cfcfcf", hair: "#ececec", cut: "wild", mustache: true, top: "#7d7d7d", legs: "#5c5c5c", shoes: "#222222", shirt: "#dddddd", portrait: { name: "einstein", h: 185, x: 2, y: 34 } };

type Value = "true" | "false" | null;

function sheet(g: G, x: number, y: number, text: string, a: number, count = 0) {
  if (a <= 0) return;
  g.save();
  g.globalAlpha *= a;
  g.translate(x, y + (1 - a) * 14);
  g.rotate(-0.012);
  g.font = "italic 27px Georgia, serif";
  const words = text.split(" ");
  const space = g.measureText(" ").width;
  const wide = words.map((v) => g.measureText(v).width);
  const w = wide.reduce((p, c) => p + c + space, -space);
  rect(g, -w / 2 - 24, -36, w + 48, 70, "rgba(0,0,0,.4)", 2);
  rect(g, -w / 2 - 27, -40, w + 54, 70, "#f3f3f1", 1);
  g.fillStyle = "#161616";
  g.textAlign = "left";
  g.textBaseline = "alphabetic";
  let at = -w / 2;
  words.forEach((v, i) => {
    g.fillText(v, at, 2);
    const on = clamp(count - i);
    if (on > 0) {
      line(g, [[at, 10], [at + wide[i] * on, 10]], "#161616", 2);
      g.save();
      g.globalAlpha *= on;
      g.font = "13px Georgia, serif";
      g.fillText(String(i + 1), at + wide[i] / 2 - 3, 25);
      g.restore();
    }
    at += wide[i] + space;
  });
  g.restore();
}

/** The picture on the wall: its middle, and how much smaller it is than the room. */
const FRAME = { x: 96, y: -262, k: 0.235 };
const HOME = { x: 0, y: -165 };

/** Kurt's room. In the picture on the wall is Kurt's room. */
function study(g: G, z: number, t: number, lamp: number, deep: number) {
  const W = g.createRadialGradient(150, -150, 8, 130, -160, 460);
  const on = (a: string, b: string) => (lamp > 0.5 ? a : b);
  W.addColorStop(0, on("#dedede", "#4b4b4b"));
  W.addColorStop(0.4, on("#969696", "#3a3a3a"));
  W.addColorStop(1, on("#3c3c3c", "#222222"));
  g.fillStyle = W;
  g.fillRect(-300, -340, 600, 340);
  // Window, rain, roofs
  rect(g, -262, -292, 118, 176, "#20242a");
  g.save();
  g.beginPath();
  g.rect(-256, -286, 106, 164);
  g.clip();
  const N = g.createLinearGradient(0, -286, 0, -122);
  N.addColorStop(0, "#39404a");
  N.addColorStop(1, "#8b9199");
  g.fillStyle = N;
  g.fillRect(-256, -286, 106, 164);
  g.fillStyle = "#23262b";
  g.beginPath();
  g.moveTo(-260, -120);
  for (const [x, y] of [[-260, -170], [-244, -186], [-228, -170], [-222, -170], [-216, -236], [-211, -170], [-196, -160], [-184, -176], [-170, -160], [-150, -166], [-150, -120]]) g.lineTo(x, y);
  g.fill();
  for (let i = 0; i < 7; i++) if (rnd(i + 3) > 0.3) rect(g, -250 + i * 14, -146 + (i % 2) * 10, 4, 6, "#d9d6c4");
  for (let i = 0; i < 34; i++) {
    const y = -290 + ((rnd(i) * 180 + t * (170 + rnd(i + 4) * 60)) % 180);
    const x = -254 + rnd(i + 40) * 108;
    line(g, [[x, y], [x - 2, y + 11]], "rgba(235,240,245,.45)", 0.8);
  }
  g.restore();
  line(g, [[-203, -290], [-203, -118]], "#17191c", 4);
  line(g, [[-260, -208], [-146, -208]], "#17191c", 4);
  rect(g, -270, -118, 134, 7, "#2b2b2b");
  // Curtains
  for (const s of [-1, 1]) tube(g, [[-203 + s * 66, -304], [-203 + s * 62, -220], [-203 + s * 70, -104]], [26, 22, 30], "#4d4d4d", { n: 5, dark: 0.45 });
  // Floor
  const F = g.createLinearGradient(0, -14, 0, 14);
  F.addColorStop(0, "#1c1c1c");
  F.addColorStop(1, "#3a3a3a");
  g.fillStyle = F;
  g.fillRect(-300, -6, 600, 18);
  // The picture
  const fw = 600 * FRAME.k;
  const fh = 340 * FRAME.k;
  rect(g, FRAME.x - fw / 2 - 8, FRAME.y - fh / 2 - 8, fw + 16, fh + 16, "#141414", 1);
  rect(g, FRAME.x - fw / 2 - 4, FRAME.y - fh / 2 - 4, fw + 8, fh + 8, "#8f8b80", 1);
  if (deep > 0) {
    g.save();
    g.beginPath();
    g.rect(FRAME.x - fw / 2, FRAME.y - fh / 2, fw, fh);
    g.clip();
    g.translate(FRAME.x, FRAME.y);
    g.scale(FRAME.k, FRAME.k);
    g.translate(-HOME.x, -HOME.y);
    study(g, z, t, lamp, deep - 1);
    g.restore();
  } else rect(g, FRAME.x - fw / 2, FRAME.y - fh / 2, fw, fh, "#5c5c5c");
  // Shelf with papers
  rect(g, 232, -210, 60, 210, "#262626");
  for (let r = 0; r < 4; r++)
    for (let i = 0; i < 6; i++) {
      const v = Math.round(70 + rnd(r * 7 + i) * 110);
      const hh = 30 + rnd(r * 5 + i * 3) * 13;
      rect(g, 236 + i * 9, -160 + r * 51 - hh, 7.4, hh, `rgb(${v},${v},${v})`);
    }
  // Chair, man, desk
  line(g, [[-52, -112], [-48, -52], [-8, -52]], "#1e1e1e", 7);
  line(g, [[-46, -50], [-50, 0]], "#1e1e1e", 6);
  line(g, [[-10, -50], [-8, 0]], "#1e1e1e", 6);
  const writes = z < 10 && Math.sin(t * 0.6) > -0.6 ? 1 : 0;
  person(g, -26, 0, KURT, {
    sit: true,
    reach: [57 + Math.sin(t * 6) * 3 * writes, -94 + Math.cos(t * 9) * writes],
    far: [47, -91],
    pose: "pen",
    farPose: "flat",
    tool: pen("#0f0f0f", 24),
    lean: 0.09,
    nod: 0.17 + Math.sin(t * 0.7) * 0.03,
    t,
  });
  rect(g, 12, -88, 204, 9, "#1a1a1a", 2);
  rect(g, 12, -80, 204, 4, "#2f2f2f");
  line(g, [[22, -78], [22, 0]], "#1a1a1a", 8);
  line(g, [[206, -78], [206, 0]], "#1a1a1a", 8);
  rect(g, 24, -91, 44, 3, "#f3f3f1");
  for (let i = 0; i < 5; i++) rect(g, 92 + (i % 2) * 3, -92 - i * 4, 42, 3.4, i % 2 ? "#cfcfcf" : "#ededed");
  // Lamp
  line(g, [[172, -89], [172, -134]], "#101010", 4);
  rect(g, 158, -92, 28, 5, "#101010", 2);
  if (lamp > 0.5) {
    const L = g.createRadialGradient(172, -136, 2, 172, -128, 120);
    L.addColorStop(0, "rgba(255,255,250,.85)");
    L.addColorStop(1, "rgba(255,255,250,0)");
    g.fillStyle = L;
    g.beginPath();
    g.arc(172, -130, 120, 0, 7);
    g.fill();
  }
  g.fillStyle = lamp > 0.5 ? "#f4f4ee" : "#3b3b3b";
  g.beginPath();
  g.moveTo(158, -160);
  g.lineTo(186, -160);
  g.lineTo(200, -130);
  g.lineTo(144, -130);
  g.fill();
  if (lamp < 0.5) {
    g.fillStyle = "rgba(6,7,10,.45)";
    g.fillRect(-300, -340, 600, 352);
  }
}

/** Two hands. Each one draws the sleeve of the other. */
function hands(g: G, t: number, grow: number) {
  g.save();
  g.rotate(-0.06);
  rect(g, -200, -150, 408, 312, "rgba(0,0,0,.45)", 2);
  rect(g, -206, -158, 408, 312, "#e9e9e6", 2);
  for (const [x, y] of [[-194, -146], [190, -146], [-194, 142], [190, 142]]) dot(g, x, y, 4.5, "#4c4c4c");
  const one = (turn: number, look: string) => {
    g.save();
    g.rotate(turn);
    const wob = Math.sin(t * 3.2 + turn) * 2.2;
    // The sleeve is only a drawing: it grows while the other hand works on it
    for (let i = 0; i < 9; i++) {
      const u = i / 8;
      const from = mix(-84, -188 + rnd(i + 2) * 16, clamp(grow * 1.3 - rnd(i) * 0.3));
      line(g, [0, 0.25, 0.5, 0.75, 1].map((v) => [mix(-84, from, v), mix(43, 113, u) + Math.sin(v * 4 + i) * (i % 8 ? 3.4 : 1) + (u - 0.5) * v * 16]), i % 8 ? "rgba(40,40,40,.45)" : "#2a2a2a", i % 8 ? 0.9 : 2);
    }
    g.save();
    g.translate(wob, wob * 0.5);
    tube(g, [[-90, 80], [-40, 78], [4, 62]], [50, 42, 36], look, { n: 7, dark: 0.55, light: 0.2 });
    hand(g, 0, 63, -0.34, -1, look, "pen", 6.2, (q) => {
      line(q, [[11.5, 8.6], [1.5, -11]], "#1b1b1b", 1.2);
      line(q, [[11.5, 8.6], [13.2, 12]], "#1b1b1b", 0.6);
    }, 2.4);
    g.restore();
    g.fillStyle = "#e9e9e6";
    g.fillRect(-110, 30, 25, 100);
    for (let i = 1; i < 8; i++) line(g, [[-110, mix(43, 113, i / 8) + 2], [-85, mix(43, 113, i / 8)]], "rgba(40,40,40,.4)", 0.9);
    line(g, [[-110, 41], [-84, 43]], "#2a2a2a", 2);
    line(g, [[-110, 115], [-84, 113]], "#2a2a2a", 2);
    rect(g, -86, 40, 17, 76, "#fafaf8", 3);
    line(g, [[-86, 41], [-86, 115]], "#2a2a2a", 1.6);
    line(g, [[-69, 43], [-69, 113]], "#2a2a2a", 1.6);
    g.restore();
  };
  one(0, "#c4c4c2");
  one(Math.PI, "#b4b4b2");
  g.restore();
}

/** Two old friends on a street with trees. */
function street(g: G, w: number, h: number, z: number, t: number, s: number, cx: number, gy: number) {
  const S = g.createLinearGradient(0, 0, 0, gy);
  S.addColorStop(0, "#6d6d6d");
  S.addColorStop(1, "#d9d9d6");
  g.fillStyle = S;
  g.fillRect(0, 0, w, h);
  const go = t * 42 * s;
  const tree = (x: number, y: number, k: number, i: number, c: string) => {
    tube(g, [[x, y], [x + 3 * k, y - 120 * k], [x + 8 * k * (rnd(i) - 0.5), y - 250 * k]], [20 * k, 13 * k, 6 * k], c, { n: 3 });
    for (let j = 0; j < 8; j++) {
      const a = -1.57 + (rnd(i * 9 + j) - 0.5) * 2.1;
      const from = y - (110 + j * 17) * k;
      const l = (120 - j * 7) * k;
      tube(g, [[x + 2 * k, from], [x + Math.cos(a) * l * 0.5, from + Math.sin(a) * l * 0.4], [x + Math.cos(a) * l, from + Math.sin(a) * l * 0.85]], [6 * k, 3.4 * k, 1 * k], c, { n: 2 });
    }
  };
  const row = (k: number, y: number, gap: number, speed: number, c: string) => {
    const off = (go * speed) % (gap * 40);
    for (let i = Math.floor(off / gap) - 1; i < (off + w) / gap + 1; i++) tree(i * gap - off + rnd(i) * gap * 0.4, y, k, i, c);
  };
  row(0.7 * s, gy - 38 * s, 150 * s, 0.35, "#a3a3a0");
  // A long low wall and the path
  rect(g, 0, gy - 74 * s, w, 44 * s, "#8f8f8c");
  for (let i = 0; i < w / (30 * s) + 2; i++) {
    const x = i * 30 * s - ((go * 0.6) % (30 * s));
    line(g, [[x, gy - 74 * s], [x, gy - 30 * s]], "rgba(0,0,0,.18)", 1);
  }
  rect(g, 0, gy - 76 * s, w, 7 * s, "#6b6b69");
  const P = g.createLinearGradient(0, gy - 30 * s, 0, h);
  P.addColorStop(0, "#777774");
  P.addColorStop(1, "#3c3c3b");
  g.fillStyle = P;
  g.fillRect(0, gy - 30 * s, w, h);
  for (let i = 0; i < 40; i++) {
    const x = (((rnd(i) * w * 1.2 - go) % (w * 1.2)) + w * 1.2) % (w * 1.2);
    const y = mix(gy - 20 * s, h, rnd(i + 60));
    g.fillStyle = rnd(i + 8) > 0.5 ? "#2c2c2b" : "#a9a9a5";
    g.beginPath();
    g.ellipse(x, y, 5 * s, 2 * s, rnd(i) * 3, 0, 7);
    g.fill();
  }
  const ph = (t * 42) / 21;
  person(g, cx + 62 * s, gy, ALBERT, { k: s * 1.32, walk: ph, amp: 0.7, nod: -0.02 + Math.sin(t) * 0.03, t, mouth: Math.max(0, Math.sin(t * 9)) * 2.4 * (Math.sin(t * 0.8) > 0 ? 1 : 0) });
  person(g, cx - 46 * s, gy + 5 * s, KURT, { k: s * 1.32, walk: ph + 1.9, amp: 0.7, far: [6, -76], nod: 0.09, t });
  row(1.35 * s, h + 24 * s, 940 * s, 1.7, "#1e1e1e");
}

function draw(g: G, w: number, h: number, z: number, t: number, value: Value) {
  const phone = w < 860;
  const s = phone ? Math.min(w / 612, h / 760) : Math.min(h / 600, w / 1150);
  const cx = phone ? w / 2 : w * 0.72;
  const gy = h * (phone ? 0.93 : 0.87);
  g.fillStyle = "#101010";
  g.fillRect(0, 0, w, h);
  if (z > 12.45) {
    street(g, w, h, z, t, s, cx, gy);
    const dark = 1 - seg(z, 12.5, 12.9);
    g.fillStyle = `rgba(10,10,10,${dark})`;
    g.fillRect(0, 0, w, h);
    veil(g, w, h, "#101010", 0.85);
    film(g, w, h, t, 1, 0.8);
    return;
  }
  const paper = seg(z, 9.35, 9.8) * (1 - seg(z, 10.3, 10.65));
  let lamp = 1;
  if (z > 4.45 && z < 5.55 && value) lamp = value === "true" ? 1 : 0;
  else if (z >= 5.55 && z < 6.5) lamp = Math.sin(t * 3) > 0 ? 1 : 0;
  g.save();
  const place = [phone ? w / 2 : w * 0.72, h * (phone ? 0.64 : 0.5)];
  closeUp(g, near(z, 1, 0.2), cx - 12 * s, gy - 126 * s, place[0], place[1], phone ? 1.8 : 2.2);
  closeUp(g, near(z, 8, 0.16) * 0.9, cx + 34 * s, gy - 100 * s, place[0], place[1], phone ? 1.8 : 2.2);
  g.translate(cx, gy);
  g.scale(s, s);
  // Going into the picture: after one full step everything looks as before.
  const n = ease(clamp((z - 10.75) / 0.8)) + ease(clamp((z - 11.6) / 0.85));
  if (n > 0) {
    const px = (FRAME.x - FRAME.k * HOME.x) / (1 - FRAME.k);
    const py = (FRAME.y - FRAME.k * HOME.y) / (1 - FRAME.k);
    const k = Math.pow(FRAME.k, -(n % 1));
    g.beginPath();
    g.rect(-300, -340, 600, 352);
    g.clip();
    g.translate(px, py);
    g.scale(k, k);
    g.translate(-px, -py);
  }
  g.globalAlpha = 1 - paper;
  if (paper < 1) study(g, z, t, lamp, z > 10.3 ? 3 : 1);
  g.globalAlpha = 1;
  g.restore();
  veil(g, w, h, "#101010");
  if (paper > 0) {
    g.save();
    g.globalAlpha = paper;
    g.translate(cx, h * (phone ? 0.68 : 0.52));
    const k = phone ? w / 470 : Math.min(h / 520, w / 1010);
    g.scale(k, k);
    hands(g, t, seg(z, 9.5, 10.05));
    g.restore();
  }
  // Sentences above the room
  g.save();
  g.translate(cx, gy);
  g.scale(s, s);
  const show = (a: number, b: number) => seg(z, a - 0.5, a - 0.15) * (1 - seg(z, b + 0.25, b + 0.5));
  sheet(g, 0, -388, "It is raining.", show(2, 2));
  sheet(g, 0, -388, "This sentence has five words.", show(3, 3), seg(z, 2.75, 3.3) * 5);
  sheet(g, 0, -388, "This sentence is false.", show(4, 6));
  const two = show(7, 7);
  sheet(g, -20, -418, "The other sheet tells the truth.", two);
  sheet(g, 26, -340, "The other sheet lies.", two);
  sheet(g, 0, -388, "This sentence cannot be proved.", show(8, 9 - 0.2));
  g.restore();
  film(g, w, h, t, 1, 0.8);
}

const SAY: Record<"true" | "false", string> = {
  true: "Good. Then it is right about itself. But it says that it is false. So it is false. (The lamp is still on. I do not trust the lamp.)",
  false: "Good. Then it is wrong about itself. It says that it is false, and that is wrong. So it is true. (Now it is dark, too.)",
};

function Question({ onPick }: { onPick: (v: Value) => void }) {
  const [v, setV] = useState<Value>(null);
  const [n, setN] = useState(0);
  const pick = (x: "true" | "false") => {
    setV(x);
    setN(n + 1);
    onPick(x);
  };
  return (
    <>
      <p>So, is it true or false?</p>
      <div className={styles.choices}>
        {(["true", "false"] as const).map((x) => (
          <button key={x} type="button" aria-pressed={v === x} onClick={() => pick(x)}>
            {x === "true" ? "True" : "False"}
          </button>
        ))}
      </div>
      <div className={styles.answer} aria-live="polite">
        <Tell key={`${v}${n > 4}`}>{!v ? "(Press one. The lamp is with you.)" : n > 4 ? `You pressed ${n < 9 ? "many" : "too many"} times. (You can stop. The sentence cannot.)` : SAY[v]}</Tell>
      </div>
    </>
  );
}

export function SelfStory({ children }: { children: React.ReactNode }) {
  const value = useRef<Value>(null);
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => draw(g, w, h, z, t, value.current), []);
  const onPick = useCallback((v: Value) => {
    value.current = v;
  }, []);
  const steps: Step[] = [
    {
      kind: "title",
      body: (
        <>
          <h1>A sentence that talks about itself</h1>
          <Tell>A story that knows that it is a story. (Please scroll. It cannot do that alone.)</Tell>
        </>
      ),
    },
    { body: <Tell note={<>He is Kurt Gödel. In 1930 he was 24 years old, and he had just found something big.</>}>Vienna, 1930. This is Kurt. He sits at his desk at night, and he writes sentences. (Some people go dancing. (He did that too, but it is not in this story.))</Tell> },
    { body: <Tell>Most sentences look out of the window. They talk about the rain, the tram, or the price of bread. They are quiet, and they give no trouble. (We like them.)</Tell> },
    { body: <Tell>Then he writes one that looks at itself. You can count the words. (I counted them twice. (You did it too, just now.))</Tell> },
    { body: <Tell>It is true, and it needed no window. Kurt likes that. So he tries another one, and this one is shorter. (Shorter is not always easier. (Ask anybody who was left by telegram.))</Tell> },
    { body: <Question onPick={onPick} /> },
    { kind: "quote", body: <Tell>True sends you to false. False sends you back. (Poor lamp.)</Tell> },
    { body: <Tell>Maybe a sentence should not talk about itself. So he takes two sheets, and each one talks only about the other. (Very polite.) It does not help. (Try it. I will wait.)</Tell> },
    { body: <Tell note={<>In the real proof, the sentence is about numbers, and it is built with great care. “Proved” means: proved inside one fixed system of arithmetic.</>}>Then he has the good idea. He changes one word. Not “is false”. He writes “cannot be proved”. (One word. (All right, three words. Kurt was more careful than me.))</Tell> },
    { body: <Tell>Read it slowly. If you can prove it, then you proved something wrong, and a good system never does that. So you cannot prove it. But this is exactly what it says! (So it is true. (And in that system, nobody will ever prove it.))</Tell> },
    { hold: true, body: <Tell>Look at what happened. The liar was a sentence with no value. One word later we have a sentence with a value and no proof. The contradiction has not gone away. It has moved, and now it stands between what is true and what we can show. (It has stood there since 1930. (People walk around it.))</Tell> },
    { hold: true, body: <Tell note={<>This is his second theorem. It holds for consistent systems that contain enough arithmetic. A stronger system can prove it, and then the same question comes back for the stronger one.</>}>And there is a small addition at the end of the paper. No such system can prove that it is itself free of contradictions. If it ever tells you so, it is lying, and it can then prove that it is not. (Be careful with people who tell you that they are very honest.)</Tell> },
    { scene: doors, body: <Tell note={<>This follows from Löb’s theorem of 1955. The players are programs that read each other and look for proofs. The argument is under the story, and you can let them play.</>}>It is not all bad. Take two players who trust nobody. Each one says: I will be kind if I can prove that you will be kind. It looks as if they must wait forever. They do not. There is a theorem that says that both proofs exist, and they shake hands. (Nobody went first. (I know marriages like this.))</Tell> },
    { body: <Tell note={<>M. C. Escher, <i>Drawing Hands</i>, 1948. The hands here are mine, and they are worse.</>}>Later, an artist in the Netherlands made a picture of this feeling. One hand draws another hand, and that hand draws the first one. (Which one was first? (Please do not ask the hands. They are busy.))</Tell> },
    { body: <Tell>On Kurt’s wall there is a picture. In the picture, a man sits at a desk. (Go closer.) On his wall there is a picture, too. (You can stop at any time. (He cannot.))</Tell> },
    { kind: "blank" },
    { body: <Tell note={<>This is Albert Einstein. The remark is reported by their friend Oskar Morgenstern; the exact words are different in different books.</>}>Twenty years later, Kurt lives in America, and he walks home with a friend. The friend is called Albert. He says that he only goes to the office to walk home with Kurt. (This part is true. (At least, somebody wrote it down.))</Tell> },
    { scene: soup, body: <Tell note={<>His wife was Adele Gödel. She was in the hospital for a long time in 1977. He died on 14 January 1978.</>}>Then Albert dies, and Kurt gets old, and he is afraid that his food is poisoned. He eats only what Adele has tasted first. It is not a proof, but it is enough, for almost forty years. One winter she is in the hospital. (He had shown that a system cannot vouch for itself. It needs somebody from outside.)</Tell> },
    { body: <Tell>This is the last sentence of the story. (No, this one is.)</Tell> },
  ];
  return (
    <Story steps={steps} draw={scene} theme={{ "--story-ink": "#f2f2ee", "--story-back": "#101010", "--story-panel": "rgba(16,16,16,.84)" } as React.CSSProperties}>
      {children}
    </Story>
  );
}
