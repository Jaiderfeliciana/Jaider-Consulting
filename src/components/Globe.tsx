"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Rotating "plexus" globe behind the hero headline, drawn with WebGL (the graphics card):
// hundreds of points clustered on a sphere, each joined to its nearest neighbours by fine lines,
// with a few glowing hubs. The sphere is see-through: the far side is fainter than the near side.
// Scroll-synced: while the hero scrolls away the globe turns further and tips forward
// (GSAP ScrollTrigger, smoothed by Lenis), and turns back when you scroll up.
// Built once with a fixed seed, so it looks the same on every visit.

const BRAND = { line: [76, 38, 214], hub: [217, 78, 203], dot: [92, 52, 230] };
const LINE_WIDTH = 0.85; // CSS pixels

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

// ---------- WebGL ----------

// Shared vertex maths: turn a point on the unit sphere, then place it on screen.
const PROJECT = `
uniform vec2 uRes;
uniform float uRadius;
uniform float uRot;
uniform float uTilt;
vec3 turn(vec3 p) {
  float cr = cos(uRot), sr = sin(uRot), ct = cos(uTilt), st = sin(uTilt);
  float x = p.x * cr + p.z * sr;
  float z0 = -p.x * sr + p.z * cr;
  return vec3(x, p.y * ct - z0 * st, p.y * st + z0 * ct);
}
vec2 toScreen(vec3 q) { return uRes * 0.5 + q.xy * uRadius; }
vec4 toClip(vec2 s) { vec2 c = s / uRes * 2.0 - 1.0; return vec4(c.x, -c.y, 0.0, 1.0); }
`;

// Lines are drawn as thin quads: WebGL can't draw lines wider than one device pixel everywhere.
const LINE_VS = `
attribute vec3 aA;
attribute vec3 aB;
attribute vec2 aCorner;
uniform float uWidth;
varying float vDepth;
${PROJECT}
void main() {
  vec3 a = turn(aA);
  vec3 b = turn(aB);
  vec2 sa = toScreen(a);
  vec2 sb = toScreen(b);
  vec2 dir = normalize(sb - sa + vec2(1e-5, 0.0));
  vec2 normal = vec2(-dir.y, dir.x);
  vec2 s = mix(sa, sb, aCorner.x) + normal * aCorner.y * uWidth * 0.5;
  vDepth = ((a.z + b.z) * 0.5 + 1.0) * 0.5;
  gl_Position = toClip(s);
}`;

const LINE_FS = `
precision mediump float;
uniform vec3 uColor;
varying float vDepth;
void main() {
  float a = 0.14 + vDepth * 0.56;
  gl_FragColor = vec4(uColor * a, a);
}`;

const POINT_VS = `
attribute vec3 aP;
attribute float aHub;
uniform float uDpr;
uniform float uTime;
varying float vDepth;
varying float vHub;
${PROJECT}
void main() {
  vec3 q = turn(aP);
  vDepth = (q.z + 1.0) * 0.5;
  vHub = aHub;
  float pulse = 0.75 + 0.25 * sin(uTime * 1.8 + aP.x * 9.0);
  float size = aHub > 0.5 ? 40.0 * pulse : 1.4 + vDepth * 2.6;
  if (aHub > 0.5 && vDepth < 0.45) size = 0.0;
  gl_PointSize = size * uDpr;
  gl_Position = toClip(toScreen(q));
}`;

const POINT_FS = `
precision mediump float;
uniform vec3 uDot;
uniform vec3 uHubColor;
varying float vDepth;
varying float vHub;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if (d > 1.0) discard;
  if (vHub > 0.5) {
    float core = 1.0 - smoothstep(0.16, 0.22, d);
    float glow = (1.0 - d) * (1.0 - d) * 0.7 * vDepth;
    float a = max(core * (0.55 + 0.45 * vDepth), glow);
    gl_FragColor = vec4(uHubColor * a, a);
  } else {
    float a = (0.3 + vDepth * 0.7) * (1.0 - smoothstep(0.7, 1.0, d));
    gl_FragColor = vec4(uDot * a, a);
  }
}`;

function program(gl: WebGLRenderingContext, vs: string, fs: string) {
  const make = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const v = make(gl.VERTEX_SHADER, vs), f = make(gl.FRAGMENT_SHADER, fs), p = gl.createProgram();
  if (!v || !f || !p) return null;
  gl.attachShader(p, v);
  gl.attachShader(p, f);
  gl.linkProgram(p);
  gl.deleteShader(v);
  gl.deleteShader(f);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}

