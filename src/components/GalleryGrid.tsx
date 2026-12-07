"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { GALLERY_PHOTOS } from "@/data/restaurant";

const CATEGORIES = ["All", ...Array.from(new Set(GALLERY_PHOTOS.map((p) => p.category)))];

export function GalleryGrid() {
  const [filter, setFilter] = useState("All");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const visiblePhotos =
    filter === "All"
      ? GALLERY_PHOTOS
      : GALLERY_PHOTOS.filter((p) => p.category === filter);

  const activePhoto = activeIndex !== null ? visiblePhotos[activeIndex] ?? null : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % visiblePhotos.length
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, visiblePhotos.length]);

  return (
    <div>
      {/* Category Filter */}
      <div
        role="tablist"
        aria-label="Filter food gallery"
        className="mb-10 flex flex-wrap gap-2.5"
      >
        {CATEGORIES.map((category) => {
          const selected = filter === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => {
                setFilter(category);
                setActiveIndex(null);
              }}
              className={`border px-4 py-2 text-xs uppercase tracking-[0.12em] transition-colors ${
                selected
                  ? "border-[#f4161c] bg-[#a40b07] text-white"
                  : "border-white/15 bg-[#090808] text-[#c7c7c7] hover:border-white/45 hover:text-white"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Editorial Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visiblePhotos.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="group relative aspect-[4/5] overflow-hidden border border-white/10 bg-[#090808] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4161c]"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6">
              <p className="eyebrow text-[#fdd835]">{photo.category}</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-white">
                {photo.title}
              </h2>
              <p className="mt-2 text-xs text-white/75">{photo.alt}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Honest photography note */}
      <div className="mt-12 flex flex-col justify-between gap-4 border border-white/10 bg-[#090808] p-6 sm:flex-row sm:items-center">
        <p className="text-sm text-[#c7c7c7]">
          Showing {GALLERY_PHOTOS.length} curated dish photographs. Interior, signage, and
          additional kitchen photography can be added as soon as provided by TIMELESS RESTAURANT.
        </p>
        <Link
          href="/menu"
          className="shrink-0 border border-white/20 px-4 py-2.5 text-xs uppercase tracking-[0.12em] text-white transition-colors hover:border-[#f4161c]"
        >
          View full menu →
        </Link>
      </div>

      {/* Lightbox Modal */}
      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl border border-white/15 bg-[#090808]"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close lightbox"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center border border-white/20 bg-black/80 text-white hover:border-[#f4161c]"
            >
              ✕
            </button>

            <div className="relative aspect-[4/3] w-full bg-[#010200]">
              <Image
                src={activePhoto.src}
                alt={activePhoto.alt}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-contain"
              />
            </div>

            <div className="flex flex-col justify-between gap-4 border-t border-white/10 p-5 sm:flex-row sm:items-center">
              <div>
                <p className="eyebrow text-[#fdd835]">{activePhoto.category}</p>
                <h3 className="mt-1 font-display text-2xl font-bold text-white">
                  {activePhoto.title}
                </h3>
                <p className="mt-1 text-sm text-[#c7c7c7]">{activePhoto.alt}</p>
              </div>
              {visiblePhotos.length > 1 && (
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex - 1 + visiblePhotos.length) % visiblePhotos.length
                      )
                    }
                    className="flex h-10 w-10 items-center justify-center border border-white/20 text-white hover:border-[#f4161c]"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() =>
                      setActiveIndex((activeIndex + 1) % visiblePhotos.length)
                    }
                    className="flex h-10 w-10 items-center justify-center border border-white/20 text-white hover:border-[#f4161c]"
                  >
                    →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
