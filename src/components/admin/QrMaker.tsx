"use client";

import { useEffect, useRef, useState } from "react";
import { drawQrPoster, type QrFormat } from "@/lib/qrPoster";
import { phoneDisplay, whatsappHref } from "@/content/site";
import { servicePages } from "@/content/servicePages";

const SITE = "https://jaiderfeliciana.com";

type Preset = { id: string; name: string; url: string; label: string; headline: string; kicker: string };

const presets: Preset[] = [
  { id: "site", name: "Website (homepage)", url: SITE, label: "jaiderfeliciana.com", headline: "Websites that bring you more customers", kicker: "Websites · Social media · Ads" },
  { id: "book", name: "Book a free consultation", url: `${SITE}/book`, label: "jaiderfeliciana.com/book", headline: "Book your free consultation", kicker: "30 minutes · online or in person" },
  { id: "whatsapp", name: "WhatsApp chat", url: whatsappHref("Hi Jaider! I scanned your QR code."), label: `WhatsApp ${phoneDisplay}`, headline: "Chat with me on WhatsApp", kicker: "Reply within 24 hours" },
  ...servicePages.map((p) => ({
    id: p.slug,
    name: `${p.navLabel} page`,
    url: `${SITE}/${p.slug}`,
    label: `jaiderfeliciana.com/${p.slug}`,
    headline: `${p.h1[0].trim().replace(/,$/, "")} ${p.h1[1]}`,
    kicker: p.kicker,
  })),
  { id: "custom", name: "Another link…", url: "", label: "", headline: "Scan to find out more", kicker: "Jaider Feliciana · Aruba" },
];

const formats: { id: QrFormat; name: string; hint: string }[] = [
  { id: "post", name: "Post", hint: "1080 × 1080 · Instagram & Facebook feed" },
  { id: "story", name: "Story", hint: "1080 × 1920 · Instagram, Facebook & WhatsApp status" },
  { id: "plain", name: "Plain code", hint: "1200 × 1200 · just the QR code, for flyers and cards" },
];

// Make a QR code for any of your links, in your brand style, and download it as a PNG to post.
export default function QrMaker() {
  const [presetId, setPresetId] = useState("book");
  const preset = presets.find((p) => p.id === presetId)!;
  const [format, setFormat] = useState<QrFormat>("post");
  const [headline, setHeadline] = useState(preset.headline);
  const [kicker, setKicker] = useState(preset.kicker);
  const [custom, setCustom] = useState("");
  const [error, setError] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);

  const url = presetId === "custom" ? custom.trim() : preset.url;
  const label = presetId === "custom" ? url.replace(/^https?:\/\//, "").replace(/\/$/, "") : preset.label;

  function choose(id: string) {
    const p = presets.find((x) => x.id === id)!;
    setPresetId(id);
    setHeadline(p.headline);
    setKicker(p.kicker);
  }

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    if (!url) { setError("Paste the link the code should open."); return; }
    if (!/^(https?:\/\/|mailto:|tel:)/i.test(url)) { setError("The link should start with https://"); return; }
    setError("");
    // Draw off-screen and only show the result if nothing changed meanwhile (typing redraws on every
    // key; overlapping drawings on the visible canvas would garble the code).
    let current = true;
    const off = document.createElement("canvas");
    drawQrPoster(off, { format, url, headline, label, kicker })
      .then(() => {
        if (!current) return;
        cv.width = off.width;
        cv.height = off.height;
        cv.getContext("2d")?.drawImage(off, 0, 0);
        cv.dataset.ready = `${format}|${url}`;
      })
      .catch(() => { if (current) setError("This link is too long for a QR code."); });
    return () => { current = false; };
  }, [url, format, headline, label, kicker]);

  const fileName = `qr-${presetId}-${format}.png`;
  const [shareNote, setShareNote] = useState("");
  const [canShareFiles, setCanShareFiles] = useState(false);
  useEffect(() => {
    try {
      const probe = new File([new Blob()], "x.png", { type: "image/png" });
      setCanShareFiles(!!navigator.canShare?.({ files: [probe] }));
    } catch { setCanShareFiles(false); }
  }, []);

  function download() {
    const cv = canvas.current;
    if (!cv || error) return;
    const a = document.createElement("a");
    a.href = cv.toDataURL("image/png");
    a.download = fileName;
    a.click();
  }

  // Phones: send the image straight to Instagram, WhatsApp, Facebook… through the share menu.
  async function share() {
    const cv = canvas.current;
    if (!cv || error) return;
    setShareNote("");
    const blob = await new Promise<Blob | null>((r) => cv.toBlob(r, "image/png"));
    if (!blob) return;
    const file = new File([blob], fileName, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: headline, text: `${headline}: ${url}` });
      } catch (e) {
        if ((e as Error).name !== "AbortError") setShareNote("Sharing didn't work. Download the image instead.");
      }
    } else {
      download();
      setShareNote("This browser can't share images directly, so it was downloaded instead.");
    }
  }

  return (
    <div className="qr-maker">
      <div className="card qr-controls">
        <div className="a-form">
          <label>Where should the code lead?
            <select value={presetId} onChange={(e) => choose(e.target.value)}>
              {presets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          {presetId === "custom" && (
            <label>Link<input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="https://…" inputMode="url" autoCapitalize="none" spellCheck={false} /></label>
          )}
          <fieldset className="qr-formats">
            <legend>Format</legend>
            {formats.map((f) => (
              <label key={f.id} className={format === f.id ? "qr-format on" : "qr-format"}>
                <input type="radio" name="format" value={f.id} checked={format === f.id} onChange={() => setFormat(f.id)} />
                <span><strong>{f.name}</strong><small>{f.hint}</small></span>
              </label>
            ))}
          </fieldset>
          {format !== "plain" && (
            <>
              <label>Headline<input value={headline} onChange={(e) => setHeadline(e.target.value)} maxLength={70} /></label>
              <label>Small line above it<input value={kicker} onChange={(e) => setKicker(e.target.value)} maxLength={40} /></label>
            </>
          )}
          <p className="form-error" role="alert">{error}</p>
          <div className="qr-actions">
            <button type="button" className="a-btn a-btn-primary" onClick={share} disabled={!!error}>{canShareFiles ? "Share" : "Share / download"}</button>
            <button type="button" className="a-btn a-btn-ghost" onClick={download} disabled={!!error}>Download PNG</button>
          </div>
          {shareNote && <p className="muted qr-note" role="status">{shareNote}</p>}
          <p className="muted qr-note">Opens: <span className="qr-url">{url || "—"}</span></p>
        </div>
      </div>
      <div className="card qr-preview">
        <canvas ref={canvas} aria-label="Preview of the QR image" className={`qr-canvas qr-${format}`} />
      </div>
    </div>
  );
}
