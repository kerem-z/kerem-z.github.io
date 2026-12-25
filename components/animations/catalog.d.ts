import type { Item } from "./types";
export const load: Record<string, () => Promise<{ default: { id: string; items: Item[] } }>>;
