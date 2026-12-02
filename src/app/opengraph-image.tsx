import { shareCard, shareContentType, shareSize } from "@/lib/share-card";
import { site } from "@/content/site";

export const alt = "John Mariano, platform experience strategist";
export const size = shareSize;
export const contentType = shareContentType;

export default function OpenGraphImage() {
  return shareCard(site.headline, "John Mariano");
}
