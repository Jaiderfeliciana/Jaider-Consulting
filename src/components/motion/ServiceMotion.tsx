"use client";

import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { REVEAL_SELECTOR, scrubReveal } from "./scrollReveal";

gsap.registerPlugin(useGSAP);

// Service pages: sections and cards rise in with the scroll, like on the homepage.
export default function ServiceMotion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".svc-hero-copy > *, .svc-hero-img", { y: 28, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.07, delay: 0.1 });
      scrubReveal(gsap.utils.toArray<HTMLElement>(REVEAL_SELECTOR));
    });
    return () => mm.revert();
  });
  return null;
}
