import type { Metadata } from "next";
import { BuildingsCanvas } from "./BuildingsCanvas";

/**
 * Every building family, lit and dark (issue 006), for visual snapshots. Not linked, not indexed,
 * kept out of the sitemap. Best viewed 1920 CSS px wide at 1×, where the grid is 960 columns.
 */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Page() {
  return (
    <main className="h-dvh">
      <BuildingsCanvas />
    </main>
  );
}
