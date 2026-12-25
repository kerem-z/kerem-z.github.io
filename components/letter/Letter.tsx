"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import styles from "./Letter.module.css";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => x * x * (3 - 2 * x);

/** A folded letter that opens while the reader scrolls. */
export function Letter({ aside, back }: { aside: ReactNode; back: { href: string; label: string } }) {
  const run = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    // React clears the refs before it stops the loop, so the loop keeps the elements itself.
    const el = run.current!;
    const page = sheet.current!;
    const tip = hint.current!;
    const folds = Array.from(page.querySelectorAll<HTMLElement>(`.${styles.fold}`));
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let q = 0;
    let raf = 0;
    const paint = () => {
      folds.forEach((fold, i) => {
        const open = i ? ease(clamp(q * 3.4 - (i - 1) * 0.95)) : 1;
        const front = fold.firstElementChild as HTMLElement;
        fold.style.transform = i ? `rotateX(${(1 - open) * 176 * (i % 2 ? -1 : 1)}deg)` : "";
        // A link on a folded panel must not take the focus.
        front.style.visibility = open < 0.5 ? "hidden" : "visible";
        front.style.setProperty("--shade", String((1 - open) * 0.45 + (i % 2) * 0.035));
      });
      const k = ease(clamp(q * 1.15));
      page.style.transform = `translateY(${26 - 23 * k}vh) rotateX(${(1 - k) * 14}deg) rotateZ(${(1 - k) * -3}deg)`;
      tip.style.opacity = String(1 - clamp(q * 9));
    };
    const target = () => {
      const r = el.getBoundingClientRect();
      return clamp((60 - r.top) / Math.max(1, r.height - innerHeight + 60));
    };
    const step = () => {
      const to = target();
      q = still || Math.abs(to - q) < 0.0005 ? to : q + (to - q) * 0.16;
      paint();
      raf = q === to ? 0 : requestAnimationFrame(step);
    };
    const wake = () => {
      raf ||= requestAnimationFrame(step);
    };
    paint();
    wake();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
    };
  }, []);

  const panels: ReactNode[] = [
    <>
      <span className={styles.stamp}>404</span>
      <h1 className={styles.hello}>Dear visitor,</h1>
      <p>right now this page is under construction. (Please scroll. The letter is longer than it looks.)</p>
    </>,
    <>{aside}</>,
    <>
      <p>
        Some things are already dry: the <Link href="/">homepage</Link>, the <Link href="/blog/">blog</Link>, and the{" "}
        <Link href="/courses/">courses</Link>. (You can touch them.)
      </p>
      <p>If a link sent you here, the link is wrong and you are right. Please tell me which one it was.</p>
    </>,
    <>
      <p>With kind regards, and some paint on my hands,</p>
      <p>
        <i>Kerem</i>
      </p>
      <p>
        P.S. The way back is here: <Link href={back.href}>{back.label}</Link>.
      </p>
    </>,
  ];

  return (
    <main>
      <div className={styles.run} ref={run}>
        <div className={styles.view}>
          <div className={styles.sheet} ref={sheet}>
            {panels.reduceRight<ReactNode>(
              (inner, panel) => (
                <div className={styles.fold}>
                  <div className={styles.front}>{panel}</div>
                  <div className={styles.back} />
                  {inner}
                </div>
              ),
              null,
            )}
          </div>
          <p className={styles.hint} ref={hint} aria-hidden>
            Please scroll to read
            <span>↓</span>
          </p>
        </div>
      </div>
    </main>
  );
}
