"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Grainient from "@/components/reactbits/Grainient";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// One background behind every public page:
// - React Bits Grainient: a slowly flowing, softly grainy gradient in the brand colours
//   that stirs a little where the mouse moves (computers and tablets only).
// - GSAP ScrollTrigger: the colours shift from lavender at the top towards rose further down,
//   tied to the scroll position; Lenis makes that shift glide with the smooth scrolling.
// Phones, devices without WebGL2 and visitors who ask for reduced motion get the same
// gradient as a still CSS background (the scroll colour shift stays, except for reduced motion).

// Already light pastels, so Grainient's lightMode (which washes colours out further) stays off.
// Light enough that all text keeps a contrast of at least 4.5:1 (WCAG AA), even after the scroll colour shift.
const COLORS = ["#f3eefe", "#e7deff", "#fadff1", "#ddd2ff", "#fbe9f6"];

export default function SiteBackground() {
  const layer = useRef<HTMLDivElement>(null);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const big = window.matchMedia("(min-width: 701px)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const webgl = !!document.createElement("canvas").getContext("webgl2");
    setAnimated(big && !reduce && webgl);
  }, []);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        layer.current,
        { filter: "hue-rotate(0deg) saturate(1)" },
        {
          filter: "hue-rotate(28deg) saturate(1.1)",
          ease: "none",
          scrollTrigger: { start: 0, end: "max", scrub: 0.6 },
        },
      );
    });
    return () => mm.revert();
  });

  return (
    <div ref={layer} className="site-bg" aria-hidden="true">
      {animated && (
        <Grainient
          colors={COLORS}
          type="linear"
          angle={60}
          speed={0.35}
          flow={0.6}
          scale={1.2}
          softness={1}
          silk={0.3}
          grainAmount={0.05}
          grainSize={1.1}
          contrast={0.95}
          saturation={1}
          interactive
          stir={0.5}
          clickSwirl={false}
          intro={false}
          dpr={0.5}
        />
      )}
    </div>
  );
}
