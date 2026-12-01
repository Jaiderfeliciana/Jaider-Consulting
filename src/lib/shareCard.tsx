import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The preview card shown when a link to the site is shared (WhatsApp, Facebook, LinkedIn, X):
// light lavender like the website, logo and name, a big headline, a pill and the web address,
// with Jaider's photo on the right. Generated at build time, 1200×630.

export const shareCardSize = { width: 1200, height: 630 };

const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 870"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0.35"><stop offset="0" stop-color="#6a3ff2"/><stop offset="1" stop-color="#d94ecb"/></linearGradient></defs><g fill="url(#g)"><circle cx="368" cy="92" r="17"/><circle cx="518" cy="44" r="19"/><circle cx="670" cy="92" r="17"/><polygon points="378,115 462,188 518,72 575,188 660,115 634,240 404,240"/><path d="M195,408 C238,328 282,294 362,291 L872,280 L806,364 C792,380 772,386 742,386 Z"/><polygon points="513,490 747,486 690,582 513,584"/><path d="M380,412 L486,412 L486,650 C486,775 398,842 282,842 C142,842 30,764 30,628 L30,600 L134,600 L134,632 C134,700 196,742 278,742 C342,742 380,702 380,650 Z"/></g></svg>`;
const logo = `data:image/svg+xml;base64,${Buffer.from(LOGO_SVG).toString("base64")}`;


export async function shareCard({
  kicker,
  headline,
  highlight,
  pill,
  headlineSize = 78,
}: {
  kicker: string;
  headline: string;   // dark part of the headline
  highlight: string;  // last part, in the violet-to-pink gradient
  pill: string;       // e.g. "Free consultation" or "From $1,500"
  headlineSize?: number;
}) {
  // Fixed paths, so the build only packages these four files.
  const [g500, g700, mono, photo] = await Promise.all([
    readFile(join(process.cwd(), "node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-500-normal.woff")),
    readFile(join(process.cwd(), "node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff")),
    readFile(join(process.cwd(), "node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff")),
    readFile(join(process.cwd(), "src/assets/photos/jaider-smiling.jpg")),
  ]);
  const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;
  const gradient = "linear-gradient(90deg, #6a3ff2, #d94ecb)";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", fontFamily: "Space Grotesk", backgroundImage: "linear-gradient(120deg, #f3eefe 0%, #e7deff 55%, #fadff1 100%)" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 48px 56px 64px", width: 760 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} width={54} height={52} alt="" />
            <div style={{ fontSize: 32, fontWeight: 700, color: "#12111a", letterSpacing: -0.5 }}>Jaider Feliciana</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "flex", fontFamily: "Plex Mono", fontSize: 22, letterSpacing: 3, textTransform: "uppercase", color: "#5b34d6" }}>{kicker}</div>
            <div style={{ display: "flex", flexDirection: "column", fontSize: headlineSize, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2.5, color: "#12111a" }}>
              <div style={{ display: "flex", flexWrap: "wrap" }}>{headline}</div>
              <div style={{ display: "flex", backgroundImage: gradient, backgroundClip: "text", color: "transparent" }}>{highlight}</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <div style={{ display: "flex", padding: "12px 24px", borderRadius: 999, backgroundImage: gradient, color: "#fff", fontSize: 26, fontWeight: 500 }}>{pill}</div>
            <div style={{ display: "flex", fontSize: 28, fontWeight: 500, color: "#37344a" }}>jaiderfeliciana.com</div>
          </div>
        </div>
        <div style={{ display: "flex", width: 440, height: 630, position: "relative" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photoSrc} width={440} height={886} alt="" style={{ position: "absolute", top: -40, left: 0, objectFit: "cover" }} />
          <div style={{ position: "absolute", left: 0, top: 0, width: 120, height: 630, display: "flex", backgroundImage: "linear-gradient(90deg, rgba(240,233,254,1), rgba(240,233,254,0))" }} />
        </div>
      </div>
    ),
    {
      ...shareCardSize,
      fonts: [
        { name: "Space Grotesk", data: g500, weight: 500 },
        { name: "Space Grotesk", data: g700, weight: 700 },
        { name: "Plex Mono", data: mono, weight: 500 },
      ],
    },
  );
}
