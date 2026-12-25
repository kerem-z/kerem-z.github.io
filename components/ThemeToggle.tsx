"use client";

import { useEffect, useState } from "react";
import styles from "./ThemeToggle.module.css";

type Theme = "light" | "dark";

const STARS = [
  [18, 26],
  [34, 58],
  [12, 66],
  [44, 24],
];

function getPreferred(): Theme {
  if (typeof window === "undefined") return "light";
  const stored = window.localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const initial = getPreferred();
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
    setReady(true);
  }, []);

  function toggle() {
    const next: Theme = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    window.localStorage.setItem("theme", next);
  }

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={toggle}
      aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
      data-ready={ready}
      data-dark={theme === "dark"}
    >
      <span className={styles.sky} aria-hidden>
        {STARS.map(([x, y], i) => (
          <i key={i} style={{ left: `${x}%`, top: `${y}%`, transitionDelay: `${i * 50}ms` }} />
        ))}
      </span>
      <span className={styles.sun} aria-hidden>
        <i />
      </span>
    </button>
  );
}
