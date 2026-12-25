import type { Metadata } from "next";
import { Designs } from "@/components/designs/Designs";

// Private catalog: not linked from the site and kept out of search engines.
export const metadata: Metadata = {
  title: "Designs",
  description: "Named page designs to choose from.",
  robots: { index: false, follow: false },
};

export default function DesignsPage() {
  return <Designs />;
}