const rgb = (c: number[]) => c.map((v) => v / 255);

// ---------- The name, wrapped around the globe like a ring ----------
// The letters sit on a ring just outside the sphere and turn with it: bright and readable at the front,
// narrower as they curve around the sides, and faint and mirrored across the back (seen "through" the
// globe). Drawn on a transparent 2D canvas on top of the WebGL one, with the same rotation.
const NAME = "JAIDER FELICIANA";
const RING = 1.06; // ring radius, relative to the globe (just outside it)

function drawName(
  ctx: CanvasRenderingContext2D, w: number, h: number, dpr: number, rot: number, tilt: number,
) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const R = Math.min(w, h) * 0.46;
  const size = Math.max(16, R * 0.12);
  // Repeat the name (with a dot between) often enough to fill the ring.
  const slots = Math.floor((2 * Math.PI * R * RING) / (size * 1.02));
  const unit = `${NAME} · `;
  const text = unit.repeat(Math.ceil(slots / unit.length)).slice(0, slots);
  const cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(tilt), st = Math.sin(tilt);
  const turn = (x: number, y: number, z: number) => {
    const x1 = x * cr + z * sr, z0 = -x * sr + z * cr;
    return [x1, y * ct - z0 * st, y * st + z0 * ct];
  };
  const letters = [...text].map((ch, i) => {
    const a = -(i / slots) * Math.PI * 2;
    const [x, y, z] = turn(Math.cos(a) * RING, 0, Math.sin(a) * RING);
    const [tx, ty] = turn(Math.sin(a), 0, -Math.cos(a)); // direction the text runs in
    return { ch, i, sx: w / 2 + x * R, sy: h / 2 + y * R, z, tx, ty };
  });
  ctx.font = `600 ${size}px "Space Grotesk", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // Far side first, near side on top.
  letters.sort((p, q) => p.z - q.z).forEach(({ ch, i, sx, sy, z, tx, ty }) => {
    if (ch === " ") return;
    const front = z > 0;
    const width = Math.hypot(tx, ty); // shrinks as the letter turns away
    if (width < 0.08) return;
    const near = (z / RING + 1) / 2; // 0 = far back, 1 = front
    // Violet to pink along the name.
    const k = (i % unit.length) / (unit.length - 1);
    const r = Math.round(106 + (217 - 106) * k), g = Math.round(63 + (78 - 63) * k), b = Math.round(242 + (203 - 242) * k);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(Math.atan2(ty, tx));
    ctx.scale(width, front ? 1 : -1); // seen from behind, the letters are mirrored
    if (front) {
      ctx.shadowColor = "rgba(255, 255, 255, 0.9)";
      ctx.shadowBlur = 10;
    }
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${front ? 0.35 + 0.6 * near : 0.08 + 0.12 * near})`;
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
}

