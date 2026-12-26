"use client";

import { useCallback, useRef, useState } from "react";
import { clamp, dot, film, line, mix, pen, person, rect, rnd, seg, shade, tube, veil, type G, type Look } from "../story/art";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";

const ACHILLES: Look = { skin: "#c88f66", hair: "#4a2c1a", cut: "wild", top: "#b4452f", legs: "#c88f66", shoes: "#6d4526" };

/** The short skirt of his tunic, over the hips of the figure. */
function tunic(g: G, x: number, y: number, sit: boolean) {
  const c = "#b4452f";
  if (sit) tube(g, [[x - 5, y - 62], [x + 14, y - 61], [x + 31, y - 58]], [27, 25, 23], c, { n: 6 });
  else tube(g, [[x, y - 98], [x + 1, y - 80], [x + 1, y - 63]], [28, 34, 40], c, { n: 6 });
  const belt = sit ? [[x - 12, y - 76], [x + 11, y - 77]] : [[x - 14, y - 101], [x + 14, y - 102]];
  line(g, belt, "#e0b04a", 3.4);
}

const NAMES = "CDEFGHIJKLMNOPQRSTUVWXY";
/** The line that Achilles writes down when the tortoise asks for one more. */
function more(i: number) {
  const before = ["A", "B", ...NAMES.slice(0, i)];
  const list = before.length > 4 ? `A, B, … , ${before[before.length - 1]}` : `${before.slice(0, -1).join(", ")} and ${before[before.length - 1]}`;
  return `If ${list}, then Z.`;
}

function tortoise(g: G, x: number, y: number, o: { k?: number; t?: number; up?: number; snow?: number }) {
  const { k = 1, t = 0, up = 0, snow = 0 } = o;
  const c = "#7d8a4a";
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.save();
  g.scale(1, 0.12);
  const S = g.createRadialGradient(0, 0, 6, 0, 0, 80);
  S.addColorStop(0, "rgba(20,24,20,.5)");
  S.addColorStop(1, "rgba(20,24,20,0)");
  g.fillStyle = S;
  g.fillRect(-90, -80, 180, 160);
  g.restore();
  const foot = (fx: number, s: number) => tube(g, [[fx, -20], [fx + 3, -9], [fx + 7, -3]], [17, 14, 12], shade(c, s), { n: 4 });
  foot(-32, -0.45);
  foot(30, -0.45);
  tube(g, [[-48, -14], [-58, -10], [-65, -5]], [9, 6, 2], c, { n: 3 });
  // Neck and head look up at the man on his back
  const b = Math.sin(t * 0.9) * 1.5;
  const hx = 74 - up * 8;
  const hy = -36 - up * 20 + b;
  tube(g, [[40, -20], [58, -23], [hx - 5, hy + 5]], [20, 16, 14], c, { n: 6 });
  g.save();
  g.translate(hx, hy);
  g.rotate(-0.5 * up);
  tube(g, [[-5, 0], [6, 0], [14, 2]], [20, 19, 13], c, { n: 6, light: 0.14 });
  dot(g, 7, -3.4, 2.5, "#f1ead0");
  if (t % 6 < 0.18 && t) line(g, [[4.6, -3.4], [9.4, -3.4]], shade(c, -0.3), 2.6);
  else dot(g, 7.6, -3.6, 1.5, "#14130c");
  line(g, [[9, 4.6], [14, 5], [19, 3.4]], shade(c, -0.6), 1.1);
  g.restore();
  // Shell
  const H = g.createRadialGradient(14, -48, 4, 0, -22, 62);
  H.addColorStop(0, "#b98a4c");
  H.addColorStop(0.55, "#8a5f33");
  H.addColorStop(1, "#4d331d");
  const dome = () => {
    g.beginPath();
    g.moveTo(-53, -14);
    g.bezierCurveTo(-50, -46, -24, -57, 0, -57);
    g.bezierCurveTo(26, -57, 48, -44, 53, -14);
    g.closePath();
  };
  dome();
  g.fillStyle = H;
  g.fill();
  g.save();
  dome();
  g.clip();
  const seam = "rgba(43,27,14,.55)";
  for (const px of [-34, -12, 12, 34]) line(g, [[px * 0.72, -60], [px, -32], [px * 1.25, -10]], seam, 1.8);
  line(g, [[-60, -24], [-34, -32], [-12, -34], [12, -34], [34, -32], [60, -24]], seam, 1.8);
  for (const [px, py] of [[-23, -42], [0, -46], [23, -42]]) {
    g.strokeStyle = "rgba(240,205,140,.35)";
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(px, py, 7, 4.5, 0, 0, 7);
    g.stroke();
  }
  if (snow > 0) {
    g.globalAlpha *= snow;
    g.fillStyle = "#f5f7f8";
    g.beginPath();
    g.ellipse(-28, -50, 30, 13, -0.35, 0, 7);
    g.ellipse(36, -47, 20, 10, 0.5, 0, 7);
    g.fill();
  }
  g.restore();
  tube(g, [[-54, -14], [0, -10], [54, -14]], [7, 8, 7], "#6b4726", { n: 4 });
  foot(-26, 0);
  foot(36, 0);
  g.restore();
}

