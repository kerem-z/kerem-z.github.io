// Pencil portraits of real people, made from photographs that are free to use (the notes under each story name them).
// A file in public/people holds the same portrait twice, side by side, with other pencil strokes.
import type { G } from "./art";
import { beat } from "./sketch";

const files = new Map<string, HTMLImageElement>();
/** Draws the portrait into the height h, with the middle of its lower edge at (x, y). Gives false while the file is not there yet. */
export function face(g: G, name: string, x: number, y: number, h: number, tilt = 0) {
  let im = files.get(name);
  if (!im) { im = new Image(); im.src = `/people/${name}-pencil.webp`; files.set(name, im); }
  if (!im.complete || !im.naturalWidth) return false;
  const w = im.naturalWidth / 2, k = h / im.naturalHeight;
  g.save(); g.translate(x, y); g.rotate(tilt); g.drawImage(im, beat() % 2 ? w : 0, 0, w, im.naturalHeight, (-w * k) / 2, -h, w * k, h); g.restore();
  return true;
}
