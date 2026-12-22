import { HomePage } from "@/components/home/HomePage";
import { pageMetadata } from "@/domain/metadata";

export const metadata = pageMetadata("en", "home");

export default function Page() {
  return <HomePage locale="en" />;
}
