import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Photos from "@/components/Photos";
import ClientLogos from "@/components/ClientLogos";
import Stats from "@/components/Stats";
import Manifesto from "@/components/Manifesto";
import Services from "@/components/Services";
import Portfolio from "@/components/Portfolio";
import Testimonials from "@/components/Testimonials";
import Course from "@/components/Course";
import Pricing from "@/components/Pricing";
import Process from "@/components/Process";
import Faq from "@/components/Faq";
import CtaBanner from "@/components/CtaBanner";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import HomeMotion from "@/components/motion/HomeMotion";
import { contact, hours, services, showPricing } from "@/content/site";
import { siteUrl } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Jaider Feliciana — Websites, Social Media & Ads in Aruba",
  description:
    "Fast, professional websites, social media marketing, Meta & Google Ads, branding and SEO for Aruba businesses. Book a free consultation.",
  path: "/",
  shareTitle: "Jaider Feliciana — Websites that bring you more customers",
  shareDescription: "Websites, social media and ads for Aruba businesses. Free consultation on WhatsApp.",
});

// Structured data so Google knows who the business is, where it works, its hours and its services.
const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${siteUrl}/#business`,
    name: "Jaider Feliciana",
    description: "Websites, social media marketing, Meta & Google Ads, branding and SEO for businesses in Aruba.",
    url: siteUrl,
    image: `${siteUrl}/opengraph-image`,
    logo: `${siteUrl}/icon.svg`,
    telephone: contact.whatsapp,
    email: contact.email,
    priceRange: "$$",
    address: { "@type": "PostalAddress", addressLocality: "Oranjestad", addressCountry: "AW" },
    areaServed: { "@type": "Country", name: "Aruba" },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: hours.start,
      closes: hours.end,
    },
    sameAs: [contact.instagram.url, contact.facebook.url, contact.tiktok.url],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title, description: s.description } })),
    },
  },
  { "@context": "https://schema.org", "@type": "WebSite", "@id": `${siteUrl}/#website`, name: "Jaider Feliciana", url: siteUrl, inLanguage: "en" },
];

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Header />
      <main>
        <Hero />
        <Photos />
        <ClientLogos />
        <Stats />
        <Manifesto />
        <Services />
        <Portfolio />
        <Testimonials />
        <Course />
        {showPricing && <Pricing />}
        <Process />
        <Faq />
        <CtaBanner />
        <Contact />
      </main>
      <Footer />
      <HomeMotion />
    </>
  );
}
