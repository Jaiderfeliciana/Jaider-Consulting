"use client";

import { useState } from "react";

// The review link to send to a client after a project: copy it, or open WhatsApp with a ready message.
export default function ReviewLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  const message = `Hi! Thank you for working with us. Would you leave a short review? It really helps: ${link}`;
  return (
    <div className="review-link">
      <code>{link}</code>
      <button type="button" className="a-btn a-btn-primary" onClick={async () => { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
        {copied ? "Copied!" : "Copy link"}
      </button>
      <a className="a-btn a-btn-ghost" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener">Send on WhatsApp</a>
    </div>
  );
}
