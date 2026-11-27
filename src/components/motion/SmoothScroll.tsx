"use client";

import { useEffect, useRef } from "react";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

// Tells ScrollTrigger every time Lenis moves the page, so scroll animations stay in sync.
function SyncScrollTrigger() {
  useLenis(ScrollTrigger.update);
  return null;
}

// Smooth scrolling for the public website (not the admin panel).
// Lenis runs on GSAP's clock, so smooth scrolling and GSAP animations share one frame loop.
// Visitors who ask for reduced motion get normal scrolling (Lenis's respectReducedMotion default).
export default function SmoothScroll() {
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(update);
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{ autoRaf: false, anchors: true, lerp: 0.08 }}
    >
      <SyncScrollTrigger />
    </ReactLenis>
  );
}
