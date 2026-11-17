import { PlaceholderPage } from "@/components/PlaceholderPage";
import { pageMetadata } from "@/domain/metadata";

export const metadata = pageMetadata("pt", "home");

export default function Page() {
  return <PlaceholderPage locale="pt" page="home" />;
}
