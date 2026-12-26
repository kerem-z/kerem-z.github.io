import type { Metadata } from "next";

// Drafts: not linked from the site and kept out of search engines.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function IdeasLayout({ children }: { children: React.ReactNode }) {
  return children;
}
