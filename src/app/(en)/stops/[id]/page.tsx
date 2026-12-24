import { notFound } from "next/navigation";
import { InsidePage } from "@/components/inside/InsidePage";
import { insidePage, insidePageMetadata, insideParams } from "@/components/inside/inside-pages";

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = insideParams;

export async function generateMetadata({ params }: Props) {
  return insidePageMetadata((await params).id, "en");
}

export default async function Page({ params }: Props) {
  const page = insidePage((await params).id, "en");
  if (!page) notFound();
  return <InsidePage {...page} locale="en" />;
}
