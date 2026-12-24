import { pageMeta } from "@/content/meta";
import { siteShareImage } from "@/components/share/share-image";

export { shareSize as size } from "@/components/share/share-image";
export const alt = pageMeta.en.home.title;
export const contentType = "image/png";

export default function Image() {
  return siteShareImage("en");
}
