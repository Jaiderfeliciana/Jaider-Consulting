import QRCode from "qrcode";

// Draws a branded QR image on a canvas, ready to download and post:
//   post  1080×1080  (Instagram / Facebook feed)
//   story 1080×1920  (Instagram / Facebook / WhatsApp status)
//   plain 1200×1200  (just the code, for flyers or anything else)
// The code is dark violet on white with the crowned JF logo in the middle; it uses the highest error
// correction, so it still scans with the logo covering the centre.

export type QrFormat = "post" | "story" | "plain";
export const QR_SIZES: Record<QrFormat, [number, number]> = { post: [1080, 1080], story: [1080, 1920], plain: [1200, 1200] };

const INK = "#1b1240";
const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 870"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0.35"><stop offset="0" stop-color="#6a3ff2"/><stop offset="1" stop-color="#d94ecb"/></linearGradient></defs><g fill="url(#g)"><circle cx="368" cy="92" r="17"/><circle cx="518" cy="44" r="19"/><circle cx="670" cy="92" r="17"/><polygon points="378,115 462,188 518,72 575,188 660,115 634,240 404,240"/><path d="M195,408 C238,328 282,294 362,291 L872,280 L806,364 C792,380 772,386 742,386 Z"/><polygon points="513,490 747,486 690,582 513,584"/><path d="M380,412 L486,412 L486,650 C486,775 398,842 282,842 C142,842 30,764 30,628 L30,600 L134,600 L134,632 C134,700 196,742 278,742 C342,742 380,702 380,650 Z"/></g></svg>`;

let logoPromise: Promise<HTMLImageElement> | null = null;
function logo() {
  logoPromise ??= new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(LOGO_SVG)}`;
  });
  return logoPromise;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

// The QR code itself, in a square of `size` px with its top-left corner at x, y (includes a quiet zone).
async function drawCode(ctx: CanvasRenderingContext2D, url: string, x: number, y: number, size: number) {
  const qr = QRCode.create(url, { errorCorrectionLevel: "H" });
  const n = qr.modules.size;
  const quiet = 3; // white margin around the code (the card adds more)
  const cell = size / (n + quiet * 2);
  const ax = (c: number) => x + (c + quiet) * cell; // column → x
  const ay = (r: number) => y + (r + quiet) * cell; // row → y
  const isFinder = (r: number, c: number) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
  // Leave the middle free for the logo (about 20% of the width: well within what error correction "H" repairs).
  const hole = Math.ceil(n * 0.2) | 1;
  const h0 = (n - hole) / 2, h1 = h0 + hole;

  ctx.fillStyle = INK;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!qr.modules.get(r, c) || isFinder(r, c)) continue;
      if (r >= h0 && r < h1 && c >= h0 && c < h1) continue;
      // Full-size, slightly rounded squares: neighbours touch, which keeps the code easy to read.
      roundRect(ctx, ax(c), ay(r), cell + 0.5, cell + 0.5, cell * 0.22);
      ctx.fill();
    }
  }
  // The three corner squares, drawn rounded.
  for (const [r, c] of [[0, 0], [0, n - 7], [n - 7, 0]]) {
    ctx.fillStyle = INK;
    roundRect(ctx, ax(c), ay(r), cell * 7, cell * 7, cell * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, ax(c) + cell, ay(r) + cell, cell * 5, cell * 5, cell * 1.4);
    ctx.fill();
    // The centres must stay dark: scanners find and line up the code by these squares.
    ctx.fillStyle = "#3a1d8f";
    roundRect(ctx, ax(c) + cell * 2, ay(r) + cell * 2, cell * 3, cell * 3, cell * 0.9);
    ctx.fill();
  }
  // Logo badge in the middle.
  const badge = hole * cell;
  const bx = ax(h0), by = ay(h0);
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, bx, by, badge, badge, badge * 0.22);
  ctx.fill();
  const img = await logo();
  const pad = badge * 0.16;
  ctx.drawImage(img, bx + pad, by + pad * 1.05, badge - pad * 2, (badge - pad * 2) * (870 / 900));
}

