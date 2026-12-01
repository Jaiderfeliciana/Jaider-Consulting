"use client";

import { useEffect, useRef, useState } from "react";

// Floating "Share" button above the WhatsApp button, on every public page. It shares the page the
// visitor is on. Phones (and other devices with a share sheet) open their own share menu, with every
// app they have; elsewhere a small menu offers WhatsApp, Facebook, LinkedIn, X, email and copy link.

const TEXT = "Jaider Feliciana: websites, social media and ads for businesses in Aruba";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function ShareButton() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [page, setPage] = useState({ url: "", title: "" });
  const wrap = useRef<HTMLDivElement>(null);

  // Close the menu on Escape or a click elsewhere.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onClick = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onClick); };
  }, [open]);

  async function share() {
    const url = window.location.href.split("#")[0];
    const title = document.title;
    // Phones: the device's own share sheet.
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, text: TEXT, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return; // the visitor closed the share sheet
      }
    }
    setPage({ url, title });
    setCopied(false);
    setOpen((o) => !o);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(page.url);
      setCopied(true);
    } catch {
      window.prompt("Copy this link:", page.url);
    }
  }

  const u = encodeURIComponent(page.url);
  const t = encodeURIComponent(TEXT);
  const links = [
    { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${TEXT} ${page.url}`)}`, d: "M4 20l1.3-3.9A8 8 0 1 1 8 19z" },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, d: "M14.5 21v-7.5h2.6l.4-3h-3V8.7c0-.9.3-1.5 1.6-1.5H18V4.5c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.1H9.2v3h2.6V21" },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, d: "M5 9v11M5 5.5v.01M9.5 20v-6.5a3 3 0 0 1 6 0V20M9.5 9v11" },
    { label: "X", href: `https://x.com/intent/post?url=${u}&text=${t}`, d: "M4 4l16 16M20 4L4 20" },
    { label: "Email", href: `mailto:?subject=${encodeURIComponent(page.title)}&body=${encodeURIComponent(`${TEXT}\n${page.url}`)}`, d: "M3 6.5h18v11H3zM4 7.5l8 6 8-6" },
  ];

  return (
    <div className="share" ref={wrap}>
      {open && (
        <div className="share-menu" role="menu" aria-label="Share this page">
          <p className="share-menu-title">Share this page</p>
          {links.map((l) => (
            <a key={l.label} role="menuitem" href={l.href} target={l.label === "Email" ? undefined : "_blank"} rel="noopener" onClick={() => setOpen(false)}>
              {icon(l.d)}<span>{l.label}</span>
            </a>
          ))}
          <button type="button" role="menuitem" onClick={copy}>
            {icon(copied ? "M5 12.5l4.5 4.5L19 7.5" : "M9 9h11v11H9zM5 15H4V4h11v1")}
            <span aria-live="polite">{copied ? "Link copied" : "Copy link"}</span>
          </button>
        </div>
      )}
      <button type="button" className="share-float" onClick={share} aria-haspopup="menu" aria-expanded={open} aria-label="Share this page">
        {icon("M12 3v12M7.5 7.5L12 3l4.5 4.5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6")}
        <span className="share-float-label">Share</span>
      </button>
    </div>
  );
}
