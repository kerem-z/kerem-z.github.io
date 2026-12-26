"use client";

import { useCallback, useRef, useState } from "react";
import { cat, clamp, closeUp, dot, ease, film, line, mix, near, person, rect, rnd, seg, shade, tube, veil, type G, type Look } from "../story/art";
import { Story, Tell, type Step } from "../story/Story";
import styles from "../story/story.module.css";

/** Wilhelm von Osten, the owner. */
const WILHELM: Look = { skin: "#d9a987", hair: "#dcd8cf", cut: "receding", mustache: true, top: "#3c3a3f", legs: "#4a4540", shoes: "#1c1815", coat: true, portrait: { name: "osten", h: 205, x: 4, y: 40 } };
/** Oskar Pfungst, who asked the better question. */
const OSKAR: Look = { skin: "#dfb491", hair: "#5a3b25", cut: "slick", mustache: true, top: "#55707a", legs: "#3d3a3a", shoes: "#231b16", shirt: "#f3ecdc", tie: "#8c3626" };
const PANEL: Look[] = [
  { skin: "#cf9f80", hair: "#3a2a20", cut: "receding", glasses: true, top: "#5b4a3d", legs: "#3e352f", shoes: "#1d1714", shirt: "#eee5d3", tie: "#2f2a2a" },
  { skin: "#ddb08f", hair: "#8d8378", cut: "slick", mustache: true, top: "#40506a", legs: "#2f3646", shoes: "#16161a", shirt: "#eee5d3", tie: "#b98a2e" },
  { skin: "#d3a384", hair: "#c9c3b8", cut: "receding", mustache: true, top: "#6a5a49", legs: "#4a4037", shoes: "#1d1714", vest: "#8a6b3a", shirt: "#eee5d3" },
];

const ASKED = 5;
/** How much higher the board hangs than the head of the horse. */
const UP = 62;
const BEAT = 0.62;
/** Counting with a hoof: beats, then a rest. At time 0 (reduced motion) the count is complete. */
function taps(t: number, n: number, rest = 2.6) {
  if (t <= 0) return { n, lift: 0, done: 1 };
  const u = t % (n * BEAT + rest);
  const b = u / BEAT;
  return { n: Math.min(n, Math.floor(b + 0.35)), lift: b < n ? Math.pow(Math.max(0, Math.sin(b * Math.PI * 2)), 0.8) : 0, done: clamp((u - n * BEAT + 0.15) * 5) };
}

