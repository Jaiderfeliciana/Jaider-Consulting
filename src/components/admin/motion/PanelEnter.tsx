"use client";

import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { INTRO_REVEAL_EVENT, introPending } from "./introState";

gsap.registerPlugin(useGSAP);

const BLOCKS = ".page-head, .kpi, .card";

// Every admin page: the heading and cards rise in one after another (with a short blur), and the big
// numbers on the overview count up. Mounted from template.tsx, so it plays again on each page change.
// On the first visit it waits until the opening animation (AdminIntro) reveals the dashboard.
export default function PanelEnter() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const main = document.querySelector(".panel-main");
      if (!main) return;
      // Only the outermost blocks, so a card inside a card does not fade twice.
      const blocks = Array.from(main.querySelectorAll<HTMLElement>(BLOCKS)).filter(
        (el) => !el.parentElement?.closest(BLOCKS),
      );
      const numbers = Array.from(main.querySelectorAll<HTMLElement>(".kpi-value"));

      const tl = gsap.timeline({ paused: true });
      tl.from(blocks, {
        y: 28, opacity: 0, filter: "blur(8px)", duration: 0.8, ease: "power3.out",
        stagger: { each: 0.06, from: "start" }, clearProps: "filter,transform,opacity",
      });
      numbers.forEach((el) => countUp(tl, el));

      if (introPending()) {
        const play = () => tl.play();
        window.addEventListener(INTRO_REVEAL_EVENT, play, { once: true });
        return () => window.removeEventListener(INTRO_REVEAL_EVENT, play);
      }
      tl.play();
    });
  });
  return null;
}

// "Afl. 1,250" counts from "Afl. 0" up to "Afl. 1,250", keeping the text around the number.
function countUp(tl: gsap.core.Timeline, el: HTMLElement) {
  const text = el.textContent ?? "";
  const match = text.match(/\d[\d,]*(\.\d+)?/);
  if (!match) return;
  const target = Number(match[0].replace(/,/g, ""));
  if (!Number.isFinite(target) || target === 0) return;
  const decimals = match[1] ? match[1].length - 1 : 0;
  const grouped = match[0].includes(",") || target >= 1000;
  const [before, after] = [text.slice(0, match.index), text.slice((match.index ?? 0) + match[0].length)];
  const state = { v: 0 };
  const format = (v: number) =>
    before +
    (grouped
      ? v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      : v.toFixed(decimals)) +
    after;
  tl.to(state, {
    v: target, duration: 1.4, ease: "power2.out",
    onUpdate: () => { el.textContent = format(state.v); },
    onComplete: () => { el.textContent = text; },
  }, 0.15);
  el.textContent = format(0);
}
