import { PlaceholderPage } from "@/components/PlaceholderPage";
import { pageMetadata } from "@/domain/metadata";

export const metadata = pageMetadata("pt", "quick");

export default function Page() {
  return <PlaceholderPage locale="pt" page="quick" />;
}
