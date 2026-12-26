/** A picture of a list. The moving ones in /thumbs/ have a still twin for readers who want less motion. */
export function Thumb({ src }: { src: string }) {
  return (
    <picture>
      {src.startsWith("/thumbs/") ? <source media="(prefers-reduced-motion: reduce)" srcSet={src.replace(".webp", "-still.webp")} /> : null}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" width={480} height={360} loading="lazy" />
    </picture>
  );
}