function page(g: G, a: number, lines: [string, string][], shown: number, slide = 0) {
  if (a <= 0) return;
  g.save();
  g.globalAlpha *= a;
  g.translate(18, -318 + (1 - a) * 12);
  g.rotate(0.014);
  rect(g, -168, -122, 346, 250, "rgba(24,28,32,.3)", 3);
  rect(g, -174, -128, 346, 250, "#fbf6e6", 3);
  for (let i = 0; i < 6; i++) line(g, [[-160, -86 + i * 37], [160, -86 + i * 37]], "rgba(70,110,140,.24)", 1);
  line(g, [[-124, -128], [-124, 122]], "rgba(180,69,47,.4)", 1.2);
  g.beginPath();
  g.rect(-174, -126, 346, 246);
  g.clip();
  g.textBaseline = "alphabetic";
  lines.forEach(([n, text], i) => {
    const on = clamp(shown - i);
    if (on <= 0) return;
    const y = -92 + (i - slide) * 37;
    g.font = "italic 21px Georgia, serif";
    g.fillStyle = n === "Z" ? "#b4452f" : "#24303a";
    g.textAlign = "center";
    g.fillText(n, -149, y);
    g.textAlign = "left";
    g.font = "21px Georgia, serif";
    g.fillText(text.slice(0, Math.ceil(text.length * on)), -112, y);
  });
  g.restore();
}

