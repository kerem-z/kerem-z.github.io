"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { site } from "@/lib/site";
import styles from "./MailLink.module.css";

const ASK = ["Sure?", "Really sure?", "OK, OK. You mean it."];

/** A mail link that asks first. Yes runs away from the pointer two times and gives up on the third. */
export function MailLink({
  href = `mailto:${site.email}`,
  className,
  label,
  children,
}: {
  href?: string;
  className?: string;
  label?: string;
  children: ReactNode;
}) {
  const box = useRef<HTMLDialogElement>(null);
  const ran = useRef(0);
  const [tries, setTries] = useState(0);
  const [spot, setSpot] = useState<CSSProperties>();

  const [asking, setAsking] = useState(false);

  // The question lives at the end of the page, because the link can sit inside a paragraph.
  useEffect(() => {
    if (asking) box.current?.showModal();
  }, [asking]);

  function open() {
    setTries(0);
    setSpot(undefined);
    setAsking(true);
  }

  function dodge(e: PointerEvent<HTMLAnchorElement>) {
    if (tries >= 2) return;
    const r = e.currentTarget.getBoundingClientRect();
    const card = box.current!.getBoundingClientRect();
    const w = innerWidth - r.width - 24;
    const h = innerHeight - r.height - 24;
    let x = 0;
    let y = 0;
    // A free place, away from the pointer and not on top of the question.
    for (let i = 0; i < 60; i++) {
      x = 12 + Math.random() * w;
      y = 12 + Math.random() * h;
      const far = Math.hypot(x + r.width / 2 - e.clientX, y + r.height / 2 - e.clientY) > 170;
      const free = x + r.width < card.left || x > card.right || y + r.height < card.top || y > card.bottom;
      if (far && free) break;
    }
    ran.current = e.timeStamp;
    setSpot({ position: "fixed", left: x, top: y });
    setTries(tries + 1);
  }

  return (
    <>
      <a
        href={href}
        className={className}
        aria-label={label}
        title={label}
        onClick={(e) => {
          if (e.ctrlKey || e.metaKey || e.shiftKey) return;
          e.preventDefault();
          open();
        }}
      >
        {children}
      </a>
      {asking ? createPortal(
      <dialog
        onClose={() => setAsking(false)}
        ref={box}
        className={styles.box}
        aria-label="Send a mail"
        onClick={(e) => {
          // The tap that made Yes run can land on the empty space it left behind.
          if (e.target === box.current && e.timeStamp - ran.current > 600) box.current.close();
        }}
      >
        <div className={styles.card}>
          <p className={styles.ask} aria-live="polite">
            {ASK[tries]}
          </p>
          <p className={styles.text}>
            {tries === 0 ? "You are about to write a mail to me." : tries === 1 ? "(The button is a little shy.)" : "It will not run any more."}
          </p>
          <div className={styles.row}>
            <a
              key={tries}
              href={href}
              className={styles.yes}
              style={spot}
              onPointerEnter={dodge}
              onClick={(e) => {
                // On a phone the same tap that made it run must not also press it.
                if (e.detail && e.timeStamp - ran.current < 600) e.preventDefault();
                else box.current?.close();
              }}
            >
              Yes
            </a>
            {spot ? <span className={styles.gap} aria-hidden /> : null}
            <button type="button" className={styles.no} onClick={() => box.current?.close()}>
              No
            </button>
          </div>
        </div>
      </dialog>,
      document.body) : null}
    </>
  );
}
