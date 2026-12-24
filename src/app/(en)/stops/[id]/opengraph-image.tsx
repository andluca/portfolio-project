import { insideParams } from "@/components/inside/inside-pages";
import { stopShareImage } from "@/components/share/share-image";

export { shareSize as size } from "@/components/share/share-image";
export const contentType = "image/png";
export const generateStaticParams = insideParams;

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  return stopShareImage((await params).id, "en");
}
