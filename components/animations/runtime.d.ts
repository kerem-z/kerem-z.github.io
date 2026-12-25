import type { Item } from "./types";
export function slug(name: string): string;
export function mount(
  host: HTMLElement,
  item: Item,
  opts?: { paused?: () => boolean; at?: number },
): { replay(): void; destroy(): void };
