"use client";

import { useEffect, useRef } from "react";

// Violet "digital rain" behind the call-to-action banner: columns of katakana and numbers fall,
// each led by a bright glowing character with a fading trail. Fainter, smaller columns sit
// behind for depth. Plain 2D canvas, no library.
// Decorative only: hidden from screen readers and never catches clicks. It only runs while on
// screen, and visitors who ask for reduced motion get one still frame.

const GLYPHS = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789ABCDEFZ";
const pick = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

type Column = { x: number; y: number; speed: number; length: number; size: number; alpha: number; chars: string[] };

export default function CtaRain() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;

    const small = window.matchMedia("(max-width: 700px)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const base = small ? 13 : 16;
    let w = 0, h = 0;
    let columns: Column[] = [];

    const newColumn = (x: number, near: boolean, startAnywhere: boolean): Column => {
      const size = near ? base : base * 0.78;
      const length = 8 + Math.floor(Math.random() * (near ? 18 : 12));
      return {
        x,
        y: startAnywhere ? Math.random() * (h / size + length) : -Math.random() * 20,
        speed: (near ? 7 : 4.5) + Math.random() * 6, // rows per second
        length,
        size,
        alpha: near ? 0.75 + Math.random() * 0.25 : 0.25 + Math.random() * 0.2,
        chars: Array.from({ length: 40 }, pick),
      };
    };

    const setup = () => {
      const dpr = small ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const gap = base * 1.35;
      columns = [];
      for (let x = gap / 2; x < w; x += gap) {
        columns.push(newColumn(x + (Math.random() - 0.5) * 4, Math.random() < 0.6, true));
        if (Math.random() < 0.45) columns.push(newColumn(x + gap / 2, false, true));
      }
      columns.sort((a, b) => a.alpha - b.alpha); // far columns first
    };

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, w, h);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const c of columns) {
        c.y += c.speed * dt;
        if ((c.y - c.length) * c.size > h) Object.assign(c, newColumn(c.x, c.alpha > 0.5, false));
        if (Math.random() < 0.06) c.chars[Math.floor(Math.random() * c.chars.length)] = pick();
        ctx.font = `500 ${c.size}px "IBM Plex Mono", ui-monospace, monospace`;
        const head = Math.floor(c.y);
        for (let k = 0; k < c.length; k++) {
          const row = head - k;
          const py = row * c.size;
          if (py < -c.size || py > h + c.size) continue;
          const ch = c.chars[((row % c.chars.length) + c.chars.length) % c.chars.length];
          const fade = 1 - k / c.length;
          if (k === 0) {
            // Bright leading character with a soft glow.
            ctx.shadowColor = "rgba(196, 181, 253, 0.9)";
            ctx.shadowBlur = 10;
            ctx.fillStyle = `rgba(243, 239, 255, ${c.alpha})`;
            ctx.fillText(ch, c.x, py);
            ctx.shadowBlur = 0;
          } else {
            const tone = k < 3 ? "196, 181, 253" : "139, 92, 246";
            ctx.fillStyle = `rgba(${tone}, ${(c.alpha * fade * 0.85).toFixed(3)})`;
            ctx.fillText(ch, c.x, py);
          }
        }
      }
    };

    setup();
    let raf = 0, last = 0, visible = false;
    const loop = (ts: number) => {
      const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0;
      last = ts;
      draw(dt);
      if (visible) raf = requestAnimationFrame(loop);
    };
    const start = () => { cancelAnimationFrame(raf); last = 0; raf = requestAnimationFrame(loop); };

    if (reduce) {
      draw(0);
    } else {
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) start(); else cancelAnimationFrame(raf);
      });
      io.observe(cv);
      const ro = new ResizeObserver(() => { setup(); if (!visible) draw(0); });
      ro.observe(cv);
      return () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf); };
    }
    const ro = new ResizeObserver(() => { setup(); draw(0); });
    ro.observe(cv);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="cta-rain" aria-hidden="true" data-motion>
      <canvas ref={ref} />
    </div>
  );
}
