"use client";

import { useState } from "react";
import fig from "../chinese-room/chinese-room.module.css";
import styles from "./essay.module.css";

export function Liar() {
  const [trail, setTrail] = useState<string[]>([]);
  const last = trail[trail.length - 1];
  const next = last === "true" ? "false" : "true";
  return (
    <figure className={fig.figure}>
      <p className={styles.big}>“This sentence is false.”</p>
      <div className={fig.tabs}>
        {last ? (
          <>
            <button type="button" className={`${fig.tab} ${fig.tabOn}`} onClick={() => setTrail([...trail, next])}>
              So it is {next}
            </button>
            <button type="button" className={fig.tab} onClick={() => setTrail([])}>
              Start again
            </button>
          </>
        ) : (
          ["true", "false"].map((v) => (
            <button key={v} type="button" className={fig.tab} onClick={() => setTrail([v])}>
              Suppose it is {v}
            </button>
          ))
        )}
      </div>
      <div className={fig.replyText} aria-live="polite">
        <p>
          {!last
            ? "Choose a value and follow it."
            : last === "true"
              ? "If it is true, then things are as it says. It says that it is false."
              : "If it is false, then things are not as it says. It says that it is false, so it is not false."}
        </p>
      </div>
      <p className={styles.trail}>{trail.slice(-14).join(" → ")}</p>
    </figure>
  );
}

const PAIRS: Record<string, [string, string, string]> = {
  liar: ["The other card tells the truth.", "The other card lies.", "No values fit. Follow the arrows, and the value of the first card changes each time you come back."],
  friends: ["The other card tells the truth.", "The other card tells the truth.", "Two ways fit: both true, or both false. Nothing on the cards tells you which."],
  enemies: ["The other card lies.", "The other card lies.", "Two ways fit again: one is true and the other is false. But which one?"],
};

export function Cards() {
  const [k, setK] = useState("liar");
  const [a, b, say] = PAIRS[k];
  return (
    <figure className={fig.figure}>
      <div className={fig.tabs}>
        {Object.entries({ liar: "One of each", friends: "Two friends", enemies: "Two enemies" }).map(([x, l]) => (
          <button key={x} type="button" className={`${fig.tab} ${x === k ? fig.tabOn : ""}`} aria-pressed={x === k} onClick={() => setK(x)}>
            {l}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 640 210" className={fig.scene} role="img" aria-label={`Two cards. Left: ${a} Right: ${b}`}>
        <path id="over" d="M150 66 C230 -6 410 -6 490 66" stroke="var(--accent)" strokeWidth="1.5" />
        <path id="under" d="M490 144 C410 216 230 216 150 144" stroke="var(--accent)" strokeWidth="1.5" />
        <circle r="5" fill="var(--accent)">
          <animateMotion dur="5s" repeatCount="indefinite" path="M150 66 C230 -6 410 -6 490 66 L490 144 C410 216 230 216 150 144 L150 66" />
        </circle>
        {[a, b].map((s, i) => (
          <g key={i}>
            <rect x={i ? 356 : 16} y="66" width="268" height="78" fill="var(--widget-bg)" stroke="var(--ink)" strokeWidth="1.4" />
            <text x={i ? 490 : 150} y="111" textAnchor="middle" fontSize="18" fontStyle="italic" fill="var(--ink)">
              {s}
            </text>
          </g>
        ))}
      </svg>
      <div className={fig.replyText} aria-live="polite">
        <p>{say}</p>
      </div>
    </figure>
  );
}

const HOLE = 'const t = %;\nprint(t.replace("%", JSON.stringify(t)));';
const QUINE = HOLE.replace("%", () => JSON.stringify(HOLE));

export function Quine() {
  const [step, setStep] = useState(0);
  const [out, setOut] = useState("");
  const run = () => {
    let text = "";
    new Function("print", QUINE)((s: string) => {
      text += s;
    });
    setOut(text);
    setStep(2);
  };
  return (
    <figure className={fig.figure}>
      <pre className={styles.code}>{step ? QUINE : HOLE}</pre>
      {step === 2 ? <pre className={styles.code}>{out}</pre> : null}
      <div className={fig.tabs}>
        {step === 0 ? (
          <button type="button" className={fig.tab} onClick={() => setStep(1)}>
            Fill the hole with the text itself
          </button>
        ) : (
          <button type="button" className={fig.tab} onClick={run}>
            Run it
          </button>
        )}
        {step ? (
          <button type="button" className={fig.tab} onClick={() => setStep(0)}>
            Start again
          </button>
        ) : null}
      </div>
      <div className={fig.replyText} aria-live="polite">
        <p>
          {step === 0
            ? "A text with a hole. The hole is the first percent sign."
            : step === 1
              ? "Now it is a program. It has not run yet."
              : out === QUINE
                ? `The program above, and what it printed below. Both have ${out.length} characters, and they are the same.`
                : "The two texts are different. (That should not happen.)"}
        </p>
      </div>
    </figure>
  );
}