function draw(g: G, w: number, h: number, z: number, t: number, extra: number) {
  const phone = w < 860;
  const s = phone ? Math.min(w / 560, h / 790) : Math.min(h / 600, w / 1100);
  const cx = phone ? w / 2 : w * 0.72;
  const gy = h * (phone ? 0.92 : 0.84);
  const rain = seg(z, 1.4, 1.9) * (1 - seg(z, 9.3, 9.7));
  const snow = seg(z, 9.4, 9.8) * (1 - seg(z, 10.4, 10.8));
  const sun = z < 5 ? 1 - rain : seg(z, 10.5, 11);
  const put = (a: string, b: string, k: number) => {
    const p = (v: string) => [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16));
    const [A, B] = [p(a), p(b)];
    return `#${A.map((v, i) => Math.round(mix(v, B[i], k)).toString(16).padStart(2, "0")).join("")}`;
  };
  const tone = (wet: string, dry: string, white: string) => put(put(wet, dry, sun), white, snow);
  const top = tone("#8d9ca3", "#a9cfdc", "#c3ccd3");
  const low = tone("#c9cfcb", "#f5e8c9", "#e8ecee");
  const S = g.createLinearGradient(0, 0, 0, gy);
  S.addColorStop(0, top);
  S.addColorStop(1, low);
  g.fillStyle = S;
  g.fillRect(0, 0, w, h);
  if (sun > 0) {
    g.globalAlpha = sun;
    dot(g, w * 0.9, h * 0.17, h * 0.045, "#fff1c4");
    g.globalAlpha = 1;
  }
  const hill = (y: number, a: number, l: number, o: number, c: string) => {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w + 14; x += 14) g.lineTo(x, y + Math.sin(x / (l * s) + o) * a);
    g.lineTo(w, h);
    g.fill();
  };
  hill(gy - 92 * s, 18 * s, 190, 0.6, tone("#87979a", "#b9c39a", "#d5dbde"));
  hill(gy - 52 * s, 12 * s, 130, 2.4, tone("#6f8378", "#94ab70", "#dfe4e6"));
  // Olive trees and a column, because we are in Greece
  const tree = (x: number, k: number, i: number) => {
    const y = gy - 34 * s;
    const c = tone("#50665a", "#6f8b56", "#a9b5b3");
    tube(g, [[x, y], [x + 5 * k, y - 26 * k], [x - 2 * k, y - 52 * k]], [12 * k, 8 * k, 6 * k], "#5a4836", { n: 3 });
    for (let j = 0; j < 9; j++) dot(g, x + (rnd(i * 9 + j) - 0.5) * 74 * k, y - (56 + rnd(i * 5 + j) * 36) * k, (13 + rnd(j + i) * 9) * k, shade(c, (rnd(j * 3 + i) - 0.6) * 0.25));
  };
  tree(cx - 236 * s, 1.05 * s, 1);
  tree(cx + 236 * s, 0.8 * s, 4);
  if (!phone) tree(cx - 620 * s, 0.9 * s, 7);
  const colX = cx + 168 * s;
  rect(g, colX, gy - 132 * s, 30 * s, 104 * s, tone("#c3c6c0", "#ede3cb", "#eef0f0"));
  for (let i = 1; i < 5; i++) line(g, [[colX + i * 6 * s, gy - 130 * s], [colX + i * 6 * s, gy - 30 * s]], "rgba(60,60,50,.2)", 1.2 * s);
  rect(g, colX - 5 * s, gy - 140 * s, 40 * s, 10 * s, tone("#b6bab4", "#dfd3b7", "#ffffff"));
  // Road
  const R = g.createLinearGradient(0, gy - 30 * s, 0, h);
  R.addColorStop(0, tone("#8a8577", "#dcc79c", "#e9edee"));
  R.addColorStop(1, tone("#5f5c54", "#b89a6c", "#c8d0d4"));
  g.fillStyle = R;
  g.fillRect(0, gy - 30 * s, w, h);
  const wet = rain * seg(z, 1.6, 2.8);
  if (wet > 0)
    for (let i = 0; i < 16; i++) {
      const px = rnd(i + 2) * w;
      const py = mix(gy - 16 * s, h, rnd(i + 31));
      const r = (26 + rnd(i) * 50) * s * wet;
      g.fillStyle = "rgba(190,206,212,.3)";
      g.beginPath();
      g.ellipse(px, py, r, r * 0.16, 0, 0, 7);
      g.fill();
      const u = (t * 1.3 + rnd(i) * 3) % 1;
      g.strokeStyle = `rgba(240,246,248,${(1 - u) * 0.8 * wet})`;
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(px, py, r * u * 0.7, r * u * 0.11, 0, 0, 7);
      g.stroke();
    }

  g.save();
  g.translate(cx, gy);
  g.scale(s, s);
  const race = 1 - seg(z, 0.45, 1);
  // Before the story: the end of the race
  if (race > 0) {
    line(g, [[128, 0], [128, -150]], "#5a4836", 5);
    g.fillStyle = "#b4452f";
    g.beginPath();
    g.moveTo(128, -150);
    g.quadraticCurveTo(152, -142 + Math.sin(t * 3) * 5, 178, -134 + Math.sin(t * 3 + 1) * 6);
    g.lineTo(128, -112);
    g.fill();
  }
  const tx = mix(20, 40, 1 - race);
  tortoise(g, tx, 0, { k: 1.18, t, up: seg(z, 0.7, 1.2), snow });
  if (race > 0.02) {
    person(g, mix(-24, -150, race), 0, ACHILLES, { walk: t * 7, amp: race > 0.6 ? 1.2 : 0.5 * race, t });
    tunic(g, mix(-24, -150, race), 2, false);
  }
  else {
    const writes = (z > 1.7 && z < 5.6) || snow > 0.5;
    person(g, tx - 24, -2, ACHILLES, { sit: true, reach: [40 + (writes ? Math.sin(t * 6) * 2.4 : 0), -84], far: [34, -77], pose: "pen", farPose: "flat", tool: pen("#3a2415", 22), nod: z > 10.6 ? -0.05 : 0.2 + Math.sin(t * 0.7) * 0.04, lean: 0.06, t });
    tunic(g, tx - 24, -2, true);
    g.save();
    g.translate(tx + 14, -80);
    g.rotate(-0.12);
    rect(g, -12, -3, 38, 6, "#7b3b2a", 1);
    rect(g, -10, -6, 34, 4, "#fbf6e6", 1);
    g.restore();
  }
  // The notebook
  const base: [string, string][] = [["A", "If it rains, the road is wet."], ["B", "It rains."]];
  const zed: [string, string] = ["Z", "The road is wet."];
  if (z > 1.4 && z < 3.55) page(g, seg(z, 1.45, 1.8) * (1 - seg(z, 3.35, 3.55)), [...base, zed], seg(z, 1.7, 2.1) * 2 + seg(z, 2.6, 3));
  else if (z < 5.45) page(g, seg(z, 3.55, 3.75) * (1 - seg(z, 5.25, 5.45)), [...base, [NAMES[0], more(0)], zed], 2 + seg(z, 4.6, 5));
  else if (z < 6.6) {
    const all: [string, string][] = [...base];
    for (let i = 0; i <= extra; i++) all.push([NAMES[i], more(i)]);
    page(g, seg(z, 5.45, 5.65) * (1 - seg(z, 6.35, 6.55)), all, all.length, Math.max(0, all.length - 6));
  } else if (z > 6.65 && z < 8.6) {
    // A rule is an arrow between the sheets, not one more sheet
    const a = seg(z, 6.7, 6.95) * (1 - seg(z, 8.3, 8.6));
    g.save();
    g.globalAlpha = a;
    const card = (x: number, y: number, n: string, text: string, c = "#24303a") => {
      rect(g, x - 97, y - 27, 200, 60, "rgba(24,28,32,.25)", 3);
      rect(g, x - 100, y - 31, 200, 60, "#fbf6e6", 3);
      g.fillStyle = c;
      g.textAlign = "center";
      g.font = "italic 15px Georgia, serif";
      g.fillText(n, x, y - 11);
      g.font = "17px Georgia, serif";
      g.fillText(text, x, y + 12);
    };
    card(-96, -392, "A", "rain → wet road");
    card(124, -392, "B", "rain");
    const go = seg(z, 7.1, 7.9);
    for (const x of [-96, 124]) line(g, [[x, -358], [mix(x, 14, go), mix(-358, -312, go)]], "#b4452f", 3);
    line(g, [[14, -312], [14, mix(-312, -278, go)]], "#b4452f", 3);
    if (go > 0.9) {
      line(g, [[6, -286], [14, -277], [22, -286]], "#b4452f", 3);
      card(14, -238, "Z", "wet road", "#b4452f");
    }
    g.restore();
  } else if (z > 9.4 && z < 10.6) {
    const all: [string, string][] = [];
    for (let i = 14; i < 21; i++) all.push([NAMES[i], more(i)]);
    page(g, seg(z, 9.5, 9.8) * (1 - seg(z, 10.3, 10.55)), all, 5 + ((t * 0.25) % 1 || 1), 0);
  }
  g.restore();

  if (rain > 0) {
    g.strokeStyle = `rgba(236,243,246,${0.5 * rain})`;
    g.lineWidth = 1.1;
    g.beginPath();
    for (let i = 0; i < 190; i++) {
      const y = ((rnd(i) * h * 1.2 + t * (620 + rnd(i + 7) * 320)) % (h * 1.2)) - h * 0.1;
      const x = rnd(i + 300) * w * 1.1 - y * 0.06;
      g.moveTo(x, y);
      g.lineTo(x - 1.6, y + 19);
    }
    g.stroke();
  }
  if (snow > 0) {
    g.globalAlpha = snow;
    for (let i = 0; i < 130; i++) {
      const y = (rnd(i) * h + t * (26 + rnd(i + 7) * 30)) % h;
      dot(g, rnd(i + 300) * w + Math.sin(t * 0.8 + i) * 12, y, 1.2 + rnd(i + 50) * 2.2, "#ffffff");
    }
    g.globalAlpha = 1;
  }
  veil(g, w, h, tone("#c3cac8", "#f3ead2", "#e6eaec"), 0.92);
  film(g, w, h, t, 0.4, 0.35);
}

