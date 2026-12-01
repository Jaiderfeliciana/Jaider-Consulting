import { serviceShareCard, serviceShareAlt } from "@/components/ServicePage";
import { shareCardSize } from "@/lib/shareCard";

export const alt = serviceShareAlt("social-media-aruba");
export const size = shareCardSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return serviceShareCard("social-media-aruba");
}