/** A trotting horse in profile, looking right. The front hoof is on x + 50. */
function horse(g: G, x: number, y: number, c: string, o: { face?: number; k?: number; lift?: number; nod?: number; blind?: number; t?: number }) {
  const { face = 1, k = 1, lift = 0, nod = 0, blind = 0, t = 0 } = o;
  g.save();
  g.translate(x, y);
  g.scale(face * k, k);
  g.save();
  g.scale(1, 0.1);
  const S = g.createRadialGradient(-8, 0, 10, -8, 0, 120);
  S.addColorStop(0, "rgba(20,12,8,.5)");
  S.addColorStop(1, "rgba(20,12,8,0)");
  g.fillStyle = S;
  g.fillRect(-130, -120, 260, 240);
  g.restore();
  const hoof = (hx: number, hy: number, a: number) => {
    g.save();
    g.translate(hx, hy);
    g.rotate(a);
    g.fillStyle = "#17110d";
    g.beginPath();
    g.moveTo(-5, -5);
    g.lineTo(5, -5);
    g.lineTo(9, 4);
    g.lineTo(-7, 4);
    g.fill();
    g.restore();
  };
  const leg = (p: number[][], w: number[], shadeBy: number, a = 0) => {
    const e = p[p.length - 1];
    hoof(e[0] + 1, e[1] + 2, a);
    tube(g, p, w, shade(c, shadeBy), { n: 5 });
  };
  const hind = (dx: number, s: number) => leg([[-66 + dx, -104], [-56 + dx, -68], [-74 + dx, -40], [-68 + dx, -12], [-66 + dx, -6]], [38, 22, 12, 8.5, 10], s);
  hind(13, -0.45);
  leg([[40, -96], [44, -54], [42, -14], [43, -6]], [24, 13, 8.5, 10], -0.45);
  // Tail
  const sw = Math.sin(t * 1.1) * 5;
  tube(g, [[-84, -136], [-101, -122], [-104 + sw * 0.4, -86], [-99 + sw, -44]], [9, 15, 17, 5], shade(c, -0.6), { n: 5 });
  hind(0, 0);
  tube(g, [[-68, -118], [-30, -112], [10, -110], [42, -114]], [56, 57, 58, 54], c, { n: 14, dark: 0.3, light: 0.08 });
  // The leg that counts
  const L = ease(lift);
  leg([[46, -100], [mix(50, 70, L), mix(-55, -66, L)], [mix(49, 60, L), mix(-14, -32, L)], [mix(50, 57, L), mix(-6, -25, L)]], [27, 14, 9, 10.5], 0.03, L * 0.7);
  // Neck and head
  const n = nod * 9;
  tube(g, [[44, -124], [72, -156], [90, -190 + n]], [50, 37, 25], c, { n: 8, dark: 0.4, light: 0.1 });
  tube(g, [[30, -146], [56, -172], [78, -204 + n], [92, -210 + n]], [9, 12, 10, 5], shade(c, -0.62), { n: 4 });
  g.save();
  g.translate(92, -196 + n);
  g.rotate(nod * 0.24);
  const ear = (ex: number, cc: string) => {
    g.fillStyle = cc;
    g.beginPath();
    g.moveTo(ex - 5, -6);
    g.quadraticCurveTo(ex - 4, -20, ex + 2, -26);
    g.quadraticCurveTo(ex + 8, -15, ex + 5, -5);
    g.fill();
  };
  ear(6, shade(c, -0.4));
  tube(g, [[0, 0], [20, 14], [38, 31], [46, 39]], [28, 26, 17, 16], c, { n: 7, dark: 0.35, light: 0.13 });
  ear(-1, shade(c, 0.04));
  tube(g, [[4, -10], [16, -2], [22, 6]], [8, 7, 3], shade(c, -0.6), { n: 3 });
  dot(g, 18, 6, 2.9, "#0c0806");
  dot(g, 18.9, 5.2, 0.8, "#f4efe4");
  dot(g, 47, 36, 1.9, "#0c0806");
  line(g, [[41, 46], [47, 45]], shade(c, -0.6), 1.2);
  // Halter
  line(g, [[29, 34], [41, 21]], "#8c5a2c", 2.4);
  line(g, [[34, 28], [4, 16]], "#8c5a2c", 2);
  line(g, [[6, -11], [3, 16]], "#8c5a2c", 2);
  if (blind > 0) {
    g.globalAlpha *= blind;
    rect(g, 7, -7, 23, 22, "#241a14", 3);
    rect(g, 9, -5, 19, 18, "#3a2b21", 2);
  }
  g.restore();
  g.restore();
}

function chalk(g: G, x: number, y: number, text: string, size: number, a: number, align: CanvasTextAlign = "center") {
  if (a <= 0) return;
  g.save();
  g.globalAlpha *= a;
  g.fillStyle = "#f4efe2";
  g.font = `${size}px Georgia, serif`;
  g.textAlign = align;
  g.textBaseline = "alphabetic";
  g.fillText(text, x, y - UP);
  g.restore();
}

/** One stroke for every tap, crossed at five. */
function tally(g: G, x: number, y: number, n: number) {
  for (let i = 0; i < n; i++) {
    const f = Math.floor(i / 5);
    const j = i % 5;
    const bx = x + f * 58;
    const by = y - UP;
    if (j < 4) line(g, [[bx + j * 10, by], [bx + j * 10 + 1.5, by - 30]], "#f4efe2", 2.8);
    else line(g, [[bx - 7, by - 5], [bx + 38, by - 25]], "#f4efe2", 2.8);
  }
}

