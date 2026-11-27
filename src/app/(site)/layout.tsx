import WhatsAppFloat from "@/components/WhatsAppFloat";
import VisitTracker from "@/components/VisitTracker";
import SmoothScroll from "@/components/motion/SmoothScroll";
import SiteBackground from "@/components/motion/SiteBackground";
import ScrollProgress from "@/components/motion/ScrollProgress";

// Public website pages: everything except the admin panel.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteBackground />
      {children}
      <WhatsAppFloat />
      <VisitTracker />
      <SmoothScroll />
      <ScrollProgress />
    </>
  );
}
