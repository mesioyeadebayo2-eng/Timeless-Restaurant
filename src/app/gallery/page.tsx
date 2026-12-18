import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { GalleryGrid } from "@/components/GalleryGrid";
import { getCanonicalUrl } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Food Gallery",
  description:
    "Food photography from TIMELESS RESTAURANT in Osogbo — Jollof Rice, Fried Rice, Swallow, Soups, Proteins, Snacks, Student Combo & Shawarma.",
  alternates: { canonical: getCanonicalUrl("/gallery") },
  openGraph: {
    title: "Food Gallery | TIMELESS RESTAURANT Osogbo",
    description: "Inspect dishes served fresh at TIMELESS RESTAURANT in Osogbo, Osun State.",
    url: getCanonicalUrl("/gallery"),
  },
};

export default function GalleryPage() {
  return (
    <div className="mx-auto max-w-[1380px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      <Breadcrumbs items={[{ label: "Gallery" }]} />

      <header className="mb-12 border-b border-white/10 pb-10">
        <p className="eyebrow mb-3">Visual Showcase</p>
        <h1 className="font-display text-5xl font-extrabold leading-[0.95] text-[#f8f2f2] sm:text-6xl lg:text-[72px]">
          Food gallery
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#c7c7c7] sm:text-lg">
          A closer look at dishes served across our kitchen — click any photograph to inspect
          full screen.
        </p>
      </header>

      <GalleryGrid />
    </div>
  );
}
