import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Scroll-synced reveal: each element rises and fades in while it moves up the screen, tied to the
// scroll position (it plays forward as you scroll down and rewinds as you scroll up).
// Cards side by side in one row start one after another, left to right.
// Call inside gsap.matchMedia("(prefers-reduced-motion: no-preference)") so reduced motion skips it.
export function scrubReveal(elements: HTMLElement[], opts: { y?: number; from?: gsap.TweenVars } = {}) {
  elements.forEach((el) => {
    // Position in its row: how many earlier siblings sit on the same line.
    let col = 0;
    for (let s = el.previousElementSibling; s; s = s.previousElementSibling) {
      if (Math.abs((s as HTMLElement).offsetTop - el.offsetTop) < 4) col++;
    }
    const start = 96 - Math.min(col, 3) * 5;
    gsap.fromTo(
      el,
      { y: opts.y ?? 56, opacity: 0, ...opts.from },
      {
        y: 0,
        opacity: 1,
        rotationX: 0,
        scale: 1,
        ease: "none",
        scrollTrigger: { trigger: el, start: `top ${start}%`, end: `top ${start - 26}%`, scrub: 0.6 },
      },
    );
  });
}

// Everything in the page's sections except headings React Bits animates (data-motion) and the
// hero, which has its own animation. Grids are revealed card by card instead of as one block.
export const REVEAL_SELECTOR = [
  "main section:not(.hero):not(.svc-hero):not(.manifesto):not(.cta-wrap) > div > *:not([data-motion]):not(.card-grid):not(.packages):not(.process-grid):not(.svc-included):not(.svc-more-links)",
  ".card-grid > *",
  ".process-grid > *",
  ".svc-included > *",
  ".svc-more-links > *",
].join(", ");
