"use client";

import { useEffect, useRef } from "react";

// Rotating "plexus" globe behind the hero headline: hundreds of points clustered on a sphere,
// each joined to its nearest neighbours by fine lines, with a few bright hubs.
// The sphere is see-through: the far side is drawn fainter than the near side.
// Built once with a fixed seed, so it looks the same on every visit.

const BRAND = { line: [74, 45, 190], hub: [217, 78, 203], dot: [106, 63, 242] };

// Small deterministic random generator (same globe every time).
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Globe = { pts: Float32Array; edges: Uint16Array; hubs: number[] };

function build(count: number): Globe {
  const rand = rng(7);
  const unit = () => {
    const z = rand() * 2 - 1, t = rand() * Math.PI * 2, r = Math.sqrt(1 - z * z);
    return [Math.cos(t) * r, z, Math.sin(t) * r];
  };
  // "Continents": points are kept more often near a handful of random centres, so the
  // sphere gets dense patches and open gaps instead of an even grid.
  const centres = Array.from({ length: 9 }, () => [...unit(), 0.35 + rand() * 0.55]);
  const density = (p: number[]) => {
    let d = 0.16;
    for (const [x, y, z, w] of centres) {
      const dot = p[0] * x + p[1] * y + p[2] * z;
      d += w * Math.exp((dot - 1) * 7);
    }
    return Math.min(1, d);
  };
  const pts = new Float32Array(count * 3);
  for (let n = 0; n < count; ) {
    const p = unit();
    if (rand() < density(p)) { pts.set(p, n * 3); n++; }
  }

  // Join every point to its 4 nearest neighbours (a fine triangle web).
  const edgeSet = new Set<number>();
  const k = 4;
  for (let i = 0; i < count; i++) {
    const best: [number, number][] = [];
    for (let j = 0; j < count; j++) {
      if (j === i) continue;
      const dx = pts[i * 3] - pts[j * 3], dy = pts[i * 3 + 1] - pts[j * 3 + 1], dz = pts[i * 3 + 2] - pts[j * 3 + 2];
      const d = dx * dx + dy * dy + dz * dz;
      if (best.length < k) { best.push([d, j]); best.sort((a, b) => a[0] - b[0]); }
      else if (d < best[k - 1][0]) { best[k - 1] = [d, j]; best.sort((a, b) => a[0] - b[0]); }
    }
    for (const [d, j] of best) if (d < 0.05) edgeSet.add(i < j ? i * 65536 + j : j * 65536 + i);
  }
  // A few longer lines across the surface, like in a network map.
  for (let n = 0; n < count / 14; n++) {
    const i = Math.floor(rand() * count), j = Math.floor(rand() * count);
    const dx = pts[i * 3] - pts[j * 3], dy = pts[i * 3 + 1] - pts[j * 3 + 1], dz = pts[i * 3 + 2] - pts[j * 3 + 2];
    const d = dx * dx + dy * dy + dz * dz;
    if (i !== j && d > 0.09 && d < 0.5) edgeSet.add(i < j ? i * 65536 + j : j * 65536 + i);
  }
  const edges = new Uint16Array(edgeSet.size * 2);
  let e = 0;
  for (const key of edgeSet) { edges[e++] = Math.floor(key / 65536); edges[e++] = key % 65536; }

  const hubs = Array.from({ length: Math.round(count / 80) }, () => Math.floor(rand() * count));
  return { pts, edges, hubs };
}

const BUCKETS = 6; // lines are grouped by depth so each group is drawn in one go (fast)

export default function Globe() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;

    const small = window.matchMedia("(max-width: 700px)").matches;
    const { pts, edges, hubs } = build(small ? 700 : 1500);
    const count = pts.length / 3;
    const sx = new Float32Array(count), sy = new Float32Array(count), sz = new Float32Array(count);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rgba = (c: number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;

    let raf = 0;
    let visible = true;
    const draw = (ts: number) => {
      const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.46, cx = w / 2, cy = h / 2;
      const rot = reduce ? 0.9 : ts * 0.00005, tilt = 0.38;
      const cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(tilt), st = Math.sin(tilt);
      for (let i = 0; i < count; i++) {
        const px = pts[i * 3], py = pts[i * 3 + 1], pz = pts[i * 3 + 2];
        const x = px * cr + pz * sr, z0 = -px * sr + pz * cr;
        const y = py * ct - z0 * st, z = py * st + z0 * ct;
        sx[i] = cx + x * R; sy[i] = cy + y * R; sz[i] = z;
      }

      // Lines, far side first and faint, near side last and stronger.
      ctx.lineWidth = 0.55;
      for (let b = 0; b < BUCKETS; b++) {
        ctx.beginPath();
        for (let e = 0; e < edges.length; e += 2) {
          const i = edges[e], j = edges[e + 1];
          const depth = ((sz[i] + sz[j]) / 2 + 1) / 2;
          if (Math.min(BUCKETS - 1, Math.floor(depth * BUCKETS)) !== b) continue;
          ctx.moveTo(sx[i], sy[i]); ctx.lineTo(sx[j], sy[j]);
        }
        ctx.strokeStyle = rgba(BRAND.line, 0.06 + (b / (BUCKETS - 1)) * 0.34);
        ctx.stroke();
      }

      // Points: tiny, slightly bigger and darker on the near side.
      for (let b = 0; b < BUCKETS; b++) {
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const depth = (sz[i] + 1) / 2;
          if (Math.min(BUCKETS - 1, Math.floor(depth * BUCKETS)) !== b) continue;
          const r = 0.45 + depth * 0.9;
          ctx.moveTo(sx[i] + r, sy[i]); ctx.arc(sx[i], sy[i], r, 0, 6.283);
        }
        ctx.fillStyle = rgba(BRAND.dot, 0.18 + (b / (BUCKETS - 1)) * 0.72);
        ctx.fill();
      }

      // Bright hubs with a soft glow (near side only), gently pulsing.
      hubs.forEach((i, n) => {
        const depth = (sz[i] + 1) / 2;
        if (depth < 0.45) return;
        const pulse = reduce ? 1 : 0.75 + 0.25 * Math.sin(ts * 0.0018 + n * 1.7);
        const glow = ctx.createRadialGradient(sx[i], sy[i], 0, sx[i], sy[i], 14 * pulse);
        glow.addColorStop(0, rgba(BRAND.hub, 0.45 * depth));
        glow.addColorStop(1, rgba(BRAND.hub, 0));
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(sx[i], sy[i], 14 * pulse, 0, 6.283); ctx.fill();
        ctx.fillStyle = rgba(BRAND.hub, 0.55 + 0.45 * depth);
        ctx.beginPath(); ctx.arc(sx[i], sy[i], 1.6 + depth * 1.4, 0, 6.283); ctx.fill();
      });

      if (!reduce && visible) raf = requestAnimationFrame(draw);
    };

    // Only animate while the globe is on screen.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible || reduce) raf = requestAnimationFrame(draw);
    });
    io.observe(cv);
    raf = requestAnimationFrame(draw);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return <canvas ref={ref} />;
}
