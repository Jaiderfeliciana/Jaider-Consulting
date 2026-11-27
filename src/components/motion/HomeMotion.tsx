"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { REVEAL_SELECTOR, scrubReveal } from "./scrollReveal";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Homepage: a "cinematic" scroll. Apart from the hero's entrance, everything is tied to the scroll
// position (GSAP ScrollTrigger with scrub, smoothed by Lenis): it plays forward when scrolling down and
// rewinds when scrolling up. Three scenes pin (hold still) while they play:
//   1. the statement, whose words light up one by one;
//   2. the services, which slide sideways (computers and tablets only; phones keep the list);
//   3. the call-to-action banner, which opens in a growing circle.
// Everything sits inside gsap.matchMedia, so visitors who ask for reduced motion get a normal page,
// and everything (including the pins) is undone when the page is left.
export default function HomeMotion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 900px)" },
      (ctx) => {
        const { motion, wide } = ctx.conditions as { motion: boolean; wide: boolean };
        if (!motion) return;

        // ---------- Hero ----------
        // Entrance: each headline line slides up out of its mask, then the rest rises in.
        gsap.from(".hero h1 .line > span", { yPercent: 110, duration: 1.2, ease: "power4.out", stagger: 0.12, delay: 0.15 });
        gsap.from(".hero-copy > *:not(h1)", { y: 24, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.07, delay: 0.55 });

        // Parallax: layers move at different speeds as the hero scrolls away, like a camera moving.
        const hero = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
        gsap.to(".hero-inner", { yPercent: -18, ease: "none", scrollTrigger: hero }); // text: fastest away
        gsap.to(".hero-globe p", { yPercent: 60, ease: "none", scrollTrigger: hero }); // name: slow
        gsap.fromTo(".hero-globe canvas", { y: 0, scale: 1 }, { y: 140, scale: 1.22, ease: "none", scrollTrigger: hero });
        // The text fades once most of the hero is gone (the buttons stay usable while on screen).
        gsap.to(".hero-inner", { opacity: 0, ease: "none", scrollTrigger: { ...hero, start: "35% top", end: "90% top" } });

        // ---------- Scene 1: the statement pins while its words light up ----------
        const words = gsap.utils.toArray<HTMLElement>(".manifesto .mw");
        if (words.length) {
          gsap.fromTo(
            words,
            { opacity: 0.14 },
            {
              opacity: 1,
              stagger: 0.1,
              ease: "none",
              scrollTrigger: { trigger: ".manifesto", start: "top top", end: "+=150%", pin: true, scrub: true },
            },
          );
        }

        // ---------- Scene 2: services slide sideways (wide screens) ----------
        const services = document.querySelector<HTMLElement>("#services");
        const track = services?.querySelector<HTMLElement>(".card-grid");
        if (wide && services && track) {
          services.classList.add("services-h");
          const header = () => document.querySelector<HTMLElement>(".header")?.offsetHeight ?? 0;
          const distance = () => Math.max(0, track.scrollWidth - track.parentElement!.clientWidth);
          gsap.to(track, {
            x: () => -distance(),
            ease: "none",
            scrollTrigger: {
              trigger: services,
              // Pin just below the menu bar when the section fits on screen, otherwise when its
              // bottom reaches the bottom of the screen, so the whole row of cards is always visible.
              start: () => (services.offsetHeight + header() <= window.innerHeight ? `top ${header()}px` : "bottom bottom"),
              end: () => `+=${distance()}`,
              pin: true,
              scrub: 1,
              invalidateOnRefresh: true,
            },
          });
        }

        // ---------- Scene 3: the banner opens in a growing circle ----------
        const cta = document.querySelector<HTMLElement>("#cta");
        if (cta) {
          cta.classList.add("cta-cinema"); // full-screen scene while it plays (see globals.css)
          gsap
            .timeline({ scrollTrigger: { trigger: "#cta", start: "center center", end: "+=120%", pin: true, scrub: true } })
            .fromTo("#cta .cta", { clipPath: "circle(12% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", ease: "none" })
            .fromTo("#cta .cta-copy, #cta .cta-actions", { scale: 0.8, opacity: 0.4 }, { scale: 1, opacity: 1, ease: "none" }, 0);
        }

        // ---------- Everything else rises in with the scroll ----------
        const reveal = gsap.utils.toArray<HTMLElement>(REVEAL_SELECTOR).filter((el) => !(wide && el.closest(".services-h .card-grid")));
        scrubReveal(reveal);

        // Price packages tip up into place.
        scrubReveal(gsap.utils.toArray<HTMLElement>(".packages > *"), {
          y: 80,
          from: { rotationX: 14, scale: 0.96, transformPerspective: 1000, transformOrigin: "50% 100%" },
        });

        // Numbers count up ("8", "100%", "24h").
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

        // Process: a gradient bar fills across the four steps, one after another.
        const bars = gsap.utils.toArray<HTMLElement>(".step-bar");
        if (bars.length) {
          gsap
            .timeline({ scrollTrigger: { trigger: ".process-grid", start: "top 85%", end: "bottom 55%", scrub: 0.6 } })
            .fromTo(bars, { scaleX: 0 }, { scaleX: 1, ease: "none", stagger: 1, duration: 1 });
        }

        // Photos drift slower than the page.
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

        // Pinned scenes add scroll space, so recalculate every trigger in page order,
        // and again once images and fonts have finished loading.
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
        const onLoad = () => ScrollTrigger.refresh();
        window.addEventListener("load", onLoad);
        return () => {
          window.removeEventListener("load", onLoad);
          services?.classList.remove("services-h");
          cta?.classList.remove("cta-cinema");
        };
      },
    );

    return () => mm.revert();
  });

  return null;
}