// A line in spaced-out capitals, drawn letter by letter: spacing characters render at different
// widths on different phones, which pushed letters off the image. Shrinks to fit if it's long.
function drawSpaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, size: number) {
  const measure = (px: number) => {
    ctx.font = `500 ${px}px "IBM Plex Mono", monospace`;
    const gap = px * 0.12;
    const widths = [...text].map((ch) => ctx.measureText(ch).width);
    return { gap, widths, total: widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, widths.length - 1) };
  };
  let px = size;
  let m = measure(px);
  while (m.total > maxWidth && px > 14) { px -= 1; m = measure(px); }
  let cx = x;
  [...text].forEach((ch, i) => {
    ctx.fillText(ch, cx, y);
    cx += m.widths[i] + m.gap;
  });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export async function drawQrPoster(
  canvas: HTMLCanvasElement,
  opts: { format: QrFormat; url: string; headline: string; label: string; kicker: string },
) {
  const [W, H] = QR_SIZES[opts.format];
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  // Make sure the brand fonts are loaded before drawing (the browser only fetches fonts in use).
  await Promise.all([
    '700 40px "Space Grotesk"', '600 40px "Space Grotesk"', '500 30px "IBM Plex Mono"',
  ].map((f) => document.fonts?.load(f).catch(() => null)));

  if (opts.format === "plain") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
    await drawCode(ctx, opts.url, 60, 60, W - 120);
    return;
  }

  const story = opts.format === "story";
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#f3eefe");
  bg.addColorStop(0.55, "#e7deff");
  bg.addColorStop(1, "#fadff1");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const left = 90;
  let y = story ? 250 : 92; // stories keep clear of the top bar

  // Logo and name.
  const img = await logo();
  ctx.drawImage(img, left, y - 6, 74, 72);
  ctx.fillStyle = "#12111a";
  ctx.font = '700 44px "Space Grotesk", sans-serif';
  ctx.textBaseline = "middle";
  ctx.fillText("Jaider Feliciana", left + 96, y + 30);
  y += story ? 190 : 130;

  // Kicker and headline.
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#5b34d6";
  drawSpaced(ctx, opts.kicker.toUpperCase(), left, y, W - left * 2, 30);
  y += story ? 30 : 22;
  const hSize = story ? 96 : 74;
  ctx.font = `700 ${hSize}px "Space Grotesk", sans-serif`;
  const lines = wrap(ctx, opts.headline, W - left * 2);
  const grad = ctx.createLinearGradient(left, 0, W - left, 0);
  grad.addColorStop(0, "#6a3ff2");
  grad.addColorStop(1, "#d94ecb");
  lines.forEach((l, i) => {
    y += hSize * 1.02;
    ctx.fillStyle = i === lines.length - 1 && lines.length > 1 ? grad : "#12111a";
    ctx.fillText(l, left, y);
  });

  // The code on a white card.
  // Stories keep the bottom ~250px clear, where Instagram puts its reply bar.
  const cardSize = story ? 680 : Math.min(560, H - y - 220);
  const cardX = (W - cardSize) / 2;
  const cardY = story ? y + 90 : y + 52;
  ctx.save();
  ctx.shadowColor = "rgba(26, 20, 60, 0.18)";
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, cardX, cardY, cardSize, cardSize, 44);
  ctx.fill();
  ctx.restore();
  await drawCode(ctx, opts.url, cardX + 34, cardY + 34, cardSize - 68);

  // Where it leads, and how to use it.
  const after = cardY + cardSize;
  ctx.textAlign = "center";
  ctx.fillStyle = "#12111a";
  ctx.font = `600 ${story ? 46 : 36}px "Space Grotesk", sans-serif`;
  ctx.fillText(opts.label, W / 2, after + (story ? 100 : 70));
  ctx.fillStyle = "#57547a";
  ctx.font = `500 ${story ? 30 : 26}px "IBM Plex Mono", monospace`;
  ctx.fillText("Scan with your phone camera", W / 2, after + (story ? 160 : 116));
  ctx.textAlign = "left";
}
