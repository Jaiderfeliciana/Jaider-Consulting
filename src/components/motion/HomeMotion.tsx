"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Homepage animations (GSAP + ScrollTrigger). Replaces the old CSS fade-in (Reveal.tsx).
// Everything sits inside gsap.matchMedia, so visitors who ask their device for reduced motion
// see the page as it is, with no animation, and everything is undone when the page is left.
export default function HomeMotion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // 1. Hero: kicker, headline lines, text and buttons rise in one after another.
      gsap.from(".hero-copy > *", {
        y: 28,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.08,
        delay: 0.1,
      });

      // 2. Sections fade up as they scroll into view. Cards in a grid come in one by one.
      //    Headings animated by React Bits (data-motion) are left to them.
      const items = gsap.utils
        .toArray<HTMLElement>(
          "main section:not(.hero) > div > *:not([data-motion]):not(.card-grid):not(.packages):not(.process-grid), .card-grid > *, .packages > *, .process-grid > *",
        );
      gsap.set(items, { y: 36, opacity: 0 });
      ScrollTrigger.batch(items, {
        start: "top 88%",
        once: true,
        onEnter: (batch) => {
          // After a jump (refresh mid-page, back button), items the page skipped over show at once,
          // so only what is actually on screen animates and nothing waits for its turn.
          const above = batch.filter((el) => el.getBoundingClientRect().bottom < 0);
          gsap.set(above, { y: 0, opacity: 1, overwrite: true });
          const onScreen = batch.filter((el) => !above.includes(el));
          gsap.to(onScreen, {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: "power3.out",
            stagger: { each: 0.09, amount: Math.min(0.6, 0.09 * onScreen.length) },
            overwrite: true,
          });
        },
      });

      // 3. Photos drift slightly slower than the page (parallax).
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