function yard(g: G, w: number, evening: number) {
  const W = g.createLinearGradient(0, -700, 0, 0);
  W.addColorStop(0, shade("#b99f78", -0.5 * evening));
  W.addColorStop(1, shade("#dcc6a0", -0.42 * evening));
  g.fillStyle = W;
  g.fillRect(-w, -1400, 2 * w, 1400);
  for (let r = 0; r < 4; r++)
    for (let i = -14; i < 9; i++) {
      const x = i * 92 + 20;
      const y = -350 - r * 132;
      rect(g, x - 5, y - 5, 50, 84, "#a78c66");
      const lit = evening * (rnd(i * 13 + r * 7) > 0.55 ? 1 : 0);
      rect(g, x, y, 40, 72, lit > 0.5 ? "#f1c873" : "#5f6668");
      line(g, [[x + 20, y], [x + 20, y + 72]], "#d9cdb4", 2.4);
      line(g, [[x, y + 24], [x + 40, y + 24]], "#d9cdb4", 2.4);
      rect(g, x - 8, y + 78, 56, 6, "#c9b48e");
    }
  // Stable door and the wooden board
  rect(g, 214, -212, 96, 212, shade("#6a4a30", -0.3 * evening));
  for (let i = 1; i < 6; i++) line(g, [[214 + i * 16, -212], [214 + i * 16, 0]], "rgba(0,0,0,.28)", 1.5);
  line(g, [[220, -206], [304, -112]], "rgba(0,0,0,.25)", 6);
  rect(g, -176, -262 - UP, 268, 104, "#5b4028", 3);
  rect(g, -169, -255 - UP, 254, 90, "#2c3632", 2);
  const F = g.createLinearGradient(0, 0, 0, 220);
  F.addColorStop(0, shade("#a08a6c", -0.4 * evening));
  F.addColorStop(1, shade("#6f5d47", -0.4 * evening));
  g.fillStyle = F;
  g.fillRect(-w, 0, 2 * w, 900);
  for (let r = 0; r < 9; r++)
    for (let i = -30; i < 24; i++) {
      const y = 6 + r * r * 3 + r * 7;
      const s = 1 + r * 0.24;
      g.strokeStyle = "rgba(60,44,28,.2)";
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse((i + (r % 2) / 2) * 30 * s, y, 13 * s, 3.4 * s, 0, 0, 7);
      g.stroke();
    }
}

/** The old photograph with the source tag in the corner, and where the classifier looks. */
function photo(g: G, z: number, t: number, a: number) {
  g.save();
  g.globalAlpha *= a;
  const car = seg(z, 10.45, 10.8);
  g.translate(0, -250);
  rect(g, -196, -142, 392, 296, "rgba(30,20,12,.35)", 2);
  rect(g, -200, -148, 392, 296, "#fbf7ee", 2);
  g.beginPath();
  g.rect(-186, -134, 364, 236);
  g.clip();
  const S = g.createLinearGradient(0, -134, 0, 102);
  S.addColorStop(0, "#bcd3da");
  S.addColorStop(0.62, "#eee6cf");
  S.addColorStop(0.63, "#93a56c");
  S.addColorStop(1, "#6d8350");
  g.fillStyle = S;
  g.fillRect(-186, -134, 364, 236);
  for (let i = 0; i < 9; i++) dot(g, -180 + i * 46, 4 - rnd(i) * 9, 17 + rnd(i + 4) * 12, "#7c9160");
  if (car < 1) {
    g.save();
    g.globalAlpha *= 1 - car;
    horse(g, -4, 84, "#8a5a35", { k: 0.86, t });
    g.restore();
  }
  if (car > 0) {
    g.save();
    g.globalAlpha *= car;
    g.translate(0, 78);
    g.fillStyle = "#b8432f";
    g.beginPath();
    g.moveTo(-104, -10);
    g.quadraticCurveTo(-108, -40, -70, -42);
    g.quadraticCurveTo(-48, -78, -16, -78);
    g.lineTo(24, -78);
    g.quadraticCurveTo(48, -74, 64, -44);
    g.quadraticCurveTo(108, -40, 108, -10);
    g.fill();
    g.fillStyle = "#dfe9ea";
    g.beginPath();
    g.moveTo(-54, -44);
    g.quadraticCurveTo(-40, -68, -14, -69);
    g.lineTo(22, -69);
    g.quadraticCurveTo(38, -66, 48, -44);
    g.fill();
    line(g, [[4, -70], [4, -12]], "#8f3222", 3);
    for (const x of [-62, 62]) {
      dot(g, x, -8, 21, "#1f1c1a");
      dot(g, x, -8, 10, "#b9b5ac");
    }
    g.restore();
  }
  const tag = z > 10.45 ? seg(z, 10.65, 10.95) : 1;
  g.globalAlpha = a * tag;
  rect(g, -182, 84, 126, 14, "rgba(255,255,255,.75)");
  g.fillStyle = "#2a2119";
  g.font = "10px Georgia, serif";
  g.textAlign = "left";
  g.fillText("photo archive, no. 1904", -178, 94);
  // Heat map: on the tag, not on the animal
  const heat = z < 10.4 ? seg(z, 9.75, 10.1) : tag;
  g.globalAlpha = a * heat;
  for (const [hx, hy, r, k] of [[-126, 90, 74, 0.85], [-160, 90, 40, 0.8], [-86, 92, 40, 0.65], [58, -36, 30, 0.14]]) {
    const H = g.createRadialGradient(hx, hy, 0, hx, hy, r);
    H.addColorStop(0, `rgba(214,48,24,${k * (0.92 + 0.08 * Math.sin(t * 2))})`);
    H.addColorStop(0.5, `rgba(236,150,40,${k * 0.5})`);
    H.addColorStop(1, "rgba(236,170,60,0)");
    g.fillStyle = H;
    g.fillRect(hx - r, hy - r, 2 * r, 2 * r);
  }
  g.restore();
  g.save();
  g.globalAlpha *= a;
  g.fillStyle = "#2a2119";
  g.font = "italic 21px Georgia, serif";
  g.textAlign = "center";
  g.fillText(car > 0.5 && tag < 0.5 ? "the machine says: car" : "the machine says: horse", -4, -118);
  g.restore();
}

