"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { REVEAL_SELECTOR, scrubReveal } from "./scrollReveal";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Homepage animations. Apart from the hero's entrance, everything is scroll-synced (GSAP ScrollTrigger
// with scrub, smoothed by Lenis): it plays forward as you scroll down and rewinds as you scroll up.
// Everything sits inside gsap.matchMedia, so visitors who ask their device for reduced motion see the
// page as it is, and everything is undone when the page is left.
export default function HomeMotion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // 1. Hero entrance on load: kicker, headline, text and buttons rise in one after another.
      gsap.from(".hero-copy > *", { y: 28, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, delay: 0.1 });

      // 2. Hero exit, tied to scroll: the text drifts up and fades, the globe grows.
      //    (The globe also turns and tips with the scroll; see Globe.tsx.)
      //    The fade only starts once most of the hero is gone, so the buttons stay fully visible while usable.
      const heroOut = { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 };
      gsap.to(".hero-inner", { y: -90, ease: "none", scrollTrigger: heroOut });
      gsap.to(".hero-inner", { opacity: 0.2, ease: "none", scrollTrigger: { ...heroOut, start: "65% top" } });
      gsap.fromTo(".hero-globe canvas", { scale: 1 }, { scale: 1.22, ease: "none", scrollTrigger: heroOut });

      // 3. Everything else rises in as it moves up the screen; cards one after another.
      scrubReveal(gsap.utils.toArray<HTMLElement>(REVEAL_SELECTOR));

      // 4. Price packages tip up into place.
      scrubReveal(gsap.utils.toArray<HTMLElement>(".packages > *"), {
        y: 80,
        from: { rotationX: 14, scale: 0.96, transformPerspective: 1000, transformOrigin: "50% 100%" },
      });

      // 5. Numbers count up with the scroll ("8", "100%", "24h").
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const end = Number(el.dataset.count);
        const n = { v: 0 };
        gsap.to(n, {
          v: end,
          ease: "none",
          onUpdate: () => { el.textContent = String(Math.round(n.v)); },
          scrollTrigger: { trigger: el, start: "top 95%", end: "top 60%", scrub: 0.6 },
        });
      });

      // 6. Process: a gradient bar fills across the four steps, one after another.
      const bars = gsap.utils.toArray<HTMLElement>(".step-bar");
      if (bars.length) {
        gsap
          .timeline({ scrollTrigger: { trigger: ".process-grid", start: "top 85%", end: "bottom 55%", scrub: 0.6 } })
          .fromTo(bars, { scaleX: 0 }, { scaleX: 1, ease: "none", stagger: 1, duration: 1 });
      }

      // 7. Photos drift slightly slower than the page (parallax).
      gsap.utils.toArray<HTMLElement>(".photo img").forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -6, scale: 1.12 },
          {
            yPercent: 6,
            scale: 1.12,
            ease: "none",
            scrollTrigger: { trigger: img.closest(".photo"), start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
    });

    return () => mm.revert();
  });

  return null;
}
