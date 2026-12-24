import { NotFound } from "@/components/NotFound";

/** A stop that isn't on the walk, or has no page inside. */
export default function StopNotFound() {
  return <NotFound locales={["pt"]} />;
}