export default function Globe() {
  const ref = useRef<HTMLCanvasElement>(null);
  const nameRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const nameCv = nameRef.current;
    const gl = cv?.getContext("webgl", { premultipliedAlpha: true, antialias: true, alpha: true });
    if (!cv || !gl) return; // no WebGL: the globe is decorative, so the page simply goes without it

    const small = window.matchMedia("(max-width: 700px)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // On phones only the edge of the globe shows, so the name is left out there.
    const nameCtx = small ? null : nameCv?.getContext("2d") ?? null;
    const { pts, edges, hubs } = build(small ? 700 : 1500);
    const count = pts.length / 3;

    const lineProg = program(gl, LINE_VS, LINE_FS);
    const pointProg = program(gl, POINT_VS, POINT_FS);
    if (!lineProg || !pointProg) return;

    // Lines: 6 vertices (two triangles) per edge: end A, end B, corner.
    const edgeCount = edges.length / 2;
    const lineData = new Float32Array(edgeCount * 6 * 8);
    const corners = [[0, -1], [1, -1], [1, 1], [0, -1], [1, 1], [0, 1]];
    let o = 0;
    for (let e = 0; e < edgeCount; e++) {
      const i = edges[e * 2], j = edges[e * 2 + 1];
      for (const [t, side] of corners) {
        lineData.set([pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2], pts[j * 3], pts[j * 3 + 1], pts[j * 3 + 2], t, side], o);
        o += 8;
      }
    }
    const lineBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf);
    gl.bufferData(gl.ARRAY_BUFFER, lineData, gl.STATIC_DRAW);

    // Points, then hubs (drawn last so they glow on top).
    const pointData = new Float32Array((count + hubs.length) * 4);
    for (let i = 0; i < count; i++) pointData.set([pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2], 0], i * 4);
    hubs.forEach((i, n) => pointData.set([pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2], 1], (count + n) * 4));
    const pointBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, pointBuf);
    gl.bufferData(gl.ARRAY_BUFFER, pointData, gl.STATIC_DRAW);

    const u = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);
    const attr = {
      a: gl.getAttribLocation(lineProg, "aA"),
      b: gl.getAttribLocation(lineProg, "aB"),
      corner: gl.getAttribLocation(lineProg, "aCorner"),
      p: gl.getAttribLocation(pointProg, "aP"),
      hub: gl.getAttribLocation(pointProg, "aHub"),
    };
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    // Scroll-synced spin: 0 at the top of the page, 1 once the hero has scrolled away.
    const scroll = { target: 0, eased: 0 };
    const st = reduce
      ? null
      : ScrollTrigger.create({
          trigger: cv.closest(".hero") ?? cv,
          start: "top top",
          end: "bottom top",
          onUpdate: (self) => { scroll.target = self.progress; },
        });

    let raf = 0;
    let visible = true;
    const draw = (ts: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      scroll.eased += (scroll.target - scroll.eased) * 0.12;
      const rot = reduce ? 0.9 : ts * 0.00005 + scroll.eased * Math.PI * 0.9;
      const tilt = 0.38 + scroll.eased * 0.35;

      const shared = (p: WebGLProgram) => {
        gl.uniform2f(u(p, "uRes"), w, h);
        gl.uniform1f(u(p, "uRadius"), Math.min(w, h) * 0.46);
        gl.uniform1f(u(p, "uRot"), rot);
        gl.uniform1f(u(p, "uTilt"), tilt);
      };

      gl.useProgram(lineProg);
      shared(lineProg);
      gl.uniform1f(u(lineProg, "uWidth"), LINE_WIDTH);
      gl.uniform3fv(u(lineProg, "uColor"), rgb(BRAND.line));
      gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf);
      gl.enableVertexAttribArray(attr.a);
      gl.vertexAttribPointer(attr.a, 3, gl.FLOAT, false, 32, 0);
      gl.enableVertexAttribArray(attr.b);
      gl.vertexAttribPointer(attr.b, 3, gl.FLOAT, false, 32, 12);
      gl.enableVertexAttribArray(attr.corner);
      gl.vertexAttribPointer(attr.corner, 2, gl.FLOAT, false, 32, 24);
      gl.drawArrays(gl.TRIANGLES, 0, edgeCount * 6);
      gl.disableVertexAttribArray(attr.a);
      gl.disableVertexAttribArray(attr.b);
      gl.disableVertexAttribArray(attr.corner);

      gl.useProgram(pointProg);
      shared(pointProg);
      gl.uniform1f(u(pointProg, "uDpr"), dpr);
      gl.uniform1f(u(pointProg, "uTime"), reduce ? 0 : ts / 1000);
      gl.uniform3fv(u(pointProg, "uDot"), rgb(BRAND.dot));
      gl.uniform3fv(u(pointProg, "uHubColor"), rgb(BRAND.hub));
      gl.bindBuffer(gl.ARRAY_BUFFER, pointBuf);
      gl.enableVertexAttribArray(attr.p);
      gl.vertexAttribPointer(attr.p, 3, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(attr.hub);
      gl.vertexAttribPointer(attr.hub, 1, gl.FLOAT, false, 16, 12);
      gl.drawArrays(gl.POINTS, 0, count + hubs.length);
      gl.disableVertexAttribArray(attr.p);
      gl.disableVertexAttribArray(attr.hub);

      if (nameCtx && nameCv) {
        if (nameCv.width !== cv.width || nameCv.height !== cv.height) {
          nameCv.width = cv.width;
          nameCv.height = cv.height;
        }
        drawName(nameCtx, w, h, dpr, rot, tilt);
      }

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

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      st?.kill();
      gl.deleteBuffer(lineBuf);
      gl.deleteBuffer(pointBuf);
      gl.deleteProgram(lineProg);
      gl.deleteProgram(pointProg);
    };
  }, []);

  return (
    <>
      <canvas ref={ref} />
      <canvas ref={nameRef} />
    </>
  );
}
