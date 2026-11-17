import { QuickView } from "@/components/quick/QuickView";
import { pageMetadata } from "@/domain/metadata";

export const metadata = pageMetadata("pt", "quick");

export default function Page() {
  return <QuickView locale="pt" />;
}
