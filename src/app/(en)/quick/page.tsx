import { QuickView } from "@/components/quick/QuickView";
import { pageMetadata } from "@/domain/metadata";

export const metadata = pageMetadata("en", "quick");

export default function Page() {
  return <QuickView locale="en" />;
}
