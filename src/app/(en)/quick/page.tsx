import { PlaceholderPage } from "@/components/PlaceholderPage";
import { pageMetadata } from "@/domain/metadata";

export const metadata = pageMetadata("en", "quick");

export default function Page() {
  return <PlaceholderPage locale="en" page="quick" />;
}
