"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { statsUrl } from "@/lib/stats";

let first = true;
/** Not counted: browsers that ask for it, robots, and the owner (open the site once with ?count=off, or ?count=on to undo). */
function allowed() {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  try {
    const c = new URLSearchParams(location.search).get("count"); if (c === "off") localStorage.setItem("count", "off"); if (c === "on") localStorage.removeItem("count");
    if (localStorage.getItem("count") === "off") return false;
  } catch { /* storage is blocked */ }
  return !n.webdriver && !n.globalPrivacyControl && n.doNotTrack !== "1";
}
/** One small message when a page opens, and one when it is left. No cookies, and nothing is stored in the browser. */
export function Count() {
  const path = usePathname();
  useEffect(() => {
    if (!statsUrl || !allowed()) return;
    const key = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join(""), send = (m: object) => { try { navigator.sendBeacon(`${statsUrl}/v`, JSON.stringify({ key, ...m })); } catch { /* counting must never disturb reading */ } };
    const q = new URLSearchParams(location.search); send({ type: "view", path, ref: first ? document.referrer : "", tag: first ? (q.get("utm_source") ?? undefined) : undefined }); first = false;
    let depth = 0, ms = 0, since = document.hidden ? 0 : performance.now();
    const look = () => { depth = Math.max(depth, Math.min(100, ((scrollY + innerHeight) / document.documentElement.scrollHeight) * 100)); };
    const stop = () => { if (since) ms += performance.now() - since; since = 0; send({ type: "end", secs: ms / 1000, depth }); };
    const turn = () => { if (document.hidden) stop(); else if (!since) since = performance.now(); };
    const wait = setTimeout(look, 1500); addEventListener("scroll", look, { passive: true }); document.addEventListener("visibilitychange", turn); addEventListener("pagehide", stop);
    return () => { clearTimeout(wait); removeEventListener("scroll", look); document.removeEventListener("visibilitychange", turn); removeEventListener("pagehide", stop); stop(); };
  }, [path]);
  return null;
}
