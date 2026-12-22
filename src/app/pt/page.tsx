import { HomePage } from "@/components/home/HomePage";
import { pageMetadata } from "@/domain/metadata";

export const metadata = pageMetadata("pt", "home");

export default function Page() {
  return <HomePage locale="pt" />;
}
