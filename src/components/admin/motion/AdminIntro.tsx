"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import Logo from "@/components/Logo";
import { INTRO_KEY, INTRO_REVEAL_EVENT, setIntro } from "./introState";

// Runs before the page is shown on a full page load: if the opening was already seen in this browser
// tab (or the visitor asked for reduced motion), the cover is hidden at once, so it never flashes.
const earlySkip = `try{if(sessionStorage.getItem("${INTRO_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches){var s=document.createElement("style");s.textContent="#admin-intro{display:none!important}";document.head.appendChild(s);window.__jfAdminIntro="done"}else{window.__jfAdminIntro="running"}}catch(e){}`;

// The admin panel's opening, once per browser tab: a dark screen with the logo and a greeting, the
// logo then glides to its place in the sidebar, and the dashboard opens in a circle growing out of it
// while the cards rise in (PanelEnter). A click skips it.
export default function AdminIntro({ name }: { name: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const cover = ref.current;
    if (!cover) return;
    let seen = false;
    try { seen = !!sessionStorage.getItem(INTRO_KEY); } catch {}
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const finish = () => {
      cover.style.display = "none";
      document.documentElement.style.removeProperty("overflow");
      setIntro("done");
      window.dispatchEvent(new Event(INTRO_REVEAL_EVENT));
      try { sessionStorage.setItem(INTRO_KEY, "1"); } catch {}
    };
    if (seen || reduced) { finish(); return; }

    setIntro("running");
    document.documentElement.style.overflow = "hidden";
    const logo = cover.querySelector<HTMLElement>(".a-intro-logo")!;
    const words = cover.querySelectorAll<HTMLElement>(".a-intro-text > *");
    let revealed = false;
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      window.dispatchEvent(new Event(INTRO_REVEAL_EVENT));
    };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: finish });
      tl.from(logo, { scale: 0.4, opacity: 0, rotate: -12, duration: 0.7, ease: "back.out(1.7)" })
        .from(words, { y: 16, opacity: 0, filter: "blur(6px)", duration: 0.6, ease: "power3.out", stagger: 0.1 }, 0.25)
        .to(words, { y: -10, opacity: 0, duration: 0.3, ease: "power2.in", stagger: 0.05 }, 1.2);

      // The logo glides to the sidebar logo (or stays put if that is not on screen).
      const from = logo.getBoundingClientRect();
      const target = document.querySelector(".side-logo")?.getBoundingClientRect();
      const end = target && target.width > 0
        ? { x: target.left + target.width / 2, y: target.top + target.height / 2, scale: target.width / from.width }
        : { x: from.left + from.width / 2, y: from.top + from.height / 2, scale: 1 };
      tl.to(logo, {
        x: end.x - (from.left + from.width / 2), y: end.y - (from.top + from.height / 2), scale: end.scale,
        duration: 0.75, ease: "power3.inOut",
      }, 1.35);

      // Then the dashboard opens in a circle that grows out of the logo.
      const radius = Math.hypot(Math.max(end.x, innerWidth - end.x), Math.max(end.y, innerHeight - end.y)) + 40;
      gsap.set(cover, { "--x": `${end.x}px`, "--y": `${end.y}px`, "--r": "0px" });
      tl.add(reveal, 2.05)
        .to(cover, { "--r": `${radius}px`, duration: 0.95, ease: "power2.inOut" }, 2.05);

      cover.addEventListener("click", () => { reveal(); tl.progress(1); }, { once: true });
    }, cover);

    return () => {
      ctx.revert();
      document.documentElement.style.removeProperty("overflow");
      setIntro("done");
    };
  }, []);

  const first = name.split(" ")[0];
  return (
    <>
      <div id="admin-intro" ref={ref} className="a-intro" aria-hidden="true">
        <div className="a-intro-center">
          <span className="a-intro-logo"><Logo id="jf-logo-intro" /></span>
          <div className="a-intro-text">
            <p className="a-intro-hello">Welcome back, {first}</p>
            <p className="a-intro-sub">Jaider Feliciana · Admin</p>
          </div>
        </div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: earlySkip }} />
    </>
  );
}
