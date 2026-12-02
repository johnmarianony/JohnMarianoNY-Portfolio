import { getCaseBySlug } from "@/content/cases";
import { shareCard, shareContentType, shareSize } from "@/lib/share-card";

export const size = shareSize;
export const contentType = shareContentType;

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getCaseBySlug(slug);
  return shareCard(study?.title ?? "Case study", study?.client ?? "John Mariano");
}
