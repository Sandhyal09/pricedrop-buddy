"use client";

import { useState } from "react";

/**
 * Shares a link with the phone's share sheet, or copies it on a computer.
 * Nothing about the user is included unless the text says so.
 */
export function ShareButton({
  text,
  url = "https://pricedrop-buddy.vercel.app",
  label = "Share with a friend",
  className = "btn-ghost",
}: {
  text: string;
  url?: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function share() {
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: "PriceDrop Buddy", text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // The user closed the share sheet, or the clipboard is blocked: nothing to do.
    }
  }

  return (
    <button type="button" onClick={share} className={className} aria-live="polite">
      {copied ? "Link copied" : label}
    </button>
  );
}
