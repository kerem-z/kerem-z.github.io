"use client";

import { useState } from "react";
import { VISIT_OPS } from "../chinese-room/room";
import { calendarSeconds, humanDuration, SpeedFigure } from "../chinese-room/SpeedFigure";
import { InlineButton, Scrub, TeX } from "../chinese-room/ui";
import { Cap } from "./parts";

const sci = (v: number) => {
  if (v < 1e4) return Math.round(v).toLocaleString("en-US");
  const e = Math.floor(Math.log10(v));
  const m = v / 10 ** e;
  return `${m >= 9.95 ? "10" : m.toFixed(1).replace(/\.0$/, "")}×10${toSup(m >= 9.95 ? e + 1 : e)}`;
};
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const toSup = (n: number) =>
  String(n)
    .split("")
    .map((d) => SUP[+d])
    .join("");

/** The arithmetic of Section 7, with numbers that can be dragged. */
export function Speed() {
  const [ops, setOps] = useState(1e9);
  const [secs, setSecs] = useState(5);
  const [hours, setHours] = useState(8);
  const T = calendarSeconds(ops, secs, hours);
  return (
    <>
      <p>
        Say the job takes{" "}
        <Scrub value={ops} min={10} max={1e14} step={0.1} log format={sci} onChange={setOps} label="Number of operations" />{" "}
        elementary operations, each takes the man{" "}
        <Scrub
          value={secs}
          min={0.5}
          max={60}
          step={0.5}
          format={(v) => `${v} seconds`}
          onChange={setSecs}
          label="Seconds per operation"
        />
        , and he works{" "}
        <Scrub value={hours} min={1} max={24} step={1} format={(v) => `${v} hours`} onChange={setHours} label="Hours per day" />{" "}
        a day. Then one run takes
      </p>
      <TeX block>{`T = N \\cdot s \\cdot \\frac{24}{h} \\;\\approx\\; \\text{${humanDuration(T)}}.`}</TeX>
      <p>
        Some sizes for <TeX>{"N"}</TeX>:{" "}
        <InlineButton
          onClick={() => {
            setOps(VISIT_OPS);
            setSecs(2);
          }}
        >
          the whole visit in Figure 1
        </InlineButton>{" "}
        is {VISIT_OPS} operations, counted as every check, every copied shape and every page turn. A neural network
        producing one word does very roughly one multiplication and one addition per weight, so{" "}
        <InlineButton
          onClick={() => {
            setOps(1e9);
            setSecs(5);
          }}
        >
          one word from a network with a billion weights
        </InlineButton>{" "}
        is about <TeX>{"10^9"}</TeX> multiply-adds, and{" "}
        <InlineButton
          onClick={() => {
            setOps(2e12);
            setSecs(10);
          }}
        >
          a twenty-word reply from one with a hundred billion
        </InlineButton>{" "}
        is about <TeX>{"2 \\times 10^{12}"}</TeX>. These are back-of-the-envelope figures: they ignore everything but the
        weights, count a word as one step of the model, and assume a person can multiply and add two decimals in a few
        seconds without error, which is generous.
      </p>

      <SpeedFigure seconds={T} />
      <Cap n={3}>
        The time for one run on a logarithmic clock, from a second to the age of the universe. Rough
        arithmetic only; drag the numbers in the paragraph above.
      </Cap>

    </>
  );
}
