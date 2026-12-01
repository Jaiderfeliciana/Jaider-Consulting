import type { Metadata } from "next";

export const siteUrl = "https://jaiderfeliciana.com";
export const siteName = "Jaider Feliciana";

const image = { url: "/opengraph-image", width: 1200, height: 630, alt: "Jaider Feliciana — Websites that bring you more customers" };

// Title, description, canonical link and share-preview tags (WhatsApp, Facebook, X) for one page.
// Every page sets its own, so pages never show another page's link or preview.
export function pageMeta({
  title,
  description,
  path,
  shareTitle = title,
  shareDescription = description,
  index = true,
  image: pageImage,
}: {
  title: string;
  description: string;
  path: string;
  shareTitle?: string;
  shareDescription?: string;
  index?: boolean;
  // null: the page has its own opengraph-image file, which Next.js links automatically.
  image?: null;
}): Metadata {
  const images = pageImage === null ? {} : { images: [image] };
  return {
    title,
    description,
    alternates: { canonical: path },
    ...(index ? {} : { robots: { index: false, follow: false } }),
    openGraph: {
      title: shareTitle,
      description: shareDescription,
      url: path,
      siteName,
      locale: "en_US",
      type: "website",
      ...images,
    },
    twitter: { card: "summary_large_image", title: shareTitle, description: shareDescription, ...images },
  };
}
