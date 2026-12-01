import { serviceShareCard, serviceShareAlt } from "@/components/ServicePage";
import { shareCardSize } from "@/lib/shareCard";

export const alt = serviceShareAlt("web-design-aruba");
export const size = shareCardSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return serviceShareCard("web-design-aruba");
}