type Way = "knows" | "guest" | "blind";
type Pick = { way: Way; at: number } | null;

function draw(g: G, w: number, h: number, z: number, t: number, pick: Pick) {
  const phone = w < 860;
  const s = phone ? Math.min(w / 620, h / 780) : Math.min(h / 620, w / 1150);
  const cx = phone ? w / 2 : w * 0.72;
  const gy = h * (phone ? 0.93 : 0.86);
  const to: [number, number] = [phone ? w / 2 : w * 0.71, h * (phone ? 0.66 : 0.52)];
  const evening = seg(z, 11.3, 12);
  g.save();
  closeUp(g, near(z, 1, 0.2), cx - 30 * s, gy - 128 * s, to[0], to[1], phone ? 1.35 : 1.6);
  closeUp(g, near(z, 7.98, 0.2), cx - 96 * s, gy - 142 * s, to[0], to[1], phone ? 2.3 : 2.9);
  g.translate(cx, gy);
  g.scale(s, s);
  yard(g, (w / s) * 1.5, evening);

  // What is on the board
  let count = { n: 0, lift: 0, done: 1 };
  let blind = 0;
  if (z < 2.6) {
    count = taps(t, ASKED);
    chalk(g, -106, -198, "2 + 3", 34, seg(z, 1.4, 1.8));
    if (z > 1.6) tally(g, -32, -194, count.n);
  } else if (z < 3.6) {
    const a = seg(z, 2.6, 2.8) * (1 - seg(z, 3.3, 3.55));
    chalk(g, -118, -196, "½ + ¼", 32, a);
    chalk(g, -28, -196, "10:45", 28, a);
    chalk(g, 50, -196, "♪", 40, a);
    count = taps(t, 3);
  } else if (z > 5.4 && z < 6.55) {
    const way = pick?.way ?? "knows";
    const stop = way === "knows" ? ASKED : 13;
    const u = t && pick ? t - pick.at : 99;
    count = { n: pick ? clamp(Math.floor(u / BEAT + 0.35), 0, stop) : 0, lift: pick && u / BEAT < stop ? Math.max(0, Math.sin((u / BEAT) * Math.PI * 2)) : 0, done: u / BEAT > stop ? 1 : 0 };
    blind = way === "blind" ? 1 : 0;
    const a = seg(z, 5.4, 5.7) * (1 - seg(z, 6.3, 6.5));
    g.save();
    g.globalAlpha = a;
    chalk(g, -120, -198, way === "guest" && pick ? "?" : "2 + 3", 34, 1);
    tally(g, -64, -194, count.n);
    g.restore();
  } else if (z >= 6.55 && z < 7.5) {
    // Pfungst's count: 50 of 56 seen, 2 of 35 not seen
    const a = seg(z, 6.6, 6.9) * (1 - seg(z, 7.2, 7.45));
    g.save();
    g.globalAlpha = a;
    const grid = (x: number, all: number, ok: number, name: string) => {
      for (let i = 0; i < all; i++) {
        const px = x + (i % 10) * 10.4;
        const py = -226 - UP + Math.floor(i / 10) * 9.6;
        if (i < ok) dot(g, px, py, 3.7, "#f2c667");
        else {
          g.strokeStyle = "#a9b0a8";
          g.lineWidth = 1;
          g.beginPath();
          g.arc(px, py, 3.2, 0, 7);
          g.stroke();
        }
      }
      chalk(g, x - 4, -237, name, 13, 1, "left");
    };
    grid(-156, 56, 50, "he sees the man");
    grid(-28, 35, 2, "he does not");
    g.restore();
    blind = Math.sin(t * 0.9) > 0 && t ? 1 : 0;
  } else if (z >= 7.5 && z < 9) count = taps(t, ASKED);
  if (z > 8.9 && z < 11.3) count = { n: 0, lift: 0, done: 1 };

  // The commission
  const there = seg(z, 3.45, 3.9) * (1 - seg(z, 5.2, 5.5));
  if (there > 0) {
    g.save();
    g.globalAlpha = there;
    PANEL.forEach((p, i) => person(g, [-222, -26, 34][i], -14, p, { k: 0.93, face: i ? 1 : 1, nod: 0.12 + Math.sin(t * 0.9 + i * 2) * 0.06, reach: i === 1 ? [12, -132] : undefined, pose: "point", t: t + i }));
    g.restore();
  }
  horse(g, 118, 0, "#3b2a22", { face: -1, lift: count.lift, nod: 0.25 + Math.sin(t * 0.8) * 0.12, blind, t });

  // Wilhelm bends over the hoof; at the right number his head goes up a little.
  const oskar = seg(z, 4.5, 4.95) * (1 - seg(z, 6.9, 7.3));
  const guest = pick?.way === "guest" && z > 5.4 && z < 6.55;
  const known = z < 5.4 || z > 6.55 || !guest;
  const bend = z > 1.4 && z < 9 && known ? 1 - count.done : z > 5.4 && z < 6.55 ? 1 : 0;
  const evenFeed = seg(z, 11.4, 11.9);
  person(g, -108, 6, WILHELM, {
    lean: 0.03 + 0.1 * bend,
    nod: mix(0, 0.34, bend) + (z > 7.4 && z < 9 ? 0 : Math.sin(t * 0.7) * 0.02),
    reach: evenFeed > 0.4 ? [66, -128] : z < 1.6 ? [44, -118] : [20, -76],
    pose: evenFeed > 0.4 || z < 1.6 ? "open" : "relax",
    tool: evenFeed > 0.4 ? (q) => tube(q, [[8, -4], [17, -5], [27, -6]], [6, 5, 1.6], "#dd7a28", { n: 3 }) : undefined,
    t,
  });
  if (oskar > 0) {
    g.globalAlpha = oskar;
    person(g, mix(-300, -196, ease(oskar)), 10, OSKAR, { walk: oskar * 9, amp: oskar < 0.98 ? 0.6 : 0, reach: oskar > 0.95 ? [30, -90] : undefined, pose: "grip", nod: 0.1, t });
    if (oskar > 0.95) rect(g, -170, -90, 26, 32, "#f2ead8", 1);
    g.globalAlpha = 1;
  }
  cat(g, 250, 14, "#8d6a4a", { face: -1, t });
  if (z > 8.95 && z < 11.3) {
    const a = seg(z, 9.4, 9.75) * (1 - seg(z, 11.05, 11.3));
    g.fillStyle = `rgba(226,208,176,${0.72 * a})`;
    g.fillRect(-w / s, -1400, (2 * w) / s, 2400);
    photo(g, z, t, a);
  }
  g.restore();
  if (phone && z < 0.8) {
    // The title stands on the wall, so the upper windows step back
    const V = g.createLinearGradient(0, 0, 0, h * 0.5);
    V.addColorStop(0, `rgba(230,214,182,${0.94 * (1 - seg(z, 0.4, 0.8))})`);
    V.addColorStop(0.7, `rgba(230,214,182,${0.88 * (1 - seg(z, 0.4, 0.8))})`);
    V.addColorStop(1, "rgba(230,214,182,0)");
    g.fillStyle = V;
    g.fillRect(0, 0, w, h * 0.5);
  }
  veil(g, w, h, evening > 0.5 ? "#cdb58c" : "#e6d6b6", 1);
  film(g, w, h, t, 0.5, 0.5);
}

