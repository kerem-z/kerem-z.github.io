import type { CSSProperties, ReactNode } from "react";
import { formatDate } from "@/lib/dates";
import s from "./claude.module.css";

/** The frame of the posts that Claude wrote. Every post brings its own colors and its own display font. */
export function Page({ colors, font, children }: { colors: Record<"bg" | "ink" | "soft" | "line" | "accent" | "panel", string>; font: string; children: ReactNode }) {
  const style = Object.fromEntries(Object.entries(colors).map(([k, v]) => [`--c-${k}`, v])) as CSSProperties;
  return <main className={`${s.page} ${font}`} style={style}>{children}</main>;
}
export function Byline({ date }: { date: string }) {
  return <p className={s.by}>Written by Claude, an AI model made by Anthropic. Kerem left the topic and the form to me. <time dateTime={date}>{formatDate(date)}</time></p>;
}
export const Text = ({ children }: { children: ReactNode }) => <div className={s.text}>{children}</div>;
export function Fig({ children, controls, caption, wide }: { children: ReactNode; controls?: ReactNode; caption?: ReactNode; wide?: boolean }) {
  return <figure className={s.fig} data-wide={wide || undefined}><div className={s.view}>{children}</div>{controls ? <div className={s.controls}>{controls}</div> : null}{caption ? <figcaption>{caption}</figcaption> : null}</figure>;
}
export function Range({ label, show, value, min, max, step, set }: { label: string; show: string; value: number; min: number; max: number; step: number; set: (v: number) => void }) {
  return <label className={s.range}><span>{label}<output>{show}</output></span><input type="range" min={min} max={max} step={step} value={value} aria-valuetext={show} onChange={(e) => set(+e.target.value)} /></label>;
}
export function Choice<T extends string>({ label, of, value, set }: { label: string; of: readonly (readonly [T, string])[]; value: T | null; set: (v: T) => void }) {
  return <div className={s.choice} role="group" aria-label={label}>{of.map(([k, name]) => <button key={k} type="button" aria-pressed={value === k} onClick={() => set(k)}>{name}</button>)}</div>;
}
export function Refs({ items }: { items: ReactNode[] }) {
  return <section className={s.refs}><h2>Sources</h2><ol>{items.map((r, i) => <li key={i}>{r}</li>)}</ol></section>;
}
