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
import { showPricing } from "@/content/site";

export const metadata: Metadata = pageMeta({
  title: "Jaider Feliciana — Websites, Social Media & Ads in Aruba",
  description:
    "Fast, professional websites, social media marketing, Meta & Google Ads, branding and SEO for Aruba businesses. Book a free consultation.",
  path: "/",
  shareTitle: "Jaider Feliciana — Websites that bring you more customers",
  shareDescription: "Websites, social media and ads for Aruba businesses. Free consultation on WhatsApp.",
});

export default function Home() {
  return (
    <>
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