const SAY: Record<Way, [string, string]> = {
  knows: ["Wilhelm asks, and he knows", "Five. Of course five. (He gets his carrot.)"],
  guest: ["A man asks who does not know", "Hans taps, and taps, and looks at the man. The man looks at Hans. (Nobody in this yard is going to stop.)"],
  blind: ["Hans cannot see who asks", "The same question, the same man, the same horse. And Hans does not stop at five. (He turns his head and tries to look around the leather.)"],
};

function Question({ onPick }: { onPick: (w: Way) => void }) {
  const [a, setA] = useState<Way | null>(null);
  return (
    <>
      <p>Now you are Oskar. What do you try?</p>
      <div className={styles.choices} style={{ maxWidth: "24rem" }}>
        {(Object.keys(SAY) as Way[]).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={a === k}
            onClick={() => {
              setA(k);
              onPick(k);
            }}
          >
            {SAY[k][0]}
          </button>
        ))}
      </div>
      <div className={styles.answer} aria-live="polite">
        <Tell key={a}>{a ? SAY[a][1] : "(Try all three. Hans has time.)"}</Tell>
      </div>
    </>
  );
}

export function HansStory({ children }: { children: React.ReactNode }) {
  const pick = useRef<{ way: Way; at: number } | null>(null);
  const now = useRef(0);
  const scene = useCallback((g: G, w: number, h: number, z: number, t: number) => {
    now.current = t;
    draw(g, w, h, z, t, pick.current);
  }, []);
  const onPick = useCallback((way: Way) => {
    pick.current = { way, at: now.current };
  }, []);
  const steps: Step[] = [
    {
      kind: "title",
      body: (
        <>
          <h1>The horse who could count</h1>
          <Tell>A story about a very good student. (Please scroll. He is waiting for a question.)</Tell>
        </>
      ),
    },
    { body: <Tell note={<>Wilhelm von Osten and the horse called Clever Hans. The yard, the visitors, and the experiments are real. The cat is mine.</>}>Berlin, 1904. This is Wilhelm, and this is Hans. Wilhelm gives him lessons in the yard, every day, for years. (Without a whip. With carrots. (I know schools that do it the other way around.))</Tell> },
    { body: <Tell>Wilhelm asks: how much is two and three? Hans taps five times with his foot. Then he stops. (He always stops. (This is the interesting part, but nobody looks at it yet.))</Tell> },
    { body: <Tell>He can do fractions. He can read a clock. He knows the days of the week and the notes of the piano. (All of it with one foot.)</Tell> },
    { body: <Tell note={<>The commission reported in September 1904. A manager of a circus was one of its members.</>}>So a commission comes to the yard. They look for the trick, and they are people who know tricks. They write that there is no trick. (They are right. There is no trick. (It is something better.))</Tell> },
    { body: <Tell>Then comes Oskar. He does not ask if Hans is clever. He asks who else in the yard knows the answer. (Write this question down. You will need it again.)</Tell> },
    { body: <Question onPick={onPick} /> },
    { body: <Tell note={<>These are the numbers from one series with blinders in Pfungst’s book. In eleven more tests nobody could say if Hans saw the man or not.</>}>Oskar counts. When Hans sees the man, 50 of 56 answers are right. When he does not, 2 of 35. (One man, one horse, two pieces of leather.)</Tell> },
    { body: <Tell>So Oskar stops looking at the horse, and looks at Wilhelm. When the tapping starts, Wilhelm bends a little to see the foot. At the right number, his head comes up. It is very small. (Wilhelm does not know that he does it. (Oskar knew it, and he still could not stop doing it.))</Tell> },
    { kind: "quote", body: <p>Hans could not count. He could read a face.</p> },
    { body: <Tell note={<>Lapuschkin and others, 2019. The picture here is my drawing, not theirs, and the text in the corner is invented.</>}>A hundred years later, somebody trains a machine to find horses in photographs. It is very good at it. Then somebody asks where it looks. (In the corner. Some of the horse pictures came from one archive, and the archive had written its name there.)</Tell> },
    { body: <Tell>They put the same small text on a picture of a car. The machine says: horse. (It was a good student. It got every carrot. (Nobody had asked who else in the picture knows the answer.))</Tell> },
    { body: <Tell>Wilhelm never believed Oskar. In the evening he goes back into the yard and asks for two and three. Hans looks at him for a long time, and taps five times. (He was right. He was always right about Wilhelm.)</Tell> },
  ];
  return (
    <Story steps={steps} draw={scene} theme={{ "--story-ink": "#222222", "--story-back": "#ededed", "--story-panel": "rgba(237,237,237,.92)" } as React.CSSProperties}>
      {children}
    </Story>
  );
}
