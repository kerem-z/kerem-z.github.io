import type { Metadata } from "next";
import { Gallery } from "@/components/animations/Gallery";

// Private library: not linked from the site and kept out of search engines.
export const metadata: Metadata = {
  title: "Animations",
  description: "A named library of animations.",
  robots: { index: false, follow: false },
};

export default function AnimationsPage() {
  return <Gallery />;
}
