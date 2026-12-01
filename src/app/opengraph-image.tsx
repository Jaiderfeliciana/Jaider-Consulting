import { shareCard, shareCardSize } from "@/lib/shareCard";

// The preview card shown when a link to the site is shared. Service pages have their own (see their folders).
export const alt = "Jaider Feliciana — Websites that bring you more customers";
export const size = shareCardSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return shareCard({
    kicker: "Websites · Social media · Ads — Aruba",
    headline: "Websites that bring you",
    highlight: "more customers.",
    pill: "Free consultation",
  });
}
