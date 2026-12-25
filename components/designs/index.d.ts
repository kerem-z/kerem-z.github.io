export type Design = {
  id: string;
  name: string;
  classic: string;
  era: string;
  idea: string;
  refs: string[][];
  scroll?: boolean;
  fresh?: boolean;
  near?: string;
  css: string;
  html: string;
  js?: string;
};
export const PAGES: { id: string; title: string; items: Design[] }[];
export function build(d: Design, fonts?: string): string;
