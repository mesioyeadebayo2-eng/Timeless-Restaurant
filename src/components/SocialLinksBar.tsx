"use client";

import { useState } from "react";
import { RESTAURANT, type SocialLink } from "@/data/restaurant";

export function SocialLinksBar({ compact = false }: { compact?: boolean }) {
  const [notice, setNotice] = useState<string | null>(null);

  const handleClick = (social: SocialLink) => {
    if (social.href && !social.isPlaceholder) return;
    setNotice(
      `${social.label} link is a prototype placeholder — paste the restaurant's verified ${social.label} URL in src/data/restaurant.ts when ready.`
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        {RESTAURANT.socialLinks.map((social) =>
          social.href && !social.isPlaceholder ? (
            <a
              key={social.id}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-white/15 bg-[#090808] px-3.5 py-2 text-xs uppercase tracking-[0.1em] text-[#f8f2f2] transition-colors hover:border-[#f4161c] hover:text-white"
            >
              <span>{social.label}</span>
              <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <button
              key={social.id}
              type="button"
              onClick={() => handleClick(social)}
              title={`${social.label} placeholder — awaiting verified client URL`}
              className={`inline-flex items-center gap-2 border border-dashed border-white/20 bg-[#090808] text-xs uppercase tracking-[0.1em] text-[#c7c7c7] transition-colors hover:border-[#fdd835]/70 hover:text-white ${
                compact ? "px-3 py-1.5" : "px-3.5 py-2"
              }`}
            >
              <span>{social.label}</span>
              <span className="text-[10px] text-[#fdd835]/90">Pending</span>
            </button>
          )
        )}
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 border border-[#fdd835]/35 bg-[#090808] px-3.5 py-2.5 text-xs text-[#f8f2f2]"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss social link notice"
            className="shrink-0 text-white/60 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
