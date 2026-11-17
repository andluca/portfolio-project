import { PlaceholderPage } from "@/components/PlaceholderPage";
import { pageMetadata } from "@/domain/metadata";

export const metadata = pageMetadata("en", "home");

export default function Page() {
  return <PlaceholderPage locale="en" page="home" />;
}