function Again({ onAdd }: { onAdd: (n: number) => void }) {
  const [n, setN] = useState(0);
  const say =
    n === 0
      ? "(He accepts A, B, and C. He is a very polite animal. He only does not see why he must accept Z.)"
      : n < 3
        ? `I accept ${NAMES[n]}, says the tortoise. And now, why must I accept Z?`
        : n < 8
          ? "A beautiful line. (He means it. (There is still room on the page.))"
          : n < NAMES.length - 1
            ? "You can press this for a long time. (You are not getting closer. (I counted.))"
            : "There are no more letters. (The tortoise offers to wait for new ones.)";
  return (
    <>
      <p>So A, B, and C are in the book. Is it enough now?</p>
      <div className={styles.choices}>
        <button
          type="button"
          disabled={n >= NAMES.length - 1}
          onClick={() => {
            setN(n + 1);
            onAdd(n + 1);
          }}
        >
          Write one more line
        </button>
      </div>
      <div className={styles.answer} aria-live="polite">
        <Tell key={say}>{say}</Tell>
      </div>
    </>
  );
}

export function TortoiseStory({ children }: { children: React.ReactNode }) {
  const extra = useRef(0);
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => draw(g, w, h, z, t, extra.current), []);
  const onAdd = useCallback((n: number) => {
    extra.current = n;
  }, []);
  const steps: Step[] = [
    {
      kind: "title",
      body: (
        <>
          <h1>The tortoise was not convinced</h1>
          <Tell>A story about one small step. (Please scroll. He will not.)</Tell>
        </>
      ),
    },
    { body: <Tell>Achilles has won the race after all. (Zeno said that this is impossible. (Zeno did not come to watch.)) He is tired, and there is no chair, so he sits down on the tortoise. (The tortoise does not mind. He has a question.)</Tell> },
    { body: <Tell>It starts to rain. Achilles has a notebook, and he writes down two things that they both believe. (A tortoise believes in rain. He lives in a raincoat.)</Tell> },
    { body: <Tell>Then he writes a third line. The road is wet. (He is very happy with it. He did not even look at the road.)</Tell> },
    { body: <Tell>I accept A, says the tortoise. I accept B, too. But I do not accept Z yet. Why must I? (His feet are in the water. (He says that this is not an argument.))</Tell> },
    { body: <Tell>Because if A and B are true, then Z is true! That is very good, says the tortoise. It sounds important. Please write it down. So Achilles writes it down, and calls it C. (This was the mistake. (Do you see it? He did not.))</Tell> },
    { body: <Again onAdd={onAdd} /> },
    { kind: "quote", body: <p>A rule is not one more sentence.</p> },
    { body: <Tell note={<>This is why a logic needs at least one rule, and cannot live from axioms alone. In a proof checker like Lean, the step is one small piece of code in the kernel: it takes a proof of “A implies B” and a proof of A, and gives back a proof of B.</>}>A sentence lies on the paper and waits. A step is something that you do. You can write the step down, but then it is a sentence, and it also lies there and waits. (Somebody has to move. (Not the tortoise.))</Tell> },
    { body: <Tell>Even a machine that checks proofs has a small part inside that does not argue. It sees A, it sees that A gives Z, and it goes. (We looked at this part very, very carefully. (And then we also just went.))</Tell> },
    { body: <Tell note={<>Lewis Carroll, 1895. In his story it is about a triangle and not about rain, and the winter is mine. But some months do pass, and the notebook is nearly full.</>}>Months later, somebody comes along the same road. They are still there. Achilles is still writing. (The man who told us this had to go to the bank, so we do not know more. (Really. It is in the text.))</Tell> },
    { body: <Tell>Then the sun comes out, and the road gets dry. The tortoise looks at it for a long time. All right, he says. Now I accept Z. (He was never fast.)</Tell> },
  ];
  return (
    <Story steps={steps} draw={scene} theme={{ "--story-ink": "#1f2a30", "--story-back": "#fbf6e6", "--story-panel": "rgba(251,246,230,.9)" } as React.CSSProperties}>
      {children}
    </Story>
  );
}
