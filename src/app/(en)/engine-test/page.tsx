import type { Metadata } from "next";
import { EngineTestCanvas } from "@/components/EngineTestCanvas";

/** Engine check for visual snapshots (issue 004). Not linked, not indexed, kept out of the sitemap. */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Page() {
  return (
    <main className="h-dvh">
      <EngineTestCanvas />
    </main>
  );
}
