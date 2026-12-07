"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { GALLERY_PHOTOS, type GalleryPhoto } from "@/data/restaurant";

export function GalleryStrip() {
  const [selected, setSelected] = useState<GalleryPhoto | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  return (
    <section
      aria-labelledby="gallery-strip-heading"
      className="border-b border-white/10 bg-[#090808] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow mb-3">Visual Showcase</p>
            <h2
              id="gallery-strip-heading"
              className="font-display text-4xl font-bold leading-[0.98] text-[#f8f2f2] sm:text-5xl"
            >
              From the kitchen
            </h2>
          </div>
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 self-start border border-white/20 px-4 py-2.5 text-sm text-[#f8f2f2] transition-colors hover:border-[#f4161c] hover:text-white sm:self-auto"
          >
            Open full gallery <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3">
          {GALLERY_PHOTOS.map((photo) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setSelected(photo)}
              className="group relative aspect-[3/4] w-[72vw] shrink-0 snap-start overflow-hidden border border-white/10 bg-[#010200] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4161c] sm:w-[270px] lg:w-[250px]"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(max-width: 640px) 72vw, 270px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#fdd835]">
                  {photo.category}
                </p>
                <p className="mt-1 font-display text-lg font-bold leading-tight text-white">
                  {photo.title}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl border border-white/15 bg-[#090808]"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close image preview"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center border border-white/20 bg-black/80 text-white transition-colors hover:border-[#f4161c]"
            >
              ✕
            </button>
            <div className="relative aspect-[4/3] w-full bg-[#010200]">
              <Image
                src={selected.src}
                alt={selected.alt}
                fill
                sizes="(max-width: 768px) 100vw, 672px"
                className="object-contain"
              />
            </div>
            <div className="border-t border-white/10 p-5">
              <p className="eyebrow text-[#fdd835]">{selected.category}</p>
              <h3 className="mt-1 font-display text-2xl font-bold text-white">
                {selected.title}
              </h3>
              <p className="mt-1.5 text-sm text-[#c7c7c7]">{selected.alt}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
